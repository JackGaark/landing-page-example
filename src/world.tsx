import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {seasons,seasonForTerm} from './data';
import {createCategorySculpture} from './CategorySculptures';
type Journey={progress:number,index:number,local:number,reduced:boolean};
type Props={journey:React.MutableRefObject<Journey>,onNavigate:(i:number)=>void};
const TAU=Math.PI*2;
const point=(lat:number,lon:number,r:number)=>new THREE.Vector3(r*Math.cos(lat*Math.PI/180)*Math.cos(lon*Math.PI/180),r*Math.sin(lat*Math.PI/180),-r*Math.cos(lat*Math.PI/180)*Math.sin(lon*Math.PI/180));
const SCULPTURE_POSES=[
  [[2.12,.72,.25],[-1.95,1.2,-.8],[.2,1.95,-1.1],[2.15,-.14,.3],[-1.7,.75,-1.3]],
  [[1.95,1.02,.65],[-1.7,1.4,.4],[.45,1.85,-.7],[2.2,-.1,1.6],[-1.9,.85,-.5]],
  [[1.86,.9,1.62],[-1.9,1.25,1.65],[.15,2.03,.2],[2.15,-.18,.6],[-1.6,1.0,-.8]],
  [[2.14,.7,.8],[-1.8,1.4,.5],[.3,1.9,1.65],[2.1,-.12,-.4],[-1.9,.8,1.6]],
  [[2.12,.72,.25],[-1.95,1.2,-.8],[.2,1.95,-1.1],[2.15,-.14,.3],[-1.7,.75,-1.3]]
 ];;
