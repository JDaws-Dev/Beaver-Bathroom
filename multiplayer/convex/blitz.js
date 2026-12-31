// Deployed only to the standalone Porcelain Cup deployment. Room lookup,
// assignment and scoring happen in the same transaction across all hosts.
import {mutationGeneric,internalMutationGeneric,makeFunctionReference} from 'convex/server';
import {v} from 'convex/values';
import {raceStep} from '../../server/race.js';

export const expire=internalMutationGeneric({
  args:{id:v.id('rooms')},
  handler:async(ctx,{id})=>{
    const room=await ctx.db.get(id);
    if(room&&room.expires<=Date.now())await ctx.db.delete(id);
  }
});

export const race=mutationGeneric({
  args:{secret:v.string(),code:v.string(),key:v.string(),action:v.string(),pose:v.any()},
  handler:async(ctx,args)=>{
    if(!process.env.CUP_SERVER_SECRET||args.secret!==process.env.CUP_SERVER_SECRET)
      throw Error('Private endpoint');
    const now=Date.now(),quick=args.action==='quick';
    let {action,code,key,pose}=args;
    let row;
    if(quick){
      const candidate=await ctx.db.query('rooms').withIndex('by_waiting',q=>q.eq('waiting',true)).first();
      if(candidate){
        const room=JSON.parse(candidate.state);
        if(candidate.expires>now&&now-room.players[0].last<3500){
          row=candidate;
          code=row.code;
          action=room.players[0].key===key?'sync':'join';
        }else await ctx.db.delete(candidate._id);
      }
      if(!row)action='create';
    }
    if(!row)row=await ctx.db.query('rooms').withIndex('by_code',q=>q.eq('code',code)).unique();
    if(row?.waiting&&action==='join'&&!quick)return {error:'Room closed'};
    const {error,room,view}=raceStep(row&&JSON.parse(row.state),{action,code,key,pose},now);
    if(error)return {error};
    const waiting=!!(action==='create'?quick:row.waiting)&&!room.start&&!room.end;
    const fields={code,waiting,expires:room.expires,state:JSON.stringify(room)};
    if(row&&action!=='create')await ctx.db.replace(row._id,fields);
    else{
      if(row)await ctx.db.delete(row._id);
      const id=await ctx.db.insert('rooms',fields);
      // A five-minute invite can be accepted just before it expires.
      await ctx.scheduler.runAfter(9*60*1000,makeFunctionReference('blitz:expire'),{id});
    }
    return view;
  }
});
