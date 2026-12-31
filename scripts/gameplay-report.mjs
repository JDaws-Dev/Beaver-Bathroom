// Read-only. Requires Convex admin access to the dedicated game deployment.
import {execFileSync} from 'node:child_process';
import {tools,shifts} from '../src/world/rush.js';
const days=Number(process.argv[2]??7);
if(!Number.isInteger(days)||days<1||days>90)throw Error('Choose 1 to 90 days');
const data=JSON.parse(execFileSync('convex',['run','--deployment','porcelain-cup',
  'blitz:report',JSON.stringify({days})],{encoding:'utf8',maxBuffer:4*1024*1024}));
if(process.argv.includes('--daily')){
  console.log(JSON.stringify(data,null,2));
  process.exit(0);
}
const groups=new Map();
for(const {mode,touch,totals} of data){
  const label=(shifts[mode]?.name||'1v1')+' · '+(touch?'Touch':'Pointer');
  if(!groups.has(label))groups.set(label,{});
  const g=groups.get(label);
  for(const [k,v] of Object.entries(totals))
    g[k]=Array.isArray(v)?v.map((n,i)=>n+(g[k]?.[i]||0)):(g[k]||0)+v;
}
const mean=(n,d)=>d?((n||0)/d).toFixed(1):'—';
const pct=(n,d)=>d?mean(100*(n||0),d)+'%':'—';
console.log('Gameplay reports · last '+days+' UTC days including today');
console.log('One summary per reported attempt or 1v1 player. Missing exits and opt-outs are excluded.');
if(!groups.size)console.log('No gameplay reports yet.');
for(const [label,g] of groups){
  console.log('\n'+label+' · '+g.plays+' attempts');
  console.log('Wins',g.win||0,'('+pct(g.win,g.plays)+') · timeouts',g.timeout||0,'· quits',g.quit||0,'· retries',g.retry||0);
  if(label.startsWith('1v1'))console.log('Losses',g.loss||0,'· ties',g.tie||0,'· rival left',g.leftCount||0,'· disconnects',g.disconnected||0);
  console.log('Stopped before first job',g.zeroJobs||0,'· after 1–4 jobs',g.early||0,'· with 1–3 left',g.almost||0);
  console.log('Mean seconds to first job',mean(g.firstSeconds,g.started),'· mean winning time',mean(g.winSeconds,g.win));
  console.log('Wrong tool in',pct(g.wrongPlays,g.plays),'of attempts · guests sprayed',g.hits,'· slips',g.slips);
  console.table(tools.map((tool,i)=>({tool,available:g.initial[i],unfinished:g.left[i],
    'unfinished %':pct(g.left[i],g.initial[i]),'wrong attempts':g.wrong[i]})).filter(q=>q.available));
}
