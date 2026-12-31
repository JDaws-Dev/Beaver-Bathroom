// Pure room transaction used by both the local server and Convex.
// Clients send steering poses and a work target, never a score.
import {createRush,inReach,sprint,walkable,limits} from '../src/world/rush.js';
const course=[0,1].map(i=>createRush(()=>.5,0,i).r);
const checklist=createRush(()=>.5,0,0);
const jobs=checklist.r.jobs;
const totals=[jobs.length];
for(let i=1;i<=sprint.bursts.length;i++){
  checklist.rushTo(i);totals.push(jobs.length);
}
const player=(key,i,now)=>({key,last:now,x:course[i].player.x,z:course[i].player.z,
  yaw:Math.PI,tool:2,job:0,since:0,count:0});
export function raceStep(room,{action,code,key,pose},now){
  if(!/^[A-F0-9]{5}$/.test(code)||!/^\w{32}$/.test(key))return {error:'Bad room code'};
  if(action==='create'){
    if(room&&room.expires>now)return {error:'Room taken. Try again.'};
    room={code,expires:now+300000,players:[player(key,0,now)],start:0,won:{},end:'',round:1,batch:0};
  }
  if(!room||room.expires<=now)return {error:'Room closed'};
  const players=room.players;
  if(action==='join'&&players[0].key!==key&&players[1]?.key!==key){
    if(room.end||now-players[0].last>12000)return {error:'Room closed'};
    if(players.length===2)return {error:'Room full'};
    players.push(player(key,1,now));room.start=now+3500;room.expires=room.start+180000;
  }
  const seat=players.findIndex(p=>p.key===key);
  if(seat<0)return {error:'Room closed'};
  // A retry after a lost response must never count as consent for the next game.
  if(room.end==='done'&&players.some(q=>now-q.last>10000))room.departed=true;
  if(room.end==='done'&&room.until>now&&!room.departed){
    if(action==='rematch'&&pose?.round===room.round){
      players[seat].again=true;
      if(players.every(q=>q.again)){
        room.round++;room.batch=0;room.start=now+3500;room.expires=room.start+180000;
        room.won={};room.end='';room.until=0;
        for(let i=0;i<2;i++)players[i]=player(players[i].key,i,now);
      }
    }
  }
  const p=players[seat],other=players[1-seat],elapsed=now-room.start;
  const deadline=room.start+sprint.seconds*1000;
  if(!room.end&&other){
    // Settle the earliest completed action first, including jobs that finish
    // during the final network round trip before the buzzer.
    const active=players.filter(q=>q.job).sort((a,b)=>a.since-b.since);
    for(const q of active){
      const j=jobs[q.job-1];
      if(q.since+j.duration*1000>Math.min(deadline,now)||now-q.last>1600)continue;
      if(room.won[j.id]===undefined){room.won[j.id]=players.indexOf(q);q.count++}
      q.job=0;
    }
    const cleaned=players[0].count+players[1].count;
    // Legacy rooms already in play finish on their original checklist.
    if(room.round)while(room.batch<sprint.bursts.length&&
      (elapsed>=sprint.bursts[room.batch]*1000||totals[room.batch]-cleaned<=4))room.batch++;
    if(now>=deadline||cleaned===(room.round?jobs.length:totals[0])){
      room.end='done';
      if(!room.round||players.some(q=>now-q.last>10000))room.departed=true;
      room.until=Math.min(now+60000,room.expires);
    }
    else if(players.some(q=>now-q.last>10000))room.end='disconnected';
  }
  if(action==='leave'){
    if(room.end==='done')room.departed=true;
    else if(!room.end)room.end='left';
  }
  if(!room.end&&other&&elapsed>=0&&pose&&action==='sync'&&(!pose.round||pose.round===(room.round??1))){
    const {x,z,yaw,tool,job}=pose;
    if(![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>1e4||!Number.isInteger(tool)||tool<0||tool>5||
      Math.abs(x)>limits.x||z<limits.near||z>limits.far||!walkable({x,z}))return {error:'Invalid position'};
    if(Math.hypot(x-p.x,z-p.z)>Math.max(1.5,(now-p.last)*.009+1))return {error:'Position out of sync'};
    Object.assign(p,{x,z,yaw,tool});
    const j=Number.isInteger(job)&&job<=totals[room.batch??0]&&jobs[job-1];
    if(!j||j.tool!==tool||room.won[j.id]!==undefined||!inReach(p,j))p.job=0;
    else if(p.job!==job||now-p.last>1500){p.job=job;p.since=now}
  }
  p.last=now;
  const rival=other?{x:other.x,z:other.z,yaw:other.yaw,tool:other.tool,
    job:other.job,progress:other.job?(now-other.since)/1000:0,count:other.count}:null;
  return {room,view:{code,seat,rival,count:p.count,won:room.won,end:room.end,
    round:room.round??1,batch:room.batch??0,
    replay:room.end==='done'&&!room.departed&&room.until>now?
      {mine:!!p.again,theirs:!!other.again,seconds:Math.ceil((room.until-now)/1000)}:null,
    elapsed:other?elapsed/1000:null}};
}
