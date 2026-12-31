import {scoresHandler} from '../server/scores-handler.js';
import {transact,secret,allowed} from '../server/convex.js';
const handle=scoresHandler(secret,args=>{
  const kind=args.run?'mutation':'query';
  return transact(kind,'blitz:'+kind,args);
});

export default function scores(req,res){
  if(!allowed(req))return res.writeHead(429,{'Cache-Control':'no-store'}).end();
  return handle(req,res);
}
