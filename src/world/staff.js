import {fixtures} from './arena.js';
import {stalls,sinks,carts} from './rush.js';

// The room behind the shift board is also Beaver's dressing room.
export function staffRoom(draw,room){
  const {add,group,label}=draw;
  const block=(...p)=>add('block',...p),box=(...p)=>add('soft',...p),orb=(...p)=>add('orb',...p),tube=(...p)=>add('pipe',...p);
  const pine='#154b48',brass='#ecac47',iron='#233634',ivory='#f6e1ac',wood='#874628',red='#c83925';
  return function paint(t,locker){
    block('#bdb59d',0,-.09,2,38,.18,18,4);
    block('#214d43',0,2,-.834,27,7,.24,5);
    for(let i=-8;i<12;i++)block(i%2?'#98603c':wood,i*.742,2.92,-.652,.733,3.82,.112,1);
    block('#724226',0,.178,-.57,22,.356,.236,1);
    block(brass,0,1.414,-.539,22,.084,.14,2);
    // Wood-framed plate-glass window overlooking a stretch of highway.
    group(-.94,2.209,-.397,0,0,0,1,()=>{
      box('#492924',0,0,0,5.02,2.759,.212,1);
      for(let i=0;i<8;i++){
        const color=['#fac576','#ffcb78','#f7cb8b','#efc792','#c6bda3','#9bbabc','#83b1bc','#73a6b6'][i];
        block(color,0,-1.059+i*.305,.116,4.79,.307,.044,3);
      }
      orb('#ffec9d',-.99,.165,.16,.704,.704,.049,3);
      for(let i=0;i<8;i++)orb('#ffdfac',1.472-i*.056,.503+.064*Math.cos(i*1.03),.173,.651,.093,.073,3);
      for(let i=0;i<6;i++)orb('#a35a47',-2+i*.788,-.715,.22,.91,.835+.331*Math.sin(i*3.87),.091);
      block('#6a7842',0,-.796,.236,4.78,.766,.044);
      block('#63595a',0,-.83,.287,4.77,.204,.039);
      for(let i=-5;i<6;i++)block(ivory,i*.422,-.86,.327,.203,.021,.019);
      group(((t*.384)%5.45)-2.72,-.724,.338,0,0,0,1,()=>{
        box(red,0,0,0,.45,.13,.104);
        box(red,-.022,.089,0,.265,.095,.096);
        for(const s of [-1,1]){
          box('#365050',-.025+s*.056,.085,.047,.093,.077,.02);
          orb('#232020',s*.132,-.064,.055,.092,.092,.046);
        }
      });
      for(const x of [-2.38,-.76,.81,2.38])block(wood,x,0,.399,.088,2.47,.139,1);
      for(const y of [-1.188,1.208,.742])block(wood,0,y,.408,4.87,.093,.145,1);
      box('#ba7845',0,-1.251,.417,5.059,.153,.514,1);
    });
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=side>0?1.51+i*.916:-3.92-i*.916;
      group(x,0,.164,0,0,0,1,()=>{
        box('#142c2b',0,1.568,-.18,.957,3.072,.774,2);
        box(i%2?'#28605c':'#32716d',0,1.572,.227,.895,3.021,.109,2);
        for(let j=0;j<5;j++)for(const y of [.32,2.405]){
          box(iron,0,y+.068*j,.289,.511,.036,.039);
          box('#4b8981',0,y+.068*j+.02,.307,.523,.022,.048,2);
        }
        box(brass,0,2.091,.293,.482,.209,.04,2);
        box(iron,0,2.091,.325,.434,.163,.033);
        label(String(i+1+(side>0?0:5)),ivory,0,2.096,.346,.147,.119);
        box(iron,-.31,1.396,.303,.134,.354,.056);
        box('#cebc93',-.31,1.405,.354,.05,.205,.113,2);
        orb(brass,-.31,1.274,.358,.055,.055,.043,2);
      });
    }
    block('#532f23',-.622,.54,.215,4.267,.782,.553,1);
    box('#bc7b45',-.622,.971,.241,4.49,.123,.814,1);
    for(let i=0;i<3;i++){
      box('#f4d398',-.611+i*.471,.571,.514,.416,.544,.072,1);
      box('#603927',-.611+i*.471,.653,.566,.189,.045,.064,2);
    }
    for(let i=0;i<4;i++)box(i%2?'#fce6c3':'#9fcaca',.709,1.08+i*.091,.336,.733,.121,.416,-6,0,i*.124);
    for(let i=0;i<3;i++){
      const x=-1.756+.344*i;
      tube(i===1?red:pine,x,1.211,.34,.241,.378,.243,2);
      tube(ivory,x,1.212,.34,.249,.134,.246);
      tube('#352119',x,1.419,.344,.281,.06,.277);
    }
    room.plant(-2.33,1.3,1.15);
    group(1.597,.192,1.444,.015,-.1,.119,1,()=>{
      box(iron,0,0,0,.722,.167,.262);
      for(let i=-6;i<=6;i++)box(ivory,.052*i,-.081,.033,.062,.179,.289);
      tube('#d59643',0,1.14,0,.061,2.24,.061,1);
      tube(red,0,2.202,0,.094,.258,.094);
    });
    // Heavy ribbed rubber mat with a stitched border.
    box('#202c2a',0,.013,2.519,2.822,.031,1.96);
    box(locker?'#973429':'#30645c',0,.029,2.519,2.712,.024,1.84,-6);
    for(const s of [-1,1])block(brass,0,.045,2.519+s*.837,2.558,.005,.027);
    for(const s of [-1,1])block(brass,s*1.266,.045,2.519,.024,.005,1.698);
  };
}

