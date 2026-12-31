// Private server-to-server transport. Neither setting enters the static build.
export const secret=process.env.CUP_SERVER_SECRET;
export async function transact(kind,path,args){
  const url=process.env.CUP_CONVEX_URL;
  if(!url||!secret||secret.length<32)throw Error('Offline');
  const response=await fetch(new URL('/api/'+kind,url),{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({path,format:'json',args:{...args,secret}}),
    signal:AbortSignal.timeout(4500)
  });
  const data=await response.json();
  if(!response.ok||data.status!=='success')throw Error('Server unavailable');
  return data.value;
}

// Per-instance burst protection. The address is never part of a saved play.
const recent=new Map();
export function allowed(req){
  const ip=req.headers['x-real-ip']||req.socket?.remoteAddress;
  const now=Date.now(),v=recent.get(ip);
  if(v&&v.until>now)return ++v.count<=60;
  if(recent.size>=4096){
    for(const [k,x] of recent)if(x.until<=now)recent.delete(k);
    if(recent.size>=4096)return false;
  }
  recent.set(ip,{count:1,until:now+10000});return true;
}
