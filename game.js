import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// METRO DRIVE ONLINE - upgraded driving and city build
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d20);
scene.fog = new THREE.Fog(0x11162b, 260, 850);
const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.1, 1800);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x536baf, 0x11101d, 1.15));
const sun = new THREE.DirectionalLight(0x8298d8, 0.65);
sun.position.set(-180, 260, 100);
sun.castShadow = false;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -300; sun.shadow.camera.right = 300;
sun.shadow.camera.top = 300; sun.shadow.camera.bottom = -300;
scene.add(sun);

const mat = (c, r=.82, metal=0) => new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:metal });
const grass = mat(0x182b2b), asphalt = mat(0x171b28,.48,.22), sidewalk = mat(0x34394b);
const lane = mat(0x77869b), curb = mat(0x485064), dark = mat(0x090d15);
const windowMat = new THREE.MeshStandardMaterial({color:0x193b59, emissive:0x0b4168, emissiveIntensity:1.15, roughness:.25, metalness:.18});
const buildingMats = [0x252a3d,0x30374b,0x252f40,0x3a3447,0x20283a,0x343b4d,0x292d40].map(c=>mat(c,.72,.28));
const randSeed = {v:88231};
function rnd(){randSeed.v=(randSeed.v*1664525+1013904223)>>>0;return randSeed.v/4294967296;}
function box(w,h,d,m,x,y,z,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800,1800), grass);
ground.rotation.x=-Math.PI/2; ground.position.y=-.18; ground.receiveShadow=true; scene.add(ground);

// Clean city street grid: sidewalks are split between intersections,
// so no pavement strips cross the middle of the asphalt.
const ROAD_SPACING=120, ROAD_WIDTH=30;
for(let p=-480;p<=480;p+=ROAD_SPACING){
  box(ROAD_WIDTH,.16,1100,asphalt,p,.015,0);
  box(1100,.16,ROAD_WIDTH,asphalt,0,.02,p);

  // Lane markings
  for(let t=-520;t<520;t+=26){
    box(.22,.025,11,lane,p,.11,t);
    box(11,.025,.22,lane,t,.11,p);
  }
  box(.22,.025,1100,lane,p-9,.11,0);
  box(.22,.025,1100,lane,p+9,.11,0);
  box(1100,.025,.22,lane,0,.11,p-9);
  box(1100,.025,.22,lane,0,.11,p+9);
  // Thin neon guides along the avenue edges
  const cyanGlow = new THREE.MeshStandardMaterial({color:0x00d9ff,emissive:0x007fa8,emissiveIntensity:1.5});
  const pinkGlow = new THREE.MeshStandardMaterial({color:0xff2e9a,emissive:0x9b145b,emissiveIntensity:1.25});
  box(.16,.035,1100,cyanGlow,p-14,.13,0);
  box(.16,.035,1100,pinkGlow,p+14,.13,0);
  box(1100,.035,.16,cyanGlow,0,.13,p-14);
  box(1100,.035,.16,pinkGlow,0,.13,p+14);

  // Sidewalk segments only inside city blocks; gaps leave intersections open.
  for(let b=-480;b<480;b+=ROAD_SPACING){
    const mid=b+ROAD_SPACING/2, segment=ROAD_SPACING-ROAD_WIDTH;
    for(const side of [-1,1]){
      box(3.2,.25,segment,sidewalk,p+side*16.6,.12,mid);
      box(segment,.25,3.2,sidewalk,mid,.12,p+side*16.6);
      box(.35,.20,segment,curb,p+side*14.75,.22,mid);
      box(segment,.20,.35,curb,mid,.22,p+side*14.75);
    }
  }
}
// Buildings arranged inside blocks, with windows, doors and rooftop details
for(let gx=-3;gx<3;gx++) for(let gz=-3;gz<3;gz++){
  const blockX=gx*120+60, blockZ=gz*120+60;
  if(Math.abs(blockX)<42 && Math.abs(blockZ)<42) continue;
  const count=2+Math.floor(rnd()*2);
  for(let n=0;n<count;n++){
    const w=15+rnd()*18, d=15+rnd()*18, h=18+rnd()*78;
    const x=blockX+(rnd()-.5)*68, z=blockZ+(rnd()-.5)*68;
    const bmat=buildingMats[Math.floor(rnd()*buildingMats.length)];
    box(w,h,d,bmat,x,h/2,z);
    // facade windows on two visible sides
    for(let y=7;y<h-3;y+=Math.max(15,h/5)){
      for(let xx=-w/2+2;xx<w/2-1.5;xx+=8){
        box(2.1,2.1,.13,windowMat,x+xx,y,z-d/2-.09);
      }
      for(let zz=-d/2+2;zz<d/2-1.5;zz+=8){
        box(.13,2.1,2.1,windowMat,x+w/2+.09,y,z+zz);
      }
    }
    // rooftop parapet and water tank
    box(w+.5,.8,.5,mat(0x34384d),x,h+.35,z-d/2);
    // Cyberpunk vertical neon strips and shop hologram panels
    const neonColor = rnd()>.5 ? 0x00dfff : 0xff36a8;
    const neonMat = new THREE.MeshStandardMaterial({color:neonColor,emissive:neonColor,emissiveIntensity:1.7});
    box(.22,Math.min(h*.72,34),.18,neonMat,x-w/2-.16,Math.min(h*.72,34)/2+2,z-d/2-.2);
    if(rnd()>.35){
      const signMat = new THREE.MeshStandardMaterial({color:0x6a2aff,emissive:0x3210aa,emissiveIntensity:1.6});
      box(Math.min(w*.72,12),2.3,.24,signMat,x,4.8,z-d/2-.32);
    }
    if(rnd()>.45) {
      const tank=mat(0x68777b);
      const cyl=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,3,10),tank);
      cyl.position.set(x+(rnd()-.5)*w,h+1.8,z+(rnd()-.5)*d); scene.add(cyl);
    }
    // shopfronts at street level
    if(h<55) box(w*.65,3,.2,mat(0x344c5a),x,2.2,z-d/2-.15);
  }
}

