import assert from 'node:assert/strict';
import {liquid,mopTarget,pump,waterEffects} from '../src/world/water.js';
import {chase,contact} from '../src/world/chase.js';
import {createRush,waypoint} from '../src/world/rush.js';
const dt=1/120;
for(const [kind,duration] of [['coffee',1.35],['drip',.71]]){
  const j={kind,duration,x:0,z:0};
  const original=structuredClone(liquid(j,0));
  let last=original.length,sliding=0;
  for(let i=1;i<=Math.round(duration*120);i++){
    const u=i*dt/duration,positions=liquid(j,u);
    const remaining=positions.reduce((s,p)=>s+p.area,0);
    assert(remaining<=last&&remaining>=0);
    last=remaining;
    if(u<.11)assert.deepEqual(positions,original);
    if(i%12===0)assert.deepEqual(positions,liquid({...j},u),'replay drift');
    if(positions.some(p=>p.area>0&&p.vx>.1))sliding++;
    const target=mopTarget(j,u);
    assert(Number.isFinite(target.x+target.z+target.yaw));
  }
  assert(last===0&&sliding>0);
  assert.deepEqual(liquid(j,0),original,'Restart must reset water');
  console.log(kind,sliding,'ticks of moving liquid. All absorbed. Rewind and delayed replay agree.');
}
let peaks=0,prev=0;
for(let i=0;i<=1000;i++){
  const {compression,level,drain}=pump(i/1000);
  assert(level>=.8&&level<1.02&&drain>=0&&drain<=1);
  if(compression>.99&&prev<=.99)peaks++;
  prev=compression;
}
assert.equal(peaks,3);assert.equal(pump(1).drain,1);
const instances=[];
const water=waterEffects({add:(key,col,...params)=>{assert(params.every(Number.isFinite));instances.push(key)}});
for(let i=0;i<=222;i++){
 const u=i/222;
 instances.length=0;
 water.plunge(u,1.85);water.suds(u);water.suds(u,true);water.glass(u,1.26);
 if(i===0||i===222)assert.equal(instances.length,0);
}
console.log('Three plunges, finite splash and foam paths, no particles left at completion.');
let shots=0;
for(const [w,h] of [[1280,720],[402,690],[844,352]]){
  for(const reduce of [true,false]){
    const g=createRush(()=>.45),{r}=g;
    for(const j of r.jobs.filter(q=>['clog','bowl'].includes(q.kind))){
      const p=r.player,cam=chase();Object.assign(p,waypoint(j,p));r.tool=j.tool;
      cam.lens(p,w,h);
      for(let k=0;k<120;k++){cam.face(p,j);cam.update(dt,p,reduce,j)}
      assert(g.use(j));const aim=contact(j);
      for(let k=0;k<Math.round(j.duration*60);k++){
        g.advance(dt);cam.face(p,j);cam.update(dt,p,reduce,j,r.work);
      }
      const lens=cam.lens(p,w,h);
      const [x,y]=lens.project(aim.x,aim.y,aim.z);
      assert(x>w*.1&&x<w*.9&&y>h*.13&&y<h*.8);
      assert.equal(cam.rig.detail===0,reduce);
      g.advance(dt,{x:1});assert.equal(r.work,null);
      for(let k=0;k<85;k++)cam.update(dt,p,reduce);
      assert.equal(cam.rig.detail,0);shots++;
    }
  }
}
console.log(shots,'stall camera checks including both walls, reduced motion and cancellation.');
