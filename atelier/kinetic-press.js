import {Group} from '../sculpture/three-runtime.js';
import {bezel,copper,face,graphite,metal,surface,titanium,turn} from './metalwork.js';
import {sampleOrder} from './order-story.js?v=handover';

const satin=metal(0xbcc0cb,.25),violet=metal(0x706781,.30);
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};

// A blade is a closed bevelled section swept from the hub to an offset tip.
// Its second profile opens the crown without rebuilding the mesh on scroll.
function sweptBlade(open){
  const profile=[[-1,0],[-.90,.82],[-.42,1],[.85,.78],[1,0],[.89,-.75],[-.89,-.75],[-1,0]];
  return surface(48,profile.length-1,(u,v)=>{
    const [across,top]=profile[Math.round(v*(profile.length-1))];
    const belly=Math.sin(Math.PI*u);
    const radius=.91+.60*u+.10*belly+.032*across;
    const spread=(.12+.22*belly+.13*u)*(1-.16*open);
    const angle=.13+(.94+.31*open)*u+.17*belly+across*spread;
    const thickness=.035+.045*belly;
    const z=-.21+.46*u+.21*belly+open*.31*belly+across*(.065+.17*u)+thickness*top;
    return [radius*Math.cos(angle),radius*Math.sin(angle),z];
  },[satin,copper,violet]);
}
// A continuous ribbon with a triangular silhouette. Quarter twists expose
// the violet reverse and the narrow polished edge as it turns in the light.
function foldedRibbon(){
  const profile=[[-1,0],[-.89,.8],[-.15,1],[.89,.8],[1,0],[.88,-1],[-.88,-1],[-1,0]];
  const ribbon=surface(144,7,(u,v)=>{
    const a=turn*u,[side,height]=profile[Math.round(v*7)];
    const wave=3*a+.32,r=1.27+.16*Math.cos(wave);
    const twist=.90*Math.sin(wave)+.31;
    const width=side*(.14+.055*Math.cos(wave-.8)),thickness=height*.053;
    const radius=r+width*Math.cos(twist)-thickness*Math.sin(twist);
    return [radius*Math.cos(a),radius*Math.sin(a),.31*Math.sin(wave)+width*Math.sin(twist)+thickness*Math.cos(twist)];
  },[copper,violet,satin]);
  for(const [row,count,index] of [[0,1,2],[1,2,0],[3,1,2],[4,3,1]]){
    ribbon.geometry.addGroup(row*144*6,count*144*6,index);
  }
  return ribbon;
}
function rotor(){
  const root=new Group(),wheel=new Group(),carrier=new Group();
  const blade=sweptBlade(0),expanded=sweptBlade(1).geometry,geometry=blade.geometry;
  geometry.morphAttributes.position=[expanded.attributes.position];
  geometry.morphAttributes.normal=[expanded.attributes.normal];blade.updateMorphTargets();
  for(const [row,count,material] of [[0,1,1],[1,1,0],[2,1,0],[3,1,1],[4,2,2],[6,1,1]]){
    geometry.addGroup(row*48*6,count*48*6,material);
  }
  for(let i=0;i<7;i++){
    const leaf=blade.clone();leaf.rotation.z=i*turn/7;wheel.add(leaf);
  }
  // Opposed arcs make the counter-rotation visible even when the dial is still.
  const rail=surface(84,10,(u,v)=>{
    const a=turn*(.027+.414*u),b=turn*v;
    const r=1.48+.034*Math.cos(b);
    return [r*Math.cos(a),r*Math.sin(a),.045*Math.sin(b)];
  },copper);
  const mate=rail.clone();mate.rotation.z=Math.PI;carrier.add(rail,mate);
  const ribbon=foldedRibbon();
  const seat=bezel(1.09,.125,.11,graphite,true);
  const lip=bezel(.995,.039,.096,titanium);
  const scale=face(2.15,2.15,(c,w)=>{
    c.translate(w/2,w/2);
    for(let i=0;i<96;i++){
      c.fillStyle=i%8?'#aeaab7':'#eec7a1';
      c.fillRect(-1.2,-w*.49,i%8?1.4:3,i%8?5:12);
      c.rotate(turn/96);
    }
  },576);
  scale.position.z=.118;root.add(wheel,ribbon,carrier,seat,lip,scale);
  return {root,move(angle,aperture,score,fold){
    root.rotation.set(.16+.16*Math.sin(score*.81),-.17+.17*Math.cos(score*.65),0);
    wheel.visible=fold<.999;ribbon.visible=fold>.001;
    // The vanes retract behind the fixed bearing as the ribbon opens around it.
    if(wheel.visible){
      wheel.scale.setScalar(1-.48*fold);wheel.position.z=-.66*fold;
      wheel.rotation.z=angle+score*.47+.82*fold;
    }
    if(ribbon.visible){
      ribbon.scale.setScalar(.54+.46*fold);ribbon.position.z=.04-.7*(1-fold);
      ribbon.rotation.set(.21*Math.cos(angle*.48),.43*Math.sin(angle*.57+.45),-.70*angle+.41*score);
    }
    carrier.rotation.set(.36+.14*Math.sin(angle*.38),-.21,-angle*.59-score*.32);
    carrier.position.z=-.29;
    for(const leaf of wheel.children)leaf.morphTargetInfluences[0]=aperture;
    scale.rotation.z=-angle*.21;
  }};
}

