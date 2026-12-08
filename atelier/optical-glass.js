import {MeshPhysicalMaterial} from '../sculpture/three-runtime.js';

// Keep the print and engraved wires as opaque inclusions in the glass.
export function glaze(model,finishes){
  const replacements=new Map();
  model.traverse(part=>{
    if(!part.isMesh)return;
    const original=part.material,color=finishes[original.name];
    if(color===undefined)return;
    if(!replacements.has(original)){
      replacements.set(original,new MeshPhysicalMaterial({
        name:original.name,color,side:original.side,
        roughness:.12,metalness:.08,ior:1.48,thickness:.53,transmission:.69,
        clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.22
      }));
    }
    part.material=replacements.get(original);
  });
}

