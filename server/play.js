// Strictly bounded counters for balancing. No text fields other than fixed outcomes.
const columns=['initial','wrong','left'];
const count=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
export function validPlay(p){
  if(!p||!count(p.mode,3)||typeof p.touch!=='boolean'||!count(p.seconds,600)||
    !(p.first===null||count(p.first,p.seconds))||!count(p.done,p.mode===3?36:28)||!count(p.hits,1500)||
    !count(p.slips,1000)||!count(p.bonus,150))return false;
  const outcomes=p.mode===3?['win','loss','tie','left','disconnected','quit']:['win','timeout','retry','quit'];
  if(!outcomes.includes(p.result)||Object.keys(p).length!==12)return false;
  if(columns.some(k=>!Array.isArray(p[k])||p[k].length!==6||!p[k].every(n=>count(n,k==='wrong'?500:28))))return false;
  const total=a=>a.reduce((n,v)=>n+v,0);
  const goal=p.mode===3?total(p.initial):[20,24,28][p.mode];
  if(p.mode===3&&![20,28,36].includes(goal))return false;
  if(total(p.initial)!==goal||p.left.some((n,i)=>n>p.initial[i]))return false;
  if(p.mode===3)return total(p.left)+p.done<=goal;
  return total(p.left)+p.done===goal&&(p.result==='win')===(p.done===goal);
}

export function addPlay(prior,p){
  const sums={...prior};
  const add=(key,n)=>sums[key]=(sums[key]||0)+n;
  for(const k of ['seconds','done','hits','slips','bonus'])add(k,p[k]);
  for(const k of columns)sums[k]=p[k].map((n,i)=>n+(prior?.[k]?.[i]||0));
  add('plays',1);add(p.result==='left'?'leftCount':p.result,1);
  if(p.first!==null){add('started',1);add('firstSeconds',p.first)}
  if(p.result==='win')add('winSeconds',p.seconds);
  if(p.wrong.some(Boolean))add('wrongPlays',1);
  if(p.result==='quit'||p.result==='retry'||p.result==='timeout'){
    add('stopped',1);
    if(!p.done)add('zeroJobs',1);
    else if(p.done<5)add('early',1);
    else if(p.left.reduce((a,b)=>a+b,0)<=3)add('almost',1);
  }
  return sums;
}
