import {CanvasTexture, Group, Mesh, MeshPhysicalMaterial, PlaneGeometry, SRGBColorSpace} from '../sculpture/three-runtime.js';

const turn = Math.PI * 2;
const segments = 144, rows = 8;
const mix = (a,b,t) => a+(b-a)*t;

function surface(canvas) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function filmStock(back) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');
  const wash = ctx.createLinearGradient(0,0,0,288);
  wash.addColorStop(0,back?'#e7d5be':'#e0b48d');
  wash.addColorStop(.12,back?'#92867e':'#54281f');
  wash.addColorStop(.5,back?'#e4d6c6':'#28130e');
  wash.addColorStop(.91,back?'#a69895':'#713723');
  wash.addColorStop(1,'#f3d9bf');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,2048,288);
  for (let x=6;x<2048;x+=32) {
    for (const y of [8,259]) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x,y,18,19,4);
      ctx.strokeStyle=back?'#f0d7bc':'#b98968';
      ctx.lineWidth=2;
      ctx.stroke();
      ctx.clip();
      ctx.clearRect(x,y,18,19);
      ctx.restore();
    }
  }
  ctx.fillStyle='#ffddb7';
  ctx.font='9px monospace';
  ctx.textAlign='left';
  for(let i=0;i<5;i++)ctx.fillText('BITTER   35  /  '+(i+1),i*409.6+30,39);
  return canvas;
}

async function expose(canvas,texture,requestDraw) {
  // The hero and project share the same centre still, so the last exposure
  // is recognisable when the project sheet rises over it.
  const paths=['../previews/bokhar-desktop.webp','../previews/cheft-desktop.webp','bitter/film-art.webp','bitter/mobile-poster.webp','../previews/togh-desktop.webp'];
  await Promise.allSettled(paths.map(async (path,index)=>{
    const image=new Image();
    image.src=new URL(path,document.baseURI).href;
    await image.decode();
    const ctx=canvas.getContext('2d');
    const w=389,h=192,x=index*409.6+10,y=45;
    const scale=Math.max(w/image.width,h/image.height);
    ctx.drawImage(image,(image.width-w/scale)/2,(image.height-h/scale)/2,w/scale,h/scale,x,y,w,h);
    ctx.strokeStyle='#ecc5a391';
    ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    texture.needsUpdate=true;
    requestDraw();
  }));
}

