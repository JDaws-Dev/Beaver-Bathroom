// Pure room transaction used by both the local server and Convex.
// Clients send steering poses and a work target, never a score.
import {createRush,inReach,sprint,walkable,limits} from '../src/world/rush.js';
const course=[0,1].map(i=>createRush(()=>.5,0,i).r);
const jobs=course[0].jobs;
const player=(key,i,now)=>({key,last:now,x:course[i].player.x,z:course[i].player.z,
  yaw:Math.PI,tool:2,job:0,since:0,count:0});
export function raceStep(room,{action,code,key,pose},now){
  if(!/^[A-F0-9]{5}$/.test(code)||!/^\w{32}$/.test(key))return {error:'Bad room code'};
  if(action==='create'){
    if(room&&room.expires>now)return {error:'Room taken. Try again.'};
    room={code,expires:now+300000,players:[player(key,0,now)],start:0,won:{},end:''};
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
    if(now>=deadline||Object.keys(room.won).length===jobs.length)room.end='done';
    else if(players.some(q=>now-q.last>10000))room.end='disconnected';
  }
  if(action==='leave'&&!room.end)room.end='left';
  if(!room.end&&other&&elapsed>=0&&pose){
    const {x,z,yaw,tool,job}=pose;
    if(![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>1e4||!Number.isInteger(tool)||tool<0||tool>5||
      Math.abs(x)>limits.x||z<limits.near||z>limits.far||!walkable({x,z}))return {error:'Invalid position'};
    if(Math.hypot(x-p.x,z-p.z)>Math.max(1.5,(now-p.last)*.009+1))return {error:'Position out of sync'};
    Object.assign(p,{x,z,yaw,tool});
    const j=Number.isInteger(job)&&jobs[job-1];
    if(!j||j.tool!==tool||room.won[j.id]!==undefined||!inReach(p,j))p.job=0;
    else if(p.job!==job||now-p.last>1500){p.job=job;p.since=now}
  }
  p.last=now;
  const rival=other?{x:other.x,z:other.z,yaw:other.yaw,tool:other.tool,
    job:other.job,progress:other.job?(now-other.since)/1000:0,count:other.count}:null;
  return {room,view:{code,seat,rival,count:p.count,won:room.won,end:room.end,
    elapsed:other?elapsed/1000:null}};
}
