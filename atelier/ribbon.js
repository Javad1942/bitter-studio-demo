import {AmbientLight, DirectionalLight, Group, OrthographicCamera, Scene, WebGLRenderer, ACESFilmicToneMapping} from '../sculpture/three-runtime.js';
import {studioLighting} from '../sculpture/scene.js';
import {makeFilm,makeReel} from './film-mechanics.js';

const clamp = value => Math.max(0,Math.min(1,value));
function ease(start,end,value) {
  const x=clamp((value-start)/(end-start));
  return x*x*(3-2*x);
}

export function mount(stage,reduced) {
  const cover=stage.closest('.cover');
  const journey=cover.closest('.film-journey');
  const title=cover.querySelector('h1'),disciplines=cover.querySelector('.disciplines');
  const link=cover.querySelector('.frame-link');
  const canvas=stage.querySelector('canvas'),poster=stage.querySelector('.poster');
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.35:1.75));
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene();
  scene.environment=studioLighting(renderer).texture;
  const key=new DirectionalLight(0xffdfc4,1.8);
  key.position.set(-2,3,4);
  scene.add(key,new AmbientLight(0xffe6da,.52));
  const camera=new OrthographicCamera(-3,3,2,-2,.1,24);
  camera.position.z=10;
  const assembly=new Group();
  const {film,wind}=makeFilm(schedule);
  const takeUp=makeReel(),feed=takeUp.clone();
  assembly.add(film,feed,takeUp);
  scene.add(assembly);

  let frame=0,visible=true,lost=false,measuring=true;
  let travel=1,pinTop=0,startY=0,lastProgress=-1,lastTime=0;
  let endScale=2,endX=0;
  let targetX=0,targetY=0,touch=null;
  function schedule() {
    if (!frame && !lost && !reduced.matches && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function measure() {
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    pinTop=Math.min(0,document.documentElement.clientHeight-cover.offsetHeight);
    cover.style.setProperty('--pin-top',pinTop+'px');
    // Offset positions stay stable while the mobile browser chrome collapses.
    startY=journey.getBoundingClientRect().top+window.scrollY;
    travel=Math.max(1,parseFloat(getComputedStyle(journey.querySelector('.premiere')).marginBlockStart));
    const halfHeight=Math.max(1.95,2.35*h/w);
    camera.top=halfHeight;camera.bottom=-halfHeight;
    camera.right=halfHeight*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    const print=journey.querySelector('.print').getBoundingClientRect();
    const stageRect=stage.getBoundingClientRect();
    const gateOffset=(print.left+print.width/2-stageRect.left-w/2)*.82;
    cover.style.setProperty('--gate-x',gateOffset+'px');
    endX=gateOffset*(2*halfHeight/h);
    endScale=Math.min(4,Math.max(2,print.width*.82*(2*halfHeight/h)/1.49));
    lastProgress=-1;
    measuring=false;
  }
  function draw(now) {
    frame=0;
    if(lost||reduced.matches||!visible||document.hidden)return;
    if(measuring)measure();
    const progress=clamp((window.scrollY-startY+pinTop)/travel);
    if(progress!==lastProgress){
      const open=ease(0,.84,progress);
      const closeUp=ease(.53,1,progress);
      wind(open);
      film.rotation.set(-.42*(1-open),-.48*(1-open),-.44+.38*open);
      film.position.set(endX*closeUp,-.10*(1-open),0);
      film.scale.setScalar(1+closeUp*(endScale-1));
      feed.position.set(-1.65-open*1.35,-.67-open*.35,-.9);
      feed.scale.setScalar(.54);
      feed.rotation.set(.44,-.58,-.2-open*4.6);
      takeUp.position.set(1.57+open*1.15,.88+.19*open,-.72);
      takeUp.scale.setScalar(.69);
      takeUp.rotation.set(.52,-.65,.24+open*4.8);
      const dissolve=ease(.07,.46,progress);
      title.style.opacity=String(1-dissolve);
      disciplines.style.opacity=String(1-ease(.42,.78,progress));
      title.style.transform='translateY('+(-14*dissolve)+'px)';
      link.hidden=progress<.79;
      lastProgress=progress;
    }
    const dt=Math.min(70,now-(lastTime||now-16));
    lastTime=now;
    const gain=1-Math.exp(-dt/83);
    assembly.rotation.x+=(targetX-assembly.rotation.x)*gain;
    assembly.rotation.y+=(targetY-assembly.rotation.y)*gain;
    renderer.render(scene,camera);
    if(Math.abs(targetX-assembly.rotation.x)+Math.abs(targetY-assembly.rotation.y)>.001)schedule();
  }
  function reset() {targetX=0;targetY=0;touch=null;schedule();}
  function sync() {
    const active=!lost && !reduced.matches;
    journey.classList.toggle('is-projecting',active);
    canvas.hidden=!active;poster.hidden=active;
    if(active){measuring=true;lastProgress=-1;schedule();}
    else{
      cancelAnimationFrame(frame);frame=0;link.hidden=true;
      title.style.removeProperty('opacity');title.style.removeProperty('transform');
      disciplines.style.removeProperty('opacity');
      reset();
    }
  }
  cover.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reduced.matches)return;
    const rect=cover.getBoundingClientRect();
    targetX=-.15*((event.clientY-rect.top)/rect.height-.5);
    targetY=.32*((event.clientX-rect.left)/rect.width-.5);
    schedule();
  });
  cover.addEventListener('pointerleave',reset);
  stage.addEventListener('pointerdown',event=>{
    if(reduced.matches||event.pointerType!=='touch'||!event.isPrimary)return;
    touch={id:event.pointerId,x:event.clientX};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove',event=>{
    if(touch?.id!==event.pointerId)return;
    targetY=Math.max(-.55,Math.min(.55,(event.clientX-touch.x)/stage.clientWidth*1.6));
    schedule();
  });
  stage.addEventListener('lostpointercapture',reset);
  window.addEventListener('scroll',schedule,{passive:true});
  const resized=()=>{measuring=true;schedule();};
  const observer=new ResizeObserver(resized);
  observer.observe(stage);observer.observe(cover);observer.observe(journey);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();}).observe(stage);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',sync);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;sync();});
  sync();
}
