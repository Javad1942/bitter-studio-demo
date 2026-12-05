import { AmbientLight, DirectionalLight, Group, Mesh, MeshPhysicalMaterial, OrthographicCamera, PlaneGeometry, Scene, WebGLRenderer, ACESFilmicToneMapping } from '../sculpture/three-runtime.js';
import { studioLighting } from '../sculpture/scene.js';

// A closed ribbon with an elliptical cross-section. The twist exposes alternating faces to the studio lights.
function ribbonGeometry() {
  const around = 256, across = 56;
  const geometry = new PlaneGeometry(1, 1, around, across);
  const position = geometry.attributes.position;
  for (let j = 0; j <= across; j++) {
    const v = -2 * Math.PI * j / across;
    for (let i = 0; i <= around; i++) {
      const t = 2 * Math.PI * i / around;
      const twist = t * 1.5 + .52 * Math.sin(2*t);
      const width = .49 + .08 * Math.cos(3*t);
      const ridge = 1 + .023 * Math.cos(14*v);
      const a = width * Math.cos(v) * ridge, b = .28 * Math.sin(v) * ridge;
      const radius = 1.03 + .14 * Math.cos(3*t+.4) + a*Math.cos(twist) - b*Math.sin(twist);
      position.setXYZ(j*(around+1)+i, 1.13*radius*Math.cos(t), radius*Math.sin(t),
        .27*Math.sin(2*t-.5) + a*Math.sin(twist) + b*Math.cos(twist));
    }
  }
  geometry.computeVertexNormals();
  // At the closing seam the odd half-twist pairs samples half a cross-section apart.
  const normals = geometry.attributes.normal;
  function average(i,j) {
    const x=normals.getX(i)+normals.getX(j), y=normals.getY(i)+normals.getY(j), z=normals.getZ(i)+normals.getZ(j);
    const length=Math.hypot(x,y,z)||1;
    normals.setXYZ(i,x/length,y/length,z/length);
    normals.setXYZ(j,x/length,y/length,z/length);
  }
  for(let i=0;i<=around;i++) average(i,across*(around+1)+i);
  for(let j=0;j<=across;j++) average(j*(around+1)+around,((j+across/2)%across)*(around+1));
  return geometry;
}

export function mount(stage, reduced) {
  const canvas = stage.querySelector('canvas'), poster = stage.querySelector('img');
  const renderer = new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const environment = studioLighting(renderer);
  scene.environment = environment.texture;
  const key = new DirectionalLight(0xffe6d3,2.1);
  key.position.set(-2,3,4);
  scene.add(key,new AmbientLight(0xffe9d8,.45));
  const camera = new OrthographicCamera(-2,2,2,-2,.1,20);
  camera.position.z = 6;
  const group = new Group();
  const geometry = ribbonGeometry();
  const metal = new MeshPhysicalMaterial({color:0xc2a79c,metalness:.93,roughness:.245,clearcoat:.32});
  const main = new Mesh(geometry,metal);
  main.rotation.set(-.31,-.27,-.28);
  group.add(main);
  const satellite = new Mesh(geometry,metal);
  satellite.scale.setScalar(.23);
  satellite.position.set(1.86,.94,-.6);
  satellite.rotation.set(.85,-.6,.88);
  group.add(satellite);
  scene.add(group);

  let visible = true, lost = false, frame = 0, targetX = 0, targetY = 0;
  function draw() {
    frame = 0;
    if (lost || !visible || document.hidden) return;
    group.rotation.x += (targetX-group.rotation.x)*.13;
    group.rotation.y += (targetY-group.rotation.y)*.13;
    renderer.render(scene,camera);
    if(Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.001) schedule();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function resize() {
    const w=stage.clientWidth,h=stage.clientHeight;
    if (!w || !h) return;
    const halfHeight=Math.max(1.73,2.13*h/w);
    camera.top=halfHeight;camera.bottom=-halfHeight;
    camera.right=halfHeight*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    schedule();
  }
  resize();
  renderer.render(scene,camera);
  canvas.hidden = false;
  poster.hidden = true;
  const cover = stage.closest('.cover');
  function reset() { targetX=0;targetY=0;schedule(); }
  cover.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType!=='mouse') return;
    const rect=cover.getBoundingClientRect();
    targetX=-.15*((event.clientY-rect.top)/rect.height-.5);
    targetY=.32*((event.clientX-rect.left)/rect.width-.5);
    schedule();
  });
  cover.addEventListener('pointerleave',reset);
  let touch = null;
  stage.addEventListener('pointerdown', event => {
    if (reduced.matches || event.pointerType !== 'touch' || !event.isPrimary) return;
    touch = {id:event.pointerId, x:event.clientX};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (touch?.id !== event.pointerId) return;
    targetY = Math.max(-.8,Math.min(.8,(event.clientX-touch.x)/stage.clientWidth*2));
    schedule();
  });
  stage.addEventListener('lostpointercapture', () => { touch=null;reset(); });
  reduced.addEventListener('change',reset);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();}).observe(stage);
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;poster.hidden=false;canvas.hidden=true;});
}
