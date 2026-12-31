import { camera } from './renderer.js';
import { plan, bins, islands, gap, clear } from './rush.js';

const {sin,cos,min,max,atan2,hypot,PI}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const arc=a=>atan2(sin(a),cos(a));

// Movement follows the lens, independent of the tool animation.
export function relative(x,z,yaw){
  return {x:x*cos(yaw)+z*sin(yaw),z:z*cos(yaw)-x*sin(yaw)};
}

// Keep a visitor solid until his body actually occludes the line to Beaver.
// Fade the entire visitor before the lens can intersect his head.
export function guestVisibility(view,p,b){
  const [ex,ey,ez]=view.eye;
  const dx=ex-p.x,dz=ez-p.z;
  const t=((b.x-p.x)*dx+(b.z-p.z)*dz)/max(.001,dx*dx+dz*dz);
  const ease=x=>{const a=clamp(x,0,1);return a*a*(3-2*a)};
  const near=ease((hypot(ex-b.x,ez-b.z,max(0,ey-2.15))-.72)/.8);
  if(t<=0||t>=1)return near;
  const miss=hypot(b.x-p.x-t*dx,b.z-p.z-t*dz,max(0,1.23+t*(ey-1.23)-2.04));
  return near*(1-.91*ease((1.04-miss)/.77)*ease(t/.18));
}

