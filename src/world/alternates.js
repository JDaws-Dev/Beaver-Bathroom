import {costume,tailor} from './wardrobe.js';
import { woodlandDetail } from './woodland.js';
// Three pairs for the same shoulder camera. Each rig also accepts live shift poses.
export function castPair(draw,style){
  const kit=style===3?tailor(draw):null;
  const hybrid=style===3?woodlandDetail(draw):null;
  const {group,label}=draw,add=hybrid?.surface||draw.add;
  const {PI,sin,cos,max,min,hypot,abs}=Math;
  const clay=style===1,woods=style===2||!!hybrid;
  const sides=[-1,1],ivory='#fff2d6',ink='#251e26',denim='#26465c',brass='#ecab4b';
  const orb=(...v)=>add('orb',...v),box=(...v)=>add('soft',...v),tube=(...v)=>add('pipe',...v);
  function link(c,a,b,w,pipe=false,stripe){
    const [x,y,z]=b.map((v,i)=>v-a[i]),d=hypot(x,y,z);
    group(a[0],a[1],a[2],Math.acos(y/d),Math.atan2(x,z),0,1,()=>{
      if(stripe){
        tube(c,0,d/2,0,w,d+.04,w,-6);
        for(const band of [.31,.43])tube(stripe,0,d*band,0,w+.008,.018,w+.008,-6);
      }else if(hybrid&&pipe)add('trouser',c,0,d/2,0,w*1.11,d+.098,w*1.08,-3,PI);
      else (pipe?tube:orb)(c,0,d/2,0,w,d+(pipe?.024:w*.76),w);
    });
  }
  function eye(x,y,z,size,blink){
    orb('#251b20',x,y,z,size,size*blink*1.22,size*.72,2);
    if(blink>.44)orb(ivory,x-size*.13,y+size*.21,z+size*.332,size*.23,size*.23,size*.13,3);
  }
  function boots(x,y,z,s,raise,shade,sole,scale=1,sport=false){
    group(x,y,z,raise*.31,-.11*s,0,scale,()=>{
      box(sole,0,-.062,.042,.217,.047,.361);
      if(sport){
        for(const k of sides)box(ivory,k*.103,.004,.044,.013,.033,.129,-6,-.24);
      }else if(hybrid){
        box('#b07746',0,-.042,.042,.218,.014,.359,-4);
        for(const k of sides)for(const i of [-1,0,1])box('#ba864f',k*.104,-.019,.067+i*.05,.011,.008,.023,-4);
      }
      box(shade,0,-.013,.044,.21,.09,.342);
      orb(shade,0,.008,.109,.204,.123,.23);
      box(shade,0,.055,-.034,.199,.134,.18);
      for(let i=0;i<3;i++)box(sole,0,.103-.012*i,.033+i*.029,.127,.015,.018,0,.37,0,.035*s);
    });
  }
  const complexions=[
    ['#bd7147','#392828','#315973'],['#935433','#271e23','#42624f'],
    ['#dc9664','#7d4530','#983c30'],['#eda87b','#c4b7a0','#6c616d'],
    ['#803f27','#24191c','#1e6267'],['#d18152','#593627','#80512f']
  ];
  const coats=['#ce5221','#8b8a88','#a65f37','#efe0c9','#693b32','#dd8131'];
  const vacation=['#098687','#b04c32','#356680','#617330','#7d4361','#9a682b'];
  const jerseys=['#bb3535','#25637b','#bf752a','#725075','#286657','#32416b'];
  function guestHead(t,blink,talk,hit,n){
    const skin=clay&&!n?'#cc784b':complexions[n][0],hair=clay?'#dedad0':complexions[n][1];
    const open=.014+talk*.051+hit*.048;
    if(woods){
      const rust=coats[n],pale=n%2?'#fff2dc':'#ffdda0';
      add('face',rust,0,0,0,.51,.435,.45);
      for(const s of sides){
        group(s*.167,.179,-.033,.14,0,-s*(.27+.18*hit+.048*sin(t*3+s)),1,()=>{
          add('cone',ink,0,.066,0,.189,.274,.14);
          add('cone',rust,0,.044,.013,.199,.25,.142);
          add('cone','#ffb078',0,.046,.058,.113,.181,.078);
        });
        for(let i=0;i<2;i++)add('cone',i?pale:rust,s*(.203-.017*i),-.032-.05*i,.048,.187,.22,.166,0,0,0,-s*(1.34+i*.39));
        orb(pale,s*.108,-.084,.141,.264,.163,.151,0,0,.25*s,s*.31);
        orb(ivory,s*.099,.018,.185,.102,.113*blink,.067);
        eye(s*.092,.019,.218,.062,blink);
        orb('#432322',s*.112,.097,.174,.134,.03,.055,0,0,s*.46,s*.16);
      }
      orb(ink,0,-.14,.232,.137,.033+open,.084);
      orb(pale,0,-.162-open*.37,.219,.133,.053,.116);
      orb(pale,0,-.084,.245,.194,.113,.238);
      orb(ink,0,-.052,.345,.109,.072,.068,2);
      for(let i=0;i<3;i++)orb(rust,-.06+i*.038,.194+.023*sin(i*2),.074,.071,.166,.091,0,.35,0,-.67);
    }else if(clay){
      // Soft silhouette, sparse grey fringe and wire frames.
      orb(skin,0,.005,-.012,.54,.524,.494);
      orb(skin,0,-.089,.023,.568,.352,.467);
      orb(hair,0,.009,-.102,.57,.427,.361);
      for(const s of sides){
        orb(skin,s*.264,-.021,.003,.126,.149,.107);
        orb('#a94f38',s*.282,-.02,.046,.059,.085,.027);
        for(let i=0;i<4;i++)orb(hair,s*(.259-.006*i),.052+.036*i,-.012-.019*i,.082,.107,.148,0,.33,0,-.27*s);
        orb(hair,s*.118,.106,.205,.125,.036,.047,0,0,.4*s,.23*s);
        eye(s*.104,.027,.224,.038,blink);
        if(n%2===0)add('ring','#362929',s*.113,.013,.256,.206,.021,.183,2,PI/2,0,-.14*s);
        if(n%2===0)link(ink,[s*.208,.024,.232],[s*.266,.04,.034],.013,true);
        orb('#e68155',s*.167,-.066,.209,.099,.042,.022,0,0,s*.65);
      }
      if(n%2===0)box(ink,0,.024,.259,.057,.013,.021);
      orb(n?skin:'#de8354',0,-.037,.266,.112,.09,.099);
      orb(ink,.009,-.113,.251,.101,open,.019);
      for(const s of sides)orb(ink,s*.044+.008,-.105,.246,.038,.012,.013,0,0,.12*s,.56*s);
      for(let i=0;i<3;i++)orb(hair,-.038+i*.035,.26,.008,.019,.086,.037,0,.46,0,-.81);
    }else{
      // Tapered jaw, swept quiff and wraparound driving glasses.
      add('chin',skin,0,0,0,.345,.421,.345);
      orb(hair,0,.051,-.082,.349,.342,.232);
      for(const s of sides){
        orb(skin,s*.173,-.025,-.009,.064,.104,.059);
        box(hair,s*.156,.02,-.002,.035,.145,.136,0,-.16,s*.17,.065*s);
        orb(hair,s*.077,.061,.148,.132,.027,.041,0,.05,.37*s,.19*s);
        if(n%2)eye(s*.078,.003,.156,.037,blink);
        else group(s*.081,.002,.168,0,.37*s,-.06*s,1,()=>{
          box('#34282a',0,0,0,.165,.093,.042);
          box('#20303a',0,0,.018,.145,.076,.02,2);
          box('#4c6772',0,.017,.03,.119,.008,.004,2);
        });
        if(n%2===0)link(hair,[s*.155,.019,.135],[s*.18,.023,-.025],.018,true);
      }
      if(n%2===0)box(hair,0,.017,.2,.051,.013,.014);
      orb(skin,0,-.044,.177,.063,.103,.077,0,-.44);
      orb('#642f27',.006,-.117,.165,.102,open,.024,0,0,0,.057);
      if(talk>.42)orb(ivory,.006,-.107,.176,.074,.018,.008);
      orb(hair,0,.159,-.018,.38,.197,.354);
      for(let i=0;i<5;i++){
        orb(i===3?'#553426':hair,-.092+i*.048,.197+.012*sin(i),.074-.009*i,.147,.173,.212,0,.39,0,-.76);
      }
    }
  }
  function customer(p,t){
    if(hybrid&&p.regular){
      const {width,height}=p.regular;
      group(0,0,0,0,0,0,[width,height,width],()=>guestBody(p,t,0,p.regular));
      return;
    }
    const n=p.style??0;
    const width=[1,1.09,.943,1.13,.957,1.04][n];
    const look=hybrid?.looks[p.variant??0][n];
    const height=[1,.966,1.054,.941,1.026,.994][n]*(look?.height??1);
    group(0,0,0,0,0,0,[width,height,width],()=>guestBody(p,t,n,look));
  }
  // Broad poses tell the story from across the aisle. Ease the paws into
  // position and back to the traveler's natural stance before the next line.
  function gesture(p,s,elbow,wrist){
    const beat=p.beat,edge=min(1,beat*4,(1-beat)*4);
    const mix=edge*edge*(3-2*edge);
    function pose(ex,ey,ez,x,y,z){
      const e=[s*ex,ey,ez],w=[s*x,y,z];
      for(let i=0;i<3;i++){
        elbow[i]+=(e[i]-elbow[i])*mix;
        wrist[i]+=(w[i]-wrist[i])*mix;
      }
    }
    if(p.story==='hat'&&p.line===2){
      // “I'm wearing it.” Lift one paw past the cheek to the edge of the bill.
      if(s<0)pose(.453,.676,.192,.19+.105*(1-mix),.954,.307+.15*(1-mix));
    }else if(p.story==='shop'&&p.line===0){
      // Show how much space a porch swing would take in the rental car.
      pose(.494,.344,.073,.721,.397,.244);
    }else if(p.story==='map'&&p.line===1){
      const turn=.063*s*sin(beat*PI*3);
      pose(.343,.279,.204,.187,.416+turn,.466);
    }else if(p.line===2||p.line===1&&p.story!=='trip'){
      pose(.396,.322,.087,.514,.412+.045*cos(beat*PI*4),.354);
    }else if(s===(p.speaker?1:-1)){
      pose(.422,.271,.169,.379,.414+.091*cos(beat*PI*4),.466);
    }
  }
  function guestBody(p,t,n,look){
    const still=['inside','urinal','washing','chat','drying','shuffle','blowing'].includes(p.phase);
    // The leading boot shoots out, then the other knee catches the weight.
    const age=p.slip?t-p.slip.start:0,side=p.slip?.foot||1;
    const ease=u=>{u=max(0,min(1,u));return u*u*(3-2*u)};
    const skid=ease(age/.22)*(1-ease((age-.37)/.47));
    const brace=ease(age/.16)*(1-ease((age-.64)/.66));
    const catchUp=sin(PI*ease((age-.49)/.81));
    const walk=Number((!still||!!p.shuffling)&&!(p.splashedUntil>t))*(1-brace)*(p.careful?.54:1);
    const wash=p.phase==='washing'&&!p.protest&&!p.nod;
    const drying=p.phase==='blowing'&&!(p.splashedUntil>t)?ease((2.32-p.wait)/.22)*ease(p.wait/.22):0;
    const hit=max(0,min(1,((p.splashedUntil||0)-t)*3,(t+1.12-(p.splashedUntil||0))*12));
    const kind=look?.kind;
    const stride=p.walk,step=sin(stride)*walk,chat=p.speaking&&!hit?1:0;
    const beat=look?(p.id??n)*2.39:0;
    const limb=look?.limb??1,stance=look?.stance??.56;
    const hips=(look?.leg??(clay?.56:woods?.68:.798))+.041*abs(step)+.008*cos(t*3+beat)-.185*skid-.093*catchUp;
    const width=look?.chest??(hybrid?[.267,.282,.302,.221,.28,.256][n]*look.build:clay?.329:woods?.247:.224);
    const skin=kind?look.coat:clay&&!n?'#cc784b':woods?'#38242a':complexions[n][0],pants=hybrid?look.pants:clay?'#c4ab78':woods?'#3f5052':'#323a4d';
    const top=hybrid?look.top:clay?vacation[n]:woods?jerseys[n]:complexions[n][2];
    if(kind){
      // The tail follows the hips so it clears the floor on a skid.
      group(0,hips,-.184,.93+.09*step,-.29+.19*sin(t*2.7),0,1,()=>{
        if(kind==='gator'){
          add('cone',look.coat,0,-.277,0,.257,.68,.256,-1,PI);
          for(let i=0;i<4;i++)add('cone','#386538',0,-i*.113,-.114+.015*i,.105,.119,.113,-1,-1.89);
        }else if(kind==='skunk'){
          group(0,-.13,-.187,-1.52+.1*step,0,.178*sin(t*2.3),1,()=>{
            orb(look.coat,0,.25,0,.371,.819,.33,-1);
            orb(ivory,0,.313,-.096,.189,.711,.169,-1);
          });
        }else if(kind==='mouse'){
          for(let k=0;k<7;k++)orb('#da897d',.053*k,-.084*k+.008*k*k,-.026*k,.082,.112,.072,-1,0,0,.7);
        }else if(kind==='frog'||kind==='walrus'){
          if(kind==='walrus')for(const s of sides)orb(look.coat,s*.078,-.093,.022,.122,.234,.077,-1,0,0,s*.48);
        }else if(kind==='duck'||kind==='owl'||kind==='rooster'||kind==='pelican'){
          for(const s of [-1,0,1])add('ear',s?look.coat:ivory,.068*s,-.052,-.117,.125,.345,.121,-1,1.7,0,s*.3);
        }else{
          tube(look.coat,0,-.126,0,.051,.261,.052,-1);
          orb(kind==='boar'?look.coat:ink,0,-.23,0,.093,.168,.087,-1);
        }
      });
    }else if(hybrid)hybrid.tail(n,hips,t,step,look.coat);
    else if(woods)group(0,hips,-.213,.98+.11*step,.39*sin(t*2.9)-.59,0,1,()=>{
      orb(coats[n],0,-.337,0,.269,.71,.277);
      add('cone','#ffe6b9',0,-.686,0,.231,.296,.244,0,PI);
    });
    for(const s of sides){
      const rise=max(0,cos(stride)*s)*walk;
      const foot=[s*width*stance,.089+rise*.117,.212*s*step+s*(1-walk)*(look?.lean??0)];
      if(p.shuffling){foot[0]+=step*.116;foot[2]*=.24}
      const knee=[s*width*(.31+stance*.5),hips*.53+.057*rise,.044+.133*rise+.103*s*step];
      if(brace){
        const leading=s===side;
        foot[0]+=s*.105*brace;
        foot[1]+=leading?.254*skid:.078*catchUp;
        foot[2]+=leading?.555*skid:-.15*skid+.18*catchUp;
        knee[0]+=s*.072*brace;
        knee[1]+=leading?.197*skid:0;
        knee[2]+=(leading?.31:.104)*skid+.11*catchUp;
      }
      link(look?.socks?ivory:clay?skin:pants,knee,foot,look?.socks?.143:hybrid?.175*limb:clay?.13:.144,true,look?.socks&&top);
      link(pants,[s*width*.51,hips,0],knee,clay?.25:.205*limb,true);
      orb(pants,...knee,clay?.252:.204*limb,.154,clay?.252:.2*limb);
      boots(...foot,s,rise-(s===side?1.65*skid:0),hybrid?look.shoes:clay?'#6a3925':woods?'#b44326':'#52372b',clay?'#38211f':ivory,1,look?.socks);
    }
    const idle=p.phase==='chat'&&!chat&&!hit&&!brace;
    const habit=idle?max(0,cos(t*1.47+beat))**5:0;
    const roll=kind==='duck'?.129:kind==='bison'?.055:kind==='steer'?.077:.032;
    const lean=look&&!wash&&!hit?look.lean:0;
    group(0,hips,0,.061*walk+.15*Number(wash)+.09*drying-.25*hit+lean-.71*skid+.31*catchUp,
      .125*step+.24*side*skid,roll*step+lean*.29+side*(.195*skid-.13*catchUp),1,()=>{
      const torso=clay?.534:.613,shoulder=torso*.81;
      orb(pants,0,0,0,width*2.044,.238,width*1.6);
      tube(skin,0,torso,.007,.167,.207,.169);
      add(clay?'workshirt':'shirt',top,0,torso*.48,0,width*2.23,torso,width*1.72);
      if(!hybrid&&(n===2||n===5)){
        box('#353939',0,.308,-.235,.397,.488,.194);
        box('#995728',0,.237,-.34,.328,.21,.063);
        box(brass,0,.352,-.372,.299,.014,.011);
      }
      if(clay){
        for(let i=0;i<19;i++){
          const u=i*2.4,h=.116+i%5*.063;
          group(.343*sin(u),h,.043+.268*cos(u),0,u,0,1,()=>{
            for(let k=0;k<3;k++)orb(i%3?'#f3c170':'#f5e6bf',.017*sin(k*2),.017*cos(k*2),0,.03,.052,.017,0,0,0,-2*k);
          });
        }
      }else if(hybrid){
        if(look.job!=='uniform')hybrid.outfit(look,width,step);
        if(kind)hybrid.regular.details(look,width,t,step);
      }else if(woods){
        tube(ivory,0,.144,.019,.515,.039,.423);
        box('#f4ba4b',0,.327,.204,.206,.182,.022);
        label(n?String(10+n*2):'82',ink,0,.327,.22,.142,.115);
      }else{
        box('#d99533',0,.305,.19,.185,.511,.042);
        orb('#d99533',0,.497,.137,.236,.154,.124);
        for(const h of [.281,.303])box('#edb550',0,h,.215,.176,.013,.006);
        tube('#9f5529',0,.014,.006,.449,.059,.391);
        box(brass,0,.014,.209,.109,.057,.019,2);
        for(const s of sides){
          box(top,s*.145,.32,.16,.118,.472,.078,0,0,s*.42);
          box('#497492',s*.114,.516,.147,.11,.147,.054,0,-.24,s*.23,-s*.55);
          box('#284257',s*.147,.374,.199,.099,.096,.015,0,0,s*.42);
          box('#5a7c8c',s*.147,.411,.205,.105,.023,.015,0,0,s*.42);
        }
      }
      for(const s of sides){
        if(!woods)box(clay?'#086462':'#5c8295',s*.113,torso-.075,.143,.128,.105,.059,0,-.17,s*.42,-s*.62);
        const start=[s*width*.96,shoulder,0],elbow=[s*(width+.074),.206+.21*hit,.014-.121*s*step];
        const wrist=[s*(width+.084),-.063+.78*hit,.074-.218*s*step+.243*hit];
        if(kind&&habit){
          // Earl tips his cap, Cal checks his watch, Gus steadies his camera,
          // Coach signals across the aisle and Roy hooks his thumbs at his belt.
          const target=kind==='bison'&&s===1?[.437,.626,.173,.18,.987,.312]:
            kind==='gator'&&s===-1?[.398,.264,.165,.076,.368,.437]:
            kind==='duck'?[.363,.165,.101,.134,.246,.313]:
            kind==='boar'&&s===1?[.476,.382,.128,.57,.63,.243]:
            kind==='mouse'?[.391,.252,.158,.105,.493,.281]:
            kind==='walrus'&&s===1?[.492,.376,.235,.145,.644,.367]:
            kind==='skunk'&&s===-1?[.439,.431,.082,.329,.849,.114]:
            kind==='frog'&&s===1?[.424,.532,.227,.245,1.005,.29]:
            kind==='steer'?[.42,.202,0,.165,.045,.243]:null;
          if(target)for(let k=0;k<3;k++){
            elbow[k]+=((k?1:s)*target[k]-elbow[k])*habit;
            wrist[k]+=((k?1:s)*target[k+3]-wrist[k])*habit;
          }
        }
        if(wash&&!hit){elbow[2]=.343;elbow[1]=.287;wrist[0]=s*.061+.049*cos(t*10);wrist[1]=1.175-hips;wrist[2]=.682+.043*sin(t*10+s)}
        if(drying){
          const rub=sin(t*13)*s;
          const e=[s*.31,.298,.333],w=[s*.082+.038*sin(t*7),1.31-hips+.062*rub,.638+.056*rub];
          for(let i=0;i<3;i++){
            elbow[i]+=(e[i]-elbow[i])*drying;
            wrist[i]+=(w[i]-wrist[i])*drying;
          }
        }
        if(p.wet&&!hit){
          const shake=sin(t*(12+p.wet*4)+s)*p.wet;
          elbow[0]+=s*.114;elbow[2]=.19;
          wrist[0]=s*(width+.16+shake*.045);wrist[1]=.29+.108*shake;wrist[2]=.451;
          for(let k=0;k<3;k++){
            const u=(t*2+k/3)%1;
            orb('#93deef',wrist[0]+s*u*.127,wrist[1]-.065-u*u*.52,wrist[2]+u*.083,.035,.067,.035,2);
          }
        }
        if(p.phase==='drying'&&!hit){
          elbow[2]=.279;elbow[1]=.45;wrist[0]=s*.072;wrist[1]=.756+.079*sin(t*13+s);wrist[2]=.543;
          if(s>0)box(ivory,0,wrist[1],.53,.21,.263,.073,-6,0,0,.39*sin(t*7));
        }
        if(p.protest&&!hit){
          elbow[0]=s*(width+.168);wrist[0]=s*(width+.29);
          wrist[1]=.56+.085*sin(9*t);wrist[2]=.26;
        }
        if(p.carryCoffee&&s<0){
          elbow[2]=.13;wrist[1]=.388;wrist[2]=.388;
          tube('#a42e20',wrist[0],.46,.5,.253,.369,.253);
          tube('#e7a955',wrist[0],.439,.5,.261,.139,.261);
          tube(ivory,wrist[0],.648,.5,.285,.04,.285);
          tube('#5a2b17',wrist[0],.669,.5,.243,.01,.243);
        }
        if(chat&&look&&p.beat!=null)gesture(p,s,elbow,wrist);
        else if(chat&&s<0){wrist[1]+=.46+.124*cos(6*t);wrist[2]+=.399;elbow[2]+=.099}
        if(brace&&!(p.carryCoffee&&s<0)){
          const swing=sin(age*8+s*side*1.24);
          const e=[s*(width+.236),.51+.169*swing,.105+.113*skid];
          const w=[s*(width+.416),.59+.331*swing,.205+.221*skid];
          for(let i=0;i<3;i++){
            elbow[i]+=(e[i]-elbow[i])*brace;
            wrist[i]+=(w[i]-wrist[i])*brace;
          }
        }
        link(top,start,elbow,clay?.216:.176*limb);
        link(skin,elbow,wrist,clay?.16:.126*limb);
        if(kind==='gator'&&s<0){
          const [x,y,z]=wrist.map((v,i)=>v*.76+elbow[i]*.24);
          orb('#303944',x,y,z,.152,.148,.148);
          box('#edcf84',x,y+.056,z+.033,.081,.038,.089,2);
        }
        orb(top,...elbow,.18*limb,.098,.179*limb);
        orb(skin,...wrist,.127,.166,.132);
        orb(skin,wrist[0]-.051*s,wrist[1]+.025,wrist[2]+.033,.055,.098,.061);
        if(s>0&&!woods)tube('#432b21',...wrist,.138,.041,.137);
      }
      const nod=p.nod&&t>=p.nod&&t-p.nod<1.2?.27*abs(sin((t-p.nod)*5.236)):0;
      const peek=kind==='pelican'?-.56*habit:kind==='owl'?.89*habit:kind==='gator'?.33*habit:0;
      const dip=kind==='rooster'?.192*abs(sin(6*t))*habit:kind==='bison'||kind==='duck'?.12*habit:kind==='gator'?.28*habit:0;
      group(0,torso+(clay?.218:woods?.203:.201),.004,nod+dip+.21*Number(wash)-.13*hit+.046*chat*sin(7*t)+.34*skid,peek+.074*sin(t*1.53+beat)-.104*step,.05*chat,1,()=>{
        const blink=min(1,abs(sin(t*1.1+1+beat))*16+brace),talk=chat*abs(sin(t*12));
        if(kind)hybrid.regular.face(t,blink,talk,max(hit,skid),look);
        else (hybrid?.guestHead||guestHead)(t,blink,talk,max(hit,skid),n,look,p.story==='hat');
      });
    });
  }
  function beaver(t,e,mood,walking=false,implement,pose){
    const step=pose?.step??t*6,pace=pose?.pace??Number(walking),swing=sin(step)*pace;
    const load=pose?.bend||0;
    const overalls=clay||!!hybrid;
    const look=hybrid?costume(e):null;
    const rust=hybrid?look.fur:clay?'#99522e':woods?'#a44121':'#794428',brown=clay?'#602f20':woods?'#562723':'#402321';
    const muzzle=clay?'#ffcb86':woods?'#ffdda1':'#d89152';
    const cloth=hybrid?look.color:clay?'#eb9a26':woods?'#166c57':'#a33127',pants=hybrid?'#795337':clay?'#285874':woods?'#3b3738':'#2d414c';
    const hips=(clay?.393:woods?.517:.597)+.048*abs(swing)-.06*load+.185*(pose?.brace||0);
    const shirt=clay?.642:woods?.643:.637;
    const glove=hybrid?'#70452c':clay?rust:woods?'#66312a':'#c48738';
    group(0,hips*.68,-.15,0,.6+(pose?.tail||0)+.27*abs(pace)*sin(step-.58),0,1,()=>{
      add('tail',brown,0,-.051,-.625,clay?.656:.559,1.334,.211,6,PI/2-.16+.044*cos(step));
    });
    for(const s of sides){
      const lift=max(0,s*cos(step))*pace;
      const foot=[s*.212+.18*s*swing*(pose?.strafe||0),.113+.15*lift,.27*s*swing*(pose?.forward??1)];
      const knee=[s*.204,hips*.57+.077*lift,.068+.123*s*swing+.095*lift];
      link(pants,[s*.187,hips,0],knee,.317);
      link(pants,knee,foot,.248,true);
      boots(...foot,s,lift,hybrid?'#462e28':clay?'#b93922':'#513933',clay?'#592c22':'#262229',1.38);
    }
    group(.026*swing,hips,0,.096*pace+.139*load,-.107*swing,.026*swing,1,()=>{
      orb(pants,0,.013,0,.811,.347,.643);
      add('workshirt',cloth,0,shirt*.49,0,overalls?.947:.783,shirt+.103,.735,look?.shirt==='flannel'?-5:0);
      tube(hybrid?'#462e28':clay?pants:brown,0,.05,0,overalls?1.01:.769,.131,hybrid?.796:.679);
      if(hybrid){
        if(look.shirt==='polo'&&!look.special)hybrid.uniform(pose?.keys||0);
        else kit.jacket(look,t,step);
      }
      else if(clay){
        for(const k of sides){
          box(denim,0,.219,k*(k>0?.375:.332),.53,.363,.14);
          box('#3d718a',0,.188,k*(k>0?.454:.406),.37,.181,.044);
          group(0,.196,k*(k>0?.48:.431),0,k>0?0:PI,0,1,()=>label('BEAVER',ivory,0,0,0,.295,.079));
          for(const s of sides){
            box(denim,.212*s,.451,k*.25,.119,.449,.094,0,-k*.414,s*k*.23,-.07*s);
            orb(brass,.195*s,.362,k*(k>0?.452:.408),.074,.074,.037,2);
          }
        }
      }else{
        for(const s of sides){
          box('#392528',s*.27,.061,-.293,.185,.211,.149,0,.054,-.42*s);
          box('#835028',s*.27,.105,-.349,.191,.074,.056,0,.054,-.42*s);
          orb(brass,s*.256,.092,-.385,.03,.03,.022,2);
        }
        box('#fff0cd',0,.374,-.322,.476,.153,.078);
        group(0,.377,-.37,0,PI,0,1,()=>label('BEAVER',brown,0,0,0,.409,.106));
        for(let i=0;i<4;i++)orb(ivory,0,.503-i*.09,.37,.029,.029,.036);
        group(.186,.383,.334,0,.434,0,1,()=>{
          box('#ffe5ae',0,0,0,.202,.083,.034);
          label('BEAVER',brown,0,0,.019,.172,.054);
        });
        if(woods){
          for(const y of [.152,.199])tube(ivory,0,y,.031,.757,.029,.702);
        }else{
          group(-.373,.048,-.189,.12+(pose?.keys||0),0,.12,1,()=>{
            add('ring',brass,0,-.052,0,.127,.019,.126,2,PI/2);
            box(brass,0,-.16,0,.044,.181,.034);
            box(brass,-.027,-.231,0,.08,.041,.027);
          });
        }
      }
      // Both paws use the implement's actual shaft in the torso frame, including
      // the lean, the bob of a running step and the full range of the stroke.
      let grip;
      if(implement&&pose)group(0,-hips,0,0,0,0,1,()=>{grip=implement(pose)});
      for(const s of sides){
        const rest=[s*.536,hips-.116+.064*swing+.12*load,.114-s*.29*swing];
        const primary=s===(pose?.side??-1);
        const hand=primary&&pose?pose.hand:pose?.hip|| (grip?.support?
          rest.map((v,i)=>v+(grip.support[i]-v)*grip.weight):rest);
        const holding=primary&&pose||!primary&&grip?.support;
        const local=[hand[0],hand[1]-hips,hand[2]];
        const elbow=holding?[s*.433+.26*local[0],.083+.47*local[1],.44*local[2]-.042]:
          pose?.hip?[s*.698,.31,-.081]:[s*.549,.232+.37*local[1],.19*local[2]-.055];
        const sleeve=look?.shirt==='letterman'?ivory:look?.shirt==='tank'?rust:cloth;
        link(hybrid?sleeve:woods?ivory:cloth,[s*.305,.453,0],elbow,.286);
        link(rust,elbow,local,.212);
        if(holding&&grip?.axis){
          const [x,y,z]=grip.axis;
          group(...local,Math.acos(y/Math.hypot(x,y,z)),Math.atan2(x,z),0,1,()=>{
            orb(glove,0,0,-.049,.263,.287,.193);
            for(let i=-1;i<=1;i++)orb(glove,-s*.016,i*.078,.067+(grip.trigger&&i===1?.03:0),.204,.104,.139);
            orb(glove,.103*s,.042,.023,.121,.181,.145,0,.23,0,s*.48);
          });
        }else if(holding&&grip?.palm){
          orb(glove,...local,.303,.181,.27);
          for(let i=-1;i<=1;i++)orb(glove,local[0]+i*.079,local[1]+.039,local[2]+.106,.105,.127,.194);
          orb(glove,local[0]-.144,local[1]+.092,local[2],.113,.185,.13);
        }else{
          if(hybrid)for(let i=-1;i<=1;i++)orb(glove,local[0]+i*.066,local[1]+.022,local[2]+.093,.093,.146,.101);
          orb(glove,...local,.264,.293,.254);
          orb(glove,local[0]-.102*s,local[1]+.031,local[2]+.061,.111,.176,.113);
        }
      }
      group(0,shirt+(clay?.275:woods?.291:.236),.029,.156*load+.031*cos(3*t)+(pose?.nod||0),.074*sin(t*1.8)+(pose?.look||0),-.049*swing+(pose?.tilt||0),clay?1.037:woods?.986:.884,()=>{
        const blink=min(1,abs(sin(t*1.36+1.42))*18);
        if(hybrid){
          hybrid.beaverHead(t,blink,mood,look,pose?.expression);
          if(look.hat!=='cap')kit.hat(look,t);
          return;
        }
        if(clay)orb(rust,0,.014,0,1.119,.894,.933);
        else add('beaverHead',rust,0,.019,0,woods?1.004:.942,.859,.888);
        for(const s of sides){
          group(s*(clay?.444:.385),.244,-.041,0,s*.38,-.26*s,1,()=>{
            orb(brown,0,0,0,.233,.256,.139);
            orb('#ce7851',0,0,.051,.139,.157,.069);
          });
          if(woods){
            for(let i=0;i<3;i++)add('cone',i===0?rust:muzzle,s*(.429-.044*i),-.023-.072*i,.033,.225,.282,.197,0,0,0,-s*(1.34+.271*i));
            orb(muzzle,s*.219,-.112,.249,.496,.306,.304,0,0,s*.302,s*.14);
            orb(ivory,s*.184,.045,.353,.164,.189*blink,.113);
          }
          const x=clay?.244:woods?.169:.204;
          eye(s*x,clay?.04:.041,clay?.418:woods?.404:.364,clay?.059:woods?.094:.083,blink);
          if(!clay)orb(brown,s*x,.146+.019*s,.341,.159,.045,.056,0,0,s*.395,s*(woods?.314:.173));
          if(!clay&&!woods){
            for(let i=0;i<3;i++)orb('#a0562d',s*(.379-.038*i),-.094-.061*i,.148,.126,.236,.112,0,-.14,s*.12,-s*.614);
          }
        }
        orb(ink,0,-.231,.387,.367,.171,.174);
        for(const s of sides){
          box(ivory,s*.065,-.257,.477,.123,clay?.184:.16,.078,0,-.127,0,.046*s);
          orb(muzzle,s*.132,-.12,.382,.359,.258,.261,0,0,.14*s);
          if(!clay)for(let i=0;i<3;i++)orb(brown,s*(.139+.041*i),-.128-.026*(i%2),.512-.012*i,.018,.018,.019);
        }
        orb(ink,0,-.031,.511,clay?.146:.222,clay?.094:.136,.128,2);
        if(clay){
          add('crown','#eb8d1a',0,.387,-.038,.961,.371,.847);
          tube('#ed9820',0,.27,-.035,.998,.131,.896);
          for(let i=0;i<42;i++){
            const a=i/42*PI*2;
            orb('#ee9b22',.488*sin(a),.27,.434*cos(a)-.035,.042,.123,.043);
          }
          orb('#ffe6a4',0,.566,-.052,.156,.147,.145);
        }else if(woods){
          for(let i=-1;i<2;i++)add('cone',rust,i*.127,.379,.068,.211,.272+.084*cos(i*2),.224,0,.335,0,-.58);
          for(let i=0;i<2;i++)tube(i?'#f5c865':cloth,0,.237+i*.022,0,i?.941:.93,i?.027:.129,i?.927:.916);
          for(let i=0;i<2;i++)orb(cloth,.337+i*.105,.149-i*.044,-.425,.133,.178,.421,0,-.713,-.49);
        }else{
          group(0,.285,-.023,-.034,.055,-.071,1,()=>{
            add('crown','#ad3126',0,.05,-.039,.875,.335,.854);
            add('brim','#7a211d',0,-.069,.382,.828,.121,.495);
            orb('#ca4732',0,.22,-.039,.087,.056,.089);
            box('#ffe2b2',0,.048,.382,.236,.142,.032,0,-.23);
            label('B','#922922',0,.048,.407,.092,.112,-.23);
            box('#693422',0,-.031,-.45,.288,.077,.046);
            for(let i=0;i<5;i++)orb('#d28743',-.091+.045*i,-.03,-.473,.022,.022,.019);
          });
        }
      });
    });
  }
  return {customer,beaver};
}
