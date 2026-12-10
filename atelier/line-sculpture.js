import {loadProduct} from './blender-model.js';
import {castLight} from './cheft-light.js';
import {glaze} from './optical-glass.js';
import {
  ACESFilmicToneMapping, AmbientLight, DirectionalLight, Group, Mesh,
  MeshPhysicalMaterial, OrthographicCamera, PlaneGeometry, Scene,
  WebGLRenderer
} from '../sculpture/three-runtime.js';
import {instruments} from './studio-objects.js?v=fold';
import {studioLighting} from '../sculpture/scene.js';

const turn=2*Math.PI, sections=168, profile=24;
function path(angle,shape){
  const c=Math.cos(angle),s=Math.sin(angle);
  if(shape===0){
    const radius=1.02+.32*Math.cos(5*angle+.24);
    return [radius*c,radius*s,.42*Math.sin(5*angle+.24)];
  }
  return [1.35*c,.64*Math.sin(2*angle),.48*s];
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
    const twist=shape===0?.58*Math.cos(5*u+.24)+.34:.7*Math.sin(u)+.35;
    const width=shape===0?.26+.05*Math.cos(5*u):.23;
    const depth=.084;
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
  const geo=loft(0),loop=loft(1);
  geo.morphAttributes.position=[loop.attributes.position];
  geo.morphAttributes.normal=[loop.attributes.normal];
  // Continuous longitudinal strips keep the lacquer and its polished piping
  // attached to the same part of the band through both shapes.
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
// Each die takes three seconds to form, rests for one, then flows back
// through the exact original casting before the next die starts.
function dieWeight(seconds,start){
  const t=seconds-start;
  if(t<=0||t>=7)return 0;
  const travel=Math.min(t,7-t,3)/3;
  return travel*travel*travel*(travel*(travel*6-15)+10);
}
// A narrow reflection crosses the casting along its engraved grain. Sample
// the undeformed surface so it stays registered to the wire as the seal folds.
function engraveLight(material,light){
  material.onBeforeCompile=shader=>{
    shader.uniforms.inlaySweep=light.sweep;
    shader.uniforms.inlayStrength=light.strength;
    shader.uniforms.inlayCool=light.cool;
    shader.vertexShader='varying vec2 vInlayFace;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n vInlayFace = position.xz;'
    );
    shader.fragmentShader='varying vec2 vInlayFace;\nuniform float inlaySweep, inlayStrength, inlayCool;\n'
      +shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        float grain = vInlayFace.x * .82 + vInlayFace.y * .38 + .29 * vInlayFace.y * vInlayFace.y;
        float across = abs(grain - inlaySweep);
        float silk = 1.0 - smoothstep(.025, .32, across);
        float glint = 1.0 - smoothstep(.0, .068, across);
        vec3 tint = mix(vec3(1.,.57,.23), vec3(.56,.85,1.), inlayCool);
        totalEmissiveRadiance += tint * inlayStrength * (.34 * silk + .92 * glint);
      `);
  };
}
export async function createLine(canvas,redraw){
  const [signature,folio]=await Promise.all([loadProduct('bitter-intaglio.glb?v=idle-dies'),loadProduct('cheft-fold.glb')]);
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  renderer.transmissionResolutionScale=.5;
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene(),group=new Group();
  scene.environment=studioLighting(renderer).texture;
  // The key reflection travels over the inlaid front independently of the case studies.
  const finishes=new Set();
  let shell;
  glaze(signature,{'Petrol enamel · hand burnished':0x76b8ae});
  const light={sweep:{value:0},strength:{value:0},cool:{value:0}};
  const dies=[];
  signature.traverse(part=>{
    if(!part.isMesh)return;
    const targets=part.morphTargetDictionary;
    if(targets)dies.push({weights:part.morphTargetInfluences,fold:targets['Silk fold'],flower:targets['Five-petal seal']});
    for(const material of [].concat(part.material)){
      material.envMap=scene.environment;
      if(material.name.startsWith('Petrol enamel'))shell=material;
      if(!finishes.has(material)&&material.name.startsWith('Inlay'))engraveLight(material,light);
      finishes.add(material);
    }
  });
  const jade=shell.color.clone(),amber=jade.clone().set(0xd38c54),opal=jade.clone().set(0xa6a7d6);
  const key=new DirectionalLight(0xfff0cc,1.7);key.position.set(-2,3,4);
  scene.add(key,new AmbientLight(0xdad7ee,.55),group);
  const camera=new OrthographicCamera(-1.72,1.72,1.72,-1.72,.1,20);camera.position.z=7;
  group.add(signature);
  let band,kit,transfer;
  function prepareChapters(){
    if(kit)return;
    band=makeBand();
    kit=instruments(redraw,folio);
    for(const material of band.material){
      material.clearcoat=1;material.clearcoatRoughness=.09;
    }
    kit.group.traverse(part=>{
      const material=part.material;
      if(!material?.isMeshPhysicalMaterial||material.map)return;
      material.clearcoat=1;material.clearcoatRoughness=.1;
    });
    transfer=castLight(signature,folio);
    group.add(band,kit.group,transfer.group);
  }
  // Give the opening die its first frame before constructing the later scenes.
  // A deep link or an immediate swipe takes priority over the idle callback.
  requestAnimationFrame(()=>{
    if(window.requestIdleCallback)requestIdleCallback(prepareChapters,{timeout:1000});
    else setTimeout(prepareChapters,32);
  });
  let resolution=0;
  return (pose,size)=>{
    if(size!==resolution){renderer.setSize(size,size,false);resolution=size;}
    group.position.y=pose.float;
    signature.visible=pose.signature>.001;
    if(signature.visible){
      const amount=pose.signature;
      const lift=1-amount;
      const sweep=Math.sin(pose.spindle*.43);
      const seconds=pose.openingSeconds%18;
      const fold=dieWeight(seconds,1.25)*amount;
      const flower=dieWeight(seconds,9.75)*amount;
      shell.color.copy(jade).lerp(amber,fold).lerp(opal,flower);
      shell.transmission=.69-.54*fold-.20*flower;
      shell.metalness=.08+.63*fold+.10*flower;
      shell.roughness=.12+.14*fold+.20*flower;
      shell.clearcoatRoughness=.08+.18*flower;
      // The reflection leads each fold, then leaves a quiet hold at full form.
      const secondPass=seconds>=9;
      const elapsed=seconds-(secondPass?9:.5);
      const pass=Math.min(1,Math.max(0,elapsed/3.75));
      const eased=pass*pass*(3-2*pass);
      light.sweep.value=(secondPass?1:-1)*(1.55-3.1*eased)+.13*Math.sin(pose.yaw);
      light.strength.value=amount*Math.sin(Math.PI*pass)**2;
      light.cool.value=Number(secondPass);
      if(pose.contactLight>0){
        light.sweep.value=-.8+1.9*pose.contactLight;
        light.strength.value=Math.sin(Math.PI*Math.min(1,pose.contactLight*2));
      }
      for(const die of dies){
        die.weights[die.fold]=fold;
        die.weights[die.flower]=flower;
      }
      signature.scale.setScalar(1.09*amount*(1+.30*lift));
      signature.position.set(-.57*lift,.82*lift,.65*lift);
      signature.rotation.y=.46*sweep+1.40*lift*lift;
      signature.rotation.x=.14*fold-.11*flower;
      signature.rotation.z=.046*Math.sin(pose.spindle*.34)+.17*lift-.13*fold+.19*flower;
      for(const finish of finishes){
        finish.envMapRotation.y=-.24*sweep-.20*lift;
        finish.envMapRotation.z=.09*Math.sin(pose.spindle*.28);
      }
    }
    group.rotation.set(pose.pitch,pose.yaw,pose.roll);
    if(!kit && pose.openingProgress===0){
      renderer.render(scene,camera);
      return;
    }
    prepareChapters();
    band.morphTargetInfluences[0]=pose.loop;
    kit.group.visible=pose.signature<.999;
    if(kit.group.visible)kit.update(pose);
    const bandSize=pose.band*(1-pose.dial);
    band.visible=bandSize>.008;
    band.scale.setScalar(bandSize);band.position.set(pose.x,pose.y,.40*pose.dial);
    transfer.update(pose.openingProgress);
    band.rotation.y=pose.dial*.51*Math.sin(pose.spindle*.64);
    band.rotation.z=pose.spindle*(pose.dial*.64+pose.palette*.28);
    renderer.render(scene,camera);
  };
}
