import {shifts} from './rush.js';
// Ticket costs are in-game coins. A negative value is a shift reward.
export const catalog=[
  ["hat-none","No Hat",0],
  ["hat-cap","Classic Cap",0],
  ["hat-visor","Sun Visor",75],
  ["hat-hardhat","Hard Hat",100],
  ["hat-beanie","Beanie",150],
  ["hat-cowboy","Cowboy Hat",-1],
  ["hat-sombrero","Sombrero",350],
  ["hat-chef","Chef's Toque",-1],
  ["hat-party","Party Hat",-2],
  ["hat-viking","Viking Helmet",-2],
  ["hat-crown","Golden Crown",-3],
  ["hat-tophat","Top Hat",-3],
  ["shirt-polo","Red Polo",0],
  ["shirt-none","No Shirt",0],
  ["shirt-artios","Cool Tee",0],
  ["shirt-overalls","Overalls",75],
  ["shirt-hawaiian","Hawaiian",150],
  ["shirt-lab-coat","Lab Coat",200],
  ["shirt-camo","Camo Vest",350],
  ["shirt-flannel","Flannel",-1],
  ["shirt-raincoat","Raincoat",300],
  ["shirt-jersey","Jersey #82",-2],
  ["shirt-hoodie","Hoodie",300],
  ["shirt-tuxedo","Tuxedo",-3],
  ["shirt-tank","Tank Top",100],
  ["shirt-denim","Denim Jacket",200],
  ["shirt-letterman","Letterman",400],
  ["shirt-poncho","Poncho",500],
  ["hat-bucket","Bucket Hat",100],
  ["hat-headband","Headband",150],
  ["hat-fedora","Fedora",300],
  ["hat-pirate","Pirate Hat",500],
  ["special-superhero","Superhero",250],
  ["special-disco","Disco Beaver",600],
  ["special-santa","Santa Beaver",-2],
  ["special-uncle-sam","Uncle Sam",-2],
  ["special-zombie","Zombie Beaver",1000],
  ["special-astronaut","Astronaut",-3],
  ["special-ninja","Ninja Beaver",400],
  ["special-pirate","Pirate Beaver",700],
  ["special-cowboy-full","Full Cowboy",800],
  ["special-robot","Robo-Beaver",1200],
  ["special-luchador","Luchador",500],
  ["special-rockstar","Rockstar",600],
  ["special-wizard","Wizard Beaver",700],
  ["special-candyman","Candy Man",800],
  ["special-madscientist","Mad Scientist",900],
  ["special-ghostbuster","Night Patrol",550],
  ["special-gladiator","Gladiator",750],
  ["special-detective","Film Noir",600],
  ["special-explorer","Jungle Explorer",850],
  ["special-karate","Karate Beaver",700],
  ["special-spacecowboy","Space Cowboy",900],
  ["special-viking-warrior","Viking Warrior",800],
  ["special-spy","Secret Agent",750],
  ["hat-bandana","Bandana",200],
  ["hat-beret","Beret",200],
  ["hat-wizard-hat","Wizard Hat",350],
  ["hat-helmet","Football Helmet",400],
  ["hat-safari","Safari Hat",300],
  ["hat-astronaut-helm","Space Helmet",600],
  ["shirt-leather","Leather Jacket",250],
  ["shirt-trenchcoat","Trenchcoat",350],
  ["shirt-toga","Toga",200],
  ["shirt-armor","Knight Armor",500],
  ["shirt-safari-vest","Safari Vest",250],
  ["shirt-bomber","Bomber Jacket",400],
].map(([id,name,price])=>({id,name,price,slot:id.split("-")[0]}));

const briefs=[
  'Pick up the cups, refill supplies and get every stall ready for the morning traffic.',
  'A coach just pulled in. Restock at the green carts and watch where you aim the spray.',
  'Clear both aisles before handoff. Use the grabber to carry cups to the bins.'
];
export const jobs=shifts.map(({name,seconds,jobs},i)=>({
  name,seconds,place:'Men’s room',goal:jobs+' jobs',brief:briefs[i]
}));
export function wearing(gear,id){
  const slot=id.split('-')[0];
  return {...gear,special:null,[slot]:id};
}
export function career(storage){
  const key='beaver.travel.v1';
  const data={coins:0,owned:[],gear:{hat:'hat-cap',shirt:'shirt-polo',special:null},records:[],current:0};
  let saved=!!storage;
  try{
    const s=JSON.parse(storage?.getItem(key));
    if(s&&Array.isArray(s.records)&&Array.isArray(s.owned)&&s.gear&&Number.isSafeInteger(s.coins)&&s.coins>=0){
      data.records=jobs.map((_,i)=>s.records[i]||null);
      data.owned=s.owned.filter(id=>catalog.some(c=>c.id===id&&c.price>0));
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
  function owned(item){return item.price===0||data.owned.includes(item.id)||item.price<0&&!!data.records[-item.price-1]}
  function equip(id){
    const item=catalog.find(c=>c.id===id);
    if(!item)return false;
    if(!owned(item)){
      if(item.price<0||item.price>data.coins)return false;
      data.coins-=item.price;data.owned.push(id);
    }
    data.gear=wearing(data.gear,id);persist();return true;
  }
  function finish(index,points,elapsed,mistakes,overtime=false){
    if(!open(index))return;
    const stars=overtime?1:1+Number(!mistakes)+Number(elapsed<=jobs[index].seconds*.75);
    const before=data.records[index],earned=50*stars+(before?0:125);
    const prizes=before?[]:catalog.filter(c=>c.price===-index-1).map(c=>c.name);
    data.coins+=earned;
    data.records[index]={stars:Math.max(before?.stars||0,stars),best:Math.max(before?.best||0,points),
      seconds:Math.min(before?.seconds??Infinity,Math.ceil(elapsed))};
    data.current=jobs[index+1]?index+1:0;
    persist();return {stars,earned,prizes};
  }
  return {data,open,owned,equip,finish,get saved(){return saved}};
}
