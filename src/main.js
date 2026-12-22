const app=document.getElementById('app');
app.innerHTML=`<canvas id=c></canvas><div id=ui></div>`;
const c=document.getElementById('c'),ctx=c.getContext('2d');
const ui=document.getElementById('ui');
let W=innerWidth,H=innerHeight,DPR=Math.min(devicePixelRatio,2);
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio,2);c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}resize();addEventListener('resize',resize);
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const world={w:2600,h:2600};
let keys={},mouse={x:W/2,y:H/2,down:false};
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});addEventListener('mousedown',()=>mouse.down=true);addEventListener('mouseup',()=>mouse.down=false);
const player={x:1300,y:1300,a:0,vx:0,vy:0,hp:100,heat:0,inCar:false,money:250,ammo:24,car:null};
const roads=[];for(let p=100;p<world.w;p+=260)roads.push(p);
const blocks=[];for(let y=20;y<world.h;y+=260)for(let x=20;x<world.w;x+=260)if(Math.random()<.78)blocks.push({x:x+18,y:y+18,w:220,h:220,c:Math.random()<.5?'#20304a':'#26364f'});
const colors=['#ef476f','#ffd166','#06d6a0','#4cc9f0','#f72585'];
const cars=[];for(let i=0;i<34;i++){const side=Math.random()<.5,r=roads[(Math.random()*roads.length)|0];cars.push({x:side?rand(80,2520):r,y:side?r:rand(80,2520),a:side?(Math.random()<.5?0:Math.PI):(Math.random()<.5?Math.PI/2:-Math.PI/2),v:rand(25,70),c:colors[i%colors.length],stolen:false})}
const npcs=[];for(let i=0;i<70;i++)npcs.push({x:rand(50,2550),y:rand(50,2550),a:rand(0,7),v:rand(10,25),c:['#f4a261','#2a9d8f','#e76f51','#d5aaff'][i%4]});
const bullets=[];const cops=[];
const mission={stage:0,points:[{x:2070,y:2070},{x:370,y:1900},{x:2260,y:360}],done:false};
let started=false,paused=false,clock=0,nearCar=null,lastShot=0;

ui.innerHTML=`<div id=brand>VICE<br><small>STATE</small></div><div id=vignette></div><div id=missionPanel><b id=missionTitle>MISSION 1</b><span id=missionText>Meet the courier</span></div><div id=stats><div class=bar><i id=hpb></i></div><div id=money>$250</div><div id=ammo>24</div><div id=heat>WANTED 0</div></div><div id=minimap><canvas id=map width=170 height=170></canvas></div><div id=start><div class=logo>VICE <em>STATE</em></div><p>THE SUNSET HAS A PRICE</p><button id=play>ENTER THE CITY</button><div class=hint>WASD / ARROWS · MOUSE TO AIM · CLICK TO SHOOT · E TO ENTER/EXIT</div></div><div id=controls><button data-k=left>◀</button><button data-k=up>▲</button><button data-k=right>▶</button><button data-k=down>▼</button><button id=shoot>●</button><button id=action>▲</button></div>`;
const start=document.getElementById('start'),map=document.getElementById('map'),mx=map.getContext('2d');
document.getElementById('play').onclick=()=>{started=true;start.style.display='none'};
const touchMap={left:'a',right:'d',up:'w',down:'s'};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.addEventListener('touchstart',e=>{e.preventDefault();keys[touchMap[k]]=true},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();keys[touchMap[k]]=false},{passive:false});b.addEventListener('touchcancel',()=>keys[touchMap[k]]=false)}
document.getElementById('shoot').addEventListener('touchstart',e=>{e.preventDefault();mouse.down=true},{passive:false});document.getElementById('shoot').addEventListener('touchend',()=>mouse.down=false);
document.getElementById('action').addEventListener('touchstart',e=>{e.preventDefault();keys.e=true},{passive:false});document.getElementById('action').addEventListener('touchend',()=>keys.e=false);

