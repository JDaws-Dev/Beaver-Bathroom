// Extra encounters never count against the shift checklist. Each uses an
// existing guest, tool and fixture, and resolves even if Beaver walks past.
export function incidents(r,{bins,sinks,gap,detour,leave,enter,refresh}){
  const spill=r.jobs.find(j=>j.kind==='coffee');
  const [empty,spare]=bins;
  const towels={kind:'towels',tool:3,bin:empty,x:empty.x,z:empty.z,y:1.96,
    name:'Refill paper towels',location:'West dispenser',duration:1.12,extra:true};
  const approach=b=>({x:b.x+b.normal*1.01,z:b.z});
  const pair=[];
  // Keep scripted sidesteps and the trail behind the wet-handed traveler clear.
  function signFits({x,z}){
    if(r.jobs.includes(spill)&&!r.shuffleOver&&
      Math.abs(Math.abs(x-spill.x)-1.62)<.94&&Math.abs(z-spill.z)<1.46)return false;
    if(x>-9.62&&x<-1.58&&Math.abs(z-10.86)<.94&&
      r.people.some(q=>q.errand==='towels'&&q.phase!=='exit'&&q.phase!=='drying'))return false;
    return true;
  }
  let openAt=0,towelsOpened=false;
  r.extras=[];r.bonus=0;r.favors=0;
  // Use simulation time for both captions and lip motion, even with voices muted.
  // A quick return queues the thank-you behind the protest instead of cutting it off.
  const pending=[];
  function speak(){
    if(r.reaction&&r.remarkUntil>r.elapsed)return;
    if(r.reaction)r.reaction.speaker.speaking=false;
    r.reaction=pending.shift();
    if(!r.reaction)return;
    const {speaker,text,seconds}=r.reaction;
    speaker.speaking=true;r.remark=text;r.remarkUntil=r.elapsed+seconds;
  }
  function line(clip,speaker,text,seconds){
    pending.push({clip,speaker,text,seconds});
    speak();
  }
  let nextRemark=0;
  function surprise(){
    if(!r.reaction)line('duck',r.player,'“Who flushed a DUCK?!”',2.08);
  }
  let retort=0;
  function sprayed(q){
    if(r.elapsed<nextRemark||r.reaction)return;
    const [clip,text]=[['window','I’m not a window!'],['fern','Do I look like a fern?!'],['shirt','My GOOD shirt!']][(retort++ + r.round)%3];
    line(clip,q,'“'+text+'”',2);
    nextRemark=r.elapsed+2.5;
  }
  function stumble(q){
    // Nearby travelers can react while recovering. Keep the current exchange
    // intact and let just one customer speak if two slip together.
    if(r.elapsed<nextRemark||r.reaction||gap(q.body||q,r.player)>8)return;
    if(q.carryCoffee)line('savedcoffee',q,'“Whew! Saved the coffee.”',2.08);
    else if(q.side===1||(!q.side&&q.id%2===0))line('imfine',q,'“Whoa! I’m good.”',2.08);
    else line('meantto',q,'“I meant to do that.”',1.44);
    nextRemark=r.elapsed+3.8;
  }
  function bonus(text,points){
    r.score+=points;r.bonus+=points;
    r.events.push({type:'bonus',text,points});
  }
  function remove(j){
    r.extras=r.extras.filter(a=>a!==j);
  }
  function returnToAisle(){
    for(const q of pair){
      q.shuffling=false;
      // After clearing the bottleneck, pass one another on opposite sides.
      q.phase='pass';
      const cross={x:spill.x-q.side*1.62,z:spill.z+q.side*.49};
      q.path=detour(q,cross);
    }
    r.jam=null;
    pair.length=0;
  }
  function shuffle(dt){
    if(!r.jobs.includes(spill)||r.shuffleOver)return;
    // Stagger departures because the west entrance is farther from the spill.
    if(pair.length<2&&r.elapsed>2+pair.length*6.2){
      const side=pair.length?1:-1;
      const q=enter(side,{x:spill.x+side*1.62,z:spill.z});
      q.side=side;pair.push(q);
    }
    if(pair.length!==2||pair.some(q=>q.phase!=='shuffle'))return;
    if(!r.jam){r.jam=spill;openAt=r.elapsed}
    const elapsed=r.elapsed-openAt;
    if(elapsed>36){
      returnToAisle();r.shuffleOver=true;return;
    }
    // They repeatedly choose the same side and stop, waiting for the other.
    const beat=elapsed%5.6,near=gap(r.player,spill)<7;
    const offset=.51*Math.max(-1,Math.min(1,1.75*Math.sin(beat*Math.PI/2.8)));
    for(const q of pair){
      if(q.splashedUntil>r.clock)continue;
      const dz=Math.max(-dt*1.48,Math.min(dt*1.48,spill.z+offset-q.z));
      q.z+=dz;q.walk+=Math.abs(dz)*7;
      q.shuffling=Math.abs(dz)>.0001;

    }
    if(near&&!r.apology){r.apology=r.elapsed;line('pardon',pair[0],'“Sorry, go ahead.”',1.7)}
    else if(near&&r.apology&&!r.reply&&r.elapsed-r.apology>1.8){
      r.reply=true;line('yougo',pair[1],'“No, you go.”',1.7);
    }
  }
  function wash(q){
    if(q.errand!=='coffee')return;
    const s=sinks[q.sink];
    q.wait=11;
    const spot={fixture:'sink',side:s.side,x:s.x+.78*s.side,z:s.z,y:1.32,tool:4,extra:true,location:'Sink '+(s.i+1)};
    r.drink={...spot,kind:'drink',name:'Pick up hot coffee',duration:.62};
    r.returnSpot={...spot,kind:'return',name:'Put the coffee back',duration:.55};
    q.carryCoffee=false;
    r.owner=q;r.extras.push(r.drink);
  }
  function afterWash(q){
    if(q===r.owner){
      if(r.held===r.drink||r.work?.j===r.drink)return true;
      remove(r.drink);q.carryCoffee=true;delete q.nod;
      r.owner=r.drink=r.returnSpot=null;
    }
    if(q.errand!=='towels')return false;
    q.sink=null;q.phase='dry';q.path=detour(q,approach(empty));return true;
  }
  function arrive(q){
    if(q.phase==='passingIn'){
      if(r.jobs.includes(spill)){q.phase='shuffle';q.yaw=-q.side*Math.PI/2}
      else leave(q);
    }else if(q.phase==='pass')leave(q);
    else if(q.phase==='dry'){
      q.yaw=Math.PI/2;
      if(!r.extras.includes(towels)){q.phase='drying';q.wait=1.25;return}
      r.towelsLate=true;q.phase='wet';q.wet=1;
      // Go around the south side of the island to the next working dispenser.
      const start={x:-8.68,z:10.86},end={x:-2.52,z:10.86};
      q.path=[...detour(q,start),end,...detour(end,approach(spare))];
      if(gap(r.player,q)<10)line('empty',q,'“Of course this one’s empty.”',2.27);
    }else if(q.phase==='wet'){
      q.phase='drying';q.yaw=-Math.PI/2;q.wait=1.25;q.wet=0;
    }else return false;
    return true;
  }
  function guest(q,dt){
    if(q.slip&&!q.slip.reacted&&r.clock-q.slip.start>=.29){
      q.slip.reacted=true;
      stumble(q);
    }
    if(q.phase==='shuffle')return true;
    if(q.phase==='drying'){
      q.wait-=dt;
      if(q.wait<=0)leave(q);
      return true;
    }
    if(q.phase==='wet'){
      q.wet=Math.max(1,Math.min(2,(q.x+12)/4));
      const n=q.drops||0;
      if(n<3&&q.x>=-7.28+n*2.35){
        const j={kind:'drip',name:'Mop the drips',location:'South aisle',tool:0,
          x:q.x-1.18,z:q.z,y:.05,duration:.71,extra:true};
        q.drops=n+1;
        if(!r.people.some(o=>o!==q&&(gap(o,j)<1||gap(o.body||o,j)<1))){
          r.extras.push(j);refresh(j);
        }
      }
    }
    if(q.protest||q.nod)q.yaw=Math.atan2(r.player.x-q.x,r.player.z-q.z);
    return false;
  }
  function finish(j){
    if(j===spill){
      if(r.jam){
        line('afteryou',pair[0],'“After you.”',1.1);
        line('finally',pair[1],'“Finally!”',1.27);
        returnToAisle();r.favors++;bonus('Traffic moving',75);
      }else{
        for(const q of pair)if(q.phase==='shuffle')leave(q);
      }
      return;
    }
    if(!j.extra)return;
    remove(j);
    if(j.kind==='drink'){
      r.held=j;r.owner.protest=true;r.owner.wait=0;
      line('mycoffee',r.owner,'“Hey! I was still drinking that!”',2.46);
    }else if(j.kind==='return'){
      r.held=null;r.owner.protest=false;
      r.owner.nod=r.clock+Math.max(0,r.remarkUntil-r.elapsed);
      r.owner.wait=2.63+r.owner.nod-r.clock;
      line('thirdcup',r.owner,'“Thanks. That’s my third one.”',2.63);
    }else if(j===towels){
      r.stock--;r.favors++;
      bonus(r.towelsLate?'Towels stocked':'Dry hands, clean floor',r.towelsLate?15:75);
    }else if(j.kind==='drip'){
      refresh();bonus('Drips mopped',15);
    }
  }
  function update(dt){
    if(!towelsOpened&&r.elapsed>14){towelsOpened=true;r.extras.push(towels)}
    speak();shuffle(dt);
  }
  return {wash,afterWash,arrive,guest,update,finish,signFits,surprise,sprayed};
}

export function opportunity(r){
  if(r.held||r.flight)return null;
  const towels=r.extras.find(j=>j.kind==='towels');
  const distance=j=>Math.hypot(j.x-r.player.x,j.z-r.player.z);
  const drips=r.extras.filter(j=>j.kind==='drip').sort((a,b)=>distance(a)-distance(b));
  if(r.jam&&distance(r.jam)<6)return r.jam;
  if(r.extras.includes(r.drink))return r.drink;
  if(drips.length&&distance(drips[0])<7)return drips[0];
  if(towels&&!r.towelsLate)return towels;
  if(r.jam)return r.jam;
  return drips[0]||towels;
}
