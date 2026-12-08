import {loadProduct} from './blender-model.js';
import {glaze} from './optical-glass.js';
import {ACESFilmicToneMapping, AmbientLight, DirectionalLight, OrthographicCamera, Scene, WebGLRenderer} from '../sculpture/three-runtime.js';
import {studioLighting} from '../sculpture/scene.js';

export async function makePointer(canvas) {
  const group=await loadProduct('cursor-punch.glb');
  glaze(group,{'Oxidised titanium':0x759ca7});
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.transmissionResolutionScale=.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.65));
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene();
  const environment=studioLighting(renderer);
  scene.environment=environment.texture;
  const key=new DirectionalLight(0xfff0fc,2);key.position.set(-1,4,3);
  scene.add(key,new AmbientLight(0xc9d2fa,.7));
  const camera=new OrthographicCamera(-1.1,1.1,1.1,-1.1,.1,12);
  camera.position.z=5;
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