function screen(a,b){return{x:a-player.x+W/2,y:b-player.y+H/2}}
function update(dt){if(!started||paused)return;clock+=dt;
  if(player.inCar){const car=player.car,acc=keys.w||keys.arrowup?1:(keys.s||keys.arrowdown?-1:0),turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);car.v+=acc*180*dt;car.v*=Math.pow(.987,dt*60);car.v=clamp(car.v,-100,280);if(Math.abs(car.v)>3)car.a+=turn*2*dt*Math.sign(car.v);car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;car.x=clamp(car.x,20,2580);car.y=clamp(car.y,20,2580);player.x=car.x;player.y=car.y;player.a=car.a;if(keys.e){player.inCar=false;keys.e=false;player.x=car.x+45*Math.cos(car.a+Math.PI/2);player.y=car.y+45*Math.sin(car.a+Math.PI/2)}}
  else{const dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.hypot(dx,dy)||1;player.vx=dx/l*190;player.vy=dy/l*190;if(dx||dy){player.x+=player.vx*dt;player.y+=player.vy*dt}player.x=clamp(player.x,20,2580);player.y=clamp(player.y,20,2580);if(W>800){const sx=mouse.x-W/2,sy=mouse.y-H/2;player.a=Math.atan2(sy,sx)}else if(dx||dy)player.a=Math.atan2(dy,dx);nearCar=cars.find(c=>Math.hypot(c.x-player.x,c.y-player.y)<38);if(keys.e&&nearCar){player.inCar=true;keys.e=false;player.car=nearCar;nearCar.stolen=true;player.heat=Math.max(player.heat,25)}}
  if(mouse.down&&started&&player.ammo>0&&clock-lastShot>.12){bullets.push({x:player.x+Math.cos(player.a)*20,y:player.y+Math.sin(player.a)*20,vx:Math.cos(player.a)*700,vy:Math.sin(player.a)*700,t:1.1});player.ammo--;lastShot=clock;if(player.ammo===0)setTimeout(()=>player.ammo=24,3000)}
  for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt}for(let i=bullets.length-1;i>=0;i--)if(bullets[i].t<=0||bullets[i].x<0||bullets[i].y<0||bullets[i].x>2600||bullets[i].y>2600)bullets.splice(i,1);
  for(const car of cars){if(player.inCar&&car===player.car)continue;car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;if(car.x<20||car.x>2580||car.y<20||car.y>2580)car.a+=Math.PI;if(!player.inCar&&Math.hypot(car.x-player.x,car.y-player.y)<25){player.hp-=25*dt;player.heat+=dt*8}}
  for(const npc of npcs){npc.a+=rand(-.5,.5)*dt;npc.x+=Math.cos(npc.a)*npc.v*dt;npc.y+=Math.sin(npc.a)*npc.v*dt;npc.x=clamp(npc.x,30,2570);npc.y=clamp(npc.y,30,2570)}
  if(player.heat>15&&cops.length<Math.min(6,1+Math.floor(player.heat/35))){const a=rand(0,7);cops.push({x:clamp(player.x+Math.cos(a)*500,50,2550),y:clamp(player.y+Math.sin(a)*500,50,2550),a:0})}if(player.heat<15&&cops.length)cops.length=0;
  for(const cop of cops){cop.a=Math.atan2(player.y-cop.y,player.x-cop.x);cop.x+=Math.cos(cop.a)*95*dt;cop.y+=Math.sin(cop.a)*95*dt;if(Math.hypot(cop.x-player.x,cop.y-player.y)<28)player.hp-=12*dt}player.heat=Math.max(0,player.heat-dt*(cops.length?0:3));
  if(player.hp<=0){player.hp=100;player.x=1300;player.y=1300;player.inCar=false;player.heat=0;player.money=Math.max(0,player.money-100)}
  const target=mission.points[mission.stage];if(Math.hypot(player.x-target.x,player.y-target.y)<52){mission.stage++;player.money+=300;if(mission.stage>=mission.points.length){mission.done=true;player.money+=1000}}
  document.getElementById('hpb').style.width=player.hp+'%';document.getElementById('money').textContent='$'+player.money;document.getElementById('ammo').textContent=player.ammo;document.getElementById('heat').textContent='WANTED '+Math.ceil(player.heat/20);
}