function transfer(code){
  return face(1.16,.29,(c,w,h)=>{
    const cut=h*.19;
    c.beginPath();c.moveTo(cut,2);c.lineTo(w-cut,2);c.lineTo(w-2,h/2);c.lineTo(w-cut,h-2);
    c.lineTo(cut,h-2);c.lineTo(2,h/2);c.closePath();
    const foil=c.createLinearGradient(0,0,w,h);
    foil.addColorStop(0,'#ac8061');foil.addColorStop(.28,'#eddbbd');foil.addColorStop(.72,'#e1c4a0');foil.addColorStop(1,'#b48667');
    c.fillStyle=foil;c.fill();c.strokeStyle='#694b40';c.lineWidth=4;c.stroke();
    c.fillStyle='#322b31';c.font='bold '+Math.round(h*.58)+'px monospace';c.textAlign='center';c.textBaseline='middle';
    c.fillText(code,w*.5,h*.53);
    for(const x of [.071,.929]){c.beginPath();c.arc(w*x,h*.5,h*.045,0,turn);c.fill();}
  },416);
}

// Typeset the central enamel separately from its moving tooling.
function enamel(redraw){
  const plate=face(1.95,1.95,()=>{},672),images=new Map();
  plate.position.z=.24;plate.renderOrder=1;
  const engraving=new Path2D();
  for(let k=0;k<12;k++)for(let j=0;j<=360;j++){
    const a=j*turn/360,r=280+k*2.7+12*Math.sin(16*a+k*.20);
    const x=r*Math.cos(a),y=r*Math.sin(a);
    if(j)engraving.lineTo(x,y);else engraving.moveTo(x,y);
  }
  let stage=-1,booking=false,failed=false,linkStep=0;
  function paint(){
    if(stage<0)return;
    const order=sampleOrder(booking),map=plate.material.map,c=map.image.getContext('2d'),n=map.image.width;
    const proof=stage===3||stage===4||stage===12;
    const warm=stage===7||stage===9||stage===11;
    const foreground=warm?'#332a2b':'#f3e7d4',accent=warm?'#685441':'#ddbc97';
    function text(value,y,size,color,latin=false){
      c.fillStyle=color;c.direction=latin?'ltr':'rtl';c.textAlign='center';
      c.font=latin?'600 '+size+'px monospace':'650 '+size+'px Estedad,Tahoma';
      c.fillText(value,0,y,510);
    }
    c.clearRect(0,0,n,n);c.save();c.scale(n/672,n/672);c.translate(336,336);
    c.beginPath();c.arc(0,0,334,0,turn);c.clip();
    const wash=c.createLinearGradient(-230,-325,230,315);
    wash.addColorStop(0,warm?'#efdfbf':stage===6?'#384d5a':'#454051');
    wash.addColorStop(1,warm?'#c5ad8a':stage===6?'#102630':'#1c1c29');
    c.fillStyle=wash;c.fillRect(-336,-336,672,672);
    c.lineWidth=1.1;c.strokeStyle=warm?'#7b695a55':'#d7c6bb35';
    c.stroke(engraving);
    if(proof){
      const slug=stage===12?order.slug:'cheft';
      let img=images.get(slug);
      if(!img){
        img=new Image();images.set(slug,img);img.onload=()=>{paint();redraw();};
        img.src=new URL('../previews/'+slug+'-desktop.webp',import.meta.url);
      }
      if(img.naturalWidth){
        const h=Math.min(img.height,img.width*.65);
        c.fillStyle=slug==='cheft'?'#df4330':'#ede7d7';c.fillRect(-340,-208,680,416);
        c.drawImage(img,0,0,img.width,h,-300,-195,600,390);
      }
      if(stage===3){
        c.strokeStyle='#eeddc080';c.lineWidth=1.5;
        for(let i=-240;i<=240;i+=80){c.beginPath();c.moveTo(i,-245);c.lineTo(i,245);c.moveTo(-335,i);c.lineTo(335,i);c.stroke();}
      }
      text(stage===12?order.site:'چفت',-259,30,'#f1e2d0');
    }else{
      const data={
        6:['تلگرام بیتر',order.heading,order.detail],
        7:['پروندهٔ '+order.name,'در انتظار بررسی',order.detail],
        8:['پنل صاحب سایت','در حال انجام',order.detail],
        9:['پیگیری رها',failed?'کد پیدا نشد':'در حال انجام',order.detail],
        10:['تحویل سایت',order.site,order.url.slice(2,2+linkStep)],
        11:['رسید رها',failed?'کد پیدا نشد':'تحویل شد',failed?'کد روی رسید را بررسی کن':'ورود به '+order.site]
      }[stage];
      if(data){
        text(data[0],-125,39,accent);
        text(data[1],-20,78,foreground);
        text(data[2],48,stage===10?22:34,foreground,stage===10);
      }
    }
    for(const [r,color] of [[329,'#bea88d'],[319,'#bba58c69']]){
      c.beginPath();c.arc(0,0,r,0,turn);c.strokeStyle=color;c.lineWidth=2;c.stroke();
    }
    c.restore();map.needsUpdate=true;
  }
  document.fonts.ready.then(()=>{paint();redraw();});
  return {plate,select(next,variant,error,step){
    if(next===stage&&variant===booking&&error===failed&&step===linkStep)return;
    stage=next;booking=variant;failed=error;linkStep=step;paint();
  }};
}

