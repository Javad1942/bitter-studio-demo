import {GLTFLoader, Group} from '../sculpture/three-runtime.js';
import {transformDie} from './die-codec.js';

async function loadScene(filename) {
  const loader = new GLTFLoader();
  const url = new URL('./art/' + filename, import.meta.url);
  const packed = document.documentElement.dataset.packedDie;
  if (packed && filename.startsWith('bitter-intaglio.glb') && 'DecompressionStream' in window) {
    try {
      const response = await fetch(new URL(packed, import.meta.url));
      if (!response.ok) throw new Error('Die unavailable');
      const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
      const buffer = await new Response(stream).arrayBuffer();
      return await loader.parseAsync(transformDie(buffer, true), new URL('.', url).href);
    } catch {
      // Older cached pages may refer to a previous release's packed file.
    }
  }
  return loader.loadAsync(url.href);
}

// The die and punch share the front (XY) work plane in the Blender master.
export async function loadProduct(filename) {
  const {scene} = await loadScene(filename);
  const model = new Group();
  scene.rotation.x = Math.PI / 2;
  model.add(scene);
  return model;
}
