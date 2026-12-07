import {sampleOrder} from './order-story.js';
import {CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,PlaneGeometry,SRGBColorSpace} from '../sculpture/three-runtime.js';

const turn=2*Math.PI;
function metal(color,roughness=.28){
  return new MeshPhysicalMaterial({color,roughness,metalness:.84,clearcoat:.6,side:2});
}
const titanium=metal(0x646d83),copper=metal(0xcf8d68),graphite=metal(0x303442,.30);
function surface(uCount,vCount,point,material){
  const geometry=new PlaneGeometry(1,1,uCount,vCount);
  const position=geometry.attributes.position;
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
    position.setXYZ(j*(uCount+1)+i,...point(i/uCount,j/vCount));
  }
  geometry.computeVertexNormals();
  return new Mesh(geometry,material);
}
// A turned bezel with a knurled outer wall, a flat shoulder and a tapered lip.
function bezel(radius,width,depth,material,knurled=false){
  const profile=[[radius-width,depth],[radius-.015,depth],[radius,depth-.025],[radius,-depth],[radius-.018,-depth-.014],[radius-width,-depth],[radius-width,depth]];
  return surface(knurled?288:72,profile.length-1,(u,v)=>{
    const [r,z]=profile[Math.round(v*(profile.length-1))];
    const tooth=knurled&&r===radius?.012*Math.cos(72*turn*u):0;
    return [(r+tooth)*Math.cos(turn*u),(r+tooth)*Math.sin(turn*u),z];
  },material);
}
function face(w,h,paint,width=480){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=Math.round(width*h/w);
  const ctx=canvas.getContext('2d');paint(ctx,canvas.width,canvas.height);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  return new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}));
}
function seal(){
  const dial=new Group();
  const outer=bezel(1.40,.11,.08,titanium,true),inner=bezel(1.23,.019,.032,copper);
  const shoulder=bezel(1.335,.042,.105,graphite);
  const lip=bezel(1.363,.017,.108,copper);
  dial.add(outer,inner,shoulder,lip);
  const marks=face(2.76,2.76,(ctx,w,h)=>{
    ctx.translate(w/2,h/2);
    const field=ctx.createRadialGradient(-w*.09,-h*.23,2,0,0,w*.51);
    field.addColorStop(0,'#444151');field.addColorStop(.63,'#262632');field.addColorStop(1,'#111720');
    ctx.fillStyle=field;ctx.beginPath();ctx.arc(0,0,w*.473,0,turn);ctx.fill();
    // Interlaced engine-turning is cut into the face, underneath the metal band.
    for(let band=0;band<24;band++){
      ctx.beginPath();
      for(let j=0;j<=540;j++){
        const angle=j/540*turn;
        const radius=w*(.21+band*.007+.050*Math.cos(12*angle+band*.23));
        const x=radius*Math.cos(angle),y=radius*Math.sin(angle);
        if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle=band%3===0?'#ab8c854f':'#a2a3b941';ctx.lineWidth=.85;ctx.stroke();
    }
    for(let i=0;i<60;i++){
      const deep=i%5===0;ctx.fillStyle=deep?'#deb28e':'#838794';
      ctx.fillRect(-.9,-w*.463,deep?2:1,deep?9:4);ctx.rotate(turn/60);
    }
  },704);
  marks.position.z=.09;dial.add(marks);return dial;
}
function iconDisk(kind,radius){
  const disk=new Group(),ring=bezel(radius,.045,.045,copper);
  const symbol=face(radius*1.94,radius*1.94,(c,w,h)=>{
    c.beginPath();c.arc(w/2,h/2,w*.496,0,turn);c.fillStyle=kind==='check'?'#34514c':'#242733';c.fill();
    c.scale(w/100,h/100);c.strokeStyle=kind==='check'?'#d8f6dd':'#f1c79f';c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
    c.beginPath();
    if(kind==='check'){c.moveTo(29,51);c.lineTo(43,65);c.lineTo(72,34);}
    if(kind==='select'){c.moveTo(31,27);c.lineTo(70,50);c.lineTo(52,54);c.lineTo(44,71);c.closePath();}
    if(kind==='clock'){c.arc(50,50,21,0,turn);c.moveTo(50,35);c.lineTo(50,50);c.lineTo(62,57);}
    if(kind==='calendar'){c.roundRect(29,33,42,38,5);c.moveTo(29,45);c.lineTo(71,45);c.moveTo(40,26);c.lineTo(40,39);c.moveTo(59,26);c.lineTo(59,39);}
    if(kind==='form'){c.roundRect(31,28,38,44,5);c.moveTo(39,42);c.lineTo(61,42);c.moveTo(39,53);c.lineTo(55,53);}
    c.stroke();
  },160);
  symbol.position.z=.048;disk.add(ring,symbol);return disk;
}
function flowMap(booking=false){
  const group=new Group();
  const bend=booking?-.48:.55;
  const route=t=>[-1.22+2.44*t,bend*Math.sin(turn*t-.65),.23*Math.sin(Math.PI*t)];
  const base=chip(3.08,1.76,'#171e28',(c,w,h)=>{
    c.strokeStyle='#424550';c.lineWidth=1;
    for(let i=1;i<16;i++){const x=w*i/16;c.beginPath();c.moveTo(x,h*.1);c.lineTo(x,h*.9);c.stroke();}
    for(let i=1;i<9;i++){const y=h*i/9;c.beginPath();c.moveTo(w*.055,y);c.lineTo(w*.945,y);c.stroke();}
    c.fillStyle='#8c7970';
    for(const x of [.09,.91])for(const y of [.14,.86]){c.beginPath();c.arc(x*w,y*h,2,0,turn);c.fill();}
  });
  base.position.z=-.16;group.add(base);
  const foot=bezel(.045,.018,.018,titanium);
  for(const x of [-1.28,1.28])for(const y of [-.65,.65]){
    const rivet=foot.clone();rivet.position.set(x,y,-.09);group.add(rivet);
  }
  const pipe=surface(100,12,(t,v)=>{
    const [x,y,z]=route(t),dy=bend*turn*Math.cos(turn*t-.65),length=Math.hypot(dy,2.44);
    return [x-.058*Math.cos(turn*v)*dy/length,y+.058*Math.cos(turn*v)*2.44/length,z+.058*Math.sin(turn*v)];
  },copper);
  group.add(pipe);
  for(const [i,t] of [.025,.50,.97].entries()){
    const n=iconDisk((booking?['calendar','clock','check']:['select','form','check'])[i],i===1?.36:.29);
    const [x,y,z]=route(t);n.position.set(x,y,z+.10);group.add(n);
  }
  return group;
}
// Each chip has a rounded, angled shoulder and a printed enamel face.
function chip(w,h,color,paint,d=.09){
  const group=new Group();
  const edge=surface(80,4,(u,v)=>{
    const angle=turn*u,cs=Math.cos(angle),sn=Math.sin(angle);
    const radius=(Math.abs(cs/(w/2))**10+Math.abs(sn/(h/2))**10)**(-.1);
    const bevel=(v===0||v===1)?.025:0;
    return [(radius-bevel)*cs,(radius-bevel)*sn,(v-.5)*d];
  },graphite);
  const front=face(w*.98,h*.98,(ctx,width,height)=>{
    ctx.beginPath();ctx.roundRect(0,0,width,height,Math.min(width,height)*.13);ctx.clip();
    ctx.fillStyle=color;ctx.fillRect(0,0,width,height);paint(ctx,width,height);
  });
  front.position.z=d/2+.001;group.add(edge,front);return group;
}
function specimens(){
  const group=new Group(),leaves=[];
  const colors=['#443d5d','#ac7257','#c7bca9'];
  colors.forEach((color,i)=>{
    const leaf=new Group();
    const tile=chip(.70,1.07,color,(ctx,w,h)=>{
      ctx.fillStyle=i===2?'#332b29':'#f6eadb';
      if(i===2){
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(w*.62)+'px serif';ctx.fillText('آ',w*.50,h*.43);
      }else{
        ctx.save();ctx.beginPath();ctx.rect(w*.13,h*.13,w*.74,h*.54);ctx.clip();
        ctx.strokeStyle=i===0?'#d5c6e4':'#eec7a8';ctx.lineWidth=w*.015;
        for(let k=0;k<11;k++){
          ctx.beginPath();
          if(i===0)ctx.arc(w*.2,h*.67,w*(.16+k*.075),0,turn);
          else ctx.rect(w*(.05+k*.057),h*(.06+k*.035),w*.48,h*.38);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.fillRect(w*.14,h*.76,w*.72,h*.005);
    });
    tile.position.y=.38;leaf.add(tile);leaf.position.set(.03,-1.02,.12+i*.11);
    leaves.push(leaf);group.add(leaf);
  });
  const eyelet=bezel(.072,.028,.022,copper);eyelet.position.set(.03,-1.02,.41);group.add(eyelet);
  return {group,open(amount){leaves.forEach((leaf,i)=>leaf.rotation.z=(1-i)*(.10+amount*.75)-.12);}};
}
function devices(redraw){
  const group=new Group();
  let phoneFace;
  const phone=chip(.76,1.43,'#151921',(ctx,w,h)=>{
    ctx.fillStyle='#41414c';ctx.fillRect(w*.25,h*.22,w*.50,h*.08);
    const art=new Image();
    art.onload=()=>{
      ctx.drawImage(art,0,0,art.width,Math.min(art.height,art.width*h/w),0,0,w,h);
      ctx.fillStyle='#171821';ctx.beginPath();ctx.roundRect(w*.36,h*.029,w*.28,h*.036,h*.02);ctx.fill();
      phoneFace.material.map.needsUpdate=true;redraw();
    };art.src=new URL('../previews/cheft-mobile.webp',import.meta.url);
  });
  phoneFace=phone.children[1];
  phone.position.set(-.99,-.28,.44);phone.rotation.set(-.03,-.12,.08);
  const wire=chip(2.48,1.47,'#181e2a',(ctx,w,h)=>{
    ctx.strokeStyle='#677189';ctx.lineWidth=2;
    for(let i=1;i<8;i++){const x=w*i/8;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let i=1;i<5;i++){const y=h*i/5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  });
  wire.position.set(.13,.21,-.19);group.add(wire,phone);return group;
}
// A bent sheet feeds through a slot. The UV window moves with the paper so
// the printed letters keep their height even while only a few rows are visible.
function receiptPress(redraw){
  const group=new Group();
  const housing=chip(2.58,1.19,'#202632',(ctx,w,h)=>{
    const coat=ctx.createLinearGradient(0,0,w,h);
    coat.addColorStop(0,'#424b59');coat.addColorStop(.42,'#262d39');coat.addColorStop(1,'#121721');
    ctx.fillStyle=coat;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#a1adbb24';ctx.lineWidth=1;
    for(let i=12;i<h;i+=3){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}
    ctx.fillStyle='#0b1019';ctx.beginPath();ctx.roundRect(w*.12,h*.24,w*.4,h*.3,6);ctx.fill();
    ctx.fillStyle='#cfba9c';ctx.font='italic '+Math.round(w*.076)+'px Georgia';ctx.fillText('Bitter',w*.17,h*.45);
    ctx.fillStyle='#9ec7ac';ctx.beginPath();ctx.arc(w*.81,h*.38,w*.013,0,turn);ctx.fill();
    ctx.strokeStyle='#8c909b';ctx.beginPath();ctx.arc(w*.81,h*.38,w*.030,0,turn);ctx.stroke();
    ctx.fillStyle='#090c11';ctx.fillRect(w*.11,h*.78,w*.78,h*.07);
  },.48);
  housing.position.set(0,.52,-.03);group.add(housing);
  const lip=chip(2.18,.088,'#997860',(ctx,w,h)=>{
    const shine=ctx.createLinearGradient(0,0,0,h);shine.addColorStop(0,'#efd2b9');shine.addColorStop(.47,'#896952');shine.addColorStop(1,'#412f2e');
    ctx.fillStyle=shine;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#291e1a';for(let x=0;x<w;x+=5)ctx.fillRect(x,h*.6,1,h*.4);
  });
  lip.position.set(0,.085,.26);group.add(lip);
  const screws=bezel(.046,.025,.02,titanium);
  for(const x of [-1.10,1.10]){const screw=screws.clone();screw.position.set(x,.89,.23);group.add(screw);}
  const width=1.65,length=1.39,rows=28,columns=66;
  const geometry=new PlaneGeometry(width,length,columns,rows);
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=540;
  const context=canvas.getContext('2d');
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
  const sheet=new Mesh(geometry,new MeshBasicMaterial({map:texture,side:2,toneMapped:false}));
  group.add(sheet);
  let booking=false,detached=false,lastFeed=-1;
  function print(){
    const c=context,w=canvas.width,h=canvas.height;
    const wash=c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#ac9c90');wash.addColorStop(.16,'#e1d3bc');wash.addColorStop(.72,'#e9dcc6');wash.addColorStop(1,'#ccbaa2');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    c.textAlign='right';c.direction='rtl';c.fillStyle='#57483e';c.font='26px Estedad, Tahoma';c.fillText('بیتر  /  رسید نمونه',w-48,82);
    c.fillStyle='#26242a';c.font='bold 59px Estedad, Tahoma';c.fillText(booking?'تأیید نوبت':'ثبت سفارش',w-48,179);
    c.strokeStyle='#857566';c.lineWidth=2;c.setLineDash([6,7]);c.beginPath();c.moveTo(48,221);c.lineTo(w-48,221);c.stroke();c.setLineDash([]);
    c.font='32px Estedad, Tahoma';c.fillText(booking?'جلسهٔ طراحی  ·  ساعت ۱۰':'طراحی سایت  ·  چفت',w-48,294);
    c.fillStyle='#605449';c.font='24px Estedad, Tahoma';c.fillText('کد پیگیری نمونه',w-48,363);
    c.direction='ltr';c.textAlign='left';c.fillStyle='#30292b';c.font='bold 39px monospace';if(!detached)c.fillText(sampleOrder(booking).code,49,369);
    for(let i=0;i<74;i++){const x=50+i*7.3;c.fillRect(x,416,1+(i*7%5),52);}
    texture.needsUpdate=true;
  }
  print();document.fonts.ready.then(()=>{print();redraw();});
  return {group,update(value,variant,lifted){
    if(variant!==booking||lifted!==detached){booking=variant;detached=lifted;print();}
    const feed=Math.max(.015,Math.min(1,value));
    if(feed===lastFeed)return;
    const pos=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let j=0;j<=rows;j++){
      const v=j/rows,t=v*feed;
      for(let i=0;i<=columns;i++){
        const u=i/columns,index=j*(columns+1)+i;
        const tooth=j===rows&&i%2===1?.021:0;
        pos.setXYZ(index,(u-.5)*width,.14-length*t+tooth,.265+.29*Math.sin(t*2.35)+.035*(u-.5)*Math.sin(t*3));
        uv.setXY(index,u,feed*(1-v));
      }
    }
    pos.needsUpdate=true;uv.needsUpdate=true;lastFeed=feed;
  }};
}
function paperPlane(){
  const group=new Group(),tip=[.69,.55,.09],tail=[-.71,.01,0],fold=[-.15,-.16,.22];
  const triangles=[
    [tail,tip,fold,0xc0e2e8],[fold,tip,[-.11,-.57,.01],0x50839d],
    [[-.11,-.57,.01],tip,[-.006,-.29,.032],0x2d536d],
    [[-.006,-.29,.032],tip,[.39,-.43,.14],0xe1e7db]
  ];
  for(const [a,b,c,color] of triangles){
    const geometry=new PlaneGeometry(1,1);
    const vertices=geometry.attributes.position;
    [a,b,c,c].forEach((point,i)=>vertices.setXYZ(i,...point));geometry.computeVertexNormals();
    group.add(new Mesh(geometry,new MeshPhysicalMaterial({color,metalness:.68,roughness:.27,clearcoat:.6,side:2})));
  }
  return group;
}
function ownerChat(redraw){
  const group=new Group(),device=new Group(),glider=paperPlane();
  const body=chip(1.94,2.94,'#171e28',()=>{},.18);
  const screenWidth=1.79,screenHeight=2.76;
  const screen=face(screenWidth,screenHeight,()=>{},560);
  screen.position.z=.096;screen.renderOrder=1;device.add(body,screen);
  // Keep the landing point in the same coordinate system as the message artwork.
  const slot={x:.49,y:.682};
  let booking=false;
  function paintChat(){
    const sample=sampleOrder(booking);
    const canvas=screen.material.map.image,c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    c.save();c.clearRect(0,0,w,h);c.beginPath();c.roundRect(0,0,w,h,w*.092);c.clip();
    const night=c.createLinearGradient(0,0,w,h);
    night.addColorStop(0,'#182937');night.addColorStop(1,'#0e1a24');c.fillStyle=night;c.fillRect(0,0,w,h);
    c.strokeStyle='#bfd5dd13';c.lineWidth=2;
    for(let i=-1;i<7;i++)for(let j=0;j<12;j++){
      const x=(i+.45*(j%2))*100,y=j*82;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+17,y-8);c.lineTo(x+13,y+11);c.closePath();c.stroke();
    }
    c.fillStyle='#192330';c.fillRect(0,0,w,h*.23);
    c.fillStyle='#080e16';c.beginPath();c.roundRect(w*.35,h*.023,w*.30,h*.028,12);c.fill();
    c.textAlign='right';c.direction='rtl';c.fillStyle='#eff4f4';c.font='bold 40px Estedad,Tahoma';c.fillText('ربات بیتر',w*.91,h*.14);
    c.fillStyle='#98bac9';c.font='24px Estedad,Tahoma';c.fillText('تلگرام صاحب سایت',w*.91,h*.197);
    c.fillStyle='#5e99ad';c.beginPath();c.arc(w*.14,h*.146,w*.058,0,turn);c.fill();
    c.fillStyle='white';c.beginPath();c.moveTo(w*.101,h*.147);c.lineTo(w*.173,h*.128);c.lineTo(w*.155,h*.165);c.lineTo(w*.134,h*.151);c.fill();
    c.fillStyle='#2c4252';c.beginPath();c.roundRect(w*.055,h*.30,w*.87,h*.46,22);c.fill();
    c.fillStyle='#e7bb91';c.font='bold 41px Estedad,Tahoma';c.fillText(sample.heading,w*.85,h*.386);
    c.fillStyle='#f2efea';c.font='30px Estedad,Tahoma';c.fillText(sample.detail,w*.85,h*.47);
    c.fillStyle='#c9d2d3';c.font='25px Estedad,Tahoma';c.fillText('درخواست '+sample.name,w*.85,h*.537);
    c.strokeStyle='#d5dee332';c.beginPath();c.moveTo(w*.12,h*.568);c.lineTo(w*.85,h*.568);c.stroke();
    c.fillStyle='#c2d6dc';c.font='20px Estedad,Tahoma';c.fillText('کد پیگیری',w*.85,h*.612);
    c.textAlign='center';c.font='20px Estedad,Tahoma';c.fillStyle='#afc2c9';c.fillText('نمایش با اطلاعات آزمایشی',w*.5,h*.865);
    c.fillStyle='#71858f';c.beginPath();c.roundRect(w*.36,h*.965,w*.28,h*.008,8);c.fill();
    c.restore();screen.material.map.needsUpdate=true;
  }
  paintChat();document.fonts.ready.then(()=>{paintChat();redraw();});
  const tags=[false,true].map(variant=>face(1,.27,(c,w,h)=>{
    c.beginPath();c.roundRect(1,1,w-2,h-2,h*.2);c.fillStyle='#e5cdaa';c.fill();
    c.lineWidth=5;c.strokeStyle='#b18665';c.stroke();c.fillStyle='#30292b';c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+Math.round(h*.65)+'px monospace';c.fillText(sampleOrder(variant).code,w*.5,h*.53);
  },390));
  // The screen and printed transfers both use alpha around their rounded corners.
  for(const tag of tags)tag.renderOrder=2;
  group.add(device,glider,...tags);
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  return {group,update(p){
    const outgoing=p.score>6;
    const t=outgoing?1:p.delivery;
    group.scale.setScalar(outgoing?p.delivery:1);
    group.visible=p.delivery>.0001;
    if(!group.visible)return;
    if(p.booking!==booking){booking=p.booking;paintChat();}
    const enter=smooth((t-.10)/.82);
    device.scale.setScalar(.58+.42*enter);
    device.position.set(.13+(1-enter)*2.65,-(1-enter)*.35,-(1-enter)*.6);
    device.rotation.y=(1-enter)*-.72;
    device.visible=enter>.001;
    glider.position.set(-.83+(1-enter)*1.5,.75+(1-enter)*.24+.043*p.sway,.28);
    glider.rotation.set(.16,-.17+.08*p.sway,.32-(1-enter)*.75+.035*p.sway);
    glider.scale.setScalar(.60*enter);glider.visible=enter>.001;
    const flight=smooth(t/.94),arc=Math.sin(Math.PI*flight);
    // Source is the middle of the printed code row on the fully exposed curved sheet.
    const destX=.13+(slot.x-.5)*screenWidth,destY=(.5-slot.y)*screenHeight;
    for(const [i,tag] of tags.entries()){
      tag.visible=Boolean(i)===p.booking;
      if(!tag.visible)continue;
      tag.position.set(-.49+(destX+.49)*flight-.56*arc,-.76+(destY+.76)*flight+.86*arc,.56+(.12-.56)*flight+.39*arc);
      tag.rotation.set(.08*(1-flight),-.24*arc,.18*arc);
      tag.scale.setScalar(.51+.49*flight+.42*arc);
    }
  }};
}
export function instruments(redraw){
  const dial=seal(),flow=flowMap(),reservations=flowMap(true),palette=specimens(),devicesGroup=devices(redraw);
  const press=receiptPress(redraw),chat=ownerChat(redraw);
  const marker=surface(32,16,(u,v)=>{
    const latitude=Math.PI*v;
    return [.082*Math.cos(turn*u)*Math.sin(latitude),.082*Math.cos(latitude),.082*Math.sin(turn*u)*Math.sin(latitude)];
  },copper);
  const collar=bezel(.09,.017,.013,titanium);marker.add(collar);
  const onTrack=marker.position.clone();
  const stamp=iconDisk('check',.30);stamp.position.set(1.1,-.72,.23);
  const group=new Group();group.add(dial,flow,reservations,palette.group,devicesGroup,stamp,press.group,chat.group,marker);
  function show(object,value){object.visible=value>.008;if(object.visible)object.scale.setScalar(value);}
  return {group,update(p){
    marker.position.set(p.mx,p.my,p.mz);

    marker.rotation.z=p.roll;
    show(dial,p.dial);dial.rotation.set(.16,-.16,.22+p.flow*.42+p.sway*.034);dial.position.z=-.34;
    show(flow,p.booking?0:p.flow);show(reservations,p.booking?p.flow:0);
    flow.rotation.set(-.22,-.18,.08);reservations.rotation.set(-.22,-.18,.08);
    if(p.flow>.01){
      const u=Math.max(.08,Math.min(.92,.59+(p.score-1)*.92));
      onTrack.set(-1.22+2.44*u,(p.booking?-.48:.55)*Math.sin(turn*u-.65),.23*Math.sin(Math.PI*u)+.08);
      onTrack.applyQuaternion(flow.quaternion).multiplyScalar(p.flow);
      marker.position.lerp(onTrack,p.flow*p.flow);
    }
    show(palette.group,p.palette);palette.open(p.palette);
    show(devicesGroup,p.devices);devicesGroup.rotation.y=.07;
    show(stamp,p.stamp);
    const departing=Math.min(1,p.delivery*1.6);
    show(press.group,p.printer);
    press.group.position.x=-1.85*departing;
    press.group.rotation.y=-.46*departing;
    if(press.group.visible)press.update(p.feed,p.booking,p.delivery>.0001);
    chat.update(p);
    marker.visible=p.delivery<.04;
  }};
}