// Small parks and planted medians
const trunk=mat(0x65462c), foliage=[0x2d673c,0x3e7946,0x507f45].map(c=>mat(c));
for(let i=0;i<110;i++){
  const x=(rnd()-.5)*950,z=(rnd()-.5)*950;
  if(Math.abs(x%120)<20 || Math.abs(z%120)<20) continue;
  const h=2.8+rnd()*2.2;
  box(.65,h,.65,trunk,x,h/2,z);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1+rnd()*1.5,10,8),foliage[Math.floor(rnd()*foliage.length)]);
  crown.position.set(x,h+1.1,z); crown.castShadow=true; scene.add(crown);
}

// Street lights
const poleMat=mat(0x343b40,.55,.3), lampMat=new THREE.MeshStandardMaterial({color:0xffe6a3,emissive:0x665022});
for(let p=-360;p<=360;p+=120) for(let t=-360;t<=360;t+=120) for(const s of [(Math.floor((p+t)/120)%2===0?1:-1)]){
  const x=p+s*20,z=t;
  box(.28,7,.28,poleMat,x,3.5,z);
  box(2.6,.22,.28,poleMat,x+s*1.1,6.8,z);
  box(.9,.18,.55,lampMat,x+s*2.1,6.65,z);
}

// Detailed original four-door street car
function makeCar(color=0x176bb2){
  const g=new THREE.Group();
  const paint=new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.27});
  const trim=mat(0x15191d,.45,.25), chrome=mat(0xb8c3c9,.25,.8);
  const glass=new THREE.MeshPhysicalMaterial({color:0x8db8c8,metalness:.25,roughness:.12,transparent:true,opacity:.78});
  const lightFront=new THREE.MeshStandardMaterial({color:0xfff0ce,emissive:0x55401d});
  const lightRear=new THREE.MeshStandardMaterial({color:0xc92520,emissive:0x4a0805});
  // lower chassis, body, hood and boot
  box(2.35,.48,4.7,trim,0,.72,0,g);
  box(2.5,.67,4.55,paint,0,1.02,0,g);
  box(2.38,.22,1.25,paint,0,1.34,-1.62,g);
  box(2.38,.22,1.05,paint,0,1.34,1.72,g);
  // cabin and roof
  box(1.92,.82,2.25,paint,0,1.78,-.18,g);
  box(1.82,.12,1.95,paint,0,2.23,-.18,g);
  // windshield and rear glass
  const wind=box(1.78,.65,.08,glass,0,1.83,-1.31,g); wind.rotation.x=-.22;
  const rear=box(1.78,.62,.08,glass,0,1.83,.96,g); rear.rotation.x=.22;
  // side windows
  for(const s of [-1,1]){
    box(.08,.58,1.9,glass,s*1.01,1.83,-.18,g);
    box(.08,.08,2.1,chrome,s*1.23,1.12,-.15,g);
    box(.08,.07,.45,chrome,s*1.27,1.06,-.55,g);
    box(.08,.07,.45,chrome,s*1.27,1.06,.55,g);
    // mirrors
    box(.25,.13,.22,paint,s*1.28,1.58,-1.05,g);
  }
  // grille and bumpers
  box(1.05,.25,.08,dark,0,.92,-2.31,g);
  box(2.35,.16,.13,chrome,0,.68,-2.34,g);
  box(2.35,.16,.13,chrome,0,.68,2.34,g);
  for(const s of [-1,1]){
    box(.62,.24,.1,lightFront,s*.82,1.04,-2.31,g);
    box(.62,.22,.1,lightRear,s*.82,1.04,2.31,g);
    box(.16,.18,.12,mat(0xffa52c),s*1.13,.91,-2.32,g);
  }
  const wheels=[];
  for(const x of [-1.25,1.25]) for(const z of [-1.48,1.48]){
    const pivot=new THREE.Group();pivot.position.set(x,.52,z);g.add(pivot);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.32,20),dark);tire.rotation.z=Math.PI/2;pivot.add(tire);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.335,16),chrome);rim.rotation.z=Math.PI/2;pivot.add(rim);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.10,.10,.35,12),trim);hub.rotation.z=Math.PI/2;pivot.add(hub);
    wheels.push({pivot,tire,front:z<0});
  }
  g.userData.wheels=wheels;
  return g;
}

