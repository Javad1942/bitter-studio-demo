const root=document.documentElement;
const story=document.querySelector('.composition'),pin=story.querySelector('.story-pin');
const slot=story.querySelector('.art-slot'),dock=document.querySelector('.dock');
const beats=[...story.querySelectorAll('.beat')], nav=story.querySelector('.story-nav');
const links=[...nav.querySelectorAll('a')];
const last=beats.length-1,stops=beats.map((_,i)=>i/last);
const still=slot.querySelector('img');
const stations=[...document.querySelectorAll('.waypoint')];
const markers=beats.map(beat=>{
  const marker=document.createElement('span');
  marker.className='story-marker';marker.setAttribute('aria-hidden','true');
  marker.dataset.target=beat.id;story.append(marker);return marker;
});
const traveller=document.createElement('div'),canvas=document.createElement('canvas');
traveller.className='traveller';traveller.setAttribute('aria-hidden','true');traveller.hidden=true;
traveller.append(canvas);document.body.append(traveller);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const shortScreen=matchMedia('(max-height:510px) and (orientation:landscape)');
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
const rest={loop:0,window:0,ink:0,pitch:.23,yaw:-.36,roll:-.21,band:.76,x:0,y:0,dial:1,flow:0,palette:0,devices:0,stamp:0};
const chapters=[
  rest,
  {...rest,dial:0,band:0,flow:1,pitch:.10,yaw:.03,roll:.13},
  {...rest,dial:0,loop:1,band:.79,palette:1,y:.32,pitch:.08,yaw:.13,roll:-.05},
  {...rest,dial:0,window:1,band:.70,x:.21,y:.19,ink:1,devices:1,pitch:.15,yaw:-.34,roll:-.10},
  {...rest,dial:0,window:1,band:.96,ink:1,stamp:1,pitch:.10,yaw:-.13,roll:-.025}
];
const pose={...rest};
let booking=false;
const choice=document.querySelector('.route-choice');
choice.hidden=false;
choice.addEventListener('change',event=>{
  booking=event.target.value==='booking';
  const picture=choice.closest('.beat').querySelector('.beat-art');
  const source=booking?'booking-map.webp':'route-map.webp';
  picture.src=source;
  if(enabled && lastChapter===1 && !render)still.src=source;
  document.querySelector('.route-caption').textContent=booking?'انتخاب خدمت ← ساعت آزاد ← تأیید رزرو':'انتخاب محصول ← مشخصات سفارش ← رسید';
  schedule();
});
let render,timeline,enabled=false,loading=false,lost=false,frame=0,lastChapter=-1;
let run=1,origin=0,baseSize=1,highRes=1;
function schedule(){if(enabled&&!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
function measure(){
  if(!enabled)return;
  const height=pin.offsetHeight,pinTop=Math.min(0,innerHeight-height);
  story.style.setProperty('--pin-height',height+'px');
  story.style.setProperty('--story-pin-top',pinTop+'px');
  run=Math.max(1,story.offsetHeight-height);
  origin=story.getBoundingClientRect().top+scrollY-pinTop;
  baseSize=Math.max(1,slot.clientWidth);
  highRes=Math.min(960,Math.round(baseSize*Math.min(1.65,devicePixelRatio)));
  traveller.style.setProperty('--art-size',baseSize+'px');
  markers.forEach((marker,i)=>marker.style.top=(stops[i]*run-pinTop)+'px');
  schedule();
}
function draw(){
  frame=0;if(!enabled||document.hidden)return;
  const progress=clamp((scrollY-origin)/run);
  const leaving=smooth((scrollY-origin-run)/Math.max(160,innerHeight*.6));
  const destination=dock.getBoundingClientRect();
  const remaining=document.documentElement.scrollHeight-innerHeight-scrollY;
  const approach=Math.min(innerHeight*.48,destination.height+75);
  const landing=Math.max(smooth((innerHeight-destination.top)/approach),smooth(1-remaining/approach));
  const slotRect=slot.getBoundingClientRect();
  const edgeSize=Math.min(38,Math.max(19,innerWidth*.03));
  let size=mix(slotRect.width,edgeSize,leaving);
  let cx=mix(slotRect.left+slotRect.width/2,edgeSize/2+1,leaving);
  let cy=mix(slotRect.top+slotRect.height/2,innerHeight*.64,leaving);
  let routeTime=progress*last+leaving,stationEngagement=0;
  // Ease toward each reserved space while it passes reading height. Using
  // document order also works on phones where the cards stack vertically.
  if(leaving>0 && landing<1){
    let best=0, stop, box;
    const boxes=stations.map(station=>station.getBoundingClientRect());
    const centers=boxes.map(rect=>rect.top+rect.height/2);
    for(let i=0;i<stations.length;i++){
      const before=(centers[i]-(centers[i-1]??-Infinity))/2;
      const after=((centers[i+1]??Infinity)-centers[i])/2;
      const delta=innerHeight*.52-centers[i];
      const reach=Math.max(1,Math.min(innerHeight*.50,delta<0?before:after));
      const attraction=smooth(1-Math.abs(delta)/reach)*smooth(leaving/.72);
      if(attraction>best){best=attraction;stop=stations[i];box=boxes[i];}
    }
    if(stop){
      stationEngagement=best;
      const reach=smooth(best/.77);
      cx=mix(cx,box.left+box.width/2,reach);
      cy=mix(cy,box.top+box.height/2,reach);
      size=mix(size,box.width,smooth((best-.29)/.71));
      routeTime=mix(routeTime,Number(stop.dataset.figure),best);
    }
  }
  size=mix(size,destination.width,landing);
  cx=mix(cx,destination.left+destination.width/2,landing);
  cy=mix(cy,destination.top+destination.height/2,landing);
  traveller.style.transform='translate3d('+(cx-size/2)+'px,'+(cy-size/2)+'px,0) scale('+size/baseSize+')';
  // Recover the original rosette as the browser leaves the opening, then carry
  // its little seal in the page margin until it finds the footer imprint.
  timeline?.time(mix(routeTime,last+1,landing),true);
  const rotation=leaving*(1-landing)*(1-stationEngagement)*clamp((scrollY-origin-run)/(Math.max(1,document.documentElement.scrollHeight-innerHeight-run)))*Math.PI*2;
  const drawPose={...pose,roll:pose.roll+rotation,booking};
  const pixels=size>baseSize*.7?highRes:Math.min(highRes,size>200?512:size>60?256:96);
  render?.(drawPose,pixels);
  if(render)root.classList.add('story-rendered');
  traveller.hidden=!render;
  const phase=progress*last,middle=Math.round(phase);
  nav.style.setProperty('--read',progress);
  for(let i=0;i<beats.length;i++){
    const distance=phase-i,opacity=1-smooth((Math.abs(distance)-.28)/.25);
    beats[i].style.opacity=String(opacity);
    beats[i].style.transform='translateY('+(-Math.max(-1,Math.min(1,distance))*12)+'px)';
    if(lastChapter!==middle){
      beats[i].inert=i!==middle;
      if(i===middle)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current');
    }
  }
  if(!render && middle!==lastChapter)still.src=beats[middle].querySelector('.beat-art').getAttribute('src');
  lastChapter=middle;
}
function turnOff(){
  enabled=false;cancelAnimationFrame(frame);frame=0;lastChapter=-1;
  traveller.hidden=true;nav.hidden=true;
  root.classList.remove('story-rendered','scored');
  beats.forEach((beat,i)=>{markers[i].removeAttribute('id');beat.id=markers[i].dataset.target;beat.inert=false;beat.removeAttribute('style');});
  // Changing the opening's height also moves the following workbench.
  window.dispatchEvent(new Event('atelier-layout'));
}
async function configure(){
  if(reduced.matches||shortScreen.matches||navigator.connection?.saveData||lost){turnOff();return;}
  if(enabled)return;
  enabled=true;root.classList.add('scored');nav.hidden=false;
  markers.forEach((marker,i)=>{beats[i].removeAttribute('id');marker.id=marker.dataset.target;});
  measure();
  if(markers.some(marker=>'#'+marker.id===location.hash)){
    document.getElementById(location.hash.slice(1)).scrollIntoView();
  }
  window.dispatchEvent(new Event('atelier-layout'));
  if(loading)return;
  if(!render){
    loading=true;
    try{
      const [{createLine},{gsap}]=await Promise.all([import('./line-sculpture.js?v=night'),import('../sculpture/gsap-core.js')]);
      if(reduced.matches||shortScreen.matches||navigator.connection?.saveData)return;
      render=createLine(canvas,schedule);
      timeline=gsap.timeline({paused:true,defaults:{duration:1,ease:'sine.inOut'}});
      [...chapters.slice(1),rest].forEach((chapter,i)=>timeline.to(pose,{...chapter},i));
      schedule();
    }catch{traveller.hidden=true;}finally{loading=false;}
  }

}
canvas.addEventListener('webglcontextlost',()=>{lost=true;turnOff();});
new ResizeObserver(measure).observe(pin);
window.addEventListener('resize',measure);
window.addEventListener('scroll',schedule,{passive:true});
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',configure);shortScreen.addEventListener('change',configure);
configure();
