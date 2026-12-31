// Original recordings are bundled with the game. No generation or service calls at play time.
const effects='mop brush scrubring suction glug cupdown shake towelpull roll soap boot tread door tap flush litter bag tool room dispenser spritz skid catchstep'.split(' ');
// Beaver's short reads get individual pitch arcs. Times are playback seconds.
// Customer dialogue and its caption clock always run at the recorded speed.
const beaverVoice={
  hello:[[0,1.07],[.39,1.16],[.81,1.08],[1.17,1.14],[1.61,1.05]],
  cup:[[0,1.15],[.4,1.07],[.93,1.12],[1.43,1.06],[1.94,1.16]],
  supply:[[0,1.11],[.31,1.06],[.68,1.09],[.97,1.15],[1.29,1.04]],
  careful:[[0,1.14],[.45,1.15],[.98,1.06],[1.53,1.12],[1.91,1.05]],
  shine:[[0,1.07],[.44,1.14],[.82,1.08],[1.23,1.17],[1.78,1.09]],
  again:[[0,1.05],[.36,1.13],[.67,1.07],[1.15,1.11],[1.51,1.17]],
  finish:[[0,1.05],[.26,1.16],[.54,1.11],[.95,1.15],[1.24,1.06]]
};
const stories={
  sign:[['My wife bought a sign!',2.04],['What’s it say?',1.15],['Stop buying signs!',2.52]],
  fish:[['Caught a six-pounder!',2.04],['Bass?',1.07],['Fudge!',1.39]],
  shop:[["My wife's buying a porch swing.",2.08],['In the gift shop?',1.28],["We're in a rental car.",1.84]],
  trip:[["Y'all headed to the beach?",1.36],['Galveston. If we ever leave.',2.88],["My wife's still picking out fudge.",2.4]],
  map:[['You know a shortcut to Dallas?',2],["Sure. Who's driving?",1.76],['My father-in-law. Forget it.',3.52]],
  hat:[['She got us matching hats.',1.76],["Well, where's yours?",1.76],["I'm wearing it.",1.36]],
};
const lines=['duck','window','fern','shirt','pardon','yougo','afteryou','finally','mycoffee','thirdcup','empty','paper','excuse','hey','savedcoffee','imfine','meantto',
  ...Object.keys(stories).flatMap(id=>['a','b','c'].map(letter=>id+letter))];
// The browser and both release builds use the same list of active recordings.
const clipFiles=new Map([...Object.keys(beaverVoice),...effects,...lines]
  .map(name=>[name,(beaverVoice[name]?'beaver-':'')+name+'.mp3']));
