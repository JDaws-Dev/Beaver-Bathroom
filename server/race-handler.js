import {randomBytes} from 'node:crypto';
import {raceStep} from './race.js';
export function localRace(now=Date.now){
  const rooms=new Map();
  let waiting;
  return raceHandler(input=>{
    const time=now();
    const quick=input.action==='quick';
    if(quick){
      const room=rooms.get(waiting);
      if(room&&!room.start&&!room.end&&room.expires>time&&time-room.players[0].last<3500){
        input.code=waiting;
        input.action=room.players[0].key===input.key?'sync':'join';
      }else{
        if(room&&!room.start)room.end='left';
        input.action='create';
      }
    }
    if(input.action==='create')for(const [code,r] of rooms)if(r.expires<=time)rooms.delete(code);
    const {error,room,view}=raceStep(rooms.get(input.code),input,time);
    if(error)return {error};
    if(quick&&input.action==='create')waiting=input.code;
    if(waiting===input.code&&(room.start||room.end))waiting=null;
    rooms.set(input.code,room);return view;
  },true);
}
export function raceHandler(transact,quickEnabled=false){
  return async(req,res)=>{
    function reply(code,value={}){
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify(value));
    }
    if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return reply(400);
    try{
      let data=req.body;
      if(!data){
        let body='';
        for await(const chunk of req){body+=chunk;if(body.length>1024)return reply(413)}
        data=JSON.parse(body);
      }
      if(!data||typeof data!=='object'||JSON.stringify(data).length>1024)return reply(400);
      const {action,key,pose}=data;
      const quick=quickEnabled&&action==='quick';
      const code=action==='create'||quick?randomBytes(3).toString('hex').slice(0,5).toUpperCase():data.code;
      if(typeof key!=='string'||!/^[a-f0-9]{32}$/.test(key)||typeof code!=='string'||!/^[A-F0-9]{5}$/.test(code)||
        (!quick&&!['create','join','sync','leave','rematch'].includes(action)))return reply(400,{error:'Check the five-character code.'});
      const result=await transact({action,key,code,pose:pose||null});
      reply(result.error?409:200,result);
    }catch{return reply(503,{error:'Room server unavailable'})}
  };
}
