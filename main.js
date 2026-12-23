import * as THREE from 'three';

const host=document.getElementById('game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x77b7c9);scene.fog=new THREE.Fog(0x77b7c9,70,260);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f4ff,0x8f6c50,2.1));const sun=new THREE.DirectionalLight(0xffe1bd,3.2);sun.position.set(-60,90,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=sun.shadow.camera.bottom=-120;sun.shadow.camera.right=sun.shadow.camera.top=120;scene.add(sun);

const ground=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshStandardMaterial({color:0x1a9b61,roughness:.9}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
// roads
const roadMat=new THREE.MeshStandardMaterial({color:0x34383c,roughness:.82});
for(let i=-120;i<=120;i+=40){let r=new THREE.Mesh(new THREE.PlaneGeometry(320,11),roadMat);r.rotation.x=-Math.PI/2;r.position.set(0,i,.02);r.receiveShadow=true;scene.add(r);let r2=new THREE.Mesh(new THREE.PlaneGeometry(11,320),roadMat);r2.rotation.x=-Math.PI/2;r2.position.set(i,0,.025);r2.receiveShadow=true;scene.add(r2);}
// lane marks
const markMat=new THREE.MeshBasicMaterial({color:0xe3dfbd});for(let i=-120;i<=120;i+=40){for(let x=-140;x<140;x+=12){let m=new THREE.Mesh(new THREE.PlaneGeometry(5,.15),markMat);m.rotation.x=-Math.PI/2;m.position.set(x,i,.07);scene.add(m);let m2=new THREE.Mesh(new THREE.PlaneGeometry(.15,5),markMat);m2.rotation.x=-Math.PI/2;m2.position.set(i,x,.071);scene.add(m2)}}
// sidewalks and buildings
const boxGeo=new THREE.BoxGeometry(1,1,1);function box(x,y,z,w,h,d,c){let m=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color:c,roughness:.72}));m.position.set(x,y+h/2,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
for(let gx=-100;gx<120;gx+=40)for(let gz=-100;gz<120;gz+=40){let sx=gx+20,sz=gz+20;if(Math.abs(sx)<12&&Math.abs(sz)<12)continue;let skip=Math.random()<.18;if(skip)continue;let h=12+Math.random()*27,w=20+Math.random()*5,d=20+Math.random()*5;box(sx,h/2-.3,sz,w,h,d,[0x6a7880,0xd1af91,0xa9a9bc,0xb9c9b5][Math.floor(Math.random()*4)]);}
// palms
function palm(x,z){let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,7,7),new THREE.MeshStandardMaterial({color:0x765840}));trunk.position.set(x,3.5,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<7;i++){let leaf=new THREE.Mesh(new THREE.ConeGeometry(.7,5,4),new THREE.MeshStandardMaterial({color:0x277d42,side:THREE.DoubleSide}));leaf.position.set(x,7,z);leaf.rotation.z=Math.PI/3;leaf.rotation.y=i*Math.PI*2/7;leaf.castShadow=true;scene.add(leaf)}}for(let i=-110;i<=110;i+=20){if(i%40!==0)palm(i,-15);palm(i,15)}
// beach / ocean
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(320,90),new THREE.MeshStandardMaterial({color:0x168ba1,roughness:.25,metalness:.12}));ocean.rotation.x=-Math.PI/2;ocean.position.set(0,-.02,-155);scene.add(ocean);box(0,.1,-105,320,1,9,0xe5c878);

// character
const player=new THREE.Group();const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.4,4,8),new THREE.MeshStandardMaterial({color:0x58d3ce}));shirt.position.y=1.7;shirt.castShadow=true;player.add(shirt);const head=new THREE.Mesh(new THREE.SphereGeometry(.48,16,10),new THREE.MeshStandardMaterial({color:0x9b6242}));head.position.y=3.15;head.castShadow=true;player.add(head);scene.add(player);player.position.set(0,0,0);
// car
function makeCar(color){let g=new THREE.Group();let body=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.65,4.6),new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.32}));body.position.y=.8;body.castShadow=true;g.add(body);let cabin=new THREE.Mesh(new THREE.BoxGeometry(1.85,.75,2.25),new THREE.MeshStandardMaterial({color:0x18232b,metalness:.5,roughness:.25}));cabin.position.set(0,1.38,.1);cabin.castShadow=true;g.add(cabin);for(let x of [-1.05,1.05])for(let z of [-1.45,1.45]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.32,16),new THREE.MeshStandardMaterial({color:0x111111}));w.rotation.z=Math.PI/2;w.position.set(x,.42,z);w.castShadow=true;g.add(w)}return g}
const car=makeCar(0xff5f92);car.position.set(5,0,4);scene.add(car);let inCar=false;
// traffic
const traffic=[];for(let i=0;i<10;i++){let c=makeCar([0xf2c14f,0x50a5d8,0xececec,0x7e55a6][i%4]);c.position.set(-100+i*22,0,i%2?40:-40);c.rotation.y=i%2?Math.PI/2:-Math.PI/2;scene.add(c);traffic.push({mesh:c,dir:i%2?1:-1,speed:8+Math.random()*5})}
// mission marker
const marker=new THREE.Mesh(new THREE.RingGeometry(2.2,2.7,32),new THREE.MeshBasicMaterial({color:0x52d7ff,side:THREE.DoubleSide,transparent:true,opacity:.9}));marker.rotation.x=-Math.PI/2;marker.position.set(-70,0.12,80);scene.add(marker);const beam=new THREE.Mesh(new THREE.CylinderGeometry(2,2,10,24,1,true),new THREE.MeshBasicMaterial({color:0x52d7ff,transparent:true,opacity:.13,side:THREE.DoubleSide}));beam.position.set(-70,5,80);scene.add(beam);

