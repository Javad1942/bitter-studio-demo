import {sampleOrder} from './order-story.js?v=handover';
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
// A pair of rounded, interlocked wire loops carries the attached URL.
function linkFitting(){
  const group=new Group();
  const loop=surface(72,12,(u,v)=>{
    const a=turn*u,b=turn*v;
    const nx=Math.cos(a)/.24,ny=Math.sin(a)/.14,length=Math.hypot(nx,ny);
    return [.24*Math.cos(a)+.045*Math.cos(b)*nx/length,
      .14*Math.sin(a)+.045*Math.cos(b)*ny/length,.045*Math.sin(b)];
  },copper);
  const partner=loop.clone();partner.material=titanium;
  loop.position.x=-.14;partner.position.x=.14;partner.rotation.x=1.04;
  group.add(loop,partner);return group;
}
function finishedSite(redraw){
  const window=new Group(),mobile=new Group(),fitting=linkFitting();
  const housing=chip(2.94,1.98,'#333844',()=>{},.12);
  const phone=chip(.82,1.61,'#232a30',()=>{},.09);
  const desktopFace=face(2.82,1.86,()=>{},768),mobileFace=face(.755,1.48,()=>{},320);
  desktopFace.position.z=.071;mobileFace.position.z=.055;
  desktopFace.renderOrder=3;mobileFace.renderOrder=5;
  phone.children[1].renderOrder=4;
  window.add(housing,desktopFace);mobile.add(phone,mobileFace);
  const images=new Map();let current=null;
  function paintView(mesh,image,order,small){
    const map=mesh.material.map,c=map.image.getContext('2d'),w=map.image.width,h=map.image.height;
    const bar=small?Math.round(h*.041):Math.round(h*.13),radius=small?w*.09:w*.033;
    c.clearRect(0,0,w,h);c.save();c.beginPath();c.roundRect(0,0,w,h,radius);c.clip();
    c.fillStyle='#252b35';c.fillRect(0,0,w,h);
    c.fillStyle=order.slug==='cheft'?'#df4330':'#ede7d7';c.fillRect(0,bar,w,h-bar);
    if(image?.naturalWidth){
      const crop=Math.min(image.height,image.width*(h-bar)/w);
      c.drawImage(image,0,0,image.width,crop,0,bar,w,h-bar);
    }
    if(!small){
      for(const [i,tone] of ['#cd9c83','#c1b19b','#8eafa1'].entries()){
        c.fillStyle=tone;c.beginPath();c.arc(w*(.044+.027*i),bar*.50,w*.006,0,turn);c.fill();
      }
      c.fillStyle='#373e49';c.beginPath();c.roundRect(w*.20,bar*.18,w*.59,bar*.65,bar*.27);c.fill();
      c.fillStyle='#e2d9cb';c.textAlign='center';c.direction='rtl';
      c.font='600 '+Math.round(bar*.38)+'px Estedad,Tahoma';c.fillText('سایت '+order.site,w*.495,bar*.65);
    }else{
      c.fillStyle='#10151c';c.beginPath();c.roundRect(w*.37,bar*.2,w*.26,bar*.4,bar/2);c.fill();
    }
    c.restore();map.needsUpdate=true;
  }
  function select(order){
    if(current===order)return;
    current=order;
    for(const [kind,mesh] of [['desktop',desktopFace],['mobile',mobileFace]]){
      const key=order.slug+'-'+kind;
      if(!images.has(key)){
        const image=new Image();images.set(key,image);
        image.onload=()=>{if(current===order){paintView(mesh,image,order,kind==='mobile');redraw();}};
        image.src=new URL('../previews/'+key+'.webp',import.meta.url);
      }
      paintView(mesh,images.get(key),order,kind==='mobile');
    }
  }
  return {window,mobile,fitting,select};
}
// Two machined enclosures share a tracking plate. Paint their displays only
// when the record or its status changes; scrolling moves the meshes themselves.
function orderConsole(redraw){
  const desk=new Group(),reader=new Group();
  const panel=chip(3.12,2.24,'#333244',()=>{},.19);
  const handset=chip(1.95,2.92,'#62584e',()=>{},.22);
  const display=face(2.94,1.94,()=>{},768),paper=face(1.77,2.64,()=>{},560);
  display.position.set(0,.034,.105);paper.position.set(0,.012,.12);
  for(const item of [display,paper])item.renderOrder=1;
  // A rear hinge and weighted foot keep the owner's console on the desk.
  const hinge=chip(.92,.44,'#4e4b54',()=>{},.28);
  hinge.position.set(0,-1.09,-.22);hinge.rotation.x=-.26;
  const foot=chip(1.63,.105,'#8e8279',()=>{},.43);
  foot.position.set(0,-1.32,-.17);
  desk.add(hinge,foot,panel,display);reader.add(handset,paper);
  const speaker=chip(.41,.026,'#161e20',()=>{},.01);
  speaker.position.set(0,1.392,.119);reader.add(speaker);
  const home=chip(.45,.025,'#b7ac97',()=>{},.01);
  home.position.set(0,-1.37,.119);reader.add(home);
  for(const x of [-1.25,1.25]){
    const rivet=bezel(.034,.009,.009,copper);rivet.position.set(x,-1.035,.10);desk.add(rivet);
  }
  const carriage=chip(.24,.17,'#d7c6ae',(c,w,h)=>{
    c.fillStyle='#85786c';for(let i=1;i<=3;i++)c.fillRect(w*(.23+i*.11),h*.26,3,h*.48);
  },.067);
  carriage.renderOrder=3;carriage.children[1].renderOrder=3;desk.add(carriage);
  let booking=false,started=false,lookupFailed=false,attached=false,addressStep=0;
  function paint(mesh,draw){
    const map=mesh.material.map,c=map.image.getContext('2d'),w=map.image.width,h=map.image.height;
    c.save();c.clearRect(0,0,w,h);c.scale(w/600,h/600);
    const box=(x,y,width,height,r,color)=>{
      c.fillStyle=color;c.beginPath();c.roundRect(x,y,width,height,r);c.fill();
    };
    const label=(value,x,y,size,color,latin=false)=>{
      c.direction=latin?'ltr':'rtl';c.textAlign=latin?'left':'right';c.fillStyle=color;
      c.font=(latin?'600 '+size+'px monospace':'600 '+size+'px Estedad,Tahoma');
      c.save();c.translate(x,y);c.scale(Math.sqrt(h/w),Math.sqrt(w/h));c.fillText(value,0,0);c.restore();
    };
    c.beginPath();c.roundRect(0,0,600,600,24);c.clip();draw(box,label,c);
    c.restore();map.needsUpdate=true;
  }
  function paintDesk(){
    const order=sampleOrder(booking);
    paint(display,(box,label,c)=>{
      box(0,0,600,600,0,'#1d202d');box(0,0,600,104,0,'#292d3e');
      label('پنل صاحب سایت',558,71,39,'#f3e7d6');label('Bitter',28,67,30,'#d8ab8b',true);
      box(22,134,208,410,19,'#303342');label('کد پرونده',206,205,27,'#ede2d7');
      for(let i=0;i<42;i++)box(37+i*4.2,377,(i%3)+1,58,0,'#b3a5a1');
      label('رسید مشتری',205,490,24,'#c7bab2');
      label(order.name,562,203,44,'#f5e9d8');label(order.detail,562,271,28,'#ccc6c3');
      box(260,307,300,2,0,'#454857');
      if(attached){
        label('لینک سایت آماده',562,377,32,'#d7c3ab');
        box(249,407,316,132,18,'#3d514b');label(order.site,543,467,39,'#e1f1dc');
        const address=order.url.slice(2);
        label(address.slice(0,Math.ceil(address.length*addressStep/6)),268,510,18,'#c2dccb',true);
        return;
      }
      label('وضعیت پرونده',562,368,27,'#bebdc7');
      label(started?'در حال انجام':'در انتظار بررسی',562,441,38,started?'#b6e0c3':'#e5bf9e');
      box(281,476,258,54,24,'#111720');box(290,498,240,8,4,started?'#7fa98e':'#8c7c75');
    });
  }
  function paintReader(){
    const order=sampleOrder(booking);
    paint(paper,(box,label,c)=>{
      box(0,0,600,600,0,'#efe3cf');box(0,0,600,165,0,'#28453e');
      label('Bitter',35,52,29,'#bfd6c3',true);label('پیگیری من',546,133,64,'#f3ead7');
      label('کد روی رسید',548,226,37,'#584b44');
      c.setLineDash([6,7]);c.strokeStyle='#a89b8c';c.beginPath();c.moveTo(32,338);c.lineTo(568,338);c.stroke();c.setLineDash([]);
      if(attached&&!lookupFailed){
        label('تحویل شد',548,427,56,'#2c5e50');
        box(35,476,530,93,20,'#28453e');label('ورود به '+order.site,530,539,44,'#eff2df');
        return;
      }
      label(order.detail,548,395,36,'#413c37');label('آخرین وضعیت',548,453,32,'#675d52');
      box(35,476,530,93,20,lookupFailed?'#e7caba':'#cbdac1');label(lookupFailed?'کد پیدا نشد':'در حال انجام',521,540,53,lookupFailed?'#6a4234':'#284337');
      c.save();c.translate(88,522);c.scale(1,.67);c.strokeStyle=lookupFailed?'#855745':'#52775e';c.lineWidth=5;
      c.beginPath();c.arc(0,0,24,0,turn);c.stroke();
      c.beginPath();c.moveTo(0,-14);c.lineTo(0,0);c.lineTo(lookupFailed?0:10,lookupFailed?5:6);c.stroke();c.restore();
    });
  }
  function repaint(){paintDesk();paintReader();}
  repaint();document.fonts.ready.then(()=>{repaint();redraw();});
  return {desk,reader,update(variant,progress,failed,attach){
    const active=progress>=.50,hasLink=attach>.50;
    const step=Math.round(Math.max(0,Math.min(1,(attach-.60)/.34))*6);
    const addressChanged=step!==addressStep;addressStep=step;
    if(variant!==booking||hasLink!==attached){booking=variant;started=active;lookupFailed=failed;attached=hasLink;repaint();}
    else{
      if(active!==started||addressChanged){started=active;paintDesk();}
      if(failed!==lookupFailed){lookupFailed=failed;paintReader();}
    }
    carriage.visible=!attached;
    carriage.position.set(.03+1.03*progress,-.62,.16);
  }};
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
  let consoleKit,finished;
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  return {group,update(p){
    const outgoing=p.score>12;
    const t=p.score>6?1:p.delivery;
    const panel=outgoing?1:p.panel,started=outgoing?1:p.started,tracking=outgoing?1:p.tracking;
    const attach=outgoing?1:p.attached,open=outgoing?1:p.opened;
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
    glider.scale.setScalar(.60*enter*(1-panel));glider.visible=enter>.001&&panel<.999;
    device.position.x-=2.68*panel;device.rotation.y-=.53*panel;
    device.scale.multiplyScalar(1-panel*.62);device.visible=device.visible&&panel<.999;
    if(panel>.0001&&!consoleKit){
      consoleKit=orderConsole(redraw);group.add(consoleKit.desk,consoleKit.reader);
    }
    if(consoleKit){
      const {desk,reader}=consoleKit;
      desk.visible=panel>.0001&&tracking<.999;
      reader.visible=tracking>.0001&&open<.999;
      if(desk.visible||reader.visible)consoleKit.update(p.booking,started,attach>.50?p.releaseFailed:p.lookupFailed,attach);
      desk.position.set((1-panel)*2.87-tracking*2.83,-(1-panel)*.40,-(1-panel)*.55-.65*tracking);
      desk.rotation.set(-.28*(1-panel),-.58*(1-panel)+.52*tracking,0);
      desk.scale.setScalar((.54+.46*panel)*(1-.62*tracking));
      reader.position.set((1-tracking)*2.65+open*1.35,-(1-tracking)*.48-open*.60,-(1-tracking)*.50);
      reader.rotation.set(-.32*(1-tracking),-.7*(1-tracking),0);
      reader.scale.setScalar((.54+.46*tracking)*(1-open));
    }
    if(attach>.001&&!finished){
      finished=finishedSite(redraw);group.add(finished.window,finished.mobile,finished.fitting);
    }
    if(finished){
      const {window,mobile,fitting}=finished;
      window.visible=mobile.visible=open>.001;fitting.visible=attach>.001;
      if(attach>.001){
        finished.select(sampleOrder(p.booking));
        const dock=smooth((attach-.18)/.82),swing=Math.sin(Math.PI*tracking);
        fitting.position.set(.82*(1-dock)-.18-.54*tracking-.45*open,-.36+.88*(1-dock)-.61*tracking+1.93*open+.48*swing,
          .24+.58*Math.sin(Math.PI*attach)+.52*swing+.27*open);
        fitting.scale.setScalar(dock*(.85+.22*swing-.17*open));
        fitting.rotation.set(.28+.42*swing,.17+.36*Math.sin(attach*Math.PI),.37+.65*(1-dock)+.08*p.sway);
        if(open>.001){
          // The browser unfolds out of the tracking button; leave its mobile view in front.
          window.position.set(-.18*open,-.56*(1-open)+.13*open,-.12);
          window.scale.setScalar(.025+.975*open);
          window.rotation.set(-.48*(1-open),.68*(1-open),-.035);
          mobile.position.set(1.20*open,-.58-.27*open,.41);
          mobile.scale.setScalar(.91*open);mobile.rotation.set(.045,-.13,-.09);
        }
      }
    }
    const flight=smooth(t/.94),arc=Math.sin(Math.PI*flight);
    // Source is the middle of the printed code row on the fully exposed curved sheet.
    const destX=.13+(slot.x-.5)*screenWidth,destY=(.5-slot.y)*screenHeight;
    for(const [i,tag] of tags.entries()){
      tag.visible=Boolean(i)===p.booking;
      if(!tag.visible)continue;
      tag.position.set(-.49+(destX+.49)*flight-.56*arc,-.76+(destY+.76)*flight+.86*arc,.56+(.12-.56)*flight+.39*arc);
      tag.rotation.set(.08*(1-flight),-.24*arc,.18*arc);
      tag.scale.setScalar(.51+.49*flight+.42*arc);
      if(panel>0){
        // Land in the dossier's left-hand well, then cross onto the customer's receipt.
        const panelX=-.854,panelY=.075,readerY=.12;
        const arcPanel=Math.sin(panel*Math.PI),arcReader=Math.sin(tracking*Math.PI);
        tag.position.set(destX+(panelX-destX)*panel-panelX*tracking,
          destY+(panelY-destY)*panel+(readerY-panelY)*tracking+.42*(arcPanel+arcReader),
          .12+.04*panel+.56*(arcPanel+arcReader));
        tag.rotation.set(.14*arcReader,-.28*arcPanel,.12*(arcPanel-arcReader));
        tag.scale.setScalar((1-.12*panel+.42*tracking+.15*(arcPanel+arcReader))*(1-open));
        tag.visible=open<.999;
        tag.position.x+=1.35*open;tag.position.y-=.60*open;
      }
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
