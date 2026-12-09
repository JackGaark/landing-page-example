import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {seasons,seasonForTerm,seasonProgress} from './data';
type Journey={progress:number,index:number,local:number,reduced:boolean};
type Props={journey:React.MutableRefObject<Journey>,onNavigate:(i:number)=>void};
const TAU=Math.PI*2;
const point=(lat:number,lon:number,r:number)=>new THREE.Vector3(r*Math.cos(lat*Math.PI/180)*Math.cos(lon*Math.PI/180),r*Math.sin(lat*Math.PI/180),-r*Math.cos(lat*Math.PI/180)*Math.sin(lon*Math.PI/180));
const mat=(color:string,metalness=.5,roughness=.3)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
function choreography(kind:number){
 const root=new THREE.Group(),groups:THREE.Group[]=[];const theme=seasons[kind];
 const material=mat(theme.color,.65,.3),pale=mat('#dce3e7',.8,.18);
 const sphere=(g:THREE.Group,x:number,y:number,z:number,r=.04)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),material);m.position.set(x,y,z);g.add(m);};
 const line=(g:THREE.Group,pts:THREE.Vector3[],opacity=.6)=>{g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:theme.color,transparent:true,opacity})));};
 const ring=(g:THREE.Group,r:number,tilt=0)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.008,5,64),material);m.rotation.x=tilt;g.add(m);return m;};
 for(let k=0;k<5;k++){
  const g=new THREE.Group();root.add(g);groups.push(g);
  if(kind===0){ // Coordinates, vectors and planes: the mathematical foundations.
   for(let axis=0;axis<3;axis++){const pts=[new THREE.Vector3(),new THREE.Vector3()];pts[1].setComponent(axis,.65);line(g,pts);const p=pts[1];sphere(g,p.x,p.y,p.z,.055);}
   const wire=new THREE.Mesh(new THREE.OctahedronGeometry(.35),new THREE.MeshStandardMaterial({color:theme.color,wireframe:true,transparent:true,opacity:.6}));wire.rotation.y=k*.4;g.add(wire);
  }else if(kind===1){ // Features assemble into a structured dataset.
   for(let n=0;n<12;n++){const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.1),n%4===k%4?pale:material);m.position.set((n%4-1.5)*.17,(Math.floor(n/4)-1)*.17,Math.sin(n+k)*.12);g.add(m);}
  }else if(kind===2){ // A separating boundary between two prediction classes.
   for(let n=0;n<14;n++){const x=(n%7-3)*.13,y=(n<7?-.22:.22)+Math.sin(n)*.06;sphere(g,x,y,0,.025);}
   line(g,[new THREE.Vector3(-.5,-.1,0),new THREE.Vector3(.5,.1,0)]);
  }else if(kind===3){ // Recursive forks form a decision tree.
   const branch=(x:number,y:number,spread:number,depth:number)=>{sphere(g,x,y,0,.025);if(!depth)return;for(const sign of [-1,1]){const nx=x+sign*spread,ny=y-.24;line(g,[new THREE.Vector3(x,y,0),new THREE.Vector3(nx,ny,0)]);branch(nx,ny,spread*.5,depth-1);}};branch(0,.4,.3,3);
  }else if(kind===4){ // Unlabeled points converge around three centroids.
   for(let n=0;n<24;n++){const cluster=n%3,a=cluster*TAU/3,x=Math.cos(a)*.3+Math.sin(n*2.4)*.12,y=Math.sin(a)*.3+Math.cos(n*1.7)*.12;sphere(g,x,y,(n%4)*.03,.025);}for(let c=0;c<3;c++)ring(g,.15).position.set(Math.cos(c*TAU/3)*.3,Math.sin(c*TAU/3)*.3,0);
  }else if(kind===5){ // Layers pass signals through a neural network.
   for(let a=0;a<3;a++)for(let b=0;b<4;b++){const x=(a-1)*.35,y=(b-1.5)*.2;sphere(g,x,y,0,.035);if(a<2)for(let c=0;c<4;c++)line(g,[new THREE.Vector3(x,y,0),new THREE.Vector3(x+.35,(c-1.5)*.2,0)],.18);}
  }else if(kind===6){ // A descending loss landscape approaches a minimum.
   const pts=[];for(let n=0;n<=64;n++){const t=n/64;pts.push(new THREE.Vector3((t-.5)*1.1,Math.exp(-t*5)*.65-.25,Math.sin(t*TAU)*.12));}line(g,pts);sphere(g,pts[k*12].x,pts[k*12].y,pts[k*12].z,.065);for(let n=0;n<4;n++)ring(g,.16+n*.065,.9).position.y=-.3;
  }else if(kind===7){ // Predictions gather around an evaluation target.
   for(let n=0;n<3;n++)ring(g,.15+n*.13);for(let n=0;n<12;n++){const a=n*2.4,r=n%5===0?.5:.2;sphere(g,Math.cos(a)*r,Math.sin(a)*r,.04,.025);}
  }else if(kind===8){ // Tokens become a connected language sequence.
   for(let n=0;n<7;n++){const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.17,.045),material);m.position.set((n-3)*.16,Math.sin(n+k)*.1,0);g.add(m);}line(g,[new THREE.Vector3(-.55,0,0),new THREE.Vector3(.55,0,0)],.25);
  }else if(kind===9){ // Many possible continuations unfold from a shared context.
   for(let n=0;n<6;n++){const pts=[];for(let j=0;j<35;j++){const t=j/34;pts.push(new THREE.Vector3(t-.5,Math.sin(t*Math.PI)*(n-2.5)*.15,t*(n-2.5)*.06));}line(g,pts,.25+n*.08);}sphere(g,-.5,0,0,.07);
  }else if(kind===10){ // Observe, reason, act and feedback close an agent loop.
   ring(g,.38);for(let n=0;n<4;n++){const a=n*TAU/4;const m=new THREE.Mesh(new THREE.ConeGeometry(.055,.15,3),material);m.position.set(Math.cos(a)*.38,Math.sin(a)*.38,0);m.rotation.z=a;g.add(m);}sphere(g,Math.cos(k*TAU/5)*.38,Math.sin(k*TAU/5)*.38,0,.065);
  }else if(kind===11){ // A policy explores trajectories toward a reward.
   for(let n=0;n<3;n++){const pts=[];for(let j=0;j<30;j++){const t=j/29;pts.push(new THREE.Vector3(t-.5,Math.sin(t*TAU+n)*.22,t*.15));}line(g,pts,.35+n*.2);}const reward=new THREE.Mesh(new THREE.OctahedronGeometry(.13),pale);reward.position.set(.5,.15,0);g.add(reward);
  }else if(kind===12){ // Candidate items connect to a user and resolve into ranking.
   sphere(g,-.35,0,0,.1);for(let n=0;n<6;n++){const y=(n-2.5)*.15;sphere(g,.35,y,0,.035+n*.004);line(g,[new THREE.Vector3(-.35,0,0),new THREE.Vector3(.35,y,0)],n===k?.9:.22);}
  }else if(kind===13){ // A viewing frustum locates an object in space.
   const geo=new THREE.BoxGeometry(.55,.4,.35);g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:theme.color})));sphere(g,0,0,0,.08);for(let n=0;n<4;n++)line(g,[new THREE.Vector3(0,0,.7),new THREE.Vector3(n%2?.275:-.275,n<2?.2:-.2,.175)],.4);
  }else if(kind===14){ // Balanced structures sit inside protective boundaries.
   const pts=[new THREE.Vector3(-.35,.35,0),new THREE.Vector3(0,.45,0),new THREE.Vector3(.35,.35,0),new THREE.Vector3(.28,-.18,0),new THREE.Vector3(0,-.45,0),new THREE.Vector3(-.28,-.18,0),new THREE.Vector3(-.35,.35,0)];line(g,pts);line(g,[new THREE.Vector3(-.22,0,0),new THREE.Vector3(.22,0,0)]);sphere(g,-.22,0,0,.06);sphere(g,.22,0,0,.06);
  }else{ // A processor distributes work across parallel lanes.
   const chip=new THREE.Mesh(new THREE.BoxGeometry(.45,.45,.08),material);g.add(chip);for(let n=0;n<6;n++)for(const side of [-1,1]){const pin=new THREE.Mesh(new THREE.BoxGeometry(.025,.16,.025),pale);pin.position.set((n-2.5)*.065,side*.29,0);g.add(pin);}for(let n=0;n<4;n++)line(g,[new THREE.Vector3(-.5,(n-1.5)*.12,-.1),new THREE.Vector3(.5,(n-1.5)*.12,-.1)],.35);
  }
 }
 return{root,groups};
}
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
 const dances=seasons.map((_,i)=>choreography(i));for(const d of dances)scenes[0].add(d.root);const frontRoots=dances.map(()=>{const g=new THREE.Group();scenes[2].add(g);return g});const markerMeshes:THREE.Mesh[]=[];
 for(let i=0;i<seasons.length;i++){const marker=new THREE.Mesh(new THREE.SphereGeometry(.025,12,12),new THREE.MeshBasicMaterial({color:seasons[i].color,depthTest:false,transparent:true}));marker.renderOrder=10;scenes[1].add(marker);markerMeshes.push(marker);}
 const labels=seasons.map((season)=>{const b=document.createElement('button');b.className='globe-marker category-marker';b.style.setProperty('--marker-color',season.color);b.setAttribute('aria-label',`Explore ${season.name}`);b.title=season.name;const label=document.createElement('span');label.textContent=season.shortName;b.appendChild(label);b.addEventListener('click',()=>navRef.current(season.start));el.appendChild(b);return b});
 let width=0,height=0;function resize(){width=el.clientWidth;height=el.clientHeight;camera.aspect=width/height;camera.position.z=width<600?11.4:width<900?10:8.8;camera.updateProjectionMatrix();renderers.forEach(r=>r.setSize(width,height));}const observer=new ResizeObserver(resize);observer.observe(el);resize();
 let down=false,moved=false,lastX=0,lastY=0,dragY=0,dragX=0;const canvas=renderers[1].domElement;const start=(e:PointerEvent)=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)};const move=(e:PointerEvent)=>{if(!down)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;moved=moved||Math.abs(dx)+Math.abs(dy)>2;dragY+=dx*.006;dragX+=dy*.004;lastX=e.clientX;lastY=e.clientY};const end=(e:PointerEvent)=>{down=false;if(!moved){const mouse=new THREE.Vector2(e.clientX/width*2-1,-e.clientY/height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(markerMeshes);if(hits.length)navRef.current(seasons[markerMeshes.indexOf(hits[0].object as THREE.Mesh)].start)}};canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',()=>{down=false});
 let raf=0,prev=performance.now(),time=0,local=0,lastIndex=-1;const targetQuaternion=new THREE.Quaternion(),base=new THREE.Quaternion();const tmp=new THREE.Vector3();
 function frame(now:number){if(dead)return;const dt=Math.min(.05,(now-prev)/1000);prev=now;const j=journey.current;time+=j.reduced?0:dt;const theme=seasonForTerm(j.index),kind=theme.id;if(lastIndex!==j.index){dragX=dragY=0;lastIndex=j.index;local=j.local;}
 local=THREE.MathUtils.damp(local,j.local,5,dt);const coord=theme;base.setFromUnitVectors(point(coord.lat,coord.lon,1).normalize(),new THREE.Vector3(0,0,1));targetQuaternion.setFromEuler(new THREE.Euler(dragX,dragY,0));targetQuaternion.multiply(base);globeRoot.quaternion.slerp(targetQuaternion,1-Math.exp(-dt*(j.reduced?20:3)));clouds.rotation.y=time*.008;
 earthMat.color.lerp(new THREE.Color(theme.light),1-Math.exp(-dt*2));earthMat.emissiveIntensity=THREE.MathUtils.damp(earthMat.emissiveIntensity,.12+(kind%5)*.08,2,dt);cloudsMat.opacity=THREE.MathUtils.damp(cloudsMat.opacity,.08+(kind%5)*.022,2,dt);(atmosphere.material as THREE.ShaderMaterial).uniforms.glowColor.value.lerp(new THREE.Color(theme.color),1-Math.exp(-dt*2));orbit.rotation.z=time*.012;
 dances.forEach((d,i)=>{d.root.visible=i===kind;frontRoots[i].visible=i===kind;if(i!==kind)return;d.groups.forEach((g,k)=>{const categoryPhase=seasonProgress(j.index,local);const a=k/5*TAU+local*TAU*.3+categoryPhase*.8-.5;const focus=(Math.cos((local*4-k)*1.15)+1)/2;let x=Math.cos(a)*(2.03+focus*.3),y=Math.sin(a)*(1.35+focus*.2),z=Math.sin(a+local*TAU)*1.9; if(i===0&&k===4){x+=(Math.sin(local*Math.PI)*.7);z+=local*1.8;}if(i===1){x+=(k%2?1:-1)*Math.sin(local*Math.PI)*.3;}if(i===2){g.rotation.y=local*TAU+k*.4;}if(i===3&&k===2)g.rotation.z=-local*TAU;if(i===4)y+=Math.sin(local*TAU+k)*.3;
 // Switch layers only beyond the hysteresis band. At the limb the object crosses genuine globe depth.
 const front=g.parent===frontRoots[i];if(!front&&z>1.5)frontRoots[i].add(g);else if(front&&z<1.32)d.root.add(g);g.position.set(x,y,z);const edge=Math.min(1,local*18,(1-local)*18);const scale=(.5+focus*.42)*THREE.MathUtils.smoothstep(edge,0,1);g.scale.setScalar(scale);g.rotation.x=Math.sin(time*.18+k)*.18;g.rotation.z=i===3&&k===2?-local*TAU:Math.sin(time*.16+k)*.22+local*.45;});});
 for(let i=0;i<seasons.length;i++){const c=seasons[i];tmp.copy(point(c.lat,c.lon,1.45)).applyQuaternion(globeRoot.quaternion);
 if(tmp.z<.12){tmp.z=.12;const length=Math.max(.001,Math.hypot(tmp.x,tmp.y));tmp.x=tmp.x/length*1.46;tmp.y=tmp.y/length*1.46;}markerMeshes[i].position.copy(tmp);markerMeshes[i].scale.setScalar(i===kind?1.5:1);tmp.project(camera);labels[i].style.left=`${(tmp.x*.5+.5)*width}px`;labels[i].style.top=`${(-tmp.y*.5+.5)*height}px`;labels[i].classList.toggle('selected',i===kind);labels[i].setAttribute('aria-current',i===kind?'true':'false');}

 renderers.forEach((r,i)=>r.render(scenes[i],camera));raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
 return()=>{dead=true;cancelAnimationFrame(raf);observer.disconnect();labels.forEach(l=>l.remove());renderers.forEach(r=>{r.dispose();r.domElement.remove()});scenes.forEach(s=>s.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}}));maps.forEach(m=>m.dispose());};
 },[journey]);
 return <div className="world" ref={host} aria-label="Interactive globe. Drag to rotate or select a category season marker."/>;
}
