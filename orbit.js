import {advance, course, LIMIT, newFlight, TICK} from './orbit-flight.js';
(() => {
  'use strict';
  const consoleBox = document.querySelector('.orbit-console');
  const field = consoleBox.querySelector('.orbit-field');
  const pen = field.getContext('2d');
  const menuTitle = consoleBox.querySelector('#orbit-title');
  const message = consoleBox.querySelector('#orbit-message');
  const launch = consoleBox.querySelector('.orbit-launch');
  const pauseButton = consoleBox.querySelector('.orbit-pause');
  const soundButton = consoleBox.querySelector('.orbit-audio');
  const live = consoleBox.querySelector('.orbit-live');
  if (!pen) {
    message.textContent = 'برای پرواز، بازی رو در مرورگری با پشتیبانی از Canvas باز کن.';
    launch.hidden = true;
    soundButton.hidden = true;
    return;
  }

  const digits = new Intl.NumberFormat('fa-IR');
  const apiBase=location.hostname==='javad1942.github.io' ? 'https://bitterstudio.ir' : '';
  const progressKey='bitter.orbit.v2';
  function readProgress(){
    try{return JSON.parse(localStorage.getItem(progressKey)) || {};}catch{return {};}
  }
  let saved=readProgress();
  function saveProgress(change){
    saved={...saved,...readProgress(),...change};
    try{localStorage.setItem(progressKey,JSON.stringify(saved));}catch{/* Keep the current visit playable. */}
  }
  const prize=consoleBox.querySelector('.orbit-prize');
  const prizeNote=prize.querySelector('[data-prize-note]');
  const prizeLink=prize.querySelector('[data-prize-order]');
  const retry=prize.querySelector('[data-claim-retry]');
  const clock=consoleBox.querySelector('[data-clock]');
  let flight, launchSpec, steering=[], accumulator=0, best=Number(saved.best)||0;
  let claimInFlight=null, preparedFlight=null;
  const requests=new Map();
  const pilotId=saved.pilot || crypto.randomUUID();
  if(saved.pending)saveProgress({queue:[...(saved.queue||[]),saved.pending],pending:null});
  function prepareFlight(){
    const compact=field.clientWidth<650;
    if(preparedFlight?.compact!==compact){
      if(preparedFlight)requests.delete(preparedFlight.id);
      preparedFlight={pilot:pilotId,compact,id:crypto.randomUUID()};
      requests.set(preparedFlight.id,post('start',preparedFlight).catch(()=>null));
    }
    return preparedFlight;
  }
  const bestLabel=consoleBox.querySelector('[data-best]');
  bestLabel.textContent=digits.format(best);
  async function post(endpoint,data){
    const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),35000);
    try{
      const response=await fetch(apiBase+'/api/orbit/'+endpoint,{method:'POST',priority:'high',credentials:apiBase?'omit':'same-origin',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctrl.signal});
      if(!response.ok)throw Object.assign(new Error('Flight service '+response.status),{status:response.status});
      return await response.json();
    }finally{clearTimeout(timeout);}
  }
  function showPrize(){
    prize.hidden=!(saved.code||saved.queue?.length);
    prizeLink.hidden=!saved.code;
    prizeNote.textContent=saved.queue?.length?'در حال تأیید رکورد…':'جایزهٔ رکوردت · کد یک‌بارمصرف';
    prize.querySelector('[data-prize-code]').textContent=saved.code||'';
    if(saved.code) prizeLink.href=(apiBase||'.')+'/order.html#orbit='+encodeURIComponent(saved.code);
    retry.hidden=true;
  }
  function claim(){
    if(!saved.queue?.length)return;
    if(!claimInFlight)claimInFlight=submitRecords().finally(()=>{claimInFlight=null;});
    return claimInFlight;
  }
  async function submitRecords(){
    showPrize();
    try{
      while(saved.queue?.length){
        const entry=saved.queue[0];
        if(!entry.ticket){
          const cached=requests.get(entry.spec.id);
          const issued=(cached && await cached) || await post('start',entry.spec);
          requests.delete(entry.spec.id);
          if(issued.id!==entry.spec.id)throw new Error('Flight service updating');
          entry.ticket=issued;
          saveProgress({queue:saved.queue});
        }
        const reward=await post('claim',{ticket:entry.ticket,path:entry.path});
        if(reward.waitMs){
          prizeNote.textContent='پرواز ذخیره شد. کدت بعد از تأیید همین‌جا ظاهر می‌شه.';
          setTimeout(claim,Math.min(65000,reward.waitMs+300));return;
        }
        best=Math.max(best,reward.best||0);
        saveProgress({best,code:reward.code||saved.code,queue:saved.queue.slice(1)});
        bestLabel.textContent=digits.format(best);showPrize();
      }
    }catch(error){
      if(error.status===422){
        saveProgress({queue:saved.queue.slice(1)});showPrize();
        prizeNote.textContent='این پرواز تأیید نشد. می‌تونی دوباره بازی کنی.';
        if(saved.queue.length)setTimeout(claim,0);
      }else{
        prizeNote.textContent='رکوردت موند. برای گرفتن کد، دوباره وصل شو.';
        retry.hidden=false;
      }
    }
  }
  retry.addEventListener('click',claim);
  window.addEventListener('online',claim);
  showPrize();
  if(saved.queue?.length)claim();
  const tau = Math.PI * 2;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const keyset = new Set();
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let phase = 'ready', width = 1, height = 1, radius = 1, shipY = 1;
  let ship = .5, target = .5, roll = 0, beans = 0, shields = 3;
  let objects = [], sparks = [], grace = 0;
  let visible = false, frame = 0, last = 0, time = 0, sound = null, audible = false;
  let activePointer = null, lastFinger = 0;

  // Paint each miniature once at double density. The game loop only transforms the sprites.
  function miniature(w, h, draw) {
    const bitmap = document.createElement('canvas');
    bitmap.width = w * 2;
    bitmap.height = h * 2;
    const ctx = bitmap.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(w / 2, h / 2);
    draw(ctx);
    return bitmap;
  }
  function oval(ctx, x, y, rx, ry, color, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function gradient(ctx, x, y, x2, y2, stops) {
    const fill = ctx.createLinearGradient(x, y, x2, y2);
    for (const [place, color] of stops) fill.addColorStop(place, color);
    return fill;
  }
  function shape(ctx, path, fill) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }

  const cruiser = miniature(140, 80, ctx => {
    const alloy = gradient(ctx, 0, -16, 0, 21, [[0,'#fff7ed'],[.28,'#dfd8ff'],[.52,'#9a83bd'],[.74,'#5b426e'],[1,'#302740']]);
    const shell = gradient(ctx, -33, -13, 33, 25, [[0,'#fff5df'],[.3,'#e7d1ef'],[.59,'#a195cd'],[.84,'#77668a'],[1,'#53425a']]);
    ctx.strokeStyle = '#9a85ac'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(33,-2,12,8,-.42,0,tau); ctx.stroke();
    ctx.strokeStyle = '#f8e9d9'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(34,-4,12,7,-.42,Math.PI,2*Math.PI);ctx.stroke();
    shape(ctx,'M-54 6 Q-52 -1 -29 -4 L34 -4 Q52 -1 55 6 Q56 14 28 19 L-30 19 Q-55 15 -54 6Z',alloy);
    oval(ctx,0,7,54,9,'#c8b5d6');
    oval(ctx,0,6,50,7,'#776589');
    shape(ctx,'M-34 -12 Q-31 13 -16 17 Q2 23 20 15 Q30 11 34 -12Z',shell);
    oval(ctx,0,-11,35,11,'#f8eadc'); oval(ctx,0,-11,31,8,'#5b322e');
    oval(ctx,0,-10,27,6,'#ae6e51'); oval(ctx,-2,-10,20,4.6,'#df9b64');
    ctx.strokeStyle='#ffe0a9';ctx.lineWidth=1.6;ctx.lineCap='round';
    ctx.stroke(new Path2D('M-18 -10 Q-8 -16 8 -11 Q16 -8 6 -8 Q-5 -8 -5 -10 Q-2 -12 5 -10'));
    shape(ctx,'M-50 8 Q-15 22 51 9 Q29 23 -11 20 Q-47 17 -50 8Z','#655271');
    for (const x of [-36,-24,24,36]) oval(ctx,x,14-Math.abs(x)*.08,3.2,1.4,'#ffcd89');
    shape(ctx,'M-25 18 Q-15 22 -8 21 L-12 26 L-22 25Z M10 21 Q18 21 25 18 L22 25 L13 26Z','#766383');
    oval(ctx,-17,25,5.5,1.8,'#ffbe78');oval(ctx,17,25,5.5,1.8,'#ffbe78');
  });
  const beanSprite = miniature(58, 62, ctx => {
    ctx.rotate(.48);
    ctx.shadowBlur=7;ctx.shadowColor='#f7a955';
    const gold = gradient(ctx,-11,-12,11,12,[[0,'#fff3bf'],[.25,'#ffd18b'],[.6,'#d98943'],[1,'#844528']]);
    oval(ctx,0,0,11.8,17,gold);
    ctx.shadowBlur=0;
    shape(ctx,'M2 -16 C-9 -7 7 6 -3 16 C10 6 -4 -5 2 -16Z','#663a32');
    ctx.strokeStyle='#fff1bb';ctx.lineWidth=1.3;ctx.lineCap='round';
    ctx.stroke(new Path2D('M-8 -9 Q-12 -2 -8 5'));
  });
  const rockSprite = miniature(66, 74, ctx => {
    shape(ctx,'M-9 -16 L5 -20 L16 -11 L18 2 L10 17 L-4 20 L-17 9 L-19 -4Z','#e78274');
    shape(ctx,'M-8 -14 L4 -17 L14 -9 L15 2 L8 15 L-4 17 L-14 8 L-16 -3Z','#54344b');
    shape(ctx,'M-8 -14 L4 -17 L1 -5 L-7 1 L-16 -3Z','#af6876');
    shape(ctx,'M4 -17 L14 -9 L10 -1 L1 -5Z','#89516a');
    shape(ctx,'M-7 1 L1 -5 L8 4 L4 12 L-4 17 L-14 8Z','#372a43');
    shape(ctx,'M-11 -10 L-3 -4 L-6 1 L3 6 L-1 14 L0 7 L-9 3 L-7 -3Z','#ffac82');
  });

  function tone(kind) {
    if (!audible || !sound || sound.state !== 'running') return;
    const pitches = kind === 'hit' ? [145,60] : kind === 'win' ? [392,494,587,784] : [440 + Math.min(beans,24) * 16,660 + Math.min(beans,24) * 12];
    pitches.forEach((hz, i) => {
      const at = sound.currentTime + i * .075;
      const osc = sound.createOscillator(), amp = sound.createGain();
      osc.type = kind === 'hit' ? 'triangle' : 'sine'; osc.frequency.value = hz;
      amp.gain.setValueAtTime(.001, at); amp.gain.exponentialRampToValueAtTime(.075,at+.012);
      amp.gain.exponentialRampToValueAtTime(.001,at+.17);
      osc.connect(amp);amp.connect(sound.destination);osc.start(at);osc.stop(at+.18);
    });
  }
  const Audio = window.AudioContext || window.webkitAudioContext;
  soundButton.hidden = !Audio;
  soundButton.addEventListener('click', async () => {
    if (!audible) {
      try { sound ||= new Audio(); await sound.resume(); } catch { return; }
    }
    audible = !audible;
    soundButton.setAttribute('aria-pressed', String(audible));
    soundButton.textContent = audible ? 'صدا روشن' : 'صدا خاموش';
    if (audible) tone('bean');
  });

  function updateHud() {
    consoleBox.querySelector('[data-beans]').textContent = digits.format(beans);
    const meter = consoleBox.querySelector('.orbit-shields');
    meter.setAttribute('aria-label', digits.format(shields) + ' از ۳');
    [...meter.children].forEach((lamp,i) => lamp.classList.toggle('lost',i >= shields));
  }
  function setPhase(next) {
    phase = consoleBox.dataset.phase = next;
    pauseButton.hidden = next !== 'playing';
    keyset.clear();activePointer = null;
  }
  function start() {
    if(phase!=='paused'){
      launchSpec=prepareFlight();
      preparedFlight=null;
      saveProgress({pilot:pilotId});
      flight=newFlight(parseInt(launchSpec.id.slice(0,8),16),launchSpec.compact);
      for(const img of consoleBox.querySelectorAll('[data-src]')){img.src=img.dataset.src;img.removeAttribute('data-src');}
      objects=[];sparks=[];beans=0;shields=3;grace=0;steering=[];accumulator=0;
      ship=target=.5;roll=0;setSector();updateHud();clock.textContent='۶۰ ثانیه';
    }
    setPhase('playing');live.textContent='پرواز شروع شد.';
    field.focus({preventScroll:true});last=0;
    if(document.hidden||!visible)pause();else wake();
  }
  function setSector(){
    consoleBox.dataset.sector=String(flight.level);
    consoleBox.querySelector('[data-sector]:not(.orbit-console)').textContent=course[flight.level].name;
  }
  function pause(focus = false) {
    if (phase !== 'playing') return;
    setPhase('paused');menuTitle.textContent='مکث در مدار';
    message.textContent='هر وقت آماده‌ای، پروازت رو از همین‌جا ادامه بده.';
    launch.firstElementChild.textContent='ادامهٔ پرواز';live.textContent='بازی متوقف شد.';
    if (focus) launch.focus({preventScroll:true});
    paint();
  }
  function finish() {
    const improved=beans>Math.max(best,readProgress().best||0);
    setPhase(shields?'won':'lost');
    menuTitle.textContent=improved?'رکورد تازه!':shields?'پرواز کامل شد!':'سپرها تموم شد!';
    message.textContent='این پرواز '+digits.format(beans)+' دانه گرفتی.'+(improved?' جایزه‌ات پایین بازیه.':' برای رکورد بعدی دوباره پرواز کن.');
    launch.firstElementChild.textContent='پرواز دوباره';
    live.textContent=menuTitle.textContent+' '+message.textContent;
    launch.focus({preventScroll:true});
    if(improved){
      best=beans;bestLabel.textContent=digits.format(best);
      const entry={spec:launchSpec,path:btoa(String.fromCharCode(...steering))};
      saveProgress({best,queue:[...(saved.queue||[]),entry]});
      claim();tone('win');
    }else{requests.delete(launchSpec.id);}
  }
  launch.addEventListener('click', start);
  pauseButton.addEventListener('click', () => pause(true));

  function burst(x,y,color) {
    if (motion.matches) return;
    for(let i=0;i<12;i++) {
      const angle=tau*i/12, speed=20+Math.random()*80;
      sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.48,color});
    }
  }
  function update(dt) {
    const dir=Number(keyset.has('ArrowRight'))-Number(keyset.has('ArrowLeft'));
    target=clamp(target+dir*dt*1.12,0,1);
    accumulator+=dt;
    while(accumulator>=TICK&&!flight.ended){
      const input=Math.round(target*255), oldLevel=flight.level;
      steering.push(input);advance(flight,input);accumulator-=TICK;
      if(beans!==flight.beans||shields!==flight.shields){
        const hit=shields!==flight.shields;
        beans=flight.beans;shields=flight.shields;
        burst(flight.ship*width,shipY,hit?'#ffa59b':'#ffdc96');
        tone(hit?'hit':'bean');updateHud();
        live.textContent=hit?'برخورد! '+digits.format(shields)+' سپر مونده.':digits.format(beans)+' دانه';
      }
      if(flight.level!==oldLevel){setSector();live.textContent='ورود به '+course[flight.level].name;}
      if(flight.tick%30===0)clock.textContent=digits.format((LIMIT-flight.tick)/30)+' ثانیه';
    }
    const blend=clamp(accumulator/TICK,0,1);
    ship=flight.previous+(flight.ship-flight.previous)*blend;
    objects=flight.items; roll=clamp(flight.velocity*.14,-.19,.19);
    grace=clamp((flight.immune-flight.tick)/30,0,1);
    if(flight.ended) finish();
    for(const p of sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;}
    sparks=sparks.filter(p=>p.life>0);
  }

  function drawShip(x,y,scale,tilt) {
    pen.save();pen.translate(x,y);pen.rotate(tilt);pen.scale(scale,scale);
    const colors=[['#ffcf89','#da68a900'],['#bdfff0','#21c8ec00'],['#ffe99a','#ff6b3300']][flight?.level||0];
    const exhaust=pen.createRadialGradient(0,20,1,0,24,29);
    exhaust.addColorStop(0,colors[0]+'70');exhaust.addColorStop(1,colors[1]);
    oval(pen,0,24,32,19,exhaust);
    for(const jet of [-17,17]) {
      const tail=motion.matches?12:15+Math.sin(time*13)*3+Math.min(8,Math.abs(roll)*45);
      const glow=gradient(pen,0,24,0,26+tail,[[0,'#fff8da'],[.3,colors[0]],[1,colors[1]]]);
      shape(pen,'M'+(jet-5)+' 24 Q'+jet+' '+(26+tail*1.8)+' '+(jet+5)+' 24Z',glow);
    }
    pen.drawImage(cruiser,-70,-40,140,80);
    pen.strokeStyle=colors[0];pen.lineWidth=1;
    pen.beginPath();pen.ellipse(0,7,52,9,0,.08,Math.PI-.08);pen.stroke();
    pen.restore();
  }
  function paint() {
    pen.clearRect(0,0,width,height);
    const sector=flight?.level||0;
    if(!motion.matches){
      const colors=['#ffe2c0','#b8ffe7','#ffbc7c'];
      pen.fillStyle=colors[sector];
      for(let i=0;i<20;i++){
        const x=((i*.61803+Math.sin(time*.28+i)*.007)%1+1)%1*width;
        const y=((i*.179+time*(sector===2?-.038:.018))%1+1)%1*height;
        pen.globalAlpha=.18+.23*(1+Math.sin(i+time*1.4))/2;
        pen.fillRect(x,y,i%3===0?2:1,sector===2?3:1.5);
      }
      pen.globalAlpha=1;
    }
    if(phase==='ready') {
      const small=width<650;
      drawShip(width*(small ? .43 : .28),height*(small ? .84 : .71)+(motion.matches?0:Math.sin(time*1.4)*3),small ? .95 : 1.5,-.08);
      return;
    }
    for(const item of objects) {
      const blend=clamp(accumulator/TICK,0,1);
      const x=(item.previousX+(item.x-item.previousX)*blend)*width;
      const y=(item.previousY+(item.y-item.previousY)*blend)*height;
      pen.save();pen.translate(x,y);
      if(item.rock) {
        const tail=gradient(pen,0,-55,0,0,[[0,'#ff7a7200'],[1,'#ff907a99']]);
        shape(pen,'M-10 -6 Q-3 -21 -6 -52 Q9 -28 11 -7Z',tail);
      }
      pen.rotate(motion.matches?item.angle:item.angle+time*(item.rock ? .84 : 1.7));
      const size=clamp(width/22,35,52);
      pen.drawImage(item.rock?rockSprite:beanSprite,-size/2,-size/2,size,size);pen.restore();
    }
    if(grace>.02) {
      pen.strokeStyle='rgba(205,185,255,'+(.25+grace*.7)+')';pen.lineWidth=2;
      pen.beginPath();pen.ellipse(ship*width,shipY,radius*1.25,radius*.68,0,0,tau);pen.stroke();
    }
    drawShip(ship*width,shipY,radius/52,motion.matches?0:roll);
    for(const p of sparks){pen.globalAlpha=clamp(p.life/.4,0,1);oval(pen,p.x,p.y,2.2,2.2,p.color);}
    pen.globalAlpha=1;
  }
  function resize() {
    const box=field.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width=box.width;height=box.height;radius=clamp(width*.078,33,53);
    shipY=height*.876;
    const density=Math.min(window.devicePixelRatio||1,2);
    field.width=Math.round(width*density);field.height=Math.round(height*density);
    pen.setTransform(field.width/width,0,0,field.height/height,0,0);paint();
  }
  function tick(now) {
    frame=0;
    if(!visible||document.hidden) return;
    const dt=last?Math.min(.045,(now-last)/1000):0;last=now;time+=dt;
    if(phase==='playing') update(dt);
    paint();wake();
  }
  function wake() {
    if(!frame&&visible&&!document.hidden&&(phase==='playing'||(phase==='ready'&&!motion.matches))) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(field);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible) pause(); else {
      if(phase==='ready')prepareFlight();
      last=0;wake();
    }
  }).observe(field);
  motion.addEventListener('change',()=>{paint();wake();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else wake();});
  window.addEventListener('blur',()=>pause());
  field.addEventListener('keydown',event=>{
    if(phase!=='playing') return;
    if(['ArrowLeft','ArrowRight'].includes(event.key)) {event.preventDefault();keyset.add(event.key);}
    if(event.key==='Escape'||event.key===' '){event.preventDefault();pause(true);}
  });
  field.addEventListener('keyup',event=>keyset.delete(event.key));
  field.addEventListener('blur',()=>keyset.clear());
  field.addEventListener('pointerdown',event=>{
    if(phase!=='playing'||!event.isPrimary) return;
    activePointer=event.pointerId;lastFinger=event.clientX;
    field.setPointerCapture(activePointer);
    if(event.pointerType==='mouse')target=(event.clientX-field.getBoundingClientRect().left)/width;
  });
  field.addEventListener('pointermove',event=>{
    if(phase!=='playing'||!event.isPrimary) return;
    if(event.pointerType==='mouse') target=(event.clientX-field.getBoundingClientRect().left)/width;
    else if(event.pointerId===activePointer){
      const samples=event.getCoalescedEvents?.();
      const point=samples?.length?samples[samples.length-1]:event;
      target=clamp(target+(point.clientX-lastFinger)*1.16/width,0,1);
      lastFinger=point.clientX;
    }
  });
  for (const type of ['pointercancel','lostpointercapture']) field.addEventListener(type,()=>{activePointer=null;});
})();