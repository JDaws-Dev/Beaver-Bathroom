import { shift } from './shift.js';
import { renderer, camera } from './renderer.js';
import { lodge } from './lodge.js';
import { cast } from './cast.js';

const $ = id => document.getElementById(id);
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const {PI,sin,cos}=Math;
const px=n=>n.toFixed(2)+'px';

// Campaign controls remain in the DOM. The arcade uses its own input and local score.
function explainFallback(){
  const note=document.createElement('p');
  note.textContent='3D needs WebGL 2. Try Safari or enable graphics acceleration. Classic is available here.';
  note.style.cssText='font:600 14px/1.3 system-ui;color:#ffdf91;margin:8px auto';
  $('title-screen').querySelector('.title-main-actions').before(note);
}

export async function installWorld(read) {
  const canvas=document.createElement('canvas');
  canvas.id='world';
  canvas.setAttribute('aria-hidden','true');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl)return explainFallback();
  let draw;
  try { draw=renderer(canvas,gl); }
  catch(error){
    console.warn('3D renderer unavailable',error);
    return explainFallback();
  }
  const style=document.createElement('link');
  style.rel='stylesheet';
  style.href=new URL('./world.css',import.meta.url).href;
  await new Promise((resolve,reject)=>{
    style.onload=resolve;style.onerror=reject;
    document.head.append(style);
  });
  const room=lodge(draw), actors=cast(draw);
  const {group,add}=draw;
  const container=$('game-container');
  container.prepend(canvas);
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false, prev=0, time=0, size='', layout, lastGame;
  const hinges=new WeakMap(), poses=new WeakMap();
  const originalLabels=[$('start-btn').textContent,$('multiplayer-btn').textContent];
  root.style.setProperty('--blitz-logo','url("'+new URL('./sign.svg',import.meta.url).href+'")');
  root.classList.add('mode3d');
  // A second tap on the tool in the stall is the same action as its button.
  function tapTool(event){
    const stall=event.target.closest('.stall.cleaning');
    const g=read().game;
    if(!stall||!g.running||g.paused||Number(stall.dataset.index)!==g.activeStall)return;
    const button=document.querySelector('#task-panel.show .task-btn.active');
    if(button){
      event.stopPropagation();
      button.click();
    }
  }
  $('stalls-row').addEventListener('click',tapTool,true);
  const hint=document.createElement('div');
  hint.className='tool-hint';
  hint.textContent='Tap a dirty stall. Keep tapping to clean faster!';
  $('play-area').append(hint);
  const arcade=shift(container,draw,room,actors,reduce);
  const tutorial=$('tutorial-modal');
  tutorial.classList.remove('active');
  const help=tutorial.querySelector('.tutorial-body');
  const previousHelp=help.innerHTML;
  help.innerHTML=[
    ['Clock in','Finish the morning, lunch and closing rounds. Your next shift saves on this device.'],
    ['Move','Use WASD and the mouse, or drag left to walk and right to look.'],
    ['Clean','Click or tap a job to walk over and work. Next or F finds one. The green squares on the map are supply carts.'],
    ['Switch tools','Scroll, use Q/E or swipe the belt. Hold right-click or press and hold the right half of the view for the wheel.'],
    ['Spray','Clean a mirror for 100 points. Spray a customer and lose 50.']
  ].map(([title,body])=>'<p><b>'+title+'</b><br>'+body+'</p>').join('');
  function fallback(error){
    stopped=true;
    root.classList.remove('mode3d');
    arcade.dispose();
    help.innerHTML=previousHelp;
    explainFallback();
    canvas.remove();
    hint.remove();
    $('stalls-row').removeEventListener('click',tapTool,true);
    $('start-btn').textContent=originalLabels[0];
    $('multiplayer-btn').textContent=originalLabels[1];
    if(error)console.warn('Switching to classic graphics',error);
  }
  canvas.addEventListener('webglcontextlost',()=>fallback());
  function screenFrame(now){
    if(stopped)return;
    try {
      const screen=arcade.active?'round':container.querySelector('.screen.active')?.id;
      if(!screen||(document.hidden&&!arcade.active)){ requestAnimationFrame(screenFrame); return; }
      const active=screen==='game-screen', speed=screen==='minigame-screen', supply=screen==='supplyrun-screen';
      const {game,equipped,minigame,supplyrun}=read();
      const bounds=arcade.active?arcade.pad:active?$('play-area'):speed?$('minigame-area'):supply?$('supplyrun-area'):container;
      const rect=bounds.getBoundingClientRect();
      const w=rect.width,h=rect.height;
      if(w<2||h<2){requestAnimationFrame(screenFrame);return;}
      const key=[w,h,screen,game.stalls?.length,game.sinks?.length,game.shift,devicePixelRatio].join('/');
      const change=size!==key||game!==lastGame;
      if(!change && !arcade.active && !active && !speed && !supply && now-prev<32){requestAnimationFrame(screenFrame);return;}
      const dt=clamp((now-prev)*.001,0,.07);
      if(change){
        const parent=container.getBoundingClientRect();
        const factor=Math.min(devicePixelRatio,2,Math.sqrt(1850000/(w*h)));
        canvas.width=Math.round(w*factor);canvas.height=Math.round(h*factor);
        Object.assign(canvas.style,{left:px(rect.left-parent.left),top:px(rect.top-parent.top),width:px(w),height:px(h)});
        if(active){
          const next=fit(game,w,h);
          if(layout && layout.stalls===game.stalls && (w!==layout.w||next.floorH!==layout.floorH)){
            // The original simulation stores people in floor pixels, even during rotation.
            const sx=w/layout.w, sy=next.floorH/layout.floorH;
            for(const p of [...game.people,...game.puddles,game.inspector,game.fight,game.mascotWalk]){
              if(!p)continue;
              p.x=(p.x+16)*sx-16;
              p.y*=sy;
              if(p.enterTargetX!=null)p.enterTargetX=(p.enterTargetX+16)*sx-16;
              if(p.enterTargetY!=null)p.enterTargetY*=sy;
              poses.delete(p);
            }
          }
          layout=next;
        }
        size=key;lastGame=game;
      }
      if(!active||!game.paused)time+=dt;
      if(arcade.active)arcade.frame(dt,equipped,w,h);
      else if(active)play(game,equipped,layout,game.paused?0:dt);
      else if(speed)quickClean(minigame,w,h);
      else if(supply)catchSupplies(supplyrun,w,h);
      else lobby(screen,game,equipped,w,h);
      prev=now;
      requestAnimationFrame(screenFrame);
    }catch(error){fallback(error);}
  }

  function lobby(screen,game,gear,w,h){
    const menu=screen==='title-screen', portrait=w/h<1;
    const result=screen.includes('result')||screen==='gameover-screen';
    const short=h<515;
    const sway=reduce.matches?0:sin(time*.44);
    const shift=clamp(game.shift||0,0,5);
    const distance=6.1, span=portrait?Math.max(4.42,w/h*6.05):Math.max(4.8,w/h*3.47);
    const focus=[0,1.094,2.1];
    const view=camera(w,h,focus,.163,-.235+.065*sway,distance,span,
      portrait?.10:-.437,portrait?(menu?.48:.602):menu?-.24:-.055);
    room.shell(shift,10,6,true);
    for(let i=0;i<5;i++)group((i-2)*2,0,0,0,0,0,1,()=>room.stall(i,{},0,time,shift));
    room.plant(-2.63,1.73,1.42);
    group(1.69,0,2.34,0,-.5,0,.85,()=>{
      room.basin({},0,0,time,false);
      room.towels(1.5,0,9);
    });
    const pose=result&&game.rating<1?'sad':result?'win':'idle';
    group(0,0,2.1,0,-.04+.075*sway,0,portrait?(menu?.81:.72):menu?.94:1.065,()=>{
      actors.beaver(reduce.matches?.5:time,gear,pose);
    });
    draw.render(view);
  }

  function fit(game,w,h){
    const n=game.stalls.length, count=game.sinks.length, ratio=w/h;
    const pitch=clamp(.79-.20*ratio,.36,.677);
    const width=clamp(n*2,10,ratio<1?11.5:15.4);
    const span=Math.max(width*1.06,ratio*6.64);
    const distance=span*2.28;
    const top=clamp(span/ratio*.408,3.74,5.78);
    const sy=1-2*top*ratio/span;
    const view=camera(w,h,[0,0,0],pitch,0,distance,span,0,sy);
    const base=view.project(0,0,0)[1];
    const pitchX=width/n;
    const depth=view.floor(w*.5,h*.935)[1];
    const [left]=view.project(-width/2,0,0);
    const row=$('stalls-row'), floor=$('floor-area');
    const topY=view.project(0,2.94,0)[1];
    row.style.setProperty('--left',px(left));
    row.style.setProperty('--top',px(Math.max(0,topY)));
    row.style.setProperty('--height',px(base-Math.max(0,topY)));
    const floorH=Math.max(305,clamp(h*.185,44,109)*2+177,h-base);
    floor.style.setProperty('--height',px(floorH));
    const desk=$('sink-towel-area');
    const each=clamp(Math.min(w*.66/(count+1),h*.195),44,114);
    const deskH=clamp(h*.185,44,109);
    desk.style.setProperty('--size',px(each));
    desk.style.setProperty('--height',px(deskH));
    const doorW=clamp(w*.142,52,119);
    $('exit-door').style.setProperty('--size',px(doorW));
    const screenY=h-floorH;
    return {stalls:game.stalls,w,h,n,count,width,pitchX,view,base,depth,deskH,each,floorH,screenY,doorW};
  }

  function play(g,gear,l,dt){
    const {w,h,width,pitchX,base,depth,view,deskH,each,count,screenY,floorH,doorW}=l;
    const shift=clamp(g.shift||0,0,5);
    room.shell(shift,width,depth);
    g.stalls.forEach((s,i)=>{
      const task=g.activeStall===i?s.tasks?.[g.activeTask]?.id:null;
      const target=+(s.doorOpen||s.state==='dirty'||s.state==='cleaning');
      const angle=hinges.get(s)??target;
      const open=reduce.matches?target:angle+clamp(target-angle,-dt*4,dt*5);
      hinges.set(s,open);
      group((i+.5)*pitchX-width/2,0,0,0,0,0,[pitchX/2,1,1],()=>room.stall(i,s,open,time,shift,task));
      const el=$('stalls-row').children[i];
      if(el){
        const job=s.tasks?.find(q=>!q.done);
        const text=job ? ((view.project(width/2,0,0)[0]*2-w)/g.stalls.length<60?'!':job.label) : '';
        if(el.dataset.job!==text)el.dataset.job=text;
      }
    });
    // Reconstruct world locations on the floor from the same rectangles used by pathfinding.
    const counterZ=view.floor(w/2,h-7)[1];
    const worldPerPx=1/(view.project(1,0,counterZ)[0]-w/2);
    const fixtureScale=each*worldPerPx/1.641;
    const vertical=Math.min(fixtureScale,(deskH*worldPerPx)/1.49);
    const sinkZ=counterZ-.6*fixtureScale;
    for(let i=0;i<=count;i++){
      const x=(each*(i+.5-(count+1)/2))*worldPerPx;
      group(x,0,sinkZ,0,0,0,[fixtureScale,vertical,fixtureScale],()=>{
        if(i===count)room.towels(0,0,g.towels);
        else room.basin(g.sinks[i],0,0,time,g.people.some(p=>p.phase==='washing'&&p.sinkIdx===i));
      });
    }
    const doorPos=view.floor(w-doorW*.592,h-14);
    group(doorPos[0],0,doorPos[1],0,0,0,doorW*worldPerPx/1.76,()=>room.door(0,0,g.exitDoorOpen));
    const footY=y=>base+.041*h+(y+10)/(floorH-deskH-87)*(h-base-deskH-.035*h);
    function position(p){
      return view.floor(p.x+16,clamp(footY(p.y),base-2,h-14));
    }
    function locate(el,x,y,actorHeight){
      if(!el)return;
      const [sx,sy]=view.project(x,0,y);
      const top=view.project(x,actorHeight,y)[1];
      el.style.setProperty('--x',px(sx));
      el.style.setProperty('--y',px(top-screenY));
      el.style.setProperty('--tall',px(sy-top));
    }
    function actor(p,el,inspector=false){
      if(p.phase==='inStall')return;
      let [x,z]=position(p);
      const pose=poses.get(p)||{x,z,yaw:0,step:0};
      if(p.phase==='entering')z=.43-(1-p.enterTimer/420)*1.25;
      if(p.phase==='washing')z=sinkZ-.77*fixtureScale;
      const dx=x-pose.x,dz=z-pose.z,dist=Math.hypot(dx,dz);
      const moving=dist>.001;
      const fight=p.frozen&&g.fight;
      const target=fight ? (p===fight.fighter1?1.34:-1.34) :
        p.phase==='washing'||p.phase==='findStall'?0:moving?Math.atan2(dx,dz):pose.yaw;
      const da=target-pose.yaw;
      pose.yaw+=Math.atan2(sin(da),cos(da))*Math.min(1,dt*13);
      pose.step+=Math.min(.68,dist*4.34);
      pose.x=x;pose.z=z;poses.set(p,pose);
      const scale=clamp((w/h<1?1.22:1)*(p.visual?.build==='tall'?1.11:1),.78,1.37);
      group(x,.015,z,0,pose.yaw,0,scale,()=>actors.traveler(inspector?{...p,id:0,inspector:true}:p,time,pose.step,moving?1:0,!!fight));
      locate(el,x,z,1.57*scale);
    }
    for(const p of g.people)actor(p,g.personEls?.get(String(p.id)));
    if(g.inspector)actor(g.inspector,document.querySelector('.inspector'),true);
    if(g.mascotWalk){
      const [x,z]=position(g.mascotWalk);
      group(x,0,z,0,.46*sin(time*3),0,.88,()=>actors.beaver(time,gear,'idle',true));
    }
    if(g.fight){
      const [x,z]=position(g.fight);
      locate(document.querySelector('.fight-zone'),x,z,1.76);
      if(g.fight.phase==='brawl')room.foam(time,x,.787,z,2.3);
    }
    for(const p of g.puddles||[]){
      const [x,z]=position(p);
      const color={muddy:'#783419',pee:'#efb429',vomit:'#93b128',water:'#54c9f7'}[p.type]||'#75d5f7';
      for(let i=0;i<5;i++)add('orb',color,x+.316*cos(i*3),.08,z+.176*sin(i*4),.526,.063,.492,2);
      locate(g.puddleEls?.get(String(p.id)),x,z,.25);
      if(p.cleaning)room.foam(time,x,.123,z,1);
    }
    draw.render(view);
  }

  function quickClean(state,w,h){
    const span=Math.max(9,7.58*w/h);
    const view=camera(w,h,[0,2.29,1.65],.436,0,30,span,0,0,true);
    add('block','#7dbbb4',0,-.15,4,60,.30,30,4);
    add('block','#268a78',0,5,-3.5,60,13,.2,5);
    add('block','#8d3a21',0,.666,-2.1,8.2,1.33,2.54,1);
    room.sign('SPEED CLEAN',0,4.95,-.78,4.69,.858,'#b23722');
    for(const [i,s] of state.stalls.entries()){
      const x=(i%4-1.5)*2,z=i<4?-1:4.07,y=i<4?1.33:0;
      group(x,y,z,0,0,0,1,()=>room.stall(i,{state:s.dirty?'dirty':'empty'},+s.dirty,time,0));
      const [left,top]=view.project(x-1,y+2.81,z);
      const [right,bottom]=view.project(x+1,y,z);
      Object.assign(s.element.style,{left:px(left),top:px(top),width:px(right-left),height:px(bottom-top)});
    }
    draw.render(view);
  }
  function catchSupplies(state,w,h){
    const k=9/h;
    const view=camera(w,h,[0,4.5,0],0,0,16,w*k,0,0,true);
    add('block','#328a7e',0,4,-3,60,14,.3,5);
    for(let i=0;i<5;i++)add('block','#ac5a28',0,i*2,-1.81,60,.147,1,1);
    room.sign('SUPPLIES',0,8.4,-1.26,3.16,.765,'#833d26');
    group((state.catcherX-w/2)*k,50*k,0,0,0,0,k*70,()=>{
      add('soft','#e4832c',0,0,0,1.18,.557,.69);
      add('soft','#ffd262',0,.281,0,1.227,.112,.73);
      for(const s of [-1,1])add('pipe','#311d21',s*.382,-.376,0,.246,.264,.246,0,PI/2);
    });
    for(const item of state.items)group((item.x+20-w/2)*k,(h-item.y-20)*k,0,.24,sin(time*3),.22,k*53,
      ()=>room.supply(item.el.textContent,time));
    draw.render(view);
  }
  screenFrame(performance.now());
}
