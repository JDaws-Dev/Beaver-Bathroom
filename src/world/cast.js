import { castPair } from './alternates.js';
import { customers } from './travelers.js';
const {sin,cos,PI}=Math;
const black='#231325', brown='#98512a', honey='#ffc378', white='#fff7e5', gold='#ffc037', scarlet='#ec3530';
const uniforms={
  polo:scarlet, overalls:'#3064a4', none:brown, artios:'#60a98b', hawaiian:'#18b9ac',
  'lab-coat':white, camo:'#647339', flannel:'#bb3229', raincoat:gold, jersey:'#3160a9',
  hoodie:'#75569f', tuxedo:'#252235', tank:'#f0c141', denim:'#4472a4', letterman:'#a72735',
  poncho:'#da6f27', leather:'#462321', trenchcoat:'#c69e64', toga:white, armor:'#8697ab',
  'safari-vest':'#d5a668', bomber:'#414c3a'
};
const specials={
  cowboy:['cowboy','flannel'], superhero:['none','jersey'], disco:['none','toga'], santa:['santa','polo'],
  'uncle-sam':['tophat','jersey'], zombie:['none','camo'], astronaut:['astronaut-helm','lab-coat'],
  ninja:['headband','tuxedo'], pirate:['pirate','leather'], 'cowboy-full':['cowboy','flannel'],
  robot:['helmet','armor'], luchador:['bandana','tank'], rockstar:['none','leather'], wizard:['wizard-hat','hoodie'],
  candyman:['tophat','polo'], madscientist:['none','lab-coat'], ghostbuster:['none','safari-vest'],
  gladiator:['helmet','armor'], detective:['fedora','trenchcoat'], explorer:['safari','safari-vest'],
  karate:['headband','toga'], spacecowboy:['cowboy','armor'], 'viking-warrior':['viking','armor'], spy:['none','tuxedo']
};

