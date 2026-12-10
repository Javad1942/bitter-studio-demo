import {GLTFLoader, Group} from '../sculpture/three-runtime.js';
import {transformDie} from './die-codec.js';

async function unpack(path) {
  const response = await fetch(new URL(path, import.meta.url), {priority:'high'});
  if (!response.ok) throw new Error('Die unavailable');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function meshes(root) {
  const parts = [];
  root.traverse(part => { if (part.isMesh) parts.push(part); });
  return parts;
}

export async function loadDie() {
  const {openingDie, shapes} = document.documentElement.dataset;
  const original = () => loadProduct('bitter-intaglio.glb?v=idle-dies');
  if (!openingDie || !shapes || !('DecompressionStream' in window)) return original();
  const loader = new GLTFLoader();
  const parse = bytes => loader.parseAsync(transformDie(bytes.buffer, true), new URL('./art/', import.meta.url).href);
  try {
    const bytes = await unpack(openingDie);
    const {scene} = await parse(bytes);
    const die = orient(scene);
    const parts = meshes(die);
    // Keep the live meshes, materials, transforms and animation weights in place.
    // Geometry replacement also refreshes Three's morph texture and bounds.
    die.loadShapes = async () => {
      let complete;
      try {
        const delta = await unpack(shapes);
        if (delta.length !== bytes.length) throw new Error('Incomplete morph data');
        for (let i=0; i<bytes.length; i++) bytes[i] |= delta[i];
        complete = (await parse(bytes)).scene;
      } catch {
        complete = await original();
      }
      const restored = meshes(complete);
      parts.forEach((part, index) => {
        part.geometry.dispose();
        part.geometry = restored[index].geometry;
      });
      delete die.loadShapes;
    };
    return die;
  } catch {
    return original();
  }
}

// The die and punch share the front (XY) work plane in the Blender master.
export async function loadProduct(filename) {
  const {scene} = await new GLTFLoader().loadAsync(new URL('./art/' + filename, import.meta.url).href);
  return orient(scene);
}

function orient(scene) {
  const model = new Group();
  scene.rotation.x = Math.PI / 2;
  model.add(scene);
  return model;
}
