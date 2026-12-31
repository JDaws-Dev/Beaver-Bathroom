import { dryerMesh } from './dryer-mesh.js';
import { signMesh } from './sign-mesh.js';
// WebGL 2 model batches. World axes are X across, Y up and Z toward the player.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in mat4 model;
layout(location=6) in vec4 paint;
uniform mat4 camera, light;
out vec3 pos,n,local,meters;
flat out vec4 tint;
flat out float actor;
out vec4 shade;
void main(){
  vec4 p=model*vec4(point,1.);
  mat3 m=mat3(model);
  vec3 squares=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  n=normalize(m*(normal/max(squares,vec3(.0000001))));
  pos=p.xyz;local=point;meters=point*sqrt(squares);tint=paint;
  actor=floor((paint.w+8.)/128.);
  tint.w-=actor*128.;
  shade=light*vec4(pos+n*.012,1.);
  gl_Position=camera*p;
}`;
const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow shadows;
uniform sampler2D labels;
uniform vec3 eye;
uniform bool indoor, poster;
uniform vec2 attendant;
uniform sampler2D reflection;
uniform vec2 viewport;
uniform float mirrorClip;
uniform bool hasMirror;
uniform int wetCount;
uniform vec4 wetTiles[11];
flat in vec4 tint;
flat in float actor;
in vec4 shade;
in vec3 pos,n,local,meters;
uniform sampler2D fibers;
out vec4 pixel;
// Four periodic bands of noise, prefiltered once for all viewing distances.
vec4 detail(vec2 p){return texture(fibers,p)-.5;}
float grain(vec3 p){
  vec2 uv=vec2(p.x+p.z,p.y);
  vec4 swirl=detail(uv*vec2(.61,.27));
  float u=uv.x+.056*swirl.r+.016*swirl.g+.009*sin(uv.y*3.+uv.x*2.);
  vec4 streaks=detail(vec2(u*2.6,uv.y*.24));
  return 1.+.21*streaks.r+.19*streaks.g+.24*streaks.b+.12*streaks.a
     +.056*sin(u*105.+4.*swirl.r)+.033*sin(u*243.+streaks.g*6.);
}
float weave(float u){
  return sin(6.283*u)*(1.-smoothstep(.15,.49,fwidth(u)));
}
void main(){
  if(mirrorClip!=0. && (pos.z-abs(mirrorClip))*sign(mirrorClip)<.01)discard;
  if(indoor && mirrorClip==0. && actor>1.){
    // Use one coverage value for the entire traveler, including eyes, ears and hat.
    // Never slice the model at the near plane or apply this to a reflection.
    float coverage=(actor-2.)/64.;
    if(coverage<1. && coverage<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
  }
  if(indoor && !poster && mirrorClip==0. && actor==0. && pos.y>.03){
    // Only cut scenery between the shoulder and the lens. Whole-bay culling
    // used to leave gaps in the row of sinks when walking alongside them.
    vec2 rel=pos.xz-attendant, boom=eye.xz-attendant;
    float t=dot(rel,boom)/max(.001,dot(boom,boom));
    if(t>.01 && (abs(pos.z-8.)>8.51 || (abs(pos.z-8.)<1.33 && abs(pos.x)>2.1) || abs(pos.x)>15.96)){
      float radius=length(rel-boom*clamp(t,0.,1.));
      float edge=radius-(.99+.59*min(t,1.));
      float fade=smoothstep(-.16,.15,edge);
      if(fade<.999 && fade<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
    }
  }
  vec3 N=normalize(n), V=normalize(eye-pos);
  vec3 L=normalize(vec3(-.52,1.,.56));
  float mode=tint.a;
  vec3 col=tint.rgb;
  if(mode>=10.){
    float cell=mode-10.;
    vec2 uv=(vec2(mod(cell,4.),floor(cell/4.))+vec2(.5+local.x,.5-local.y))/vec2(4.,16.);
    if(cell<10. || cell==20. || cell==21. || cell==26. || cell==29. || (cell>=32. && cell<46.))
      uv.x+=(.219-1.)*local.x/4.;
    vec4 tex=texture(labels,uv,-.76);
    if(tex.a<.44)discard;
    col*=mix(vec3(.87),vec3(1.),tex.a);
  }
  vec2 face=vec2(meters.x+.73*meters.z,meters.y+.19*meters.z);
  if(mode==1.) {
    col*=grain(meters+vec3(tint.r*.35,0.,0.));
    col*=1.-.22*(1.-smoothstep(.0,.095,pos.y));
  }
  if(mode<0.){
    vec3 base=col;
    vec4 nap=detail(face*2.21);
    if(mode==-1.){
      // Comb fibers outward along the cheeks and down the back.
      float axis=face.x+.22*face.y*sign(face.x)*smoothstep(.0,.21,abs(face.x))+.003*nap.g;
      vec4 fur=detail(vec2(axis*3.6,face.y*1.46));
      vec4 hair=detail(vec2((axis+.17*face.y)*1.43,face.y*.57));
      col*=1.+.11*nap.r+.1*nap.g+.27*fur.b+.34*hair.a+.19*nap.a+.15*hair.b;
      col*=.91+.15*smoothstep(-.44,.16,local.y);
      N=normalize(N+vec3(.018*fur.g,.026*fur.b,.018*fur.a));
    }else if(mode==-2.){
      float rib=face.x*41.,loop=face.y*61.+.24*weave(rib);
      col*=1.+.116*weave(rib)+.105*weave(loop)+.26*nap.b+.17*nap.a+.1*nap.g;
    }else if(mode==-3.){
      float twill=weave((face.x-.57*face.y)*111.);
      col*=1.+.087*twill+.21*nap.b+.24*nap.a+.14*nap.r;
      col+=vec3(.042,.051,.054)*smoothstep(.33,.5,max(abs(local.x),abs(local.y)));
    }else if(mode==-4.){
      col*=.99+.19*nap.r+.19*nap.g+.16*nap.a+.23*nap.b;
      col+=vec3(.069,.042,.019)*smoothstep(.35,.5,abs(local.y));
    }else if(mode==-5.){
      vec2 check=abs(fract(face*7.)-.5);
      col*=1.-.27*float(check.x<.21)-.25*float(check.y<.21)+.26*nap.b+.12*nap.a;
      col+=vec3(.19,.139,.09)*(1.-smoothstep(.004,.035,min(check.x,check.y)));
    }else col*=1.+.19*nap.g+.29*nap.b+.28*nap.a;
    if(mode==-1.)col=mix(base,col,.105);
    else if(mode==-5.)col=mix(base,col,.56);
    else if(mode!=-2.)col=mix(base,col,.245);
    if(mode==-2.)col=mix(base,col,.52);
  }
  if(mode==2.5){
    if(local.y<.138)col=vec3(1.,.666,.041);
    if(local.y<.051)col=vec3(.124,.169,.154);
  }
  if(mode==2.){
    vec4 brush=detail(vec2(face.x*.85,face.y*6.));
    col*=1.+.104*brush.g+.135*brush.b;
    if(col.b>=.87*col.r&&col.r<.81)col*=.914+.18*smoothstep(.26,.45,abs(N.y));
  }
  if(mode==6.){
    vec2 uv=fract(vec2(local.x*4.+local.y*7.,local.x*4.-local.y*7.));
    float line=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    vec4 hide=detail(face*2.72);
    col*=mix(.66,1.13,smoothstep(.01,.113,line))+.16*hide.b+.18*hide.a+.12*hide.g;
    col+=.059*(1.-smoothstep(.036,.103,abs(line-.126)));
  }
  if(mode==4. || mode==5.){
    vec2 st=mode==4. ? pos.xz : (abs(N.x)>.5 ? pos.zy : pos.xy);
    st*=mode==4. ? 1.16 : 1.85;
    vec2 f=fract(st);
    vec2 edge=min(f,1.-f);
    float a=min(edge.x,edge.y);
    float tile=mod(floor(st.x)+floor(st.y),2.);
    float vary=fract(sin(dot(floor(st),vec2(17.17,51.1)))*351.);
    if(mode==4.)col=mix(col,vec3(.99,.905,.715),tile);
    vec4 glaze=detail(st*.49);
    col*=.96+vary*.07+.106*glaze.r+.055*glaze.b;
    col*=1.+.11*smoothstep(.005,.017,a)*(1.-smoothstep(.018,.033,a));
    col*=.74+.26*smoothstep(.006,.026,a);
    col+=.12*(1.-smoothstep(.014,.045,a))*smoothstep(.48,.52,f.y);
    if(mode==4.) {
      col*=.72+.28*smoothstep(-.2,.85,pos.z);
      col*=1.-.13*smoothstep(3.7,8.0,abs(pos.x));
    }
  }
  if(mode==7.){
    vec2 t=pos.xz*vec2(.85,1.27);
    vec2 e=abs(fract(t)-.5);
    float seam=smoothstep(.479,.499,max(e.x,e.y));
    float tone=fract(sin(dot(floor(t),vec2(53.3,31.7)))*132.);
    vec4 clay=detail(pos.xz*.52);
    vec4 fleck=detail(pos.xz*1.72+clay.rg*.05);
    float limestone=clay.r*.146+clay.g*.071+clay.b*.067+fleck.b*.048+fleck.a*.043;
    col*=.95+tone*.104+limestone-.29*seam;
    col+=vec3(.049,.039,.027)*smoothstep(.439,.473,max(e.x,e.y))*(1.-seam);
    col*=.81+.19*smoothstep(0.,.65,min(abs(pos.z+1.),abs(pos.z-17.)));
    float trim=abs(abs(pos.z-8.)-7.3);
    if(trim<.18 || abs(abs(pos.x)-11.77)<.18)col*=vec3(.52,.445,.4);
    if(trim<.027)col*=1.53;
    col*=.70+.30*smoothstep(0.,1.15,9.-abs(pos.z-8.));
    vec2 bd=abs(vec2(abs(pos.x)-6.03,pos.z-8.))-vec2(3.87,1.28);
    col*=.62+.38*smoothstep(0.,.65,max(bd.x,bd.y));
  }
  if(mode==8.){
    vec2 stone=vec2(pos.x+.61*pos.y,pos.z+.9*pos.y);
    vec4 veins=detail(stone*vec2(.35,.64));
    vec4 fleck=detail(stone*1.39+.18*veins.rg);
    col*=.96+.22*veins.r+.28*fleck.g+.32*fleck.b+.34*fleck.a;
    col+=vec3(.114,.092,.061)*smoothstep(.0,.029,abs(veins.r+.19*veins.g));
    col*=1.-.19*(1.-smoothstep(.01,.035,abs(veins.r+.19*veins.g)));
  }
  if(mode==9.){
    vec3 R=reflect(-V,N);
    col=mix(vec3(.31,.42,.43),vec3(.87,.94,.94),smoothstep(-.35,.84,R.y));
    col+=.22*smoothstep(.85,1.,sin(8.*R.x+R.y*4.));
  }
  vec3 uv=shade.xyz*.5+.5;
  float vis=1.;
  if(all(lessThan(abs(shade.xy),vec2(.997)))){
    uv.z-=.0011;
    vec2 d=vec2(.00052,.00052);
    vis=.25*(texture(shadows,uv+vec3(d,0.))+texture(shadows,uv-vec3(d,0.))+
      texture(shadows,uv+vec3(d.x,-d.y,0.))+texture(shadows,uv+vec3(-d.x,d.y,0.)));
  }
  float diff=max(0.,dot(N,L));
  float fres=pow(1.-max(0.,dot(N,V)),3.);
  vec3 ambient=mix(vec3(.66,.425,.322),vec3(.74,.8,.85),N.y*.5+.5);
  float sun=.13+.87*vis;
  float spec=pow(max(0.,dot(normalize(L+V),N)),mode==2.?64.:33.);
  vec3 rgb=col*(ambient+vec3(.45,.39,.27)*diff*sun);
  rgb+=vec3(1.,.91,.7)*spec*(mode==2.? .75 : .085)*sun;
  rgb+=vec3(1.,.72,.43)*fres*.19*max(0.,N.y+.15);
  if(mode==2.)rgb+=.095*fres+.13*smoothstep(.66,.88,reflect(-V,N).y);
  if(mode==-1.)rgb+=pow(1.-max(0.,dot(N,V)),2.3)*vec3(.112,.081,.049)*(.62+.38*N.y);
  if(mode==-2.||mode==-3.||mode==-5.)rgb+=vec3(.067,.072,.082)*fres;
  if(mode==3.)rgb=col*1.19;
  // The casting preview uses a warm stepped key light and a plum ink edge.
  if(mode==9.5){
    float key=dot(N,normalize(vec3(-.54,.86,.69)));
    float band=.68+.23*smoothstep(-.10,-.054,key)+.14*smoothstep(.59,.63,key);
    rgb=col*band+vec3(.046,.012,.026)*(1.-smoothstep(-.1,.1,key));
    rgb+=vec3(.12,.08,.038)*pow(max(0.,dot(N,normalize(vec3(.81,.25,-.46)))),3.);
    float ink=smoothstep(.105,.174,max(0.,dot(N,V)));
    rgb=mix(vec3(.113,.055,.085)+col*.11,rgb,ink);
  }
  if(mode>=10.)rgb=mix(col,rgb,.28);
  if(indoor){
    vec2 grid=abs(fract(vec2(pos.x/5.36,(pos.z-8.)/4.)+.5)-.5);
    float pool=exp(-dot(grid,grid)*5.);
    if(mode!=3. && mode<10.)rgb*=vec3(1.01,.995,.965)*(.98+.14*pool);
    if(mode==7.||mode==8.){
      rgb*=.835;
      vec3 r=reflect(-V,N);
      vec2 spot=pos.xz+r.xz*(4.71-pos.y)/max(.05,r.y);
      vec2 f=abs(fract(vec2(spot.x/5.36,(spot.y-8.)/4.)+.5)-.5);
      rgb+=vec3(.10,.10,.097)*(1.-smoothstep(.05,.34,max(f.x*.67,f.y)))*(.38+fres);
      if(mode==7. && wetCount>0){
        // Thin water on the existing tile. Keep the grout visible through
        // the mop strokes and catch the fluorescent lights as the lens moves.
        float film=0.;
        for(int i=0;i<wetCount;i++){
          vec4 tileData=wetTiles[i];
          vec2 q=(pos.xz-tileData.xy)*tileData.z;
          float d=length(q)+.035*sin(q.x*18.+q.y*3.)+.037*sin(q.y*23.);
          film=max(film,(1.-smoothstep(.87,1.07,d))*tileData.w);
        }
        float streak=pow(.5+.5*cos(53.*pos.x+5.*sin(pos.z*2.6)),8.);
        float lamp=1.-smoothstep(.073,.119,max(f.x*.49,f.y));
        vec3 glaze=rgb*vec3(.70,.81,.87)+vec3(.04,.075,.112)+.31*lamp+.075*streak;
        rgb=mix(rgb,glaze,film);
      }
    }
    if(mode==9.){
      rgb=col;
      if(hasMirror && mirrorClip==0. && abs(N.z)>.9){
        vec3 room=texture(reflection,gl_FragCoord.xy/viewport).rgb;
        rgb=mix(room*vec3(.87,.95,1.),col,.22+.18*fres);
      }
    }
    if(mode<10. && mode!=3.)rgb-=.43*max(vec3(0.),rgb-.91);
    rgb=mix(rgb,vec3(.82,.79,.72),.19*smoothstep(7.,30.,length(eye-pos)));
  }
  if(poster){
    // Cooler fill from the counter lights and a warm rim on the cap.
    float rim=pow(1.-max(0.,dot(N,V)),1.95);
    float edge=max(0.,dot(N,normalize(vec3(-.9,.64,-.42))));
    vec3 bounce=vec3(.34,.65,.8)*max(0.,dot(N,vec3(.86,.22,-.18)));
    if(actor>0.){
      rgb*=vec3(1.13,1.095,1.08);
      rgb+=col*.13*(1.-vis)+bounce*(.055+.42*rim);
      rgb+=vec3(1.,.65,.26)*edge*(.096+.82*rim);
      rgb+=vec3(.99,.94,.76)*pow(max(0.,dot(N,normalize(vec3(-.37,.56,.7)))),24.)*.068;
    }else{
      float depth=smoothstep(4.,26.,length(eye-pos));
      rgb=mix(rgb,vec3(.28,.56,.62),.24*depth);
      rgb+=bounce*.12*rim;
      if(mode==7.){
        vec2 boot=pos.xz-attendant;
        rgb*=1.-.55*exp(-3.2*dot(boot,boot));
        vec3 ray=reflect(-V,N);
        vec2 spot=pos.xz+ray.xz*(4.71-pos.y)/max(.05,ray.y);
        vec2 panel=abs(fract(vec2(spot.x/5.36,spot.y/4.)+.5)-.5);
        float shine=1.-smoothstep(.076,.22,max(panel.x*.46,panel.y));
        rgb+=vec3(.105,.15,.16)*shine*(.37+fres);
      }
    }
  }
  pixel=vec4(rgb,1.);
}`;

