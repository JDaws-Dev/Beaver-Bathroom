const {PI,cos,sin}=Math;
const cream='#fff6de', porcelain='#fffdf5', chrome='#92acb8', gold='#ffbc42', chocolate='#592b24',
  cedar='#ad5426', teal='#126960', ink='#281a24', cherry='#db3224';
const themes=[
  ['KEEP IT CLEAN','#37aca7','#77b8ad','#df8239'],
  ['LUNCH RUSH','#de673c','#dca258','#ab4925'],
  ['BUS PARKING','#268aba','#6996af','#d17c36'],
  ['INSPECTION','#218a77','#7cb2aa','#98603c'],
  ['BBQ FEST','#bb4230','#ea9550','#bf5524'],
  ['FINALS','#22688a','#56849a','#df862e']
];

export function lodge({add,group,label}){
  const block=(...a)=>add('block',...a), soft=(...a)=>add('soft',...a),
    orb=(...a)=>add('orb',...a), pipe=(...a)=>add('pipe',...a);
  function sign(word,x,y,z,w,h,color){
    soft(chocolate,x,y,z,w,h,.166,1);
    soft(gold,x,y,z+.083,w-.07,h-.072,.065,2);
    soft(color,x,y,z+.119,w-.135,h-.138,.053);
    label(word,cream,x,y,z+.153,w*.81,h*.69);
  }
  function plant(x,z,s){
    group(x,0,z,0,0,0,s,()=>{
      add('bowl',cedar,0,.36,0,.95,.72,.95,-6);
      pipe('#522f21',0,.652,0,.763,.082,.763);
      for(let i=0;i<12;i++){
        const a=2.4*i;
        group(0,.667,0,0,a,0,1,()=>{
          orb(i%2?'#32894b':'#7db73a',0,.387,.239,.31,1.04+.27*sin(a),.131,-6,.53+.27*cos(a));
        });
      }
    });
  }
  function shell(shift,width,depth,hero=false,cutaway=false){
    const [word,wall,floor]=themes[shift];
    block(floor,0,-.15,4,46,.30,22,4);
    block(wall,0,3.3,-2.49,41,6.6,.2,5);
    for(const s of [-1,1]){
      const x=(width/2+1.15)*s;
      block(wall,x,2.9,4,.17,6,13,5);
      block(cedar,x-.1*s,.18,4,.12,.36,13,1);
      block(chocolate,x-.1*s,2.3,4,.12,.12,13);
      block(gold,x-.1*s,2.45,4,.12,.09,13,2);
      plant(s*(width/2+.49),.59,.977);
      plant(s*(width/2+.55),depth*.72,.721);
    }
    for(let i=-8;i<=8;i++){
      block(i%2?'#91421e':'#b7632d',i,4.58,-2.294,.992,2.97,.15,1);
      if(i%2===0){
        block(chocolate,i,4.28,-2.07,1.8,1.72,.22);
        block('#ffeeb1',i,4.28,-1.948,1.63,1.54,.09,3);
        block(cedar,i,4.28,-1.886,.074,1.6,.08);
        block(cedar,i,4.28,-1.886,1.63,.08,.08);
      }
    }
    block(chocolate,0,3.092,-2.09,25,.28,.48,1);
    if(!cutaway)for(let i=-1;i<=1;i++){
      const x=i*(width*.34);
      block(chocolate,x,3.358,-.678,2.137,.17,.53,1);
      soft('#fff4b4',x,3.29,-.632,1.94,.15,.487,3);
      for(const s of [-1,1])pipe(chrome,x+s*.877,4.46,-.679,.046,2.17,.046,2);
    }
    if(!hero&&!cutaway)sign(word,0,3.29,-.08,3.38,.593,teal);
    if(shift>=4&&!cutaway)for(let i=0;i<15;i++){
      const a=i*.454;
      orb(i%3===0?cherry:i%3===1?gold:cream,(i-7)*width/15,3.179+.248*cos(a),.137,.138,.182,.138,3);
    }
    if(!hero){
      const z=depth*.46;
      soft('#933725',0,.012,z,5.7,.022,1.74);
      soft('#ffcb65',0,.031,z,5.57,.019,1.617);
      soft('#a7402a',0,.049,z,5.49,.019,1.52);
      label('HAPPY TRAILS',cream,0,.065,z,3.55,.724,-PI/2);
      for(const s of [-1,1])label('★',gold,s*2.175,.065,z,.499,.626,-PI/2);
    }
  }
  function roll(x,y,z,s){
    pipe(porcelain,x,y,z,s,s*.948,s,-6);
    pipe('#764022',x,y+s*.478,z,s*.387,s*.02,s*.387);
    block(cream,x,y-s*.31,z+s*.51,s*.82,s*.72,s*.029);
  }
  function plunger(x,y,z,s,progress){
    const h=.39-.13*progress;
    add('cup',cherry,x,y+s*h/2,z,.56*s,s*h,.56*s,2);
    pipe('#f4ae49',x,y+s*(h+.445),z,.095*s,.985*s,.095*s,1);
    orb(cedar,x,y+s*(h+.942),z,.139*s,.164*s,.139*s);
  }
  function sponge(x,y,z,s){
    soft('#20805b',x,y-.087*s,z,.698*s,.095*s,.463*s);
    soft('#ffca1a',x,y+.042*s,z,.722*s,.195*s,.464*s);
    for(let i=0;i<6;i++)orb('#cb7417',x+sin(i*4.1)*.23*s,y+.142*s,z+cos(i*3.45)*.107*s,.076*s,.024*s,.066*s);
  }
  function foam(t,x,y,z,s){
    for(let j=0;j<12;j++){
      const a=t*2+j*2.41,r=(.081+.07*(1+cos(j*13.42+t*5)))*s;
      orb(j%3?porcelain:'#8de5ff',x+s*.331*sin(a),y+.13*s*(1+sin(t*7+j)),z+s*.24*cos(a),r,r,r,2);
    }
  }
  function cleanTool(type,t){
    if(type==='plunge'){
      plunger(0,.839,-.844,1.05,(1+sin(t*16))*.5);
    }else if(type==='mop'){
      group(sin(t*6)*.42,.1,-.2,0,0,-.21*sin(t*6),1,()=>{
        block(teal,0,.14,0,.806,.18,.311);
        pipe('#eeb955',0,.949,0,.071,1.62,.071);
        for(let k=-5;k<=5;k++)orb(cream,k*.078,.036,.029,.125,.13,.5);
      });
    }else if(type==='tp')roll(.476,1.17+.293*sin(t*6),-.242,.493);
    else sponge(.347*sin(t*9),1.083,-.773+.12*cos(t*7),.825);
    foam(t,0,.965,-.76,1.22);
  }
  function stall(i,s,open,t,shift,task){
    const color=themes[shift][3], occupied=s.state==='occupied', dirty=s.state==='dirty'||s.state==='cleaning';
    const status=dirty?(task?'#4fdffc':gold):occupied?'#ff4436':'#45ef99';
    for(const k of [-1,1]){
      block(cedar,k*.966,1.38,-1.115,.068,2.658,2.3,1);
      block(chocolate,k*.967,1.407,.04,.071,2.793,.224,1);
      block(gold,k*.96,.139,.087,.083,.25,.226,2);
    }
    block('#713522',0,2.77,.04,2,.179,.239,1);
    soft(chocolate,0,2.806,.186,.696,.227,.118);
    soft(status,0,2.813,.252,.538,.126,.065,3);
    // Molded porcelain pedestal, cistern, recessed water and separate seat.
    soft(porcelain,0,1.093,-1.851,1.19,1.178,.564);
    soft(cream,0,1.704,-1.843,1.249,.111,.606);
    soft(chrome,-.38,1.507,-1.53,.297,.085,.087,2);
    add('cup',porcelain,0,.318,-1.023,.93,.642,1.152,2);
    add('bowl',porcelain,0,.654,-1.042,1.278,.618,1.44,2);
    add('ring',cream,0,.997,-1.031,1.27,.134,1.484,2);
    orb(dirty?'#a46522':'#55c8d8',0,.831,-1.037,.93,.125,1.05,2);
    if(dirty){
      for(let k=0;k<6;k++)orb('#a26126',.418*sin(k*4),.033,-.337+.257*cos(k),.282,.054,.188);
      if(task)cleanTool(task,t);
      else{
        for(let k=0;k<3;k++){
          const phase=(t*.922+k/3)%1;
          orb('#bbdc3c',.29*sin(t*3+k),1.02+phase*.793,-.747,.107,.219,.1);
        }
      }
    }
    if(occupied && open<.15)for(const k of [-1,1])soft('#382e32',k*.257,.106,-.132,.33,.182,.521);
    if(!dirty)roll(.73,1.17,-.77,.27);
    group(-.919,0,.035,0,open*1.515,0,1,()=>{
      block('#823a20',.909,1.449,0,1.814,2.381,.116,1);
      for(let j=0;j<6;j++)block(color,.174+j*.295,1.463,.07,.289,2.293,.061,1);
      for(const k of [-1,1]){
        block(cedar,.908,1.457+k*.899,.122,1.818,.217,.092,1);
        block('#f5b466',.908,1.5+k*.899,.177,1.797,.036,.017,1);
        for(const j of [.151,1.666])orb(gold,j,1.442+k*.899,.19,.064,.064,.049,2);
        pipe(chrome,.003,1.465+k*.768,.103,.101,.333,.104,2);
      }
      pipe(gold,.876,1.65,.141,.846,.072,.846,2,PI/2);
      pipe(occupied?'#a42a26':teal,.876,1.65,.191,.741,.057,.741,0,PI/2);
      label(String(i+1),cream,.876,1.65,.246,i===9?.465:.322,.55);
      soft(chocolate,1.59,1.046,.169,.241,.441,.098);
      orb(gold,1.593,1.079,.26,.227,.235,.197,2);
    });
  }
  function basin(s,x,z,t,washing){
    group(x,0,z,0,0,0,1,()=>{
      block(cedar,0,.42,0,1.58,.834,1.034,1);
      block('#7c3720',0,.395,.519,1.417,.643,.07,1);
      soft(gold,0,.602,.612,.401,.073,.095,2);
      soft('#efe5c6',0,.872,0,1.649,.179,1.193,2);
      add('bowl',porcelain,0,1.043,0,1.346,.327,.956,2);
      orb(s.dirty?'#936032':'#99daeb',0,1.042,0,1.012,.083,.617,2);
      pipe(chrome,0,1.343,-.419,.117,.61,.117,2);
      pipe(chrome,0,1.61,-.227,.118,.456,.118,2,PI/2);
      pipe(chrome,0,1.532,-.045,.143,.182,.143,2);
      for(const k of [-1,1])pipe(k<0?cherry:'#4184df',k*.371,1.223,-.389,.161,.152,.161,2);
      if(washing||s.cleaning){
        pipe('#77daff',0,1.264,-.045,.064,.436,.064,3);
        foam(t,0,1.129,0,.82);
      }
      if(s.dirty)for(let k=0;k<6;k++)orb('#99623c',.518*sin(k*4),1.185,.335*cos(k*4),.184,.097,.166);
    });
  }
  function towels(x,z,qty){
    group(x,0,z,0,0,0,1,()=>{
      soft(chocolate,0,.673,0,1.34,1.357,.764,1);
      soft(teal,0,.691,.353,1.234,1.245,.134);
      label('TOWELS',cream,0,1.101,.43,1.02,.265);
      block(ink,0,.682,.428,.96,.401,.046);
      for(let i=0;i<qty;i++)soft(whitePaper,0,.499+i*.035,.464,.778,.03,.211);
      if(qty)block(cream,0,.353,.553,.64,.32,.021);
    });
  }
  const whitePaper='#f8f7df';
  function door(x,z,opened){
    group(x,0,z,0,-.68,0,.85,()=>{
      block(chocolate,0,1.25,0,1.71,2.5,.158,1);
      block('#283b43',0,1.17,.103,1.456,2.29,.08);
      group(.698,0,.214,0,opened?1.15:0,0,1,()=>{
        block(cedar,-.71,1.142,0,1.42,2.272,.118,1);
        soft('#7cb9bc',-.71,1.638,.081,.984,.776,.073,2);
        block(gold,-.712,.933,.142,1.242,.114,.07,2);
      });
      sign('EXIT',0,2.557,.172,1.398,.53,cherry);
    });
  }
  function supply(symbol,t){
    if(symbol==='🧻')roll(0,0,0,.67);
    else if(symbol==='🧽')sponge(0,0,0,1);
    else if(symbol==='🧼')soft('#53d9cc',0,0,0,.79,.436,.456,2);
    else if(symbol==='🧴'){
      soft('#f8b5c2',0,0,0,.543,.68,.354);pipe(teal,0,.39,0,.27,.201,.26);
    }else if(symbol==='🪥'){
      soft(teal,0,0,0,.143,.94,.132);soft(cream,.077,.353,0,.238,.246,.155);
    }else{
      for(let i=0;i<3;i++)orb('#784228',0,.21*i-.225,0,.882-.223*i,.312,.63-.127*i);
      for(const s of [-1,1])soft(cherry,0,0,.37,.126,.879,.079,3,0,0,s*.751);
    }
  }
  return {shell,stall,basin,towels,door,supply,sign,plant,foam,plunger};
}
