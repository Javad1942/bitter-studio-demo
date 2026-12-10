import {idleMotion,spindleAngle} from './idle-motion.js?v=patina';
import {sampleOrder} from './order-story.js?v=handover';
const root=document.documentElement;
const story=document.querySelector('.composition'),pin=story.querySelector('.story-pin');
const slot=story.querySelector('.art-slot'),dock=document.querySelector('.dock');
const current=document.querySelector('.footer-current'), invitation=current.parentElement;
const contact=invitation.querySelector('.footer-cta');
const strands=[...current.children];
function fitFooterLight(){
  const box=current.getBoundingClientRect(),seal=dock.getBoundingClientRect(),button=contact.getBoundingClientRect();
  const x=seal.left-box.left+seal.width*.68,y=seal.top-box.top+seal.height*.57;
  const end=button.left-box.left+3,base=button.top-box.top+button.height*.54;
  strands.forEach((path,i)=>{
    const gap=end-x,spread=i-1;
    path.setAttribute('d',`M ${x} ${y+spread*2} C ${x+gap*.23} ${y+16+spread*8}, ${x+gap*.48} ${base+18+spread*6}, ${end} ${base+spread*2}`);
  });
}
const footerObserver=new ResizeObserver(fitFooterLight);
for(const element of [dock,contact,invitation,current])footerObserver.observe(element);
const beats=[...story.querySelectorAll('.beat')], nav=story.querySelector('.story-nav');
const links=[...nav.querySelectorAll('a')];
const last=beats.length-1,stops=beats.map((_,i)=>i/last);
// Give controls a longer reading window on either side of their chapter marker.
const holds=beats.map((beat,i)=>i===0?0:beat.querySelector('form,fieldset') ? .16 : .075);
function storyTime(progress){
  const raw=progress*last,from=Math.min(last-1,Math.floor(raw));
  return from+clamp((raw-from-holds[from])/(1-holds[from]-holds[from+1]));
}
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
const openingFrame=story.querySelector('.opening-frame');
const openingSet=story.querySelector('.opening-set');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const shortScreen=matchMedia('(max-height:510px) and (orientation:landscape)');
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
const rest={signature:0,unfold:1,loop:0,pitch:.035,yaw:-.045,roll:-.035,band:0,x:0,y:0,dial:1,flow:0,palette:0,devices:0,stamp:0,printer:0,feed:0,delivery:0,panel:0,started:0,tracking:0,attached:0,opened:0,mx:1.04,my:.73,mz:0};
const chapters=[
  {...rest,signature:1,dial:0,pitch:.11,yaw:-.37,roll:-.115},
  {...rest,unfold:0,pitch:.27,yaw:.18,roll:-.14},
  rest,
  {...rest,dial:0,band:0,flow:1,mx:.79,my:-.48,mz:.16,pitch:.10,yaw:.03,roll:.13},
  {...rest,dial:0,loop:1,band:.79,palette:1,mx:.025,my:-1.02,mz:.44,y:.32,pitch:.08,yaw:.13,roll:-.05},
  {...rest,dial:0,band:0,devices:1,mx:-.81,my:-.77,mz:.57,pitch:.15,yaw:-.34,roll:-.10},
  {...rest,dial:0,band:0,stamp:1,mx:1.31,my:-.52,mz:.30,pitch:.10,yaw:-.13,roll:-.025},
  {...rest,dial:0,band:0,printer:1,feed:1,mx:1.10,my:.89,mz:.23,pitch:-.13,yaw:-.26,roll:.06},
  {...rest,dial:0,band:0,delivery:1,feed:1,mx:-.83,my:.75,mz:.28,pitch:.055,yaw:-.115,roll:-.045},
  {...rest,dial:0,band:0,delivery:1,panel:1,pitch:.16,yaw:.14,roll:.042},
  {...rest,dial:0,band:0,delivery:1,panel:1,started:1,pitch:.11,yaw:-.09,roll:-.018},
  {...rest,dial:0,band:0,delivery:1,panel:1,started:1,tracking:1,pitch:.065,yaw:-.12,roll:-.055},
  {...rest,dial:0,band:0,delivery:1,panel:1,started:1,attached:1,pitch:.10,yaw:.14,roll:.035},
  {...rest,dial:0,band:0,delivery:1,panel:1,started:1,attached:1,tracking:1,pitch:.08,yaw:-.15,roll:-.035},
  {...rest,dial:0,band:0,delivery:1,panel:1,started:1,attached:1,tracking:1,opened:1,pitch:.095,yaw:.10,roll:.034}
];
const pose={...chapters[0]};
const handoff=document.querySelector('.handoff-copy');
const orderCopy=handoff.textContent;
const deliveryCopy=document.querySelector('.delivery-copy');
const productMessage=deliveryCopy.textContent;
let booking=false,lookupFailed=false;
const lookup=document.querySelector('.sample-lookup'),codeInput=lookup.querySelector('input'),result=lookup.querySelector('output');
lookup.hidden=false;
const normalizeCode=value=>value.trim().toUpperCase().replace(/–/g,'-');
lookup.addEventListener('submit',event=>{
  event.preventDefault();
  const order=sampleOrder(booking),matches=normalizeCode(codeInput.value)===normalizeCode(order.code);
  result.textContent=matches?order.detail+' · در حال انجام':'کد نمونه روی رسید '+order.code+' است.';
  codeInput.setAttribute('aria-invalid',String(!matches));lookupFailed=!matches;schedule();
});
codeInput.addEventListener('input',()=>{result.textContent='';codeInput.removeAttribute('aria-invalid');});
const release=document.querySelector('.release-lookup'),releaseCode=release.querySelector('input');
const releaseResult=release.querySelector('output'),releaseLink=release.querySelector('a');
let releaseFailed=false;
release.hidden=false;
function resetRelease(){
  releaseFailed=false;releaseLink.hidden=true;releaseResult.textContent='';
  releaseCode.removeAttribute('aria-invalid');schedule();
}
releaseCode.addEventListener('input',resetRelease);
release.addEventListener('submit',event=>{
  event.preventDefault();
  const order=sampleOrder(booking);
  releaseFailed=normalizeCode(releaseCode.value)!==normalizeCode(order.code);
  releaseCode.setAttribute('aria-invalid',String(releaseFailed));
  releaseResult.textContent=releaseFailed?'کد نمونه روی رسید '+order.code+' است.':'تحویل شد · '+order.site;
  releaseLink.hidden=releaseFailed;schedule();
});
const choice=document.querySelector('.route-choice');
choice.hidden=false;
function selectRoute(value){
  booking=value==='booking';
  choice.querySelector('input[value="'+(booking?'booking':'order')+'"]').checked=true;
  const picture=choice.closest('.beat').querySelector('.beat-art');
  const source=booking?'booking-map.webp':'route-map.webp';
  picture.src=source;
  document.querySelector('.beat-art[data-slip]').src=booking?'booking-slip.webp':'order-slip.webp';
  document.querySelector('.beat-art[data-chat]').src=booking?'booking-message.webp':'owner-message.webp';
  document.querySelector('.delivery-caption bdi').textContent=sampleOrder(booking).code;
  for(const image of story.querySelectorAll('[data-model]'))image.src=(booking?'booking-':'order-')+image.dataset.model+'.webp';
  lookupFailed=false;codeInput.value=sampleOrder(booking).code;result.textContent='';codeInput.removeAttribute('aria-invalid');
  const order=sampleOrder(booking);
  for(const name of story.querySelectorAll('[data-site-name]'))name.textContent=order.site;
  for(const link of story.querySelectorAll('.released-link')){
    link.href=order.url;link.textContent='ورود به سایت '+order.site+' ↖';
  }
  releaseCode.value=order.code;resetRelease();
  deliveryCopy.textContent=booking?'رها برای ساعت ۱۰ وقت طراحی گرفته. ربات اسمش، ساعت جلسه و همون کد روی رسیدش رو توی تلگرام برات می‌فرسته. جزئیات قرار همون‌جاست.':productMessage;
  handoff.textContent=booking?'کسی که وقت گرفته، باید بدونه چه ساعتی منتظرشی. این رسید نمونه، ساعت و کد پیگیری رو کنار هم می‌ذاره. توی پروژهٔ بیتر هم می‌تونی تحویل رسید و اعلان مدیر رو از نزدیک ببینی.':orderCopy;
  if(enabled && markers[lastChapter]?.dataset.target==='flow' && !render)still.src=source;
  document.querySelector('.route-caption').textContent=booking?'انتخاب خدمت ← ساعت آزاد ← تأیید رزرو':'انتخاب محصول ← مشخصات سفارش ← رسید';
  schedule();
}
function rememberRoute(){
  history.replaceState({...history.state,atelierRoute:booking?'booking':'order'},'');
}
choice.addEventListener('change',event=>{selectRoute(event.target.value);rememberRoute();});
window.addEventListener('hashchange',rememberRoute);
let render,timeline,enabled=false,loading=false,lost=false,frame=0,lastChapter=-1;
let run=1,origin=0,baseSize=1,highRes=1,openingRes=1;
function schedule(){if(enabled&&!frame&&!document.hidden)frame=requestAnimationFrame(draw);}
// Horizontal inspection yields vertical movement and pinch zoom to the browser.
const plate=story.querySelector('.story-plate');
let tiltX=0,tiltY=0,aimX=0,aimY=0,startTouch=null,previousTime=0;
function releaseTilt(){startTouch=null;aimX=aimY=0;schedule();}
for(const surface of [plate,openingFrame]){
  surface.addEventListener('pointerdown',event=>{
    if(!enabled||event.pointerType!=='touch'||!event.isPrimary)return;
    startTouch={id:event.pointerId,x:event.clientX};
    idle.settle(false);
    surface.setPointerCapture(event.pointerId);
  });
  surface.addEventListener('pointermove',event=>{
    if(!enabled)return;
    const rect=surface.getBoundingClientRect();
    const inspecting=surface===openingFrame;
    if(event.pointerType==='mouse'){
      aimX=((event.clientX-rect.left)/rect.width-.5)*(inspecting ? .90 : .34);
      aimY=((event.clientY-rect.top)/rect.height-.5)*(inspecting ? .38 : .19);
    }else if(startTouch?.id===event.pointerId){
      const limit=inspecting ? .82 : .24;
      const drag=(event.clientX-startTouch.x)/rect.width;
      aimX=Math.max(-limit,Math.min(limit,drag*(inspecting ? 1.8 : .92)));
    }else{return;}
    schedule();
  });
  surface.addEventListener('lostpointercapture',releaseTilt);
  surface.addEventListener('pointerleave',()=>{if(!startTouch)releaseTilt();});
}
let idlePose=null,idlePixels=0;
let openingSeconds=0,previousIdlePhase=0;
function paint(phase){
  if(!render||!idlePose)return;
  // Count only idle time spent on the opening. Dragging freezes the clock,
  // and a completed scroll handoff leaves the seal ready for its next entrance.
  if(idlePose.openingProgress===0)openingSeconds+=Math.max(0,phase-previousIdlePhase);
  else if(idlePose.openingProgress>=2)openingSeconds=0;
  previousIdlePhase=phase;
  const sway=Math.sin(phase*.42),breath=Math.sin(phase*.36);
  const spindle=spindleAngle(phase);
  return render({...idlePose,sway,spindle,openingSeconds,yaw:idlePose.yaw+.053*sway,pitch:idlePose.pitch+.022*breath,
    roll:idlePose.roll+.017*Math.sin(phase*.29),float:.026*breath},idlePixels);
}
const idle=idleMotion(paint);
function measure(){
  if(!enabled)return;
  const height=pin.offsetHeight,pinTop=Math.min(0,innerHeight-height);
  story.style.setProperty('--pin-height',height+'px');
  story.style.setProperty('--story-pin-top',pinTop+'px');
  run=Math.max(1,story.offsetHeight-height);
  origin=story.getBoundingClientRect().top+scrollY-pinTop;
  baseSize=Math.max(1,slot.clientWidth);
  highRes=Math.min(960,Math.round(baseSize*Math.min(1.65,devicePixelRatio)));
  openingRes=Math.min(1080,Math.round(openingFrame.clientWidth*Math.max(1.35,Math.min(1.75,devicePixelRatio))));
  traveller.style.setProperty('--art-size',baseSize+'px');
  markers.forEach((marker,i)=>marker.style.top=(stops[i]*run-pinTop)+'px');
  schedule();
}
function draw(now){
  frame=0;if(!enabled||document.hidden)return;
  const progress=clamp((scrollY-origin)/run);
  const leaving=smooth((scrollY-origin-run)/Math.max(160,innerHeight*.6));
  const destination=dock.getBoundingClientRect();
  const remaining=document.documentElement.scrollHeight-innerHeight-scrollY;
  const approach=Math.min(innerHeight*.48,destination.height+75);
  const landing=Math.max(smooth((innerHeight-destination.top)/approach),smooth(1-remaining/approach));
  const runway=Math.max(1,Math.min(innerHeight*.58,document.documentElement.scrollHeight-scrollY-destination.top-approach));
  const contactLight=landing>=.999?smooth(1-remaining/runway):0;
  invitation.style.setProperty('--contact-light',contactLight);
  invitation.style.setProperty('--contact-edge',smooth((contactLight-.76)/.24));
  const slotRect=slot.getBoundingClientRect();
  const edgeSize=Math.min(38,Math.max(19,innerWidth*.03));
  let size=mix(slotRect.width,edgeSize,leaving);
  let cx=mix(slotRect.left+slotRect.width/2,edgeSize/2+1,leaving);
  let cy=mix(slotRect.top+slotRect.height/2,innerHeight*.64,leaving);
  const phase=storyTime(progress);
  openingSet.style.opacity=String(.60*(1-smooth((phase-.06)/.80)));
  if(phase<1){
    const hero=openingFrame.getBoundingClientRect(),blend=smooth(phase);
    cx=mix(hero.left+hero.width/2,cx,blend);
    cy=mix(hero.top+hero.height/2,cy,blend);
    size=mix(hero.width,size,blend);
  }
  let routeTime=phase+leaving,stationEngagement=0;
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
  const score=mix(routeTime,last+1,landing);
  timeline?.time(score,true);
  const rotation=leaving*(1-landing)*(1-stationEngagement)*clamp((scrollY-origin-run)/(Math.max(1,document.documentElement.scrollHeight-innerHeight-run)))*Math.PI*2;
  const gain=1-Math.exp(-Math.min(64,now-(previousTime||now-16))/80);
  previousTime=now;tiltX+=(aimX-tiltX)*gain;tiltY+=(aimY-tiltY)*gain;
  // The order instruments start their score at the original journey through the site.
  const drawPose={...pose,score:Math.max(0,score-2),yaw:pose.yaw+tiltX*(1-leaving),pitch:pose.pitch+tiltY*(1-leaving),roll:pose.roll+rotation,booking,lookupFailed,releaseFailed};
  if(Math.abs(tiltX-aimX)+Math.abs(tiltY-aimY)>.002)schedule();
  const pixels=phase<1?openingRes:(size>baseSize*.7?highRes:Math.min(highRes,size>200?512:size>60?256:96));
  drawPose.openingProgress=phase;
  drawPose.signature=mix(pose.signature,1,landing);
  drawPose.contactLight=contactLight;
  idlePose=drawPose;idlePixels=pixels;
  const painted=paint(idle.phase);
  idle.settle(painted&&(phase===0||phase>=2)&&size>64&&cy+size/2>0&&cy-size/2<innerHeight&&!startTouch);
  if(painted && !root.classList.contains('story-rendered')){
    root.classList.add('story-rendered');
    window.dispatchEvent(new Event('atelier-ready'));
  }
  if(!painted && root.classList.contains('story-rendered')){
    root.classList.remove('story-rendered');
    window.dispatchEvent(new Event('atelier-static'));
  }
  traveller.hidden=!painted;
  const middle=Math.round(phase);
  nav.style.setProperty('--read',progress);
  if(lastChapter!==middle){
    pin.toggleAttribute('data-opening',middle===0);
    beats.forEach((beat,i)=>{
      const active=i===middle;
      beat.inert=!active;
      beat.style.opacity=active?'1':'0';
      if(active)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current');
    });
  }
  if(middle!==lastChapter && nav.firstElementChild.scrollWidth>nav.firstElementChild.clientWidth){
    const strip=nav.firstElementChild,a=links[middle].getBoundingClientRect(),box=strip.getBoundingClientRect();
    if(a.left<box.left||a.right>box.right)strip.scrollLeft+=a.left+a.width/2-box.left-box.width/2;
  }
  if(!painted && middle>0 && middle!==lastChapter)still.src=beats[middle].querySelector('.beat-art').getAttribute('src');
  lastChapter=middle;
}
function turnOff(){
  idle.settle(false);
  enabled=false;tiltX=tiltY=aimX=aimY=0;startTouch=null;cancelAnimationFrame(frame);frame=0;lastChapter=-1;
  traveller.hidden=true;nav.hidden=true;pin.removeAttribute('data-opening');
  root.classList.remove('story-rendered','scored');
  window.dispatchEvent(new Event('atelier-static'));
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
      // Start GPU initialization while the modules and die are still in flight.
      if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))throw new Error('WebGL unavailable');
      const [{createLine},{gsap}]=await Promise.all([
        import('./line-sculpture.js?v=split'),
        import('../sculpture/gsap-core.js')
      ]);
      window.dispatchEvent(new Event('atelier-runtime'));
      if(reduced.matches||shortScreen.matches||navigator.connection?.saveData)return;
      render=await createLine(canvas,schedule);
      timeline=gsap.timeline({paused:true,defaults:{duration:1,ease:'sine.inOut'}});
      [...chapters.slice(1),rest].forEach((chapter,i)=>{
        const {feed,...assembly}=chapter;
        timeline.to(pose,assembly,i);
        timeline.to(pose,{feed,duration:feed ? .62 : 1},i+(feed ? .38 : 0));
      });
      schedule();
    }catch{
      traveller.hidden=true;
      window.dispatchEvent(new Event('atelier-static'));
    }finally{loading=false;}
  }

}
canvas.addEventListener('webglcontextlost',()=>{lost=true;turnOff();});
new ResizeObserver(measure).observe(pin);
window.addEventListener('resize',measure);
window.addEventListener('scroll',schedule,{passive:true});
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',configure);shortScreen.addEventListener('change',configure);
if(history.state?.atelierRoute==='booking')selectRoute('booking');
configure();
