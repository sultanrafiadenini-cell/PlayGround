const app=document.getElementById('app');
app.innerHTML=`<canvas id=c></canvas><div id=ui></div>`;
const c=document.getElementById('c'),x=c.getContext('2d');
const ui=document.getElementById('ui');
let W=innerWidth,H=innerHeight,DPR=Math.min(devicePixelRatio,2);c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';x.setTransform(DPR,0,0,DPR,0,0);
addEventListener('resize',()=>{W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio,2);c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';x.setTransform(DPR,0,0,DPR,0,0)});

const rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const world={w:2600,h:2600};
let keys={},mouse={x:0,y:0,down:false};
addEventListener('keydown',e=>{keys[e.key.toLower,case?e.key.toLowerCase():e.key]=true});
addEventListener('keyup',e=>keys[e.key.toLowerCase?e.key.toLowerCase():e.key]=false);
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);

const player={x:1300,y:1300,a:0,vx:0,vy:0,r:14,hp:100,heat:0,inCar:false,money:250,ammo:24};
const roads=[];for(let p=100;p<world.w;p+=260)roads.push(p);
const blocks=[];
for(let y=20;y<world.h;y+=260)for(let x=20;x<world.w;x+=260){
  if(Math.random()<.78)blocks.push({x:x+18,y:y+18,w:220,h:220,c:Math.random()<.5?'#20304a':'#26364f'});
}
const cars=[];for(let i=0;i<30;i++){let onX=Math.random()<.5, r=roads[Math.floor(Math.random()*roads.length)];cars.push({x:onX?rand(80,2520):r,y:onX?r:rand(80,2520),a:onX?(Math.random()<.5?0:Math.PI):(Math.random()<.5?Math.PI/2:-Math.PI/2),v:rand(30,65),c:['#ef476f','#ffd166','#06d6a0','#4cc9f0','#f72585'][i%5],r:16});}
const cops=[];for(let i=0;i<5;i++)cops.push({x:rand(300,2300),y:rand(300,2300),a:0,v:85,c:'#2d81ff'});
const bullets=[],npcs=[];
for(let i=0;i<60;i++)npcs.push({x:rand(50,2550),y:rand(50,2550),a:rand(0,7),v:rand(10,28),c:['#f4a261','#2a9d8f','#e76f51','#d5aaff'][i%4]});
const mission={x:2070,y:2070,active:true,done:false};
let started=false,paused=false,clock=0,shake=0;

function isRoad(x,y){return roads.some(r=>Math.abs(x-r)<35)||roads.some(r=>Math.abs(y-r)<35)}
function onRoad(obj){return isRoad(obj.x,obj.y)}
function worldToScreen(a,b){return {x:a-player.x+W/2,y:b-player.y+H/2}}

ui.innerHTML=`<div id=brand>VICE<br><small>STATE</small></div><div id=vignette></div><div id=missionPanel><b>MISSION</b><span id=missionText>Meet the courier</span></div><div id=stats><div class=bar><i id=hpb></i></div><div id=money>$250</div><div id=ammo>24</div><div id=heat>● ● ○ ○ ○</div></div><div id=minimap><canvas id=map width=170 height=170></canvas></div><div id=start><div class=logo>VICE <em>STATE</em></div><p>THE SUNSET HAS A PRICE</p><button id=play>ENTER THE CITY</button><div class=hint>WASD / ARROWS · MOUSE TO AIM · CLICK TO SHOOT · E TO EXIT CAR</div></div><div id=controls><button data-k='left'>◀</button><button data-k='up'>▲</button><button data-k='right'>▶</button><button data-k='down'>▼</button><button id=shoot>●</button></div>`;
const start=document.getElementById('start'),map=document.getElementById('map'),mx=map.getContext('2d');
document.getElementById('play').onclick=()=>{started=true;start.style.display='none'};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.ontouchstart=e=>{e.prevent;};}

function carControls(){
  let acc=(keys.w||keys.arrowup)?1:((keys.s||keys.arrowdown)?.5:0);
  let turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);
  if(acc&&player.v>0){player.v+=acc*180*.016}else if(!acc)player.v*=.985;
  player.v=clamp(player.v,-120,260);if(Math.abs(player.v)>5)player.a+=turn*2*.016*Math.sign(player.v);
}
let nearCar=null;
function update(dt){
  if(!started||paused)return;clock+=dt;
  if(player.inCar){let car=player.car;let acc=keys.w||keys.arrowup?1:(keys.s||keys.arrowdown?-1:0);let turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);car.v+=acc*170*dt;car.v*=Math.pow(.985,dt*60);car.v=clamp(car.v,-100,250);if(Math.abs(car.v)>3)car.a+=turn*2*dt*Math.sign(car.v);car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;car.x=clamp(car.x,20,world.w-20);car.y=clamp(car.y,20,world.h-20);player.x=car.x;player.y=car.y;player.a=car.a;if(keys.e){player.inCar=false;keys.e=false;player.x=car.x+40;player.y=car.y}}
  else{let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);let l=Math.hypot(dx,dy)||1;player.vx=dx/l*190;player.vy=dy/l*190;if(dx||dy){player.x+=player.vx*dt;player.y+=player.vy*dt}player.x=clamp(player.x,20,world.w-20);player.y=clamp(player.y,20,world.h-20);let aim=mouse;if(W>700){let sx=aim.x-W/2,sy=aim.y-H/2;player.a=Math.atan2(sy,sx)}else if(dx||dy)player.a=Math.atan2(dy,dx);nearCar=cars.find(c=>Math.hypot(c.x-player.x,c.y-player.y)<38);if(keys.e&&nearCar){player.inCar=true;keys.e=false;player.car=nearCar}}
  if(mouse.down&&started&&player.ammo>0&&Math.random()<.35){bullets.push({x:player.x+Math.cos(player.a)*20,y:player.y+Math.sin(player.a)*20,vx:Math.cos(player.a)*650,vy:Math.sin(player.a)*650,t:1.2});player.ammo--;if(player.ammo===0)setTimeout(()=>player.ammo=24,3000)}
  for(let b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt}for(let i=bullets.length-1;i>=0;i--)if(bullets[i].t<=0||bullets[i].x<0||bullets[i].y<0||bullets[i].x>world.w||bullets[i].y>world.w)bullets.splice(i,1);
  for(let c of cars){c.x+=Math.cos(c.a)*c.v*dt;c.y+=Math.sin(c.a)*c.v*dt;if(c.x<20||c.x>world.w-20||c.y<20||c.y>world.h-20)c.a+=Math.PI;if(c===player.car)c.v*=.98}
  for(let n of npcs){n.a+=rand(-.5,.5)*dt;n.x+=Math.cos(n.a)*n.v*dt;n.y+=Math.sin(n.a)*n.v*dt;n.x=clamp(n.x,30,2570);n.y=clamp(n.y,30,2570)}
  player.heat*=.999;
  if(Math.hypot(player.x-mission.x,player.y-mission.y)<45&&!mission.done){mission.done=true;player.money+=500;mission.active=false;document.getElementById('missionText').textContent='Delivery complete'}
  document.getElementById('hpb').style.width=player.hp+'%';document.getElementById('money').textContent='$'+player.money;document.getElementById('ammo').textContent=player.ammo;
}

