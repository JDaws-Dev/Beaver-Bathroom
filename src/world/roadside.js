// The physical pose is local to one traveler. Distances are model meters.
// A fixed step keeps springs and contact independent of the display refresh rate.
export function truckerPhysics(){
  const state={lift:0,vy:0,cap:0,capV:0,lean:0,leanV:0,belly:0,bellyV:0,
    keys:0,keysV:0,whisk:0,whiskV:0,roll:0,rollV:0,hit:10,landing:0};
  let remainder=0;
  const spring=(key,target,omega,damping,h)=>{
    const vel=key+'V';
    state[vel]+=h*((target-state[key])*omega*omega-2*damping*omega*state[vel]);
    state[key]+=h*state[vel];
  };
  function bump(power=1){
    const strength=Math.min(1.4,Math.max(0,power));
    if(state.lift<.01)state.vy=1.45*strength;
    state.leanV=-3.97*strength;
    state.keysV=4.7*strength;
    state.whiskV=4.2*strength;
    state.capV=1.97*strength;
    state.bellyV=.89*strength;
    state.hit=0;
  }
  function advance(dt,stride=0,pace=0){
    const h=1/120;
    remainder+=Math.max(0,Math.min(.1,dt));
    while(remainder>=h){
      remainder-=h;
      const phase=stride-remainder*pace*7;
      const wobble=pace*Math.sin(phase);
      state.hit+=h;
      state.landing*=Math.exp(-15*h);
      const gravity=9.81;
      state.vy-=gravity*h;
      state.lift+=state.vy*h;
      if(state.lift<0){
        if(state.vy<-.55){
          state.landing=Math.min(1,-state.vy*.58);
          state.bellyV+=state.vy*.62;
          state.whiskV+=state.vy*3;
          state.capV-=state.vy*.44;
          state.keysV+=state.vy;
        }
        state.vy=state.lift=0;
      }
      // A loose cap can separate from the skull but cannot pass through it.
      state.capV-=gravity*h;
      state.cap+=state.capV*h;
      if(state.cap<0){
        state.cap=0;
        state.capV=state.capV<-.4?-state.capV*.31:0;
      }
      spring('lean',.065*pace+.13*state.landing,10,.52,h);
      spring('roll',-.076*wobble+.11*Math.exp(-state.hit*4),14,.56,h);
      spring('belly',-.046*pace*Math.cos(phase*2)-.04*state.landing,17,.35,h);
      spring('whisk',.11*pace*Math.cos(phase*2)+state.lean*.37,21,.245,h);
      // Damped pendulum on a 16 cm loop. The hip drives it as the feet alternate.
      const drive=2.8*wobble+.58*state.leanV;
      state.keysV+=h*((drive*Math.cos(state.keys)-gravity*Math.sin(state.keys))/.16-2.45*state.keysV);
      state.keys+=state.keysV*h;
      if(Math.abs(state.keys)>1.23){state.keys=Math.sign(state.keys)*1.23;state.keysV*=-.16}
    }
    return state;
  }
  return {state,bump,advance};
}

