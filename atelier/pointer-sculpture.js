import {ACESFilmicToneMapping, AmbientLight, DirectionalLight, Group, Mesh, MeshPhysicalMaterial, OrthographicCamera, PlaneGeometry, Scene, WebGLRenderer} from '../sculpture/three-runtime.js';
import {studioLighting} from '../sculpture/scene.js';

// Constant-width bevels keep the two inside corners of the pointer crisp.
const outline = [[-.65,.87],[.80,.05],[.21,-.07],[.61,-.65],[.28,-.85],[-.10,-.28],[-.43,-.70]];
function bevelRing(inset, depth) {
  function normal(a,b) {
    const x=b[1]-a[1], y=a[0]-b[0], length=Math.hypot(x,y);
    return [x/length,y/length];
  }
  return outline.map((point,i)=>{
    const a=normal(outline[(i+outline.length-1)%outline.length],point);
    const b=normal(point,outline[(i+1)%outline.length]);
    const width=inset/(1+a[0]*b[0]+a[1]*b[1]);
    return [point[0]+width*(a[0]+b[0]),point[1]+width*(a[1]+b[1]),depth];
  });
}
function mesh(triangles,color,roughness) {
  const geo=new PlaneGeometry(1,1);
  const Attribute=geo.getAttribute('position').constructor;
  geo.setIndex(null);
  geo.deleteAttribute('uv');
  geo.deleteAttribute('normal');
  geo.setAttribute('position',new Attribute(new Float32Array(triangles.flat(2)),3));
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshPhysicalMaterial({color,metalness:.93,roughness,clearcoat:.65,side:2}));
}
export function makePointer(canvas) {
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.65));
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene();
  const environment=studioLighting(renderer);
  scene.environment=environment.texture;
  const key=new DirectionalLight(0xfff0fc,2);key.position.set(-1,4,3);
  scene.add(key,new AmbientLight(0xc9d2fa,.7));
  const camera=new OrthographicCamera(-1.1,1.1,1.1,-1.1,.1,12);
  camera.position.z=5;
  const group=new Group(), sides=[];
  const rings=[bevelRing(.047,-.16),bevelRing(0,-.10),bevelRing(0,.08),bevelRing(.065,.15)];
  for(let r=1;r<rings.length;r++){
    const back=rings[r-1],front=rings[r];
    for(let i=0;i<front.length;i++){
      const j=(i+1)%front.length;
      sides.push([back[i],front[i],front[j]],[back[i],front[j],back[j]]);
    }
  }
  group.add(mesh(sides,0xd7d3e2,.17));
  const front=rings.at(-1), crest=[-.16,.06,.26];
  const facets=[[front[0],crest,front[1]],[front[1],crest,front[2]],[front[2],crest,front[5]],[front[5],crest,front[6]],[front[6],crest,front[0]],[front[2],front[5],front[3]],[front[3],front[5],front[4]]];
  group.add(mesh(facets,0xe5dff3,.24));
  const back=rings[0],heel=[-.16,.06,-.21];
  const reverse=[[back[1],heel,back[0]],[back[2],heel,back[1]],[back[5],heel,back[2]],
    [back[6],heel,back[5]],[back[0],heel,back[6]],[back[3],back[5],back[2]],[back[4],back[5],back[3]]];
  group.add(mesh(reverse,0xb28168,.27));
  scene.add(group);
  let oldSize=0;
  canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;canvas.previousElementSibling.hidden=false;});
  return (progress,x,y,angle)=>{
    const size=canvas.parentElement.clientWidth;
    if(!size||renderer.getContext().isContextLost())return;
    if(oldSize!==size){renderer.setSize(size,size,false);oldSize=size;}
    group.rotation.set(-.19+y*.2,.36+x*.48-progress*.42+angle*.72,.10-progress*.23);
    renderer.render(scene,camera);
    canvas.hidden=false;
    canvas.previousElementSibling.hidden=true;
  };
}
