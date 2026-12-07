import {
  ACESFilmicToneMapping, AmbientLight, CanvasTexture, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, OrthographicCamera, PlaneGeometry, Scene,
  SRGBColorSpace, WebGLRenderer
} from '../sculpture/three-runtime.js';
import {instruments} from './studio-objects.js?v=delivery';
import {studioLighting} from '../sculpture/scene.js';

const turn=2*Math.PI, sections=168, profile=24;
function path(angle,shape){
  const c=Math.cos(angle),s=Math.sin(angle);
  if(shape===0){
    const radius=1.02+.32*Math.cos(5*angle+.24);
    return [radius*c,radius*s,.42*Math.sin(5*angle+.24)];
  }
  if(shape===1)return [1.35*c,.64*Math.sin(2*angle),.48*s];
  const radius=(Math.abs(c/1.42)**10+Math.abs(s/.93)**10)**(-.1);
  return [radius*c,radius*s,0];
}
function unit(x,y,z){
  const length=Math.hypot(x,y,z);
  return [x/length,y/length,z/length];
}
function softSquare(value,power){return Math.sign(value)*Math.abs(value)**power;}
function loft(shape){
  const geo=new PlaneGeometry(1,1,sections,profile);
  const position=geo.attributes.position;
  for(let i=0;i<=sections;i++){
    const u=i/sections*turn;
    const center=path(u,shape),before=path(u-.001,shape),after=path(u+.001,shape);
    const [tx,ty,tz]=unit(...after.map((v,k)=>v-before[k]));
    const [nx,ny]=unit(-ty,tx,0);
    const binormal=[-tz*ny,tz*nx,tx*ny-ty*nx];
    const twist=shape===0?.58*Math.cos(5*u+.24)+.34:shape===1?.7*Math.sin(u)+.35:0;
    const width=shape===0?.26+.05*Math.cos(5*u):shape===1?.23:.074;
    const depth=shape===2?.06:.084;
    for(let j=0;j<=profile;j++){
      const v=turn*j/profile;
      const a=width*softSquare(Math.cos(v),.56),b=depth*softSquare(Math.sin(v),.58);
      const n=a*Math.cos(twist)-b*Math.sin(twist),h=a*Math.sin(twist)+b*Math.cos(twist);
      position.setXYZ(j*(sections+1)+i,center[0]+n*nx+h*binormal[0],center[1]+n*ny+h*binormal[1],center[2]+h*binormal[2]);
    }
  }
  geo.computeVertexNormals();
  // Weld the shading around both periodic seams without changing point correspondence.
  const normals=geo.attributes.normal;
  function average(i,j){
    const v=unit(normals.getX(i)+normals.getX(j),normals.getY(i)+normals.getY(j),normals.getZ(i)+normals.getZ(j));
    normals.setXYZ(i,...v);normals.setXYZ(j,...v);
  }
  for(let j=0;j<=profile;j++)average(j*(sections+1),j*(sections+1)+sections);
  for(let i=0;i<=sections;i++)average(i,profile*(sections+1)+i);
  return geo;
}
function makeBand(){
  const geo=loft(0),loop=loft(1),frame=loft(2);
  geo.morphAttributes.position=[loop.attributes.position,frame.attributes.position];
  geo.morphAttributes.normal=[loop.attributes.normal,frame.attributes.normal];
  // Continuous longitudinal strips keep the lacquer and its polished piping
  // attached to the same part of the band through all three shapes.
  const materials=[
    new MeshPhysicalMaterial({color:0xbab9cc,metalness:.95,roughness:.23,clearcoat:.65,side:2}),
    new MeshPhysicalMaterial({color:0xb67651,metalness:.70,roughness:.25,clearcoat:.9,side:2}),
    new MeshPhysicalMaterial({color:0x474763,metalness:.88,roughness:.23,side:2})
  ];
  for(const [start,count,material] of [[0,2,0],[2,2,1],[4,9,0],[13,7,2],[20,4,0]]){
    geo.addGroup(start*sections*6,count*sections*6,material);
  }
  return new Mesh(geo,materials);
}
function makeScreen(redraw){
  const image=document.createElement('canvas');image.width=800;image.height=500;
  const ctx=image.getContext('2d');
  ctx.beginPath();ctx.roundRect(0,0,800,500,47);ctx.clip();
  ctx.fillStyle='#242624';ctx.fillRect(0,0,800,500);
  ctx.fillStyle='#c2b9b1';
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(57+i*14,19,3.8,0,turn);ctx.fill();}
  ctx.textAlign='center';ctx.font='13px monospace';ctx.fillText('Bitter / Cheft',400,24);
  ctx.fillStyle='#df4330';ctx.fillRect(0,38,800,462);
  const texture=new CanvasTexture(image);texture.colorSpace=SRGBColorSpace;
  const art=new Image();art.onload=()=>{
    ctx.drawImage(art,0,0,art.width,art.width*462/800,0,38,800,462);
    texture.needsUpdate=true;redraw();
  };art.src=new URL('../previews/cheft-desktop.webp',import.meta.url);
  const material=new MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const screen=new Mesh(new PlaneGeometry(2.77,1.79),material);
  screen.position.z=-.014;
  return screen;
}
export function createLine(canvas,redraw){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene(),group=new Group();
  scene.environment=studioLighting(renderer).texture;
  const key=new DirectionalLight(0xfff0cc,1.7);key.position.set(-2,3,4);
  scene.add(key,new AmbientLight(0xdad7ee,.55),group);
  const camera=new OrthographicCamera(-1.72,1.72,1.72,-1.72,.1,20);camera.position.z=7;
  const band=makeBand(),screen=makeScreen(redraw),kit=instruments(redraw);
  group.add(band,screen,kit.group);
  let resolution=0;
  return (pose,size)=>{
    if(size!==resolution){renderer.setSize(size,size,false);resolution=size;}
    band.morphTargetInfluences[0]=pose.loop;
    band.morphTargetInfluences[1]=pose.window;
    group.position.y=pose.float;
    kit.update(pose);
    band.visible=pose.band>.008;
    band.scale.setScalar(pose.band);band.position.set(pose.x,pose.y,.40*pose.dial);
    group.rotation.set(pose.pitch,pose.yaw,pose.roll);
    screen.position.set(pose.x,pose.y,-.014);screen.scale.setScalar(pose.band);
    screen.visible=pose.ink>.005;
    screen.material.opacity=pose.ink;
    renderer.render(scene,camera);
  };
}