const car=makeCar(); scene.add(car);

// Moving city traffic: lightweight AI cars that follow straight avenue lanes.
const traffic=[];
const trafficColors=[0xd82f70,0x14a9c7,0xe3a52c,0x8c65df,0xb9c7d4,0x2d9c71];
for(let i=0;i<14;i++){
  const mesh=makeCar(trafficColors[i%trafficColors.length]);
  mesh.scale.setScalar(.78);
  const axis=i%2===0?"z":"x";
  const road=-360+(i%7)*120;
  const laneOffset=(i%2===0? -5.2:5.2);
  const direction=i%4<2?1:-1;
  const offset=-480+(Math.floor(i/2)%6)*160;
  if(axis==="z"){mesh.position.set(road+laneOffset,0,offset);mesh.rotation.y=(direction>0?0:Math.PI)+Math.PI;}
  else {mesh.position.set(offset,0,road+laneOffset);mesh.rotation.y=(direction>0?Math.PI/2:-Math.PI/2)+Math.PI;}
  scene.add(mesh);
  traffic.push({mesh,axis,road,laneOffset,direction,offset,speed:13+(i%5)*2});
}
let yaw=0, speed=0, velocityX=0, velocityZ=0, camMode=0;
let cameraOrbitYaw=0, cameraPitch=0.16;
const canvas=renderer.domElement;

