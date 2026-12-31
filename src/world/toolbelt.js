import { tools } from './rush.js';

export function sector(dx,dy){
  if(Math.hypot(dx,dy)<19)return -1;
  return (Math.round(Math.atan2(dx,-dy)*tools.length/(2*Math.PI))+tools.length)%tools.length;
}

// Direction is relative to the press, including under browser pointer lock.
// The wheel itself stays inside the viewport, clear of the player's thumb.
export function toolbelt(screen,on,active,index,equip,icons){
  const bar=screen.querySelector('#belt'),pad=screen.querySelector('#arena');
  const wheel=document.createElement('div');
  wheel.id='tool-wheel';wheel.hidden=true;
  wheel.innerHTML=tools.map((name,i)=>{
    const a=i*Math.PI*2/tools.length;
    return '<div style="left:'+(50+35*Math.sin(a))+'%;top:'+(50-35*Math.cos(a))+'%"><svg viewBox="0 0 32 32" stroke-linecap="round">'+icons[i]+'</svg>'+name+'</div>';
  }).join('')+'<b></b>';
  screen.append(wheel);
  const hub=wheel.lastElementChild;
  let dial,swipe,pending,previous=1,skipUntil=0;
  const cycle=dir=>equip((index()+dir+tools.length)%tools.length);
  function cancelHold(){clearTimeout(pending?.timer);pending=null}
  function close(){
    dial=null;wheel.hidden=true;cancelHold();swipe=null;
  }
  function choose(dx,dy){
    const i=sector(dx,dy);
    dial.choice=i;
    hub.textContent=i<0?'Release to cancel':tools[i];
    tools.forEach((_,k)=>wheel.children[k].classList.toggle('pick',k===i));
  }
  function open(id,x,y){
    if(!active()||dial)return;
    dial={id,x,y,dx:0,dy:0};wheel.hidden=false;choose(0,0);
  }
  function commit(){
    const i=dial.choice;close();
    if(i>=0)equip(i);
  }
  function hold(e){
    if(pending||dial)return;
    const {pointerId:id,clientX:x,clientY:y}=e;
    pending={id,x,y,timer:setTimeout(()=>{pending=null;open(id,x,y)},305)};
  }
  function move(e){
    if(pending?.id===e.pointerId&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>5)cancelHold();
    if(!dial)return false;
    if(e.pointerType==='mouse'&&document.pointerLockElement===pad){
      dial.dx+=e.movementX;dial.dy+=e.movementY;
      choose(dial.dx,dial.dy);
    }else if(dial.id===e.pointerId||dial.id==='tab')choose(e.clientX-dial.x,e.clientY-dial.y);
    return true;
  }
  function end(e){
    if(pending?.id===e.pointerId)cancelHold();
    if(dial?.id!==e.pointerId)return false;
    if(e.type==='pointerup')commit();else close();
    return true;
  }
  on(pad,'contextmenu',e=>e.preventDefault());
  on(pad,'pointerdown',e=>{
    if(!active()||e.target!==pad||e.button!==2)return;
    e.preventDefault();
    if(e.isTrusted&&!document.pointerLockElement)pad.setPointerCapture(e.pointerId);
    open(e.pointerId,e.clientX,e.clientY);
  });
  on(window,'keydown',e=>{
    if(!active()||e.metaKey||e.altKey||e.ctrlKey)return;
    const key=e.key.toLowerCase();
    if(!['q','e','x','tab'].includes(key))return;
    e.preventDefault();
    if(e.repeat||dial)return;
    if(key==='tab')open('tab',innerWidth/2,innerHeight/2);
    else if(key==='x')equip(previous);
    else cycle(key==='q'?-1:1);
  });
  on(window,'keyup',e=>{if(e.key==='Tab'&&dial?.id==='tab')commit()});
  on(bar,'pointerdown',e=>{
    if(!active()||e.pointerType==='mouse')return;
    swipe={id:e.pointerId,x:e.clientX};
  });
  on(bar,'pointermove',e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x;
    if(Math.abs(dx)<41)return;
    cycle(dx>0?1:-1);swipe.x=e.clientX;swipe.moved=true;
  });
  for(const type of ['pointercancel','pointerup'])on(bar,type,e=>{
    if(swipe?.id!==e.pointerId)return;
    if(swipe.moved)skipUntil=performance.now()+350;
    swipe=null;
  });
  on(bar,'click',e=>{
    if(performance.now()<skipUntil&&e.detail){e.preventDefault();e.stopPropagation();return}
    const i=[...bar.children].indexOf(e.target.closest('button'));
    if(i>=0)equip(i);
  });
  let scroll=0,at=-Infinity,last=-Infinity;
  on(screen,'wheel',e=>{
    if(!active()||!e.deltaY||e.ctrlKey)return;
    e.preventDefault();
    if(e.timeStamp-at>150||scroll*e.deltaY<0)scroll=0;
    at=e.timeStamp;
    if(at-last<86)return;
    scroll+=e.deltaY*(e.deltaMode?25:1);
    if(Math.abs(scroll)>=30){cycle(Math.sign(scroll));last=at;scroll=0}
  },{passive:false});
  return {hold,move,end,close,get open(){return !!dial},remember:i=>{previous=i},reset(){close();previous=1}};
}
