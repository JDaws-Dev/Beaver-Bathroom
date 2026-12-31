import {regularModels} from './regulars.js';
// Small mammals share a skeleton. Their eyes, markings and ear profiles define
// each silhouette. Material numbers map to the cloth and fur shader in renderer.
export function woodlandDetail({add,group,label}){
  const {PI,sin,cos,min,max,abs}=Math, sides=[-1,1];
  const ink='#291e1d',cream='#f9e5be',scarlet='#d12624',lining='#922022';
  const coats=['#be5626','#767579','#814832','#b78e69','#5e5550','#a26b46'];
  // Each column is a species. Each row is a different group passing through.
  // Build these once so the main view, reflections and shadows share the same outfit.
  const looks=[
    [
      ['#15706b','polo'],['#9d4230','plaid'],['#b78a44','commuter','',true],
      ['#3a6a85','polo'],['#7a4542','plaid','',true],['#306052','commuter','',true]
    ],[
      ['#c76c2c','camera','visor'],['#55799a','hiker','knit'],['#577358','angler','sun'],
      ['#858544','hiker','band'],['#2c7573','angler','sun'],['#5495a5','camera','sun']
    ],[
      ['#943945','12','cap'],['#21675a','17','band'],['#243d72','8','cap'],
      ['#873950','4','visor'],['#b35224','24','cap'],['#435280','82','band']
    ],[
      ['#2c516a','driver','cap',true],['#cb5526','road','cap'],['#8f3c33','denim','knit'],
      ['#c35d26','road','visor'],['#dfae60','denim','cap'],['#ad8151','driver','cap']
    ]
  ].map((row,v)=>row.map(([top,job,hat,glasses],n)=>({
    top,job,hat,glasses,coat:[coats,
      ['#9f4429','#837262','#6b402d','#af8162','#665d59','#885231'],
      ['#c86b36','#65626b','#915834','#d1ae87','#59504c','#b57a49'],
      ['#a65130','#968e81','#583427','#ad876b','#635d58','#915e41']][v][n],
    trim:['#235c50','#cc692a','#a96534','#334e71','#de9345','#263d51'][n],
    pants:[n%2?'#314653':'#785841',n%2?'#534f3c':'#a48455','#223343',job==='denim'?'#285064':'#393b41'][v],
    shoes:['#582f21','#754125',top,'#352c28'][v],socks:v===2,
    build:[1,.926,1.015,1.066][v],height:[1,1.013,1,.954][v],
    leg:[.68,.73,.708,.619][v],stance:[.56,.53,.625,.592][v],
    lean:[0,.071,-.04,.023][v],limb:[1,.91,1.11,1.07][v]
  })));
  const colors=new Map([...looks.flat().map(({top,job})=>[top,job==='plaid'?-5:-6]),
    ['#34596b',-3],['#203c50',-3],['#314653',-3],[scarlet,-6],['#8a4727',-1],['#50312a',-1],
    ['#70452c',-4],['#462e28',-4],['#623a26',-4],['#38242a',-1],['#eee1bf',-6]]);
  const surface=(shape,c,x,y,z,w,h,d,mode=0,...angles)=>add(shape,c,x,y,z,w,h,d,mode||colors.get(c)||0,...angles);
  const fur=(c,x,y,z,w,h,d,...r)=>add('orb',c,x,y,z,w,h,d,-1,...r);
  const ball=(...args)=>add('orb',...args),box=(...args)=>add('soft',...args);
  function eyes(x,y,z,size,s,blink,gaze){
    group(s*x,y,z,0,s*.29,0,1,()=>{
      fur('#48271e',0,0,-.005,size*1.28,size*1.22*blink+.012,size*.69);
      if(blink<.09)return;
      ball('#1b1417',0,0,0,size,size*1.14*blink,size*.799);
      ball('#945322',gaze*size,-.038*size,.271*size,size*.806,.842*size*blink,.35*size);
      ball('#231819',gaze*size,.055*size,.319*size,size*.662,.782*size*blink,.338*size);
      if(blink>.59){
        ball('#fff5d6',-.157*size,.176*size,.48*size,.202*size,.205*size,.077*size,3);
        ball('#c5e5ef',.173*size,-.121*size,.476*size,.082*size,.087*size,.036*size,3);
      }
    });
  }
  function nose(y,z,w){
    add('snout','#312220',0,y,z,w,w*.643,w*.648,-4,-.07);
    for(const s of sides)ball('#1c1515',s*w*.273,y-.074*w,z+.252*w,w*.19,w*.138,w*.112,0,0,.3*s,.38*s);
    ball('#855d4a',-.09*w,y+w*.179,z+w*.257,w*.37,w*.061,w*.056);
  }
  function whiskers(s,x,y,z,length,shade){
    for(let i=0;i<3;i++){
      const dy=.02-i*.022;
      ball(shade,s*(x+i*.016),y+dy,z-.009*i,.013,.013,.012);
      add('pipe','#c3a67a',s*(x+length*.48),y+dy*1.97,z-.05,length*.016,length,length*.015,0,0,s*.337,s*(PI/2-dy*8));
    }
  }
  function beaverHead(t,blink,mood,look,expression={}){
    const furColor=look.fur,sad=mood==='sad',lift=mood==='win'?.029:0;
    const grin=expression.grin??(mood==='work'?.15:.76);
    const glance=expression.gaze??.011*sin(t*1.5);
    add('ruff',furColor,0,.015,0,1.044,.91,.955,-1);
    for(const s of sides){
      group(s*.453,.214,-.071,.025,s*.51,-s*(.28+.057*sin(t*2.5+s)),1,()=>{
        fur('#733a21',0,0,0,.25,.274,.165);
        fur('#cd8141',0,.009,.038,.211,.235,.14);
        fur('#753923',0,0,.089,.154,.174,.068);
      });
      // Swept, tapering locks break up the edge of the cheek.
      for(let k=0;k<3;k++)add('ear',k===0?'#a75b2d':'#914a25',s*(.448-.025*k),-.06-.055*k,.086,
        .124,.19,.14,-1,.2,s*.12,-s*(1.21+.25*k));
      fur('#b9632d',s*.301,-.113,.274,.402,.333,.273,.08,.32*s,.21*s);
      fur('#e6974d',s*.251,-.151,.322,.374,.302,.257,.11,.35*s,.31*s);
      // Eyelids close over the whites. Keep the glints mounted on the pupils.
      const open=blink*(s>0?1-(expression.wink||0):1);
      group(s*.198,.056,.415,-.029,s*.205,s*.054,1,()=>{
        fur('#69331c',0,.001,-.014,.209,.233*open+.018,.09);
        if(open>.25){
          ball('#fff3ce',0,-.005,.002,.19,.205*open,.096);
          group(-s*.019+glance,.002,.036,0,0,0,[1,open,1],()=>{
            ball('#38201b',0,0,0,.144,.169,.066);
            ball('#a9501d',0,-.008,.011,.126,.148,.057);
            ball('#22161a',0,.006,.027,.106,.131,.049);
            ball('#fffdf1',-.018,.037,.05,.032,.036,.012,3);
            ball('#a9eff4',.026,-.027,.05,.015,.016,.008,3);
          });
        }
      });
      fur('#51271d',s*.198,.178+.009*sin(t*2+s)+lift+(expression.lift||0)*(s>0?1:.4),
        .38,.174,.052,.064,0,s*.43,s*(sad?-.31:.083+.065*grin));
    }
    add('jaw','#ce7b39',0,-.23,.341,.558,.275,.292,-1);
    add('grin','#481b1d',0,-.224,.447,.517,.106+.084*grin,.117);
    ball('#e36a5a',0,-.286,.495,.182,.029+.012*grin,.021);
    for(const s of sides){
      add('incisor','#fff7df',s*.055,-.233,.52,.102,.128,.067,0,-.14,.056*s,.05*s);
      fur('#ffbd69',s*.134,-.11,.434,.342,.219,.254,0,.16*s,.165*s);
      for(let i=0;i<3;i++){
        const dy=.023-i*.026;
        ball('#863e1e',s*(.164+i*.028),-.11+dy,.559-i*.009,.016,.017,.013);
        add('pipe','#f8d596',s*(.34+i*.017),-.126+dy*1.85,.471-i*.016,.004,.25,.004,0,0,s*.438,s*(PI/2-dy*9));
      }
    }
    nose(-.028,.557,.198);
    if(look.hat!=='cap')return;
    // Six-panel cap with a curved bill, front letter patch and snap strap.
    group(0,.348,-.035,-.103,.046,-.042,1,()=>{
      add('crown',scarlet,0,.061,-.016,.977,.384,.945,-6);
      add('pipe',lining,0,-.105,-.014,.956,.039,.922,-6);
      add('brim',lining,0,-.105,.398,.897,.112,.463,-6);
      add('brim','#ff972d',0,-.096,.398,.901,.107,.476,-6);
      add('brim','#e63729',0,-.084,.398,.905,.104,.474,-6);
      for(let k=0;k<6;k++){
        const a=(k+.5)*PI/3;
        group(0,0,-.016,0,a,0,[1,1,.97],()=>{
          const seam=[[.477,-.093],[.489,-.04],[.486,.03],[.423,.137],[.282,.217],[.023,.253]];
          for(let i=1;i<seam.length;i++){
            const [z,y]=seam[i-1],[z1,y1]=seam[i];
            add('pipe','#ae211e',0,(y+y1)*.5,(z+z1)*.5,.011,Math.hypot(y1-y,z1-z),.011,-6,Math.atan2(z1-z,y1-y));
          }
        });
      }
      for(const side of sides)for(const z of [-.167,.137]){
        ball(lining,side*.422,.082,z,.031,.042,.043);
      }
      ball('#af251e',0,.257,-.023,.104,.054,.102,-6);
      group(0,.051,.433,-.31,0,0,1,()=>{
        box('#6f1a19',0,0,0,.268,.196,.062,-4);
        box('#edb654',0,0,.021,.257,.187,.041,-6);
        box('#fff0c4',0,0,.038,.231,.159,.024,-6);
        label('B','#9d1d18',0,0,.054,.123,.132);
      });
      box('#7c211b',0,-.057,-.482,.301,.097,.023,-4);
      box('#f4b03c',0,-.062,-.496,.254,.053,.016,-4);
      for(let i=-2;i<=2;i++)ball('#6c3124',i*.043,-.062,-.506,.02,.02,.01);
    });
  }
  function uniform(keys){
    // Short sleeve polo, rolled collar and placket.
    add('pipe',lining,0,.565,0,.628,.134,.566,-6);
    box('#ad221c',0,.401,.383,.101,.253,.029,-6);
    for(let i=0;i<3;i++)ball('#ffe6b1',0,.473-i*.079,.406,.037,.037,.024,2);
    for(const s of sides){
      box('#a52220',s*.133,.515,.298,.196,.149,.074,-6,-.197,s*.441,-s*.54);
      box('#ef3e2b',s*.133,.535,.309,.19,.149,.061,-6,-.197,s*.441,-s*.54);
      box('#4f2c21',s*.294,.047,-.28,.208,.202,.128,-4,.043,-s*.521);
      box('#91603b',s*.291,.089,-.335,.201,.087,.046,-4,.078,-s*.521);
      ball('#f5b744',s*.28,.079,-.369,.032,.032,.023,2);
    }
    function patch(){
      box('#7f2c1b',0,0,0,.47,.164,.054,-4);
      box('#e7ad49',0,0,.021,.46,.149,.031,-4);
      box('#fff0c9',0,0,.038,.427,.121,.015,-6);
      label('BEAVER','#44231d',0,0,.05,.368,.091);
    }
    group(.201,.356,.35,0,.451,0,.571,patch);
    group(0,.371,-.333,0,PI,0,.937,patch);
    box('#c79352',0,.048,.411,.164,.093,.029,2);
    box('#48261c',0,.049,.432,.121,.062,.017,-4);
    group(-.412,.047,-.104,.105+keys,.157,.089,1,()=>{
      add('ring','#eeb349',0,-.048,0,.137,.021,.134,2,PI/2);
      box('#dca84b',0,-.162,0,.047,.187,.034,2);
      box('#dca84b',-.027,-.238,0,.083,.038,.026,2);
    });
  }
  function headwear({hat,trim,top},matching){
    // Keep the ears above the hat and the bill clear of brows, even on a flinch.
    if(matching){hat='cap';trim='#157574'}
    if(!hat)return;
    group(0,.153,-.008,-.035,.035,-.033,1,()=>{
      if(hat==='sun'){
        ball('#cf9c5a',0,.015,0,.725,.049,.674,-6);
        add('crown','#e6b775',0,.085,-.013,.443,.174,.429,-6);
        add('pipe','#825030',0,.044,-.008,.449,.045,.436,-4);
      }else if(hat==='knit'){
        add('crown',trim,0,.087,-.009,.478,.219,.46,-6);
        add('pipe',trim,0,.025,0,.5,.083,.462,-6);
        box(cream,0,.026,.233,.082,.056,.013,-6);
      }else if(hat==='cap'){
        add('crown',trim,0,.069,-.01,.474,.179,.462,-6);
        add('brim',trim,0,.009,.193,.458,.054,.299,-6);
        ball(cream,0,.161,-.04,.052,.03,.05);
        ball(cream,0,.069,.21,.119,.083,.032,-6,-.31);
        ball(matching?'#ce602c':top,0,.07,.228,.065,.047,.013,-6,-.31);
        box('#442d29',0,.009,-.237,.159,.053,.013);
        box(cream,0,.001,-.244,.133,.016,.01);
      }else{
        add('pipe',trim,0,.008,0,.467,.068,.437,-6);
        add('pipe',cream,0,.009,0,.47,.016,.44,-6);
        if(hat==='visor')add('brim',trim,0,.002,.19,.433,.052,.3,-6);
      }
    });
  }
  function outfit({job,top,trim,kind},width,step){
    // Follow the shirt's width and depth. Shoulder straps wrap over to the back.
    const leather='#513828',steel='#bbbfaa',gold='#eba949',navy='#243444';
    const scale=width/.267;
    group(0,0,0,0,0,0,[scale,1,scale],()=>{
      const straps=(c,w)=>{
        for(const s of sides){
          for(const z of sides)box(c,s*.143,.365,z*.173,w,.397,.061,-6,-z*.12,z*s*.52,-s*.1);
          box(c,s*.162,.548,0,w,.055,.339,-6,0,0,-s*.25);
        }
      };
      if(job==='road'){
        straps('#f9d857',.099);
        for(const s of sides)for(const z of sides)
          box(steel,s*.148,.365,z*.202,.045,.372,.018,2,-z*.12,z*s*.52,-s*.1);
        add('pipe','#f9d857',0,.165,.01,.564,.092,.47,-6);
        add('pipe',steel,0,.165,.01,.57,.042,.476,2);
        return;
      }
      if(job==='denim'){
        straps('#285064',.076);
        add('pipe','#285064',0,.117,.015,.562,.204,.463,-3);
        box('#285064',0,.272,.202,.369,.248,.085,-3);
        for(const s of sides)ball(gold,s*.137,.365,.25,.043,.043,.023,2);
        box('#426275',0,.254,.251,.208,.134,.017,-3);
        box('#d9ac6f',0,.301,.261,.198,.009,.007);
        return;
      }
      if(job==='commuter'||job==='hiker'){
        const trail=job==='hiker';
        straps(leather,.061);
        box(trail?trim:'#353939',0,.313,-.258,.39,.468,.182,-6);
        box(trail?'#c5995f':'#995728',0,.233,-.353,.326,.2,.069,-4);
        box(gold,0,.316,-.389,.281,.014,.011,2);
        if(trail){
          add('pipe','#e7bb77',0,.521,-.295,.141,.482,.141,-6,0,0,PI/2);
          for(const s of sides)add('pipe',leather,s*.141,.521,-.295,.149,.03,.149,-4,0,0,PI/2);
          add('pipe',steel,.206,.279,-.271,.082,.239,.082,2);
          add('pipe',navy,.206,.41,-.271,.071,.036,.071,-4);
        }
      }
      if(job==='angler'||job==='camera'){
        // A small swing on the neck strap lets the gear follow each step.
        for(const s of sides)box(leather,s*.087,.441,.224,.025,.298,.032,-4,-.326,s*.25,-s*.19);
        group(0,.272,.291,.061*step,0,-.074*step,1,()=>{
          if(job==='camera'){
            box(navy,0,0,0,.246,.164,.106,-4);
            box(steel,0,.061,0,.25,.04,.113,2);
            box(navy,-.052,.098,0,.074,.047,.065);
            add('pipe',steel,0,0,.059,.131,.035,.131,2,PI/2);
            add('pipe',ink,0,0,.088,.116,.053,.116,-4,PI/2);
            ball('#375664',0,0,.118,.087,.087,.018,2);
          }else{
            box(navy,0,0,0,.155,.052,.059);
            for(const s of sides){
              add('pipe',navy,s*.068,0,0,.103,.198,.103,-4);
              add('pipe',ink,s*.068,-.078,0,.117,.082,.117,-4);
              add('pipe',steel,s*.068,.101,0,.086,.04,.086,2);
            }
          }
        });
        return;
      }
      if(job==='hiker'){
        box(leather,0,.334,.226,.328,.023,.034,-4);
        box(steel,0,.334,.248,.062,.052,.031,2);
        return;
      }
      if(job==='driver'){
        for(const s of sides){
          box(top,s*.119,.331,.207,.149,.129,.036,-6,0,s*.426);
          box('#dfcfa5',s*.119,.373,.227,.153,.031,.023,-6,0,s*.426);
        }
        box('#debd79',0,.407,-.219,.366,.102,.035,-6);
        box(leather,0,.407,-.239,.288,.024,.011,-4);
      }
      if(job==='polo'||job==='plaid'||job==='driver'||job==='commuter'){
        for(const s of sides)box(top,s*.097,.53,.157,.124,.121,.064,-6,-.121,s*.371,-s*.579);
        box(top,0,.311,.219,.043,.364,.029,-6);
        for(let k=0;k<4;k++)ball('#e1c49c',0,.45-.079*k,.238,.022,.022,.014,2);
        if(job!=='driver'&&job!=='commuter')group(.127,.329,.194,0,.431,0,1,()=>{
          box(top,0,0,0,.136,.121,.031,-6);
          box('#d4ae72',0,.039,.019,.115,.009,.009);
          if(job==='polo')box('#d69128',.038,.069,0,.017,.092,.018);
        });
        if(job==='polo')for(const y of [.141,.168])add('pipe',cream,0,y,.025,.551,.017,.429,-6);
        return;
      }
      // Home and away numbers are legible from either side of the aisle.
      add('pipe',cream,0,.575,0,.285,.039,.302,-6);
      for(const y of [.103,.15])add('pipe',cream,0,y,.015,.547,.024,.456,-6);
      for(const s of sides)if(s<0||kind!=='boar')label(job,cream,0,.345,s*.236,job.length===1?.111:.211,.146,0,s>0?0:PI);
    });
  }
  function guestHead(t,blink,talk,hit,n,look,matching){
    const fox=n===0,raccoon=n===1,bear=n===2,hare=n===3,badger=n===4;
    const coat=look.coat,light=bear?'#cc905c':n===5?'#e2b184':cream;
    const wide=bear?1.15:hare?.908:1;
    group(0,0,0,0,0,0,[wide,1,1],()=>{
      add('ruff',coat,0,0,0,.548,.472,.494,-1);
      if(badger)fur('#ebdcc1',0,.053,.149,.177,.308,.177,-.48);
      for(const s of sides){
        const tilt=.034*sin(t*2.34+s+n)+.237*hit;
        if(fox||hare){
          group(s*(hare?.106:.162),.187,-.059,-.118,0,-s*((hare?.156:.328)+tilt),1,()=>{
            const h=hare?.408:.267;
            add('ear',fox?'#492e2b':coat,0,h*.24,0,.202,h,.142,-1);
            add('ear',coat,0,h*.166,.012,.197,h*.899,.138,-1);
            add('ear',hare?'#cd8474':'#e4a678',0,h*.166,.066,.126,h*.687,.072,-1);
          });
        }else{
          group(s*(bear?.17:.193),bear?.17:.141,-.056,0,s*.37,-s*(.45+tilt),bear?1.09:n===5?.697:.92,()=>{
            fur(ink,0,0,0,.184,.188,.094);
            fur(coat,0,.006,.02,.158,.176,.089);
            fur('#5c3830',0,.008,.052,.106,.121,.044);
          });
        }
        if(fox||raccoon||badger){
          for(let k=0;k<3;k++)add('ear',k===0?coat:light,s*(.214-k*.012),-.041-.025*k,.067,.111,.175,.116,-1,.218,s*.19,-s*(1.57+.185*k));
          fur(light,s*.121,-.083,.166,.237,.138,.151,0,.392*s,.254*s);
        }
        if(raccoon||badger){
          fur(ink,s*.138,.013,.172,.215,.131,.096,0,.52*s,s*(badger?-.63:.175));
          fur(light,s*.119,.083,.171,.184,.038,.052,0,.487*s,s*.083);
        }
        eyes(hare?.093:.103,.027,.213,.055,s,blink,.05*sin(t*1.4+n)-.04*s);
        fur(bear?'#40231d':ink,s*.105,.098+hit*.026+.008*sin(t*3+s),.19,.089,.021,.028,0,s*.414,-.084*s);
      }
      const snout=fox?.278:hare?.22:.245;
      fur(light,0,-.143-.021*talk,snout-.046,.203,.109,.168);
      ball('#3a1b1b',0,-.128-.011*talk,snout+.017,.133,.024+.046*talk+.036*hit,.097);
      for(const s of sides){
        fur(light,s*.047,-.083,snout-.029,.153,.113,fox?.206:.15,0,.219*s,.114*s);
        if(fox||hare||n===5)whiskers(s,.071,-.078,snout+.046,.14,'#7a5136');
      }
      nose(-.046,snout+(fox?.067:.035),hare?.064:bear?.113:.094);
      headwear(look,matching);
      if(look.glasses){
        for(const s of sides){
          add('ring','#42302a',s*.107,.019,.248,.183,.016,.162,2,PI/2,0,-s*.189);
          box(ink,s*.229,.04,.099,.013,.016,.283,0,.08,-s*.277);
        }
        box(ink,0,.029,.262,.064,.012,.012);
      }
    });
  }
  function tail(n,hips,t,step,coat){
    const length=[.78,.66,.15,.18,.328,.516][n];
    group(0,hips,-.209,.999+.115*step,.28*sin(t*2.9)-.59,0,1,()=>{
      if(n===1){
        for(let i=0;i<7;i++)fur(i%2?'#362f31':'#989086',0,-length*(i+.5)/7,0,.23-.006*i,.186,.244-i*.009);
      }else if(n===3)fur(cream,0,-.062,0,.214,.183,.207);
      else{
        fur(coat,0,-length*.453,0,.279,length,.277);
        if(!n)add('ear',cream,0,-length*.887,0,.242,.31,.227,-1,PI);
      }
    });
  }
  const regular=regularModels({add,group},eyes,headwear);
  return {regular,surface,looks,outfit,scarlet,beaverHead,guestHead,tail,uniform};
}
