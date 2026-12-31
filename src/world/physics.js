// Meters, seconds. The shift advances these constraints at 120 Hz.
const {abs,min,max,hypot,sign,cos,sin,exp}=Math;
const gravity=9.81;
// The 12 bays on each side share these dimensions with the camera and radar.
export const plan={north:-1,south:17,bay:2.68,depth:3.52,wall:16.32,edge:15.16,bowl:2.41,hall:19.1};
export const islands=[-1,1].map(s=>({x:s*6.03,z:8,w:3.87,d:1.28}));
export const bins=islands.flatMap((b,i)=>[-1,1].map(normal=>({
  normal,x:b.x+normal*(b.w+.32),y:.94,z:b.z,w:.32,d:.57,
  name:'Drop in the trash can',location:'Waste',fixture:'bin',kind:'bin',
  tool:4,id:-10-2*i-(normal+1)/2,duration:.64
})));
export const solids=[...islands,...bins];
export function spring(body,key,target,rate,drag,dt){
  const speed=key+'Speed';
  body[speed]=(body[speed]||0)+dt*((target-body[key])*rate*rate-2*drag*rate*(body[speed]||0));
  body[key]+=dt*body[speed];
}
// Push a disc out along the shallowest contact normal. Reflect only incoming velocity.
function contact(o,b,r,bounce){
  const dx=o.x-b.x,dz=o.z-b.z;
  const x=b.w+r-abs(dx),z=b.d+r-abs(dz);
  if(x<=0||z<=0)return;
  const k=x<z?'x':'z',v='v'+k,n=sign(x<z?dx:dz)||1;
  o[k]+=min(x,z)*n;
  if(o[v]*n<0)o[v]*=-bounce;
}
function separate(a,b,width,share){
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);
  if(d>=width)return;
  const nx=d?dx/d:1,nz=d?dz/d:0,overlap=width-d;
  const push=max(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz);
  b.x+=nx*overlap*share;b.z+=nz*overlap*share;
  b.vx+=nx*push*share;b.vz+=nz*push*share;
  if(share<1){
    a.x-=nx*overlap*(1-share);a.z-=nz*overlap*(1-share);
    a.vx-=nx*push*(1-share);a.vz-=nz*push*(1-share);
  }
}
// Navigation supplies a moving goal. Bodies can yield to passing traffic without
// losing their place in the queue or changing a conversation's destination.
export function crowd(r,dt){
  const bodies=[];
  for(const q of r.people){
    const b=q.body??={x:q.x,z:q.z,vx:0,vz:0};
    spring(b,'x',q.x,24,.92,dt);
    spring(b,'z',q.z,24,.92,dt);
    b.vx=b.xSpeed;b.vz=b.zSpeed;
    bodies.push(b);
  }
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<bodies.length;i++){
      const b=bodies[i];
      for(let k=0;k<i;k++)separate(bodies[k],b,.71,.5);
      separate(r.player,b,.77,1);
      for(const box of solids)contact(b,box,.32,0);
      if(r.sign)contact(b,r.sign,.38,0);
      for(const mess of r.messes)contact(b,mess,.38,0);
      b.xSpeed=b.vx;b.zSpeed=b.vz;
    }
  }
  // A later collision in the last pass can nudge an earlier guest back onto a stain.
  for(const b of bodies){
    if(r.sign)contact(b,r.sign,.38,0);
    for(const mess of r.messes)contact(b,mess,.38,0);
    b.xSpeed=b.vx;b.zSpeed=b.vz;
  }
  return bodies;
}
export function hinge(door,open,dt){
  spring(door,'angle',+open,open?15:8,.68,dt);
  if(door.angle<0||door.angle>1){
    door.angle=min(1,max(0,door.angle));
    door.angleSpeed*=abs(door.angleSpeed)>.07?-.28:0;
  }
  return door.angle;
}
export function cup(x,z){
  return {x,y:.165,z,vx:0,vy:0,vz:0,roll:0,spin:0,yaw:x,free:0};
}
function kick(j,b){
  const dx=j.x-b.x,dz=j.z-b.z,d=hypot(dx,dz);
  if(d>.54||d<.001)return;
  const nx=dx/d,nz=dz/d;
  const speed=min(4,((b.vx-j.vx)*nx+(b.vz-j.vz)*nz)*1.14);
  if(speed<.28)return;
  j.vx+=nx*speed;j.vz+=nz*speed;
  j.vy=max(j.vy,speed*.23);j.spin=1.7*(nx-nz);
}
function throwInto(j,bin,time){
  j.vx=(bin.x-j.x)/time;j.vz=(bin.z-j.z)/time;
  j.vy=(bin.y-j.y)/time+gravity*time*.5;
  j.spin=3;j.free=.55;
}
export function release(r){
  if(!r.held||r.flight)return false;
  const j=r.held,p=r.player;
  Object.assign(j,{vx:p.vx*.72,vy:.2,vz:p.vz*.72,spin:2,free:.32});
  r.held=null;r.work=null;
  j.released=true;
  r.events.push({type:'dropped'});
  return true;
}
export function litter(r,bodies,dt,complete){
  const p=r.player;
  const loose=[];
  for(const j of r.duck?[...r.jobs,r.duck]:r.jobs){
    if(j.kind!=='litter'&&j!==r.duck)continue;
    const grabbing=r.work?.j===j;
    if(j===r.held||grabbing){
      if(grabbing&&r.work.time<.39){
        r.work.origin={x:j.x,y:j.y,z:j.z};
        continue;
      }
      const a=grabbing?min(1,(r.work.time-.39)/.45):1,t=a*a*(3-2*a);
      const base=grabbing?r.work.origin:j;
      const yaw=p.yaw,reach=1.04+.048*cos(p.step),offset=-.58+p.sway;
      j.x=base.x+(p.x+sin(yaw)*reach+cos(yaw)*offset-base.x)*t;
      j.z=base.z+(p.z+cos(yaw)*reach-sin(yaw)*offset-base.z)*t;
      j.y=base.y+(1.12+.045*sin(p.step)-base.y)*t;
      j.yaw=yaw;
      j.released=false;
      // Shorten the grip near partitions so the cup stays on the aisle side.
      j.x=max(-plan.edge-.3,min(plan.edge+.3,j.x));j.z=max(plan.north+.28,min(plan.south-.28,j.z));
      for(const counter of islands)contact(j,counter,.17,0);
      j.vx=j.vz=j.vy=j.spin=0;
      if(j===r.held&&r.work?.j.kind==='bin'&&r.work.time>=.18){
        r.flight=j;r.held=null;throwInto(j,r.work.j,.39);
      }
      continue;
    }
    j.free=max(0,j.free-dt);
    if(j!==r.flight&&j.y<.56)for(const d of r.dryers||[]){
      const reach=(j.x-d.x)*d.normal,offset=j.z-d.z;
      if(!d.air||reach<.24||reach>1.58||abs(offset)>.46)continue;
      const push=dt*d.air*(1.58-reach)*(1-abs(offset)/.46);
      j.vx+=11*push*d.normal;j.vz+=offset*push*15;j.spin+=push*9;
    }
    if(!j.free&&j.y<.38){
      kick(j,p);
      for(const b of bodies)kick(j,b);
    }
    const before=j.y;
    j.x+=j.vx*dt;j.z+=j.vz*dt;
    j.y+=dt*(j.vy-.5*gravity*dt);j.vy-=gravity*dt;
    j.roll+=dt*(cos(j.yaw)*j.vx-sin(j.yaw)*j.vz)/.165;
    j.yaw+=dt*j.spin;
    if(before>.94&&j.y<=.94){
      const bin=bins.find(b=>abs(j.x-b.x)<.28&&abs(j.z-b.z)<.5);
      if(bin&&(r.flight===j||j.released)){
        if(r.flight===j){r.flight=null;r.work=null}
        complete(j);
        return;
      }
    }
    if(j.y<=.165){
      j.y=.165;j.released=false;
      j.vy=j.vy<-.46?-.31*j.vy:0;
      const friction=exp(-dt*3.14);
      j.vx*=friction;j.vz*=friction;j.spin*=friction;
      if(hypot(j.vx,j.vz)<.025)j.vx=j.vz=j.spin=0;
      if(j===r.flight){r.flight=null;r.work=null}
    }
    if(j===r.flight)continue;
    if(j.y<.39){
      // A dropped cup can roll up to someone who is standing still, too.
      if(!j.free)for(const b of bodies)separate(b,j,.45,1);
      for(const other of loose)separate(other,j,.365,.5);
      loose.push(j);
    }
    if(j===r.duck&&r.clock-j.start<1&&j.z<plan.north+.32)continue;
    for(const [k,low,high] of [['x',-plan.edge-.03,plan.edge+.03],['z',plan.north+.32,plan.south-.32]]){
      if(j[k]<low||j[k]>high){
        j[k]=max(low,min(high,j[k]));j['v'+k]*=-.51;
      }
    }
    // The can is attached to the counter. Reject stray drops to its open side.
    for(const b of solids){
      if(b.kind==='bin'&&j.y>b.y)continue;
      if(b.kind==='bin'&&abs(j.x-b.x)<b.w+.17&&abs(j.z-b.z)<b.d+.17){
        j.x=b.x+b.normal*(b.w+.17);
        j.vx=b.normal*abs(j.vx)*.45;
      }else contact(j,b,.17,.45);
    }
    if(r.sign&&j.y<1.12)contact(j,r.sign,.17,.45);
    j.location=j.z<8?'North aisle':'South aisle';
  }
}
