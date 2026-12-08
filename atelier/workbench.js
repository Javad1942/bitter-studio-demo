import {idleMotion,spindleAngle} from './idle-motion.js?v=edition';
const root=document.documentElement;
const modes=document.querySelector('.modes');
function setMode(mode){
  root.dataset.mode=mode;
  for(const button of modes.querySelectorAll('button')){
    button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  }
  document.querySelector('meta[name="theme-color"]').content=mode==='graphite'?'#121112':'#090c13';
}
try{if(['graphite','light'].includes(localStorage.getItem('bitter.atelier.mode')))setMode('graphite');}catch{}
modes.hidden=false;
modes.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  setMode(button.dataset.mode);
  try{localStorage.setItem('bitter.atelier.mode',button.dataset.mode);}catch{}
});
const menu=document.querySelector('.menu');
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)||event.target.closest('.menu a'))menu.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}
});

const samples=document.querySelector('.sample-controls');
const desktop=document.querySelector('.desktop-art'),mobile=document.querySelector('.mobile-art');
const sampleLink=document.querySelector('.sample-link');
samples.hidden=false;
samples.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const slug=button.dataset.sample;
  desktop.src='../previews/'+slug+'-desktop.webp';
  mobile.src='../previews/'+slug+'-mobile.webp';
  document.querySelector('.studio-slug').textContent=slug[0].toUpperCase()+slug.slice(1);
  sampleLink.href='../design.html?name='+slug;
  sampleLink.textContent='امتحان کردن سایت '+button.textContent+' ↖';
  for(const option of samples.querySelectorAll('button')){
    option.setAttribute('aria-pressed',String(option===button));
  }
});

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const journey=document.querySelector('.journey'),cover=document.querySelector('.cover');
const stage=document.querySelector('.stage'), assembly=stage.querySelector('.assembly');
const canvas=stage.querySelector('canvas'),still=stage.querySelector('.cursor-still');
let request=0,visible=false,previous=0;
let progress=0,lastPaint=-1,x=0,y=0,targetX=0,targetY=0,touch=null;
let start=0,travel=1,pointer=null,loading=false;
const interactive=()=>!reduced.matches && !navigator.connection?.saveData;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
function schedule(){
  if(!request&&visible&&!document.hidden&&interactive())request=requestAnimationFrame(draw);
}
function measure(){
  const height=cover.offsetHeight;
  journey.style.setProperty('--cover-height',height+'px');
  const pin=Math.min(0,document.documentElement.clientHeight-height);
  journey.style.setProperty('--pin',pin+'px');
  start=journey.getBoundingClientRect().top+scrollY-pin;
  travel=Math.max(1,journey.offsetHeight-height);
  lastPaint=-1;
  schedule();
}
function paintDesk(phase){
  const sway=Math.sin(phase*.38);
  assembly.style.setProperty('--pitch',(8*(1-progress)-y*5+.62*sway)+'deg');
  assembly.style.setProperty('--yaw',(-13*(1-progress)+x*9+1.40*Math.sin(phase*.31))+'deg');
  pointer?.(progress,x,y,spindleAngle(phase));
}
const idle=idleMotion(paintDesk);
function draw(now){
  request=0;
  if(!interactive()||document.hidden||!visible)return;
  const t=clamp((scrollY-start)/travel,0,1);
  progress=t*t*(3-2*t);
  const gain=1-Math.exp(-Math.min(64,now-(previous||now-16))/75);
  previous=now;
  x+=(targetX-x)*gain;y+=(targetY-y)*gain;
  const style=assembly.style;
  if(progress!==lastPaint){
    style.setProperty('--roll',(-6+6*progress)+'deg');
    style.setProperty('--phone-roll',(-6+8*progress)+'deg');
    style.setProperty('--key-roll',(15-22*progress)+'deg');
    style.setProperty('--phone-x',(16*progress)+'%');
    style.setProperty('--phone-y',(-12*progress)+'%');
    style.setProperty('--cursor-x',(-60*progress)+'%');
    style.setProperty('--cursor-y',(-42*progress)+'%');
    style.setProperty('--wire-x',(-7+7*progress)+'%');
    style.setProperty('--wire-y',(-10+10*progress)+'%');
    style.setProperty('--page-y',(-32*progress)+'%');
    style.setProperty('--mobile-y',(-28*progress)+'%');
    lastPaint=progress;
  }
  paintDesk(idle.phase);
  idle.settle(visible&&!touch);
  if(Math.abs(targetX-x)+Math.abs(targetY-y)>.001)schedule();
}
async function loadPointer(){
  if(pointer||loading||!interactive()||!visible)return;
  loading=true;
  try{
    const module=await import('./pointer-sculpture.js?v=glass');
    if(!interactive()){loading=false;return;}
    pointer=await module.makePointer(canvas);
    schedule();
  }catch{still.hidden=false;canvas.hidden=true;}
}
function sync(){
  journey.classList.toggle('active',interactive());
  if(!interactive()){
    idle.settle(false);cancelAnimationFrame(request);request=0;
    assembly.removeAttribute('style');
    canvas.hidden=true;still.hidden=false;
    targetX=targetY=x=y=0;touch=null;
  }else{loadPointer();}
  measure();
}
function release(){touch=null;targetX=targetY=0;schedule();}
stage.addEventListener('pointerdown',event=>{
  if(!interactive()||event.pointerType!=='touch'||!event.isPrimary)return;
  touch={id:event.pointerId,x:event.clientX};
  idle.settle(false);
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if(!interactive())return;
  if(touch?.id===event.pointerId){
    targetX=clamp((event.clientX-touch.x)/stage.clientWidth*4,-1,1);
  }else if(event.pointerType==='mouse'){
    const rect=stage.getBoundingClientRect();
    targetX=2*(event.clientX-rect.left)/rect.width-1;
    targetY=2*(event.clientY-rect.top)/rect.height-1;
  }else{return;}
  schedule();
});
stage.addEventListener('lostpointercapture',release);
stage.addEventListener('pointerleave',()=>{if(!touch)release();});
new ResizeObserver(measure).observe(cover);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible){loadPointer();schedule();}else idle.settle(false);
}).observe(stage);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure);
window.addEventListener('atelier-layout',measure);
const opening=document.querySelector('.composition');
if(opening)new ResizeObserver(measure).observe(opening);
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',sync);
sync();