// Tıklandığında fareyi ekranın ortasına kilitle (GTA tarzı kamera).
canvas.addEventListener("click",()=>{
  if(document.pointerLockElement!==canvas) canvas.requestPointerLock?.();
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("mousemove",e=>{
  if(document.pointerLockElement!==canvas)return;
  cameraOrbitYaw -= e.movementX*0.0045;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + e.movementY*0.0035,-0.18,0.95);
});
document.addEventListener("pointerlockerror",()=>{
  console.warn("Fare kilidi açılamadı. Oyun alanına tekrar tıkla.");
});
const keys={};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==="c")camMode=(camMode+1)%2;});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll("[data-key]").forEach(b=>{
  const k=b.dataset.key;
  b.addEventListener("pointerdown",e=>{e.preventDefault();keys[k]=true;});
  ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));
});
const brakeBtn=document.getElementById("touchBrake");
brakeBtn.addEventListener("pointerdown",e=>{e.preventDefault();keys[" "]=true;});
["pointerup","pointerleave","pointercancel"].forEach(ev=>brakeBtn.addEventListener(ev,()=>keys[" "]=false));

// Multiplayer
const remote=new Map();let myId=null,ws=null,sendTimer=0;
function updateCount(){document.getElementById("players").textContent=(remote.size+1)+" sürücü";}
function addRemote(p){if(remote.has(p.id))return;const mesh=makeCar(p.color);mesh.position.set(p.x,0,p.z);scene.add(mesh);remote.set(p.id,{mesh,target:new THREE.Vector3(p.x,0,p.z),targetYaw:p.yaw});}
// Render üzerinde yayınladığımız WebSocket sunucusunun adresini buraya yazacağız.
const MULTIPLAYER_SERVER_URL = "wss://YOUR-RENDER-SERVICE.onrender.com";
function connect(){
 if(!MULTIPLAYER_SERVER_URL.startsWith("wss://") ||
    MULTIPLAYER_SERVER_URL.includes("YOUR-RENDER-SERVICE")){
   document.getElementById("connection").textContent="Sunucu adresi bekleniyor";
   document.getElementById("dot").style.background="#e5b84b";
   return;
 }
 try {
  ws=new WebSocket(MULTIPLAYER_SERVER_URL);
  ws.onopen=()=>{
   document.getElementById("connection").textContent="Çevrimiçi";
   document.getElementById("dot").style.background="#58df91";
  };
  ws.onclose=()=>{
   document.getElementById("connection").textContent="Bağlantı kesildi";
   document.getElementById("dot").style.background="#e85c5c";
   setTimeout(connect,4000);
  };
  ws.onerror=()=>{
   document.getElementById("connection").textContent="Sunucuya bağlanılamadı";
   document.getElementById("dot").style.background="#e85c5c";
  };
  ws.onmessage=e=>{
   let m;
   try { m=JSON.parse(e.data); } catch { return; }
   if(m.type==="welcome"){
    myId=m.id;
    m.players.forEach(p=>{if(p.id!==myId)addRemote(p);});
   }
   if(m.type==="join"&&m.player.id!==myId)addRemote(m.player);
   if(m.type==="move"&&m.player.id!==myId){
    const r=remote.get(m.player.id);
    if(r){r.target.set(m.player.x,0,m.player.z);r.targetYaw=m.player.yaw;}
   }
   if(m.type==="leave"){
    const r=remote.get(m.id);
    if(r){scene.remove(r.mesh);remote.delete(m.id);}
   }
   updateCount();
  };
 } catch(err) {
  document.getElementById("connection").textContent="Sunucu adresi hatalı";
  document.getElementById("dot").style.background="#e85c5c";
 }
}
connect();