const {sin,cos,PI}=Math;
const identity=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function transform(parent,x,y,z,rx,ry,rz,sx,sy,sz){
  const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz);
  const m=[c*e+d*b*f,a*f,-d*e+c*b*f,0, -c*f+d*b*e,a*e,d*f+c*b*e,0,
    d*a,-b,c*a,0, x,y,z,1];
  const scale=[sx,sy,sz,1];
  for(let i=0;i<4;i++){
    const j=i*4, u=m[j],v=m[j+1],w=m[j+2];
    for(let k=0;k<3;k++)m[j+k]=(parent[k]*u+parent[k+4]*v+parent[k+8]*w+(i===3?parent[k+12]:0))*scale[i];
  }
  return m;
}

// A single perspective transform is shared by the GPU and the projected hit areas.
export function camera(width,height,focus,pitch,yaw,distance,span,shiftX=0,shiftY=0,ortho=false){
  const right=[cos(yaw),0,-sin(yaw)];
  const back=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)];
  const eye=focus.map((v,i)=>v+back[i]*distance);
  const mat=new Float32Array(16);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  for(let i=0;i<4;i++){
    const axis=v=>i===3 ? -dot(v,eye) : v[i];
    const w=ortho ? +(i===3) : -axis(back);
    const scale=2*(ortho?1:distance)/span;
    mat[i*4]=axis(right)*scale+shiftX*w;
    mat[i*4+1]=axis(up)*scale*width/height+shiftY*w;
    mat[i*4+2]=ortho ? -axis(back)/40-w : 1.002*w-(i===3?.2:0);
    mat[i*4+3]=w;
  }
  function project(x,y,z){
    const mult=i=>mat[i]*x+mat[i+4]*y+mat[i+8]*z+mat[i+12];
    const k=mult(3);
    return [(1+mult(0)/k)*width/2,(1-mult(1)/k)*height/2];
  }
  function ray(x,y){
    const dx=2*x/width-1-shiftX, dy=1-2*y/height-shiftY;
    return back.map((v,i)=>-v*distance+(right[i]*dx+up[i]*dy*height/width)*span/2);
  }
  function floor(x,y){
    const dir=ray(x,y);
    return [eye[0]-dir[0]*eye[1]/dir[1],eye[2]-dir[2]*eye[1]/dir[1]];
  }
  return {mat,eye,project,floor,ray};
}

