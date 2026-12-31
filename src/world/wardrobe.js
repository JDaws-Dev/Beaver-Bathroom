// All three layers are fitted to the same animated body and head sockets.
const fabrics={
  polo:'#d12624',none:'#8a4727',artios:'#17796e',overalls:'#28578b',hawaiian:'#168b90',
  'lab-coat':'#f8f4de',camo:'#627137',flannel:'#b62b28',raincoat:'#ffa70a',jersey:'#a42e27',
  hoodie:'#65418a',tuxedo:'#19222c',tank:'#3f7d9f',denim:'#37628b',letterman:'#842b30',
  poncho:'#c8632c',leather:'#342835',trenchcoat:'#9d704d',toga:'#fff2ce',armor:'#889aa7',
  'safari-vest':'#a67b3c',bomber:'#40523d'
};
const sets={
  superhero:['none','jersey','#166696'],disco:['disco','tuxedo','#953794'],santa:['santa','polo','#bc191a'],
  'uncle-sam':['tophat','letterman','#244999'],zombie:['none','flannel','#535c44'],astronaut:['astronaut-helm','armor','#ebecde'],
  ninja:['bandana','hoodie','#232333'],pirate:['pirate','leather','#632336'],'cowboy-full':['cowboy','safari-vest','#814329'],
  robot:['robot','armor','#6e8693'],luchador:['none','tank','#b71436'],rockstar:['mohawk','leather','#201927'],
  wizard:['wizard-hat','poncho','#4b3692'],candyman:['tophat','tuxedo','#c8324a'],madscientist:['shock','lab-coat','#e0f0e5'],
  ghostbuster:['visor','bomber','#97885b'],gladiator:['crest','armor','#af6923'],detective:['fedora','trenchcoat','#564c4e'],
  explorer:['safari','safari-vest','#b89452'],karate:['headband','toga','#fff9e6'],spacecowboy:['cowboy','armor','#283563'],
  'viking-warrior':['viking','armor','#4f5b64'],spy:['none','tuxedo','#131c26']
};
export function costume(e={}){
  const special=e.special?.slice(8);
  const [hat,shirt,dye]=sets[special]||[e.hat?.slice(4)||'cap',e.shirt?.slice(6)||'polo'];
  return {hat,shirt,special,color:dye||fabrics[shirt],fur:special==='robot'?'#758693':special==='zombie'?'#738c4e':'#8a4727'};
}
export function tailor({add,group,label}){
  const white='#fff3d5',gold='#efac31',red='#cd2c25',black='#241f28',brass='#b4752b',blue='#203e74',silver='#adbcc1',leather='#603628';
  const sides=[-1,1],{sin,cos,PI}=Math;
  const box=(...a)=>add('soft',...a),ball=(...a)=>add('orb',...a),pipe=(...a)=>add('pipe',...a);
  function hat({hat:h,special:k,color:c},t){
    const band=(color,y=.257,w=1.01,thick=.102)=>pipe(color,0,y,-.017,w,thick,w*.948,-6);
    const cap=(color,y=.39,w=1.01,height=.421,metal=-6)=>add('crown',color,0,y,-.024,w,height,w*.951,metal);
    const badge=(mark,shade=gold,z=.485)=>label(mark,shade,0,.317,z,.17,.145);
    const bill=(color)=>add('brim',color,0,.225,.401,.903,.066,.542,-6);
    if(h==='none'){}
    else if(h==='visor'||h==='headband'||h==='bandana'){
      const tone=k==='ninja'?black:k==='karate'?white:h==='visor'?'#08786e':red;
      band(tone,.237,1.056,.126);
      if(h==='visor')bill(tone);
      if(h==='bandana'||k==='karate'){
        ball(tone,0,.213,-.511,.206,.168,.164);
        for(const s of sides)box(tone,s*.093,.032,-.55,.115,.406,.051,-6,.19,-s*.164,s*.42+.09*sin(t*3));
      }
      ball(k==='karate'?red:gold,0,.245,.487,.089,.083,.02);
    }else if(['cowboy','tophat','bucket','sombrero','safari','fedora','pirate'].includes(h)){
      const color=k==='spacecowboy'?'#f6f3e5':k==='uncle-sam'||k==='candyman'?white:
        ({cowboy:'#965125',tophat:black,bucket:'#287569',sombrero:'#efb345',safari:'#e0b668',fedora:'#4c3830',pirate:black})[h];
      const span={cowboy:1.49,tophat:1.21,bucket:1.22,sombrero:1.78,safari:1.33,fedora:1.34,pirate:1.37}[h];
      ball(color,0,.266,0,span,.079,span*.926,-6);
      if(h==='tophat'){
        band(color,.563,.885,.593);band(color,.879,.937,.052);
        if(k)for(let i=0;i<14;i++){
          const a=i*PI/7;box(red,sin(a)*.438,.61,cos(a)*.413-.017,.106,.494,.033,-6,0,a);
        }
      }else if(h==='sombrero'){
        add('cone',color,0,.546,0,.94,.756,.93,-6);
        for(let i=0;i<22;i++)ball(i%2?red:'#136a57',.79*sin(i*PI/11),.301,.736*cos(i*PI/11),.092,.066,.092);
      }else if(h==='cowboy'||h==='fedora'){
        for(const s of sides){
          box(color,s*.179,.471,-.03,.527,.367,.763,-4,0,0,-.119*s);
          if(h==='cowboy')ball(color,s*.643,.334,0,.255,.089,.791,-4,0,0,s*.53);
        }
      }else if(h==='pirate'){
        cap(color);for(const s of sides)box(color,s*.254,.437,.333,.619,.32,.15,-4,0,s*.26,-s*.31);
        badge('★',white,.5);
      }else{
        cap(color,.405,1,.39);
        if(h==='safari')ball(brass,0,.604,-.024,.118,.06,.135,2);
        if(h==='bucket')for(const s of sides)box(color,.53*s,.225,0,.088,.192,.589,-6,0,0,s*.52);
      }
      band(k==='uncle-sam'?blue:k==='candyman'?red:h==='bucket'?white:leather,.332,.958,.086);
      if(h==='cowboy')badge('★',gold,.455);
    }else if(h==='party'||h==='wizard-hat'||h==='santa'){
      const color=h==='party'?'#00887b':h==='santa'?red:'#49308a';
      add('cone',color,0,.57,-.027,.888,.75,.883,-6,-.17,0,-.166);
      band(h==='santa'?white:h==='party'?red:color,.274,h==='wizard-hat'?1.358:.997,.097);
      ball(h==='santa'?white:gold,.068,.937,-.09,.153,.153,.153,-6);
      if(h!=='santa')for(let i=0;i<12;i++){
        const a=i*2.4,d=.357-.02*i;
        ball(i%2?gold:white,sin(a)*d+i*.005,.352+i*.036,cos(a)*d-.059,.064,.064,.064,2);
      }
    }else if(h==='crown'){
      band(gold,.307,.961,.166);
      for(let i=0;i<10;i++){
        const a=i*PI/5,x=.426*sin(a),z=.426*cos(a);
        add('cone',gold,x,.462,z,.254,.344,.212,2);
        ball(i%2?red:'#008375',x*1.11,.327,z*1.11,.103,.123,.102,2);
      }
    }else if(h==='chef'){
      band(white,.405,.943,.345);
      for(let i=0;i<7;i++)ball(white,.319*sin(i*.898),.627,.319*cos(i*.898),.581,.492,.567,-6);
      band(red,.29,.96,.036);
    }else if(h==='disco'||h==='shock'||h==='mohawk'){
      for(let i=0;i<13;i++){
        const a=i*.483;
        if(h==='disco')ball('#38242b',.41*sin(a),.408+.101*sin(i*7),.354*cos(a),.456,.451,.41,-1);
        else if(h==='shock')add('cone',white,.47*sin(a),.419,.309*cos(a),.221,.562,.245,-1,.54*cos(a),0,-.94*sin(a));
        else add('cone','#d62553',0,.547+.063*cos(i*.51),(i-6)*.061,.154,.411,.156,-6,-.44);
      }
    }else if(h==='beret'||h==='beanie'){
      if(h==='beret'){ball('#632244',-.081,.375,-.036,1.083,.327,.966,-6,0,0,.14);band(black);badge('★')}
      else{cap('#187d80',.429,.99,.521);band('#133746',.281,1.048,.161);ball(white,0,.705,0,.22,.204,.22,-1);box('#e2aa5a',0,.293,.482,.173,.092,.028)}
    }else{
      const color=h==='hardhat'?gold:h==='helmet'?'#9b2326':h==='astronaut-helm'?white:h==='crest'?brass:silver;
      cap(color,.342,1.104,.554,2);band(color,.239,1.136,.082);
      if(h==='hardhat'){
        bill(gold);for(const s of [-1,0,1])box(gold,s*.147,.535,0,.068,.192,.644,2);
      }else if(h==='viking'){
        for(const s of sides)add('cone',white,s*.532,.463,0,.214,.568,.223,-4,0,0,-s*.915);
        for(let i=-3;i<=3;i++)ball(gold,.565*sin(i*.38),.237,.535*cos(i*.38)-.02,.052,.052,.052,2);
      }else if(h==='crest'){
        for(let i=-5;i<=5;i++)box(red,0,.671-.005*i*i,.063*i,.177,.287,.113,-6,.089*i);
      }else{
        for(const s of sides){
          ball(color,s*.503,.003,-.04,.234,.438,.455,2);
          pipe(black,s*.595,.014,-.033,.282,.062,.28,2,0,0,PI/2);
          ball(h==='helmet'?gold:'#39bcc9',s*.628,.019,-.04,.044,.17,.17,3);
          if(h==='helmet'){
            // Run the guard below the teeth, clear of Beaver's muzzle.
            box(silver,s*.459,-.215,.275,.044,.045,.516,2,.52,-s*.36);
            box(silver,s*.303,-.336,.545,.04,.044,.284,2,.15,-s*.83);
          }
        }
        if(h==='helmet'){
          box(silver,0,-.355,.638,.422,.044,.04,2);
          badge('82',white,.512);
        }
        else if(h==='robot'){pipe(black,0,.677,0,.043,.278,.043,2);ball(red,0,.83,0,.138,.138,.138,3)}
        else{box('#384557',0,.355,.477,.322,.135,.104,2);box('#93eef2',0,.355,.535,.239,.059,.012,3)}
      }
    }
    if(['disco','spy','madscientist','superhero','luchador','ninja','pirate'].includes(k)){
      for(const s of sides){
        if(k==='pirate'&&s===1)continue;
        const frame=k==='madscientist'?silver:k==='luchador'?gold:k==='superhero'?c:black;
        add('ring',frame,s*.207,.047,.478,.288,.042,.244,2,PI/2,0,-s*.31);
        if(['spy','disco','pirate'].includes(k))ball('#191622',s*.207,.045,.49,.259,.188,.065,2,0,s*.33);
      }
      box(k==='luchador'?gold:black,0,.057,.497,.169,.035,.032,2);
    }
  }
  function jacket({shirt:h,color:c,special:k},t,step){
    const coat=['lab-coat','trenchcoat','raincoat','denim','bomber','leather','letterman','safari-vest','camo'].includes(h);
    const straps=(shade)=>{for(const s of sides){
      box(shade,s*.217,.414,.32,.107,.405,.075,-6,-.2,s*.49,s*.06);
      box(shade,s*.212,.424,-.303,.104,.42,.08,-6,.18,-s*.42,-s*.2);
      box(shade,s*.235,.562,0,.108,.083,.617,-6);
    }};
    const bib=(color,y=.276)=>box(color,0,y,.378,.488,.32,.061,-6);
    const back=(text,color=white)=>group(0,.308,-.366,0,PI,0,1,()=>label(text,color,0,0,.028,text.length<=2?.277:.414,.201));
    if(h==='none')ball('#ce8a51',0,.314,.351,.562,.513,.133,-1);
    if(h==='overalls'||h==='safari-vest'||h==='camo'){straps(h==='overalls'?'#224678':leather);bib(c)}
    if(h==='overalls'){
      box('#477fb5',0,.281,.424,.297,.172,.038,-3);
      for(const s of sides)ball(gold,s*.196,.403,.409,.051,.051,.029,2);
    }
    if(h==='artios'){bib('#f2c453');label('BLITZ',red,0,.29,.414,.418,.119);back('BLITZ')}
    if(h==='hawaiian'||h==='camo')for(let i=0;i<28;i++){
      const a=i*2.4;
      group(.452*sin(a),.126+(i%5)*.081,.373*cos(a),0,a,0,1,()=>{
        if(h==='hawaiian'){
          for(let n=0;n<5;n++)ball(i%2?white:'#ff855b',.04*sin(n*1.257),.04*cos(n*1.257),0,.054,.057,.038,-6);
          ball(gold,0,0,.024,.049,.047,.032);
        }else ball(i%2?'#464729':'#9f9756',0,0,0,.214,.103,.044,-6,0,0,i*.67);
      });
    }
    if(coat||h==='flannel'){
      const seam=h==='raincoat'||h==='letterman'?white:leather;
      box(seam,0,.327,.388,.039,.511,.036,-4);
      for(let i=0;i<4;i++)ball(gold,0,.17+.086*i,.417,.036,.036,.023,2);
      for(const s of sides){
        box(c,s*.233,.241,.329,.201,.149,.062,-6,0,s*.435);
        box(seam,s*.233,.309,.349,.199,.029,.049,-4,0,s*.435);
        box(c,s*.154,.504,.326,.153,.166,.064,-6,-.2,s*.388,-s*.42);
      }
      if(h==='lab-coat')for(const s of sides)box(s>0?red:blue,.234+s*.026,.343,.368,.023,.097,.026);
      if(h==='raincoat'||h==='bomber')for(const y of [.135,.177])pipe(h==='raincoat'?white:leather,0,y,.005,.943,.035,.783,-6);
      if(h==='trenchcoat')pipe(leather,0,.204,0,.964,.068,.78,-4);
      if(h==='letterman')label('B',white,-.22,.391,.378,.12,.122,0,-.37);
      back(h==='letterman'?'B':'BEAVER',h==='lab-coat'||h==='raincoat'?black:white);
    }
    if(h==='hoodie'||h==='raincoat'){
      ball(c,0,.442,-.325,.754,.33,.335,-6);
      for(const s of sides)pipe(white,s*.116,.438,.39,.026,.218,.025,-6,0,0,s*.149);
      if(h==='hoodie')box('#4b3076',0,.196,.383,.451,.159,.052,-6);
    }
    if(h==='toga'||h==='tank'){
      for(const s of sides)box(k==='karate'?black:h==='toga'?gold:white,s*.119,.398,.368,.075,.439,.077,-6,0,0,-s*.633);
      if(h==='toga')box(k==='karate'?black:gold,0,.19,.394,.68,.076,.064,-6);
    }
    if(h==='tuxedo'){
      bib(white,.374);
      for(const s of sides){
        box(c,s*.171,.344,.392,.125,.396,.067,-4,0,0,-s*.39);
        ball(k==='spy'?black:red,s*.061,.482,.444,.157,.114,.062,-6);
      }
      for(const y of [.253,.338,.392])ball(black,0,y,.422,.033,.031,.019);
    }
    if(h==='poncho'){
      add('cone',c,0,.79,0,1.216,1.469,1.038,-6);
      for(let i=0;i<3;i++)pipe(i===1?gold:white,0,.125+i*.045,0,1.179-i*.035,.026,.987-i*.027,-6);
      if(k==='wizard')for(const s of sides)label('★',gold,s*.185,.32,.398,.125,.123,0,s*.3);
    }
    if(h==='armor'){
      box(c,0,.346,.323,.725,.447,.162,2);
      for(const s of sides)ball(c,s*.407,.466,0,.319,.238,.429,2);
      for(let i=0;i<3;i++)box(silver,0,.186+i*.071,.414,.55,.044,.039,2);
      if(['robot','astronaut','spacecowboy'].includes(k)){
        box(black,0,.441,.419,.396,.141,.041);
        for(let i=-1;i<=1;i++)ball(i===0?red:'#34dbde',i*.105,.437,.446,.066,.06,.022,3);
      }else label('★',gold,0,.409,.416,.208,.205);
    }
    if(h==='jersey'||k==='luchador'){
      label(k?'B':'82',k?gold:white,0,.342,.403,.264,.229);
      if(!k)back('82');
      for(const y of [.135,.177])pipe(white,0,y,0,.95,.023,.788,-6);
    }
    if(k==='superhero'||k==='wizard'||k==='luchador'||k==='gladiator'){
      group(0,.509,-.319,.251+.074*sin(step),0,0,1,()=>{
        box(k==='wizard'?c:red,0,-.344,-.097,.804,.769,.092,-6);
        label(k==='wizard'?'★':'B',gold,0,-.286,-.155,.242,.258,0,PI);
      });
    }
    if(k==='robot'||k==='ghostbuster'||k==='astronaut'||k==='explorer'||k==='madscientist'){
      const tone=k==='explorer'?leather:k==='astronaut'?white:black;
      box(tone,0,.333,-.387,.59,.477,.206,-4);
      for(const s of sides)pipe(k==='madscientist'?'#80e541':silver,s*.208,.351,-.492,.115,.401,.119,2);
      for(let i=0;i<3;i++)box(i===0?gold:'#4bb6b8',0,.248+i*.086,-.496,.204,.042,.034,3);
    }
    if(k==='santa'||k==='viking-warrior'){
      for(let i=-4;i<=4;i++)ball(k==='santa'?white:'#886246',i*.092,.517,.373-.015*i*i,.185,.178,.17,-1);
      if(k==='santa')box(white,0,.299,.383,.132,.37,.066,-1);
    }
    if(k==='rockstar'||k==='pirate'||k==='cowboy-full'||k==='spacecowboy'){
      box(k==='pirate'?red:leather,0,.347,.4,.104,.751,.047,-4,0,0,.97);
      if(k==='rockstar')group(.032,.283,-.42,0,PI,.61,1,()=>{
        ball(red,0,-.11,0,.437,.387,.114);ball(red,0,.053,0,.269,.25,.104);
        box(black,0,.283,.05,.104,.627,.074);box(gold,0,.568,.052,.134,.205,.081);
      });
    }
    if(k==='zombie')for(let i=-1;i<2;i++)box('#8e2019',i*.085,.31,.41,.031,.199,.029,0,0,0,-.435);
    if(k==='uncle-sam')for(let i=-2;i<=2;i++)label('★',white,i*.119,.312,.408,.089,.09);
    if(k==='candyman'||k==='disco')for(let i=0;i<7;i++)ball(k==='disco'?gold:i%2?white:red,.203*sin(i*.49),.42-.183*sin(i*.49),.458,.052,.053,.052,2);
  }
  return {hat,jacket};
}