export function World({journey,onNavigate}:Props){const host=useRef<HTMLDivElement>(null);const navRef=useRef(onNavigate);navRef.current=onNavigate;
 useEffect(()=>{if(!host.current)return;const el=host.current;let dead=false;const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.z=8.8;
 const scenes=[new THREE.Scene(),new THREE.Scene(),new THREE.Scene()];const renderers=scenes.map((_,i)=>{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.setClearColor(0,0);r.outputColorSpace=THREE.SRGBColorSpace;r.domElement.className=`world-canvas layer-${i}`;el.appendChild(r.domElement);return r});
 for(const s of scenes){s.add(new THREE.AmbientLight('#c3d4e7',1.4));const key=new THREE.DirectionalLight('#ffe1cf',3.2);key.position.set(-3,4,5);s.add(key);const fill=new THREE.PointLight('#759fbf',12,15);fill.position.set(3,1,3);s.add(fill)}
 const globeRoot=new THREE.Group();scenes[1].add(globeRoot);const geo=new THREE.SphereGeometry(1.42,96,64);const earthMat=new THREE.MeshPhongMaterial({color:'#afbbc4',shininess:14,specular:new THREE.Color('#415d6d')});const earth=new THREE.Mesh(geo,earthMat);globeRoot.add(earth);
 const loader=new THREE.TextureLoader();const maps:THREE.Texture[]=[];const load=(url:string,fn:(t:THREE.Texture)=>void)=>loader.load(url,t=>{if(dead){t.dispose();return;}maps.push(t);t.colorSpace=THREE.SRGBColorSpace;fn(t)},undefined,()=>{});
 load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',t=>{earthMat.map=t;earthMat.needsUpdate=true});
 load('https://threejs.org/examples/textures/planets/earth_lights_2048.png',t=>{earthMat.emissiveMap=t;earthMat.emissive=new THREE.Color('#f7be80');earthMat.emissiveIntensity=.35;earthMat.needsUpdate=true});
 const cloudsMat=new THREE.MeshPhongMaterial({transparent:true,opacity:.13,depthWrite:false,color:'#dfd6d9'});const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.438,64,48),cloudsMat);globeRoot.add(clouds);load('https://threejs.org/examples/textures/planets/earth_clouds_1024.png',t=>{cloudsMat.alphaMap=t;cloudsMat.needsUpdate=true});
 const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(1.48,64,48),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{glowColor:{value:new THREE.Color('#7a9fae')}},vertexShader:'varying vec3 vN; varying vec3 vP; void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 vN;varying vec3 vP;uniform vec3 glowColor;void main(){float f=pow(1.0-abs(dot(normalize(vN),normalize(-vP))),3.0);gl_FragColor=vec4(glowColor,f*.45);}' }));scenes[1].add(atmosphere);
 // Fine cartographic parallels remain physically attached to the same sphere.
 const grid=new THREE.Group();for(let l=-60;l<=60;l+=30){const pts=[];for(let n=0;n<=128;n++)pts.push(point(l,n/128*360,1.425));grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#b4c8c7',transparent:true,opacity:.07})));}globeRoot.add(grid);
 const orbit=new THREE.Group();scenes[0].add(orbit);for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.95+i*.15,.002,3,160),new THREE.MeshBasicMaterial({color:i===1?'#d0a4ae':'#6d8c99',transparent:true,opacity:.22}));ring.rotation.set(1.05+i*.2,.2+i*.3,-.4+i*.3);orbit.add(ring)}
 const starsGeo=new THREE.BufferGeometry();const verts=[];for(let i=0;i<360;i++){const a=i*2.399;verts.push(Math.cos(a)*(2+(i%31)*.18),Math.sin(a)*(1.5+(i%17)*.2),-2-(i%7)*.2)}starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));scenes[0].add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:'#a2b5c3',size:.009,transparent:true,opacity:.35})));
 const dances=seasons.map((_,i)=>createCategorySculpture(i));for(const d of dances)scenes[0].add(d.root);const frontRoots=dances.map(()=>{const g=new THREE.Group();scenes[2].add(g);return g});const markerMeshes:THREE.Mesh[]=[];
 for(let i=0;i<seasons.length;i++){const marker=new THREE.Mesh(new THREE.SphereGeometry(.025,12,12),new THREE.MeshBasicMaterial({color:seasons[i].color,depthTest:false,transparent:true}));marker.renderOrder=10;scenes[1].add(marker);markerMeshes.push(marker);}
 const labels=seasons.map((season)=>{const b=document.createElement('button');b.className='globe-marker category-marker';b.style.setProperty('--marker-color',season.color);b.setAttribute('aria-label',`Explore ${season.name}`);b.title=season.name;const label=document.createElement('span');label.textContent=season.shortName;b.appendChild(label);b.addEventListener('click',()=>navRef.current(season.start));el.appendChild(b);return b});
 let width=0,height=0;function resize(){width=el.clientWidth;height=el.clientHeight;camera.aspect=width/height;camera.position.z=width<600?11.4:width<900?10:8.8;camera.updateProjectionMatrix();renderers.forEach(r=>r.setSize(width,height));}const observer=new ResizeObserver(resize);observer.observe(el);resize();
 let down=false,moved=false,lastX=0,lastY=0,dragY=0,dragX=0;const canvas=renderers[1].domElement;const start=(e:PointerEvent)=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)};const move=(e:PointerEvent)=>{if(!down)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;moved=moved||Math.abs(dx)+Math.abs(dy)>2;dragY+=dx*.006;dragX+=dy*.004;lastX=e.clientX;lastY=e.clientY};const end=(e:PointerEvent)=>{down=false;if(!moved){const mouse=new THREE.Vector2(e.clientX/width*2-1,-e.clientY/height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(markerMeshes);if(hits.length)navRef.current(seasons[markerMeshes.indexOf(hits[0].object as THREE.Mesh)].start)}};canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',()=>{down=false});
 let raf=0,prev=performance.now(),time=0,local=0,lastIndex=-1,lastSeason=-1;const targetQuaternion=new THREE.Quaternion(),base=new THREE.Quaternion();const tmp=new THREE.Vector3();
 function frame(now:number){if(dead)return;const dt=Math.min(.05,(now-prev)/1000);prev=now;const j=journey.current;time+=j.reduced?0:dt;const theme=seasonForTerm(j.index),kind=theme.id;if(lastSeason!==kind){dragX=dragY=0;lastSeason=kind;}if(lastIndex!==j.index){lastIndex=j.index;local=j.local;}
 local=THREE.MathUtils.damp(local,j.local,5,dt);const coord=theme;base.setFromUnitVectors(point(coord.lat,coord.lon,1).normalize(),new THREE.Vector3(0,0,1));targetQuaternion.setFromEuler(new THREE.Euler(dragX,dragY,0));targetQuaternion.multiply(base);globeRoot.quaternion.slerp(targetQuaternion,1-Math.exp(-dt*(j.reduced?20:3)));clouds.rotation.y=time*.008;
 earthMat.color.lerp(new THREE.Color(theme.light),1-Math.exp(-dt*2));earthMat.emissiveIntensity=THREE.MathUtils.damp(earthMat.emissiveIntensity,.12+(kind%5)*.08,2,dt);cloudsMat.opacity=THREE.MathUtils.damp(cloudsMat.opacity,.08+(kind%5)*.022,2,dt);(atmosphere.material as THREE.ShaderMaterial).uniforms.glowColor.value.lerp(new THREE.Color(theme.color),1-Math.exp(-dt*2));orbit.rotation.z=time*.012;
 const stage=Math.min(3,Math.floor(local*4)),blend=THREE.MathUtils.smoothstep(Math.min(1,local*4-stage),0,1);

 const tangent=Math.tan(camera.fov*Math.PI/360);
 dances.forEach((d,i)=>{
  d.root.visible=i===kind;frontRoots[i].visible=i===kind;if(i!==kind)return;
  d.update(time,local,j.reduced,Math.min(devicePixelRatio,1.75));
  d.groups.forEach((g,k)=>{
   const a=SCULPTURE_POSES[stage][k],b=SCULPTURE_POSES[stage+1][k];
   const x=THREE.MathUtils.lerp(a[0],b[0],blend),y=THREE.MathUtils.lerp(a[1],b[1],blend),z=THREE.MathUtils.lerp(a[2],b[2],blend);
   const main=k===0,responsive=width<600?.74:width<900?.84:1;
   const scale=main?(.64+Math.sin(local*Math.PI)*.04)*responsive:.28+(k%2)*.055;
   // Account for the sculpture's nearest depth, rather than only its center.
   const radius=main?scale:scale*.8;
   const room=(camera.position.z-z-radius)*tangent*camera.aspect;
   const maxX=Math.max(.65,room-radius-.08);
   const safeY=main&&width<900?Math.max(1.28,y+.35):y;
   g.position.set(THREE.MathUtils.clamp(x,-maxX,maxX),safeY,z);
   // Depth hysteresis keeps native motifs from flickering at the Earth boundary.
   const front=g.parent===frontRoots[i];if(!front&&z>1.5)frontRoots[i].add(g);else if(front&&z<1.32)d.root.add(g);
   g.scale.setScalar(scale);
   g.rotation.set(-.25+Math.sin(time*.17+k)*.045,-.52+Math.sin(local*TAU)*.18+Math.sin(time*.13+k)*.07,.08+Math.sin(time*.15+k)*.035);
  });
 });
 for(let i=0;i<seasons.length;i++){const c=seasons[i];tmp.copy(point(c.lat,c.lon,1.45)).applyQuaternion(globeRoot.quaternion);
 if(tmp.z<.12){tmp.z=.12;const length=Math.max(.001,Math.hypot(tmp.x,tmp.y));tmp.x=tmp.x/length*1.46;tmp.y=tmp.y/length*1.46;}markerMeshes[i].position.copy(tmp);markerMeshes[i].scale.setScalar(i===kind?1.5:1);tmp.project(camera);labels[i].style.left=`${(tmp.x*.5+.5)*width}px`;labels[i].style.top=`${(-tmp.y*.5+.5)*height}px`;labels[i].classList.toggle('selected',i===kind);labels[i].setAttribute('aria-current',i===kind?'true':'false');}

 renderers.forEach((r,i)=>r.render(scenes[i],camera));raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
 return()=>{dead=true;cancelAnimationFrame(raf);observer.disconnect();labels.forEach(l=>l.remove());renderers.forEach(r=>{r.dispose();r.domElement.remove()});scenes.forEach(s=>s.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}}));maps.forEach(m=>m.dispose());};
 },[journey]);
 return <div className="world" ref={host} aria-label="Interactive globe. Drag to rotate or select a category season marker."/>;
}
