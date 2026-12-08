import {Group,Mesh,MeshBasicMaterial,PlaneGeometry} from '../sculpture/three-runtime.js';

// Sampled crown vertices of nine wires in the Bitter Blender master, in GLB
// primitive order. Reading their morph positions keeps even a half-folded die registered.
const wires=[
  [320, 335, 352, 368, 380, 392, 404, 416, 428, 440, 452, 464, 476, 488, 500, 512, 524, 536, 548, 560, 575, 591, 606, 622, 638],
  [964, 980, 995, 1010, 1022, 1034, 1046, 1058, 1070, 1082, 1094, 1106, 1118, 1130, 1142, 1154, 1166, 1178, 1190, 1202, 1214, 1229, 1246, 1261, 1278],
  [1597, 1612, 1629, 1642, 1654, 1666, 1678, 1690, 1702, 1714, 1726, 1738, 1750, 1762, 1774, 1786, 1798, 1810, 1822, 1834, 1846, 1858, 1874, 1889, 1906],
  [2220, 2237, 2253, 2265, 2277, 2289, 2301, 2313, 2325, 2337, 2349, 2361, 2373, 2385, 2397, 2409, 2421, 2433, 2445, 2457, 2469, 2481, 2493, 2509, 2524],
  [2836, 2852, 2866, 2878, 2890, 2902, 2914, 2926, 2938, 2950, 2962, 2974, 2986, 2998, 3010, 3022, 3034, 3046, 3058, 3070, 3082, 3094, 3106, 3118, 3133],
  [3136, 3148, 3160, 3172, 3184, 3196, 3208, 3223, 3239, 3252, 3264, 3276, 3288, 3300, 3312, 3324, 3341, 3361, 3373, 3385, 3397, 3409, 3421, 3433, 3445],
  [304, 316, 328, 340, 352, 364, 376, 388, 400, 412, 424, 436, 448, 460, 472, 484, 502, 514, 526, 538, 550, 562, 574, 586, 598],
  [901, 913, 928, 945, 960, 977, 992, 1007, 1019, 1031, 1043, 1055, 1067, 1079, 1091, 1103, 1115, 1127, 1139, 1151, 1163, 1175, 1187, 1199, 1211],
  [3448, 3460, 3473, 3489, 3506, 3521, 3537, 3552, 3564, 3576, 3588, 3600, 3612, 3624, 3636, 3648, 3660, 3672, 3684, 3696, 3708, 3720, 3732, 3744, 3759]
];
// Endpoints in the 480 × 315 Cheft proof: shelf edges, uprights, button and footer rule.
const rules=[
  [2,48,198,79],[16,112,199,116],[24,178,201,151],[40,246,207,204],
  [89,66,103,229],[159,75,173,210],[10,56,36,247],
  [382,231,453,231],[0,255,480,255]
];
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};

export function castLight(signature,folio){
  const group=new Group(),metals=[];
  group.name='Cheft light transfer';
  signature.traverse(part=>{
    if(part.isMesh&&part.material.name.startsWith('Inlay'))
      metals[part.material.name.includes('silver')?1:0]=part;
  });
  const leaves=['LeftWing','Core','RightWing'].map(name=>folio.getObjectByName(name));
  const hinges=[-.48,0,.48];
  const shades=[0xffcf8a,0xc0ebe9].map(color=>new MeshBasicMaterial({
    color,side:2,transparent:true,depthWrite:false,toneMapped:false
  }));
  const paths=wires.map((indices,k)=>{
    const metal=k===6||k===7?1:0;
    const mesh=new Mesh(new PlaneGeometry(1,1,indices.length-1,1),shades[metal]);
    mesh.frustumCulled=false;
    group.add(mesh);
    return {source:metals[metal],indices,position:mesh.geometry.attributes.position,
      points:indices.map(()=>group.position.clone())};
  });
  const target=group.position.clone(),inverse=group.matrixWorld.clone();
  return {group,update(progress){
    group.visible=progress>0&&progress<2;
    if(!group.visible)return;
    const opacity=smooth(progress/.095)*(1-smooth((progress-1.42)/.58));
    for(const material of shades)material.opacity=opacity;
    // The paths live in the common parent frame. Remove its world transform
    // after sampling both animated child meshes.
    group.updateWorldMatrix(true,false);
    inverse.copy(group.matrixWorld).invert();
    for(const leaf of leaves)leaf.updateWorldMatrix(true,false);
    for(const source of metals)source.updateWorldMatrix(true,false);
    paths.forEach(({source,indices,position,points},k)=>{
      const [x0,y0,x1,y1]=rules[k];
      for(let i=0;i<points.length;i++){
        const u=i/(points.length-1),point=points[i];
        source.getVertexPosition(indices[i],point).applyMatrix4(source.matrixWorld).applyMatrix4(inverse);
        const x=((x0+(x1-x0)*u)/480-.5)*2.88;
        const y=(.5-(y0+(y1-y0)*u)/315)*1.89;
        const leaf=x<-.48?0:x>.48?2:1;
        target.set(x-hinges[leaf],.048,-y).applyMatrix4(leaves[leaf].matrixWorld).applyMatrix4(inverse);
        const travel=smooth((progress-.024*k-.22*u)/.65);
        point.lerp(target,travel);
        const arc=Math.sin(Math.PI*travel);
        point.x+=arc*(k-4)*.078;
        point.y+=arc*(.33+.25*Math.sin(Math.PI*u));
        point.z+=arc*(.40+.16*u)+.009;
      }
      for(let i=0;i<points.length;i++){
        const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
        const dx=b.x-a.x,dy=b.y-a.y;
        const width=(.005+.004*Math.sin(Math.PI*i/(points.length-1)))/Math.max(.0001,Math.hypot(dx,dy));
        position.setXYZ(i,p.x-dy*width,p.y+dx*width,p.z);
        position.setXYZ(i+points.length,p.x+dy*width,p.y-dx*width,p.z);
      }
      position.needsUpdate=true;
    });
  }};
}

