const boot=document.querySelector('#boot');
const message=boot.querySelector('strong');
const retry=boot.querySelector('button');
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
retry.onclick=()=>location.reload();
function report(error){
  console.error(error);
  boot.hidden=false;
  message.textContent='The travel stop couldn’t open.';
  boot.querySelector('small').textContent=error.message==='WebGL 2'?
    '3D needs WebGL 2. Try Safari or turn on graphics acceleration.':'Check the connection and try again.';
  retry.hidden=false;
}
async function start(){
  const canvas=document.querySelector('#world');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2');
  canvas.addEventListener('webglcontextlost',()=>report(Error('WebGL 2')));
  const {home}=await import('./home.js');
  message.textContent='Stocking the carts…';
  await frame();
  const render=home(canvas,gl);
  message.textContent='Turning on the lights…';
  await frame();
  render(0);
  await frame();
  boot.hidden=true;
  let prev=performance.now();
  function tick(now){
    try{
      if(!document.hidden)render(Math.min(.07,(now-prev)*.001));
      prev=now;
      requestAnimationFrame(tick);
    }catch(error){report(error)}
  }
  requestAnimationFrame(tick);
}
start().catch(report);
