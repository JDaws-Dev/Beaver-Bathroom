import { waterEffects, mopPath, mopTarget, pump } from './water.js';
import { contact, guestVisibility } from './chase.js';
import { stalls, sinks, urinals, islands, plan, gap } from './rush.js';

const {PI,sin,cos,hypot,min,max,abs}=Math;
const porcelain='#fffdf4',steel='#a3abad',walnut='#844727',brass='#c59b51',green='#24524a';
export function fixtures(draw,room){
  const {add,group,label}=draw;
  const water=waterEffects(draw);
  const orb=(...a)=>add('orb',...a),box=(...a)=>add('block',...a),soft=(...a)=>add('soft',...a),pipe=(...a)=>add('pipe',...a);
  const shadow=(x,z,w,d)=>orb('#88735c',x,.008,z,w,.009,d);
  const light=(...a)=>add('ceiling',...a);
  // Six sign-off lines fill in over the course of the shift.
  function logbook(done){
    box(green,0,1.81,.17,1.09,1.36,.12);
    box('#fff0cd',0,1.703,.24,.963,1.017,.027);
    label('INSPECTION',porcelain,0,2.335,.246,.931,.198);
    soft(steel,0,2.195,.265,.37,.081,.046,2);
    for(let n=0;n<6;n++){
      const y=2.084-.153*n;
      box('#967a51',0,y-.09,.262,.85,.012,.01);
      box('#bea583',-.344,y,.263,.108,.104,.009);
      box('#998767',.039,y,.266,.516,.022,.009);
      if(done>=n*3+3){
        box(green,-.344,y,.272,.073,.072,.01);
        box('#2a4f61',.26,y+.026,.275,.207,.032,.014,0,0,0,.18);
      }
    }
  }
  function hall(done){
    box('#ddcfb8',0,-.13,8,44,.26,28,7);
    light('#e3d8bd',0,4.97,8,42,.19,27);
    for(let i=-3;i<=3;i++){
      light('#c1b49a',(i*2+1)*plan.bay,4.85,8,.045,.088,24);
      for(let z=0;z<=16;z+=4){
        light('#69574a',i*2*plan.bay,4.8,z,2.84,.16,.87,2);
        light('#fff9e1',i*2*plan.bay,4.708,z,2.72,.04,.759,3);
      }
    }
    for(let k=-2;k<=9;k++)light('#c1b49a',0,4.86,k*2+1,34,.066,.035);
    for(const x of [-4*plan.bay,0,4*plan.bay])for(const z of [2,14]){
      light('#978f7a',x,4.866,z,1.29,.075,.76,2);
      for(let i=-3;i<=3;i++)light('#463f37',x,4.824,z+.09*i,1.16,.018,.05);
    }
    for(const x of [-5.86,5.86])for(const z of [5.62,10.38]){
      pipe(steel,x,.006,z,.447,.012,.447,2);
      for(let i=-2;i<=2;i++)box('#504840',x,.014,z+.062*i,.316-.031*abs(i),.006,.034);
    }
    for(const side of [-1,1]){
      group(0,0,side>0?plan.north:plan.south,0,side>0?0:PI,0,1,()=>{
        box('#dfcfb5',0,2.5,-plan.depth-.08,34,5,.21,5);
        box('#673b25',0,3.32,.02,32.6,.196,.36,1);
        box('#c5b79c',0,4.13,-.08,32.6,1.49,.31,5);
        box('#d5bf8f',0,3.58,.108,32.6,.107,.116,2);
        box(green,0,3.714,.1,32.6,.148,.12);
        for(const x of [-4*plan.bay,0,4*plan.bay]){
          soft(green,x,4.08,.154,3.32,.792,.085);
          label(side>0?'01 – 12':'13 – 24',porcelain,x,4.09,.211,2.49,.523);
        }
      });
      group(-plan.wall*side,0,8,0,side*PI/2,0,1,()=>{
        for(const k of [-1,1]){
          box('#e2d9ba',k*7.3,2.4,0,11.2,5,.21,5);
          box('#704835',k*6.5,.214,.154,9.6,.42,.11,1);
          box(green,k*6.5,2.48,.148,9.6,.15,.1);
          box('#d2ab67',k*6.5,2.59,.148,9.6,.052,.104,2);
          if(k===1){
          box('#97634a',k*4,1.57,.16,1.76,3.12,.16,1);
          box('#69432a',k*4,1.56,.263,1.55,2.88,.081,1);
          soft(steel,k*4+.59,1.31,.36,.22,.113,.13,2);
          soft('#242d2b',k*4,2.1,.328,1.02,.377,.05);
          label('STAFF',porcelain,k*4,2.11,.361,.78,.231);
          group(k*5.72,0,0,0,0,0,1,()=>logbook(done));
          room.plant(k*2.29,.62,1.18);
          }
          // The return wall hides the bend at the far end of the entrance.
          const depth=k===-side?1.39:4.46;
          box('#b3926a',k*1.8,2,-depth/2,.23,4.9,depth,1);
        }
        box('#bfa580',0,4,0,4,1.85,.29,5);
        box('#42564a',0,3.51,.197,1.51,.515,.128);
        label('EXIT',porcelain,0,3.51,.269,1.08,.356);
        box('#d3c4aa',-side*2.18,2.38,-4.51,8.3,4.9,.15,5);
        box('#274e48',-side*2.18,1.78,-4.416,8.3,.17,.046);
        box('#b5824b',-side*2.18,1.92,-4.41,8.3,.073,.047,2);
        box('#6b432c',-side*2.18,.156,-4.41,8.3,.31,.095,1);
        for(let j=-1;j<=1;j++){
          soft('#835737',j*.924,2.77,-4.38,.77,1.28,.089,1);
          soft('#fff2ca',j*.924,2.77,-4.321,.664,1.17,.037,3);
          box('#855739',j*.924,2.77,-4.28,.68,.043,.048,1);
        }
        soft('#584739',0,.017,1.042,3.51,.029,2.02);
        label('HAPPY TRAILS','#cebd96',0,.039,1.04,2.75,.49,-PI/2);
      });
    }
  }
  // Match the brush's path and remove deposits in the order it touches them.
  function toiletRim(index,progress,shared){
    const start=rimPhase(progress);
    if(start>=1)return;
    for(let n=0;n<39;n++){
      const u=n/39,angle=2*PI*u;
      const patch=.52+.38*sin(angle*4+index)+.21*cos(11*angle);
      const along=shared?min(u,1-u)*2:u;
      const size=patch*min(1,max(0,(along-start)*25+1));
      if(size<.13)continue;
      const x=.507*sin(angle),z=.611*cos(angle);
      orb(n%3?'#85502b':'#b0773e',x,.992,-1.074+z,.165*size,.026*size,.132*size,0,0,angle);
      if(n%2===0)orb('#78462b',x*.86,.944,-1.074+z*.86,.098*size,.056*size,.085*size);
      if(n%4===0)orb('#ad743c',x*1.13,.957,-1.074+z*1.13,.067*size,.033*size,.057*size);
    }
  }
  function blockedBowl(t,progress,duration){
    const {drain,level,compression}=pump(progress),left=1-drain;
    const y=level+.009*sin(t*4)*left;
    if(progress)water.plunge(progress,duration);
    orb('#44aabd',0,y,-1.074,.922,.078,1.111,2);
    if(!left)return;
    // Soaked, folded paper rises visibly above the seat. It spirals down
    // through the trap on the last pump, leaving the rim clean.
    group(0,y-.14*drain-.08*compression,-1.074,0,drain*6,0,left,()=>{
      for(let k=0;k<7;k++){
        const a=k*2.399;
        const spread=.21+.09*min(1,progress*5);
        group(spread*sin(a),.041+.078*(1-k/6)+.016*sin(3*t+k),spread*1.16*cos(a),.32*sin(k),a,.5*cos(7*k),1,()=>{
          soft(k%2?'#fff8dd':'#e2e1d2',0,0,0,.263,.166,.24,-6,.22);
          box('#fffdf4',.043,.093,0,.226,.031,.218,-6,-.13,0,.37);
          box('#f2eddc',-.095,.032,.04,.086,.163,.227,-6,.22,.34,-.33);
        });
      }
      for(let i=0;i<10;i++){
        const a=i*2.4,age=(t*.98+i*.309)%1,d=.03+.076*sin(age*PI);
        const x=.348*sin(a),z=.408*cos(a);
        orb('#93e7eb',x,.018+age*.13,z,d,d,d,2);
        orb('#f7ffff',x-d*.14,.018+age*.13+.29*d,z+d*.29,d*.27,d*.24,d*.27,3);
      }
    });
  }
  function stall(s,j,open,occupied,progress,t,shared=false){
    const {i}=s;
    group(s.x,0,s.z,0,s.side>0?0:PI,0,1,()=>{
      for(const side of [-1,1]){
        box('#693c29',side*(plan.bay/2-.048),1.608,-plan.depth/2,.096,3.2,plan.depth,1);
        box('#563520',side*1.144,1.648,.101,.386,3.27,.27,1);
        box(steel,side*1.144,.121,.123,.381,.24,.284,2);
      }
      box('#61341e',0,3.15,.063,plan.bay,.28,.266,1);
      box('#2c241e',0,3.128,.217,.48,.135,.04);
      box(occupied?'#f14735':j?'#efaf4d':'#68d797',0,3.13,.248,.354,.059,.04,3);
      if(open>.01||occupied){
        box('#fff3da',0,1.55,-plan.depth,plan.bay-.14,3.14,.097,5);
        group(-.19,0,1.074-plan.bowl,0,0,0,1,()=>{
        box(green,0,2.221,-1.992,1.91,.126,.026);
        box(brass,0,2.305,-1.992,1.91,.032,.027,2);
        pipe(steel,0,1.736,-1.897,.11,.234,.11,2,PI/2);
        pipe(steel,0,1.748,-1.987,.292,.064,.292,2,PI/2);
        pipe(steel,0,1.915,-1.79,.271,.069,.271,2);
        soft('#272d2d',0,1.739,-1.672,.14,.111,.036);
        box('#6fdbaf',0,1.748,-1.65,.055,.016,.01,3);
        pipe(steel,0,1.36,-1.79,.101,1.12,.1,2);
        pipe(steel,0,1.74,-1.79,.234,.317,.234,2);
        pipe(steel,.189,1.74,-1.79,.082,.37,.082,2,0,0,PI/2);
        add('cup',porcelain,0,.32,-1.15,.848,.658,1.13,2);
        add('bowl',porcelain,0,.597,-1.086,1.168,.599,1.38,2);
        add('ring',porcelain,0,.921,-1.074,1.205,.141,1.44,2);
        if(j?.kind==='clog')blockedBowl(t,progress,j.duration);
        else{
          orb('#b5dbd9',0,.808,-1.054,.946,.104,1.19,2);
          if(j?.kind==='bowl'){
            toiletRim(i,progress,shared);
            if(shared){water.suds(progress,false,-1);water.suds(progress,false,1)}
            else water.suds(progress);
          }
        }
        });
        group(.289,0,-.31,0,0,0,1,()=>{
        box(steel,.868,1.19,-.63,.134,.36,.46,2);
        box(steel,.766,1.373,-.63,.332,.035,.451,2);
        // The spindle retracts into its mounting plate for the incoming roll.
        if(j?.kind!=='roll'||progress<.24||progress>.65)
          pipe('#543829',.756,1.171,-.61,.125,.302,.125,0,0,0,PI/2);
        if(j?.kind!=='roll'||progress>.65){
          pipe(porcelain,.746,1.171,-.61,.329,.263,.329,0,0,0,PI/2);
          box(porcelain,.72,1,-.44,.223,.348,.024);
        }
        });
      }
      group(-.939,0,.062,0,open*1.645,0,1,()=>{
        box(i%3===0?'#894a2a':walnut,.936,1.549,0,1.859,2.802,.115,1);
        box('#6e3921',.936,1.526,.068,1.53,2.39,.049,1);
        box('#915530',.936,1.526,.102,1.418,2.28,.051,1);
        for(const s of [-1,1]){
          box('#ad7142',.936+s*.713,1.526,.127,.029,2.298,.029,1);
          box('#ad7142',.936,1.526+s*1.144,.127,1.43,.03,.028,1);
          for(const k of [-1,1])pipe(brass,.936+s*.326,1.914+k*.176,.218,.024,.021,.024,2,PI/2);
        }
        box('#875537',.936,.247,.071,1.79,.158,.027,2);
        for(const k of [-1,1])pipe(steel,.029,1.55+k*.969,.106,.092,.334,.095,2);
        soft(brass,.936,1.914,.158,.813,.536,.06,2);
        soft('#2c352e',.936,1.914,.195,.752,.469,.034);
        label(String(i+1),porcelain,.936,1.92,.222,i<9?.198:.372,.326);
        soft(steel,1.61,1.234,.174,.163,.421,.068,2);
        for(const k of [-1,1])pipe('#51483d',1.61,1.234+k*.163,.212,.039,.016,.039,2,PI/2);
        pipe(steel,1.61,1.24,.236,.095,.139,.095,2,PI/2);
        pipe(steel,1.496,1.24,.281,.083,.308,.09,2,0,0,PI/2);
      });
    });
  }
  // One pass around the porcelain, with short overlapping scrub strokes.
  const rimPhase=u=>min(1,max(0,(u-.245)/.51));
  const scrubPhase=progress=>min(1,max(0,(progress-.09)/.81));
  function stain(s,progress){
    for(let i=0;i<54;i++){
      const u=i/54,angle=u*PI*2,seed=i*11.37+s.i;
      const smear=.49+.31*sin(3*angle+s.i)+.24*sin(7*angle)+.12*sin(seed);
      const left=progress?min(1,max(0,(u-scrubPhase(progress))*24+1)):1;
      if(smear<.19||!left)continue;
      const size=smear*left;
      const x=.577*sin(angle),z=.359*cos(angle)-.328;
      orb(smear>.75?'#8d5434':'#b17d54',x,1.161,z,.034+.073*size,.012*left,.035+.12*size,0,0,angle+PI/2);
      if(i%3===0)orb('#815634',x*.93,1.163,z-.014,.042*size,.011,.035*size);
      if(i%4===0)orb('#cca378',x*.64,1.114,(z+.328)*.62-.328,.119*size,.017,.052*size,0,0,angle+.62);
    }
  }
  function basin(s,j,washing,progress){
    group(s.x,0,s.z,0,s.side>0?0:PI,0,1,()=>{
      box('#70412a',0,.512,-.513,1.889,.99,1.077,1);
      box('#352224',0,.113,-.46,1.89,.219,.928);
      box('#baa085',0,1.003,-.423,1.91,.166,1.32,8);
      box('#dfc7a4',0,1.065,.233,1.909,.027,.022,8);
      box('#47271d',0,.881,.022,1.879,.042,.055,1);
      for(const x of [-.87,0,.87])box('#562d21',x,.501,.029,.033,.718,.022,1);
      box('#dac2a4',0,1.197,-1.023,1.912,.38,.085,8);
      box('#876949',0,2.155,-1.037,1.907,1.67,.073,1);
      box('#a7b8be',0,2.143,-.977,1.78,1.54,.038,9);
      if(j?.kind==='mirror'){
        water.glass(progress,j.duration);
        for(let i=0;i<18*(1-progress);i++){
          const x=.39*sin(i*3.7),y=2.15+.325*cos(i*2.1);
          orb(i%3?'#c7c1a9':'#c8d8d9',x,y,-.947,.055+.11*abs(sin(i)),.061+.15*abs(cos(i)),.017,0,0,0,-.43);
          if(i%3===0)soft('#b7b9a7',x,y-.112,-.946,.024,.225,.014);
        }
      }
      light('#fff8d6',0,3.033,-.922,1.76,.088,.112,3);
      if(s.i%4===1){
        soft(green,0,2.782,-.943,1.149,.253,.052);
        label('WASH HANDS',porcelain,0,2.784,-.911,1.015,.189);
      }
      add('bowl',porcelain,0,1.061,-.328,1.291,.201,.815,2);
      orb('#d5e2db',0,1.086,-.327,1.046,.062,.69);
      pipe(steel,0,1.112,-.327,.113,.03,.113,2);
      pipe('#465156',0,1.13,-.327,.077,.01,.077);
      pipe(steel,0,1.103,-.802,.227,.051,.227,2);
      soft('#263233',0,1.24,-.758,.061,.089,.025);
      for(let i=0;i<6;i++)pipe('#151c1c',.024*sin(i*PI/3),1.136,-.327+.024*cos(i*PI/3),.012,.009,.012);
      pipe(steel,0,1.326,-.802,.088,.475,.091,2);
      pipe(steel,0,1.516,-.536,.089,.581,.092,2,PI/2);
      pipe(steel,0,1.47,-.257,.097,.155,.103,2);
      pipe('#434841',0,1.396,-.257,.083,.031,.083,2);
      if(washing)pipe('#9ce4ef',0,1.251,-.257,.047,.293,.048,3);
      soft('#393832',.68,1.313,-.717,.274,.482,.215);
      const fill=j?.kind==='soap'?max(.06,min(1,progress*1.46)) : 1;
      soft('#8a5643',.68,1.335,-.597,.151,.292,.035);
      box('#bbc1a5',.68,1.19+.144*fill,-.579,.142,.288*fill,.012);
      box(green,.68,1.347,-.57,.229,.087,.02);
      label('SOAP',porcelain,.68,1.348,-.555,.19,.071);
      const pump=j?.kind==='soap' ? .071*max(0,1-abs(progress-.8)*10) : 0;
      group(0,-pump,0,0,0,0,1,()=>{
        pipe(steel,.68,1.579,-.717,.094,.104,.094,2);
        soft(steel,.68,1.642,-.578,.087,.068,.358,2);
        pipe(steel,.68,1.61,-.416,.061,.078,.061,2);
      });
      if(j?.kind==='basin'){stain(s,progress);water.suds(progress,true)}
    });
  }
  function urinal(u,dirty,water,progress){
    group(u.x,0,u.z,0,u.normal*PI/2,0,1,()=>{
      for(const k of [-1,1]){
        if(k<0&&u.i%3)continue;
        const x=k*.777;
        box('#704532',x,1.236,.12,.09,1.923,1.044,1);
        box(steel,x,1.236,.633,.105,1.927,.065,2);
        for(const y of [.52,1.863])box(steel,x,y,-.41,.156,.18,.144,2);
      }
      box('#856745',0,2.43,-.455,.424,.276,.05,2);
      box(green,0,2.43,-.421,.387,.242,.048);
      label(String(u.i+1),porcelain,0,2.433,-.388,.113,.163);
      pipe(steel,0,1.752,-.238,.079,.496,.074,2);
      pipe(steel,0,1.929,-.319,.123,.279,.118,2,PI/2);
      soft(steel,0,1.927,-.214,.243,.246,.224,2);
      soft('#253036',0,1.935,-.095,.15,.11,.025);
      box(water?'#73d7fb':'#85e195',0,1.942,-.08,.049,.019,.01,3);
      soft(porcelain,0,1.063,-.245,.768,1.192,.379,2);
      soft('#d6ded8',0,1.088,-.042,.609,.919,.046,2);
      for(const k of [-1,1])soft(porcelain,k*.334,1.046,-.058,.125,1.101,.409,2,-.128);
      soft(porcelain,0,1.571,-.115,.716,.161,.439,2);
      soft('#67685e',0,1.479,.014,.358,.029,.072);
      add('bowl',porcelain,0,.601,.024,.836,.523,.866,2);
      orb('#c4d5d2',0,.719,.069,.636,.062,.619,2);
      pipe(steel,0,.763,.138,.16,.024,.16,2);
      for(let i=-2;i<=2;i++)box('#4a5151',i*.025,.778,.138,.009,.006,.117);
      if(dirty)for(let i=0;i<14*(1-progress);i++){
        const y=.935+.327*abs(sin(i*5));
        orb(i%2?'#b69558':'#9c814d',.226*sin(i*2.4),y,-.011,.093,.082+.106*abs(cos(i)),.022);
      }
      if(water>0)for(let i=-3;i<=3;i++){
        const len=.51+.13*cos(water*18+i);
        pipe('#addcea',i*.055,1.467-len*.5,.024,.021,len,.02,3);
      }
    });
  }
  function caution(sign,t){
    const age=t-sign.placedAt;
    const lift=.25*max(0,1-age*6)**2+.037*max(0,1-abs(age-.24)*14);
    const fold=min(1,max(.01,(sign.until-t)*4));
    shadow(sign.x,sign.z,.67*fold,.57*fold);
    group(sign.x,lift,sign.z,0,sign.yaw,0,.8*fold,()=>{
      add('sign','#ffbe09',0,0,0,1,1,1);
      for(const side of [0,PI])group(0,0,0,0,side,0,1,()=>{
        group(0,.533,.188,-.226,0,0,1,()=>{
          soft('#ffca14',0,0,0,.523,.602,.019);
          label('WET FLOOR','#191d19',0,0,.012,.503,.591);
        });
      });
    });
  }
  function handDryer(d,t){
    const active=d.air>.12;
    group(d.x,1.53,d.z,0,d.normal*PI/2,0,1,()=>{
      // A backsplash carries the dryer above the end of the stone counter.
      box(walnut,0,.395,-.058,.743,1.646,.115,1);
      soft('#334243',0,.37,.029,.565,.66,.091);
      add('dryer','#fff1ce',0,0,.034,1,1,1,2.5);
      soft('#ffb71b',0,.071,.239,.398,.077,.255);
      soft('#263531',0,.052,.284,.427,.088,.216);
      for(let k=-3;k<=3;k++)box(steel,k*.051,.008,.29,.014,.021,.15,2);
      orb('#ffc023',0,.419,.413,.399,.214,.043);
      orb('#18443c',0,.419,.429,.356,.17,.032);
      label('DRY',porcelain,0,.419,.448,.226,.115);
      orb(active?'#6effc8':'#415952',0,.235,.412,.06,.054,.034,active?3:0);
      if(active)for(let k=-2;k<=2;k++){
        const u=(t*3.5+k*.39+1)%1;
        const length=.098*d.air*sin(PI*u);
        if(length>.002)orb('#cbfcf4',k*(.061+.017*u),-.056-u*.306,.313+.16*u,.011,length,.014,3,-.47);
      }
    });
  }
  function cart(c){
    group(c.x+Math.sign(c.x)*1.06,0,c.z,0,-Math.sign(c.x)*PI/2,0,1,()=>{
      for(const x of [-.588,.588]){
        pipe('#313332',x,.169,0,.309,.543,.306,0,PI/2);
        box('#265150',x,.833,0,.109,1.357,.543);
      }
      for(const y of [.36,.9,1.435])box('#376f6c',0,y,0,1.49,.131,.758);
      for(let n=-1;n<2;n++){
        pipe(porcelain,n*.33,1.131,0,.315,.31,.315);
        pipe('#915131',n*.33,1.289,0,.11,.023,.11);
        soft(n===0?'#d79334':'#d2e6cf',n*.357,1.69,0,.235,.396,.268);
        pipe('#c74727',n*.357,1.93,0,.152,.132,.152);
        soft('#f9f3e3',n*.357,1.998,.057,.126,.074,.254);
        box('#24524a',n*.357,1.705,.131,.178,.108,.024);
        label('SOAP',porcelain,n*.357,1.706,.148,.154,.067);
      }
      for(const x of [-.588,.588]){
        pipe(steel,x,.169,.278,.14,.033,.14,2,PI/2);
        pipe(steel,x,1.594,-.313,.072,.499,.072,2);
      }
      pipe(steel,0,1.842,-.313,.077,1.241,.077,2,0,0,PI/2);
      box('#17423b',0,.62,.372,1.401,.427,.11);
      label('SUPPLIES',porcelain,0,.621,.44,1.201,.26);
    });
  }
  return {water,hall,stall,basin,urinal,caution,handDryer,cart,rimPhase,scrubPhase,shadow,orb,box,soft,pipe};
}

