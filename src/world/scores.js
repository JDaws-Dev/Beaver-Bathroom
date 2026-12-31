// A private random device key keeps a player in a single slot on each board.
// Posting is optional. Network failures never interrupt a shift or its receipt.
export function scoreBoard(container,storage){
  const read=k=>{try{return storage?.getItem('blitz.'+k)}catch{}};
  const save=(k,v)=>{try{storage?.setItem('blitz.'+k,v)}catch{}};
  let key=read('key'),tag=read('tag')||'';
  if(!/^[a-f0-9]{64}$/.test(key)){
    key=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
    save('key',key);
  }
  const pending=[0,1,2].map(i=>{
    try{const r=JSON.parse(read('run'+i));if(r?.start>Date.now()-86400000)return r}catch{}
  });
  const modal=document.createElement('dialog');
  modal.className='leaders';modal.setAttribute('aria-label','Leaderboard');
  container.append(modal);
  let board,serial=0,ticket,posting=false;
  async function send(action,index,run){
    const control=new AbortController(),timer=setTimeout(()=>control.abort(),6000);
    try{
      const res=await fetch('/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,key,board:index,run}),signal:control.signal});
      if(!res.ok)throw Error(res.status);
      return await res.json();
    }finally{clearTimeout(timer)}
  }
  function begin(index){ticket=send('start',index).catch(()=>null)}
  async function finish(index,r){
    if(r.state!=='won'||r.score<0)return;
    const pass=await ticket;
    if(!pass?.ticket)return;
    const run={...pass,points:r.score,ms:Math.round(r.elapsed*1000),hits:r.splashes,bonus:r.bonus};
    const old=pending[index];
    if(old&&old.start>Date.now()-86400000&&(old.points>run.points||old.points===run.points&&old.ms<=run.ms))return;
    pending[index]=run;save('run'+index,JSON.stringify(run));
    if(modal.open&&index===board&&!posting)open(board);
  }
  const time=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');
  const button=(text,click)=>{const b=document.createElement('button');b.textContent=text;b.onclick=click;return b};
  function show(data,submitted=false){
    const list=modal.querySelector('.score-list'),status=modal.querySelector('output');
    list.replaceChildren();
    const me=data.rows.find(q=>q.you);
    if(!data.rows.length){
      list.textContent=board===3?'Post all three shifts to get on the board.':'First place is wide open.';
    }
    for(const q of data.rows){
      const row=document.createElement('div');
      row.className=q.you?'mine':'';
      for(const value of [q.place?'#'+q.place:'–',q.tag+(q.you?' · You':''),q.points.toLocaleString(),time(q.ms)]){
        const cell=document.createElement('span');cell.textContent=value;row.append(cell);
      }
      list.append(row);
    }
    status.textContent=submitted?(data.improved?'Score posted!':'Your better run stays on the board.'):
      pending[board]?'Posting makes your initials, score and time public.':
      !data.rows.length&&board!==3?'Finish a shift and choose Post score.':
      me?.place===1?'You’re in first. Try to look busy.':board===3?'Best score from each shift added together.':'Top 10 · Faster time wins a tie.';
    if(me){
      const row=list.querySelector('.mine');
      list.scrollTop=Math.max(0,row.offsetTop-list.offsetTop+row.offsetHeight-list.clientHeight);
    }
  }
  async function open(index){
    board=index;
    const id=++serial;
    modal.innerHTML=`<header><b>Leaderboard</b><button aria-label="Close leaderboard">×</button></header>
      <nav></nav><div class="score-head"><span>Rank</span><span>Player</span><span>Points</span><span>Time</span></div>
      <div class="score-list">Checking scores…</div><output aria-live="polite"></output>`;
    modal.querySelector('header button').onclick=()=>modal.close();
    for(const i of [0,1,2,3]){
      const b=button(['Morning','Lunch','Closing','All 3'][i],()=>open(i));
      b.setAttribute('aria-pressed',String(i===index));
      modal.querySelector('nav').append(b);
    }
    if(pending[index]?.start<Date.now()-86400000){pending[index]=null;save('run'+index,'')}
    const run=pending[index];
    const status=modal.querySelector('output'),list=modal.querySelector('.score-list');
    if(run){
      const form=document.createElement('form');
      form.innerHTML=`<label>Initials<input required pattern="[A-Z0-9]{3}" maxlength="3" autocomplete="off" placeholder="ABC" aria-label="Three letters or numbers"></label>
        <button>Post ${run.points.toLocaleString()} pts</button>`;
      const input=form.querySelector('input');
      input.value=tag;
      input.oninput=()=>input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);
      form.onsubmit=async e=>{
        e.preventDefault();
        if(posting)return;
        posting=true;serial++;
        const name=input.value;
        form.querySelector('button').disabled=true;status.textContent='Posting…';
        try{
          const data=await send('post',index,{...run,tag:name});
          tag=name;save('tag',name);
          if(pending[index]===run){pending[index]=null;save('run'+index,'')}
          if(form.isConnected){form.remove();show(data,true)}
          else if(modal.open&&board===index)open(index);
        }catch(e){
          if(['403','422'].includes(e.message)){
            if(pending[index]===run){pending[index]=null;save('run'+index,'')}
            status.textContent='Run could not be verified. Play a new shift.';
            form.remove();
          }else status.textContent='Offline. Try posting again when connected.';
          form.querySelector('button').disabled=false;
        }finally{posting=false}
      };
      modal.append(form);
    }
    if(!modal.open)modal.showModal();
    try{
      const data=await send('read',index);
      if(serial===id)show(data);
    }catch{
      if(serial!==id)return;
      list.textContent='Leaderboard offline. ';
      list.append(button('Retry',()=>open(index)));
      status.textContent='You can keep playing.';
    }
  }
  return {begin,finish,open,get active(){return modal.open}};
}