// Look down the north aisle before opening. Build the visible side only,
// with the same fixtures as a shift and no live simulation in the menu.
export function morning(draw,room){
  const {hall,stall,basin,cart}=fixtures(draw,room);
  return t=>{
    hall(0);
    for(const s of stalls)if(s.side===1){
      const open=s.i===4||s.i===7||s.i===9;
      stall(s,null,open?1:0,false,0,t);
    }
    for(const s of sinks)if(s.side===-1)basin(s,null,false,0);
    cart(carts[0]);
  };
}

// A quick wrist flick on tap. The handle stays anchored in the model's paw.
export function onDuty(draw,actors,t,gear,angle=0,portrait=false,beat=2,aim=0,x=0,z=2.52){
  const {sin,cos,PI}=Math;
  const salute=beat<.82?sin(PI*beat/.82)**2:0;
  const wink=beat<.64?Math.min(1,sin(PI*beat/.64)**2*1.65):0;
  const sway=sin(t*1.68),tilt=-.201-.036*sway+.147*salute;
  const hand=[.679+.022*sway,.946+.028*sway-.039*salute,.401];
  const pose={hand,side:1,hip:[-.452,.663,.282],step:0,pace:0,keys:.09*sway,
    nod:.017-.09*salute,look:.058+aim*.105-.26*salute,tilt:.036*sway+.096*salute,
    expression:{grin:.62+.38*salute,gaze:.008*aim+.004-.025*salute+.004*sin(t*1.18),wink,lift:.021*salute}};
  draw.character(null,()=>draw.group(x,.015+.006*cos(t*2.44),z,0,angle-.26+.024*sin(t*.74),-.029,1,()=>{
    actors.beaver(t,gear,'idle',false,()=>{
      draw.group(...hand,0,0,tilt,portrait?.88:1,()=>{
        const tube=(color,y,w,h,finish=0)=>draw.add('pipe',color,0,y,0,w,h,w,finish);
        tube('#edb061',.203,.094,1.109,1);
        tube('#12504c',-.071,.114,.444,-4);
        for(const y of [-.295,.142,.669])tube('#ffbc3b',y,.124,.041,2);
        for(const y of [-.231,-.192,-.153])tube('#0e3534',y,.118,.022,-4);
        draw.add('cup','#e03723',0,.817,0,.574,.387,.574,-4,PI);
        tube('#aa251b',.997,.614,.073,-4);
        tube('#f85532',.962,.61,.021);
        tube('#6d1a1b',1.036,.522,.01);
        // On tap a roll pops out of the upturned plunger and falls back in.
        if(beat>0&&beat<.82){
          const u=beat/.82,arc=4*u*(1-u);
          draw.group(-.091*arc,.866+.408*arc,0,PI*u*2,1.04*arc,PI*.46,Math.min(.86,arc*2.5),()=>{
            tube('#fff5da',0,.359,.303,-6);
            for(const s of [-1,1]){
              tube('#a66a37',s*.152,.15,.007);
              tube('#482818',s*.157,.118,.007);
            }
          });
        }
      });
      return {axis:[-sin(tilt),cos(tilt),0]};
    },pose);
  }));
}
