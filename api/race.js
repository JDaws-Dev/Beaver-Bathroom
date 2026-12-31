import {raceHandler} from '../server/race-handler.js';

// Limit bursts on each warm instance before forwarding to the room service.
const clients=new Map();
function allowed(req){
  const ip=String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'').split(',')[0];
  const now=Date.now();
  const slot=clients.get(ip);
  if(slot&&now<slot.until)return ++slot.count<=300;
  if(clients.size>=4096){
    for(const [id,v] of clients)if(v.until<=now)clients.delete(id);
    if(clients.size>=4096)return false;
  }
  clients.set(ip,{until:now+10000,count:1});
  return true;
}

const handle=raceHandler(async args=>{
  const url=process.env.CUP_CONVEX_URL,secret=process.env.CUP_SERVER_SECRET;
  if(!url||!secret||secret.length<32)throw Error('Offline');
  const response=await fetch(new URL('/api/mutation',url),{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({path:'blitz:race',format:'json',args:{...args,secret}}),
    signal:AbortSignal.timeout(2600)
  });
  if(!response.ok)throw Error('Unavailable');
  const data=await response.json();
  if(data.status!=='success')throw Error('Unavailable');
  return data.value;
},true);

export default function race(req,res){
  if(!allowed(req)){
    res.writeHead(429,{'Content-Type':'application/json','Cache-Control':'no-store','Retry-After':'10'});
    return res.end(JSON.stringify({error:'Busy restroom. Try again in 10 seconds.'}));
  }
  return handle(req,res);
}