function surface(cols,rows,fn){
  const vertices=[],indices=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    vertices.push(...fn(i/cols,j/rows,i,j));
    const k=j*(cols+1)+i;
    if(i&&j)indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
  }
  return {vertices,indices};
}
function lathe(profile,segments=24){
  return surface(segments,profile.length-1,(u,v,i,j)=>{
    const [r,h]=profile[j], [r1,h1]=profile[Math.max(j-1,0)], [r2,h2]=profile[Math.min(j+1,profile.length-1)];
    const c=cos(u*2*PI),s=sin(u*2*PI),dr=r2-r1,dh=h2-h1;
    return [r*c,h,r*s,c*dh,-dr,s*dh];
  });
}
// Cross sections with independent width, depth and forward offset. The normals
// follow both the outline and the curve along the length of the mesh.
function sculpt(sections,segments=20){
  return surface(segments,sections.length-1,(u,v,i,j)=>{
    const [y,w,d,z=0]=sections[j],a=u*2*PI,c=cos(a),s=sin(a);
    const [y0,w0,d0,z0=0]=sections[Math.max(j-1,0)];
    const [y1,w1,d1,z1=0]=sections[Math.min(j+1,sections.length-1)];
    const nx=s*d,nz=c*w;
    return [s*w,y,z+c*d,nx*(y1-y0),-nx*s*(w1-w0)-nz*(c*(d1-d0)+z1-z0),nz*(y1-y0)];
  });
}
function box(radius){
  const vertices=[], indices=[];
  const edge=[-.5,-.5+radius,.5-radius,.5];
  for(let side=0;side<6;side++){
    const mesh=surface(3,3,(_,__,i,j)=>{
      const p=[],k=side%3;
      p[k]=side<3?.5:-.5;p[(k+1)%3]=edge[i];p[(k+2)%3]=edge[j];
      const core=p.map(a=>Math.min(.5-radius,Math.max(radius-.5,a)));
      const delta=p.map((a,l)=>a-core[l]),length=Math.hypot(...delta);
      return [...core.map((a,l)=>a+delta[l]*radius/length),...delta];
    });
    indices.push(...mesh.indices.map(i=>i+vertices.length/6));
    vertices.push(...mesh.vertices);
  }
  return {vertices,indices};
}
const palette=new Map();
function rgb(color){
  if(!palette.has(color)){
    const hex=parseInt(color.replace('#',''),16);
    palette.set(color,[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255]);
  }
  return palette.get(color);
}

