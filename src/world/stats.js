// One best-effort summary per play. No player key, initials, room code or coordinates.
export function playStats(storage,send=body=>fetch('/api/play',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  credentials:'omit',referrerPolicy:'no-referrer',keepalive:true
}).catch(()=>{})){
  const pref='blitz.statsOff';
  const restricted=globalThis.navigator?.globalPrivacyControl===true||globalThis.navigator?.doNotTrack==='1';
  let enabled=!restricted,active;
  try{if(storage?.getItem(pref)==='1')enabled=false}catch{}
  function start(r,touch){
    active=enabled?{r,touch,first:null,wrong:Array(6).fill(0),initial:r.raceTools||counts(r)}:null;
  }
  function counts(r){
    const n=Array(6).fill(0);
    for(const j of r.jobs)n[j.tool]++;
    return n;
  }
  function end(result){
    if(!active)return;
    const {r,first,touch,wrong,initial}=active;active=null;
    const left=counts(r);
    try{
      send({mode:r.race?3:r.round,touch,result,seconds:Math.round(r.elapsed),first,done:r.done,
        hits:r.splashes,slips:r.slips,bonus:r.bonus||0,wrong,initial,left});
    }catch{}
  }
  return {
    start,end,restricted,get enabled(){return enabled},
    toggle(){
      if(restricted)return;
      enabled=!enabled;
      if(!enabled)active=null;
      try{storage?.setItem(pref,enabled?'0':'1')}catch{}
    },
    wrong(tool){if(active&&tool>=0&&tool<6)active.wrong[tool]=Math.min(500,active.wrong[tool]+1)},
    clean(){if(active&&active.first===null&&active.r.done)active.first=Math.round(active.r.elapsed)}
  };
}
