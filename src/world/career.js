import {regulars} from './regulars.js';
import {shifts} from './rush.js';
// Complete looks can be worn in one tap. Pieces share the same unlock
// requirement in the mix-and-match tabs, so a locked look stays meaningful.
export const looks=[
  {id:'classic',name:'Classic',hat:'hat-cap',shirt:'shirt-polo'},
  {id:'cowboy',name:'Cowboy',hat:'hat-cowboy',shirt:'shirt-flannel',shift:0},
  {id:'allstar',name:'All-Star #82',hat:'hat-helmet',shirt:'shirt-jersey',shift:1},
  {id:'royal',name:'Royal Flush',hat:'hat-crown',shirt:'shirt-tuxedo',shift:2},
  {id:'space',name:'Astronaut',special:'special-astronaut',stars:9}
];
export const catalog=[
  ["hat-none","No Hat"],
  ["hat-cap","Classic Cap"],
  ["hat-visor","Sun Visor"],
  ["hat-hardhat","Hard Hat"],
  ["hat-beanie","Beanie"],
  ["hat-cowboy","Cowboy Hat"],
  ["hat-sombrero","Sombrero"],
  ["hat-chef","Chef's Toque"],
  ["hat-party","Party Hat"],
  ["hat-viking","Viking Helmet"],
  ["hat-crown","Golden Crown"],
  ["hat-tophat","Top Hat"],
  ["shirt-polo","Red Polo"],
  ["shirt-none","No Shirt"],
  ["shirt-artios","Cool Tee"],
  ["shirt-overalls","Overalls"],
  ["shirt-hawaiian","Hawaiian"],
  ["shirt-lab-coat","Lab Coat"],
  ["shirt-camo","Camo Vest"],
  ["shirt-flannel","Flannel"],
  ["shirt-raincoat","Raincoat"],
  ["shirt-jersey","Jersey #82"],
  ["shirt-hoodie","Hoodie"],
  ["shirt-tuxedo","Tuxedo"],
  ["shirt-tank","Tank Top"],
  ["shirt-denim","Denim Jacket"],
  ["shirt-letterman","Letterman"],
  ["shirt-poncho","Poncho"],
  ["hat-bucket","Bucket Hat"],
  ["hat-headband","Headband"],
  ["hat-fedora","Fedora"],
  ["hat-pirate","Pirate Hat"],
  ["special-superhero","Superhero"],
  ["special-disco","Disco Beaver"],
  ["special-santa","Santa Beaver"],
  ["special-uncle-sam","Uncle Sam"],
  ["special-zombie","Zombie Beaver"],
  ["special-astronaut","Astronaut"],
  ["special-ninja","Ninja Beaver"],
  ["special-pirate","Pirate Beaver"],
  ["special-cowboy-full","Full Cowboy"],
  ["special-robot","Robo-Beaver"],
  ["special-luchador","Luchador"],
  ["special-rockstar","Rockstar"],
  ["special-wizard","Wizard Beaver"],
  ["special-candyman","Candy Man"],
  ["special-madscientist","Mad Scientist"],
  ["special-ghostbuster","Night Patrol"],
  ["special-gladiator","Gladiator"],
  ["special-detective","Film Noir"],
  ["special-explorer","Jungle Explorer"],
  ["special-karate","Karate Beaver"],
  ["special-spacecowboy","Space Cowboy"],
  ["special-viking-warrior","Viking Warrior"],
  ["special-spy","Secret Agent"],
  ["hat-bandana","Bandana"],
  ["hat-beret","Beret"],
  ["hat-wizard-hat","Wizard Hat"],
  ["hat-helmet","Football Helmet"],
  ["hat-safari","Safari Hat"],
  ["hat-astronaut-helm","Space Helmet"],
  ["shirt-leather","Leather Jacket"],
  ["shirt-trenchcoat","Trenchcoat"],
  ["shirt-toga","Toga"],
  ["shirt-armor","Knight Armor"],
  ["shirt-safari-vest","Safari Vest"],
  ["shirt-bomber","Bomber Jacket"],
].map(([id,name])=>({
  id,name,slot:id.split('-')[0],
  look:looks.find(q=>[q.hat,q.shirt,q.special].includes(id))
}));

