import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
import {shifts} from '../src/world/rush.js';

// Short-lived tickets bind each run to its player, board and clock-in time.
// These are plausibility checks for casual play, not a server simulation.
export function scoresHandler(secret,transact,now=Date.now){
  const sign=(id,board,start)=>createHmac('sha256',secret).update([id,board,start].join('/')).digest('hex');
  return async(req,res)=>{
    function reply(code,value={}){
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'private, no-store'});
      res.end(JSON.stringify(value));
    }
    if(!secret||secret.length<32)return reply(503);
    if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json')return reply(400);
    if(req.headers['sec-fetch-site']==='cross-site')return reply(403);
    try{
      let data=req.body;
      if(!data){
        let body='';
        for await(const chunk of req){body+=chunk;if(body.length>2048)return reply(413)}
        try{data=JSON.parse(body)}catch{return reply(400)}
      }
      if(!data||JSON.stringify(data).length>2048)return reply(400);
      const {key,action,board,run}=data;
      if(typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key)||!Number.isInteger(board)||board<0||board>3)return reply(400);
      const player=createHash('sha256').update(key).digest('hex');
      if(action==='read')return reply(200,await transact({player,board}));
      if(board===3)return reply(400);
      const clock=now();
      if(action==='start')return reply(200,{start:clock,ticket:sign(player,board,clock)});
      if(action!=='post'||!run)return reply(400);
      const {start,ticket,ms,bonus,hits,points,tag}=run,shift=shifts[board];
      if(![start,ms,bonus,hits,points].every(Number.isSafeInteger)||
        typeof ticket!=='string'||!/^[a-f0-9]{64}$/.test(ticket)||
        !timingSafeEqual(Buffer.from(ticket),Buffer.from(sign(player,board,start))))return reply(403);
      if(clock-start<ms-3000||clock-start>86400000||
        ms<shift.jobs*1300||ms>shift.seconds*1000+10||
        hits<0||hits>ms/310||bonus<0||bonus>150||bonus%15||
        points!==shift.jobs*100+bonus-hits*50||points<0||
        typeof tag!=='string'||!/^[A-Z0-9]{3}$/.test(tag))return reply(422);
      return reply(200,await transact({board,player,run:{start,tag,points,ms}}));
    }catch{return reply(503)}
  };
}