let yaw=0,pitch=.38,keys={},cash=12540,missionDone=false,wanted=0,wantedTimer=0;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')toggleCar();if(e.code==='KeyR')resetCar()});addEventListener('keyup',e=>keys[e.code]=false);
function toggleCar(){const d=player.position.distanceTo(car.position);if(!inCar&&d<4){inCar=true;player.visible=false;toast('MOBIL DIAMBIL')}else if(inCar){inCar=false;player.position.copy(car.position).add(new THREE.Vector3(-3,0,0));player.visible=true;toast('KELUAR MOBIL')}}
function resetCar(){if(inCar){car.position.set(0,0,0);car.rotation.y=0;toast('VEHICLE RESET')}}
let drag=false;addEventListener('pointerdown',()=>drag=true);addEventListener('pointerup',()=>drag=false);addEventListener('pointermove',e=>{if(drag){yaw-=e.movementX*.003;pitch=Math.max(.12,Math.min(.85,pitch-e.movementY*.0018))}});
renderer.domElement.addEventListener('wheel',e=>pitch=Math.max(.12,Math.min(.9,pitch+e.deltaY*.0004)));
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.style.opacity=1;setTimeout(()=>t.style.opacity=0,1300)}

let speed=0,last=performance.now();function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.05);last=now;
  const target=inCar?car:player;let dx=0,dz=0;
  if(keys.KeyW){dx+=Math.sin(yaw);dz+=-Math.cos(yaw)}if(keys.KeyS){dx-=Math.sin(yaw);dz+=Math.cos(yaw)}if(keys.KeyA){dx-=Math.cos(yaw);dz-=Math.sin(yaw)}if(keys.KeyD){dx+=Math.cos(yaw);dz+=Math.sin(yaw)}
  let len=Math.hypot(dx,dz);if(len){dx/=len;dz/=len;if(inCar){let move=(keys.KeyW?1:0)-(keys.KeyS?1:0);let accel=(move*(keys.ShiftLeft?18:12));speed+=accel*dt;if(keys.KeyA)car.rotation.y+=1.7*dt*(speed>=0?1:-1);if(keys.KeyD)car.rotation.y-=1.7*dt*(speed>=0?1:-1);speed*=Math.pow(move?0.992:0.94,dt*60);speed=THREE.MathUtils.clamp(speed,-8,30);car.position.x+=Math.sin(car.rotation.y)*speed*dt;car.position.z+=-Math.cos(car.rotation.y)*speed*dt}else{let spd=keys.ShiftLeft?9:5.2;player.position.x+=dx*spd*dt;player.position.z+=dz*spd*dt;if(dx||dz)player.rotation.y=Math.atan2(dx,dz)} }
  else if(inCar){speed*=Math.pow(.94,dt*60)}
  target.position.x=THREE.MathUtils.clamp(target.position.x,-150,150);target.position.z=THREE.MathUtils.clamp(target.position.z,-145,145);
  traffic.forEach(t=>{t.mesh.position.z+=t.dir*t.speed*dt;if(t.mesh.position.z>150)t.mesh.position.z=-150;if(t.mesh.position.z<-150)t.mesh.position.z=150});
  // mission
  if(!missionDone&&target.position.distanceTo(marker.position)<7){missionDone=true;cash+=2500;document.getElementById('cash').textContent=cash;document.getElementById('missionText').textContent='Misi selesai — bonus $2.500';marker.visible=false;beam.visible=false;toast('MISI SELESAI!');}
  const dist=22+pitch*12;let camPos=new THREE.Vector3(target.position.x-Math.sin(yaw)*dist,target.position.y+9+pitch*12,target.position.z-Math.cos(yaw)*dist);camera.position.lerp(camPos,.09);camera.lookAt(target.position.x,target.position.y+2,target.position.z);
  marker.material.opacity=.55+.35*Math.sin(now*.005);marker.rotation.z+=dt*.5;
  document.getElementById('speednum').textContent=inCar?Math.round(Math.abs(speed)*7):0;document.getElementById('mapinner').style.transform=`rotate(${-yaw}rad)`;
  renderer.render(scene,camera);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
document.getElementById('play').onclick=()=>{document.getElementById('start').style.display='none';renderer.domElement.requestPointerLock?.()};renderer.domElement.addEventListener('click',()=>renderer.domElement.requestPointerLock?.());
requestAnimationFrame(animate);
