// A single outstanding update per player. The room owns the clock and awards.
// Rendering, turning and walking continue at the display's refresh rate.
export function matchLobby(container,onStart){
  const quickEnabled=container.hasAttribute('data-quick');
  const dialog=document.createElement('dialog');
  dialog.className='leaders lobby';dialog.setAttribute('aria-label','Race a friend');
  container.append(dialog);
  let current;
  async function enter(action,code){
    const quick=action==='quick';
    const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
    let running=true,started=false,timer,misses=0;
    const link=current={stop,pose:null,view:null,quick,want:0,
      rematch(){
        if(!running||!link.view.replay||link.want)return;
        link.want=link.view.round;
        if(timer){clearTimeout(timer);poll()}
      }
    };
    function stop(leave=true){
      if(!running)return;
      running=false;clearTimeout(timer);
      if(leave&&code)send('leave').catch(()=>{});
    }
    async function send(action){
      const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),3000);
      try{
        const response=await fetch('/api/race',{method:'POST',signal:ctrl.signal,
          headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key,code,pose:action==='rematch'?{round:link.want}:link.pose})});
        return await response.json();
      }finally{clearTimeout(timeout)}
    }
    function fail(message){
      stop(false);
      if(started)link.view={...link.view,end:'disconnected',replay:null};
      else open(message);
    }
    async function poll(){
      if(!running)return;
      timer=null;
      const sent=performance.now();
      let data;
      try{data=await send(action==='sync'&&link.want?'rematch':action)}
      catch{
        if(!running)return;
        if(action==='sync'&&++misses<3){timer=setTimeout(poll,250);return}
        fail('Can’t reach the room. Try again.');return;
      }
      if(!running){
        if(action!=='sync'&&data?.code){code=data.code;send('leave').catch(()=>{})}
        return;
      }
      if(!data||data.error){fail(data?.error||'Room unavailable');return}
      code=data.code;action='sync';misses=0;
      if(link.view&&link.view.round!==data.round)link.pose=null;
      if(data.replay?.mine||!data.replay)link.want=0;
      link.view=data;
      if(data.replay){
        // Stay together after the buzzer, without polling at racing speed.
        timer=setTimeout(poll,link.want?0:800);
        return;
      }
      if(data.end){stop(false);if(!started)open('Room closed.');return}
      if(!data.rival){
        const label=dialog.querySelector('output');
        label.textContent=quick?'Waiting for a rival… Tap Quick match on the other device.':'Waiting for a friend…';
        if(!quick)dialog.querySelector('.room-code').textContent=code;
      }else if(!started){
        started=true;current=null;dialog.close();onStart(link);
      }
      timer=setTimeout(poll,started?Math.max(20,180-(performance.now()-sent)):950);
    }
    dialog.querySelector('.options').hidden=true;
    dialog.querySelector('output').textContent='Connecting…';
    poll();
  }
  function open(message=''){
    current?.stop();current=null;
    dialog.innerHTML=`<header><b>Porcelain Cup</b><button aria-label="Close">×</button></header>
      <p>Two Beavers. One restroom. The bus gets here in <b>90 seconds</b>. Two rushes bring fresh messes. Clean more than your rival to win.</p>
      <div class="options">${quickEnabled?'<button class="quick">Quick match</button>':''}<button class="create">Create room</button>
        <form><input aria-label="Room code" placeholder="CODE" maxlength="5" required pattern="[0-9A-F]{5}" autocomplete="off" autocapitalize="characters"><button>Join room</button></form></div>
      <strong class="room-code"></strong><output aria-live="polite"></output>`;
    dialog.querySelector('header button').onclick=()=>dialog.close();
    dialog.querySelector('output').textContent=message;
    dialog.querySelector('.create').onclick=()=>enter('create');
    if(quickEnabled)dialog.querySelector('.quick').onclick=()=>enter('quick');
    const input=dialog.querySelector('input');
    input.oninput=()=>input.value=input.value.toUpperCase().replace(/[^0-9A-F]/g,'');
    dialog.querySelector('form').onsubmit=e=>{e.preventDefault();enter('join',input.value)};
    if(!dialog.open)dialog.showModal();
  }
  dialog.onclose=()=>{if(!dialog.open){current?.stop();current=null}};
  return {open,again(quick){open();if(quickEnabled&&quick)enter('quick')},get active(){return dialog.open}};
}

export const raceGear=[{hat:'hat-cap',shirt:'shirt-polo'},{hat:'hat-visor',shirt:'shirt-artios'}];
export function syncRace(game,link,dt){
  const {r}=game,{player:p}=r,{view:v}=link;
  const other=v.rival;
  game.rushTo(v.batch??0);
  r.ready=v.elapsed>=0;
  r.remaining=Math.max(0,r.schedule.seconds-Math.max(0,v.elapsed));
  r.opponent=other.count;
  link.pose={round:v.round,x:p.x,z:p.z,yaw:p.yaw,tool:r.tool,job:r.work?.j.id||0};
  for(const j of [...r.jobs]){
    if(v.won[j.id]!==undefined)game.award(j,v.won[j.id]===v.seat);
  }
  const ghost=r.rival??={player:{x:other.x,z:other.z,yaw:other.yaw,lane:-p.lane,step:0,lean:0,sway:0,keys:0,tail:0},
    drawTime:0,gear:raceGear[1-v.seat]};
  const q=ghost.player,k=1-Math.exp(-dt*17);
  const dx=(other.x-q.x)*k,dz=(other.z-q.z)*k;
  q.vx=dx/Math.max(.001,dt);q.vz=dz/Math.max(.001,dt);
  q.step+=Math.hypot(dx,dz)*3.12;q.x+=dx;q.z+=dz;
  q.yaw+=Math.atan2(Math.sin(other.yaw-q.yaw),Math.cos(other.yaw-q.yaw))*k;
  ghost.tool=other.tool;
  const j=r.jobs.find(item=>item.id===other.job);
  // Animate between network samples, including the step through the stall door.
  if(!j)ghost.work=null;
  else if(ghost.work?.j!==j)ghost.work={j,time:Math.min(j.duration,other.progress)};
  else ghost.work.time=Math.min(j.duration,Math.max(other.progress,Math.min(other.progress+.2,ghost.work.time+dt)));
}
