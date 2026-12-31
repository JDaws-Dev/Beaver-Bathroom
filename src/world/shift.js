import {raceGear,syncRace} from './duel.js';
import {opportunity} from './incidents.js';
import { chase, radar, relative, focus, contact } from './chase.js';
import { createRush, bins, spray, tools, inReach, pursuit, route, waypoint, nearest, gap, needsStock, clear } from './rush.js';
import { toolbelt } from './toolbelt.js';
import { shiftAudio } from './sound.js';
import { arena } from './arena.js';

const $=id=>document.getElementById(id);
const {hypot,min,max,atan2,PI}=Math;
export const toolArt=[
 '<path d="M26 4 14 22" stroke="#f8c985" stroke-width="3"/><path d="m7 21 13 7M4 24l14 7" stroke="#f6efdb" stroke-width="5"/><path d="m8 19 13 7" stroke="#36bda6" stroke-width="5"/>',
 '<path d="m26 5-12 14" stroke="#efc26e" stroke-width="5"/><path d="m4 18 13 11" stroke="#f2edcf" stroke-width="7"/><path d="m7 15 13 11" stroke="#71b6aa" stroke-width="5"/>',
 '<path d="M16 4v18" stroke="#f9d196" stroke-width="4"/><path d="M5 28q1-11 11-11t11 11Z" fill="#e85b41"/><path d="M5 28h22" stroke="#892c21" stroke-width="3"/>',
 '<path d="M6 10v14c0 6 20 6 20 0V10" fill="#d6d5c7"/><ellipse cx="16" cy="10" rx="10" ry="5" fill="#fff"/><ellipse cx="16" cy="10" rx="4" ry="2" fill="#695441"/><path d="M8 15v12l10 2V16Z" fill="#fff"/>',
 '<path d="M25 8 11 22" stroke="#b9caca" stroke-width="3"/><path d="m19 9 6-5 4 4-5 5M11 16l-6 4v4m11-3-4 7H8" stroke="#ffb74c" stroke-width="3" fill="none"/>',
 '<path d="M11 3h14v6h-8v5H9l3-6H8V3z" fill="#f4dfb7"/><path d="M10 12h7l4 9v8H6v-8z" fill="#52cce3" stroke="#b4faff"/><path d="M9 23h9M21 9l2 5M28 5h2" stroke="#fff3cc" stroke-width="2.4"/>'
];
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
// Describe what Beaver sees. The player decides which tool to bring.
const conditions={
  clog:'Clogged toilet',bowl:'Dirty rim',roll:'Empty roll',urinal:'Dirty urinal',
  basin:'Dirty basin',soap:'Empty soap dispenser',mirror:'Smudged mirror',
  coffee:'Spilled coffee',litter:'Discarded cup',tracks:'Muddy footprints',
  drink:'Hot coffee',towels:'Out of towels',drip:'Wet footprints',
};
export function shift(container,draw,room,actors,reduce,host){
  const audio=shiftAudio();
  const show=arena(draw,room,actors),follow=chase();
  let level=0,link=null;
  const screen=document.createElement('section');
  screen.id='round';
  screen.setAttribute('aria-label','Morning shift');
  screen.innerHTML=`
    <div id="arena">
      <canvas id="radar" aria-label="Tap a gold job or a green supply cart"></canvas>
      <header><b id="round-count"></b><b id="points"></b><small id="round-time"></small></header>
      <button id="freeze" aria-label="Pause shift">Ⅱ</button>
      <button id="favor" hidden><b></b><small></small></button>
      <div id="stick" hidden><i></i></div>
      <div id="crosshair"></div>
      <div id="banter" hidden></div>
      <div id="notice" role="status"></div>
      <div id="assignment"><b></b><small></small><div hidden><i></i></div></div>
    </div>
    <footer>
      <button id="find-task" title="Walk to next job (F)">Next <kbd>F</kbd></button>
      <div id="belt">${tools.map((name,i)=>`<button aria-label="${name}" title="${i+1} · ${name}"><kbd>${i+1}</kbd><svg viewBox="0 0 32 32" stroke-linecap="round">${toolArt[i]}</svg><span>${name}</span></button>`).join('')}</div>
      <button id="use-tool" title="Use tool (click or Space)">Use</button>
    </footer>
    <div id="intermission" hidden><section></section></div>`;
  container.append(screen);
  const pad=$('arena'),modal=$('intermission'),stick=$('stick'),scope=radar($('radar'));
  const belt=Array.from($('belt').children),task=$('assignment');
  const keys=new Set(),drag=new Map(),controls=new AbortController();
  const on=(el,name,fn,options)=>el.addEventListener(name,fn,{...options,signal:controls.signal});
  let game,view,paused,started,age,notice,goal,path,autoUse,selected,hover,locked=false,lockTime=0,freeLook=false;
  const active=()=>game?.r.state==='play'&&!paused&&(!link||game.r.ready);
  const coarse=()=>matchMedia('(pointer:coarse)').matches||innerWidth<=900;
  const rack=toolbelt(screen,on,active,()=>game.r.tool,equip,toolArt);
  function requestLook(e){
    if(freeLook||!e?.isTrusted||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches||document.pointerLockElement||!active())return;
    try{if(!pad.requestPointerLock)freeLook=true;else pad.requestPointerLock()?.catch(()=>{freeLook=true})}catch{freeLook=true}
  }
  function release(){
    if(document.pointerLockElement===pad)document.exitPointerLock();
    locked=false;
  }
  function cancelRoute(){goal=null;path=[];autoUse=false}
  function reset(){
    rack.close();cancelRoute();keys.clear();drag.clear();hover=null;selected=null;
    stick.hidden=true;release();
  }
  function launch(e){
    host.stats?.end('retry');
    if(!link)host.begin?.(level);
    audio.reset();rack.reset();game=link?createRush(()=>.5,0,link.view.seat):createRush(Math.random,level);follow.reset();
    host.stats?.start(game.r,matchMedia('(pointer:coarse)').matches);
    if(link){
      game.r.ready=false;game.r.intro=1;game.r.matchRound=link.view.round;
      follow.rig.yaw=follow.rig.targetYaw=0;
    }
    reset();started=!!link;paused=false;age=0;notice=0;
    screen.setAttribute('aria-label',game.r.schedule.name);
    $('notice').textContent='';modal.hidden=true;
    container.classList.add('rush-on');
    document.activeElement?.blur();
    requestLook(e);
    if(e?.isTrusted||link)audio.start();
  }
  on(window,'pagehide',e=>{if(!e.persisted){host.stats?.end('quit');link?.stop()}});
  function leave(){
    host.stats?.end('quit');
    link?.stop();link=null;audio.reset();reset();game=null;view=null;
    container.classList.remove('rush-on');
    host.back();
  }
  function announce(text,duration=1.6){
    $('notice').textContent=text;notice=duration;
  }
  function panel(head,title,body,options){
    reset();modal.hidden=false;
    modal.querySelector('section').innerHTML=`
      <small>${head}</small><h2>${title}</h2><p>${body}</p>
      ${options.map(([name])=>'<button><strong>'+name+'</strong></button>').join('')}
      <button class="home">Main menu</button>`;
    const buttons=modal.querySelectorAll('button');
    options.forEach((option,i)=>buttons[i].onclick=option[1]);
    buttons[buttons.length-1].onclick=leave;
    buttons[0].focus({preventScroll:true});
  }
  function toggle(e){
    if(game?.r.state!=='play')return;
    paused=!paused;
    if(paused){
      audio.pause();
      if(link){
        panel('Porcelain Cup','Leave the race?','The clock keeps running while you’re here.',[['Keep playing',toggle]]);
        return;
      }
      panel(game.r.schedule.name,'On break',coarse()?
      'Move left thumb · Look right thumb<br>Pick a tool on the belt, then tap a job.<br>Swipe to cycle or hold the view for tools.':
      'WASD to move · Mouse to look · Shift to run<br>Scroll or Q/E to cycle · X for last tool<br>Hold right-click for tools · 1–6 to equip<br>Click to work · F for next job',
      [['Resume',toggle],['Restart shift',launch]]);
      const row=document.createElement('div');
      row.className='audio-controls';
      for(const [key,name] of [['effects','Effects'],['voices','Voices']]){
        const control=document.createElement('button');
        const refresh=()=>{
          control.textContent=name+(audio.settings[key]?' on':' off');
          control.setAttribute('aria-pressed',String(audio.settings[key]));
        };
        control.onclick=()=>{audio.toggle(key);refresh()};
        refresh();row.append(control);
      }
      modal.querySelector('.home').before(row);
    }else {modal.hidden=true;reset();document.activeElement?.blur();requestLook(e);audio.start()}
  }
  function finish(){
    const r=game.r;
    host.stats?.end(r.state==='won'?'win':'timeout');
    audio.finish(r.state==='won');
    if(r.state==='late'){
      panel('End of shift','Time’s up!',r.done+' of '+r.goal+' jobs done · '+r.score+' pts. Finish all '+r.goal+' before the buzzer to post a score.',
        [['Try again',launch]]);
    }else{
      reset();game=null;view=null;container.classList.remove('rush-on');
      host.complete(r.score,r.elapsed,r.splashes,r);
    }
  }
  function drop(){
    if(game.r.held?.kind==='drink'){navigate(game.r.returnSpot);return}
    if(game.drop()){cancelRoute();started=true}
  }
  function equip(i){
    if(!active())return;
    const r=game.r;
    if(r.flight)return;
    if(r.tool!==i){
      if(r.held){announce(r.held.kind==='drink'?'Return his coffee first':'Toss or drop the cup first');return}
      rack.remember(r.tool);audio.equip();r.tool=i;r.drawTime=reduce.matches?0:.24;
      r.work=null;notice=0;
    }
    document.activeElement?.blur();
  }
  function navigate(j,use=false){
    if(!active()||!j||game.r.work)return;
    const r=game.r;
    if(needsStock(r,j)){
      j=r.carts.slice().sort((a,b)=>gap(r.player,a)-gap(r.player,b))[0];
      announce('Out of refills · Visit the cart');
    }
    if(j.kind==='cart'&&r.stock===3){announce('Supplies full');return}
    r.work=null;goal=j;autoUse=use;started=true;
    path=route(r.player,waypoint(j,r.player,r.walkMap.boxes),r.walkMap);
    if(!path.length)cancelRoute();
  }
  function nextJob(){
    if(!active()||game.r.work)return;
    navigate(nearest(game.r));
  }
  function fire(aim,x=pad.clientWidth*.5,y=pad.clientHeight*.48){
    const {r}=game,p=r.player;
    const [dx,dy,dz]=view.ray(x,y);
    // Intersect the camera ray with the working distance. Only aim-assist a
    // traveler if the crosshair actually overlaps his projected silhouette.
    let hit;
    for(const guest of r.people){
      const q=guest.body||guest;
      if(guest.phase==='inside'||gap(p,q)>6||!clear(p,q)||(q.x-p.x)*Math.sin(view.yaw)+(q.z-p.z)*Math.cos(view.yaw)>.1)continue;
      const [u,v]=view.project(q.x,1,q.z),[a,b]=view.project(q.x,1.85,q.z);
      if(Math.abs(u-x)<Math.abs(v-b)*.45&&Math.abs(v-y)<Math.abs(v-b)){
        if(!hit||gap(p,q)<gap(p,hit))hit=q;
      }
    }
    const [ex,ey,ez]=view.eye;
    const reach=(Math.hypot(ex-p.x,ez-p.z)+5.5)/Math.hypot(dx,dz);
    let cup=null;
    if(!hit&&aim?.kind==='litter'&&gap(aim,p)<5.6){
      const [u,v]=view.project(aim.x,aim.y,aim.z);
      const [,top]=view.project(aim.x,aim.y+.43,aim.z);
      if(hypot(x-u,y-v)<max(18,Math.abs(v-top)))cup=aim;
    }
    const target=cup|| (hit?{x:hit.x,y:1.29,z:hit.z}:{x:ex+dx*reach,y:ey+dy*reach,z:ez+dz*reach});
    if(game.squirt(target)){started=true;cancelRoute()}
  }
  function use(j=goal||selected,x,y){
    if(!active()||game.r.work)return;
    const r=game.r;
    if(r.held?.kind==='drink')j=r.returnSpot;
    else if(r.held){
      const bin=bins.find(b=>inReach(r.player,b));
      if(bin)j=bin;
      else{
        if(bins.includes(j))navigate(j);
        else if(x===undefined)nextJob();
        return;
      }
    }
    if(r.tool===spray&&(!goal||x!==undefined)&&j?.kind!=='mirror'&&j?.kind!=='cart'){fire(j,x,y);return}
    if(!j){nextJob();return}
    attempt(j);
  }
  // A routed job checks the tool in hand on arrival. Never fire a free-aim
  // shot from navigation, even if the player switched to spray on the way.
  function attempt(j){
    const r=game.r;
    if(needsStock(r,j)||!inReach(r.player,j)){navigate(j,true);return}
    if(j.tool>=0&&j.tool!==r.tool){
      host.stats?.wrong(j.tool);
      announce('Try another tool',1.2);
      return;
    }
    if(game.use(j)){
      started=true;notice=0;cancelRoute();
      if(j.tool!==4)follow.face(r.player,j);
    }else if(j.kind==='cart')announce('Supplies full');
  }
  function look(dx,dy){
    if(!dx&&!dy)return;
    if(goal&&Math.abs(dx)+Math.abs(dy)<.013)return;
    if(goal)cancelRoute();
    follow.orbit(dx,dy);
  }
  for(const signal of ['pointerdown','keydown'])on(window,signal,e=>{
    if(active()&&e.isTrusted)audio.start();
  },{capture:true});
  on(document,'pointerlockchange',()=>{
    const was=locked;
    locked=document.pointerLockElement===pad;
    if(locked)lockTime=performance.now();
    if(was&&!locked&&active()){
      // Some embedded browsers revoke capture immediately. Keep button-free mouse look.
      if(performance.now()-lockTime<350)freeLook=true;
      else toggle();
    }
    hover=null;
  });
  on(document,'pointerlockerror',()=>{freeLook=true});
  on(document,'mousemove',e=>{
    if(!active()||!locked||rack.open)return;
    look(e.movementX*.0033,e.movementY*.0029);
  });
  on(pad,'pointermove',e=>{
    if(!active()||rack.move(e)||locked)return;
    if(e.pointerType==='mouse'){
      if(e.target!==pad){hover=null;return}
      if(hover){
        const dx=e.clientX-hover.x,dy=e.clientY-hover.y;
        if(hypot(dx,dy)<200)look(dx*.005,dy*.003);
      }
      hover={x:e.clientX,y:e.clientY};
      return;
    }
    const touch=drag.get(e.pointerId);
    if(!touch)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(!touch.moved&&hypot(dx,dy)<5)return;
    touch.moved=true;
    if(touch.run){
      const distance=max(35,hypot(dx,dy));
      touch.xAxis=dx/distance;touch.zAxis=dy/distance;
      stick.firstElementChild.style.transform='translate('+touch.xAxis*27+'px,'+touch.zAxis*27+'px)';
      cancelRoute();started=true;
    }else{
      look(dx*4.3/max(400,pad.clientWidth),dy*1.32/pad.clientHeight);
      touch.x=e.clientX;touch.y=e.clientY;
    }
  });
  on(pad,'pointerleave',()=>{hover=null});
  on(pad,'pointerdown',e=>{
    if(!active()||e.button!==0||!view||e.target!==pad)return;
    if(e.pointerType==='mouse'){requestLook(e);use();return}
    const b=pad.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    const run=x<b.width*.5;
    if(!run)rack.hold(e);
    drag.set(e.pointerId,{run,x:e.clientX,y:e.clientY,xAxis:0,zAxis:0,tx:x,ty:y});
    if(e.isTrusted)pad.setPointerCapture(e.pointerId);
    if(run){
      stick.style.left=x+'px';stick.style.top=y+'px';stick.hidden=false;
      stick.firstElementChild.style.transform='';
    }
  });
  function end(e){
    const choosing=rack.end(e);
    const touch=drag.get(e.pointerId);
    if(!touch)return;
    if(touch.run)stick.hidden=true;
    if(!choosing&&e.type==='pointerup'&&!touch.moved&&active()){
      use(focus(view,game.r,pad.clientWidth,pad.clientHeight,touch.tx,touch.ty)||(game.r.tool===spray||game.r.held?null:selected),touch.tx,touch.ty);
    }
    drag.delete(e.pointerId);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(pad,type,end);
  on($('radar'),'pointerdown',e=>{e.stopPropagation();navigate(scope.pick(e))});
  on($('find-task'),'click',()=>game.r.held?drop():nextJob());
  on($('use-tool'),'click',()=>game.r.held?use(nearest(game.r)):use());
  function favor(){
    if(!active()||game.r.work)return;
    const r=game.r,j=opportunity(r);
    if(!j)return;
    attempt(j);
  }
  on($('favor'),'click',favor);
  on($('freeze'),'click',toggle);

  on(window,'blur',()=>{if(active()&&started)toggle()});
  on(document,'visibilitychange',()=>{if(document.hidden&&active())toggle()});
  const dirs={a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1]};
  on(window,'keydown',e=>{
    if(!game||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(k==='escape'&&!e.repeat){if(rack.open)rack.close();else toggle(e);return}
    if(!active())return;
    if(k==='g'&&!e.repeat)drop();
    if(k==='f'&&!e.repeat)nextJob();
    if(k==='r'&&!e.repeat)favor();
    if(/^[1-6]$/.test(k))equip(Number(k)-1);
    if(k===' '){e.preventDefault();if(!e.repeat)use()}
    if(k==='shift')keys.add(k);
    if(Object.hasOwn(dirs,k)){
      e.preventDefault();cancelRoute();keys.add(k);
      if(Object.hasOwn(dirs,k))started=true;
    }
  });
  on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
  function readInput(){
    const p=game.r.player;
    if(goal?.extra&&goal!==game.r.returnSpot&&!game.r.extras.includes(goal))cancelRoute();
    if(goal){
      path=pursuit(p,goal,path,game.r.walkMap);
      if(!path.length){cancelRoute();return {}}
      const dest=path[0],d=gap(dest,p);
      if(d<(path.length>1?.045:.12)){
        if(path.length>1)path.shift();
        else if(inReach(p,goal)){
          if(autoUse){autoUse=false;attempt(goal)}
          return {facing:goal?atan2(goal.x-p.x,goal.z-p.z):p.yaw};
        }else cancelRoute();
      }
      if(goal){
        const dx=dest.x-p.x,dz=dest.z-p.z;
        return {x:dx/max(.48,d),z:dz/max(.48,d),facing:atan2(dx,dz),run:d>3,routed:true};
      }
    }
    let x=0,z=0;
    for(const key of keys)if(Object.hasOwn(dirs,key)){x+=dirs[key][0];z+=dirs[key][1]}
    let sprint=false;
    for(const touch of drag.values())if(touch.run){x+=touch.xAxis;z+=touch.zAxis;sprint=hypot(touch.xAxis,touch.zAxis)>.97}
    return {...relative(x,z,follow.rig.yaw),run:sprint||keys.has('shift'),facing:follow.rig.yaw+PI};
  }
  function hud(r,dt){
    const write=(el,text)=>{if(el.textContent!==text)el.textContent=text};
    write($('round-count'),link?'You '+r.done:r.done+' / '+r.goal+' jobs');
    write($('points'),link?'Rival '+r.opponent:r.score+' pts');
    const caption=r.remarkUntil>r.elapsed?r.remark:r.caption;
    $('banter').hidden=!caption||!active()||rack.open;
    write($('banter'),caption||'');
    const extra=opportunity(r),offer=$('favor');
    offer.hidden=!extra||!active()||rack.open||!!r.work||!!goal;
    if(!offer.hidden){
      const [title,action]=extra===r.jam?['After you…','Spill · +75']:
        extra.kind==='drink'?['Still hot…','Grab cup?']:
        extra.kind==='drip'?['Wet trail','Drips · +15']:
        ['No towels',needsStock(r,extra)?'Get refills':r.towelsLate?'Refill · +15':'Refill · +75'];
      write(offer.querySelector('b'),title);
      write(offer.querySelector('small'),(coarse()?'':'R · ')+action);
    }
    write($('round-time'),clock(Math.ceil(r.remaining))+' left');
    belt.forEach((b,i)=>{
      const chosen=String(i===r.tool);
      if(b.getAttribute('aria-pressed')!==chosen)b.setAttribute('aria-pressed',chosen);
    });
    write(belt[3].querySelector('span'),'Refills '+r.stock);
    const spraying=r.tool===spray&&!goal&&!r.work&&selected?.kind!=='mirror'&&selected?.kind!=='cart';
    const j=spraying?null:r.work?.j||goal||selected;
    const near=j&&inReach(r.player,j);
    const need=j&&needsStock(r,j);
    const prompt=coarse()?(near?'Tap Use':'Tap Go'):'Click';
    const walk=goal&&!near;
    const mismatch=j&&j.tool>=0&&r.tool!==j.tool;
    const text=need?'Refill at the cart':mismatch?'Choose a tool':prompt;
    const bin=r.held&&bins.find(b=>inReach(r.player,b));
    const carry=r.held&&!r.work,returning=carry&&r.held.kind==='drink';
    const find=$('find-task'),action=$('use-tool');
    const toilet=!carry&&r.jobs.some(j=>j.kind==='clog'||j.kind==='bowl');
    const mode=returning?'return':carry?'drop':toilet?'stall':'next';
    if(find.dataset.carry!==mode){
      find.dataset.carry=mode;
      find.firstChild.nodeValue=returning?'Back ':carry?'Drop ':toilet?'Stall ':'Next ';
      write(find.querySelector('kbd'),carry?'G':'F');
      find.title=returning?'Go back to the sink (G)':carry?'Drop the cup (G)':toilet?'Walk to the nearest dirty or clogged toilet (F)':'Walk to next job (F)';
      action.title=returning?'Give the drink back (click or Space)':carry?'Walk to a bin, then toss (click or Space)':'Use tool (click or Space)';
    }
    write(task.querySelector('b'),returning?'Give his coffee back':carry?(bin?'Drop in the trash can':'Carry to a trash can'):j?(r.work?j.name:conditions[j.kind]||j.name):spraying?'Spray bottle':r.schedule.name);
    write(task.querySelector('small'),returning?(goal?'Walking to '+r.returnSpot.location:coarse()?'Tap Give':'Click or Space'):carry?(bin?(coarse()?'Tap Toss':'Click to toss'):goal?'Walking to waste':coarse()?'Tap Bin to walk over':'F to find a bin · G to drop'):j?j.location+(r.work?'':walk?' · Walking':' · '+text):
      spraying?'Mirrors +100 · Customers −50':coarse()?'Swipe belt · Hold view for tools':'F for next job · Q/E to cycle · X to swap');
    const progress=task.querySelector('div');
    progress.hidden=!r.work;
    if(r.work)progress.firstChild.style.width=(100*r.work.time/r.work.j.duration)+'%';
    write($('use-tool'),r.work?'Busy':returning?'Give':carry?(bin?'Toss':'Bin'):spraying?'Spray':!j?'Find':near?'Use':'Go');
    const cursor=$('crosshair');
    const point=j&&contact(j);
    const [x,y]=point?view.project(point.x,point.y,point.z):[0,0];
    const mark=j&&!r.work&&x>12&&x<pad.clientWidth-12&&y>12&&y<pad.clientHeight*.79&&
      (!walk||gap(r.player,j)<3.3);
    cursor.hidden=!!r.work;
    cursor.classList.toggle('ready',!!mark&&near&&!mismatch&&!need);
    cursor.classList.toggle('located',!!mark);
    cursor.style.left=mark?x+'px':'50%';
    cursor.style.top=mark?y+'px':'48%';
    notice-=dt;
    if(notice<=0)write($('notice'),'');
  }
  function updateRematch(){
    const button=modal.querySelector('[data-rematch]');
    if(!button)return;
    const status=link.view.replay;
    const waiting=link.want||status?.mine;
    const label=!status?'Rematch unavailable':waiting?'Waiting for rival…':
      status.theirs?'Accept rematch':'Rematch';
    const text=label+(status?' · '+status.seconds+'s':'');
    if(button.firstChild.textContent!==text)button.firstChild.textContent=text;
    button.disabled=!status||!!waiting;
  }
  function frame(dt,gear,w,h){
    if(!game)return;
    if(link&&game.r.state==='result'){
      if(!link.view.end&&link.view.round>game.r.matchRound)launch();
      else updateRematch();
    }
    const r=game.r,p=r.player;
    if(link&&r.state==='play'){
      const v=link.view;
      const batch=r.batch,priorTotal=r.goal;
      syncRace(game,link,dt);
      if(batch!==r.batch&&!v.end){
        announce((r.batch===1?'Coffee rush':'Last rush')+' · '+(r.goal-priorTotal)+' new jobs',2);
      }
      if(paused)link.pose.job=0;
      if(goal?.id>0&&!r.jobs.includes(goal)){cancelRoute();announce('Rival got there first')}
      if(v.end){
        host.stats?.clean();
        host.stats?.end(v.end==='done'?(r.done===r.opponent?'tie':r.done>r.opponent?'win':'loss'):v.end);

        r.state='result';paused=false;audio.finish(false);
        const options=[[link.quick?'Quick match again':'Back to 1v1',()=>{
          const quick=link.quick;leave();host.again(quick);
        }]];
        if(v.replay)options.unshift(['Rematch',()=>{link.rematch();updateRematch()}]);
        else link.stop(false);
        const result=r.done===r.opponent?'It’s a tie!':r.done>r.opponent?'You win!':'Rival wins!';
        panel('Porcelain Cup',v.end==='done'?result:v.end==='left'?'Player left':'Connection lost',
          'Jobs cleaned · You '+r.done+' · Rival '+r.opponent,
          options);
        if(v.replay){
          modal.querySelector('button').dataset.rematch='';
          updateRematch();
        }
      }else if(!r.ready)announce((v.seat?'You’re teal':'You’re red')+' · '+Math.ceil(-v.elapsed),.16);
    }
    if(active()){
      if(rack.open&&!link)dt*=.18;
      if(!started){r.clock+=dt;r.drawTime=max(0,r.drawTime-dt)}
      else{
        age+=dt;
        while(age>=1/120&&active()){game.advance(1/120,readInput());age-=1/120}
      }
      // A grabbed cup moves to Beaver's side. Tracking it turns the camera
      // further every frame as the cup follows the rotating hand.
      if(r.work&&r.work.j.tool!==4)follow.face(p,r.work.j);
      else if(goal)follow.face(p,path.length>1?{...path[0],y:1}:goal);
      const edge=freeLook&&!goal&&hover&&hover.y>90&&hover.y<h-105?(hover.x<23?-1:hover.x>w-23?1:0):0;
      if(!rack.open)follow.orbit(edge*1.95*dt,0);
      follow.update(dt,p,reduce.matches,r.work?.j||goal,r.work);
      if(!started)p.yaw=follow.rig.yaw+PI;
    }
    if(link&&r.intro&&(r.moving||goal||r.work||keys.size||drag.size||Math.abs(follow.rig.targetYaw)>.02)){
      r.moving=true;r.intro=max(0,r.intro-dt*3.5);
    }
    view=follow.lens(p,w,h,r.intro);
    selected=goal||(r.intro===1&&nearest(r))||(r.held?.kind==='drink'?r.returnSpot:r.held&&bins.find(b=>inReach(p,b)))||focus(view,r,w,h);
    show(r,link?raceGear[link.view.seat]:gear,view);
    scope.draw(r,view.yaw,selected);
    if(active())audio.frame(r,view.yaw);
    let bonus=0,reason;
    for(const e of r.events.splice(0)){
      if(e.type==='clean'){
        host.stats?.clean();
        announce(e.j.kind==='cart'?'Supplies loaded':link?e.j.location+' · +1 job':e.j.kind==='clog'&&e.j.i===4?'Duck rescued · +100':e.j.kind==='litter'?'Trash collected · +100':e.j.location+' · +100',1.08);
        audio.complete(e.j);
      }else if(e.type==='bonus'){
        bonus+=e.points;reason=e.text;
      }
      else if(e.type==='bump')audio.bump();
      else if(e.type==='spray')audio.spray();
      else if(e.type==='splash')announce('Guest sprayed · −50',1.65);
      else if(e.type==='picked')notice=0;
      else if(e.type==='dropped')announce('Dropped on the floor',.75);
      else if(e.type==='late'||e.type==='won')finish();
    }
    if(game){
      if(bonus){audio.equip();announce(reason+' · +'+bonus,2)}
      hud(r,dt);
    }
  }

  return {start(i,e,room=null){link=room;level=i;launch(e)},get active(){return !!game},pad,frame,dispose(){
    link?.stop();audio.dispose();release();controls.abort();screen.remove();container.classList.remove('rush-on');
  }};
}