// Minimap
const map=document.getElementById("map"),ctx=map.getContext("2d");
function drawMap(){
 ctx.fillStyle="#233847";ctx.fillRect(0,0,160,160);
 ctx.strokeStyle="#aeb7b2";ctx.lineWidth=5;
 for(let i=0;i<9;i++){let p=10+i*17.5;ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,160);ctx.stroke();ctx.beginPath();ctx.moveTo(0,p);ctx.lineTo(160,p);ctx.stroke();}
 ctx.fillStyle="#ffc447";ctx.beginPath();ctx.arc(80+car.position.x*.12,80+car.position.z*.12,4,0,Math.PI*2);ctx.fill();
 for(const r of remote.values()){ctx.fillStyle="#42baff";ctx.beginPath();ctx.arc(80+r.mesh.position.x*.12,80+r.mesh.position.z*.12,3,0,Math.PI*2);ctx.fill();}
}

let last=performance.now(),cameraPos=new THREE.Vector3();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 const forward=keys.w||keys.arrowup, reverse=keys.s||keys.arrowdown;
 const left=keys.a||keys.arrowleft, right=keys.d||keys.arrowright;
 // Acceleration, reverse gear, brake and rolling resistance
 if(forward){speed+=25*dt;}
 if(reverse){if(speed>1)speed-=42*dt;else speed-=15*dt;}
 if(keys[" "]){speed*=Math.pow(.82,dt*60);}
 else if(!forward&&!reverse){speed*=Math.pow(.992,dt*60);}
 speed=THREE.MathUtils.clamp(speed,-15,46);
 if(Math.abs(speed)<.08 && !forward&&!reverse)speed=0;
 // Steering responds more at speed; reverse steering naturally flips
 const steer=(left?1:0)-(right?1:0);
 const speedFactor=.22+Math.min(Math.abs(speed)/22,1)*.95;
 if(Math.abs(speed)>.35) yaw+=steer*1.75*speedFactor*dt*Math.sign(speed);
 // Smooth velocity with grip: slight inertia, but car follows steering direction
 const targetX=Math.sin(yaw)*speed, targetZ=Math.cos(yaw)*speed;
 const grip=1-Math.pow(.0008,dt);
 velocityX=THREE.MathUtils.lerp(velocityX,targetX,grip);
 velocityZ=THREE.MathUtils.lerp(velocityZ,targetZ,grip);
 car.position.x+=velocityX*dt;car.position.z+=velocityZ*dt;
 car.rotation.y=yaw + Math.PI;
 car.userData.wheels.forEach(w=>{w.tire.rotation.x+=speed*dt*1.9;if(w.front)w.pivot.rotation.y=steer*.38;});
 for(const t of traffic){
   t.offset += t.direction*t.speed*dt;
   if(t.offset>520)t.offset=-520;
   if(t.offset<-520)t.offset=520;
   if(t.axis==="z"){
     t.mesh.position.set(t.road+t.laneOffset,0,t.offset);
     t.mesh.rotation.y=(t.direction>0?0:Math.PI)+Math.PI;
   } else {
     t.mesh.position.set(t.offset,0,t.road+t.laneOffset);
     t.mesh.rotation.y=(t.direction>0?Math.PI/2:-Math.PI/2)+Math.PI;
   }
 }
 // Orbit camera: hold right mouse button and move the mouse.
 const distance=camMode===0?13.5:7.2;
 const orbitAngle=yaw+cameraOrbitYaw;
 const horizontal=distance*Math.cos(cameraPitch);
 const offset=new THREE.Vector3(
   Math.sin(orbitAngle)*horizontal,
   4.0+Math.sin(cameraPitch)*distance,
   -Math.cos(orbitAngle)*horizontal
 );
 const desired=car.position.clone().add(offset);
 camera.position.lerp(desired,1-Math.pow(.0005,dt));
 camera.lookAt(car.position.clone().add(new THREE.Vector3(0,1.25,0)));
 document.getElementById("kmh").textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(3,"0");
 sendTimer+=dt;if(sendTimer>.06&&ws&&ws.readyState===1){ws.send(JSON.stringify({type:"move",x:car.position.x,z:car.position.z,yaw}));sendTimer=0;}
 drawMap();renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});