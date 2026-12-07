const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let enabled=true;
try{enabled=localStorage.getItem('bitter.atelier.idle')!=='off';}catch{}
const toggle=document.querySelector('.idle-toggle');
function syncToggle(){
  toggle.hidden=reduce.matches||Boolean(navigator.connection?.saveData);
  toggle.setAttribute('aria-pressed',String(enabled));
}
toggle.addEventListener('click',()=>{
  enabled=!enabled;
  try{localStorage.setItem('bitter.atelier.idle',enabled?'on':'off');}catch{}
  syncToggle();window.dispatchEvent(new Event('atelier-idle'));
});
reduce.addEventListener('change',syncToggle);
syncToggle();

// The slope of this curve stays positive. The drive accelerates and coasts
// without stopping, reversing, or accumulating a discontinuity at a loop seam.
export const spindleAngle=seconds=>seconds*.24-.40*Math.sin(seconds*.33);

// Only repaint a settled, visible model. The interactive render loop retains the
// last idle phase, so a touch or scroll can take over without a jump.
export function idleMotion(paint){
  let timer=0,frame=0,last=0,phase=0,visible=false;
  const interval=matchMedia('(pointer:coarse)').matches?24:16;
  function stop(){
    clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=last=0;
  }
  function allowed(){return visible&&enabled&&!reduce.matches&&!navigator.connection?.saveData&&!document.hidden;}
  function queue(delay){
    if(allowed())timer=setTimeout(()=>{timer=0;frame=requestAnimationFrame(tick);},delay);
  }
  function tick(now){
    frame=0;if(!allowed())return;
    if(last)phase+=Math.min(90,now-last)/1000;
    last=now;paint(phase);queue(interval);
  }
  function settle(inView){
    visible=inView;stop();queue(820);
  }
  function sync(){
    stop();
    if(reduce.matches){phase=0;if(visible&&!document.hidden)paint(phase);}
    queue(820);
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('atelier-idle',sync);
  reduce.addEventListener('change',sync);
  return {settle,get phase(){return phase;}};
}
