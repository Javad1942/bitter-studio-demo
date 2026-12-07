import {CanvasTexture,Mesh,MeshBasicMaterial,MeshPhysicalMaterial,PlaneGeometry,SRGBColorSpace} from '../sculpture/three-runtime.js';

export const turn=2*Math.PI;
export function metal(color,roughness=.28){
  return new MeshPhysicalMaterial({color,roughness,metalness:.84,clearcoat:.6,side:2});
}
export const titanium=metal(0x646d83),copper=metal(0xcf8d68),graphite=metal(0x303442,.30);
export function surface(uCount,vCount,point,material){
  const geometry=new PlaneGeometry(1,1,uCount,vCount);
  const position=geometry.attributes.position;
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
    position.setXYZ(j*(uCount+1)+i,...point(i/uCount,j/vCount));
  }
  geometry.computeVertexNormals();
  return new Mesh(geometry,material);
}
// A turned bezel with a knurled outer wall, a flat shoulder and a tapered lip.
export function bezel(radius,width,depth,material,knurled=false){
  const profile=[[radius-width,depth],[radius-.015,depth],[radius,depth-.025],[radius,-depth],[radius-.018,-depth-.014],[radius-width,-depth],[radius-width,depth]];
  return surface(knurled?288:72,profile.length-1,(u,v)=>{
    const [r,z]=profile[Math.round(v*(profile.length-1))];
    const tooth=knurled&&r===radius?.012*Math.cos(72*turn*u):0;
    return [(r+tooth)*Math.cos(turn*u),(r+tooth)*Math.sin(turn*u),z];
  },material);
}
export function face(w,h,paint,width=480){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=Math.round(width*h/w);
  const ctx=canvas.getContext('2d');paint(ctx,canvas.width,canvas.height);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  return new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}));
}
