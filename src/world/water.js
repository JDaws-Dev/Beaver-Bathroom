// All motion is sampled on the job clock. Replaying a delayed rival at the
// same time gives the same splash, without sending particles over the wire.
const {sin,cos,PI,min,max,sqrt,exp}=Math;
const clamp=x=>min(1,max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const blue='#84dbe8',white='#f3ffff',foam='#b5edf3';
const spillAngle=j=>(j.id||0)*.32;

// The strands sweep across the job along its long axis. Three short
// backstrokes let the mop catch the water pushed ahead of its leading edge.
export function mopPath(j,u){
  const q=clamp((u-.11)/.76);
  const length=j.kind==='drip'?.37:j.kind==='tracks'?1.04:.88;
  const x=length*(2*q-1-.128*sin(6*PI*q)),z=.115*sin(4*PI*q);
  return {x,z,angle:spillAngle(j),swing:.16*sin(6*PI*q),q};
}
export function mopTarget(j,u){
  const {x,z,angle,swing}=mopPath(j,u);
  return {x:j.x+x*cos(angle)+z*sin(angle),y:.058,z:j.z+z*cos(angle)-x*sin(angle),yaw:angle+PI/2+swing,swing};
}

// Displaced liquid keeps sliding after contact. Drag dissipates momentum,
// and the fibres absorb the layer they pass over. Each sample stores area.
function pool(drip){
  const cells=[];
  for(let i=0;i<(drip?24:87);i++){
    const a=i*2.39996,r=sqrt((i+.2)/(drip?24:87)),d=drip?.35:1;
    const edge=1+.091*cos(5*a)+.06*sin(9*a);
    cells.push({x:.744*r*sin(a)*d*edge,z:.566*r*cos(a)*d*edge,
      vx:0,vz:0,area:1,width:(r>.94?.168:.268)*(.94+.13*cos(19*i))*(drip?.67:1)});
  }
  return {cells,step:0};
}
const pools=new WeakMap();
export function liquid(j,u){
  const steps=Math.round(clamp(u)*j.duration*120);
  let state=pools.get(j);
  if(!state||steps<state.step){state=pool(j.kind==='drip');pools.set(j,state)}
  const dt=1/120;
  let prev=mopPath(j,state.step*dt/j.duration);
  while(state.step<steps){
    const head=mopPath(j,++state.step*dt/j.duration);
    const speed=(head.x-prev.x)/dt;
    if(head.q>0)for(const p of state.cells){
      if(!p.area)continue;
      const dx=p.x-head.x,dz=p.z-head.z;
      const contact=clamp((.35-Math.abs(dx))/.19)*clamp((.73-Math.abs(dz))/.22);
      const drag=exp(-dt*(8+contact*6));
      p.vx=p.vx*drag+contact*speed*dt*4.4;
      p.vz=p.vz*drag+contact*dz*dt*6;
      p.x+=p.vx*dt;p.z+=p.vz*dt;
      p.area=max(0,p.area-contact*dt*(4.7+2.3*Math.abs(speed)));
    }
    prev=head;
  }
  return state.cells;
}

// The plunger seals after the walk-in. Three compressions displace water
// before the last release breaks the blockage and sends a vortex down the trap.
export function pump(u){
  const cycles=clamp((u-.213)/.545)*3;
  const compression=(1-cos(cycles*2*PI))*.5;
  const drain=smooth((u-.675)/.27);
  const surge=(sin(2*PI*cycles-.73)+sin(.73))*.027;
  return {cycles,compression,drain,level:.818+(1-drain)*(.917-.818+surge+.03*compression)};
}

export function waterEffects(draw){
  const drop=(...args)=>draw.add('bead',...args);
  const ring=(x,y,z,w,d,h)=>draw.add('ripple',foam,x,y,z,w,h,d,2);
  function bubble(x,y,z,d,i){
    if(d<.008)return;
    drop(i%3?foam:blue,x,y,z,d,d,d,2);
    if(i%2===0)drop(white,x-d*.18,y+d*.35,z+d*.19,d*.33,d*.23,d*.29,3);
  }
  function spill(j,u){
    const drip=j.kind==='drip',tracks=j.kind==='tracks';
    const head=mopPath(j,u);
    draw.group(j.x,.025,j.z,0,head.angle,0,1,()=>{
      if(!tracks){
        const cells=liquid(j,u);
        for(let i=0;i<cells.length;i++){
          const p=cells[i],d=p.width*sqrt(p.area);
          if(d<.003)continue;
          const stretch=1+min(.6,Math.abs(p.vx)*.43);
          draw.add('film',drip?'#54bdce':'#804123',p.x,0,p.z,d*stretch,.019,d/stretch);
          if(i%8===0)drop(drip?white:'#d38945',p.x-.03,.011,p.z,d*.43,.006,d*.09,2,0,.3);
        }
      }
      // Air whipped into the wet leading edge, then left to settle behind it.
      if(head.q<=0||head.q>=1)return;
      const fade=sin(PI*head.q)**.44;
      for(let i=0;i<27;i++){
        const age=(head.q*4+i*.618)%1,side=sin(i*2.4);
        const prev=mopPath(j,u-age*.19);
        const x=prev.x+.24+.047*cos(i*8),z=prev.z+side*(drip?.28:.43);
        const d=(.039+.068*(1-age))*fade;
        bubble(x,.014+d*.18,z,d,i);
        const t=age*.24,dy=(.78+.6*side*side)*t-4.905*t*t;
        if(i%3===0&&dy>0)drop(blue,x+t*.85,dy,z+side*t*.64,d*.64,d*.86,d*.64,2);
      }
    });
  }
  function plunge(u,duration){
    const {drain,level}=pump(u);
    for(let n=0;n<3;n++){
      const t=(u-.213-(n+.37)*.545/3)*duration;
      if(t<=0||t>.49)continue;
      const wave=min(1,t/.215);
      if(wave<1)ring(0,level+.041,-1.074,.46+.43*wave,.59+.48*wave,.036*(1-wave));
      for(let i=0;i<15;i++){
        const a=i*2.4+n,velocity=1.41+.64*sin(i*9)+n*.15;
        const h=t*(velocity-4.905*t);
        if(h<=0)continue;
        const radius=.221+(.34+.24*cos(i*2))*t;
        const d=.031+.056*(.5+.5*cos(i*7));
        drop(i%4?blue:white,radius*sin(a),level+.043+h,-1.074+radius*1.21*cos(a),d,d*(1+Math.abs(velocity-9.81*t)),d,2);
      }
    }
    if(drain>0&&drain<1){
      for(let i=0;i<32;i++){
        const phase=i/32,a=phase*PI*3.4-drain*8;
        const radius=(.064+.33*phase)*(1-.61*drain),d=(.032+.039*phase)*sin(PI*drain);
        drop(i%4?white:blue,radius*sin(a),level+.044,-1.074+radius*1.22*cos(a),d,.013,d*1.64,2,0,a);
      }
    }
  }
  // The film follows the bristles and slides down the inner lip. Time is
  // measured backwards from the current stroke, so no foam precedes contact.
  function suds(progress,sink=false,lane=0){
    if(!progress)return;
    const start=sink?.09:.245,span=sink?.81:.51;
    for(let i=0;i<46;i++){
      const age=i/46,phase=(progress-start-age*.24)/span;
      if(phase<0||phase>1)continue;
      const a=lane?lane*(.42+phase*(PI-.84)):phase*2*PI;
      const drift=.046*sin(17*i)-.086*age**2;
      const d=(.095+.049*cos(i*8))*(1-age**2)*(sink?1-smooth((progress-.9)/.1):1);
      const x=((sink?.57:.507)+drift)*sin(a);
      const z=((sink?.35:.611)+drift)*cos(a)-(sink?.328:1.074);
      bubble(x,(sink?1.168:.999)+.21*d-.073*age**3,z,d,i);
    }
  }
  function glass(u,duration){
    // A fan of drops strikes the glass roughly 0.2s after each trigger pull.
    for(let n=0;n<3;n++){
      const age=u*duration-.29-.397*n;
      if(age<0)continue;
      for(let i=0;i<20;i++){
        const a=i*2.4+n,r=.49*sqrt(i/20),t=max(0,age-.04*(i%7));
        const x=r*sin(a),fall=min(.48,t*t*(.37+.34*sin(i*17)));
        const y=2.13+r*.75*cos(a)-fall;
        const d=(.02+.029*cos(a)**2)*(1-smooth((u-.92)/.08));
        if(y<1.396||d<.005)continue;
        drop(blue,x,y,-.918,d,d,.019,2);
        if(fall>.013)drop(foam,x,y+fall*.45,-.923,d*.38,fall,.009,2);
      }
    }
  }
  return {spill,plunge,suds,glass};
}