export function kineticPress(redraw){
  const group=new Group(),body=new Group(),tooling=rotor(),dial=enamel(redraw);
  const tags=[false,true].map(value=>transfer(sampleOrder(value).code));
  for(const tag of tags)tag.renderOrder=2;
  body.add(tooling.root,dial.plate);group.add(body,...tags);
  return {group,update(p){
    const proof=p.devices+p.stamp,visible=proof+p.delivery;
    group.visible=visible>.001;if(!group.visible)return;
    const score=Math.min(12,p.score),preview=score<5;
    const stage=preview?(score<3.5?3:4):Math.max(6,Math.round(score));
    const enter=preview||p.score>=6?1:ease((p.delivery-.07)/.87);
    const depart=p.score>12?p.delivery:1;
    body.scale.setScalar(preview?proof:depart*enter);
    body.position.set((1-enter)*2.12,-(1-enter)*.33,-(1-enter)*.42);
    body.rotation.y=-(1-enter)*.77;
    const arc=Math.sin(Math.PI*(score-Math.floor(score)));
    const opening=ease(p.opened)+.38*p.attached*(1-p.opened);
    const fold=clamp(p.devices+p.panel*(1-p.tracking)+p.opened);
    tooling.move(p.spindle,clamp(.19+.48*opening+.32*arc),score,fold);
    // Buckle the central die towards its edge as the next imprint is indexed.
    dial.plate.rotation.y=(score>6||preview)?Math.PI*(score-Math.round(score))*arc:0;
    dial.plate.position.z=.24+.095*arc;
    const error=stage===9?p.lookupFailed:stage===11&&p.releaseFailed;
    const addressLength=sampleOrder(p.booking).url.length;
    const step=stage===10?Math.ceil(addressLength*Math.round(6*ease((p.attached-.42)/.51))/6):0;
    dial.select(stage,p.booking,error,step);
    const flight=score>=6?1:ease(p.delivery/.94),lift=Math.sin(Math.PI*flight);
    for(const [i,tag] of tags.entries()){
      tag.visible=!preview&&Boolean(i)===p.booking;
      if(!tag.visible)continue;
      tag.position.set((-.49*(1-flight)-.62*lift)*depart,
        (-.76+.32*flight+.83*lift-.52*p.opened)*depart,
        (.56-.19*flight+.45*lift+.10*arc)*depart);
      tag.rotation.set(.10*(1-flight),-.18*lift,.15*lift);
      tag.scale.setScalar((.45+.50*flight+.19*lift-.18*p.opened)*depart);
    }
  }};
}