export function roadsideTrucker(draw,t,rig,{stride=0,pace=0,talk=0,wash=false,detail=true}={}){
  const {sin,cos,abs,PI,min,max}=Math;
  const {add,label,group}=draw;
  const mat=(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(kind,c,x,y,z,w,h,d,9.5,rx,ry,rz);
  const ball=(...a)=>mat('orb',...a),box=(...a)=>mat('soft',...a),tube=(...a)=>mat('pipe',...a);
  const metal=(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(kind,c,x,y,z,w,h,d,2,rx,ry,rz);
  function link(color,a,b,w,round=true){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=Math.hypot(x,y,z)||.001;
    (round?ball:tube)(color,a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,w,d+(round?.64*w:.013),w,Math.acos(y/d),Math.atan2(x,z));
  }
  const skin='#f7a06b',rose='#ef734c',cream='#fff1c8',milk='#fff8e3',ink='#301927';
  const beard='#793622',brown='#52221c',hair='#6c2e20',light='#a94d2b';
  const teal='#167778',shade='#124850',sky='#489bb8',blue='#276991',navy='#17365a',pants='#2c4662';
  const ochre='#ecaa46',leather='#613624',boot='#864329';
  const sw=sin(stride)*pace, hit=rig.hit;
  const recoil=hit<1.12?min(1,hit*12,(1.12-hit)*3):0;
  const flinch=hit<.235?min(1,hit*25,(.235-hit)*13):0;
  const look=.024*sin(t*1.3)+.029*talk;
  const bob=.584+.042*abs(sw)-.067*rig.landing+.008*sin(t*3);
  group(0,rig.lift,0,0,0,0,1,()=>{
    for(const s of [-1,1]){
      const x=s*(.183+.024*recoil),raise=max(0,s*cos(stride))*pace;
      const heel=[x,.112+raise*.142,s*sw*.245+.053*recoil*s];
      const knee=[x+s*rig.landing*.029,(bob+.112)*.5+.062*raise,.052+.12*s*sw+.089*raise+.088*rig.landing];
      link(pants,[s*.17,bob+.018,-.01],knee,.303);
      link(pants,knee,heel,.257);
      group(...heel,.25*raise,-.118*s,0,1,()=>{
        tube(navy,0,.132,-.018,.269,.095,.289);
        tube('#456485',0,.152,-.018,.282,.067,.303);
        box('#45241f',0,-.065,.045,.316,.088,.51);
        box('#cc823d',0,-.033,.045,.322,.034,.512);
        box(boot,0,.018,.038,.307,.112,.487);
        ball(boot,0,.05,.135,.309,.178,.324);
        box(leather,0,.117,-.036,.277,.14,.249);
        if(detail){
          for(let i=0;i<3;i++)box('#ecc588',0,.171-i*.019,.061+i*.034,.164,.021,.026,0,.36,0,.04*s);
          box('#643322',0,.055,.269,.224,.023,.017);
          for(let i=0;i<4;i++)box('#2d2425',0,-.098,-.13+.116*i,.321,.019,.052);
        }
      });
    }
    group(.024*sw,bob,0,rig.lean+(wash?.21:0),.098*sw,rig.roll,1,()=>{
      ball(pants,0,-.028,.012,.861,.269,.743);
      tube(leather,0,.043,.018,.924,.133,.814);
      box('#e3a34d',0,.046,.434,.214,.106,.049);
      box('#6b3923',0,.046,.459,.16,.059,.018);
      box('#e7b550',.037,.046,.476,.1,.015,.017);
      for(const s of [-1,1])box('#385875',s*.273,.042,.356,.064,.148,.038,0,.617*s);
      // Belt clip pivots at the hip. The keys have different lengths and phases.
      group(-.379,.06,.278,rig.keys,-.481,rig.roll,1,()=>{
        box('#bb7941',0,-.01,0,.063,.134,.043);
        metal('ring','#e0b875',0,-.086,.016,.114,.026,.116,PI/2);
        for(const s of [-1,1])group(.017*s,-.13,.02,-.05*s,0,s*(.229+.152*rig.keys),1,()=>{
          const key=s<0?'#c2ced2':'#eeba60';
          metal('ring',key,0,-.018,0,.069,.021,.067,PI/2);
          box(key,0,-.094,0,.026,.131+s*.019,.021);
          box(key,.017,-.146-s*.01,0,.051,.029,.018);
        });
      });
      group(0,.478+rig.belly*.61,.008+rig.belly*.255,0,0,0,[1-rig.belly*.37,1+rig.belly*.59,1-rig.belly*.51],()=>{
        mat('workshirt',blue,0,0,0,.997,.828,.931);
        for(const s of [-1,1]){
          box('#17476a',s*.139,.263,.353,.242,.152,.062,.435,s*.316,-s*.53);
          box(cream,s*.132,.283,.363,.218,.143,.052,.442,s*.326,-s*.47);
        }
        const seam=[[.24,.368],[.14,.434],[.01,.5],[-.09,.529],[-.184,.536],[-.281,.477],[-.375,.452]];
        for(let i=1;i<seam.length;i++){
          const [y,z]=seam[i],[a,b]=seam[i-1];
          link('#1a5373',[0,a,b],[0,y,z],.029,false);
          if(i%2)ball(cream,0,y,z+.012,.041,.041,.027);
        }
        group(.239,.051,.422,-.279,.583,-.035,1,()=>{
          box('#154467',0,0,0,.23,.202,.038);
          box('#236088',0,.001,.024,.214,.181,.024);
          box(sky,0,.074,.043,.231,.048,.026);
          box(ochre,-.066,.126,.025,.031,.119,.023,0,0,.1);
          box('#df6952',-.072,.191,.023,.032,.032,.024);
          box(cream,-.071,.172,.024,.034,.014,.026);
          ball(ochre,0,.038,.059,.031,.032,.014);
        });
        group(-.218,.103,.415,-.335,-.524,.091,1,()=>{
          box('#16374b',0,0,0,.229,.115,.034);
          box(cream,0,0,.016,.212,.093,.022);
          label('HANK',shade,0,0,.029,.171,.067);
        });
        if(detail)group(0,.163,-.413,.287,PI,0,1,()=>{
          box('#1d5774',0,0,0,.569,.042,.045);
          box(sky,0,.02,.004,.532,.012,.049);
        });
      });
      for(const s of [-1,1]){
        const gest=s===1?talk:0;
        const armRaise=recoil*(s===1?.92:1);
        const shoulder=[s*.396,.686,0];
        const elbow=[s*(.543+.153*armRaise),.426+.165*armRaise+.111*gest,.021-.143*s*sw+.133*armRaise];
        const hand=[s*(.571+.077*armRaise),.186+.049*abs(sw)+.724*armRaise+.454*gest,.129-.263*s*sw+.278*armRaise+.323*gest];
        if(wash&&!recoil){
          elbow[1]=.694;elbow[2]=.45;
          hand[0]=s*.128+.047*sin(10*t);hand[1]=1.14+.053*cos(11*t+s);hand[2]=.94+.067*sin(8*t+s);
        }
        link(blue,shoulder,elbow,.283);
        link(skin,elbow,hand,.177);
        const d=elbow.map((v,i)=>v+(shoulder[i]-v)*.23);
        link('#17486d',elbow,d,.251,false);
        link(sky,elbow,elbow.map((v,i)=>v+(d[i]-v)*.55),.255,false);
        if(s<0){
          const wrist=hand.map((v,i)=>v*.809+elbow[i]*.191);
          link('#34283a',wrist,wrist.map((v,i)=>v*.8+elbow[i]*.2),.181,false);
          metal('pipe','#d0a758',wrist[0]-.089,wrist[1],wrist[2],.123,.048,.123,0,0,PI/2);
          tube(ink,wrist[0]-.114,wrist[1],wrist[2],.091,.022,.091,0,0,PI/2);
        }
        group(...hand,-.13+2.42*armRaise+1.275*gest,-s*(.31+armRaise*.791),s*.141,1,()=>{
          ball(skin,0,.018,0,.209,.201,.222);
          for(let i=-1;i<=1;i++)ball(skin,.014*s,-.064-.016*cos(i),i*.069,.18,.137+.094*armRaise,.087,0,0,.18*s);
          ball(skin,-s*.073,.025,.094,.106,.157,.113,-.45,0,.21*s);
        });
      }
      // The muzzle, brows, hat and jaw move independently of the head turn.
      const nod=.062*talk*sin(t*7.8)-.143*recoil+.051*sw;
      group(0,1.168,-.014,nod+(wash?.195:0)-.43*rig.lean,.083*sin(t*1.9)-.053*sw,.027*cos(t*1.57)-rig.roll*.58,1,()=>{
        ball(skin,0,0,0,.879,.907,.842);
        ball(hair,0,.04,-.121,.885,.819,.734);
        const mouth=.108+talk*.103+.071*recoil;
        ball(beard,0,-.24-.03*talk,.038,.902,.57,.819);
        for(let k=-2;k<=2;k++){
          ball(k%2?beard:hair,.126*k,-.422+.025*k*k-.023*talk,.13-.037*k*k,.239,.209,.487);
        }
        for(const s of [-1,1]){
          ball(skin,s*.441,-.021,-.015,.182,.237,.178);
          ball(rose,s*.462,-.021,.041,.108,.145,.082);
          ball(skin,s*.448,-.062,.079,.067,.071,.042);
          ball(hair,s*.368,.045,.093,.143,.328,.321,0,.12*s,-s*.205);
          for(let i=0;i<3;i++)ball(beard,s*(.351-.027*i),-.173-.066*i,.153,.153,.198,.269,0,.25*s,.51*s);
          ball(skin,s*.228,-.086,.293,.362,.26,.253);
          ball('#f78658',s*.269,-.092,.392,.127,.079,.029,0,.56*s);
          if(detail)for(let k=0;k<3;k++)ball('#b95a3b',s*(.24+.033*k),-.082-.018*(k%2),.411-k*.014,.016,.017,.014);
          const blink=min(1,abs(sin(t*1.24+.87))*14)*(1-flinch*.97);
          const eye=.116*s;
          ball('#773627',eye,.072,.387,.239,.039+.281*blink,.166,0,0,-s*.064);
          if(blink>.13){
            ball(milk,eye,.066,.395,.224,.022+.279*blink,.166,0,0,-s*.064);
            ball('#763b26',eye+look,.057,.471,.111,.177*blink,.048);
            ball(ink,eye+look,.057,.488,.081,.141*blink,.04);
            ball('#ffffff',eye+look-.017,.057+.033*blink,.507,.032,.041*blink,.013);
          }
          const arch=s===-1?.026+.015*cos(4*t):-.011;
          ball(brown,s*.143,.226+arch+.036*recoil,.365,.246,.073,.096,0,s*.239,-.113+s*.13*recoil);
        }
        ball(ink,0,-.314,.429,.312,mouth+.034,.096);
        ball(milk,0,-.307+mouth*.25,.471,.249,.057,.041);
        ball('#f58270',0,-.306-mouth*.311,.462,.147,.049,.044);
        for(const s of [-1,1]){
          group(s*.004,-.173+.019*talk,.506,0,0,s*(rig.whisk+.045),[s,1,1],()=>{
            mat('whisker',brown,0,0,0,.407,.171,.278);
            if(detail)ball('#944229',.119,.061,.086,.16,.025,.033,0,.31,-.137);
          });
        }
        ball(rose,0,-.069,.531,.319,.239,.297);
        ball('#ffc08b',-.049,-.023,.659,.084,.031,.024,0,-.22,.166);
        for(const s of [-1,1])ball('#b04c32',.074*s,-.13,.625,.043,.022,.042);
        group(0,.323+rig.cap,-.021,-.081-.27*rig.cap,0,.088+.4*rig.cap,1,()=>{
          mat('crown',teal,0,.176,0,1.028,.43,.982);
          tube(shade,0,-.008,0,1.031,.081,.994);
          tube('#2b9287',0,.019,0,1.036,.019,.996);
          mat('brim',shade,0,-.052,.448,.995,.092,.719,.061);
          mat('brim',ochre,0,-.036,.448,1.002,.081,.725,.061);
          mat('brim',teal,0,-.018,.444,1.004,.088,.732,.061);
          ball('#e75e31',0,.397,-.052,.115,.071,.106);
          group(0,.157,.463,-.269,0,0,1,()=>{
            box(shade,0,0,0,.404,.238,.041);
            box(ochre,0,0,.022,.383,.219,.029);
            box(cream,0,0,.038,.347,.187,.019);
            label('82',shade,0,-.003,.053,.21,.151);
            for(const s of [-1,1])label('★','#ca562c',s*.136,.005,.053,.041,.059);
          });
          for(const s of [-1,1]){
            ball(shade,s*.452,.202,.095,.037,.046,.069,0,s*1.28);
            if(detail){
              const curve=[[.266,.033,.427],[.251,.152,.397],[.215,.242,.343],[.153,.319,.242],[.089,.367,.109],[0,.392,-.047]];
              for(let i=1;i<curve.length;i++){
                const mirror=([x,y,z])=>[s*x,y,z];
                link('#57aa97',mirror(curve[i-1]),mirror(curve[i]),.012,false);
              }
            }
          }
          group(0,.075,-.487,.19,PI,0,1,()=>{
            ball(shade,0,0,0,.36,.171,.062);
            box(ochre,0,-.039,.035,.364,.066,.029);
            for(let i=-2;i<=2;i++)ball(brown,i*.053,-.039,.05,.021,.023,.012);
          });
        });
      });
    });
  });
}

// Track the simulation clock so pausing and the tool wheel also affect the rig.
export function roadsideCustomer(draw){
  const rigs=new WeakMap();
  return (p,t)=>{
    let rig=rigs.get(p);
    if(!rig){rig=truckerPhysics();rig.time=t;rigs.set(p,rig)}
    if(p.splashedUntil>t&&rig.lastSpray!==p.splashedUntil){
      rig.lastSpray=p.splashedUntil;rig.bump();
    }
    const wash=p.phase==='washing',moving=!wash&&p.phase!=='chat'&&!(p.splashedUntil>t);
    const pose=rig.advance(t-rig.time,p.walk,Number(moving));
    rig.time=t;
    const talk=p.speaking&&pose.hit>1.1?.34+.66*Math.abs(Math.sin(13*t)):0;
    draw.group(0,0,0,0,0,0,.744,()=>roadsideTrucker(draw,t,pose,{stride:p.walk,pace:Number(moving),talk,wash,detail:false}));
  };
}