// Resolve the last few inches after interpolation and the animated step
// through a doorway. Never feed a delayed rival pose back into job validation.
export function spaceBeavers(a,b,p,q){
  const dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz),width=1.07;
  if(d>=width)return;
  const vx=p.vx-q.vx,vz=p.vz-q.vz,speed=hypot(vx,vz);
  let nx=dx, nz=dz;
  if(speed>.4){
    // Slide around one another when the two paths cross head-on.
    nx=-vz/speed;nz=vx/speed;
    if(nx*dx+nz*dz<-.025){nx=-nx;nz=-nz}
  }else if(d<.01){nx=p.lane;nz=0}
  const len=hypot(nx,nz);
  nx/=len;nz/=len;
  const side=nx*dx+nz*dz;
  const push=(Math.sqrt(width*width-d*d+side*side)-side)*.5;
  a.x+=nx*push;a.z+=nz*push;
  b.x-=nx*push;b.z-=nz*push;
}

export function arena(draw,room,actors){
  const {add,group,label,worldPoint,localPoint}=draw;
  const {water,hall,stall,basin,urinal,caution,handDryer,cart,rimPhase,scrubPhase,shadow,orb,box,soft,pipe}=fixtures(draw,room);
  let nozzle;
  // The leading edge scrubs each print separately. A growing wet area joins
  // the regular drying tiles at completion, without creating any slip checks.
  const washes=[];
  function floor(j,progress){
    const {x,angle,q}=mopPath(j,progress);
    water.spill(j,progress);
    if(q>0){
      const radius=j.kind==='drip'?.56:1.16;
      const offset=radius*(q-1);
      washes.push({x:j.x+cos(angle)*offset,z:j.z-sin(angle)*offset,radius:radius*Math.sqrt(q)});
    }
    if(j.kind!=='tracks')return;
    group(j.x,.027,j.z,0,angle,0,1,()=>{
      for(let n=-2;n<3;n++){
        const size=1-min(1,max(0,(x-n*.444+.133)*3.5));
        if(size<.001)continue;
        group(n*.444,.002,n%2===0?-.125:.159,0,1.63+.24*sin(n),0,size,()=>{
          orb('#956b49',0,0,-.126,.203,.025,.146);
          for(let k=0;k<5;k++)box('#8b6242',0,.004,.016+k*.049,.193-abs(k-2)*.016,.017,.037,0,0,.15);
        });
      }
    });
  }
  // The upright drink has a cardboard sleeve and steam. Trash cups lie on their sides.
  function coffeePoint(r){
    const p=r.player,t=r.work?.time||0;
    const grip=r.work?.j===r.drink?min(1,max(0,(t-.24)/.38)):
      r.work?.j===r.returnSpot?max(0,1-t/.4):r.held===r.drink?1:0;
    const j=contact(r.drink);
    // Leave room for both jaws between the cup and the end backsplash.
    j.x-=.205*r.drink.side;
    return {x:j.x+(p.x+.67*sin(p.yaw)+.071*cos(p.yaw)-j.x)*grip,
      y:j.y+(1.36-j.y)*grip+.14*sin(grip*PI),
      z:j.z+(p.z+.67*cos(p.yaw)-.071*sin(p.yaw)-j.z)*grip};
  }
  function hotCoffee(r){
    const {x,y,z}=coffeePoint(r);
    group(x,y,z,0,0,0,1,()=>{
      pipe('#a42e20',0,-.026,0,.277,.403,.277);
      pipe('#e7a955',0,-.042,0,.288,.154,.288);
      pipe(porcelain,0,.181,0,.315,.046,.315);
      pipe('#5a2b17',0,.206,0,.276,.009,.276);
      for(let i=0;i<6;i++){
        const a=(r.clock*.86+i/6)%1;
        orb('#fff5d5',.048*sin(8*a)+.03*(i%2),.255+a*.357,.015*cos(i),.048*(1-a),.087*(1-a),.042*(1-a),3);
      }
    });
  }
  function duck(q,t,round){
    const age=t-q.start;
    if(q.z>plan.north)shadow(q.x,q.z,.52,.62);
    const tilt=min(1,max(0,(q.y-.165)*2));
    group(q.x,q.y,q.z,.25*tilt*sin(age*9),q.yaw,.25*tilt*cos(age*12),1,()=>{
      orb('#ffbf17',0,0,0,.471,.334,.551,2);
      orb('#ffda25',0,.223,.118,.392,.356,.369,2);
      orb('#f87510',0,.193,.313,.218,.082,.15,2);
      orb('#ffd62a',0,.088,-.198,.153,.144,.237,2,.72);
      for(const s of [-1,1]){
        orb('#ffde43',s*.189,.033,-.029,.104,.182,.351,2,-.35);
        orb('#231f23',s*.107,.249,.269,.045,.053,.036);
        orb('#ffffff',s*.113,.261,.283,.012,.012,.012);
      }
      if(round===1){
        pipe(porcelain,0,.423,.111,.213,.107,.208);
        for(const s of [-1,0,1])orb(porcelain,s*.089,.489,.115,.161,.15,.201);
      }
      if(round===2){
        soft('#182537',0,.263,.289,.321,.091,.041);
        for(const s of [-1,1])orb('#c12115',s*.059,.09,.239,.117,.089,.044,0,0,0,-s*.31);
      }
    });
  }
  function cup(j){
    shadow(j.x,j.z,.41,.51);
    group(j.x,j.y,j.z,0,j.yaw,0,1,()=>{
      group(0,0,0,PI/2,j.roll,0,1,()=>{
        pipe('#b93724',0,0,0,.30,.453,.30);
        pipe('#f6b34b',0,-.131,0,.304,.041,.304);
        pipe(porcelain,0,.134,0,.304,.032,.304);
        pipe(porcelain,0,-.218,0,.31,.028,.31);
        pipe('#fff6d6',0,.224,0,.336,.042,.336);
        pipe('#dfd5ba',0,.25,0,.283,.023,.283);
        for(const k of [-1,1]){
          orb('#ffdf94',k*.149,.006,0,.015,.155,.155);
          soft('#b63524',k*.159,.006,0,.009,.077,.077,0,.77);
        }
      });
    });
  }
  // Animate the short step through an open door independently of the chase
  // camera and collision disc, which both stay on the public side of the stall.
  function stance(r){
    const p=r.player,speed=hypot(p.vx,p.vz),t=r.work?.time||0,j=r.work?.j;
    const stall=j?.fixture==='stall',roll=j?.kind==='roll',clog=j?.kind==='clog';
    const ease=x=>x*x*(3-2*x);
    const phase=j?min(t,j.duration-t):0;
    const stride=stall?min(1,phase/(roll?.31:clog?.395:.45)):0,enter=ease(stride);
    const bend=j?ease(min(1,max(0,phase-(stall?.18:0))/(stall?.28:.17))):0;
    const pace=max(min(1,speed/3.7),sin(PI*stride)),step=p.step+enter*(roll?6.28:12.56);
    let {x,z,yaw}=p;
    if(stall){
      const lane=p.lane,offset=roll?.19:clog?-.47:-.31;
      // Two fixed sides in a race, even when a late packet reveals the
      // second worker halfway through a stroke. Stagger paper refills.
      const across=lane?(roll?.05+lane*.36:clog?.06+lane*.54:.07+lane*.54):offset;
      const depth=roll?(lane?.47+lane*.41:.48):clog?1.455:lane?1.13:1.28;
      x+=(j.x+across*j.side-x)*enter;
      z+=(j.z-depth*j.side-z)*enter;
      const angle=roll?-.62:(lane||0)*(clog?.36:.41);
      const turn=(j.side>0?PI:0)+angle-yaw;
      yaw+=Math.atan2(sin(turn),cos(turn))*enter;
    }
    const stroke=sin(t*(r.tool===1?18:10))*bend,draw=sin(r.drawTime/.24*PI);
    const lift=j?.fixture==='floor'?-.08:j?.fixture==='sink'?.36:.39;
    let hand=[-.56+.08*stroke,.83+lift*bend+.08*stroke,.43+.22*bend];
    if(r.tool===0)hand=[-.39+.12*stroke,1.08-.15*bend,.49+.12*bend];
    if(r.tool===2)hand=[-.61,1.01+.11*pace+.23*draw,.46-.09*sin(step)*pace];
    if(r.tool===3)hand=[-.55,.77+.36*bend,.54+.15*bend];
    if(r.tool===5)hand=[-.56,.87+.16*bend,.64-(r.shot?.age<.13?.083:0)];
    if(r.held){hand[1]=1.015;hand[2]=.51}
    hand[0]+=p.sway*.4;hand[1]+=.048*cos(step)*pace-.23*draw;hand[2]+=.056*pace*sin(step)-.21*draw;
    const side=p.lane===1&&(r.tool===1||r.tool===2)?1:-1;
    if(side===1)hand[0]*=-1;
    if(stall&&!roll&&p.lane)hand[0]*=1-.38*bend;
    const compression=clog?pump(t/j.duration).compression:0;
    const brace=clog?enter*(1-.65*compression):0;
    return {x,z,yaw,step,pace,hand,side,bend,brace,compression,draw,tail:p.tail,keys:p.keys,
      forward:stall?1:(p.vx*sin(p.yaw)+p.vz*cos(p.yaw))/(speed||1),
      strafe:(p.vx*cos(p.yaw)-p.vz*sin(p.yaw))/(speed||1)};
  }
  // Keep the shaft, socket and cup on one axis. The lip stays planted while
  // the rubber collapses, carrying both paws down with the wooden handle.
  function plunger(p,pose,j,t,contested){
    const {hand,side,draw,pace,step,compression}=pose;
    const working=j?.kind==='clog';
    const phase=working?min(t,j.duration-t):0;
    const u=max(0,min(1,(phase-.28)/.12)),reach=u*u*(3-2*u);
    const v=max(0,min(1,(phase-.012)/.166)),lift=v*v*(3-2*v);
    const height=.342-.174*compression,width=(.55+.096*compression)*(contested?.71:1);
    const topGrip=.55-.085*lift,lowerGrip=.16;
    const axis=[.19*side,-1,.27+.13*pace*cos(step)-.43*draw];
    let lip;
    if(working){
      const target=contact(j);
      if(contested)target.x+=.225*p.lane*j.side;
      target.y=.853;target.z+=(contested?.042:.105)*j.side;
      lip=localPoint(target);
      // Transform the working angle into the moving torso's coordinate system.
      const braced=localPoint({x:target.x+.042*side*j.side,y:target.y+.79,z:target.z+.315*j.side});
      for(let i=0;i<3;i++)axis[i]+=(lip[i]-braced[i]-axis[i])*reach;
      // Lift before crossing the rim. Only lock to the bowl once the
      // attendant has stepped up, so the reach never stretches across the stall.
      hand[0]+=(.25*side-hand[0])*lift;
      hand[1]+=(2.04-hand[1])*lift;
      hand[2]+=(.91-hand[2])*lift;
    }
    const length=hypot(...axis);
    for(let i=0;i<3;i++){
      axis[i]/=length;
      if(working)hand[i]+=(lip[i]-axis[i]*(height+topGrip)-hand[i])*reach;
    }

    if(contested&&working&&reach<1){
      // Carry the bell and handle on the same side as the final seal.
      const lane=p.lane*j.side,center=j.x-.19*j.side;
      const foot=worldPoint(...hand.map((v,i)=>v+axis[i]*(topGrip+height)));
      const cap=worldPoint(...hand.map((v,i)=>v+axis[i]*(topGrip-.82)));
      const shift=max(0,.22-(foot.x-center)*lane,.06-(cap.x-center)*lane);
      if(shift){
        const paw=worldPoint(...hand);
        paw.x+=shift*lane;
        hand.splice(0,3,...localPoint(paw));
      }
    }
    if(working&&reach<1){
      // Carry the entire bell above the rim until centered over the water.
      const foot=worldPoint(...hand.map((v,i)=>v+axis[i]*(topGrip+height)));
      const clearance=(1.128-foot.y)*min(1,lift*1.6)*(1-reach**4);
      if(clearance>0){
        const up=localPoint({...foot,y:foot.y+clearance}),base=localPoint(foot);
        for(let i=0;i<3;i++)hand[i]+=up[i]-base[i];
      }
    }
    const socket=hand.map((v,i)=>v+axis[i]*topGrip);
    group(...socket,Math.acos(-axis[1]),Math.atan2(-axis[0],-axis[2]),0,1,()=>{
      add('cup','#af3e28',0,-height/2,0,width,height,width,-4);
      pipe('#ddb469',0,.39,0,.078,.8,.078,1);
      pipe('#852c23',0,.006,0,.15,.066,.15,-4);
      pipe('#244641',0,.59,0,.104,.34,.104,-4);
      for(const y of [.42,.76])pipe('#e4a343',0,y,0,.112,.025,.112,2);
      pipe('#244641',0,.79,0,.108,.053,.108,-4);
    });
    const grip={axis};
    if(lift>0){
      grip.support=socket.map((v,i)=>v-axis[i]*lowerGrip);
      grip.weight=lift;
    }
    return grip;
  }
  function implement(r,pose,contested){
    const p=r.player,j=r.work?.j,t=r.work?.time||0,n=j?.kind==='cart'?3:r.tool;
    if(n===2)return plunger(p,pose,j,t,contested);
    const a=sin(t*(n===1?18:10));
    const mop=j?.tool===0?mopTarget(j,t/j.duration):null;
    const {hand,bend,pace,step,draw}=pose;
    if(n===5){
      if(j?.kind==='mirror'){
        const grip=worldPoint(...hand);
        grip.y+=.27*bend;
        grip.z=j.z+j.side*max(.692,(grip.z-j.z)*j.side);
        hand.splice(0,3,...localPoint(grip));
      }
      const trigger=r.shot?.age<.143;
      group(hand[0],hand[1]-.074,hand[2]+.048,-.16-.29*bend+.56*draw-(trigger?.126:0),0,-.16*draw,1,()=>{
        add('sprayer','#28b4cd',0,-.143,0,.318,.721,.334,2);
        pipe('#104859',0,-.438,0,.32,.072,.339);
        pipe('#fef6d5',0,-.314,0,.333,.162,.343);
        pipe('#f9ae31',0,.171,0,.232,.103,.215);
        soft('#f7ecd4',0,.279,.047,.188,.17,.485);
        pipe('#19566b',0,.284,.319,.142,.144,.158,2,PI/2);
        nozzle=worldPoint(0,.284,.397);
        soft('#e48421',0,.147,.183,.071,.191,.056,0,trigger?.07:-.43);
      });
      return {axis:[0,1,-.16-.29*bend],trigger};
    }
    let x=n===0?.67:-.81+p.tail*.26+p.sway;
    if(pose.side===1)x*=-1;
    let y=n===0?.077:.34,z=(n===0?1.35:1.19)-p.lean*.6;
    y+=pace*(.18+.08*cos(step))+.2*draw;z-=draw*.38;
    let joint;
    // Set the head and its socket in world space so leaning into a job
    // never buries the fibres in the floor or tips a brush through a rim.
    const orient=(head,height,tilt=0)=>{
      const point=localPoint(head);
      [x,y,z]=point;
      const socket=localPoint({x:head.x+sin(tilt)*height*.79,y:head.y+cos(tilt)*height*.79,z:head.z});
      const [dx,dy,dz]=socket.map((v,i)=>v-point[i]);
      joint={socket,pitch:Math.atan2(dz,dy),roll:Math.atan2(-dx,hypot(dy,dz))};
    };
    // At rest, keep a hanging implement on the aisle side of a nearby
    // counter, wastebasket or rack. Active jobs lift clear before reaching.
    function carry(head,radius){
      for(const b of islands){
        if(min(abs(head.x-b.x),abs(p.x-b.x))<b.w+radius&&abs(p.z-b.z)>b.d){
          const side=Math.sign(p.z-b.z);
          head.z=b.z+side*max(b.d+radius,(head.z-b.z)*side);
        }
        if(abs(head.z-b.z)<.64+radius&&abs(p.x-b.x)>b.w){
          const side=Math.sign(p.x-b.x);
          head.x=b.x+side*max(b.w+.66+radius,(head.x-b.x)*side);
        }
      }
      return head;
    }
    if(n===0){
      const head=worldPoint(x,y,z);
      if(mop){
        head.x+=(mop.x-head.x)*bend;
        head.z+=(mop.z-head.z)*bend;
        head.y+=(.054-head.y)*bend;
      }
      if(mop&&contested){
        // Divide the spill down the middle while keeping both passes moving.
        const lane=p.lane;
        head.x=j.x+lane*(.49+.44*min(1,abs(head.x-j.x)));
        head.z=j.z+.69*(head.z-j.z);
        const paw=worldPoint(...hand);
        paw.x=j.x+lane*max(.23,(paw.x-j.x)*lane);
        hand.splice(0,3,...localPoint(paw));
      }
      head.y=max(.054,head.y);
      orient(head,.15);
    }
    if(n===1){
      const head=worldPoint(x,y,z),paw=worldPoint(...hand);
      let tilt=0;
      if(!j||j.kind==='basin')carry(head,.21);
      if(!j){
        head.y=max(.132,head.y);
      }else if(j.kind==='urinal'){
        // Turn the bristles toward the wall before reaching past the lip.
        const phase=min(t,j.duration-t);
        const lift=min(1,phase/.17),reach=min(1,max(0,(phase-.17)/.14));
        tilt=j.normal*lift*PI/2;
        // Keep the lowered head in front of the dividers.
        head.x=j.x+j.normal*max(.927,(head.x-j.x)*j.normal);
        head.x+=((j.x+j.normal*(.815-.705*reach))-head.x)*lift;
        head.z+=(j.z+.069*sin(12*t)-head.z)*lift;
        head.y+=(1.13+.096*cos(18*t)-head.y)*lift;
        paw.x=j.x+j.normal*max(.899,(paw.x-j.x)*j.normal);
        paw.y+=(1.076+.047*a-paw.y)*lift;
        if(contested){
          // One works up the back while the other sweeps the lower lip.
          const lane=p.lane*j.normal;
          paw.z=j.z+lane*max(.324,(paw.z-j.z)*lane);
          if(p.lane===1){
            tilt=0;
            head.x+=.277*j.normal*reach;
            head.y+=(.989-head.y)*lift;
            head.z=j.z+lane*(.361-(.178+.052*sin(9*t))*reach);
            paw.y-=.154*lift;
          }else{
            head.y+=(1.257+.038*cos(18*t)-head.y)*lift;
            head.z=j.z+lane*(.24-.189*reach);
            paw.y+=.125*lift;
          }
        }
      }else{
        const sink=j.kind==='basin';
        // Raise the brush on the way in, then reach over the seat. Reverse
        // that order on exit so the head can't take a shortcut through the rim.
        const phase=min(t,j.duration-t);
        const ease=(start,end)=>{
          const q=max(0,min(1,(phase-start)/(end-start)));
          return q*q*(3-2*q);
        };
        const lift=sink?ease(0,.105):ease(.03,.235);
        const reach=sink?ease(.105,.148):ease(.225,.408);
        const press=sink?ease(.115,.15):ease(.345,.416);
        const u=(sink?scrubPhase:rimPhase)(t/j.duration);
        const angle=contested?p.lane*(.5+u*(PI-1)):u*2*PI;
        const center=sink?j.x:j.x-.19*j.side;
        head.x+=(center+j.side*(sink?.524:.51)*sin(angle)-head.x)*reach;
        head.z+=(j.z+j.side*(sink?.259*cos(angle)-.287:.611*cos(angle)-plan.bowl)-head.z)*reach;
        // The top of the seat is at .9915 and the bristle tips are .159
        // model units below the head origin. Keep the handle above the seat too.
        head.y+=((sink?1.42:1.335)-head.y)*lift;
        head.y+=((sink?1.162:.992)+.159*.79-head.y)*press;
        paw.y+=((sink?1.24:1.258)+.028*cos(19*t)-paw.y)*lift;
        if(!sink){
          // Clear the flush pipe on the far arc and leave a handle-length of
          // space between the grip and the socket on the near arc.
          head.z+=j.side*.16*max(0,-cos(angle))**6*reach;
          paw.z=j.z+j.side*max(-1.41,(paw.z-j.z)*j.side);
        }
        if(contested){
          const lane=j.side*p.lane;
          head.x=center+lane*max(.24,(head.x-center)*lane);
          if(!sink){
            head.x=j.x+j.side*max(-.543,min(.826,(head.x-j.x)*j.side));
            paw.x=j.x+j.side*max(-.52,min(.83,(paw.x-j.x)*j.side));
          }
          paw.x=center+lane*max(.24,(paw.x-center)*lane);
        }
      }
      hand.splice(0,3,...localPoint(paw));
      orient(head,.076,tilt);
    }
    if(n===4){
      const coffee=r.drink&&(r.held===r.drink||j===r.drink||j===r.returnSpot);
      const head=carry(worldPoint(x,y,z),.34);
      if(coffee||r.held||j?.kind==='litter'){
        const dest=coffee?coffeePoint(r):r.held||j;
        const grip=r.held?1:min(1,t/.32);
        if(coffee){
          const paw=worldPoint(...hand);
          paw.y+=(1.66-paw.y)*min(1,grip*2);
          // While carrying a drink the grip follows Beaver, even across the room.
          const center=j?r.drink.x-.205*r.drink.side:dest.x;
          head.z=r.drink.z+r.drink.side*max(.63,(head.z-r.drink.z)*r.drink.side);
          paw.x+=(center-paw.x)*min(1,grip*2);
          head.x+=(center-head.x)*min(1,grip*2);
          hand.splice(0,3,...localPoint(paw));
          head.y+=(dest.y+.133-head.y)*min(1,grip*2);
          const reach=max(0,grip*2-1);
          head.x+=(dest.x-head.x)*reach;
          head.z+=(dest.z-head.z)*reach;
        }else{
          for(const k of ['x','y','z'])head[k]+=(dest[k]-head[k])*grip;
        }
      }
      orient(head,.256);
    }
    if(j?.kind==='roll'){
      // The holder takes the roll at the same instant the paw lets go.
      const [tx,ty,tz]=localPoint({x:j.x+.799*j.side,y:1.171,z:j.z-.92*j.side});
      const reach=min(1,max(0,(t/j.duration-.285)/.245),max(0,(.86-t/j.duration)/.21));
      hand[0]+=(tx-hand[0])*reach;
      hand[1]+=(ty-.22-hand[1])*reach;
      hand[2]+=(tz-.03-hand[2])*reach;
      if(t/j.duration>(contested?.58:.65))return {palm:true};
    }
    if(j?.kind==='towels'||j?.kind==='soap'||j?.kind==='cart'){
      const u=t/j.duration,soap=j.kind==='soap',cart=j.kind==='cart';
      // Bring the refill to the actual dispenser, then withdraw the empty paw.
      const reach=min(1,u/.36,(1-u)/.31);
      const target=soap?{x:j.x+.68*j.side,y:1.4,z:j.z-.201*j.side}:
        cart?{x:j.x+Math.sign(j.x)*.44,y:1.012,z:j.z}:
        {x:j.x+.157*j.bin.normal,y:1.63,z:j.z};
      const paw=carry(worldPoint(...hand),.25);
      if(!cart)paw.y=max(paw.y,1.24);
      hand.splice(0,3,...localPoint(paw));
      if(contested&&soap)target.x-=j.side*(p.lane===-1?.372:0);
      const dest=localPoint(target);
      for(let i=0;i<3;i++)hand[i]+=(dest[i]-hand[i])*reach*reach*(3-2*reach);
      if((cart&&u<.46)||(!cart&&u>.72))return {palm:true};
    }
    if(n===3){
      const paw=worldPoint(...hand);
      if(!j)carry(paw,.28);
      if(j?.kind==='roll'){
        const u=t/j.duration;
        const limit=contested&&p.lane===-1?.433:.793;
        paw.x=j.x+j.side*min(u<.31?.725:limit,(paw.x-j.x)*j.side);
      }
      if(j?.kind==='cart')paw.x=Math.sign(j.x)*min(abs(j.x)+.44,abs(paw.x));
      hand.splice(0,3,...localPoint(paw));
      orient({...paw,y:paw.y+(j?.kind==='soap'?.284:j?.kind==='roll'?.235:.241)},.076);
    }
    // Join the shaft to the socket, not to the center of the tool head.
    const [sx,sy,sz]=joint.socket;
    const ux=sx-hand[0],uy=sy-hand[1],uz=sz-hand[2];
    const d=max(.001,hypot(ux,uy,uz));
    const grip=n===3?{palm:true}:{axis:[ux/d,uy/d,uz/d]};
    if(n!==3){
      const extra=n===0?.44:.19;
      if(n===0){
        const fraction=min(.49,.49/d);
        grip.support=hand.map((v,i)=>v+grip.axis[i]*d*fraction);
        grip.weight=1;
      }
      group(...hand,Math.acos(uy/d),Math.atan2(ux,uz),0,1,()=>{
        pipe(n===0?'#ddb469':steel,0,(d-extra)/2,0,.078,d+extra,.078,n===0?1:2);
        pipe('#244641',0,-.018,0,.104,.329,.104,-4);
        for(const k of [-1,1])pipe('#e4a343',0,-.018+.16*k,0,.112,.025,.112,2);
        pipe('#244641',0,-extra+.028,0,.105,.073,.105,-4);
      });
    }
    const swing=mop?.swing||0;
    const turn=mop?mop.yaw-pose.yaw-swing:0;
    const fixed=n===3||n===4||(contested&&j?.kind==='urinal');
    const headYaw=fixed?0:mop?(Math.atan2(sin(2*turn),cos(2*turn))*.5+swing)*bend:.21*a;
    const head=()=>{
      if(n===0){
        box('#2c7b76',0,.084,0,.893,.123,.338,-6);
        for(const side of [-1,1]){
          pipe(steel,.329*side,.151,0,.047,.017,.047,2);
          box('#164747',side*.443,.083,0,.038,.117,.344,-4);
        }
        soft('#155450',0,.154,0,.373,.096,.198);
        for(let k=-7;k<=7;k++)orb(k%2?'#f4eed5':'#cfcab5',k*.067-.021*a,-.016,.054*sin(k+t*9),.109,.097,.558+.11*cos(k),-2,0,.28*a);
      }else if(n===1){
        soft('#264d49',0,.041,0,.41,.188,.33);
        for(let k=-3;k<=3;k++)box(porcelain,k*.054,-.088,0,.041,.142,.279);
      }else if(n===3&&j?.kind==='soap'){
        soft('#e6bd66',0,0,0,.314,.543,.274);
        pipe('#186d62',0,.308,0,.14,.125,.14);
        pipe(porcelain,0,.4,.089,.05,.239,.046,0,PI/2);
      }else if(n===3){
        const turn=j?.kind==='roll'?min(1,t/.24):0;
        group(0,0,0,0,0,-turn*PI/2,1-.29*turn,()=>{
          pipe(porcelain,0,0,0,.468,.389,.468,-6);
          pipe('#7b573b',0,.195,0,.18,.012,.18);
          if(!j)box('#faf5e3',0,-.17,.222,.313,.367,.038,-6);
        });
      }else{
        const open=r.held?0:j?.kind==='litter'||j?.kind==='drink'?max(0,1-t/.38):1;
        const span=r.drink&&(j===r.drink||r.held===r.drink)?.246+.04*open:.225+.125*open;
        pipe('#2b4244',0,.256,0,.114,span*2+.09,.114,2,0,0,PI/2);
        for(const side of [-1,1]){
          soft('#f1a329',side*span,.108,0,.084,.393,.173,0,0,-.17*side);
          soft('#233d3d',side*span,0,0,.083,.181,.29);
          pipe(steel,side*span,.26,0,.068,.156,.068,2,PI/2);
        }
      }
    };
    group(x,y,z,joint.pitch,0,joint.roll,1,()=>group(0,0,0,0,headYaw,0,1,head));
    return grip;
  }
  return (r,gear,view)=>{
    const p=r.player,t=r.clock,{yaw}=view;
    const behind=(x,z)=> (x-p.x)*sin(yaw)+(z-p.z)*cos(yaw);
    const progress=j=>j?max(r.work?.j===j?r.work.time:0,r.rival?.work?.j===j?r.rival.work.time:0)/j.duration:0;
    view.mirror=abs(view.eye[2]-8)>.18&&cos(yaw)*Math.sign(view.eye[2]-8)>-.53;
    const shared=r.work?.j===r.rival?.work?.j?r.work?.j:null;
    washes.length=0;
    hall(r.done*18/r.goal);
    for(const s of stalls){
      if(!view.mirror&&behind(s.x,s.z)>6)continue;
      const j=r.jobs.find(j=>j.fixture==='stall'&&j.i===s.i);
      stall(s,j,r.doors[s.i],r.people.some(q=>q.stall===s.i&&q.phase==='inside'),progress(j),t,!!shared&&shared===j);
    }
    for(const s of sinks){
      if(behind(s.x,s.z)>6)continue;
      const j=r.jobs.find(j=>j.fixture==='sink'&&j.i===s.i);
      basin(s,j,r.people.some(q=>q.sink===s.i&&q.phase==='washing'&&!q.protest&&!q.nod),progress(j));
    }
    for(const b of islands)for(const k of [-1,1]){
      const x=b.x+k*b.w;
      const empty=r.extras?.some(j=>j.kind==='towels'&&abs(j.x-x)<.4);
      group(x,0,8,0,k*PI/2,0,1,()=>{
        box('#65412f',0,.552,-.054,2.526,1.087,.114,1);
        box('#ae9775',0,1.064,-.038,2.556,.125,.142,8);
        const rim=r.held?.kind==='litter'?'#ffba30':steel;
        box('#111f20',0,.048,.32,1.11,.094,.61);
        soft('#1b282a',0,.365,.32,1.095,.664,.548);
        soft('#122224',0,.699,.32,1.077,.031,.54);
        for(const side of [-1,1]){
          box('#274143',side*.534,.516,.32,.065,.854,.619);
          soft(rim,side*.536,.938,.32,.099,.074,.664,2);
          soft(rim,0,.938,.32+side*.28,1.141,.077,.104,2);
        }
        box('#214543',0,.512,.595,1.113,.824,.072);
        box('#132825',0,.858,.627,1.094,.099,.024);
        soft(r.held?.kind==='litter'?'#ffba30':'#ffe0a0',0,.524,.636,.893,.302,.031);
        label('WASTE','#172c2c',0,.524,.655,.72,.187);
        box('#59402e',0,2.021,-.061,.363,1.917,.107,1);
        soft('#343d3d',0,2.106,.026,.911,.939,.29);
        soft(steel,0,2.114,.163,.844,.811,.094,2);
        soft(empty?'#ae3421':green,0,2.223,.219,.668,.242,.029);
        label('TOWELS',porcelain,0,2.226,.238,.578,.167);
        box('#1d2626',0,1.832,.208,.692,.067,.054);
        if(empty){
          orb('#ff4f18',.331,1.985,.239,.082,.082,.04,3);
          label('EMPTY','#972112',0,1.995,.235,.47,.113);
        }else{
          box('#f8f0dc',0,1.671,.248,.548,.331,.035,-6,-.16);
          box('#fff9ea',0,1.534,.306,.548,.083,.031,-6,-.79);
        }
      });
    }
    for(const d of r.dryers||[])handDryer(d,t);
    for(const u of urinals){
      const j=r.jobs.find(j=>j.kind==='urinal'&&j.i===u.i);
      urinal(u,j,r.flush?.[u.i]-t,progress(j));
    }
    for(const c of r.carts)cart(c);
    if(r.sign)caution(r.sign,t);
    for(const j of r.jobs){
      if(j.kind==='litter')cup(j);
      else if(j.fixture==='floor')floor(j,progress(j));
    }
    if(r.duck)duck(r.duck,t,r.round);
    if(r.drink)hotCoffee(r);
    for(const j of r.extras||[])if(j.kind==='drip')floor(j,progress(j));
    for(const q of r.people){
      const b=q.body||q;
      // Doors and corridor walls occlude guests normally. A passing body
      // fades as a unit in the main lens, never in the mirror or shadow pass.
      const coverage=guestVisibility(view,p,b);
      draw.character(coverage,()=>{
        shadow(b.x,b.z,.63,.36);
        group(b.x,0,b.z,0,q.yaw,0,1,()=>{
          actors.customer(q,t);
          if(q.slip){
            const age=t-q.slip.start;
            for(let i=0;i<9;i++){
              const u=age-.016*i,y=.05+u*(1.5+.37*(i%4))-4.905*u*u;
              if(u>=0&&y>.02)orb('#bdeaf2',q.slip.foot*.24+sin(i*4)*u,y,.28+u*(1.24+.62*cos(i*3)),.041,.064,.04,2);
            }
          }
        });
      });
    }
    const pose=stance(r);
    const contested=!!shared;
    if(r.rival){
      const rival=r.rival,q=rival.player,other=stance(rival);
      spaceBeavers(pose,other,p,q);
      const fade=guestVisibility(view,pose,other);
      draw.character(fade,()=>{
        shadow(other.x,other.z,.94,.492);
        group(other.x,.032,other.z,q.lean,other.yaw,-q.sway,.79,()=>
          actors.beaver(t,rival.gear,'work',hypot(q.vx,q.vz)>.28,grip=>implement(rival,grip,contested),other));
      });
    }
    shadow(pose.x,pose.z,.94,.492);
    nozzle=null;
    draw.character(null,()=>group(pose.x,.032,pose.z,p.lean,pose.yaw,-p.sway,.79,()=>
      actors.beaver(t,gear,'work',hypot(p.vx,p.vz)>.28,grip=>implement(r,grip,contested),pose)));
    if(r.shot){
      const {to,age}=r.shot,from=nozzle||r.shot.from;
      for(let i=0;i<54;i++){
        const u=(age-i*.0037)*5.5;
        if(u<0||u>1.34)continue;
        const f=min(1,u),radius=u*.213*(.37+.63*(i%7)/6),size=.025+.041*(i%4)/4;
        const x=from.x+(to.x-from.x)*f+radius*cos(i*2.4);
        const z=from.z+(to.z-from.z)*f+radius*sin(i*2.4);
        const impact=max(0,u-1)*.48;
        const y=max(.018,from.y+(to.y-from.y)*f+radius*sin(i*3.7)+.16*f*(1-f)
          +impact*(i%5)*.19-4.905*impact*impact);
        orb(i%3?'#8be6ff':'#e1ffff',x,y,z,size,size*(u>1?1.8:1),size,3);
      }
    }
    if(r.work?.j.kind==='urinal'){
      const at=contact(r.work.j);
      room.foam(t,at.x,at.y,at.z,.82);
    }
    draw.render(view,true,washes.length?r.wetTiles.concat(washes):r.wetTiles,t);
  };
}
