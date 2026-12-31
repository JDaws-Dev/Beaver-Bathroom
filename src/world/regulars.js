// Two familiar faces at each shift. Their rigs use the same hands, joint
// targets and collision radius as the passing customers.
export const regulars=[
  {name:'Earl',kind:'bison',role:'Long-haul driver',coat:'#653a28',top:'#285370',pants:'#303d48',shoes:'#653424',
    job:'driver',hat:'cap',trim:'#c24529',width:1.09,height:1.05,chest:.323,leg:.65,stance:.53,limb:1.16,lean:.034,pace:1.85,step:3.65},
  {name:'Cal',kind:'gator',role:'Road crew',coat:'#4e844c',top:'#d9561f',pants:'#2c4550',shoes:'#91532b',
    job:'road',width:1,height:1.02,chest:.279,leg:.73,stance:.61,limb:1.04,lean:.078,pace:2.14,step:4.04},
  {name:'Gus',kind:'duck',role:'On vacation',coat:'#176458',top:'#148c93',pants:'#b48948',shoes:'#c97c2a',
    job:'camera',hat:'sun',width:.978,height:.94,chest:.268,leg:.58,stance:.66,limb:.91,lean:-.041,pace:1.96,step:5.39},
  {name:'Coach',kind:'boar',role:'Away game',coat:'#96573e',top:'#822242',pants:'#32243b',shoes:'#b63939',
    job:'12',hat:'band',trim:'#b43140',socks:true,width:1.09,height:1,chest:.315,leg:.7,stance:.59,limb:1.15,lean:-.032,pace:2.29,step:4.16},
  {name:'Otis',kind:'owl',role:'Night bus driver',coat:'#714835',top:'#293955',pants:'#28304a',shoes:'#442927',
    job:'uniform',width:.98,height:.982,chest:.25,leg:.695,stance:.559,limb:.945,lean:.023,pace:1.8,step:4.57},
  {name:'Roy',kind:'steer',role:'Rodeo rider',coat:'#b55c30',top:'#25756e',pants:'#264460',shoes:'#764020',
    job:'plaid',width:.99,height:1.045,chest:.26,leg:.785,stance:.615,limb:1,lean:-.046,pace:2.07,step:3.45},
  {name:'Axle',kind:'skunk',role:'Diesel mechanic',coat:'#302935',top:'#c44c2c',pants:'#284258',shoes:'#57372b',
    job:'denim',hat:'knit',trim:'#ba3422',width:.98,height:.99,chest:.27,leg:.641,stance:.62,limb:1.04,lean:.065,pace:2.16,step:4.64},
  {name:'Biscuit',kind:'rooster',role:'Breakfast cook',coat:'#ffefd2',top:'#f8db98',pants:'#253c40',shoes:'#803927',
    job:'uniform',width:.92,height:1.01,chest:.276,leg:.735,stance:.56,limb:.97,lean:-.066,pace:2.46,step:5.57},
  {name:'Lou',kind:'pelican',role:'Fishing guide',coat:'#f6eee0',top:'#357f92',pants:'#40554a',shoes:'#803b20',
    job:'angler',hat:'sun',width:1.025,height:1.055,chest:.277,leg:.747,stance:.52,limb:1.01,lean:.082,pace:1.73,step:3.52},
  {name:'Chip',kind:'frog',role:'Golf pro',coat:'#80b849',top:'#c14b77',pants:'#ede2b6',shoes:'#2c634d',
    job:'polo',hat:'visor',trim:'#fff1cd',width:.958,height:.93,chest:.253,leg:.606,stance:.68,limb:.91,lean:.028,pace:2.48,step:5.13},
  {name:'Sal',kind:'walrus',role:'Ferry captain',coat:'#845645',top:'#e79b15',pants:'#243947',shoes:'#362426',
    job:'uniform',hat:'knit',trim:'#27395e',width:1.11,height:1.013,chest:.342,leg:.61,stance:.596,limb:1.19,lean:-.034,pace:1.74,step:4.14},
  {name:'Pip',kind:'mouse',role:'Wedding pianist',coat:'#958585',top:'#4b365a',pants:'#312737',shoes:'#291d27',
    job:'uniform',width:.91,height:.916,chest:.228,leg:.699,stance:.529,limb:.905,lean:.022,pace:2.62,step:5.73},
];
export function regularModels({add,group},eyes,headwear){
  const {PI,sin,cos}=Math, sides=[-1,1];
  const cream='#ffeac4',ink='#321f22',leather='#603623',gold='#ffbb46',white='#fff7d7';
  const ball=(...a)=>add('orb',...a),box=(...a)=>add('soft',...a),tube=(...a)=>add('pipe',...a);
  function horns(s,steer){
    // Swept longhorns and the much shorter, upright bison horns.
    const base=steer?.219:.243;
    group(s*base,.118,-.017,0,0,0,1,()=>{
      const reach=steer?.188:.095;
      ball('#deaf74',s*.027,0,0,.138,.108,.119);
      tube(cream,s*reach*.48,.012,0,.087,reach+.025,.091,0,0,0,-s*1.42);
      ball(cream,s*reach,.029,0,.085,.082,.088);
      add('cone',cream,s*(reach+.029),.085,.006,.085,.151,.085,0,.11,0,-s*.48);
    });
  }
  function travelers(t,blink,talk,hit,look){
    const {kind,coat}=look,skunk=kind==='skunk',mouse=kind==='mouse',walrus=kind==='walrus';
    const frog=kind==='frog',pelican=kind==='pelican',rooster=kind==='rooster',bird=rooster||pelican;
    const jaw=.042*talk+.021*hit;
    const peach='#eea189',comb='#c4281e',orange='#f48a18';
    add('ruff',coat,0,0,-.012,walrus?.664:frog?.603:.526,frog?.412:.481,.488,-1);
    if(skunk){
      ball(cream,0,.004,.177,.123,.373,.132,-1);
      ball(cream,0,.021,-.235,.131,.353,.064,-1);
    }
    if(rooster){
      for(let k=-1;k<=1;k++)ball(comb,0,.288-.043*k*k,-k*.138,.107,.239,.203,-1,.28);
      for(const s of sides)ball(comb,s*.043,-.196,.207,.094,.166,.089,-1,0,0,s*.27);
    }
    for(const s of sides){
      if(mouse||skunk){
        const d=mouse?.319:.157;
        ball(coat,s*.244,.155,-.029,d,d,.138,-1,0,s*.32);
        ball(mouse?peach:cream,s*.261,.164,.009,d*.742,d*.742,.095,-1,0,s*.34);
        ball(skunk?cream:'#d3b5a1',s*.133,-.084,.137,.25,.183,.163,-1);
      }
      const x=frog?.139:walrus?.129:.107,y=frog?.095:walrus?.063:.048;
      if(frog)ball(coat,s*x,.093,.122,.228,.246,.206,-1);
      if(bird||frog)ball('#fffdf1',s*x,y,.193,.144,.152*blink+.008,.088);
      eyes(x,y,bird||frog?.229:.211,frog?.091:.068,s,blink,.05*sin(t*1.76)-.04*s);
      if(!frog)ball(walrus?'#efddbe':ink,s*x,y+.076+.014*hit+.007*cos(2*t+s),.183,.124,walrus?.043:.023,.046,-1,0,.27*s,s*(rooster?.28:-.18));
    }
    if(bird){
      const z=pelican?.371:.279,w=pelican?.299:.214,d=pelican?.469:.228;
      ball(orange,0,(pelican?-.143:-.108)-jaw,z,w,pelican?.161:.077,d);
      ball(ink,0,-.078-jaw/2,z+.004,w,.023+jaw,d);
      ball(gold,0,-.049,z,w+.012,.091,d+.017);
      if(pelican)ball(orange,0,-.067,.597,.047,.068,.054);
      for(const s of sides)ball('#9e4919',s*.046,-.016,.307,.021,.012,.043);
    }else if(frog){
      ball('#f3df85',0,-.115-jaw,.108,.475,.154,.311);
      ball(ink,0,-.074-jaw*.5,.127,.473,.058+jaw,.313);
      ball('#95c64c',0,-.033,.121,.537,.147,.342);
      for(const s of sides){
        ball('#487333',s*.048,.012,.247,.023,.021,.043);
        ball('#dd9258',s*.208,-.023,.204,.071,.041,.024,0,0,.64*s);
      }
    }else if(walrus){
      ball(ink,0,-.176-jaw,.207,.243,.096,.11);
      for(const s of sides){
        add('cone',white,s*.154,-.239,.319,.079,.279,.084,0,PI+.16,0,s*.126);
        ball('#d5a070',s*.095,-.091,.245,.257,.182,.205,-1,0,0,-.24*s);
        for(let k=0;k<3;k++)ball(leather,s*(.109+.03*k),-.066-k*.019,.346-.008*k,.015,.016,.014);
      }
      ball(ink,0,-.023,.316,.157,.09,.088);
    }else{
      ball(ink,0,-.134-jaw,.247,.145,.065,.09);
      if(mouse)box(white,0,-.126-jaw,.301,.064,.064,.016);
      for(const s of sides){
        ball(cream,s*.057,-.079,.24,.159,.108,.131,-1);
        for(let i=0;i<2;i++)ball(skunk?'#ae9583':ink,s*.162,-.073-i*.029,.278,.191,.007,.008,0,0,.182*s,s*(.143-i*.244));
      }
      ball(mouse?peach:ink,0,-.036,.31,mouse?.091:.115,.074,.072);
    }
    headwear(look,false);
  }
  function face(t,blink,talk,hit,look){
    const {kind,coat}=look,bison=kind==='bison',steer=kind==='steer',owl=kind==='owl';
    const duck=kind==='duck',gator=kind==='gator',boar=kind==='boar';
    if(!bison&&!steer&&!owl&&!duck&&!gator&&!boar)return travelers(t,blink,talk,hit,look);
    const broad=bison||boar||owl;
    const jaw=.038*talk+.024*hit;
    add('ruff',coat,0,0,-.01,broad?.616:.522,owl?.511:.48,.493,-1);
    for(const s of sides){
      if(bison||steer||boar){
        if(!boar)horns(s,steer);
        add('ear',coat,s*(steer?.253:.284),boar?.148:.027,-.043,.147,boar?.223:.19,.11,-1,0,s*.39,-s*(boar?.81:1.98));
        add('ear','#cc8360',s*(steer?.263:.294),boar?.156:.019,.006,.079,.124,.041,-1,0,s*.39,-s*(boar?.81:1.98));
      }
      if(owl){
        add('ear',coat,s*.194,.17,-.017,.16,.253,.103,-1,0,0,-s*.59);
        ball('#d69c5c',s*.12,.005,.149,.344,.348,.172,-1,0,.23*s);
        ball(cream,s*.118,.013,.18,.28,.279,.164,-1,0,.23*s);
        ball('#db8a24',s*.114,.024,.25,.15,.151,.037);
        add('ring','#38262a',s*.122,.023,.292,.244,.021,.227,2,PI/2,0,0);
        box(ink,s*.257,.044,.101,.022,.023,.343,0,.109,-s*.14);
      }
      if(gator){
        ball('#588f54',s*.124,.079,.147,.167,.195,.141);
        ball('#fff1ce',s*.124,.042,.201,.111,.126,.069);
      }
      if(bison){
        for(let i=0;i<3;i++)add('ear','#462625',s*(.209-.044*i),-.079-i*.043,.081,.17,.277,.162,-1,.144,0,-s*(2.66+.119*i));
      }
      const ex=owl?.114:gator?.123:bison||steer?.117:.108;
      if(duck)ball('#ffeacb',s*ex,.045,.201,.111,.113*blink+.009,.059);
      if(bison||steer)ball(bison?'#905035':'#cb784d',s*ex,.063,.185,.133,.119,.072,-1);
      eyes(ex,owl?.024:gator?.051:bison||steer?.066:.043,owl?.271:gator||duck?.232:.223,owl?.086:duck?.068:.066,s,blink,.044*sin(t*1.71)-.05*s);
      if(!owl)ball(bison?'#e9d2a4':ink,s*ex,(gator||bison||steer?.139:.117)+.017*hit+.007*cos(t*2.6+s),gator?.208:.192,.112,.023,.035,-1,0,.39*s,s*(boar?.168:-.137));
    }
    if(owl){
      box(ink,0,.025,.314,.048,.018,.018);
      add('cone','#d07521',0,-.104-jaw,.294,.081,.106,.084,0,PI);
      add('cone',gold,0,-.069,.299,.112,.123,.117,0,PI-.39);
      for(const s of sides)ball(cream,s*.137,.152,.222,.238,.053,.047,-1,0,.17*s,s*.231);
    }else if(duck||gator){
      const w=gator?.384:.333,d=gator?.396:.285,z=gator?.306:.29;
      const lip=gator?'#8ba851':'#ffac24';
      ball(gator?'#efda8f':'#eb7b16',0,-.134-jaw,z,w*.96,.079,d*.96);
      ball(ink,0,-.111-jaw*.5,z+.003,w*.98,.034+jaw,d*.99);
      ball(lip,0,-.076,z,w,gator?.122:.083,d);
      for(const s of sides){
        const x=s*(gator?.092:.052);
        if(duck)ball('#ac5818',x,-.04,.352,.024,.012,.037);
        if(gator){
          ball(lip,x,-.035,.432,.073,.064,.089);
          add('cone',white,s*.119,-.126,.448,.032,.064,.037,0,PI);
        }
        if(gator)ball('#344428',x,-.011,.453,.032,.014,.036);
      }
      if(gator){
        add('crown','#ffb315',0,.196,-.024,.555,.248,.493,-4);
        tube('#e9910a',0,.15,-.006,.593,.047,.529,-4);
        add('brim','#ffc224',0,.149,.226,.537,.049,.261,-4);
        for(const s of [-1,0,1])box('#ffbf24',s*.117,.284,-.019,.054,.083,.285,-4);
        box('#fff8d2',0,.225,.214,.204,.043,.023,-6,-.38);
      }
    }else{
      const muzzle=bison?'#ac7552':boar?'#e49775':'#ffdaab';
      ball(muzzle,0,-.155-jaw,.204,.304,.133,.206,-1);
      ball(ink,0,-.136-jaw*.5,.261,.221,.053+jaw,.116);
      add('snout',muzzle,0,-.073,.234,boar?.252:.36,boar?.193:.178,.229,-1);
      for(const s of sides){
        ball(ink,s*(boar?.048:.085),-.049,.339,.045,.056,.021,0,0,.175*s,-.28*s);
        if(boar)add('cone',white,s*.135,-.082,.292,.065,.157,.075,0,.25,0,-s*.26);
        if(bison)ball('#e4ca9f',s*.087,-.113,.314,.192,.079,.076,-1,0,.359*s,-s*.337);
      }
      if(bison)add('ear','#482629',0,-.225,.126,.184,.218,.11,-1,PI);
      if(steer){
        add('ear',cream,0,.092,.195,.093,.181,.059,-1,.49);
        ball('#a35924',0,.204,-.014,.749,.055,.631,-6);
        for(const s of sides)ball('#b86a30',s*.312,.233,-.007,.174,.053,.466,-6,0,0,s*.46);
        add('crown','#c8803f',0,.309,-.04,.428,.23,.438,-6);
        tube(leather,0,.257,-.026,.439,.063,.437,-4);
        ball(gold,0,.256,.193,.069,.058,.019,2);
      }
    }
    headwear(look,false);
  }
  function details(look,width,t,step){
    const {kind}=look;
    const d=width*.86;
    if(kind==='rooster'){
      tube('#b32320',0,.546,0,.433,.103,.385,-6);
      box('#e13927',0,.481,.208,.113,.154,.074,-6,-.35,0,.78);
      for(const s of sides)for(let n=0;n<3;n++)ball(ink,s*.077,.377-.102*n,d-.009,.037,.036,.026);
      tube('#245556',0,.073,.012,.618,.082,.515,-4);
    }else if(kind==='walrus'){
      tube('#253957',0,.538,0,.554,.133,.397,-6);
      box('#945721',0,.261,d-.012,.035,.411,.031,-6);
      for(const s of sides)box('#c37a12',s*.154,.194,d-.055,.175,.138,.057,-4,0,.47*s);
      for(let n=0;n<3;n++)ball(gold,0,.365-.114*n,d+.011,.048,.05,.031,2);
    }else if(kind==='mouse'){
      box(white,0,.323,d+.009,.178,.433,.039,-6,-.136);
      for(const s of sides){
        box('#24182a',s*.104,.364,d-.022,.084,.335,.046,-6,-.169,.29*s,-s*.388);
        ball('#c32536',s*.067,.49,d+.033,.132,.096,.054,-6,0,0,.273*s);
      }
      ball('#812134',0,.49,d+.058,.065,.073,.044);
      for(let n=0;n<3;n++)ball(ink,0,.366-.082*n,d+.029,.021,.025,.016);
    }else if(kind==='duck'){
      tube(cream,0,.605,0,.263,.092,.267,-6);
      for(const s of sides)for(const h of [.163,.398]){
        group(s*.175,h,.179,0,s*.63,0,.9,()=>{
          for(let i=0;i<5;i++)ball(white,.032*sin(i*1.257),.032*cos(i*1.257),0,.038,.058,.013,-6,0,0,-1.257*i);
          ball(gold,0,0,.01,.035,.035,.018);
        });
      }
    }else if(kind==='owl'){
      for(const s of sides){
        box(white,s*.07,.532,.169,.125,.102,.053,-6,-.34,s*.43,-s*.6);
        box(gold,s*.195,.502,.094,.114,.032,.093,2,0,0,-s*.29);
      }
      box('#c94225',0,.397,d+.009,.064,.274,.027,-6,-.133);
      box('#e6ac44',.138,.353,.189,.116,.062,.033,2,0,.45);
      tube('#1e2938',0,.048,0,.519,.069,.454,-4);
      box(gold,0,.045,d+.022,.085,.048,.018,2);
    }else if(kind==='steer'){
      tube('#b7231d',0,.557,.009,.395,.084,.359,-6);
      box('#d62f24',0,.482,.199,.159,.15,.049,-6,-.417,0,.785);
      tube(leather,0,.046,0,.548,.091,.461,-4);
      ball(gold,0,.054,.245,.178,.117,.049,2);
      ball('#2b8880',0,.054,.274,.094,.069,.017,2);
    }else if(kind==='boar'){
      for(const s of sides){
        box('#fbb831',s*.072,.455,d-.031,.02,.291,.029,-6,-.344,0,-s*.516);
        box(cream,s*.247,.515,.112,.072,.057,.223,-6,0,s*.275,-s*.24);
      }
      group(0,.347,d+.012,.03,0,.132*step+.074*sin(t*3),1,()=>{
        tube('#c0c6cb',0,0,0,.06,.065,.06,2,PI/2);
        box('#bac5ce',0,-.029,.004,.042,.058,.052,2);
      });
    }
  }
  return {face,details};
}