export function cast({add,group,label}){
  const oval=(...a)=>add('orb',...a), soft=(...a)=>add('soft',...a), cyl=(...a)=>add('pipe',...a);
  function eye(x,y,z,size,blink){
    oval(black,x,y,z,size,.012+size*1.35*blink,size*.66,2);
    if(blink>.35)oval('#ffffff',x-size*.13,y+size*.29*blink,z+size*.30,size*.29,size*.29*blink,size*.14,3);
  }
  function cap(color,visor=false){
    if(!visor)add('crown',color,0,.281,-.04,1.12,.405,1.02);
    cyl(color,0,.12,0,1.10,.14,1.01);
    oval(color,0,.07,.36,1.16,.092,1.02,0,.07);
    if(!visor){
      oval(gold,0,.47,-.04,.10,.068,.1,2);
      // Rear snap, piping and stitched panels are visible over Beaver's shoulder.
      group(0,.142,-.545,0,PI,0,1,()=>{
        oval('#5c2820',0,.015,0,.348,.243,.071);
        soft('#ffc260',0,-.021,.039,.397,.077,.036);
        for(let i=-2;i<=2;i++)oval('#69301e',i*.064,-.022,.057,.027,.029,.014);
      });
      for(const side of [-1,1])for(let i=0;i<12;i++){
        const a=i*.116;
        oval('#bc261f',side*.281*cos(a),.152+.338*sin(a),-.04-.444*cos(a),.018,.032,.034);
      }
      label('B',white,0,.251,.488,.194,.207,-.23);
    }
  }
  function hat(type,special){
    if(type==='none')return;
    if(type==='cap'||type==='visor')return cap(scarlet,type==='visor');
    if(['cowboy','fedora','safari','sombrero','bucket','tophat','pirate'].includes(type)){
      const color=type==='cowboy'?'#b35719':type==='fedora'?'#604131':type==='safari'||type==='sombrero'?'#ffc96d':
        type==='bucket'?'#3f936a':special==='candyman'?'#ce3346':special==='uncle-sam'?white:black;
      const width=type==='sombrero'?2.04:type==='cowboy'?1.78:1.4;
      cyl(color,0,.08,0,width,.085,1.36);
      cyl(color,0,.256,0,1.02,type==='tophat'?.82:.47,.99);
      cyl(type==='tophat'?scarlet:'#582324',0,.194,0,1.04,.117,1.01);
      label('★',gold,0,.20,.514,.155,.171);
    }else if(['wizard-hat','party','santa'].includes(type)){
      const color=type==='party'?gold:type==='santa'?scarlet:'#5c3e9e';
      add('cone',color,0,.54,0,1.13,1.05,1.08,0,0,0,-.13);
      cyl(type==='santa'?white:color,0,.09,0,type==='wizard-hat'?1.51:1.17,.16,1.18);
      oval(white,.08,1.054,0,.17,.17,.17);
      label('★',gold,0,.38,.43,.245,.25,-.4);
    }else if(type==='chef'){
      cyl(white,0,.23,0,.97,.4,.98);
      for(let i=-1;i<=1;i++)oval(white,i*.32,.5,0,.64,.54,.99);
    }else if(type==='crown'){
      cyl(gold,0,.17,0,1.1,.27,1.05,2);
      for(let i=0;i<8;i++)add('cone',gold,.45*sin(i*PI/4),.4,.45*cos(i*PI/4),.29,.44,.29,2);
    }else if(type==='headband'||type==='bandana'){
      cyl(scarlet,0,.072,0,1.14,.16,1.08);
      oval(scarlet,.55,.06,-.22,.33,.26,.27);
    }else{
      const c=type==='hardhat'?gold:type==='beret'?'#49294f':type==='beanie'?'#167c82':'#b1c0d1';
      oval(c,type==='beret'?-.12:0,.16,0,1.23,.64,1.15,2);
      cyl(c,0,.068,0,1.21,.143,1.14,2);
      if(type==='hardhat')soft(gold,0,.284,0,.115,.402,.93);
      if(type==='beanie')oval(white,0,.49,0,.23,.23,.23);
      if(type==='viking')for(const s of [-1,1])add('cone',white,s*.618,.32,0,.253,.63,.243,0,0,0,-s*.78);
      if(type.includes('helm'))for(const s of [-1,1])oval(c,s*.55,-.12,0,.212,.567,.54,2);
    }
  }

  function limb(color,a,b,width,material=0){
    const [x,y,z]=a.map((v,i)=>b[i]-v),len=Math.hypot(x,y,z);
    oval(color,a[0]+x/2,a[1]+y/2,a[2]+z/2,width,len+width*.63,width,material,
      Math.acos(y/(len||1)),Math.atan2(x,z));
  }
  function beaver(t,e={},mood='',walking=false,implement,pose){
    const special=e.special?.slice(8);
    const [headgear,shirt]=specials[special]||[e.hat?.slice(4)||'cap',e.shirt?.slice(6)||'polo'];
    const cloth=uniforms[shirt]||scarlet;
    const fur=special==='zombie'?'#748852':special==='robot'?'#90a4bc':brown;
    const sad=mood==='sad',wave=sin(t*2.4);
    const cycle=pose?.step??t*7,pace=pose?.pace??Number(walking);
    const sway=sin(cycle)*pace,load=pose?.bend||0;
    const bounce=.071*Math.abs(sway)+.018*wave-.06*load;
    // The tail follows the hips a fraction of a step late.
    const swing=.16*sin(cycle-.72)*pace+.044*wave+(pose?.tail||0);
    group(0,.32,-.16,0,.75+swing,0,1,()=>{
      if(pose)add('tail','#683523',0,-.027,-.628,.734,1.456,.203,6,PI/2-.14+.067*pace*cos(cycle));
      else oval('#5e3226',0,.028,-.543,.661,.205,1.46,1,.145+.064*pace*cos(cycle));
      if(pose)oval('#804231',0,.035,-.239,.489,.231,.596,6,.18);
    });
    for(const side of [-1,1]){
      const stride=side*sway, lift=Math.max(0,side*cos(cycle))*pace;
      const dx=.285*stride*(pose?.strafe||0);
      const dz=.331*stride*(pose?.forward??1);
      const heel=[side*.246+dx,.138+lift*.191,.107+dz];
      limb(fur,[side*.209,.5+bounce,.02],heel,.287);
      group(...heel,.26*lift,side*.104,0,1,()=>{
        if(pose){
          soft('#291f20',0,-.077,.065,.404,.146,.592);
          soft('#4a342a',0,.018,.069,.394,.217,.574);
          soft('#392823',0,.113,-.062,.359,.27,.32);
          for(const y of [.103,.155])soft('#bd8745',0,y,.127,.23,.031,.064,0,-.35);
          soft('#cc8d44',0,.147,-.228,.22,.034,.023);
        }else{
          oval('#733b25',0,0,.08,.41,.24,.54);
          for(let k=-1;k<=1;k++)oval('#b87543',k*.095,.042,.312,.081,.09,.106);
        }
      });
    }
    group(.038*sway,bounce,0,.11*pace+load*.16,-.117*sway,.034*sway+.017*wave,1,()=>{
      oval(cloth,0,.698,0,1.026,.991,.91,shirt==='armor'?2:0);
      if(shirt==='none')oval(honey,0,.65,.335,.72,.674,.269);
      else{
        for(const s of [-1,1]){
          soft(shirt==='overalls'?'#21548e':shirt==='tuxedo'?white:'#ffffff',s*.146,1.009,.318,.227,.275,.065,0,-.39,0,s*-.45);
          if(shirt==='overalls')soft('#2962a4',s*.219,.887,.398,.102,.39,.051);
        }
        if(shirt==='jersey')label('82',white,0,.651,.466,.337,.28);
        else if(shirt==='tuxedo')for(const s of [-1,1])oval(scarlet,s*.081,.869,.44,.187,.137,.091);
        else {
          for(let k=0;k<3;k++)oval(gold,0,.89-k*.115,.419+k*.017,.05,.05,.044,2);
          group(.256,.765,.4,0,.42,0,1,()=>{
            soft(gold,0,0,0,.245,.132,.045,2);
            label('BEAVER','#552518',0,0,.026,.209,.092);
          });
        }
      }
      if(pose&&shirt!=='none'){
        // Canvas braces sit on the shirt. Rivets catch the light when he turns.
        for(const side of [-1,1]){
          soft('#1c3943',side*.283,.856,-.354,.139,.581,.094,0,.28,-side*.32,-side*.22);
          soft('#35606b',side*.285,.848,-.399,.086,.538,.028,0,.28,-side*.32,-side*.22);
          soft('#1c3943',side*.329,.979,-.147,.14,.157,.459,0,-.21);
          soft('#ce963f',side*.248,.724,-.477,.171,.112,.04,2,0,-side*.18);
          soft('#283c3d',side*.248,.724,-.495,.125,.056,.044,0,0,-side*.18);
        }
        soft('#f2d396',0,.893,-.426,.329,.148,.046,0,.312);
        group(0,.893,-.451,.31,PI,0,1,()=>label('BEAVER','#39271f',0,0,.01,.287,.105));
      }
      // Articulated forearms meet the grip even as the far end of the tool sweeps.

      for(const s of [-1,1]){
        const y=s>0?.75:sad?.51:.96+.14*wave;
        if(pose){
          const hand=s<0?pose.hand:[.61,.585+.103*load+.092*Math.abs(sway),.192-.32*sway+.187*load];
          const elbow=[s*.664,.663+.47*(hand[1]-.68),hand[2]*.27-.07];
          limb(cloth,[s*.379,.917,.007],elbow,.323);
          limb(fur,elbow,hand,.252);
          const cuff=hand.map((v,i)=>v*.63+elbow[i]*.37);
          limb('#dfa038',cuff,hand,.282);
          oval('#fbb94e',...hand,.321,.327,.301);
          for(let i=-1;i<=1;i++)oval('#f9c565',hand[0]+i*.081,hand[1]+.044,hand[2]+.092,.117,.184,.114,0,-.21);
          oval('#ffd078',hand[0]-s*.115,hand[1]+.089,hand[2]-.015,.134,.151,.155);
        }else{
          oval(cloth,s*.475,.863,.01,.32,.431,.4,0,0,0,s*.61);
          oval(fur,s*.61,(y+.77)/2,.178,.275,.369,.424,0,-.3);
          oval(fur,s*.679,y,.36,.29,.316,.26);
          for(let i=0;i<3;i++)oval('#b7632f',s*.67+(i-1)*.08,y+.051,.455,.10,.164,.108);
        }
      }
      if(mood==='work'){
        // Utility belt, work gloves and a folded cloth tucked behind the buckle.
        cyl('#453128',0,.586,0,1.07,.15,.983);
        soft('#266c71',.294,.494,-.416,.29,.39,.155,0,.05,-.37,.12);
        soft('#e2f1dd',.294,.41,-.499,.227,.025,.018,0,.05,-.37,.12);
        soft('#613f2a',-.34,.569,-.41,.37,.32,.19,1,.08,.35);
        soft('#9c683d',-.34,.627,-.499,.37,.137,.069,1,.08,.35);
        oval(gold,-.34,.605,-.536,.059,.059,.026,2);
        for(let i=0;i<3;i++)soft('#22434a',.198+i*.068,.507,-.491,.014,.241,.021,0,.04,-.33,.12);
        group(-.452,.565,-.332,.18+(pose?.keys??.16*sway),.45,0,1,()=>{
          add('ring',gold,0,-.056,0,.148,.027,.156,2,PI/2);
          soft('#d8b767',0,-.184,0,.049,.217,.033,2);
          soft('#d8b767',-.034,-.25,0,.101,.054,.032,2);
        });
        implement?.(pose);
      }else group(.736,.762,.419,0,0,-.22+.027*wave,1,()=>{
        cyl('#f1b463',0,.194,0,.083,1.48,.083,1);
        add('cup',mood==='win'?gold:'#df3621',0,.991,0,.52,.426,.52,2,PI);
        cyl('#69221c',0,1.199,0,.442,.019,.442);
      });
      group(0,1.51,0,sad?.25:-.096+.027*wave+.26*load,.096*sin(t)+.059*sway,.048*cos(t*1.45)-.032*sway,1,()=>{
        oval(fur,0,0,0,1.307,1.051,1.064);
        if(pose)for(const side of [-1,1]){
          for(let k=0;k<3;k++)oval(k%2?'#804022':fur,side*(.53-.021*k),-.032-.073*k,-.128,.277,.158,.201,0,0,.12*side,side*(.58-.18*k));
          oval('#7f4029',side*.531,.311,-.178,.245,.279,.124);
          oval('#af6032',side*.535,.309,-.22,.17,.214,.072);
        }
        oval('#642622',0,-.271,.451,.611,.31,.17);
        oval('#e86a60',0,-.319,.52,.27,.111,.049);
        for(const s of [-1,1]){
          oval(fur,s*.532,.315,-.091,.337,.375,.242);
          oval('#6c331d',s*.541,.316,.023,.196,.217,.082);
          oval(fur,s*.38,-.144,.217,.634,.542,.594);
          oval('#f5aa57',s*.341,-.195,.358,.633,.439,.431);
          oval('#e8784d',s*.505,-.149,.538,.147,.079,.034,0,0,s*.51);
          eye(s*.273,.098,.485,.174,Math.min(1,Math.abs(sin(t*1.17))*20));
          oval('#58231a',s*.283,.256,.409,.185,.05,.082,0,0,s*.47,s*(sad?-.4:.17));
          soft('#fffcec',s*.087,-.269,.584,.159,.215,.124,2,0,s*.103);
          oval('#ffd088',s*.145,-.118,.535,.377,.295,.31);
          for(let i=0;i<3;i++)oval('#ac6332',s*(.185+i*.042),-.123+.04*(i%2),.687-i*.012,.019,.02,.022);
        }
        oval('#36191c',0,.002,.67,.335,.224,.238,2);
        oval('#f9c6a4',-.06,.061,.769,.083,.032,.024);
        if(special==='spy'||special==='rockstar'||special==='disco'){
          for(const s of [-1,1])soft('#242039',s*.27,.099,.558,.381,.236,.092,2,0,s*.18);
          cyl(gold,0,.121,.56,.034,.23,.034,2,0,0,PI/2);
        }
        group(0,.289,-.023,-.128,0,-.035,1,()=>hat(headgear,special));
      });
    });
  }
  function traveler(p,t,stride,walk,fighting){
    const v=p.visual||{},skin=v.skin||'#e7ac76', hair=v.hairColor||'#59351d';
    const shirt=p.inspector?white:p.shirt?.top||'#288b91';
    const distressed=p.urgent||fighting||p.thoughtMood==='bad'||p.patience<p.maxPatience*.3;
    const width=v.build==='stocky'?1.095:v.build==='petite'?.95:1;
    const washing=p.phase==='washing',sw=sin(stride)*walk;
    for(const s of [-1,1]){
      const lift=Math.max(0,-s*cos(stride))*.106*walk;
      const z=s*.162*sw;
      oval('#304162',s*.119,.246+lift*.45,z*.49,.192,.36,.233,0,-s*sw*.53);
      soft('#432a28',s*.121,.103+lift,z+.046,.21,.163,.32);
      soft(white,s*.121,.043+lift,z+.046,.21,.073,.33);
    }
    const lift=.051*Math.abs(sw)+.012*sin(t*3.8+p.id);
    group(0,lift,0,0,.11*sw,.048*sw,width,()=>{
      oval(shirt,0,.603,0,.573,.634,.433);
      cyl(p.vip?gold:shirt,0,.414,0,.499,.084,.387);
      if(p.visitor){
        cyl('#e6d9bb',0,.838,0,.379,.054,.321);
        for(const side of [-1,1])soft('#ebe5cc',side*.115,.813,.163,.133,.114,.037,0,-.12,.22*side,-.46*side);
        if(p.id%3===0){
          for(const side of [-1,1])soft('#493c29',side*.189,.713,-.143,.07,.358,.18,0,0,0,side*.11);
          soft('#394853',0,.632,-.265,.488,.572,.241);
          soft('#516a6d',0,.561,-.393,.402,.258,.091);
          soft('#e0b269',0,.631,-.443,.36,.017,.017,2);
          soft('#b3814d',0,.772,-.396,.085,.083,.024,0,0,0,.77);
        }
      }
      for(const s of [-1,1]){
        const reach=fighting?.31+.11*sin(t*13+s*2):washing?.28:-s*sw*.2;
        const y=fighting?.744:washing?.633:.496+Math.abs(reach)*.26;
        if(p.visitor&&washing){
          const hand=[s*.078+.058*sin(t*8),1.085/width+.033*cos(t*11+s),.826/width+.041*sin(t*9+s)];
          const elbow=[s*.283,.952/width,.388];
          limb(shirt,[s*.223,.765,0],elbow,.22);
          limb(skin,elbow,hand,.138);
          oval(skin,...hand,.19,.155,.188);
          continue;
        }
        oval(shirt,s*.291,.701,reach*.34,.215,.289,.217,0,-reach*2,0,s*.25);
        oval(skin,s*.321,(y+.66)/2,reach*.73,.155,.253,.173,0,-reach*3);
        oval(skin,s*.325,y,reach,.175,.193,.207);
      }
      if(p.inspector)soft('#a76832',.31,.623,.214,.26,.338,.054,0,-.25);
      group(0,1.108,0,-.19+.032*sin(stride),.12*sin(t*2+p.id),0,1,()=>{
        oval(skin,0,0,0,.738,.749,.672);
        oval(hair,0,.119,-.1,.789,.716,.645);
        for(const s of [-1,1]){
          oval(skin,s*.349,-.017,0,.139,.169,.151);
          eye(s*.146,.005,.312,.076,p.visitor?Math.min(1,Math.abs(sin(t*1.13+p.id))*19):1);
          oval(hair,s*.145,.096,.295,.116,.036,.042,0,0,0,s*(distressed?.39:-.12));
          oval('#e68a67',s*.219,-.079,.266,.082,.038,.024);
          if(p.gender==='female')oval(hair,s*.314,.046,-.08,.215,.616,.37);
          if(p.inspector)add('ring',black,s*.148,.012,.349,.247,.042,.22,0,PI/2);
        }
        oval(skin,0,-.058,.337,.086,.074,.065);
        oval('#782e2a',0,-.145,.296,.152,distressed?.091:.054,.04);
        if(!distressed)oval(white,0,-.131,.316,.111,.027,.021);
        if(p.vip||p.specialName==='Road Queen')group(0,.224,0,0,0,0,.753,()=>hat('crown'));
        else if(['cap','beanie','visor'].includes(v.hair))group(0,.188,0,0,0,0,.74,()=>hat(v.hair));
        else{
          for(let i=-1;i<=1;i++)oval(hair,i*.189,.288,.136,.353,.189,.273,0,0,0,-.29);
          if(p.gender==='female'){
            oval(hair,0,.081,-.368,.394,.558,.335,0,-.18+sw*.31);
            oval(shirt,0,.269,-.355,.311,.12,.23);
          }
        }
      });
    });
  }
  const regular=customers({add,group,label},limb,eye);
  const choice=typeof location==='undefined'?null:new URLSearchParams(location.search).get('cast');
  const style=['workwear','clay','woodland','hybrid'].indexOf(choice||'hybrid');
  if(style<0)return {beaver,traveler,customer:regular};
  const pair=castPair({add,group,label},style);
  return {traveler,...pair};
}
