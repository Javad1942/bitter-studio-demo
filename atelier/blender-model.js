import {GLTFLoader, Group} from '../sculpture/three-runtime.js';

// The die and punch share the front (XY) work plane in the Blender master.
export async function loadProduct(filename) {
  const {scene} = await new GLTFLoader().loadAsync(new URL('./art/' + filename, import.meta.url).href);
  const model = new Group();
  scene.rotation.x = Math.PI / 2;
  model.add(scene);
  return model;
}