export function makeFilm(requestDraw) {
  const geometry=new PlaneGeometry(1,1,segments,rows);
  const front=filmStock(false), ink=surface(front);
  const stock=new MeshPhysicalMaterial({map:ink,metalness:.14,roughness:.41,clearcoat:.32,alphaTest:.45});
  const silver=new MeshPhysicalMaterial({map:surface(filmStock(true)),side:1,metalness:.96,roughness:.23,clearcoat:.25,alphaTest:.45});
  const film=new Group();
  const edgeMaterial=new MeshPhysicalMaterial({color:0xbba698,roughness:.22,metalness:.93,side:2});
  const edges=[-1,1].map(()=>{
    const edge=new Mesh(new PlaneGeometry(1,1,segments,2),edgeMaterial);
    edge.frustumCulled=false;
    film.add(edge);
    return edge.geometry;
  });
  const face=new Mesh(geometry,stock);
  const back=new Mesh(geometry,silver);
  face.frustumCulled=back.frustumCulled=false;
  film.add(face,back);
  expose(front,ink,requestDraw);
  function wind(p) {
    const positions=geometry.attributes.position;
    // Keep arc length nearly constant as the coil opens into a shallow wave.
    const arc=mix(3.57,.14,p), radius=3.72/arc;
    const tilt=(1-p);
    for(let i=0;i<=segments;i++){
      const u=i/segments*2-1,t=u*arc;
      const sine=Math.sin(t),cosine=Math.cos(t);
      const x=radius*sine;
      const y=radius*(1-cosine)-radius*(1-Math.cos(arc*.5))*.86 + .15*Math.sin(u*4)*p;
      const z=tilt*(u*.78+.23*Math.cos(2*t))+.3*p*Math.sin(u*3.4);
      const roll=tilt*(1.02+.72*Math.sin(t+.5))+.16*Math.sin(u*3.4);
      for(let j=0;j<=rows;j++){
        const s=1-2*j/rows;
        const width=s*mix(.44,.62,p);
        const crown=.035*(1-s*s);
        positions.setXYZ(j*(segments+1)+i,x-width*sine*Math.cos(roll),
          y+width*cosine*Math.cos(roll),z+width*Math.sin(roll)+crown);
      }
      // Rolled metal edges carry a narrow highlight, even edge-on to the camera.
      for(let edge=0;edge<2;edge++){
        const sign=edge*2-1;
        const rail=edges[edge].attributes.position;
        for(let band=0;band<3;band++){
          const width=sign*(mix(.44,.62,p)+(band===1?.012:0));
          const depth=(band-1)*.012;
          const offset=width*Math.cos(roll)-depth*Math.sin(roll);
          rail.setXYZ(band*(segments+1)+i,x-sine*offset,y+cosine*offset,z+width*Math.sin(roll)+depth*Math.cos(roll));
        }
      }
    }
    positions.needsUpdate=true;
    geometry.computeVertexNormals();
    for(const edge of edges){
      edge.attributes.position.needsUpdate=true;
      edge.computeVertexNormals();
    }
  }
  wind(0);
  return {film,wind};
}

// Revolve the bevel profile around the axle. The two flanges and the spokes
// are open geometry, so the strip can be seen through each reel.
function turnMetal(profile,start=0,sweep=turn,steps=64) {
  const shape=new PlaneGeometry(1,1,steps,profile.length-1);
  const position=shape.attributes.position;
  profile.forEach(([radius,depth],j)=>{
    for(let i=0;i<=steps;i++){
      const angle=start+sweep*i/steps;
      position.setXYZ(j*(steps+1)+i,radius*Math.cos(angle),radius*Math.sin(angle),depth);
    }
  });
  shape.computeVertexNormals();
  return shape;
}

export function makeReel() {
  const reel=new Group();
  const alloy=new MeshPhysicalMaterial({color:0xd9c5b2,metalness:.96,roughness:.23,side:2});
  const core=new MeshPhysicalMaterial({color:0x643327,metalness:.7,roughness:.31,side:2});
  const rim=turnMetal([[.79,.025],[.805,.048],[.97,.048],[1,.018],[1,-.018],[.97,-.048],[.805,-.048],[.79,-.025],[.79,.025]]);
  const hub=turnMetal([[.12,.24],[.14,.27],[.32,.27],[.36,.22],[.36,-.22],[.32,-.27],[.14,-.27],[.12,-.24],[.12,.24]]);
  reel.add(new Mesh(hub,alloy));
  const drum=new Mesh(turnMetal([[.37,.15],[.59,.15],[.615,.125],[.615,-.125],[.59,-.15],[.37,-.15]]),core);
  reel.add(drum);
  const collar=new Mesh(turnMetal([[.14,.27],[.155,.287],[.227,.287],[.242,.266]]),core);
  reel.add(collar);
  const flange=new Group();
  flange.add(new Mesh(rim,alloy));
  flange.add(new Mesh(turnMetal([[.898,.047],[.904,.055],[.912,.055],[.918,.047]]),alloy));
  for(let n=0;n<6;n++){
    const spoke=turnMetal([[.28,.018],[.85,.018],[.85,-.018],[.28,-.018]],turn*n/6,.27,6);
    flange.add(new Mesh(spoke,alloy));
  }
  flange.position.z=.19;
  const far=flange.clone();
  far.position.z=-.19;
  reel.add(flange,far);
  return reel;
}