const briefs=[
  'Pick up the cups, refill supplies and get every stall ready for the morning traffic.',
  'A coach just pulled in. Restock at the green carts and watch where you aim the spray.',
  'Clear both aisles before time runs out. Use the grabber to carry cups to the bins.'
];
export const jobs=shifts.map(({name,seconds,jobs},i)=>({
  name,seconds,place:regulars.slice(2*i,2*i+2).map(q=>q.name).join(' & '),goal:jobs+' jobs',brief:briefs[i]
}));
export function wearing(gear,id){
  const preset=looks.find(q=>q.id===id);
  if(preset)return preset.special?{...gear,special:preset.special}:{hat:preset.hat,shirt:preset.shirt,special:null};
  const slot=id.split('-')[0];
  return {...gear,special:null,[slot]:id};
}
export function career(storage){
  const key='beaver.travel.v1';
  const data={lockerVersion:2,coins:0,owned:[],gear:{hat:'hat-cap',shirt:'shirt-polo',special:null},records:[],current:0};
  let saved=!!storage;
  try{
    const s=JSON.parse(storage?.getItem(key));
    if(s&&Array.isArray(s.records)&&Array.isArray(s.owned)&&s.gear&&Number.isSafeInteger(s.coins)&&s.coins>=0){
      data.records=jobs.map((_,i)=>s.records[i]||null);
      // Older saves awarded Astronaut for any closing win. Remember it
      // even when the suit was never worn. Preserve old balances as well.
      data.owned=s.owned.filter(id=>catalog.some(c=>c.id===id));
      if(!s.lockerVersion&&data.records[2]&&!data.owned.includes('special-astronaut'))data.owned.push('special-astronaut');
      data.coins=s.coins;data.current=Number.isInteger(s.current)&&jobs[s.current]?s.current:0;
      for(const slot of ['hat','shirt','special']){
        if(catalog.some(c=>c.id===s.gear[slot]&&c.slot===slot&&owned(c)))data.gear[slot]=s.gear[slot];
      }
    }
  }catch{saved=false}
  if(!open(data.current))data.current=0;
  function persist(){
    try{storage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
  }
  function open(i){return !!jobs[i]&&(i===0||!!data.records[i-1])}
  function totalStars(){return data.records.reduce((n,r)=>n+(r?.stars||0),0)}
  function owned(item){
    if(data.owned.includes(item.id))return true;
    const look=item.look||item;
    if(look.stars)return totalStars()>=look.stars||data.owned.includes(look.special);
    return look.shift==null||!!data.records[look.shift];
  }
  function equip(id){
    const item=looks.find(q=>q.id===id)||catalog.find(c=>c.id===id);
    if(!item||!owned(item))return false;
    data.gear=wearing(data.gear,id);persist();return true;
  }
  function finish(index,points,elapsed,mistakes){
    if(!open(index)||elapsed>jobs[index].seconds+1e-7)return;
    const stars=1+Number(!mistakes)+Number(elapsed<=jobs[index].seconds*.75);
    const before=data.records[index],space=looks.find(c=>c.stars),hasSpace=owned(space);
    const ms=Math.round(elapsed*1000);
    const better=!before||points>before.best||points===before.best&&ms<(before.ms??Infinity);
    // Older saves tracked fastest time separately. Keep their score but do
    // not show an unrelated time as the tie-breaker.
    data.records[index]={stars:Math.max(before?.stars||0,stars),best:better?points:before.best,
      ms:better?ms:before.ms,seconds:better?Math.ceil(elapsed):before.seconds};
    data.current=jobs[index+1]?index+1:0;
    const prize=before?null:looks.find(c=>c.shift===index);
    const bonus=!hasSpace&&owned(space)?space:null;
    persist();return {stars,prize,bonus,priorBest:before?.best,priorMs:before?.ms};
  }
  return {data,open,owned,equip,finish,totalStars,get saved(){return saved}};
}