export const shiftAudioFiles=[...clipFiles.values()];
const jobs={drink:'litter',return:'cupdown',towels:'dispenser',drip:'mop',tracks:'mop',coffee:'mop',bowl:'scrubring',basin:'brush',urinal:'brush',clog:'suction',roll:'roll',soap:'soap',litter:'litter',cart:'bag'};
// Gains are per recording. The dry brush take measures 15 dB below suction.
const level={hello:1.02,cup:.94,supply:1.25,careful:.81,shine:1.38,again:.95,finish:.87,skid:2.85,catchstep:.54,shake:.72,glug:.48,towelpull:.25,suction:.36,scrubring:2.02,cupdown:.74,room:.095,boot:.108,tread:.115,door:.178,tool:.23,brush:.31,flush:.29,soap:.33,tap:.14,bag:.22,dispenser:.19};
const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const distance=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
export function shiftAudio(){
  let ctx,output,enabled=false,paused=false,step=0,lastWorked=null,currentVoice;
  let reaction,lastDrink,voiceAt=0,opening=false,foot=0,chat=null,listenAt=3;
  let fan;
  const sounded=new Set(),playing=new Set(),clips=new Map(),cooldown=new Map();
  const settings={effects:read('shift.effects','on')!=='off',voices:read('shift.voices','on')!=='off'};
  function load(){
    if(ctx)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();
    output=ctx.createGain();output.connect(ctx.destination);
    for(const [name,file] of clipFiles){
      const pending=fetch('audio/shift/'+file)
        .then(res=>{if(!res.ok)throw Error(name);return res.arrayBuffer()})
        .then(bytes=>ctx.decodeAudioData(bytes))
        .catch(()=>null);
      clips.set(name,pending);
    }
  }
  function stop(handle){
    if(!handle)return;
    handle.cancelled=true;
    if(handle.source){
      const now=ctx.currentTime;
      handle.gain.gain.setTargetAtTime(0,now,.015);
      handle.source.stop(now+.06);
    }
    playing.delete(handle);
  }
  function play(name,{volume=1,pan=0,rate=1,loop=false,voice=false}={}){
    if(!ctx||paused||!enabled||!(voice?settings.voices:settings.effects)||!clips.has(name))return;
    const handle={cancelled:false,voice};
    playing.add(handle);
    clips.get(name).then(buffer=>{
      if(!buffer||handle.cancelled||!enabled){playing.delete(handle);return}
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      Object.assign(handle,{source,gain});
      source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate;
      gain.gain.value=(level[name]??(voice?.76:.43))*volume;
      source.connect(gain);
      if(ctx.createStereoPanner){
        const stereo=handle.stereo=ctx.createStereoPanner();
        stereo.pan.value=pan;gain.connect(stereo);stereo.connect(output);
      }else gain.connect(output);
      source.onended=()=>playing.delete(handle);
      if(voice&&beaverVoice[name]){
        const now=ctx.currentTime;
        for(const [at,pitch] of beaverVoice[name]){
          if(at===0)source.playbackRate.setValueAtTime(pitch,now);
          else source.playbackRate.linearRampToValueAtTime(pitch,now+at);
        }
      }
      source.start();
    });
    return handle;
  }
  function say(name,pan=0){
    if(!ctx||!enabled||paused||!settings.voices||sounded.has(name))return;
    if(chat&&name!=='shine')return;
    if(ctx.currentTime<voiceAt&&name!=='shine')return;
    stop(currentVoice);
    currentVoice=play(name,{voice:true,pan});
    voiceAt=ctx.currentTime+5.8;
    sounded.add(name);
  }
  function start(){
    if(enabled&&!paused&&ctx?.state==='running')return;
    if(read('beaverMuted','false')==='true'||read('beaverSfxMuted','false')==='true')return;
    const volume=Number(read('beaverSfxVolume','70'))/100;
    if(volume===0)return;
    try{
      load();
      if(!ctx)return;
      output.gain.value=Number.isFinite(volume)?Math.min(1,Math.max(0,volume)):.7;
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      paused=false;
      if(enabled)return;
      enabled=true;
      play('room',{loop:true});
      opening=true;
    }catch{enabled=false}
  }
  function pause(){
    paused=true;
    if(ctx?.state==='running')ctx.suspend().catch(()=>{});
  }
  function reset(){
    for(const h of playing)stop(h);
    fan=null;
    enabled=false;paused=false;step=0;lastWorked=null;opening=false;voiceAt=0;
    chat=null;reaction=null;lastDrink=null;listenAt=3;sounded.clear();cooldown.clear();
  }
  function toggle(key){
    settings[key]=!settings[key];
    try{localStorage.setItem('shift.'+key,settings[key]?'on':'off')}catch{}
    for(const h of playing)if(h.voice===(key==='voices'))stop(h);
    if(key==='effects'&&settings.effects&&enabled){
      const saved=paused;paused=false;play('room',{loop:true});paused=saved;
    }
  }
  function dialogue(r,pan){
    const now=enabled&&ctx?.state==='running'?ctx.currentTime:r.elapsed;
    if(r.reaction){
      if(reaction!==r.reaction){
        reaction=r.reaction;
        if(chat){chat.speaker.speaking=false;chat.next=now}
        stop(currentVoice);
        currentVoice=play(reaction.clip,{voice:true,pan:pan(reaction.speaker)});
        voiceAt=now+reaction.seconds;
      }
      return;
    }
    reaction=null;
    if(!chat){
      if(r.remarkUntil>r.elapsed)return;
      if(r.elapsed<listenAt||enabled&&now<voiceAt)return;
      const near=r.people.filter(q=>q.phase==='chat'&&!q.leaving&&!(q.splashedUntil>r.clock)&&distance(r.player,q)<8)
        .sort((a,b)=>distance(r.player,a)-distance(r.player,b))[0];
      if(!near)return;
      const pair=r.people.filter(q=>q.story===near.story&&q.phase==='chat');
      if(pair.length!==2)return;
      chat={id:near.story,pair,index:0,next:now};
    }
    if(now<chat.next){
      // Give gestures the same clock as the line, including caption-only play.
      const {speaker,start,duration}=chat;
      const beat=Math.max(0,Math.min(1,(now-start)/duration));
      speaker.beat=beat;
      return;
    }
    for(const q of chat.pair)q.speaking=false;
    if(chat.index===3){
      for(const q of chat.pair)q.leaving=r.clock+.8;
      r.caption='';chat=null;listenAt=r.elapsed+6;
      return;
    }
    const i=chat.index++,q=chat.pair.find(q=>q.speaker===i%2);
    const [caption,duration]=stories[chat.id][i];
    Object.assign(chat,{speaker:q,start:now,duration});
    q.speaking=true;q.line=i;q.beat=0;r.caption=q.regular?q.regular.name+' · '+caption:caption;
    stop(currentVoice);
    currentVoice=play(chat.id+'abc'[i],{voice:true,pan:pan(q),volume:Math.max(.43,1-distance(r.player,q)*.054)});
    chat.next=now+duration+.19;voiceAt=chat.next+.27;
  }
  function frame(r,yaw){
    if(paused)return;
    const p=r.player;
    const pan=q=>Math.tanh(((q.x-p.x)*Math.cos(yaw)-(q.z-p.z)*Math.sin(yaw))*.34)*.82;
    if(opening&&ctx.state==='running'){opening=false;say(r.matchRound===2?'again':'hello')}
    if(r.race&&r.batch===2)say('finish');
    dialogue(r,pan);
    if(!enabled||ctx.state!=='running')return;
    // Reuse the room's recorded ventilation. Mix just the closest audible
    // motor and follow the sensor's spin-up, pan and coast-down.
    let loudest=0,side=0;
    for(const d of r.dryers||[]){
      const loudness=d.air/(1+.24*distance(p,d)**2);
      if(loudness>loudest){loudest=loudness;side=pan(d)}
    }
    if(fan?.cancelled)fan=null;
    if(loudest>.025&&settings.effects){
      fan??=play('room',{rate:2.18,volume:0,loop:true});
      if(fan?.source){
        fan.gain.gain.setTargetAtTime(.57*loudest,ctx.currentTime,.052);
        if(fan.stereo)fan.stereo.pan.value=side;
      }
    }else if(fan){stop(fan);fan=null}
    const nearby=(name,q,delay)=>{
      const d=distance(q,p),now=ctx.currentTime;
      if(d>9||now<(cooldown.get(name)||0))return;
      cooldown.set(name,now+delay);
      play(name,{volume:1/(1+.12*d*d),pan:pan(q),rate:.945+Math.random()*.095});
    };
    if(lastDrink!==r.drink){
      lastDrink=r.drink;
      if(r.drink)nearby('cupdown',r.drink,.5);
    }
    if(r.work?.j.kind!=='clog'){
      const clog=r.jobs.find(j=>j.kind==='clog'&&distance(j,p)<3.2);
      if(clog)nearby('glug',clog,6);
    }
    if(p.step>=step+.01){
      if(ctx.currentTime>=(cooldown.get('step')||0)){
        foot=1-foot;
        play(foot?'boot':'tread',{rate:.95+Math.random()*.14,pan:foot?.085:-.085});
        cooldown.set('step',ctx.currentTime+.132);
      }
      step=p.step+Math.PI-.01;
    }
    if(r.work!==(lastWorked?.work??null)){
      stop(lastWorked?.handle);
      lastWorked=null;
      if(r.work){
        const j=r.work.j;
        const rate=j.kind==='bowl'?1.36:j.kind==='clog'?1.16:.972+Math.random()*.056;
        const handle=play(jobs[j.kind],{rate});
        lastWorked={work:r.work,handle:j.kind==='return'?null:handle};
        if(j.kind==='coffee')say('cup');
        if(j.kind==='cart')say('supply');
      }
    }
    for(const q of r.people){
      if(q.slip&&!q.slip.heard){
        q.slip.heard=true;
        nearby('skid',q,.55);
      }
      if(q.slip&&!q.slip.landed&&r.clock-q.slip.start>.52){
        q.slip.landed=true;
        nearby('catchstep',q,.4);
      }
      if(q.phase==='wet'&&q.drops&&q.drops!==q.heardDrops){
        q.heardDrops=q.drops;nearby('shake',q,.83);
      }
      if(q.soundPhase!==q.phase){
        if(q.phase==='drying')nearby('towelpull',q,.8);
        if(q.phase==='washing')nearby('tap',q,1.9);
        if(q.phase==='inside'&&q.soundPhase==='in')nearby('door',q,1.22);
        if(q.phase==='wash'&&['inside','urinal'].includes(q.soundPhase))nearby('flush',q,4);
        q.soundPhase=q.phase;
      }
      if(q.phase==='inside')continue;
      const d=distance(q,p);
      if(!q.story&&d<1.42&&q.phase!=='washing')say('excuse',pan(q));
      if(!q.story&&d<4&&r.jobs.some(j=>j.kind==='roll'&&distance(j,q)<3))say('paper',pan(q));
    }
  }
  function complete(j){
    if(j.kind==='litter')play('bag');
    if(j.kind==='clog'||j.kind==='urinal')play('flush');
    if(j.kind==='soap')play('dispenser');
    if(j.kind==='tracks')say('careful');
  }
  function finish(won){
    for(const h of playing)stop(h);
    lastWorked=null;
    if(won)say('shine');
    else {enabled=false;opening=false}
  }
  function dispose(){reset();ctx?.close().catch(()=>{})}
  function splash(){
    if(chat||!enabled||sounded.has('hey')||reaction&&ctx.currentTime<voiceAt)return;
    stop(currentVoice);voiceAt=0;say('hey');
  }
  return {start,pause,reset,frame,complete,finish,dispose,toggle,settings,splash,
    bump:()=>play('skid',{rate:1.43,volume:.42}),
    spray:()=>play('spritz',{rate:.89+Math.random()*.18}),equip:()=>play('tool',{rate:.9+Math.random()*.2})};
}
