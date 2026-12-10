import * as THREE from 'three';
import {seasons} from './data';

const TAU=Math.PI*2;
type Sample={p:THREE.Vector3;n:THREE.Vector3;module:number};
type Surface={samples:Sample[];box:(x:number,y:number,z:number,w:number,h:number,d:number,module?:number)=>void;tube:(points:THREE.Vector3[],radius:number,module?:number)=>void;ball:(x:number,y:number,z:number,r:number,module?:number)=>void;torus:(radius:number,tube:number,center:THREE.Vector3,rotation?:THREE.Euler,module?:number)=>void};
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const random=(i:number)=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)};

function surface(step:number):Surface{
 const samples:Sample[]=[];
 function add(p:THREE.Vector3,n:THREE.Vector3,module:number){samples.push({p,n,module})}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,module=0){
  const size=[w,h,d],center=[x,y,z];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const a=(axis+1)%3,b=(axis+2)%3,na=Math.max(2,Math.ceil(size[a]/step)),nb=Math.max(2,Math.ceil(size[b]/step));
   for(let i=0;i<=na;i++)for(let j=0;j<=nb;j++){const p=v(...center as [number,number,number]);p.setComponent(axis,center[axis]+sign*size[axis]/2);p.setComponent(a,center[a]+(i/na-.5)*size[a]);p.setComponent(b,center[b]+(j/nb-.5)*size[b]);const n=v();n.setComponent(axis,sign);add(p,n,module)}
  }
 }
 function ball(x:number,y:number,z:number,r:number,module=0){
  const count=Math.max(65,Math.ceil(4*Math.PI*r*r/(step*step)));
  for(let i=0;i<count;i++){const yy=1-2*(i+.5)/count,rr=Math.sqrt(1-yy*yy),a=i*2.3999632297;const n=v(Math.cos(a)*rr,yy,Math.sin(a)*rr);add(n.clone().multiplyScalar(r).add(v(x,y,z)),n,module)}
 }
 function tube(points:THREE.Vector3[],radius:number,module=0){
  for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],dir=b.clone().sub(a),length=dir.length();if(length<.0001)continue;dir.normalize();const u=v(0,1,0);if(Math.abs(dir.y)>.95)u.set(1,0,0);u.cross(dir).normalize();const w=dir.clone().cross(u).normalize();const count=Math.max(2,Math.ceil(length/step));const sides=Math.max(5,Math.ceil(TAU*radius/step));
   for(let j=0;j<=count;j++)for(let i=0;i<sides;i++){const angle=i/sides*TAU,n=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle));const p=a.clone().lerp(b,j/count).addScaledVector(n,radius);add(p,n,module)}
  }
 }
 function torus(radius:number,r:number,center:THREE.Vector3,rotation=new THREE.Euler(),module=0){
  const matrix=new THREE.Matrix4().makeRotationFromEuler(rotation);const count=Math.max(25,Math.ceil(TAU*radius/step)),sides=Math.max(6,Math.ceil(TAU*r/step));
  for(let i=0;i<count;i++)for(let j=0;j<sides;j++){const a=i/count*TAU,b=j/sides*TAU,n=v(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b));const p=v(Math.cos(a)*(radius+r*Math.cos(b)),r*Math.sin(b),Math.sin(a)*(radius+r*Math.cos(b)));p.applyMatrix4(matrix).add(center);n.transformDirection(matrix);add(p,n,module)}
 }
 return{samples,box,ball,tube,torus};
}
function model(kind:number,variant:number,dense:boolean){
 const s=surface(dense?.028:.052),k=variant;
 const path=(points:number[][],r=.025,m=0)=>s.tube(points.map(p=>v(p[0],p[1],p[2]??0)),r,m);
 if(kind===0){ // A hollow coordinate cube, held together by mathematical structure.
  const r=.52;
  for(const y of [-r,r])for(const z of [-r,r])s.box(0,y,z,1.1,.075,.075);
  for(const x of [-r,r])for(const z of [-r,r])s.box(x,0,z,.075,1.1,.075);
  for(const x of [-r,r])for(const y of [-r,r])s.box(x,y,0,.075,.075,1.1);
  path([[-r,-r,-r],[r,r,r]],.035,1);path([[-r,r,r],[r,-r,-r]],.035,2);s.ball(0,0,0,.12,3);
 }else if(kind===1){ // Four material layers turn raw points into structured features.
  for(let i=0;i<4;i++){s.box((i%2)*.06,(i-1.5)*.23,0,1.08,.11,.84,i);for(let j=0;j<4;j++)s.box((j-1.5)*.21,(i-1.5)*.23+.075,.1,.1,.05,.1,i)}
 }else if(kind===2){ // Two classes and a fitted separating plane.
  for(let i=0;i<8;i++){const a=i*2.4;s.ball(-.36+Math.cos(a)*.18,Math.sin(a)*.35,Math.cos(i*1.6)*.25,.09,0);s.ball(.36+Math.cos(a)*.18,Math.sin(a)*.35,Math.sin(i)*.25,.09,2)}
  s.box(0,0,0,.045,1.04,.84,1);
 }else if(kind===3){ // Recursive branches route decisions to different leaves.
  const branch=(x:number,y:number,z:number,spread:number,depth:number)=>{s.ball(x,y,z,.055,3-depth);if(!depth){s.ball(x,y,z,.11,4);return}for(const sign of [-1,1]){const nx=x+spread*sign,ny=y-.3,nz=z+sign*.08;path([[x,y,z],[nx,ny,nz]],.03,3-depth);branch(nx,ny,nz,spread*.51,depth-1)}};
  branch(0,.58,0,.36,3);
 }else if(kind===4){ // Seven discrete clusters, as in the reference's molecular constellation.
  s.ball(0,0,0,.23,0);for(let i=0;i<6;i++){const a=i/6*TAU;s.ball(Math.cos(a)*.55,Math.sin(a)*.55,Math.sin(a*2)*.15,.155,i%4)}
 }else if(kind===5){ // A volumetric neural lattice: layers, neurons and weighted connections.
  for(let layer=0;layer<3;layer++)for(let row=0;row<3;row++){const x=(layer-1)*.43,y=(row-1)*.38;for(let z=0;z<2;z++){s.ball(x,y,(z-.5)*.36,.09,layer);if(layer<2)for(let j=0;j<3;j++)path([[x,y,(z-.5)*.36],[x+.43,(j-1)*.38,(z-.5)*.36]],.012,3)}}
 }else if(kind===6){ // A loss basin, with a bright trajectory descending toward the minimum.
  for(let ring=1;ring<=9;ring++){const radius=ring*.067;s.torus(radius,.013,v(0,-.35+radius*radius*1.7,0),undefined,ring%4)}
  const pts=[];for(let i=0;i<90;i++){const t=i/89,r=.59*(1-t),a=t*TAU*1.7;pts.push(v(Math.cos(a)*r,-.31+r*r*1.7,Math.sin(a)*r))}s.tube(pts,.025,4);s.ball(0,-.31,0,.09,4);
 }else if(kind===7){ // Calibrated concentric targets and a rising evaluation signal.
  for(let i=0;i<4;i++)s.torus(.16+i*.12,.035,v(),new THREE.Euler(Math.PI/2,0,0),i);s.ball(0,0,0,.07,4);
  for(let i=0;i<5;i++)s.box((i-2)*.16,-.53,-.2,.09,.16+i*.11,.09,i);
 }else if(kind===8){ // Token blocks form a flowing, ordered language ribbon.
  for(let i=0;i<9;i++){const x=(i-4)*.15,y=Math.sin(i*.65)*.2,z=Math.cos(i*.65)*.2;s.box(x,y,z,.11,.31,.15,i%5)}
  const pts=[];for(let i=0;i<70;i++){const t=i/69*8;pts.push(v((t-4)*.15,Math.sin(t*.65)*.2,Math.cos(t*.65)*.2))}s.tube(pts,.028,4);
 }else if(kind===9){ // Generative continuations open into a luminous sculptural fan.
  for(let wing=0;wing<9;wing++){const a=(wing-4)*.2;const pts=[];for(let i=0;i<45;i++){const t=i/44;pts.push(v(Math.sin(a)*t*1.05,-.45+t,Math.cos(a)*Math.sin(t*Math.PI)*.4))}s.tube(pts,.035,wing%5)}
  s.ball(0,-.45,0,.12,4);
 }else if(kind===10){ // The agentic loop closes around an active central executor.
  s.torus(.48,.035,v(),new THREE.Euler(Math.PI/2,0,0));for(let i=0;i<4;i++){const a=i/4*TAU;s.box(Math.cos(a)*.48,Math.sin(a)*.48,0,.23,.23,.23,i)}s.box(0,0,0,.29,.29,.29,4);
 }else if(kind===11){ // Actions traverse a stepping landscape toward a reward.
  for(let x=0;x<4;x++)for(let z=0;z<4;z++){const y=(x+z)*.075-.38;s.box((x-1.5)*.27,y,(z-1.5)*.27,.21,.1,.21,(x+z)%4)}
  path([[-.4,-.24,-.4],[-.13,-.16,-.4],[-.13,-.08,-.13],[.14,0,-.13],[.14,.08,.14],[.4,.15,.14],[.4,.24,.4]],.022,4);s.ball(.4,.39,.4,.11,4);
 }else if(kind===12){ // User and item embeddings connect through a ranking bottleneck.
  for(let i=0;i<3;i++){s.ball(-.47,(i-1)*.32,0,.1,0);for(let j=0;j<4;j++)path([[-.47,(i-1)*.32,0],[.02,0,.12],[.47,(j-1.5)*.25,0]],.012,j)}
  for(let j=0;j<4;j++)s.box(.47,(j-1.5)*.25,0,.17,.17,.17,j);s.ball(.02,0,.12,.15,4);
 }else if(kind===13){ // An eye-like aperture sits inside precise detection brackets.
  for(let i=0;i<4;i++)s.torus(.2+i*.085,.027,v(),new THREE.Euler(Math.PI/2,0,0),i);s.ball(0,0,0,.13,4);
  for(const x of [-1,1])for(const y of [-1,1])path([[x*.57,y*.34,0],[x*.57,y*.53,0],[x*.36,y*.53,0]],.035,4);
 }else if(kind===14){ // A protective shield with a central balanced crossbar.
  const outline=[[-.48,.42,0],[0,.62,0],[.48,.42,0],[.4,-.15,0],[0,-.59,0],[-.4,-.15,0],[-.48,.42,0]];path(outline,.05,4);
  for(let y=-.43;y<=.44;y+=.05){const width=y<-.1?(y+.6)*.83:.43;path([[-width,y,0],[width,y,0]],.016,1)}path([[-.28,.03,.12],[.28,.03,.12]],.03,4);s.ball(-.28,-.05,.12,.07,4);s.ball(.28,-.05,.12,.07,4);
 }else{ // A dense processor package, pin banks and parallel compute layers.
  s.box(0,0,0,.86,.3,.86,0);s.box(0,.2,0,.58,.08,.58,2);
  for(let i=0;i<8;i++)for(const sign of [-1,1]){const t=(i-3.5)*.105;s.box(t,-.04,sign*.53,.045,.07,.21,3);s.box(sign*.53,-.04,t,.21,.07,.045,3)}
  for(let x=0;x<3;x++)for(let z=0;z<3;z++)s.box((x-1)*.16,.28,(z-1)*.16,.11,.055,.11,4);
 }
 // Alternate companions retain the same category silhouette, rather than unrelated ornament.
 const rotation=new THREE.Matrix4().makeRotationY((k%2)*.35);
 s.samples.forEach(sample=>{sample.p.applyMatrix4(rotation);sample.n.transformDirection(rotation)});
 const limit=dense?7800:950;if(s.samples.length<=limit)return s.samples;
 return Array.from({length:limit},(_,i)=>s.samples[Math.floor(i*s.samples.length/limit)]);
}