function drawBuilding(b){let p=worldToScreen(b.x,b.y);if(p.x<-250||p.y<-250||p.x>W+250||p.y>H+250)return;x.fillStyle=b.c;x.fillRect(p.x,p.y,b.w,b.h);x.fillStyle='rgba(255,181,71,.14)';for(let yy=p.y+18;yy<p.y+b.h;yy+=38)for(let xx=p.x+18;xx<p.x+b.w;xx+=38)x.fillRect(xx,yy,18,8);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(p.x+8,p.y+b.h-10,b.w-16,10)}
function draw(){x.fillStyle='#101a20';x.fillRect(0,0,W,H);
  x.save();let ox=W/2-player.x,oy=H/2-player.y;x.translate(ox,oy);x.fillStyle='#17252b';x.fillRect(0,0,world.w,world.h);
  x.strokeStyle='#2b373e';x.lineWidth=70;x.lineCap='butt';for(let r of roads){x.beginPath();x.moveTo(r,0);x.lineTo(r,world.h);x.stroke();x.beginPath();x.moveTo(0,r);x.lineTo(world.w,r);x.stroke()}x.strokeStyle='#8a7b55';x.lineWidth=2;x.setLineDash([18,22]);for(let r of roads){x.beginPath();x.moveTo(r,0);x.lineTo(r,world.h);x.stroke();x.beginPath();x.moveTo(0,r);x.lineTo(world.w,r);x.stroke()}x.setLineDash([]);
  for(let b of blocks)drawBuilding(b);
  if(!mission.done){let p=worldToScreen(mission.x,mission.y);x.strokeStyle='#ffb52b';x.lineWidth=5;x.beginPath();x.arc(p.x,p.y,26+Math.sin(clock*4)*5,0,7);x.stroke();x.fillStyle='#ffb52b';x.beginPath();x.arc(p.x,p.y,8,0,7);x.fill()}
  for(let n of npcs){let p=worldToScreen(n.x,n.y);x.fillStyle=n.c;x.beginPath();x.arc(p.x,p.y,7,0,7);x.fill()}for(let c of cars){let p=worldToScreen(c.x,c.y);x.save();x.translate(p.x,p.y);x.rotate(c.a);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(-19,-12,42,25);x.fillStyle=c.c;x.fillRect(-17,-10,34,20);x.fillStyle='#9bd3dd';x.fillRect(-5,-8,10,16);x.fillStyle='#ffd166';x.fillRect(14,-7,3,5);x.fillRect(14,3,3,5);x.restore()}for(let b of bullets){let p=worldToScreen(b.x,b.y);x.fillStyle='#fff5b0';x.fillRect(p.x-2,p.y-2,4,4)}
  let p=worldToScreen(player.x,player.y);if(!player.inCar){x.save();x.translate(p.x,p.y);x.rotate(player.a);x.fillStyle='#ffb52b';x.beginPath();x.arc(0,0,13,0,7);x.fill();x.fillStyle='#1d1d25';x.fillRect(7,-3,18,6);x.restore()}x.restore();
  drawHud();drawMap();requestAnimationFrame(loop)}
function drawHud(){let panel=document.getElementById('missionPanel');panel.style.opacity=mission.done?'0.55':'1';if(nearCar&&!player.inCar&&!keys.e)document.getElementById('missionText').textContent='Press E to steal car';else if(!mission.done)document.getElementById('missionText').textContent='Meet the courier · 500m'}
function drawMap(){mx.fillStyle='#142128';mx.fillRect(0,0,170,170);mx.scale(170/world.w,170/world.h);mx.fillStyle='#4b5a60';for(let r of roads){mx.fillRect(r-22,0,44,world.h);mx.fillRect(0,r-22,world.w,44)}mx.fillStyle='#ffb52b';if(!mission.done)mx.beginPath(),mx.arc(mission.x,mission.y,14,0,7),mx.fill();mx.fillStyle='#fff';mx.beginPath();mx.arc(player.x,player.y,18,0,7);mx.fill();mx.setTransform(DPR,0,0,DPR,0,0)}
let old=performance.now();function loop(now){let dt=Math.min((now-old)/1000,.033);old=now;update(dt);draw()}
requestAnimationFrame(loop);