function draw(){ctx.fillStyle='#101a20';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-player.x,H/2-player.y);ctx.fillStyle='#17252b';ctx.fillRect(0,0,2600,2600);
  ctx.strokeStyle='#2b373e';ctx.lineWidth=70;ctx.lineCap='butt';for(const r of roads){ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r,2600);ctx.stroke();ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(2600,r);ctx.stroke()}ctx.strokeStyle='#8a7b55';ctx.lineWidth=2;ctx.setLineDash([18,22]);for(const r of roads){ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r,2600);ctx.stroke();ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(2600,r);ctx.stroke()}ctx.setLineDash([]);
  for(const b of blocks){const p=screen(b.x,b.y);if(p.x>-250&&p.y>-250&&p.x<W+250&&p.y<H+250){ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='rgba(255,181,71,.14)';for(let yy=b.y+18;yy<b.y+b.h;yy+=38)for(let xx=b.x+18;xx<b.x+b.w;xx+=38)ctx.fillRect(xx,yy,18,8)}}
  if(!mission.done){const t=mission.points[mission.stage];ctx.strokeStyle='#ffb52b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(t.x,t.y,26+Math.sin(clock*4)*5,0,7);ctx.stroke();ctx.fillStyle='#ffb52b';ctx.beginPath();ctx.arc(t.x,t.y,8,0,7);ctx.fill()}
  for(const npc of npcs){ctx.fillStyle=npc.c;ctx.beginPath();ctx.arc(npc.x,npc.y,7,0,7);ctx.fill()}for(const car of cars){ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.a);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-19,-12,42,25);ctx.fillStyle=car.c;ctx.fillRect(-17,-10,34,20);ctx.fillStyle='#9bd3dd';ctx.fillRect(-5,-8,10,16);ctx.restore()}for(const cop of cops){ctx.fillStyle='#2d81ff';ctx.beginPath();ctx.arc(cop.x,cop.y,10,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(cop.x-8,cop.y-2,16,4)}for(const b of bullets){ctx.fillStyle='#fff5b0';ctx.fillRect(b.x-2,b.y-2,4,4)}
  if(!player.inCar){ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.fillStyle='#ffb52b';ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.fillStyle='#1d1d25';ctx.fillRect(7,-3,18,6);ctx.restore()}ctx.restore();drawHud();drawMap();requestAnimationFrame(loop)}
function drawHud(){const title=document.getElementById('missionTitle'),text=document.getElementById('missionText');if(mission.done){title.textContent='MISSION COMPLETE';text.textContent='All deliveries finished · $1,300 earned'}else{title.textContent='MISSION '+(mission.stage+1);text.textContent=['Meet the courier','Escape the docks','Deliver to rooftop'][mission.stage]||'Go to marker';const d=Math.round(Math.hypot(player.x-mission.points[mission.stage].x,player.y-mission.points[mission.stage].y)/10);text.textContent+=' · '+d+'m'}if(nearCar&&!player.inCar)text.textContent='Press E / ▲ to steal car'}
function drawMap(){mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#142128';mx.fillRect(0,0,170,170);mx.scale(170/2600,170/2600);mx.fillStyle='#4b5a60';for(const r of roads){mx.fillRect(r-22,0,44,2600);mx.fillRect(0,r-22,2600,44)}if(!mission.done){mx.fillStyle='#ffb52b';const t=mission.points[mission.stage];mx.beginPath();mx.arc(t.x,t.y,14,0,7);mx.fill()}mx.fillStyle='#fff';mx.beginPath();mx.arc(player.x,player.y,18,0,7);mx.fill()}
let old=performance.now();function loop(now){const dt=Math.min((now-old)/1000,.033);old=now;update(dt);draw()}requestAnimationFrame(loop);
