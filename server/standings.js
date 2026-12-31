// Shared by the private SQLite server and the production Convex transaction.
// One row per device and board. A full-day result always uses the time that
// belongs to each winning score, never a faster time from a lower-scoring run.
export async function standings(store,{player,board,run}){
  let improved=false;
  const mine=await store.get(player,board);
  if(run){
    const {points,ms,start,tag}=run;
    if(!mine||start>mine.start){
      const rank=points*1000000-ms;
      improved=!mine||rank>mine.rank;
      const row=improved?{player,board,start,tag,rank,points,ms}:{...mine,start};
      await store.put(row);
      if(improved){
        const shifts=await Promise.all([0,1,2].map(i=>i===board?row:store.get(player,i)));
        if(shifts.every(Boolean)){
          const sum=key=>shifts.reduce((n,q)=>n+q[key],0);
          await store.put({player,board:3,start,tag,rank:sum('rank'),points:sum('points'),ms:sum('ms')});
        }
      }
    }else if(start===mine.start&&ms===mine.ms&&points===mine.points)improved=true;
  }
  const rows=await store.top(board,10);
  const own=await store.get(player,board);
  if(own&&!rows.some(r=>r.player===player))rows.push(own);
  let place=0;
  return {improved,rows:rows.map((r,i)=>{
    if(i===0||r.rank!==rows[i-1].rank)place=i+1;
    return {place:i<10?place:null,tag:r.tag,points:r.points,ms:r.ms,you:r.player===player};
  })};
}
