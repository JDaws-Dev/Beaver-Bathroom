import {matchLobby} from './duel.js';
import {playStats} from './stats.js';
import {scoreBoard} from './scores.js';
import {regulars} from './regulars.js';
import {renderer,camera} from './renderer.js';
import {lodge} from './lodge.js';
import {castPair} from './alternates.js';
import {career,catalog,jobs,looks,wearing} from './career.js';
import {costume} from './wardrobe.js';
import {staffRoom,onDuty,morning} from './staff.js';
import {shift,toolArt} from './shift.js';

const $=id=>document.getElementById(id);
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const precise=ms=>clock(ms/1000)+'.'+String(ms%1000).padStart(3,'0');
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const icons={
  clock:'<circle cx="12" cy="13" r="9"/><path d="M12 8v5l4 2M9 1h6"/>',
  play:'<path d="M5 3Q5 1 7 2L21 11Q23 12 21 13L7 22Q5 23 5 21Z" fill="currentColor"/>',
  board:'<rect x="4" y="4" width="16" height="18" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1" fill="#19453d"/><path d="M8 12h8m-8 5h5"/>',
  cup:'<path d="M6 3H18V9A6 6 0 0 1 6 9Z M6 5H2Q2 12 7 12 M18 5H22Q22 12 17 12 M12 15V20M7 21H17"/>',
  shirt:'<path d="M8 3Q12 9 16 3L22 6 20 12 17 11V21H7V11L4 12 2 6Z"/><path d="M12 6v4m2 3h1"/>',
  guide:'<path d="M12 6Q6 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q18 2 12 6V21M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const ranks=['Trainee','Attendant','Shift lead','Head attendant'];
export function home(canvas,gl){
  const container=$('game-container'),menu=$('title-screen'),receipt=$('receipt');
  const draw=renderer(canvas,gl),room=lodge(draw),actors=castPair(draw,3),staff=staffRoom(draw,room);
  const aisle=morning(draw,room);
  const visitors=regulars.map((regular,i)=>({regular,id:7+i%2,phase:'chat',walk:0}));
  // Fit the pair into the space beside (or above) the actual shift board.
  function previewPair(w,h,portrait,time){
    const board=menu.querySelector('article').getBoundingClientRect();
    const width=portrait?w:board.left,height=portrait?board.top:h;
    const x=9.4,z=4.04,yaw=1.34;
    const span=w*Math.max(3.24/Math.max(width,1),2.56/Math.max(height,1));
    const view=camera(w,h,[x,1.025,z],.098,yaw,4.35,span,width/w-1,1-height/h);
    view.poster=true;view.player={x,z};
    aisle(time);
    for(const side of [-1,1]){
      const q=visitors[2*selected+(side+1)/2];
      const px=x+side*.68*Math.cos(yaw),pz=z-side*.68*Math.sin(yaw);
      draw.add('orb','#826949',px,.009,pz,.48,.016,.673);
      draw.character(null,()=>draw.group(px,0,pz,0,yaw+angle-side*.187,0,1,()=>actors.customer(q,time)));
    }
    draw.render(view,true);
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let storage;
  try{storage=localStorage}catch{}
  const profile=career(storage),d=profile.data;
  let page='home',selected=d.current,slot='look',item,gear=d.gear,angle=0,drag,t=0,play,priorSize='',lastPaint=-1;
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
  const online=!container.hasAttribute('data-solo');
  const board=online&&!container.hasAttribute('data-local-scores')?scoreBoard(container,storage):null;
  const lobby=online?matchLobby(container,link=>launch(null,link)):null;
  const stats=container.hasAttribute('data-stats')?playStats(storage):null;
  const host={back,complete,stats,begin:board?.begin,again:quick=>lobby.again(quick)};
  const restroom=shift(container,draw,room,actors,reduce,host);
  const rank=()=>ranks[d.records.filter(Boolean).length];
  const starCount=()=>'<span class="star-count">★ '+profile.totalStars()+' / 9</span>';
  const close='<button class="back" data-tab="home" aria-label="Back to staff room">‹ Back</button>';
  const getTab=()=>slot==='look'?looks:catalog.filter(c=>c.slot===slot);
  function dressed(c){
    if(c.slot)return d.gear.special?d.gear.special===c.id:d.gear[c.slot]===c.id;
    return c.special?c.special===d.gear.special:!d.gear.special&&c.hat===d.gear.hat&&c.shirt===d.gear.shirt;
  }
  function lockText(c){
    const look=c.look||c;
    return look.stars?'Earn 9 stars':'Finish '+jobs[look.shift].name.toLowerCase();
  }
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
      panel=`${n?'<div class="account"><b>'+rank()+'</b>'+starCount()+'</div>':''}
      <div id="marquee">
        <h1 class="brand" aria-label="Beaver’s Bathroom Blitz"></h1>
        <div class="shift-line"><strong>${j.name}</strong><i></i><span>${record?'Best '+record.best:j.goal}</span><i></i><span>${icon('clock')}${clock(j.seconds)}</span></div>
        <div class="start-row"><button id="play-rush" data-go>${icon('play')} Clock in</button>${online?`<button data-race aria-label="Race a friend">1v1</button>`:''}</div>
        <nav aria-label="Staff room">
          <button data-tab="jobs">${icon('board')}Shifts</button>
          ${board?`<button data-scores aria-label="Leaderboard">${icon('cup')}Scores</button>`:''}
          <button data-tab="locker">${icon('shirt')}Locker</button>
          <button data-tab="guide">${icon('guide')}Help</button>
        </nav>
        ${profile.saved?'':'<small>Progress is temporary on this device</small>'}
      </div>`;
    }else if(page==='jobs'){
      panel=`<div class="nameplate">${close}<b>Shift board</b>${starCount()}</div>
      <div class="levels">${jobs.map((job,i)=>`<button data-index="${i}" aria-pressed="${i===selected}" class="${profile.open(i)?'':'locked'}"><b>0${i+1}</b><strong>${job.name}<small>${job.place}</small></strong><em>${d.records[i]?stars(d.records[i].stars):profile.open(i)?'Open':'Locked'}</em></button>`).join('')}</div>
      <div class="brief"><p>${j.brief}</p>${details}${!record?'<small>Unlocks '+looks.find(c=>c.shift===selected).name+'</small>':''}${record?'<small>Best · '+record.best+' pts'+(record.ms?' · '+precise(record.ms):'')+'</small>':''}</div>
      <button class="major" data-go ${profile.open(selected)?'':'disabled'}>${profile.open(selected)?record?'Replay shift':'Clock in':'Finish shift '+selected+' first'}</button>`;
    }else if(page==='locker'){
      const owned=profile.owned(item),active=dressed(item);
      const info=active?'Wearing':owned?'Wear now':lockText(item);
      panel=`<div class="nameplate">${close}<b>Locker</b>${starCount()}</div>
      <div class="categories">${['look','hat','shirt','special'].map((s,i)=>'<button data-slot="'+s+'" aria-pressed="'+(s===slot)+'">'+['Rewards','Hats','Shirts','Costumes'][i]+'</button>').join('')}</div>
      <div class="rack ${slot==='look'?'looks':''}">${getTab().map(c=>{
        const label=dressed(c)?'Wearing':!profile.owned(c)?(c.shift!=null?jobs[c.shift].name:lockText(c)):slot==='look'?'Ready':'';
        return `<button data-item="${c.id}" aria-pressed="${item===c}">${c.name}${label?'<small>'+label+'</small>':''}</button>`;
      }).join('')}</div>
      <div class="selection"><strong>${item.name}</strong><button data-turn aria-label="Turn Beaver around">Turn ↻</button></div>
      <button class="major" data-equip ${active||!owned?'disabled':''}>${info}</button>`;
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
      <h2>High scores</h2><p>Each job pays 100 points. Favors add up to 150 more. Faster times break ties. ${board?'After a win you have 24 hours to post your initials, score and time publicly. Post all three shifts for a combined score. Each browser gets one entry per board.':'Your best score for each shift appears on the shift board on this device.'}</p>
      ${stats?`<h2>Gameplay stats</h2><p>We count finishes, timeouts, exits, jobs and tool mistakes by shift and input type. These totals are separate from leaderboard initials.</p>
      <button data-stats-toggle aria-pressed="${stats.enabled}" ${stats.restricted?'disabled':''}>Share gameplay stats · ${stats.enabled?'On':'Off'}</button>`:''}
      <h2>Promotions</h2><p>Finish to unlock the next shift. Earn a star for completion, one for never spraying a guest and one for saving a quarter of the time. Each shift unlocks a look. Earn all nine stars for the Astronaut suit. Try on anything in the Locker.</p>
      <p>Wearing ${name(d.gear.special)||name(d.gear.hat)+' and '+name(d.gear.shirt)}. Your career saves on this device.</p></div>`;
    }
    const old=menu.querySelector('.rack,.levels'),scroll=old?.scrollTop||0;
    const model='<div id="model" aria-label="Drag to turn '+(page==='jobs'?'the travelers':'Beaver')+'"></div>';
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
  function selectGear(next){item=next;gear=wearing(d.gear,item.id)}
  menu.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const a=b.dataset;
    if('statsToggle'in a){
      stats.toggle();b.setAttribute('aria-pressed',String(stats.enabled));
      b.textContent='Share gameplay stats · '+(stats.enabled?'On':'Off');return;
    }
    if('race'in a){lobby.open();return}
    if('scores'in a){board.open(selected);return}
    if('go'in a){launch(e);return}
    if(a.tab){
      sound?.pause();salute=-10;
      if(a.tab==='home'){back();return}
      page=a.tab;
      if(page==='locker'){
        slot=looks.some(dressed)?'look':d.gear.special?'special':'shirt';
        selectGear(getTab().find(dressed));
      }
    }
    if('index'in a){selected=Number(a.index);angle=0}
    if(a.slot){slot=a.slot;selectGear(getTab().find(dressed)||getTab().find(c=>c.id===d.gear[slot])||getTab()[0])}
    if(a.item)selectGear(getTab().find(c=>c.id===a.item));
    if('turn'in a){angle+=Math.PI;return}
    if('equip'in a&&profile.equip(item.id))gear=d.gear;
    renderMenu();
    if(a.slot||a.tab)menu.querySelector('.rack [aria-pressed=true],.levels [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  };
  function launch(e,link=null){
    if(!profile.open(selected))return;
    sound?.pause();salute=-10;
    menu.hidden=true;receipt.hidden=true;gear=d.gear;drag=null;
    play=restroom;
    play.start(selected,e,link);
    lastPaint=-1;
  }
  function complete(points,elapsed,mistakes,r){
    board?.finish(selected,r);
    const j=jobs[selected],result=profile.finish(selected,points,elapsed,mistakes);
    play=null;page='receipt';angle=0;receipt.hidden=false;
    const next=jobs[selected+1],best=result.priorBest;
    const comparison=best==null?'':points>best?'New best! +'+(points-best)+' pts':
      points===best&&result.priorMs>Math.round(elapsed*1000)?'Faster by '+((result.priorMs-Math.round(elapsed*1000))/1000).toFixed(3)+'s':
      points===best?'Matched your best':(best-points)+' pts short of '+best;
    const review=mistakes?'“Came in dry. Would’ve liked to leave that way.”':
      r.slips?'“Made it from the sink to the door in one step.”':
      r.bonus>=150?'“He even got those two guys to stop apologizing.”':
      ['“The duck is ours. Please don’t tell my wife.”','“I ate my lunch in the car. I regret that now.”','“I came back to check. Still folded to a point.”'][selected];
    const rewards=[result.prize,result.bonus].filter(Boolean);
    if(rewards.length)gear=wearing(d.gear,rewards[0].id);
    receipt.innerHTML=`<article><div class="nameplate"><b>${j.name}</b>${starCount()}</div>
      <div class="ticket"><small>Shift 0${selected+1} complete</small><h1>${comparison||(next?'Clocked out':'Day complete!')}</h1>
      <div class="meta"><span class="rating">${stars(result.stars)}</span><span>${points} pts</span><span>${precise(Math.round(elapsed*1000))}</span></div>
      <em class="review">${review}</em></div>
      ${rewards.length?`<div class="rewards">${rewards.map(c=>`<button data-wear="${c.id}"><span><small>Unlocked</small>${c.name}</span><b>Wear now</b></button>`).join('')}</div>`:''}
      <button class="major">${next?'Next · '+next.name:'Choose a shift'}</button><div class="receipt-actions"><button data-replay>Play again</button>${board?`<button data-scores>${points<0?'Scores':'Post score'}</button>`:''}<button class="home">Home</button></div></article>`;
    const buttons=receipt.querySelectorAll('[data-wear]');
    for(const b of buttons)b.onclick=()=>{
      if(!profile.equip(b.dataset.wear))return;
      gear=d.gear;
      for(const option of buttons){
        option.disabled=b===option;
        option.querySelector('b').textContent=b===option?'Wearing':'Wear now';
      }
    };
    receipt.querySelector('.major').onclick=e=>{if(next){selected++;launch(e)}else{back();page='jobs';renderMenu()}};
    receipt.querySelector('[data-replay]').onclick=launch;
    if(board)receipt.querySelector('[data-scores]').onclick=()=>board.open(selected);
    receipt.querySelector('.home').onclick=back;
    receipt.querySelector('.major').focus({preventScroll:true});
  }
  window.addEventListener('keydown',e=>{
    if(play||lobby?.active||board?.active||e.repeat)return;
    if(page==='home'&&e.key==='Enter'&&!e.target.closest?.('button')){e.preventDefault();launch(e);return}
    if(e.key==='Escape')back();
  });
  renderMenu();
  const params=new URLSearchParams(location.search);
  if(board&&params.has('scores'))board.open(0);
  else if(lobby&&params.has('cup'))lobby.open();
  else if(params.has('rush'))launch();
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
    if(page==='jobs'){previewPair(w,h,portrait,time);return}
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
    const receiptTop=page==='receipt'&&portrait?receipt.querySelector('article').offsetTop/h:1;
    const view=camera(w,h,[0,1.07,2.52],.104,-.136+.042*sway,5.51,
      portrait?Math.max(3.07,w/h*(locker?7.36:7.07)):w/h*(locker?3.19:3.91),
      portrait?(locker?0:.145):-.426,portrait?(locker?.55:page==='guide'?.605:page==='receipt'?Math.max(.54,1-receiptTop):.496):locker?.02:-.222);
    staff(time,locker);
    draw.group(0,.05,2.52,0,angle+.099+.089*sway,0,portrait?Math.min(.941,receiptTop*2.74):short?.985:1,()=>actors.beaver(time,gear,page==='receipt'?'win':'idle'));
    draw.render(view);
  };
}