export function chase(){
  const rig={};
  function reset(){
    Object.assign(rig,{yaw:.04,pitch:.45,targetYaw:.04,targetPitch:.45,lead:0,boost:0,door:0,doorX:0,doorZ:0,detail:0,fixture:null});
  }
  reset();
  function orbit(dx,dy){
    rig.targetYaw-=dx;
    rig.targetPitch=clamp(rig.targetPitch+dy,.244,1.04);
  }
  function face(p,q){
    if(!q)return;
    const aim=contact(q);
    const dist=gap(p,aim);
    const side=rig.shoulder??1.35;
    const align=atan2(p.x-aim.x,p.z-aim.z);
    rig.targetYaw=align+Math.asin(min(.69,side*.92/max(dist,.1)));
    if(q.kind==='urinal'){
      // Look between the two privacy panels as Beaver steps up to the bowl.
      const direct=q.normal*PI/2+.49;
      rig.targetYaw+=arc(direct-rig.targetYaw)*clamp((3.6-dist)/1.9,0,1);
    }
    if(q.fixture==='stall'){
      const direct=q.side>0?0:PI;
      const weight=p.lane?clamp((3.5-gap(p,q))/1.5,0,1):clamp((4.2-dist)/2,0,1);
      rig.targetYaw+=arc(direct+(p.lane?0:.225)-rig.targetYaw)*weight;
    }
    rig.targetPitch=clamp(.36+atan2(1.39-aim.y,dist),.31,.86);
  }
  function update(dt,p,reduce,target,work){
    const follow=1-Math.exp(-dt*19);
    rig.yaw=arc(rig.yaw+clamp(arc(rig.targetYaw-rig.yaw)*follow,-dt*6.4,dt*6.4));
    rig.targetYaw=arc(rig.targetYaw);
    rig.pitch+=(rig.targetPitch-rig.pitch)*follow;
    // Follow Beaver's step through the doorway. Carry the last target
    // through an early cancel so release never snaps the camera backwards.
    const j=work?.j;
    const close=!reduce&&!p.lane&&(j?.kind==='bowl'||j?.kind==='clog');
    const amount=close?clamp((j.duration-work.time-.04)/.32,0,1):0;
    if(close)rig.fixture=j;
    rig.detail+=(amount-rig.detail)*(1-Math.exp(-dt*(amount>rig.detail?7:13)));
    if(!close&&rig.detail<.001){rig.detail=0;rig.fixture=null}
    const speed=min(1,hypot(p.vx,p.vz)/6);
    rig.lead+=((reduce?0:speed)-rig.lead)*(1-Math.exp(-dt*7));
    rig.boost+=((!reduce&&speed>.9?1:0)-rig.boost)*(1-Math.exp(-dt*11));
    // Look straight through a shared doorway from either side of the race.
    // Ease back to the player's shoulder when the work ends or is cancelled.
    const door=p.lane&&target?.fixture==='stall'?clamp((3.5-gap(p,target))/1.5,0,1):0;
    rig.door+=(door-rig.door)*follow;
    rig.doorX+=((door?(target.x-p.x)*door:0)-rig.doorX)*follow;
    rig.doorZ+=((door?(target.z+.76*target.side-p.z)*door:0)-rig.doorZ)*follow;
  }
  function lens(p,w,h,intro=0){
    const {yaw,lead,boost}=rig;
    const portrait=clamp((1.45-w/h)/.8,0,1);
    const landscape=clamp((540-h)/160,0,1)*(w>h?1:0);
    const spanY=5.49+portrait*1.41+lead*.13+boost*.17-.94*rig.door;
    const distance=4.86+portrait*.24+lead*.09-1.05*rig.door;
    const sx=sin(yaw),sz=cos(yaw);
    // Lift the boom as it meets a wall, keeping Beaver the same size in the frame.
    const xRoom=(plan.wall-.41-Math.sign(sx)*p.x)/max(.0001,Math.abs(sx));
    const zRoom=(sz<0?p.z-plan.north+1.78:plan.south+1.78-p.z)/max(.0001,Math.abs(sz));
    const clearance=min(xRoom,zRoom);
    const boom=distance*cos(clamp(rig.pitch+.41*rig.door,.244,1.04));
    const reach=min(boom,clearance)-max(0,.64-Math.abs(boom-clearance))**2/2.56;
    // Shorten the vertical part of the boom instead of passing through a ceiling light.
    const height=min(3.48,Math.sqrt(max(0,distance*distance-reach*reach)));
    const pitch=atan2(height,reach);
    const radius=hypot(reach,height);
    // Leave a lane over the right shoulder for nearby tools, even against a wall.
    const shoulder=rig.shoulder=min(1.57,spanY*w/h*.227)*(1-rig.door);
    const offset=max(0,min(shoulder,
      (plan.wall-.38-Math.sign(sz)*(p.x+sx*reach))/max(.001,Math.abs(sz)),
      (sx<0?plan.south+1.78-p.z-sz*reach:p.z-plan.north+sz*reach+1.78)/max(.001,Math.abs(sx))));
    const aim=[(p.x+rig.doorX+sz*offset)*(1-intro),.849,p.z+rig.doorZ-sx*offset];
    const shiftX=-2*(shoulder-offset)*h/(spanY*w),shiftY=-.36+portrait*.067+landscape*.098;
    const j=rig.fixture,k=rig.detail;
    if(j){
      const mix=(a,b)=>a+(b-a)*k;
      const closer=yaw+arc((j.side>0?0:PI)+.295-yaw)*k;
      const angle=mix(pitch,.80);
      const focus=[mix(aim[0],j.x-.18*j.side),mix(aim[1],1.025),mix(aim[2],j.z-1.904*j.side)];
      const view=camera(w,h,focus,angle,closer,mix(radius,3.08),mix(spanY,3.20+portrait*1.14)*w/h,
        mix(shiftX,-.06),mix(shiftY,-.035));
      return {...view,pitch:angle,yaw:closer,player:p};
    }
    const view=camera(w,h,aim,pitch,yaw,radius,spanY*w/h,shiftX,shiftY);
    return {...view,pitch,yaw,player:p};
  }
  return {rig,reset,orbit,face,update,lens};
}

// Aim at the bowl, dispenser or tool contact point inside the fixture.
export function contact(j){
  if(j.kind==='drink'||j.kind==='return')return {x:j.x,y:j.y,z:j.z-.05*j.side};
  if(j.kind==='mirror')return {x:j.x,y:2.13,z:j.z-.92*j.side};
  if(j.kind==='roll')return {x:j.x+1.03*j.side,y:1.15,z:j.z-.91*j.side};
  if(j.kind==='soap')return {x:j.x+.68*j.side,y:1.33,z:j.z-.7*j.side};
  if(j.fixture==='stall')return {x:j.x-.19*j.side,y:j.kind==='clog'?1.02:.99,z:j.z-plan.bowl*j.side};
  if(j.fixture==='sink')return {x:j.x,y:1.16,z:j.z-.33*j.side};
  if(j.kind==='cart')return {x:j.x+Math.sign(j.x)*.98,y:1.18,z:j.z};
  return j;
}

