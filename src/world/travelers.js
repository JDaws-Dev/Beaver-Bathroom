// Height, shoulder width, complexion, hair, shirt and trousers.
const outfits=[
  [1.08,1.12,'#b56c46','#48271c','#da802a','#34444c'], // road crew
  [.98,1.18,'#edb080','#71412c','#355c70','#354461'], // trucker
  [1.02,.94,'#965033','#261922','#a83d31','#374250'], // hiker
  [1.06,.96,'#f4bf91','#bdb7a7','#65845b','#90765b'], // retiree
  [1.07,1,'#693923','#241a18','#3c736e','#403443'], // commuter
  [1,1.1,'#d68756','#773821','#8d4046','#334655'], // rancher
];
const {sin,cos,PI,min,max}=Math;
const cream='#f8edcf',ink='#282027',leather='#5c392a';
export function customers({add,group,label},limb,eye){
  const soft=(...args)=>add('soft',...args),oval=(...args)=>add('orb',...args),pipe=(...args)=>add('pipe',...args);
  return (p,t)=>{
    const n=p.style??p.id%outfits.length;
    const [height,width,skin,hair,top,jeans]=outfits[n];
    const washing=p.phase==='washing',shock=max(0,(p.splashedUntil||0)-t);
    const recoil=shock?min(1,shock*3,(1.12-shock)*11):0;
    const walk=washing||shock||p.phase==='chat'?0:1,stride=p.walk,swing=sin(stride)*walk;
    const talk=p.speaking&&!shock?1:0;
    const bob=.03*Math.abs(swing)+.008*sin(t*3+p.id);
    const lean=.092*walk+.149*Number(washing)-.29*recoil;
    const chestY=.61+bob-.06*recoil;
    group(0,0,0,0,0,0,[width,height,width],()=>{
      for(const s of [-1,1]){
        const lift=max(0,s*cos(stride))*walk;
        const foot=[s*.124,.085+.119*lift,.191*s*swing-.018];
        const knee=[s*.127,.354+.047*lift,.043+.109*lift+.094*s*swing];
        limb(jeans,[s*.133,chestY,.018],knee,.214);
        limb(jeans,knee,foot,.176);
        group(...foot,.28*lift,-.093*s,0,1,()=>{
          soft(n%2?leather:'#2c3534',0,.011,.047,.207,.15,.339);
          soft(n===5?'#382825':cream,0,-.052,.05,.215,.057,.361);
          for(const k of [0,1])soft('#dac39b',0,.088-k*.023,.103+k*.046,.132,.024,.027,0,.42);
          soft('#856648',0,.056,-.116,.077,.102,.022);
        });
      }
      group(0,chestY,0,lean,.155*swing,.029*swing,1,()=>{
        oval(jeans,0,-.017,0,.506,.224,.387);
        pipe(leather,0,.006,0,.529,.076,.405);
        soft('#c49455',0,.006,.203,.123,.074,.023,2);
        add('shirt',top,0,.294,0,.578,.566,.433);
        pipe(skin,0,.584,0,.23,.163,.214);
        pipe(n===1?cream:top,0,.548,0,.327,.048,.29);
        if(n===0||n===5){
          pipe(n===0?'#ffe878':'#713139',0,.181,.012,.538,.071,.455);
          if(n===0)pipe('#dae1cc',0,.181,.012,.54,.032,.458,2);
          for(const s of [-1,1]){
            soft(n===0?'#fee36d':'#633132',s*.153,.363,.179,.063,.345,.043,0,0,s*.34,-s*.136);
            soft(n===0?'#fee36d':'#633132',s*.153,.35,-.178,.063,.357,.038,0,0,-s*.34,-s*.14);
          }
        }
        if(n===2){
          soft('#294856',0,.289,-.263,.471,.535,.268);
          soft('#426374',0,.225,-.387,.425,.245,.102);
          soft('#dfab58',0,.293,-.444,.366,.025,.024,2);
          for(const s of [-1,1])soft('#363536',s*.176,.346,.149,.078,.391,.095,0,0,s*.39,-s*.17);
        }
        if(n===4||n===1||n===3){
          soft(n===1?'#2a4656':n===3?'#536c46':'#27564f',.144,.328,.186,.152,.139,.029,0,0,.425);
          soft('#e8cc94',.144,.375,.205,.154,.023,.015,0,0,.425);
          if(n===4)soft('#214161',.162,.403,.214,.023,.102,.022);
          for(let i=0;i<3;i++)oval('#eed8ae',0,.438-i*.068,.205+.007*i,.022,.023,.019);
        }
        for(const s of [-1,1]){
          soft(n===1||n===3?cream:top,s*.108,.487,.165,.145,.108,.059,0,-.14,.37*s,-s*.51);
          const shoulder=[s*.248,.411,0];
          const elbow=[s*.345,.203+.177*recoil+(washing?.124:0),.047-.106*s*swing+(washing?.268:0)];
          const hand=[s*.349,.014+.093*Math.abs(swing)+.696*recoil,.096-.226*s*swing+.241*recoil];
          if(talk&&s===1){hand[1]+=.346+.103*sin(t*6);hand[2]+=.286;elbow[2]+=.073}
          if(washing&&!shock)Object.assign(hand,{0:s*.078+.044*sin(t*10),1:1.203/height-chestY+.033*cos(t*11+s),2:.828/width-.094+.04*sin(t*9+s)});
          limb(top,shoulder,elbow,.195);
          if(!washing&&!shock)pipe(n===0?'#ffe072':n===1?'#254253':top,s*.338,.208,elbow[2],.198,.038,.191,0,0,0,s*.247);
          limb(skin,elbow,hand,.133);
          oval(skin,...hand,.153,.174,.149);
          oval(skin,hand[0]-s*.067,hand[1]+.022,hand[2]+.033,.067,.103,.077);
        }
        const beard=n===1||n===4;
        group(0,.849,-.026,-lean*.55+(washing?.33:0)-.17*recoil+.069*talk*sin(t*7),.135*sin(t*1.6+p.id)-swing*.096,-.047*swing+.089*recoil,1,()=>{
          add('face',skin,0,0,0,.622,.673,.614);
          oval(hair,0,.079,-.109,.633,.581,.48);
          if(beard){
            add('face',hair,0,-.15,-.002,.621,.451,.638);
            oval(skin,0,-.114,.254,.374,.196,.152);
            for(let k=-2;k<=2;k++)oval(hair,k*.071,-.284+.012*k*k,.19-.012*k*k,.114,.124,.13);
          }
          for(const s of [-1,1]){
            oval(skin,s*.309,-.045,-.012,.114,.175,.116);
            oval('#b76448',s*.345,-.046,.022,.045,.098,.055);
            oval(hair,s*.278,.109,-.008,.113,.287,.259);
            if(n===3){
              add('ring','#513932',s*.13,-.008,.299,.225,.028,.192,2,PI/2,0,-s*.19);
              soft(leather,s*.254,.018,.14,.024,.027,.313,0,0,-s*.34);
            }
            const blink=shock?.12:min(1,Math.abs(sin(t*1.067+p.id))*20);
            eye(s*.124,-.016,.289,.069,blink);
            oval(hair,s*.126,.069+.031*recoil,.274,.133,.037,.047,0,0,s*.23,s*(recoil?.48:-.107));
            if(n===1||n===3||n===5)oval(hair,s*.066,-.133,beard?.331:.294,.173,.076,.064,0,0,s*.21,-s*.237);
          }
          if(n===3)soft(leather,0,.008,.317,.068,.022,.024);
          oval(skin,0,-.081,.317,.112,.091,.108);
          oval('#542728',0,-.19,beard?.324:.282,.128,.04+.072*recoil+.062*talk*Math.abs(sin(t*14)),.053);
          if(!shock)oval(cream,0,-.179,beard?.349:.306,.083,.014,.015);
          if(n===1||n===0){
            const c=n===1?'#284d52':'#ffb830';
            add('crown',c,0,.255,-.012,.724,.313,.695);
            if(n===0)soft('#f2a51d',0,.339,-.008,.069,.177,.534);
            oval(c,0,.12,.278,n===1?.659:.797,.057,n===1?.589:.339,0,.095);
            soft(cream,0,.208,.317,.226,.119,.029,0,-.29);
            label(n===1?'82':'★',ink,0,.207,.339,.102,.091,-.29);
          }else if(n===5){
            pipe('#af743e',0,.143,0,.952,.054,.864);
            add('crown','#c68b50',0,.317,0,.688,.385,.66);
            oval('#b8783b',0,.473,0,.219,.095,.454);
            pipe(leather,0,.187,0,.699,.072,.665);
          }else if(n===2){
            add('crown','#277771',0,.268,0,.721,.413,.706);
            pipe('#235957',0,.131,0,.739,.113,.708);
            soft('#d7a755',.1,.128,.344,.091,.081,.029,0,0,.285);
          }else{
            for(let i=-2;i<=2;i++)oval(hair,i*.11,.272-.023*i*i,.103-.021*i*i,.265,.201,.339,0,.13,.23*i,-.42);
          }
        });
      });
    });
  };
}
