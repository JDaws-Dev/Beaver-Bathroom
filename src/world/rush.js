import {regulars} from './regulars.js';
import {incidents} from './incidents.js';
import {plan, islands, bins, solids, hinge, crowd, cup, spring, litter, release} from './physics.js';
export {islands,bins,plan};
// A round is one attendant's checklist. All distances use the same plan as the scenery.
export const tools=['Mop','Brush','Plunger','Refills','Grabber','Spray'];
export const spray=tools.indexOf('Spray');
export const tasks={
  tracks:[0,'Mop the footprints',1.7], coffee:[0,'Mop the coffee',1.35],
  urinal:[1,'Scrub the urinal',1.42], basin:[1,'Scrub the basin',1.55], bowl:[1,'Scrub the dirty rim',1.7],
  clog:[2,'Plunge the clog',1.85], roll:[3,'Replace the roll',1.1],
  soap:[3,'Fill the soap',1.25], litter:[4,'Pick up the litter',.86],
  mirror:[spray,'Spray the mirror',1.26],
};
export const limits={x:plan.edge,near:plan.north+.57,far:plan.south-.57};
const {sin,cos,hypot,atan2,max,min,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const marked=(r,tile)=>!!r.sign&&gap(r.sign,tile)<=3;
export const stalls=Array.from({length:24},(_,i)=>({
  x:(i%12-5.5)*plan.bay,z:i<12?plan.north:plan.south,side:i<12?1:-1,i,
}));
export const sinks=Array.from({length:16},(_,i)=>({
  x:(i%8-3.5)*1.9+(i%8<4?-2.23:2.23),z:i<8?6.92:9.08,side:i<8?-1:1,i,
}));
export const urinals=Array.from({length:6},(_,i)=>{
  const normal=i<3?1:-1;
  return {i,normal,x:normal*(.621-plan.wall),z:8+normal*(3.17+1.554*(i%3))};
});
export const carts=[{x:-14.68,z:2.75},{x:14.68,z:13.25}];

const clearance=.43;
export function walkable(p,boxes=solids){
  return boxes.every(b=>Math.abs(p.x-b.x)>=b.w+clearance || Math.abs(p.z-b.z)>=b.d+clearance);
}
export function clear(a,b,pad=0,boxes=solids){
  // Target the near lip of a basin, not its center inside the solid counter.
  if(b.fixture==='sink')b={x:b.x,z:b.z+b.side*.24};
  return boxes.every(box=>{
    if(b===box||b.bin===box)return true;
    let lo=0,hi=1;
    for(const [axis,half] of [['x',box.w+pad],['z',box.d+pad]]){
      const x=a[axis]-box[axis],v=b[axis]-a[axis];
      if(Math.abs(v)<1e-6){if(Math.abs(x)>=half)return true; continue}
      const u=(-half-x)/v,w=(half-x)/v;
      lo=max(lo,min(u,w));hi=min(hi,max(u,w));
    }
    return lo>=hi-.00001;
  });
}
// Obstacle corners form a small visibility graph shared by guests and tap-to-walk.
function navigation(boxes){
  const corners=boxes.flatMap(b=>[-1,1].flatMap(s=>[-1,1].map(k=>({
    x:b.x+s*(b.w+.53),z:b.z+k*(b.d+.53)
  })))).filter(p=>walkable(p,boxes));
  return {corners,boxes};
}
const baseMap=navigation(solids);
export function route(from,to,{corners,boxes}=baseMap){
  if(clear(from,to,.425,boxes))return [to];
  const nodes=[from,...corners,to],cost=nodes.map(()=>Infinity),prev=[],seen=new Set();
  cost[0]=0;
  while(true){
    let i=-1;
    for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&cost[j]<(cost[i]??Infinity))i=j;
    if(i===-1)return [];
    if(i===nodes.length-1){
      const path=[];
      while(i){path.unshift(nodes[i]);i=prev[i]}
      return path;
    }
    seen.add(i);
    nodes.forEach((p,j)=>{
      const d=cost[i]+gap(nodes[i],p);
      if(d<cost[j]&&clear(nodes[i],p,.425,boxes)){cost[j]=d;prev[j]=i}
    });
  }
}
export function waypoint(j,p,boxes=solids){
  // Stand by the hinge so Beaver leaves the bowl and paper holder in clear view.
  if(j.fixture==='stall')return {x:clamp(j.x+.57*(p.lane??-1)*j.side,-limits.x+.04,limits.x-.04),z:j.z+j.side*.76};
  if(j.side)return {x:j.x+(p.lane||0)*.56*j.side,z:j.z+j.side*1.16};
  if(j.kind==='cart')return {x:j.x-Math.sign(j.x)*.74,z:j.z};
  if(j.kind==='urinal')return {x:j.x+1.34*j.normal,z:j.z+(p.lane||0)*.54*j.normal};
  if(j.bin)return waypoint(j.bin,p);
  if(j.kind==='bin')return {x:j.x+1.22*j.normal,z:j.z};
  const yaw=atan2(p.x-j.x,p.z-j.z);
  for(let i=0;i<24;i++){
    const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*PI/12;
    const a={x:j.x+1.32*sin(angle),z:j.z+1.32*cos(angle)};
    if(walkable(a,boxes)&&Math.abs(a.x)<plan.edge&&a.z>limits.near+.03&&a.z<limits.far-.03&&clear(a,j))return a;
  }
  return {x:j.x,z:j.z+.9};
}
export function inReach(p,j){
  if(j.kind==='urinal')return (p.x-j.x)*j.normal>.45&&Math.abs(p.z-j.z)<.69&&gap(p,j)<1.84;
  if(j.bin)return inReach(p,j.bin);
  if(j.kind==='bin')return (p.x-j.x)*j.normal>.45&&Math.abs(p.z-j.z)<1.05&&gap(p,j)<1.86;
  return gap(p,j)<(j.side?1.92:1.8)&&clear(p,j)&&(!j.side||Math.abs(j.x-p.x)<1.09);
}
// Leave room for the last step's arrival tolerance when a visitor kicks a cup.
export function pursuit(p,j,path,map=baseMap){
  if(j.kind!=='litter')return path;
  const end=path.at(-1);
  return end&&gap(end,j)<1.6&&inReach(end,j)?path:route(p,waypoint(j,p,map.boxes),map);
}
export const needsStock=(r,j)=>j.tool===3&&!r.stock;
export function nearest(r){
  const p=r.player;
  if(r.held?.kind==='drink')return r.returnSpot;
  const sorted=(r.held||r.flight?bins:r.jobs).slice().sort((a,b)=>gap(a,p)-gap(b,p));
  return sorted.find(j=>j.kind==='clog'||j.kind==='bowl')||sorted.find(j=>!needsStock(r,j))||r.carts.slice().sort((a,b)=>gap(a,p)-gap(b,p))[0];
}
export const shifts=[
  {name:'Morning shift',seconds:180,jobs:20},
  {name:'Lunch rush',seconds:165,jobs:24},
  {name:'Closing shift',seconds:150,jobs:28},
];
// Two equal starting lanes, one shared checklist before the doors open.
export const sprint={name:'Porcelain Cup',seconds:90,bursts:[30,60]};
export function createRush(random=Math.random,round=0,seat=null){
  const duel=seat!==null;
  const schedule=duel?sprint:shifts[round];
  const r={
    state:'play',clock:0,elapsed:0,remaining:schedule.seconds,done:0,stock:2,tool:2,work:null,events:[],jobs:[],
    round,schedule,
    score:0,splashes:0,shot:null,drawTime:0,sign:null,walkMap:baseMap,
    wetTiles:[],slips:0,
    // One dryer at each end of the sink islands, beside the paper dispenser.
    dryers:bins.map(b=>{
      const z=b.z+(Math.sign(b.x)===b.normal?-.86:.86);
      return {x:b.x-b.normal*b.w,z,normal:b.normal,air:0,stand:{x:b.x+b.normal*.82,z}};
    }),
    held:null,flight:null,flush:urinals.map(()=>0),hinges:stalls.map(()=>({angle:0})),
    player:{tail:0,keys:0,sway:0,lean:0,x:-5.35,z:plan.north+2.26,yaw:PI+.04,vx:0,vz:0,step:0},people:[],doors:stalls.map(()=>0),
    carts:carts.map((c,i)=>({...c,id:-i-1,kind:'cart',name:'Load supplies',location:'Supply cart',duration:1,tool:-1,y:1})),
  };
  let serial=0,arrival=4;
  function add(kind,point,location,y,fixture){
    const [tool,name,duration]=tasks[kind];
    r.jobs.push({...point,id:++serial,kind,tool,name,duration,location,y,fixture});
  }
  const pick=(a,b)=>random()<.5?a:b;
  function stall(i,kind){add(kind,stalls[i],'Stall '+(i+1),1,'stall');r.hinges[i].angle=r.doors[i]=1}
  function sink(i,kind){add(kind,sinks[i],'Sink '+(i+1),1.22,'sink')}
  function floor(kind,x,z){add(kind,kind==='litter'?cup(x,z):{x,z},z<8?'North aisle':'South aisle',kind==='litter'?.165:.11,'floor')}
  if(duel){
    r.race=true;
    r.player.lane=seat?1:-1;
    r.player.x=seat?.91:-.91;r.player.z=3.36;
    for(const side of [-1,1]){
      const bay=i=>side<0?i:11-i;
      stall(bay(4),'clog');stall(bay(1),'bowl');stall(bay(5),'roll');
      stall(12+bay(4),'bowl');stall(12+bay(1),'clog');stall(12+bay(3),'roll');
      sink(side<0?2:5,'mirror');sink(side<0?9:14,'basin');
      floor('tracks',side*6.45,4.39);
      const i=side<0?1:4;
      add('urinal',urinals[i],'Urinal '+(i+1),1.1,'urinal');
    }
  }else{
    floor('tracks',-6.45,4.39);
    stall(4,'clog');stall(pick(0,2),'roll');stall(pick(8,10),'bowl');
    sink(2,'basin');sink(pick(5,6),'soap');
    floor('litter',-.6,5.1);floor('coffee',6.82,2.94);
    stall(pick(13,14),'bowl');stall(pick(16,17),'roll');stall(pick(19,20),'clog');stall(22,'roll');
    sink(pick(8,9),'soap');sink(pick(12,14),'basin');
    floor('tracks',2.1,12.3);floor('litter',-8.64,11.88);
    sink(1,'mirror');sink(11,'mirror');
    if(round>=1){
      floor('coffee',-10.68,10.55);stall(18,'clog');sink(4,'mirror');floor('tracks',8.06,5.14);
    }
    if(round>=2){
      stall(12,'roll');sink(15,'mirror');floor('litter',-9.81,2.15);stall(7,'bowl');
    }
    for(const i of [pick(1,2),pick(3,4)])add('urinal',urinals[i],'Urinal '+(i+1),1.1,'urinal');
  }
  r.goal=r.jobs.length;
  // The room releases the same mirrored batches on both machines. Keep
  // existing job objects alive so a rush never cancels work in progress.
  function rushTo(batch){
    if(!duel)return;
    while(r.batch<batch&&r.batch<sprint.bursts.length){
      const start=r.jobs.length;
      r.batch++;
      for(const side of [-1,1]){
        const bay=i=>side<0?i:11-i;
        if(r.batch===1){
          floor('coffee',side*4.15,11.54);
          sink(side<0?1:6,'soap');
          sink(side<0?10:13,'mirror');
          stall(bay(3),'bowl');
        }else{
          stall(bay(2),'clog');
          stall(12+bay(5),'bowl');
          sink(side<0?0:7,'basin');
          floor('tracks',side*10.4,3.84);
        }
      }
      for(const j of r.jobs.slice(start))r.raceTools[j.tool]++;
      r.goal=serial;
      aisles=guestMap();
    }
  }
  if(duel){
    r.batch=0;r.raceTools=tools.map((_,i)=>r.jobs.filter(j=>j.tool===i).length);
  }
  // Only guests detour around the mop jobs. Beaver can still step into a spill.
  // Bound the rotated row of five prints, including the toes at either end.
  function guestMap(){
    r.messes=[...r.jobs,...(r.extras||[])].filter(j=>j.tool===0).map(({kind,x,z,id})=>{
      if(kind==='coffee')return {x,z,w:1,d:.97};
      if(kind==='drip')return {x,z,w:.34,d:.305};
      const c=Math.abs(cos(id*.32)),s=Math.abs(sin(id*.32));
      return {x,z,w:1.13*c+.27*s,d:1.13*s+.27*c};
    });
    const obstacles=[...solids,...r.messes];
    if(r.sign)obstacles.push(r.sign);
    return navigation(obstacles);
  }
  let aisles=guestMap();
  const detour=(from,to)=>route(from,to,aisles);
  const atSink=s=>({x:s.x,z:s.z+s.side*.67});
  function standingRoom(p){
    return walkable(p,aisles.boxes)&&!r.jobs.some(j=>j.kind==='litter'&&j.y<.39&&gap(j,p)<.6);
  }
  function cleanSink(side,q){
    return sinks.filter(s=>s.side===side&&standingRoom(atSink(s))&&
      !r.jobs.some(j=>j.fixture==='sink'&&j.i===s.i)&&!r.people.some(o=>o.sink===s.i))
      .sort((a,b)=>gap(q,a)-gap(q,b))[0];
  }
  // Keep both friends together and facing each other when shifting their meeting spot.
  function meeting(x,z,spread){
    for(const dx of [0,1,-1,2,-2,3,-3,4,-4,5,-5]){
      const pair=[-1,1].map(s=>({x:x+dx*Math.sign(x)+s*spread,z:z+s*.31}));
      if(pair.every(standingRoom))return pair;
    }
  }
  // Both entrances turn behind a privacy wall. Spawn and retire travelers
  // beyond the bend, never on the welcome mat in the player's sight line.
  function passage(side,lane=0){
    return [
      {x:side*(plan.hall+lane),z:13.4},
      {x:side*(plan.hall+lane),z:8+lane},
      {x:side*(plan.wall-.8),z:8+lane}
    ];
  }
  function leave(q){
    const [end,turn,mat]=passage(Math.sign(q.x)||1,.39);
    q.phase='exit';q.sink=null;q.path=[...detour(q,mat),turn,end];
  }
  function findDryer(q){
    if(q.errand)return false;
    const d=r.dryers.filter(d=>Math.sign(d.x)===Math.sign(q.x)&&
      !r.people.some(o=>o.dryer===d)&&standingRoom(d.stand)&&gap(d.stand,r.player)>.84)
      .sort((a,b)=>gap(a,q)-gap(b,q))[0];
    if(!d)return false;
    const path=detour(q,d.stand);
    if(!path.length)return false;
    q.sink=null;q.dryer=d;q.phase='toDryer';q.path=path;
    return true;
  }
  function dryerFans(dt){
    const p=r.player;
    for(const d of r.dryers){
      // A sensor faces the aisle. Beaver can also trigger it with his tool.
      const ahead=(p.x-d.x)*d.normal;
      const near=ahead>.5&&ahead<1.36&&Math.abs(p.z-d.z)<.42&&sin(p.yaw)*d.normal<-.6;
      const hands=r.people.some(q=>q.dryer===d&&q.phase==='blowing'&&!(q.splashedUntil>r.clock)&&
        gap(q.body||q,d.stand)<.45&&q.wait<2.12&&q.wait>.18);
      const on=near||hands;
      d.air+=((on?1:0)-d.air)*(1-Math.exp(-dt*(on?13:5)));
      if(d.air<.002)d.air=0;
    }
  }
  function bayPath(s){
    const point=(x,z)=>({x:s.x+s.side*x,z:s.z+s.side*z});
    return [point(0,.91),point(.03,-.43),point(.68,-1.22),point(.72,-2.13)];
  }
  // Give each species a rotating wardrobe. Reserve an outfit for the whole visit,
  // including a conversation, the walk past the mirrors and the exit.
  const nextLook=[1,3,2,0,3,1].map(v=>(v+round)%4);
  const rotation=[4,0,1,5,2,3];
  let arrivals=0;
  function traveler(style=rotation[arrivals++%rotation.length]){
    // Friends can linger until Beaver gets close enough to hear their story.
    // Don't send their doubles through the entrance while they're still here.
    for(let species=0;species<rotation.length;species++){
      for(let i=0;i<4;i++){
        const variant=nextLook[style];
        nextLook[style]=(variant+1)%4;
        if(!r.people.some(q=>q.style===style&&q.variant===variant))
          return {id:++serial,style,variant};
      }
      style=(style+1)%rotation.length;
    }
    throw Error('No available traveler');
  }
  function shortVisit(u){
    const [start,turn,mat]=passage(-u.normal,-.38);
    const approach={x:u.x+1.45*u.normal,z:u.z};
    r.people.push({...start,urinal:u.i,...traveler(),phase:'approach',
      walk:0,yaw:PI,path:[turn,mat,...detour(mat,approach),{x:u.x+u.normal*.873,z:u.z}]});
  }
  function enter(side,dest){
    const [start,turn,mat]=passage(side,-.38);
    const q={...start,...traveler(),phase:'passingIn',walk:0,yaw:PI,path:[turn,mat,...detour(mat,dest)]};
    r.people.push(q);
    return q;
  }
  function refresh(obstacle){
    aisles=guestMap();
    if(!obstacle)return;
    // Preserve stall and sink destinations when an obstacle intersects an active walk.
    const box=obstacle===r.sign?r.sign:r.messes.at(-1);
    for(const q of r.people){
      if(!q.path?.length||q.phase==='inside')continue;
      const path=[];
      for(const goal of q.path){
        if(!walkable(goal,[box]))continue;
        const from=path.at(-1)||q;
        if(clear(from,goal,.425,aisles.boxes))path.push(goal);
        else path.push(...detour(from,goal));
      }
      q.path=path;
    }
  }
  // One sign follows the mop. No separate input, inventory or pickup trip.
  function markFloor(tile){
    if(marked(r,tile)){r.sign.until=tile.dryAt;return}
    const p=r.player,yaw=atan2(p.x-tile.x,p.z-tile.z);
    for(const radius of [1.15,1.55,.72])for(let i=0;i<12;i++){
      const angle=yaw+PI/2+i*PI/6;
      const x=tile.x+radius*sin(angle),z=tile.z+radius*cos(angle);
      const sign={x,z,w:.39,d:.39,yaw,placedAt:r.clock,until:tile.dryAt};
      // Leave an uninterrupted lane for stall doors, basins and the two entrances.
      const row=min(z-plan.north,plan.south-z);
      if(Math.abs(x)>13.2||row<1.98||row>8-plan.north-2.77||!clear(p,sign,.41)||!walkable(sign,r.messes))continue;
      if(!scenes.signFits(sign))continue;
      const overlaps=a=>a&&Math.abs(a.x-x)<.93&&Math.abs(a.z-z)<.93;
      if(overlaps(p)||sinks.some(s=>overlaps(waypoint(s,p))))continue;
      if(r.people.some(q=>overlaps(q)||overlaps(q.body)||overlaps(q.path?.at(-1))))continue;
      if(r.people.some(q=>q.phase==='pass'&&!clear(q,q.path.at(-1),.425,[sign])))continue;
      if(r.jobs.some(j=>j.kind==='litter'&&overlaps(j)))continue;
      r.sign=sign;r.walkMap=navigation([...solids,sign]);refresh(sign);return;
    }
  }
  const scenes=incidents(r,{bins,sinks,gap,detour,leave,enter,refresh});
  function guest(i,phase){
    const s=stalls[i], [start,turn,mat]=passage(i%2?1:-1,-.38);
    const q={...start,stall:i,...traveler(),phase,walk:0,yaw:0,wait:1+random()*4};
    const [door,...inside]=bayPath(s);
    q.path=[turn,mat,...detour(mat,door)];
    if(phase==='in'&&i===6&&!r.elapsed)Object.assign(q,{x:1,z:4.8,path:[door]});
    q.path.push(...inside);
    if(phase==='inside')Object.assign(q,q.path.at(-1),{yaw:s.side>0?0:PI});
    else q.yaw=atan2(q.path[0].x-q.x,q.path[0].z-q.z);
    r.people.push(q);
    return q;
  }
  if(!duel){
    guest(6,'in');
    Object.assign(guest(1,'inside'),{errand:'coffee',carryCoffee:true});
    Object.assign(guest(15,'inside'),{errand:'towels',wait:22});
    guest(9,'in');
  }
  // Pairs wait beside the wash islands, then leave together after their story.
  const corner=pick(-1,1);
  function buddies(x,z,story,style,arriving=false){
    const spread=arriving?.8:.765,pair=meeting(x,z,spread);
    if(!pair)return;
    for(const speaker of [0,1]){
      const side=speaker?1:-1;
      const q={...traveler(style+speaker),phase:'chat',...pair[speaker],
        regular:style===0||style===2?regulars[(style===2?6:0)+2*round+speaker]:null,
        yaw:atan2(-side*spread,-side*.31),walk:0,story,speaker};
      if(arriving){
        const [start,turn,mat]=passage(Math.sign(x),side*.44);
        Object.assign(q,start,{phase:'meet',yaw:PI});
        q.path=[turn,mat,...detour(mat,pair[speaker])];
      }
      r.people.push(q);
    }
  }
  // Vary which regulars arrive at Beaver's end of the room.
  const front=random()<.5?2:0;
  if(!duel)buddies(-2.83,3.08,['sign','fish',corner>0?'shop':'trip'][round],front);
  if(!duel)buddies(5.05,12.28,corner>0?'map':'hat',2-front);
  let secondPair=false,visits=0;
  // Check the visible feet, not a future waypoint. Keep the guest's path and
  // reservation through the skid, so he can resume even if the sign moves.
  function walkingSpeed(q){
    if(!q.slip){
      for(const tile of r.wetTiles){
        if(gap(q.body||q,tile)>tile.radius)continue;
        if(marked(r,tile)){q.careful=true;continue}
        if(tile.fallen.has(q.id))continue;
        tile.fallen.add(q.id);
        q.slip={start:r.clock,foot:sin(q.walk)<0?-1:1};
        r.slips++;
        break;
      }
    }
    if(!q.slip)return q.careful?1.18:(q.regular?.pace??2.18);
    const t=r.clock-q.slip.start;
    return 3.35*max(0,1-t/.34)+2.18*clamp((t-.94)/.36,0,1);
  }
  function travelers(dt){
    for(let i=r.wetTiles.length-1;i>=0;i--)if(r.clock>=r.wetTiles[i].dryAt)r.wetTiles.splice(i,1);
    if(r.sign&&r.clock>=r.sign.until){
      r.sign=null;r.walkMap=baseMap;refresh();
    }
    if(duel){
      for(const s of stalls)r.doors[s.i]=hinge(r.hinges[s.i],r.jobs.some(j=>j.fixture==='stall'&&j.i===s.i),dt);
      return;
    }
    arrival-=dt;scenes.update(dt);
    if(!secondPair&&r.elapsed>34){
      secondPair=true;
      buddies(8,3.8,corner>0?'trip':'shop',4,true);
      buddies(-8,12.2,corner>0?'hat':'map',1,true);
    }
    if(arrival<=0&&r.people.filter(q=>!q.story&&!q.side).length<7+round){
      const free=stalls.filter(s=>!r.jobs.some(j=>j.fixture==='stall'&&j.i===s.i)&&!r.people.some(q=>q.stall===s.i));
      const available=urinals.filter(u=>!r.jobs.some(j=>j.kind==='urinal'&&j.i===u.i)&&!r.people.some(q=>q.urinal===u.i));
      if(visits++%3===0&&available.length)shortVisit(available[Math.floor(random()*available.length)]);
      else if(free.length)guest(free[Math.floor(random()*free.length)].i,'in');
      arrival=(3.2+random()*3.4)/(1+round*.32);
    }
    for(const q of r.people){
      q.careful=false;
      if(q.slip&&r.clock-q.slip.start>=1.3)q.slip=null;
      if(q.splashedUntil>r.clock)continue;
      if(q.restoreYaw!=null){
        const delta=q.restoreYaw-q.yaw;
        q.yaw+=atan2(sin(delta),cos(delta))*min(1,dt*14);
        if(Math.abs(sin(delta/2))<.02)delete q.restoreYaw;
      }
      if(scenes.guest(q,dt))continue;
      if(q.phase==='blowing'){
        q.wait-=dt;
        if(q.wait>0)continue;
        q.dryer=null;leave(q);
      }
      if(q.phase==='chat'){
        if(!q.leaving||r.clock<q.leaving)continue;
        leave(q);
      }
      if(q.phase==='urinal'){
        q.wait-=dt;
        if(q.wait>0)continue;
        const u=urinals[q.urinal];
        const sink=cleanSink(u.normal,q);
        if(!sink)continue;
        q.phase='wash';q.sink=sink.i;q.urinal=null;
        const walkOut={x:u.x+u.normal*1.52,z:u.z};
        q.path=[walkOut,...detour(walkOut,atSink(sink))];
        r.flush[u.i]=r.clock+1.27;
      }
      if(q.phase==='inside'||q.phase==='washing'){
        if(q.phase==='inside'){
          const yaw=stalls[q.stall].side>0?0:PI;
          q.yaw+=atan2(sin(yaw-q.yaw),cos(yaw-q.yaw))*min(1,dt*6);
        }
        q.wait-=dt;
        if(q.wait>0)continue;
        if(q.phase==='inside'){
          const s=cleanSink(-stalls[q.stall].side,q);
          if(!s)continue;
          const [door,threshold,aisle]=bayPath(stalls[q.stall]);
          q.sink=s.i;q.phase='wash';
          q.path=[aisle,threshold,door,...detour(door,atSink(s))];
        }else if(!scenes.afterWash(q)&&!findDryer(q))leave(q);
      }
      // Wait in the clear space beside the bowl until the door is open.
      if(q.phase==='wash'&&q.stall!=null&&r.doors[q.stall]<.91&&gap(q,stalls[q.stall])>2.12&&
        (q.z-stalls[q.stall].z)*stalls[q.stall].side<0)continue;
      const goal=q.path[0];
      if(!goal)continue;
      const dx=goal.x-q.x,dz=goal.z-q.z,dist=hypot(dx,dz);
      if(dist<.035){
        if(q.slip)continue;
        q.path.shift();
        if(q.path.length)continue;
        if(scenes.arrive(q))continue;
        if(q.phase==='meet'){q.phase='chat';q.yaw=atan2(q.speaker?-1:1,q.speaker?-.4:.4)}
        else if(q.phase==='approach'){q.phase='urinal';q.wait=3.4+random()*2;q.yaw=-urinals[q.urinal].normal*PI/2}
        else if(q.phase==='in'){q.phase='inside';q.wait=5+random()*4}
        else if(q.phase==='wash'){q.phase='washing';q.wait=2.8;q.yaw=q.z<8?0:PI;scenes.wash(q)}
        else if(q.phase==='toDryer'){q.phase='blowing';q.wait=2.32;q.yaw=-q.dryer.normal*PI/2}
        else q.phase='gone';
      }else{
        const step=min(dist,dt*walkingSpeed(q));
        const turn=atan2(dx,dz)-q.yaw;
        q.yaw+=atan2(sin(turn),cos(turn))*min(1,dt*13);
        q.walk+=step*(q.regular?.step??4);q.x+=dx/dist*step;q.z+=dz/dist*step;
      }
    }
    r.people=r.people.filter(q=>q.phase!=='gone');
    stalls.forEach((s,i)=>{
      const open=(i===4&&r.duck&&r.duck.z<plan.north+.32)||r.jobs.some(j=>j.fixture==='stall'&&j.i===i)||r.people.some(q=>q.stall===i&&(q.phase==='in'||q.phase==='wash')&&gap(q,s)<2.53);
      r.doors[i]=hinge(r.hinges[i],open,dt);
    });
  }
  // A narrow cone from the bottle stops at the first visitor or solid counter.
  function squirt(target){
    if(r.state!=='play'||r.tool!==spray||r.shot?.age<.32)return false;
    const p=r.player,angle=atan2(target.x-p.x,target.z-p.z);
    const from={x:p.x-.42*cos(angle)+.486*sin(angle),y:1.16,z:p.z+.42*sin(angle)+.486*cos(angle)};
    const dx=target.x-from.x,dz=target.z-from.z,dy=target.y-from.y;
    const len=hypot(dx,dy,dz)||.001;
    let end=min(1,5.6/len),hit;
    const point=u=>({x:from.x+dx*u,y:from.y+dy*u,z:from.z+dz*u});
    for(let i=0;i<=42;i++){
      const u=end*i/42,v=point(u);
      if(v.y<.04||v.z<plan.north-.12||v.z>plan.south+.12||Math.abs(v.x)>plan.wall||
        islands.some(b=>Math.abs(v.x-b.x)<b.w&&Math.abs(v.z-8)<(v.y<1.12?b.d:.08))){
        end=u;break;
      }
      hit=r.people.find(q=>q.phase!=='inside'&&v.y<1.82&&gap(v,q.body||q)<.325+.047*len*u);
      if(hit){end=u;break}
      const item=r.jobs.find(j=>j.kind==='litter'&&j!==r.held&&j!==r.flight&&Math.abs(v.y-j.y)<.26&&gap(v,j)<.32);
      if(item){
        item.vx+=dx/len*2.7;item.vz+=dz/len*2.7;item.vy+=.56;item.spin+=2;
        end=u;break;
      }
    }
    r.shot={age:0,from,to:point(end),angle};
    r.events.push({type:'spray'});
    if(hit){
      if(hit.body){hit.body.xSpeed+=dx/len*4;hit.body.zSpeed+=dz/len*4}
      // A flinch has a fixed endpoint. Give a passerby time to move clear
      // even if the player keeps pulling the trigger.
      if((hit.splashedUntil??-2)+.8<=r.clock){
        hit.splashedUntil=r.clock+1.12;
        if(hit.phase==='chat'||hit.phase==='washing'||hit.phase==='blowing')hit.restoreYaw??=hit.yaw;
        hit.yaw=atan2(p.x-hit.x,p.z-hit.z);
      }
      r.score-=50;r.splashes++;
      r.events.push({type:'splash'});
      scenes.sprayed(hit);
      r.work=null;
    }
    return true;
  }
  function use(j){
    if(!j||r.work||r.state!=='play'||!inReach(r.player,j))return false;
    if(r.held){
      if(r.tool!==4||(r.held.kind==='drink'?j!==r.returnSpot:!bins.includes(j)))return false;
    }else if(j.kind==='cart'){
      if(!r.carts.includes(j)||r.stock>=3)return false;
    }else if(!(j.extra?r.extras:r.jobs).includes(j)||j.tool!==r.tool||needsStock(r,j))return false;
    r.work={j,time:0,nextSpray:.09};
    return true;
  }
  function complete(j){
    if(j.extra)scenes.finish(j);
    else finishJob(j);
    if(j.tool===0&&!duel){
      const tile={x:j.x,z:j.z,radius:j.kind==='drip'?.56:1.16,dryAt:r.clock+12,fallen:new Set()};
      r.wetTiles.push(tile);
      markFloor(tile);
    }
  }
  function finishJob(j){
    if(!duel&&j.kind==='clog'&&j.i===4){
      // The missing bath toy clears the lip, bounces and joins the loose
      // props in the aisle. It never adds another job to the checklist.
      r.duck={...cup(j.x-.19,j.z-plan.bowl),kind:'duck',y:.96,vx:.88,vy:5.35,vz:3.39,yaw:-2.89,spin:6.1,start:r.clock};
      scenes.surprise();
    }
    if(j.kind==='urinal')r.flush[j.i]=r.clock+1.27;
    if(j.kind==='cart')r.stock=3;
    else {
      r.jobs.splice(r.jobs.indexOf(j),1);r.done++;r.score+=100;
      if(j.tool===3)r.stock--;
      if(j.tool===0)aisles=guestMap();
    }
    r.events.push({type:'clean',j});
    if(!duel&&j.kind==='coffee')scenes.finish(j);
  }
  // Yield sideways instead of pushing the other player. The other seat's
  // position can be a packet behind, so it must never stop forward travel.
  function passRival(p,routed){
    const q=r.rival.player,dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);
    if(d>1.48){r.touching=false;return}
    if(r.work||r.rival.work?.j.fixture==='stall')return;
    const speed=hypot(p.vx,p.vz);
    const closing=((p.vx-q.vx)*dx+(p.vz-q.vz)*dz)/max(.01,d);
    if(d<1.12&&!r.touching&&closing>4.9&&r.clock>=(r.bumpUntil||0)){
      r.touching=true;r.bumpUntil=r.clock+.85;
      const kick=(dx*cos(p.yaw)-dz*sin(p.yaw)>0?-1:1)*min(3.8,closing*.52);
      p.swaySpeed=(p.swaySpeed||0)+kick;
      q.swaySpeed=(q.swaySpeed||0)-kick*cos(p.yaw-q.yaw);
      r.events.push({type:'bump'});
    }
    if(routed||speed<.1||closing<=0)return;
    const ux=p.vx/speed,uz=p.vz/speed;
    const along=dx*ux+dz*uz,across=dx*uz-dz*ux;
    if(along<=0||Math.abs(across)>=1.06)return;
    // Two head-on runners both keep right. A short detour on manual
    // controls leaves the camera alone. Routes must still hit exact corners.
    let side=across<-.025?1:-1;
    // At a wall or counter, squeeze through on the open side.
    if(Math.abs(across)<.15){
      const x=p.x+uz*side*.56,z=p.z-ux*side*.56;
      if(Math.abs(x)>limits.x||z<limits.near||z>limits.far||!walkable({x,z},r.walkMap.boxes))side=-side;
    }
    return side*min(.78,(1.06-Math.abs(across))*1.6,(1.48-d)*1.65);
  }
  function advance(dt,input={}){
    if(r.state!=='play')return;
    r.elapsed+=dt;r.clock+=dt;
    r.drawTime=max(0,r.drawTime-dt);
    if(r.shot&&(r.shot.age+=dt)>.46)r.shot=null;
    const p=r.player;
    let dx=input.x||0,dz=input.z||0;
    const len=hypot(dx,dz);
    if(len>1){dx/=len;dz/=len}
    if(r.work&&len>.3&&!r.flight)r.work=null;
    const vx=p.vx,vz=p.vz;
    const slick=r.jobs.some(j=>j.kind==='coffee'&&gap(j,p)<.74);
    const speed=input.run?6.7:4.48,accel=1-Math.exp(-dt*(slick?7.2:25));
    p.vx+=(dx*speed-p.vx)*accel;p.vz+=(dz*speed-p.vz)*accel;
    const slip=r.rival&&passRival(p,input.routed)||0;
    // Rotate displacement only. Holding the stick keeps the same top speed
    // and aim, without accumulating sideways velocity against a wall.
    const forward=Math.sqrt(1-slip*slip);
    const x=clamp(p.x+(forward*p.vx+slip*p.vz)*dt,-limits.x,limits.x);
    const z=clamp(p.z+(forward*p.vz-slip*p.vx)*dt,limits.near,limits.far);
    if(walkable({x,z:p.z},r.walkMap.boxes))p.x=x;else p.vx=0;
    if(walkable({x:p.x,z},r.walkMap.boxes))p.z=z;else p.vz=0;
    if(Math.abs(p.x)===limits.x&&p.x*p.vx>0)p.vx=0;
    if((p.z===limits.near&&p.vz<0)||(p.z===limits.far&&p.vz>0))p.vz=0;
    const ax=p.vx-vx,az=p.vz-vz;
    p.swaySpeed=(p.swaySpeed||0)-.37*(ax*cos(p.yaw)-az*sin(p.yaw));
    p.leanSpeed=(p.leanSpeed||0)+.43*(ax*sin(p.yaw)+az*cos(p.yaw));
    spring(p,'sway',0,13,.6,dt);
    if(r.rival)spring(r.rival.player,'sway',0,13,.6,dt);
    spring(p,'lean',0,15,.61,dt);
    p.step+=dt*hypot(p.vx,p.vz)*3.12;
    const j=r.work?.j;
    const yaw=r.shot?.angle??(j&&j.tool!==4?atan2(j.x-p.x,j.z-p.z):input.facing??p.yaw);
    const turn=atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))*min(1,dt*19);
    p.yaw+=turn;
    // The heavy tail trails a turn. Belt keys take longer to stop swinging.
    p.tail=clamp(p.tail-turn*.58,-.77,.77);
    spring(p,'tail',p.sway,11,.65,dt);
    p.keysSpeed=(p.keysSpeed||0)+.75*(ax*sin(p.yaw)+az*cos(p.yaw));
    spring(p,'keys',.2*sin(p.step)*min(1,hypot(p.vx,p.vz)/4),8,.28,dt);
    travelers(dt);
    const bodies=crowd(r,dt);
    dryerFans(dt);
    litter(r,bodies,dt,complete);
    if(j&&r.work){
      r.work.time+=dt;
      if(j.kind==='mirror'&&r.work.time>=r.work.nextSpray){
        r.work.nextSpray+=.397;
        squirt({x:j.x,y:2.13,z:j.z-.92*j.side});
      }
      // Hold the last pose until the room awards the job. Only the
      // server can retire a shared fixture, including in a photo finish.
      if(duel&&j.id>0){
        r.work.time=min(r.work.time,j.duration);
      }else if(r.work&&r.work.time>=j.duration){
        if(j.kind==='litter'){
          r.held=j;r.events.push({type:'picked'});
        }else if(j.kind!=='bin')complete(j);
        r.work=null;
      }
    }
    if(duel)return;
    r.remaining=max(0,schedule.seconds-r.elapsed);
    if(r.remaining<1e-7)r.remaining=0;
    if(!r.jobs.length)r.state='won';
    else if(!r.remaining)r.state='late';
    if(r.state!=='play')r.events.push({type:r.state});
  }
  function award(j,ours){
    if(!duel||!r.jobs.includes(j))return;
    if(r.work?.j===j)r.work=null;
    if(ours)finishJob(j);
    else{
      r.jobs.splice(r.jobs.indexOf(j),1);
      if(j.tool===0)aisles=guestMap();
      if(j.kind==='urinal')r.flush[j.i]=r.clock+1.27;
    }
  }
  return {r,advance,use,squirt,award,rushTo,drop:()=>r.state==='play'&&r.held?.kind!=='drink'&&release(r)};
}