const vertexShader=`
 attribute vec3 aColor;
 attribute float aGlyph;
 attribute float aModule;
 attribute float aSize;
 uniform float uTime;
 uniform float uPhase;
 uniform float uMotion;
 uniform float uPointSize;
 varying vec3 vColor;
 varying float vGlyph;
 varying float vEnergy;
 void main(){
  vec3 p=position;
  float unfold=sin(uPhase*3.14159265)*0.09;
  p+=normalize(position+vec3(0.001))*unfold*(0.35+aModule*0.15);
  p.y+=sin(uTime*0.55+aModule*1.8+p.x*3.0)*0.009*uMotion;
  vec4 view=modelViewMatrix*vec4(p,1.0);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp(uPointSize*aSize*(320.0/-view.z),1.2,8.0);
  vGlyph=aGlyph;
  vColor=aColor;
  float sweep=sin(p.y*3.0-p.x*2.0+uTime*0.42*uMotion+aModule);
  vEnergy=0.78+0.22*sweep;
 }
`;
const fragmentShader=`
 precision highp float;
 uniform float uGlow;
 uniform float uOpacity;
 varying vec3 vColor;
 varying float vGlyph;
 varying float vEnergy;
 void main(){
  vec2 p=gl_PointCoord-0.5;
  float r=length(p);
  if(uGlow>0.5){float a=exp(-r*r*16.0)*0.08*uOpacity;if(r>0.5)discard;gl_FragColor=vec4(vColor,a);return;}
  float shape;
  if(vGlyph<1.0){shape=r-0.29;}
  else if(vGlyph<2.0){shape=abs(r-0.25)-0.055;}
  else if(vGlyph<3.0){shape=min(max(abs(p.x)-0.045,abs(p.y)-0.3),max(abs(p.y)-0.045,abs(p.x)-0.3));}
  else if(vGlyph<4.0){vec2 q=abs(p);shape=max(dot(q,vec2(0.866,0.5)),q.y)-0.26;}
  else {float angle=atan(p.y,p.x);float edge=0.21+0.085*cos(angle*6.0);shape=r-edge;}
  float alpha=1.0-smoothstep(-0.045,0.045,shape);
  if(alpha<0.03)discard;
  gl_FragColor=vec4(vColor*vEnergy,alpha*uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

export function createCategorySculpture(kind:number){
 const root=new THREE.Group(),groups:THREE.Group[]=[];
 const theme=new THREE.Color(seasons[kind].color);
 const base=theme.clone().multiplyScalar(.72),highlight=theme.clone().lerp(new THREE.Color('#ffffff'),.28);
 const light=v(-.35,.75,.8).normalize();
 const uniforms={uTime:{value:0},uPhase:{value:0},uMotion:{value:1},uPointSize:{value:.095},uGlow:{value:0},uOpacity:{value:.95}};
 const ink=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 const glowUniforms={...uniforms,uGlow:{value:1},uPointSize:{value:.18},uOpacity:{value:.3}};
 const glow=new THREE.ShaderMaterial({uniforms:glowUniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 for(let variant=0;variant<5;variant++){
  const samples=model(kind,variant,variant===0),positions:number[]=[],colors:number[]=[],glyphs:number[]=[],modules:number[]=[];
  samples.forEach((s,i)=>{positions.push(s.p.x,s.p.y,s.p.z);const lighting=Math.max(0,s.n.dot(light));const edge=random(i+kind*73);const brightness=.3+lighting*.55+edge*.12;const color=base.clone().lerp(highlight,Math.pow(lighting,3)*.55+(s.module===4?.1:0)).multiplyScalar(brightness);colors.push(color.r,color.g,color.b);glyphs.push(Math.floor(random(i*1.73+variant)*5));modules.push(s.module)});
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('aColor',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('aGlyph',new THREE.Float32BufferAttribute(glyphs,1));geometry.setAttribute('aModule',new THREE.Float32BufferAttribute(modules,1));geometry.setAttribute('aSize',new THREE.Float32BufferAttribute(samples.map(()=>variant===0?.84:.56),1));geometry.computeBoundingSphere();
  const g=new THREE.Group();g.add(new THREE.Points(geometry,glow),new THREE.Points(geometry,ink));root.add(g);groups.push(g);
 }
 return{root,groups,update(time:number,phase:number,reduced:boolean,pixelRatio:number){uniforms.uTime.value=time;uniforms.uPhase.value=phase;uniforms.uMotion.value=reduced?0:1;uniforms.uPointSize.value=.095*pixelRatio;glowUniforms.uPointSize.value=.18*pixelRatio;}};
}