export function renderer(canvas, gl){
  function program(vs,fs){
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    return p;
  }
  const depth=program(vertex,'#version 300 es\nprecision highp float;void main(){}');
  const main=program(vertex,fragment);
  const loc=(p,k)=>gl.getUniformLocation(p,k);
  const batches={};
  function geometry(key,{vertices,indices}){
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    function buffer(type,data){
      const b=gl.createBuffer();
      gl.bindBuffer(type,b);
      if(data)gl.bufferData(type,data,gl.STATIC_DRAW);
      return b;
    }
    buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
    function attr(i,size,stride,offset,divisor){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride,offset);
      gl.vertexAttribDivisor(i,divisor);
    }
    attr(0,3,24,0,0);attr(1,3,24,12,0);
    const instance=buffer(gl.ARRAY_BUFFER);
    for(let i=0;i<5;i++)attr(i+2,4,80,i*16,1);
    batches[key]={vao,instance,length:indices.length,data:new Float32Array(20*2048),count:0};
  }
  geometry('sign',signMesh());
  geometry('dryer',dryerMesh());
  geometry('block',box(.034));
  geometry('soft',box(.16));
  geometry('ceiling',box(.01));
  geometry('face',sculpt([[-.5,.04,.06,.1],[-.46,.25,.29,.093],[-.37,.379,.412,.05],[-.22,.454,.481,.017],[-.083,.5,.508],[.09,.489,.483],[.28,.46,.435,-.019],[.421,.337,.338,-.033],[.5,.03,.03,-.02]]));
  geometry('shirt',sculpt([[-.5,.05,.05],[-.489,.429,.44,.04],[-.42,.454,.466,.039],[-.28,.444,.471,.028],[.016,.469,.501],[.21,.496,.485],[.327,.5,.436],[.395,.425,.38],[.486,.209,.292],[.5,.03,.03]]));
  geometry('tail',sculpt([[-.5,.019,.015],[-.46,.29,.384],[-.36,.451,.476],[-.2,.5,.498],[.05,.464,.465],[.28,.291,.445],[.48,.229,.381],[.5,.03,.03]]));
  geometry('sprayer',lathe([[0,-.5],[.43,-.5],[.5,-.45],[.5,-.08],[.461,.017],[.284,.175],[.23,.25],[.23,.49],[0,.5]]));
  geometry('crown',sculpt([[-.5,.49,.49],[-.38,.5,.5],[-.08,.48,.485],[.194,.397,.426,-.031],[.395,.26,.314,-.054],[.5,.018,.019,-.07]]));
  geometry('trouser',sculpt([[-.5,.36,.365,.022],[-.467,.48,.483],[-.398,.447,.453],[-.344,.47,.467],[-.249,.44,.436],[-.013,.426,.414,-.015],[.18,.459,.445,-.014],[.36,.451,.46],[.47,.48,.454],[.5,.417,.422]],16));
  geometry('chin',sculpt([[-.5,.07,.125,.213],[-.441,.283,.282,.169],[-.276,.398,.403,.065],[-.036,.493,.508],[.269,.475,.458,-.022],[.436,.312,.268,-.028],[.5,.02,.02]],16));
  geometry('beaverHead',sculpt([[-.5,.048,.075,.011],[-.454,.267,.332,.047],[-.343,.439,.398,.048],[-.164,.509,.498,.009],[.062,.459,.476,-.003],[.231,.432,.434,-.012],[.367,.319,.352,-.033],[.463,.172,.224,-.036],[.5,.04,.044]],32));
  const ruff=sculpt([[-.5,.028,.059,.01],[-.454,.266,.299,.061],[-.35,.419,.4,.065],[-.19,.499,.463,.045],[-.067,.497,.484,.013],[.088,.461,.469,.0],[.221,.423,.429,-.012],[.333,.36,.357,-.022],[.455,.181,.2,-.012],[.5,.019,.022]],36);
  // Short tapered tufts anchored to the sculpt, swept back along the cheeks.
  // Their normals follow the coat so the silhouette catches light as it turns.
  let strandSeed=827;
  const random=()=>((strandSeed=Math.imul(1664525,strandSeed)+1013904223)>>>0)/4294967296;
  for(let i=0;i<290;i++){
    const a=random()*2*PI, ring=1+random()*7.2, row=Math.floor(ring);
    const base=row*37*6;
    const span=k=>ruff.vertices[k]+(ruff.vertices[k+37*6]-ruff.vertices[k])*(ring-row);
    const x=span(base+9*6)*sin(a),y=span(base+1),z=span(base+9*6+2)+(span(base+2)-span(base+9*6+2))*cos(a);
    const length=.009+random()*.012, spread=.002+random()*.003;
    const k=ruff.vertices.length/6;
    for(const side of [-1,1,0]){
      const bend=side?0:length;
      ruff.vertices.push(x+side*spread*cos(a)+sin(a)*bend*.59,y-bend,
        z-side*spread*sin(a)+(cos(a)*.36-.23)*bend,sin(a),y*2+.09*(random()-.5),cos(a));
    }
    ruff.indices.push(k,k+1,k+2);
  }
  geometry('ruff',ruff);
  // A smile follows the round jaw, with the corners lifted above the incisors.
  geometry('grin',surface(36,10,(u,v)=>{
    const x=u*2-1,span=1-x*x;
    return [.5*x,.45*x*x+(.5-v)*Math.pow(span,.65),.5-x*x*.74+.09*sin(v*PI)*span,x*.57,.14-v*.24,1];
  }));
  geometry('jaw',sculpt([[-.5,.036,.063],[-.45,.21,.228],[-.36,.345,.345],[-.21,.444,.449],
    [-.05,.491,.495],[.14,.48,.479],[.37,.327,.312],[.5,.025,.025]],40));
  geometry('incisor',sculpt([[-.5,.26,.18,.035],[-.46,.43,.39,.021],[-.39,.49,.47,.008],
    [-.19,.5,.5],[.38,.483,.489,-.075],[.49,.408,.32,-.09],[.5,.09,.07]],28));
  geometry('ear',sculpt([[-.5,.114,.144],[-.378,.436,.39],[-.249,.491,.445],[-.075,.438,.38],[.165,.305,.287],[.383,.158,.197],[.474,.087,.123],[.5,.019,.028]],24));
  geometry('snout',sculpt([[-.5,.032,.02],[-.431,.24,.301],[-.336,.359,.438],[-.101,.478,.491],[.19,.5,.44],[.361,.43,.343],[.479,.294,.189],[.5,.029,.029]],24));
  geometry('workshirt',sculpt([[-.5,.05,.04],[-.479,.408,.426,.024],[-.396,.451,.471,.036],[-.332,.445,.462,.037],[-.214,.488,.512,.058],[-.03,.496,.499,.039],[.146,.462,.46],[.352,.445,.394,-.028],[.414,.379,.323,-.026],[.5,.15,.144]],32));
  // Tapered handlebars curl upward at the tip. Mirror one mesh across the face.
  geometry('whisker',surface(16,22,(u,v)=>{
    const a=u*2*PI, c=cos(a),s=sin(a);
    const y=.06*sin(v*PI*2)-.02*v+.215*v**5;
    const z=-.44*v**1.7;
    const r=.012+.51*Math.pow(Math.max(0,sin(v**.61*PI)),.66);
    const dr=.51*.66*PI*.61*Math.pow(Math.max(.002,v),-.39)*cos(v**.61*PI)*Math.pow(Math.max(.001,sin(v**.61*PI)),-.34);
    return [v,y+c*r,z+s*r,-dr-c*(.12*PI*cos(v*PI*2)-.02+1.075*v**4)+s*.748*v**.7,c,s];
  }));
  geometry('brim',surface(36,12,(u,v)=>{
    const a=2*PI*u,b=PI*(v-.5),x=sin(a)*cos(b),z=cos(a)*cos(b);
    return [x*.5,.195*sin(b)-.44*x*x-.11*z,z*.5,x+.34*x*sin(b),sin(b),z+.05*sin(b)];
  }));
  function sphere(u,v){
    const a=u*PI*2,b=(v-.5)*PI;
    const p=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
    return [...p.map(x=>x*.5),...p];
  }
  geometry('orb',surface(20,14,sphere));
  const tube=[[0,-.5],[.46,-.5],[.5,-.47],[.5,.47],[.46,.5],[0,.5]];
  geometry('pipe',lathe(tube));
  geometry('thinPipe',lathe(tube,12));
  geometry('cone',lathe([[0,-.5],[.47,-.5],[.5,-.45],[.09,.47],[0,.5]]));
  geometry('bowl',lathe([[0,-.5],[.25,-.5],[.39,-.3],[.5,.32],[.5,.46],[.47,.5],[.41,.48],[.38,.32],[.23,-.18],[0,-.23]],36));
  // The same profile and smooth normals as a full-size sphere, but kept
  // inexpensive for small water droplets and clusters of foam.
  geometry('bead',surface(10,7,sphere));
  // Level surface with a rounded meniscus. Overlapping liquid samples
  // share a flat normal so the reflected ceiling runs across the whole pool.
  geometry('film',surface(12,2,(u,v)=>{
    const a=2*PI*u,r=v===0?0:v===.5?.435:.5;
    return [sin(a)*r,v===1?-.4:.5,cos(a)*r,0,1,0];
  }));
  geometry('ripple',surface(28,5,(u,v)=>{
    const a=u*PI*2,b=v*PI*2,r=.488+.012*cos(b);
    return [cos(a)*r,.5*sin(b),sin(a)*r,cos(a)*cos(b),sin(b),sin(a)*cos(b)];
  }));
  geometry('ring',surface(32,10,(u,v)=>{
    const a=u*PI*2,b=v*PI*2,r=.425+.075*cos(b);
    return [cos(a)*r,.5*sin(b),sin(a)*r,cos(a)*cos(b),sin(b),sin(a)*cos(b)];
  }));
  geometry('cup',lathe([[0,-.5],[.5,-.5],[.5,-.38],[.43,-.32],[.39,.01],[.29,.21],[.15,.29],[.15,.5],[0,.5]]));
  geometry('text',surface(1,1,(u,v)=>[u-.5,v-.5,0,0,0,1]));

  const tex=gl.createTexture(),fb=gl.createFramebuffer(),size=1536;
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  function param(key,val){gl.texParameteri(gl.TEXTURE_2D,key,val);}
  param(gl.TEXTURE_MIN_FILTER,gl.LINEAR);param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  param(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth target');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  const atlas=document.createElement('canvas');
  atlas.width=2048;atlas.height=2048;
  const ctx=atlas.getContext('2d');
  const words=['1','2','3','4','5','6','7','8','9','10','RESTROOMS','TOWELS','EXIT','KEEP IT CLEAN','LUNCH RUSH','BUS PARKING','INSPECTION','BBQ FEST','FINALS','BEAVER','B','★','VIP','SUPPLIES','STAFF','WASH','IN','FRESH','BLITZ','82','SPEED CLEAN','HAPPY TRAILS',...Array.from({length:14},(_,i)=>String(i+11)),'01 – 12','13 – 24','NORTH','SOUTH','WASH HANDS','PAPER','SERVICE','THANK YOU','SOAP','WASTE','CLEANING','WAY OUT','HANK','EMPTY','WET FLOOR','DRY'];
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
  words.forEach((word,i)=>{
    ctx.save();ctx.translate((i%4+.5)*512,(Math.floor(i/4)+.5)*128);
    if(word==='WET FLOOR'){
      // One atlas cell printed on both panels. Draw in square decal coordinates.
      ctx.scale(1,.25);
      ctx.font='1000 77px sans-serif';
      ctx.fillText('CAUTION',0,-196,476);
      ctx.fillText(word,0,199,476);
      ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#fff';ctx.lineWidth=20;
      ctx.stroke(new Path2D('M0 -137 L-166 134 H166 Z'));
      ctx.beginPath();ctx.arc(-32,-23,23,0,Math.PI*2);ctx.fill();
      ctx.lineWidth=22;
      ctx.stroke(new Path2D('M-24 14 L16 70 L47 27 L89 48 M16 70 L-35 62 L-75 86 M-56 41 L-24 14 L26 7 L41 -12'));
      ctx.restore();return;
    }
    ctx.font='900 110px Georgia, serif';
    ctx.scale((word.length<=2?104:476)/ctx.measureText(word).width,1);
    ctx.fillText(word,0,6);ctx.restore();
  });
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(loc(main,'labels'),1);gl.uniform1i(loc(main,'shadows'),0);
  gl.enable(gl.DEPTH_TEST);
  // Both mirror rows share one plane per aisle. Use a small color pass with a
  // reflected camera and clip away geometry on the far side of the glass.
  const mirror=gl.createFramebuffer(),glass=gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D,glass);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,512,384);
  param(gl.TEXTURE_MIN_FILTER,gl.LINEAR);param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirror);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,glass,0);
  const zBuffer=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,zBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,512,384);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zBuffer);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.uniform1i(loc(main,'reflection'),2);

  // Independent noise octaves packed into one 256 KB base level with mipmaps.
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  const noise=new Uint8Array(256*256*4);
  let seed=10473;
  [4,14,61,256].forEach((count,band)=>{
    const field=Float32Array.from({length:count*count},()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const sample=(x,y)=>field[(y%count)*count+x%count];
    const lerp=(a,b,v)=>a+(b-a)*v*v*(3-2*v);
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const u=i*count/256,v=j*count/256,x=u|0,y=v|0;
      noise[4*(256*j+i)+band]=255*lerp(lerp(sample(x,y),sample(x+1,y),u-x),
        lerp(sample(x,y+1),sample(x+1,y+1),u-x),v-y);
    }
  });
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,noise);
  gl.generateMipmap(gl.TEXTURE_2D);
  param(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(loc(main,'fibers'),3);

  // Material indices occupy -6..73. Leave a full 128-wide block per
  // coverage level so instancing keeps the same number of draw calls.
  let parent=identity,actorTag=0;
  function character(coverage,fn){
    const saved=actorTag;
    actorTag=coverage===null?128:128*(2+Math.round(coverage*64));
    try{fn()}finally{actorTag=saved}
  }
  function group(x,y,z,rx,ry,rz,scale,fn){
    const prev=parent;
    const s=Array.isArray(scale)?scale:[scale,scale,scale];
    parent=transform(prev,x,y,z,rx,ry,rz,...s);
    fn();parent=prev;
  }
  function add(shape,color,x,y,z,w,h,d,material=0,rx=0,ry=0,rz=0){
    // Spend the saved triangles on the moving water, even in mirrors.
    if(shape==='orb'&&Math.max(w,h,d)<=.2)shape='bead';
    if(shape==='pipe'&&Math.max(w,d)<=.13)shape='thinPipe';
    const b=batches[shape],k=20*b.count++;
    if(k>=b.data.length){const data=new Float32Array(k*2);data.set(b.data);b.data=data;}
    b.data.set(transform(parent,x,y,z,rx,ry,rz,w,h,d),k);
    b.data.set(rgb(color),k+16);b.data[k+19]=material+actorTag;
  }
  function label(word,color,x,y,z,w,h,rx=0,ry=0){
    add('text',color,x,y,z,w,h,1,10+words.indexOf(word),rx,ry);
  }
  const sun=camera(1,1,[0,0,2.5],.918,-.748,30,24,0,0,true);
  const drawList=Object.values(batches);
  // Six floor jobs, at most three drips and two in-progress swaths.
  const wetData=new Float32Array(11*4);
  function render(view,indoor=false,wetTiles=[],clock=0){
    const light=indoor?camera(1,1,[0,0,8],1.21,-.5,34,37,0,0,true):sun;
    for(const b of drawList)if(b.count){
      gl.bindBuffer(gl.ARRAY_BUFFER,b.instance);
      gl.bufferData(gl.ARRAY_BUFFER,b.data,gl.DYNAMIC_DRAW,0,b.count*20);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.useProgram(depth);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.viewport(0,0,size,size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(loc(depth,'camera'),false,light.mat);
    for(const b of drawList)if(b.count&&b!==batches.text&&b!==batches.ceiling){
      gl.bindVertexArray(b.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,b.length,gl.UNSIGNED_SHORT,0,b.count);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.useProgram(main);
    gl.uniformMatrix4fv(loc(main,'light'),false,light.mat);
    gl.uniform1i(loc(main,'indoor'),+indoor);
    gl.uniform1i(loc(main,'poster'),view.poster?1:0);
    gl.uniform1i(loc(main,'wetCount'),wetTiles.length);
    for(let i=0;i<wetTiles.length;i++){
      const tile=wetTiles[i];
      wetData[4*i]=tile.x;wetData[4*i+1]=tile.z;
      wetData[4*i+2]=1/tile.radius;wetData[4*i+3]=tile.dryAt===undefined?1:Math.min(1,(tile.dryAt-clock)/1.5);
    }
    if(wetTiles.length)gl.uniform4fv(loc(main,'wetTiles[0]'),wetData);
    if(indoor)gl.uniform2f(loc(main,'attendant'),view.player.x,view.player.z);
    gl.uniform2f(loc(main,'viewport'),canvas.width,canvas.height);
    if(indoor&&view.mirror){
      const side=Math.sign(view.eye[2]-8)||1;
      const plane=8+side*.122;
      const mat=view.mat.slice();
      for(let i=0;i<4;i++){
        mat[12+i]+=2*plane*mat[8+i];
        mat[8+i]*=-1;
      }
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,mirror);
      gl.viewport(0,0,512,384);
      gl.clearColor(.64,.66,.61,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc(main,'camera'),false,mat);
      gl.uniform3f(loc(main,'eye'),view.eye[0],view.eye[1],2*plane-view.eye[2]);
      gl.uniform1f(loc(main,'mirrorClip'),side*plane);
      for(const b of drawList)if(b.count){
        gl.bindVertexArray(b.vao);
        gl.drawElementsInstanced(gl.TRIANGLES,b.length,gl.UNSIGNED_SHORT,0,b.count);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D,glass);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    gl.uniform1f(loc(main,'mirrorClip'),0.);
    gl.uniform1i(loc(main,'hasMirror'),view.mirror?1:0);
    gl.uniformMatrix4fv(loc(main,'camera'),false,view.mat);
    gl.uniform3fv(loc(main,'eye'),view.eye);
    gl.clearColor(.13,.27,.29,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const b of drawList)if(b.count){
      gl.bindVertexArray(b.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,b.length,gl.UNSIGNED_SHORT,0,b.count);
      b.count=0;
    }
  }
  function worldPoint(x,y,z){
    const m=parent;
    return {x:m[12]+m[0]*x+m[4]*y+m[8]*z,y:m[13]+m[1]*x+m[5]*y+m[9]*z,z:m[14]+m[2]*x+m[6]*y+m[10]*z};
  }
  // Invert the current orthogonal pose, including the character scale.
  function localPoint({x,y,z}){
    const m=parent;
    return [0,4,8].map(i=>((x-m[12])*m[i]+(y-m[13])*m[i+1]+(z-m[14])*m[i+2])/
      (m[i]**2+m[i+1]**2+m[i+2]**2));
  }
  return {add,group,label,render,worldPoint,localPoint,character};
}