// Aim at a fixture through the lens, without selecting through either sink island.
function targets(r){
  if(r.held?.kind==='drink')return [r.returnSpot];
  if(r.held||r.flight)return bins;
  return [...r.jobs,...r.carts,...(r.extras||[])];
}
export function focus(view,r,w,h,x=w*.5,y=h*.48){
  const {player:p}=r;
  let best=null,score=Infinity;
  for(const j of targets(r)){
    if(j.kind==='cart'&&r.stock===3)continue;
    const d=gap(p,j);
    if(d>12||!clear(p,j)||((j.x-p.x)*sin(view.yaw)+(j.z-p.z)*cos(view.yaw)>.13))continue;
    const aim=contact(j);
    const [u,v]=view.project(aim.x,aim.y,aim.z);
    const delta=hypot((u-x)/min(h,w*.91),(v-y)/h);
    if(delta<min(.32,.079+.42/max(1,d))&&delta<score){best=j;score=delta}
  }
  return best;
}
export function radar(canvas){
  canvas.width=canvas.height=300;
  const ctx=canvas.getContext('2d');
  let marks=[];
  function draw(r,yaw,selected){
    const p=r.player,k=7.36;
    ctx.fillStyle='#172c30';ctx.fillRect(0,0,300,300);
    ctx.save();ctx.translate(150,150);ctx.rotate(yaw);ctx.translate(0,-8*k);
    ctx.fillStyle='#405755';ctx.fillRect(-plan.wall*k,(plan.north-1)*k,2*plan.wall*k,(plan.south-plan.north+2)*k);
    ctx.fillStyle='#a4b5a7';
    for(const b of islands)ctx.fillRect((b.x-b.w)*k,(8-b.d)*k,2*b.w*k,2*b.d*k);
    for(let i=0;i<12;i++)for(const z of [plan.north-1.2,plan.south])ctx.fillRect((i-6)*plan.bay*k,z*k,17,10);
    marks=[];
    for(const j of targets(r)){
      const x=j.x*k,z=j.z*k;
      marks.push({j,...relative(x,z-8*k,-yaw)});
      ctx.fillStyle=j.kind==='cart'?'#70e6bf':j===selected?'#ffffff':j.extra||j===r.jam?'#71e4fc':'#ffd45c';
      ctx.strokeStyle='#301a0b';ctx.lineWidth=2;
      ctx.beginPath();
      if(j.kind==='cart')ctx.rect(x-8,z-8,16,16);
      else if(j.kind==='clog'){
        ctx.fillStyle=j===selected?'#fff':'#ff7259';
        ctx.moveTo(x,z-12);ctx.lineTo(x+11,z);ctx.lineTo(x,z+12);ctx.lineTo(x-11,z);ctx.closePath();
      }else if(j.kind==='bowl'){
        ctx.fillStyle=j===selected?'#fff':'#54dacf';
        ctx.rect(x-8,z-8,16,16);
      }else ctx.arc(x,z,j===selected?11:8,0,PI*2);
      ctx.fill();ctx.stroke();
    }
    if(r.rival){
      const q=r.rival.player;
      ctx.beginPath();ctx.arc(q.x*k,q.z*k,15,0,PI*2);
      ctx.fillStyle='#de67ff';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
    }
    ctx.translate(p.x*k,p.z*k);ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,12);ctx.lineTo(0,7);ctx.lineTo(-13,12);ctx.closePath();
    ctx.fillStyle='#e9ffff';ctx.strokeStyle='#073238';ctx.lineWidth=3;ctx.fill();ctx.stroke();ctx.restore();
  }
  function pick(event){
    const b=canvas.getBoundingClientRect();
    const x=300*(event.clientX-b.left)/b.width-150,z=300*(event.clientY-b.top)/b.height-150;
    const dist=m=>hypot(x-m.x,z-m.z);
    const nearest=marks.sort((a,b)=>dist(a)-dist(b))[0];
    return nearest&&dist(nearest)<max(24,300*10/b.width)?nearest.j:null;
  }
  return {draw,pick};
}
