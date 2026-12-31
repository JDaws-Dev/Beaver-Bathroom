// Deployed only to the standalone Porcelain Cup deployment. Room lookup,
// assignment and scoring happen in the same transaction across all hosts.
import {queryGeneric,internalQueryGeneric,mutationGeneric,internalMutationGeneric,makeFunctionReference} from 'convex/server';
import {v} from 'convex/values';
import {standings} from '../../server/standings.js';
import {validPlay,addPlay} from '../../server/play.js';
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
    authorize(args.secret);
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
    if(row&&action!=='create'){
      await ctx.db.replace(row._id,fields);
      // A series of rematches can outlive the original cleanup timer.
      if(room.expires>row.expires&&room.round>1)
        await ctx.scheduler.runAfter(room.expires-now+1000,makeFunctionReference('blitz:expire'),{id:row._id});
    }
    else{
      if(row)await ctx.db.delete(row._id);
      const id=await ctx.db.insert('rooms',fields);
      // A five-minute invite can be accepted just before it expires.
      await ctx.scheduler.runAfter(9*60*1000,makeFunctionReference('blitz:expire'),{id});
    }
    return view;
  }
});

const args={secret:v.string(),player:v.string(),board:v.number()};
function authorize(secret){
  if(!process.env.CUP_SERVER_SECRET||secret!==process.env.CUP_SERVER_SECRET)throw Error('Private endpoint');
}
function table(ctx,secret){
  authorize(secret);
  const get=(player,board)=>ctx.db.query('best').withIndex('by_player',q=>q.eq('player',player).eq('board',board)).unique();
  return {
    get,
    top:(board,n)=>ctx.db.query('best').withIndex('by_rank',q=>q.eq('board',board)).order('desc').take(n),
    async put(row){
      const existing=await get(row.player,row.board);
      const {_id,_creationTime,...fields}=row;
      if(existing)await ctx.db.replace(existing._id,fields);
      else await ctx.db.insert('best',fields);
    }
  };
}
export const query=queryGeneric({args,handler:(ctx,a)=>standings(table(ctx,a.secret),a)});
export const mutation=mutationGeneric({
  args:{...args,run:v.object({start:v.number(),points:v.number(),ms:v.number(),tag:v.string()})},
  handler:(ctx,a)=>standings(table(ctx,a.secret),a)
});


const dayMs=86400000;
export const record=mutationGeneric({
  args:{secret:v.string(),play:v.any()},
  handler:async(ctx,{secret,play})=>{
    authorize(secret);
    if(!validPlay(play))throw Error('Unexpected play');
    const day=Math.floor(Date.now()/dayMs),{mode,touch}=play;
    const row=await ctx.db.query('daily').withIndex('by_day',q=>
      q.eq('day',day).eq('mode',mode).eq('touch',touch)).unique();
    const totals=addPlay(row?.totals,play);
    if(row)await ctx.db.patch(row._id,{totals});
    else await ctx.db.insert('daily',{day,mode,touch,totals});
    return true;
  }
});

// Admin-only report with no access to player or room records.
export const report=internalQueryGeneric({
  args:{days:v.number()},
  handler:async(ctx,{days})=>{
    if(!Number.isInteger(days)||days<1||days>90)throw Error('Choose 1 to 90 days');
    const from=Math.floor(Date.now()/dayMs)-days+1;
    const rows=await ctx.db.query('daily').withIndex('by_day',q=>q.gte('day',from)).collect();
    return rows.map(({day,mode,touch,totals})=>({date:new Date(day*dayMs).toISOString().slice(0,10),mode,touch,totals}));
  }
});
