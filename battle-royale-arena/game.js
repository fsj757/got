(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9ab0a4);
  scene.fog = new THREE.FogExp2(0x8ea398, .012);
  const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, .1, 180);
  camera.position.set(0, 1.7, 0);
  const clock = new THREE.Clock();
  scene.add(new THREE.HemisphereLight(0xc6ded1, 0x453f32, 2.1));
  const sun = new THREE.DirectionalLight(0xffe1b2, 3.2);
  sun.position.set(-18, 32, 15); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

  const mat = (color, roughness=1, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  const groundMat = mat(0x657b55), darkMat=mat(0x343e3d), wallMat=mat(0x8b7357), roofMat=mat(0x4c5a52), trunkMat=mat(0x594737), leafMat=mat(0x3b5942), crateMat=mat(0x897145), enemyMat=mat(0x9d4b3d), enemyHeadMat=mat(0xc98c6b), gunMat=mat(0x273034,.5,.45);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180),groundMat); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
  const colliders=[];
  function box(x,y,z,w,h,d,material, solid=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);if(solid)colliders.push({x,z,rx:w/2+.5,rz:d/2+.5});return m;}
  function house(x,z,w,d,h){box(x,h/2,z,w,h,d,wallMat);box(x,h+.18,z,w+1,d+1,.35,roofMat,false);box(x,.85,z+d/2+.03,1.2,1.7,.12,darkMat,false);box(x-w/2+.02,2,z, .12,1.1,1.5,mat(0x35494a),false);}
  house(-13,-10,10,8,4); house(13,-17,8,11,3.6); house(18,8,11,7,4.1); house(-19,14,8,10,3.5); house(2,23,10,7,3.8);
  for(let i=0;i<27;i++){const x=(Math.random()-.5)*100,z=(Math.random()-.5)*100;if(Math.abs(x)<28&&Math.abs(z)<29)continue;const r=.4+Math.random()*.35;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r,.8+Math.random(),7),trunkMat);trunk.position.set(x,.6,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.3+Math.random()*.8,1),leafMat);crown.position.set(x,2.1,z);crown.castShadow=true;scene.add(crown);colliders.push({x,z,rx:1.1,rz:1.1});}
  for(let i=0;i<12;i++){const x=(Math.random()-.5)*47,z=(Math.random()-.5)*47;if(Math.abs(x)<5&&Math.abs(z)<5)continue;box(x,.65,z,1.3,1.3,1.3,crateMat);}
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.6),darkMat);m.position.set(Math.cos(a)*39,.8,Math.sin(a)*39);scene.add(m);}

  const gun=new THREE.Group(); camera.add(gun); scene.add(camera);
  const receiver=new THREE.Mesh(new THREE.BoxGeometry(.17,.17,.63),gunMat);receiver.position.set(.34,-.3,-.63);gun.add(receiver);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.48,8),darkMat);barrel.rotation.x=Math.PI/2;barrel.position.set(.34,-.27,-1.08);gun.add(barrel);
  const stock=new THREE.Mesh(new THREE.BoxGeometry(.13,.2,.24),mat(0x6a5139));stock.position.set(.34,-.32,-.26);gun.add(stock);

  const enemies=[];
  function makeEnemy(x,z){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.75,4,8),enemyMat);body.position.y=1.04;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,9),enemyHeadMat);head.position.y=1.78;head.castShadow=true;g.add(head);const visor=new THREE.Mesh(new THREE.BoxGeometry(.34,.09,.08),darkMat);visor.position.set(0,1.82,.21);g.add(visor);g.position.set(x,0,z);scene.add(g);enemies.push({group:g,alive:true,hp:100,phase:Math.random()*6,shot:Math.random()*2});}
  function spawnEnemies(){
    enemies.length=0;
    for(let i=0;i<14;i++){let x,z;do{x=(Math.random()-.5)*57;z=(Math.random()-.5)*57;}while(Math.hypot(x,z)<11);makeEnemy(x,z);}
  }
  spawnEnemies();
  const zone=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.045,96),new THREE.MeshBasicMaterial({color:0x9adb73,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));zone.rotation.x=Math.PI/2;zone.position.y=.035;scene.add(zone);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.12,5,128),new THREE.MeshBasicMaterial({color:0xc8ff82,transparent:true,opacity:.86}));ring.rotation.x=Math.PI/2;ring.position.y=.12;scene.add(ring);

  const state={running:false,ended:false,health:100,ammo:12,kills:0,yaw:0,pitch:0,reloading:false,fireHeld:false,fireCooldown:0,zoneRadius:44,elapsed:0,move:{x:0,z:0},keys:{}};
  const alive=()=>enemies.reduce((n,e)=>n+(e.alive?1:0),0)+1;
  function updateHUD(){ $('alive').textContent=alive();$('kills').textContent=state.kills;$('health').textContent=Math.ceil(state.health);$('healthbar').style.width=Math.max(0,state.health)+'%';$('healthbar').style.background=state.health<30?'#ff765d':'#c7f36b';$('ammo').innerHTML=`${state.ammo} <small>/ 12</small>`; }
  function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1500);}
  function message(text){$('message').textContent=text;}
  function endGame(won){state.running=false;state.ended=true;document.exitPointerLock?.();$('title').innerHTML=won?'胜利<br><em>冠军</em>':'淘汰<br><em>再来一局</em>';$('subtitle').textContent=won?'竞技场只剩下你。漂亮的战斗。':`你击倒了 ${state.kills} 名对手。下次见。`;$('startButton').innerHTML='重新开始 <span>↻</span>';$('overlay').classList.remove('hidden');}
  function damage(amount){if(!state.running)return;state.health=Math.max(0,state.health-amount);updateHUD();const f=document.createElement('div');f.className='damage-flash';$('game').append(f);setTimeout(()=>f.remove(),220);if(state.health<=0)endGame(false);}
  function reload(){if(!state.running||state.reloading||state.ammo===12)return;state.reloading=true;$('reload').textContent='装弹中…';setTimeout(()=>{if(state.running){state.ammo=12;updateHUD();}$('reload').textContent='';state.reloading=false;},1150);}
  const ray=new THREE.Raycaster();
  function shoot(){if(!state.running||state.reloading)return;if(state.ammo<=0){toast('弹匣已空 · 按 R 装弹');return;}state.ammo--;state.fireCooldown=.19;gun.position.z=.09;updateHUD();ray.setFromCamera(new THREE.Vector2(0,0),camera);const targets=enemies.filter(e=>e.alive).map(e=>e.group);const hit=ray.intersectObjects(targets,true)[0];if(hit){let enemy=enemies.find(e=>e.alive&&(hit.object===e.group||e.group.children.includes(hit.object)));if(enemy){enemy.hp-=52;$('hitmarker').classList.remove('show');void $('hitmarker').offsetWidth;$('hitmarker').classList.add('show');if(enemy.hp<=0){enemy.alive=false;scene.remove(enemy.group);state.kills++;updateHUD();message('目标已击倒');setTimeout(()=>{if(state.running)message('');},900);if(alive()===1)endGame(true);}}}}
  function blocked(x,z){if(Math.abs(x)>82||Math.abs(z)>82)return true;return colliders.some(c=>Math.abs(x-c.x)<c.rx&&Math.abs(z-c.z)<c.rz);}
  function start(){state.running=true;state.ended=false;state.health=100;state.ammo=12;state.kills=0;state.elapsed=0;state.zoneRadius=44;state.yaw=0;state.pitch=0;state.reloading=false;state.fireCooldown=0;camera.position.set(0,1.7,0);enemies.forEach(e=>scene.remove(e.group));spawnEnemies();updateHUD();$('overlay').classList.add('hidden');$('hud').classList.remove('hidden');$('reload').textContent='';if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.();}
  $('startButton').addEventListener('click',start);
  $('fireButton').addEventListener('pointerdown',e=>{e.preventDefault();state.fireHeld=true;shoot();});['pointerup','pointercancel','pointerleave'].forEach(ev=>$('fireButton').addEventListener(ev,()=>state.fireHeld=false));
  window.addEventListener('keydown',e=>{state.keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reload();if(e.code==='Escape'&&state.running&&!document.pointerLockElement)toast('点击画面重新锁定视角');});
  window.addEventListener('keyup',e=>state.keys[e.code]=false);
  canvas.addEventListener('click',()=>{if(state.running&&matchMedia('(pointer:fine)').matches&&!document.pointerLockElement)canvas.requestPointerLock?.();});
  window.addEventListener('mousemove',e=>{if(state.running&&document.pointerLockElement===canvas){state.yaw-=e.movementX*.0022;state.pitch-=e.movementY*.002;state.pitch=THREE.MathUtils.clamp(state.pitch,-1.25,1.25);}});
  window.addEventListener('mousedown',e=>{if(e.button===0&&state.running&&document.pointerLockElement)shoot();});
  let lookTouch=null;
  canvas.addEventListener('touchstart',e=>{if(!state.running)return;for(const t of e.changedTouches){if(t.clientX>innerWidth*.43&&!lookTouch)lookTouch={id:t.identifier,x:t.clientX,y:t.clientY};}},{passive:true});
  canvas.addEventListener('touchmove',e=>{if(!lookTouch)return;for(const t of e.changedTouches)if(t.identifier===lookTouch.id){state.yaw-=(t.clientX-lookTouch.x)*.006;state.pitch=THREE.MathUtils.clamp(state.pitch-(t.clientY-lookTouch.y)*.004,-1.25,1.25);lookTouch.x=t.clientX;lookTouch.y=t.clientY;}},{passive:true});
  canvas.addEventListener('touchend',e=>{if(lookTouch&&[...e.changedTouches].some(t=>t.identifier===lookTouch.id))lookTouch=null;},{passive:true});
  const joy=$('joystick'),stick=joy.querySelector('.stick');let joyId=null;
  joy.addEventListener('pointerdown',e=>{e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(joyId);moveStick(e);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveStick(e);});
  function moveStick(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),limit=r.width*.33,k=Math.min(1,limit/(len||1));state.move.x=dx*k/limit;state.move.z=dy*k/limit;stick.style.left=`${50+state.move.x*33}%`;stick.style.top=`${50+state.move.z*33}%`;}
  function resetJoy(){joyId=null;state.move.x=state.move.z=0;stick.style.left='50%';stick.style.top='50%';}
  joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);

  function update(dt){if(!state.running)return;state.elapsed+=dt;state.fireCooldown=Math.max(0,state.fireCooldown-dt);if(state.fireHeld&&state.fireCooldown<=0)shoot();
    const f=(state.keys.KeyW||state.keys.ArrowUp?1:0)-(state.keys.KeyS||state.keys.ArrowDown?1:0)-state.move.z;const side=(state.keys.KeyD||state.keys.ArrowRight?1:0)-(state.keys.KeyA||state.keys.ArrowLeft?1:0)+state.move.x;const mag=Math.hypot(f,side)||1,speed=7.2*dt;
    const dx=(Math.sin(state.yaw)*f+Math.cos(state.yaw)*side)/mag*speed,dz=(-Math.cos(state.yaw)*f+Math.sin(state.yaw)*side)/mag*speed;
    const nx=camera.position.x+dx,nz=camera.position.z+dz;if(!blocked(nx,camera.position.z))camera.position.x=nx;if(!blocked(camera.position.x,nz))camera.position.z=nz;
    camera.rotation.order='YXZ';camera.rotation.y=state.yaw;camera.rotation.x=state.pitch;gun.position.z=THREE.MathUtils.lerp(gun.position.z,0,Math.min(1,dt*13));
    const shrink=Math.max(0,state.elapsed-12);state.zoneRadius=Math.max(9,44-shrink*.115);zone.scale.set(state.zoneRadius,state.zoneRadius,1);ring.scale.set(state.zoneRadius,state.zoneRadius,1);const distance=Math.hypot(camera.position.x,camera.position.z);$('zone').textContent=distance>state.zoneRadius?`圈外 ${Math.ceil(distance-state.zoneRadius)}m`:`${Math.ceil(Math.max(0,Math.min(60,(state.zoneRadius-9)/.115-state.elapsed)))}s`;
    if(distance>state.zoneRadius)damage(dt*4.4);
    for(const e of enemies){if(!e.alive)continue;e.phase+=dt;e.shot-=dt;const p=e.group.position,ex=camera.position.x-p.x,ez=camera.position.z-p.z,dist=Math.hypot(ex,ez);if(dist>7&&dist<35){const step=dt*1.5;p.x+=ex/(dist||1)*step;p.z+=ez/(dist||1)*step;}e.group.rotation.y=Math.atan2(ex,ez);e.group.position.y=Math.sin(e.phase*2)*.025;if(dist<27&&e.shot<=0){e.shot=1.1+Math.random()*1.6;damage(5+Math.random()*4);}}
    updateHUD();
  }
  function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera);}
  window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));});
  updateHUD();frame();
})();
