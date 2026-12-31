import {transact,allowed} from '../server/convex.js';
import {validPlay} from '../server/play.js';

export default async function play(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'||req.headers['content-type']?.split(';')[0]!=='application/json'||
     req.headers['sec-fetch-site']==='cross-site')return res.writeHead(400).end();
  if(req.headers['sec-gpc']==='1'||req.headers.dnt==='1')return res.writeHead(204).end();
  if(!allowed(req))return res.writeHead(429).end();
  try{
    if(!validPlay(req.body))return res.writeHead(400).end();
    await transact('mutation','blitz:record',{play:req.body});
    res.writeHead(204).end();
  }catch{res.writeHead(503).end()}
}
