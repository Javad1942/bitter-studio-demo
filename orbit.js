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
  const goal = 12;
  const tau = Math.PI * 2;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const keyset = new Set();
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let phase = 'ready', width = 1, height = 1, radius = 1, shipY = 1;
  let ship = .5, target = .5, roll = 0, beans = 0, shields = 3;
  let objects = [], sparks = [], sinceDrop = 0, sequence = 0, grace = 0;
  let visible = false, frame = 0, last = 0, time = 0, sound = null, audible = false;
  let activePointer = null, dragOrigin = 0, shipOrigin = 0;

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
    const pitches = kind === 'hit' ? [145,60] : kind === 'win' ? [392,494,587,784] : [440 + beans * 16,660 + beans * 12];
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
    consoleBox.querySelector('[data-beans]').textContent = digits.format(beans) + ' / ' + digits.format(goal);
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
    if (phase !== 'paused') {
      objects=[];sparks=[];beans=0;shields=3;sequence=0;grace=0;sinceDrop=.75;
      ship=target=.5;roll=0;updateHud();
    }
    setPhase('playing');live.textContent='پرواز شروع شد.';
    field.focus({preventScroll:true});last=0;wake();
  }
  function pause(focus = false) {
    if (phase !== 'playing') return;
    setPhase('paused');menuTitle.textContent='مکث در مدار';
    message.textContent='هر وقت آماده‌ای، پروازت رو از همین‌جا ادامه بده.';
    launch.firstElementChild.textContent='ادامهٔ پرواز';live.textContent='بازی متوقف شد.';
    if (focus) launch.focus({preventScroll:true});
    paint();
  }
  function finish(won) {
    setPhase(won ? 'won' : 'lost');
    menuTitle.textContent=won ? 'قهوه آماده‌ست!' : 'سپرها تموم شد!';
    message.textContent=won ? 'هر ۱۲ دانه رو به ایستگاه رسوندی. یه فنجون دیگه؟' : 'این پرواز '+digits.format(beans)+' دانه جمع کردی. دوباره بزن بریم؟';
    launch.firstElementChild.textContent='پرواز دوباره';
    live.textContent=menuTitle.textContent+' '+message.textContent;
    launch.focus({preventScroll:true});
    if (won) tone('win');
  }
  launch.addEventListener('click', start);
  pauseButton.addEventListener('click', () => pause(true));

  function spawn() {
    sequence++;
    const rock=sequence % 3 === 0 || (beans >= 7 && sequence % 7 === 0);
    objects.push({x:.075+Math.random()*.85,y:-.06,rock,angle:Math.random()*tau,
      speed:(.29+.012*beans)*(rock?1.12:1),phase:Math.random()*tau});
  }
  function burst(x,y,color) {
    if (motion.matches) return;
    for(let i=0;i<12;i++) {
      const angle=tau*i/12, speed=20+Math.random()*80;
      sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.48,color});
    }
  }
  function update(dt) {
    const edge=radius/width;
    const dir=Number(keyset.has('ArrowRight'))-Number(keyset.has('ArrowLeft'));
    if(dir) target+=dir*dt*.94;
    target=clamp(target,edge,1-edge);
    const delta=target-ship;
    ship+=delta*(1-Math.exp(-dt*19));roll+=(clamp(delta*2.4,-.19,.19)-roll)*(1-Math.exp(-dt*12));
    grace=Math.max(0,grace-dt);sinceDrop+=dt;
    const interval=1.03-.025*beans;
    if (sinceDrop>=interval) {sinceDrop=0;spawn();}
    for(const item of objects) {
      const oldY=item.y*height;
      item.y+=dt*item.speed;
      const x=item.x*width,y=item.y*height;
      const catchWidth=radius*(item.rock ? .83 : .99);
      if(y>=shipY-13 && oldY<=shipY+12 && Math.abs(x-ship*width)<catchWidth) {
        item.done=true;
        if(item.rock && grace<=0) {
          shields--;grace=1;burst(x,y,'#ff9c87');tone('hit');updateHud();
          live.textContent='برخورد! '+digits.format(shields)+' سپر مونده.';
          if(!shields){finish(false);break;}
        } else if(!item.rock) {
          beans++;burst(x,y,'#ffda91');updateHud();
          if(beans>=goal){finish(true);break;}
          tone('bean');live.textContent=digits.format(beans)+' دانه از ۱۲';
        }
      }
    }
    objects=objects.filter(item=>!item.done && item.y<1.13);
    for(const p of sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;}
    sparks=sparks.filter(p=>p.life>0);
  }

  function drawShip(x,y,scale,tilt) {
    pen.save();pen.translate(x,y);pen.rotate(tilt);pen.scale(scale,scale);
    for(const jet of [-17,17]) {
      const tail=motion.matches?11:13+Math.sin(time*13)*3;
      const glow=gradient(pen,0,24,0,26+tail,[[0,'#fff0b7'],[.25,'#ffa66d'],[1,'#df63bc00']]);
      shape(pen,'M'+(jet-5)+' 24 Q'+jet+' '+(26+tail*1.8)+' '+(jet+5)+' 24Z',glow);
    }
    pen.drawImage(cruiser,-70,-40,140,80);pen.restore();
  }
  function paint() {
    pen.clearRect(0,0,width,height);
    if(phase==='ready') {
      const small=width<650;
      drawShip(width*(small ? .43 : .28),height*(small ? .84 : .71)+(motion.matches?0:Math.sin(time*1.4)*3),small ? .95 : 1.5,-.08);
      return;
    }
    for(const item of objects) {
      const x=item.x*width,y=item.y*height;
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
    shipY=height-Math.max(35,height*.112);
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
    if(!visible) pause(); else {last=0;wake();}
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
    activePointer=event.pointerId;dragOrigin=event.clientX;shipOrigin=ship;
    field.setPointerCapture(activePointer);
    if(event.pointerType==='mouse')target=(event.clientX-field.getBoundingClientRect().left)/width;
  });
  field.addEventListener('pointermove',event=>{
    if(phase!=='playing'||!event.isPrimary) return;
    if(event.pointerType==='mouse') target=(event.clientX-field.getBoundingClientRect().left)/width;
    else if(event.pointerId===activePointer) target=shipOrigin+(event.clientX-dragOrigin)/width;
  });
  field.addEventListener('lostpointercapture',()=>{activePointer=null;});
})();