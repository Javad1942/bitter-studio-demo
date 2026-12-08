const root = document.documentElement;
const slug = document.body.dataset.study;
const cup = slug === 'bokhar';
const journey = document.querySelector('.journey');
const pin = journey.querySelector('.pin');
const art = pin.querySelector('.art');
const canvas = art.querySelector('canvas');
const track = pin.querySelector('.track i');
const stops = [...pin.querySelectorAll('.stops a')];
const captions = [...pin.querySelectorAll('.narration p')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer:coarse)');
const clamp = value => Math.max(0, Math.min(1, value));
const ease = t => t * t * (3 - 2 * t);

let frame = 0, visible = false, drawModel, loading = false, lost = false;
let start = 0, distance = 1, captionState, resolution = 0;
const allowed = () => !reduced.matches && !navigator.connection?.saveData && !lost && pin.offsetHeight <= innerHeight + 3;
let idle = true, sceneTime = 0, lastTime = 0, timer = 0;
try { idle = localStorage.getItem('bitter.atelier.idle') !== 'off'; } catch {}

function schedule() {
  clearTimeout(timer);
  if (root.classList.contains('live') && visible && !document.hidden && !frame) frame = requestAnimationFrame(paint);
}
function measure() {
  start = journey.getBoundingClientRect().top + scrollY;
  root.style.setProperty('--pin-h', pin.offsetHeight + 'px');
  distance = Math.max(1, journey.offsetHeight - pin.offsetHeight);
  resolution = Math.min(960, Math.round(art.clientWidth * Math.min(devicePixelRatio, 1.65)));
}
function paint(now) {
  frame = 0;
  if (!visible || document.hidden || !root.classList.contains('live')) return;
  const raw = clamp((scrollY - start) / distance);
  const progress = ease(clamp((raw - .055) / .86));
  const finished = progress >= .78;
  if (finished !== captionState) {
    captionState = finished;
    pin.classList.toggle('at-page', finished);
    stops.forEach((link, i) => {
      if (i === Number(finished)) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
      captions[i].setAttribute('aria-hidden', String(i !== Number(finished)));
    });
  }
  track.style.transform = 'scaleX(' + raw + ')';
  if (idle && progress < .78) sceneTime += Math.min(65, now - (lastTime || now)) / 1000;
  lastTime = now;
  drawModel(progress, sceneTime, resolution);
  if (idle && progress < .78) timer = setTimeout(schedule, coarse.matches ? 32 : 20);
}

async function makeScene() {
  const [THREE, {studioLighting}, {loadProduct}, {glaze}] = await Promise.all([
    import('../sculpture/three-runtime.js'), import('../sculpture/scene.js'), import('./blender-model.js'), import('./optical-glass.js')
  ]);
  if (!allowed()) return;
  const contextOptions = {alpha:true, antialias:true, powerPreference:'low-power'};
  const context = canvas.getContext('webgl2',contextOptions);
  if (!context) { lost = true; return; }
  const model = await loadProduct(slug + '-study.glb');
  if (!allowed()) return;
  const renderer = new THREE.WebGLRenderer({canvas, context, ...contextOptions});
  renderer.transmissionResolutionScale=.5;
  glaze(model,cup?{'Honey celadon':0xc8a271,'Porcelain interior':0xebdbc6}:{'Hammered silver':0x93afc8});
  renderer.setClearColor(0,0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1.68,1.68,1.68,-1.68,.1,18);
  camera.position.z = 7;
  scene.environment = studioLighting(renderer).texture;
  const light = new THREE.DirectionalLight(0xffefd9, 1.4);
  light.position.set(-2,3,4);
  scene.add(light,new THREE.AmbientLight(0xdcd6e7,.5),model);
  const print = model.getObjectByName('Imprint'), brew = model.getObjectByName('Brew');
  const paper = new THREE.MeshBasicMaterial({map:print.material.map,transparent:true,depthWrite:false,toneMapped:false,side:2,polygonOffset:true,polygonOffsetFactor:-2});
  print.material.dispose();print.material = paper;
  const shapes = [];
  model.traverse(part => { if (part.morphTargetInfluences?.length === 3) shapes.push(part); });
  let size = 0;
  return (p,time,pixels) => {
    if (pixels !== size) { renderer.setSize(pixels,pixels,false); size = pixels; }
    // Interpolate neighbouring Blender shapes, including the neutral product at zero.
    const blend = p * 3;
    for (const shape of shapes) {
      for (let k=0;k<3;k++) shape.morphTargetInfluences[k] = Math.max(0,1-Math.abs(blend-k-1));
    }
    const ink = ease(clamp((p-.39)/.47));
    print.visible = ink > 0;
    paper.opacity = ink;
    if (brew) {
      const remaining = 1-ease(clamp((p-.07)/.35));
      brew.visible = remaining > .003;
      brew.scale.setScalar(Math.max(.001,remaining));
    }
    const rest = 1 - p;
    const pitch = .035 + rest * (cup ? .43 : .69);
    const yaw = -.04 + rest * ((cup ? -.19 : .19) + .085 * Math.sin(time * .48));
    const roll = .018 + rest * (cup ? -.07 : .26);
    model.rotation.set(pitch, yaw, roll);
    model.position.set(cup ? -.16 * rest : 0, rest * .018 * Math.sin(time * .54), 0);
    renderer.render(scene,camera);
  };
}
async function configure() {
  if (!allowed()) {
    root.classList.remove('live');
    canvas.hidden = true;
    clearTimeout(timer);cancelAnimationFrame(frame);frame=0;lastTime=0;
    captions[0].removeAttribute('aria-hidden');captions[1].setAttribute('aria-hidden','true');
    stops.forEach(link=>link.removeAttribute('aria-current'));
    captionState = undefined;
    return;
  }
  if (loading) return;
  if (!drawModel) {
    loading = true;
    try { drawModel = await makeScene(); }
    catch { lost = true; }
    finally { loading = false; }
  }
  if (!drawModel || !allowed()) return;
  const entering = !root.classList.contains('live');
  const atEnd = entering && location.hash === '#page' && document.querySelector('#page').getBoundingClientRect().top <= innerHeight;
  root.classList.add('live');
  measure();
  if (atEnd) document.querySelector('#page').scrollIntoView();
  canvas.hidden = false;
  schedule();
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) {lastTime=0;schedule();} else clearTimeout(timer);
}).observe(pin);
new ResizeObserver(configure).observe(pin);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',configure);
reduced.addEventListener('change',configure);
document.addEventListener('visibilitychange',()=>{lastTime=0;schedule();});
canvas.addEventListener('webglcontextlost',()=>{lost=true;configure();});
configure();
