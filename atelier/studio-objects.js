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
  dial.add(outer,inner);
  const marks=face(2.76,2.76,(ctx,w,h)=>{
    ctx.translate(w/2,h/2);
    for(let i=0;i<60;i++){
      const deep=i%5===0;ctx.fillStyle=deep?'#dca47c':'#71808c';
      ctx.fillRect(-.9,-w*.463,deep?2:1,deep?9:4);ctx.rotate(turn/60);
    }
  });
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
function chip(w,h,color,paint){
  const group=new Group(),d=.09;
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
  const group=new Group();
  const colors=['#443d5d','#b58366','#cbc3af'];
  colors.forEach((color,i)=>{
    const tile=chip(.78,.93,color,(ctx,w,h)=>{
      ctx.fillStyle=i===2?'#332b29':'#f6eadb';
      if(i===2){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(w*.65)+'px serif';ctx.fillText('آ',w*.52,h*.46);}
      else{ctx.lineWidth=w*.015;ctx.strokeStyle=ctx.fillStyle;ctx.strokeRect(w*.18,h*.19,w*.4,h*.3);ctx.strokeRect(w*.38,h*.38,w*.42,h*.32);}
      ctx.fillRect(w*.16,h*.84,w*.43,h*.014);
    });
    tile.position.set(-.32+i*.39,-.75+i*.045,.2+i*.10);tile.rotation.z=.32-i*.24;group.add(tile);
  });return group;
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
export function instruments(redraw){
  const dial=seal(),flow=flowMap(),reservations=flowMap(true),palette=specimens(),devicesGroup=devices(redraw);
  const stamp=iconDisk('check',.30);stamp.position.set(1.1,-.72,.23);
  const group=new Group();group.add(dial,flow,reservations,palette,devicesGroup,stamp);
  function show(object,value){object.visible=value>.008;if(object.visible)object.scale.setScalar(value);}
  return {group,update(p){
    show(dial,p.dial);dial.rotation.set(.16,-.16,.22+p.flow*.42);dial.position.z=-.34;
    show(flow,p.booking?0:p.flow);show(reservations,p.booking?p.flow:0);
    flow.rotation.set(-.22,-.18,.08);reservations.rotation.set(-.22,-.18,.08);
    show(palette,p.palette);
    show(devicesGroup,p.devices);devicesGroup.rotation.y=.07;
    show(stamp,p.stamp);
  }};
}
