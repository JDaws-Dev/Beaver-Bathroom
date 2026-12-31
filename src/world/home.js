import {renderer,camera} from './renderer.js';
import {lodge} from './lodge.js';
import {castPair} from './alternates.js';
import {career,catalog,jobs,wearing} from './career.js';
import {costume} from './wardrobe.js';
import {staffRoom,onDuty,morning} from './staff.js';
import {shift,toolArt} from './shift.js';

const $=id=>document.getElementById(id);
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const icons={
  clock:'<circle cx="12" cy="13" r="9"/><path d="M12 8v5l4 2M9 1h6"/>',
  play:'<path d="M5 3Q5 1 7 2L21 11Q23 12 21 13L7 22Q5 23 5 21Z" fill="currentColor"/>',
  board:'<rect x="4" y="4" width="16" height="18" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1" fill="#19453d"/><path d="M8 12h8m-8 5h5"/>',
  shirt:'<path d="M8 3Q12 9 16 3L22 6 20 12 17 11V21H7V11L4 12 2 6Z"/><path d="M12 6v4m2 3h1"/>',
  guide:'<path d="M12 6Q6 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q18 2 12 6V21M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const ranks=['Trainee','Attendant','Shift lead','Head attendant'];
export function home(canvas,gl){
  const container=$('game-container'),menu=$('title-screen'),receipt=$('receipt');
  const draw=renderer(canvas,gl),room=lodge(draw),actors=castPair(draw,3),staff=staffRoom(draw,room);
  const aisle=morning(draw,room);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let storage;
  try{storage=localStorage}catch{}
  const profile=career(storage),d=profile.data;
  let page='home',selected=d.current,slot='shirt',item,gear=d.gear,confirm=false,angle=0,drag,t=0,play,priorSize='',lastPaint=-1;
  let salute=-10,look=0,aim=0,turnStart,sound;
  function surprise(){
    if(reduce.matches||t-salute<1.15)return;
    salute=t;
    try{
      if(localStorage.getItem('shift.effects')==='off')return;
      sound??=new Audio('audio/shift/glug.mp3');
      sound.volume=.34;
      sound.currentTime=0;
      sound.play().catch(()=>{});
    }catch{}
  }
  const host={back,complete};
  const restroom=shift(container,draw,room,actors,reduce,host);
  const rank=()=>ranks[d.records.filter(Boolean).length];
  const showCoins=()=>'<span class="cash"><i>★</i>'+d.coins.toLocaleString()+'</span>';
  const close='<button class="back" data-tab="home" aria-label="Back to staff room">‹ Back</button>';
  const getTab=()=>catalog.filter(c=>c.slot===slot);
  const name=id=>catalog.find(c=>c.id===id)?.name;
  function back(){
    play=null;receipt.hidden=true;menu.hidden=false;
    selected=d.current;angle=0;gear=d.gear;page='home';renderMenu();
    $('play-rush').focus({preventScroll:true});
  }
  function renderMenu(){
    const j=jobs[selected],record=d.records[selected],n=d.records.filter(Boolean).length;
    const details='<div class="meta"><span>'+j.goal+'</span><span>'+clock(j.seconds)+'</span><span>'+(record?stars(record.stars):'Shift 0'+(selected+1))+'</span></div>';
    menu.dataset.page=page;menu.hidden=false;
    let panel='';
    if(page==='home'){
      panel=`${n?'<div class="account"><b>'+rank()+'</b>'+showCoins()+'</div>':''}
      <div id="marquee">
        <h1 class="brand" aria-label="Beaver’s Bathroom Blitz"></h1>
        <div class="shift-line"><strong>${j.name}</strong><i></i><span>${j.goal}</span><i></i><span>${icon('clock')}${clock(j.seconds)}</span></div>
        <button id="play-rush" data-go>${icon('play')} Clock in</button>
        <nav aria-label="Staff room">
          <button data-tab="jobs">${icon('board')}Shifts</button>
          <button data-tab="locker">${icon('shirt')}Locker</button>
          <button data-tab="guide">${icon('guide')}How to play</button>
        </nav>
        ${profile.saved?'':'<small>Progress is temporary on this device</small>'}
      </div>`;
    }else if(page==='jobs'){
      panel=`<div class="nameplate">${close}<b>Shift board</b>${showCoins()}</div>
      <div class="levels">${jobs.map((job,i)=>`<button data-index="${i}" aria-pressed="${i===selected}" class="${profile.open(i)?'':'locked'}"><b>0${i+1}</b><strong>${job.name}<small>${job.place}</small></strong><em>${d.records[i]?stars(d.records[i].stars):profile.open(i)?'Open':'Locked'}</em></button>`).join('')}</div>
      <div class="brief"><p>${j.brief}</p>${details}${record?'<small>Best · '+record.best+' pts · '+clock(record.seconds)+'</small>':''}</div>
      <button class="major" data-go ${profile.open(selected)?'':'disabled'}>${profile.open(selected)?record?'Replay shift':'Clock in':'Finish shift '+selected+' first'}</button>`;
    }else if(page==='locker'){
      const owned=profile.owned(item),active=d.gear.special?d.gear.special===item.id:d.gear[slot]===item.id;
      const info=owned?(active?'Wearing':'Equip'):item.price<0?'Earn on shift '+(-item.price):confirm?'Confirm · '+item.price+' coins':item.price>d.coins?'Need '+(item.price-d.coins)+' more coins':'Buy · '+item.price+' coins';
      panel=`<div class="nameplate">${close}<b>Locker</b>${showCoins()}</div>
      <div class="categories">${['hat','shirt','special'].map((s,i)=>'<button data-slot="'+s+'" aria-pressed="'+(s===slot)+'">'+['Hats','Uniforms','Outfits'][i]+'</button>').join('')}</div>
      <div class="rack">${getTab().map(c=>`<button data-item="${c.id}" aria-pressed="${item===c}">${c.name}<small>${profile.owned(c)?'Owned':c.price>0?c.price+' coins':'Shift '+(-c.price)}</small></button>`).join('')}</div>
      <div class="selection"><strong>${item.name}</strong><button data-turn aria-label="Turn Beaver around">Turn ↻</button></div>
      <button class="major" data-equip ${active||!owned&&(item.price<0||item.price>d.coins)?'disabled':''}>${info}</button>`;
    }else{
      panel=`<div class="nameplate">${close}<b>Field guide</b></div><div class="manual">
      <h2>Start at Stall 5</h2>
      <p>Beaver starts with the plunger. Tap <b>Go</b> or press Space to clear the clog. Tap <b>Stall</b> to walk to the next toilet. Check the mess, pick your tool and hit <b>Use</b>.</p>
      <div class="guide-tools">${[2,1,0,3,4,5].map(i=>`<div><svg aria-hidden="true" viewBox="0 0 32 32" stroke-linecap="round">${toolArt[i]}</svg>
        <span><b>${['Mop','Brush','Plunger','Refills','Grabber','Spray'][i]}</b>${['Wet floors and tracks','Dirty rims, sinks and urinals','Paper clogs','Rolls, soap and towels','Pick up a cup, then Bin and Toss','Mirrors. Hit a guest and lose 50 points.'][i]}</span></div>`).join('')}</div>
      <p>You can switch tools as you walk. Tap <b>Next</b> or a dot on the map to find more jobs. Green carts carry refills. Beaver sets out the wet floor sign for you.</p>
      <h2>On your phone</h2><p>Drag on the left to walk and on the right to look. Swipe the tool belt to switch, or hold the view to open the tool wheel.</p>
      <h2>At your desk</h2><p>Move with WASD, aim with the mouse and work with Space. Press F to find a job. Scroll, press Q or E, or use 1–6 to change tools.</p>
      <h2>Extra credit</h2><p>Tap a blue callout or press R to help a traveler. If that coffee is still steaming, someone might want it back.</p>
      <h2>Promotions</h2><p>Finish to unlock the next shift. Earn a star for completion, one for no mistakes and one for saving a quarter of the time. Overtime earns one star. Spend coins in the locker.</p>
      <p>Wearing ${name(d.gear.special)||name(d.gear.hat)+' and '+name(d.gear.shirt)}. Your career saves on this device.</p></div>`;
    }
    const old=menu.querySelector('.rack,.levels'),scroll=old?.scrollTop||0;
    const model='<div id="model" aria-label="Drag to turn Beaver"></div>';
    if(page==='home'){
      const bubbles=[[1,43,2.9],[9,61,2],[41,6,2.4],[50,28,3.8],[87,78,5.9],[95,54,2],[56,76,1.8],[94,34,3.3],[6,86,6.2],[80,87,1.8],[47,68,3.5],[55,14,1.2]];
      menu.innerHTML=model+'<div class="suds" aria-hidden="true">'+bubbles.map(([x,y,d],i)=>
        '<i style="left:'+x+'%;top:'+y+'%;--size:'+d+';animation-delay:-'+i*1.51+'s"></i>').join('')+'</div>'+panel;
    }else menu.innerHTML=model+`<div class="brand" role="img" aria-label="Beaver’s Bathroom Blitz"></div>
      <article>${panel}${profile.saved?'':'<small>Storage unavailable · progress is temporary</small>'}</article>`;
    const list=menu.querySelector('.rack,.levels');
    if(list)list.scrollTop=scroll;
    $('model').onpointerdown=e=>{drag=turnStart=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
    $('model').onpointermove=e=>{if(drag!=null){angle+=(e.clientX-drag)*.012;drag=e.clientX}};
    $('model').onpointerup=e=>{
      if(page==='home'&&Math.abs(turnStart-e.clientX)<6)surprise();
    };
    $('model').onlostpointercapture=()=>drag=null;
    menu.onpointermove=e=>{if(e.pointerType==='mouse')aim=e.clientX/container.clientWidth*2-1};
    menu.onpointerleave=()=>aim=0;
    lastPaint=-1;
  }
  function selectGear(next){item=next;gear=wearing(d.gear,item.id);confirm=false}
  menu.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const a=b.dataset;
    if('go'in a){launch(e);return}
    if(a.tab){
      sound?.pause();salute=-10;
      if(a.tab==='home'){back();return}
      page=a.tab;
      if(page==='locker'){
        slot=d.gear.special?'special':'shirt';
        selectGear(catalog.find(c=>c.id===d.gear[slot]));
      }
    }
    if('index'in a)selected=Number(a.index);
    if(a.slot){slot=a.slot;selectGear(getTab().find(c=>c.id===d.gear[slot])||getTab()[0])}
    if(a.item)selectGear(catalog.find(c=>c.id===a.item));
    if('turn'in a){angle+=Math.PI;return}
    if('equip'in a){
      if(profile.owned(item)||confirm){profile.equip(item.id);gear=d.gear;confirm=false}
      else confirm=true;
    }
    renderMenu();
    if(a.slot||a.tab)menu.querySelector('.rack [aria-pressed=true],.levels [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  };
  function launch(e){
    if(!profile.open(selected))return;
    sound?.pause();salute=-10;
    menu.hidden=true;receipt.hidden=true;gear=d.gear;drag=null;
    play=restroom;
    play.start(selected,e);
    lastPaint=-1;
  }
  function complete(points,elapsed,mistakes,overtime){
    const j=jobs[selected],result=profile.finish(selected,points,elapsed,mistakes,overtime);
    play=null;page='receipt';angle=0;receipt.hidden=false;
    const next=jobs[selected+1];
    receipt.innerHTML=`<article><div class="nameplate"><b>${j.name}</b>${showCoins()}</div>
      <div class="ticket"><small>Shift 0${selected+1} complete</small><h1>${next?'Clocked out':'Day complete!'}</h1>
      <div class="rating">${stars(result.stars)}</div><div class="meta"><span>${points} pts</span><span>${clock(elapsed)}</span><span>+${result.earned} coins</span></div>
      <p>${result.prizes.length?'Locker · '+result.prizes.join(', '):mistakes?mistakes+' mistakes':'Clean run'}</p></div>
      <button class="major">${next?'Next · '+next.name:'Choose a shift'}</button><button class="home">Staff room</button></article>`;
    receipt.querySelector('.major').onclick=e=>{if(next){selected++;launch(e)}else{back();page='jobs';renderMenu()}};
    receipt.querySelector('.home').onclick=back;
    receipt.querySelector('.major').focus({preventScroll:true});
  }
  window.addEventListener('keydown',e=>{
    if(play||e.repeat)return;
    if(page==='home'&&e.key==='Enter'&&!e.target.closest?.('button')){e.preventDefault();launch(e);return}
    if(e.key==='Escape')back();
  });
  renderMenu();
  if(new URLSearchParams(location.search).has('rush'))launch();
  return dt=>{
    const w=container.clientWidth,h=container.clientHeight;
    if(!w||!h)return;
    const size=[w,h,devicePixelRatio].join('/');
    if(size!==priorSize){
      const scale=Math.min(devicePixelRatio,2,Math.sqrt(1850000/(w*h)));
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);priorSize=size;lastPaint=-1;
    }
    t+=dt;
    if(play){play.frame(dt,d.gear,w,h);return}
    if(lastPaint>=0&&t-lastPaint<.032&&drag==null)return;
    lastPaint=t;
    const locker=page==='locker',portrait=w/h<=1,short=h<500&&!portrait;
    const time=reduce.matches?.41:t,sway=reduce.matches?0:Math.sin(time*.53);
    const title=page==='home';
    if(title){
      look+=((reduce.matches?0:aim)-look)*Math.min(1,dt*7);
      if(drag==null&&!reduce.matches){
        angle-=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*4);
      }
      const tall=['sombrero','chef','tophat','party','wizard-hat','santa','shock','crest','robot','mohawk','disco'].includes(costume(gear).hat);
      const arrival=reduce.matches?0:Math.max(0,1-t/.54)**3;
      const span=(portrait?Math.max(3.12,4.98*w/h):Math.max(5.38,3.17*w/h))*(tall?1.126:1)*(1+.115*arrival);
      const x=9.4,z=portrait?5.38:5.56,yaw=portrait?1.44:1.294;
      const view=camera(w,h,[x,(portrait?1.15:1.19)+(tall?.138:0),z],.133+.047*arrival,yaw+.025*look+.013*sway+.104*arrival,
        3.43,span,portrait?-.074:.39,portrait?.014:.027);
      view.poster=true;
      view.player={x,z};
      aisle(time);
      onDuty(draw,actors,time,gear,yaw+angle-.26*arrival,portrait,t-salute,look,x,z);
      draw.render(view,true);
      return;
    }
    const view=camera(w,h,[0,1.07,2.52],.104,-.136+.042*sway,5.51,
      portrait?Math.max(3.07,w/h*(locker?7.36:7.07)):w/h*(locker?3.19:3.91),
      portrait?(locker?0:.145):-.426,portrait?(locker?.55:page==='guide'?.605:.496):locker?.02:-.222);
    staff(time,locker);
    draw.group(0,.05,2.52,0,angle+.099+.089*sway,0,portrait?.941:short?.985:1,()=>actors.beaver(time,gear,page==='receipt'?'win':'idle'));
    draw.render(view);
  };
}
