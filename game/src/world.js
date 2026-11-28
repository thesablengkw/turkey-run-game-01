// world.js — the named farm world: track, barn, fences, corn rows, pumpkins,
// chickens, signs, the Freedom Gate, sky dome and the low dusk sun.
import * as THREE from 'three';
import { LANE_X, GATE_DISTANCE } from './config.js';
import { makeRng } from './random.js';
import { buildFreedomGate } from './hazards.js';
import { makeGlowSprite } from './farmer.js';
import { groundTexture, trackTexture, barnTexture, woodTexture } from './textures.js';
function mat(color, rough = 0.9, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function signMesh(text, w, bg, fg, emissive = 0.3) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 128);
  x.strokeStyle = fg; x.lineWidth = 7; x.strokeRect(8, 8, 496, 112);
  x.fillStyle = fg; x.font = 'bold 46px system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4),
    new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive }));
  return m;
}
export function buildWorld(scene, seed) {
  const rng = makeRng(seed * 31 + 7);
  const world = new THREE.Group(); scene.add(world);
  // sky dome (gradient via vertex-ish canvas texture on a big sphere)
  const skyC = document.createElement('canvas'); skyC.width = 4; skyC.height = 256;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 16, 12),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }));
  sky.name = 'skyDome'; world.add(sky); world.userData.sky = sky;
  setSky(world, 0xf6e3b0, 0x8ec9ee);
  // ground: dirt track + grass shoulders
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, GATE_DISTANCE + 500),
    new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, (GATE_DISTANCE + 300) / 2);
  ground.receiveShadow = true; world.add(ground);
  const track = new THREE.Mesh(new THREE.PlaneGeometry(8.6, GATE_DISTANCE + 500),
    new THREE.MeshStandardMaterial({ map: trackTexture(), roughness: 1 }));
  track.rotation.x = -Math.PI / 2; track.position.set(0, 0, (GATE_DISTANCE + 300) / 2);
  track.receiveShadow = true; world.add(track);
  for (const lx of LANE_X) { // lane guide strips
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.14, GATE_DISTANCE + 400),
      new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.35 }));
    strip.rotation.x = -Math.PI / 2; strip.position.set(lx, 0.012, (GATE_DISTANCE + 300) / 2); world.add(strip);
  }
  // red barn (multi-part: core, roof, doors, silo, named sign)
  const barn = new THREE.Group(); barn.position.set(-13, 0, 26);
  const barnBody = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 7),
    new THREE.MeshStandardMaterial({ map: barnTexture(), roughness: 0.9 })); barnBody.position.y = 3; barn.add(barnBody);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.8, 4),
    new THREE.MeshStandardMaterial({ map: woodTexture('#6e3b22', '#40220e', '#96603a'), roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4; roof.position.y = 7.4; roof.scale.z = 0.78; barn.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 0.15),
    new THREE.MeshStandardMaterial({ map: woodTexture('#7c271c', '#471209', '#a8543c'), roughness: 0.9 }));
  door.position.set(0, 1.9, 3.55); barn.add(door);
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 9, 12), mat(0xb9bec6, 0.5, 0.6));
  silo.position.set(6, 4.5, -1); barn.add(silo);
  const siloTop = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x8f959e, 0.5, 0.6));
  siloTop.position.set(6, 9, -1); barn.add(siloTop);
  const barnSign = signMesh('PARDON FARMS', 6.4, '#5f2415', '#ffe9b0'); barnSign.position.set(0, 5.2, 3.6); barn.add(barnSign);
  world.add(barn);
  // kitchen house far along the route
  const kitchen = new THREE.Group(); kitchen.position.set(12, 0, 1750);
  const kBody = new THREE.Mesh(new THREE.BoxGeometry(8, 5.4, 7), mat(0x8a6a4a, 0.9)); kBody.position.y = 2.7; kitchen.add(kBody);
  const kRoof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.4, 4), mat(0x3f3a44, 0.9));
  kRoof.rotation.y = Math.PI / 4; kRoof.position.y = 6.5; kitchen.add(kRoof);
  const kSign = signMesh("JED'S KITCHEN", 6, '#241016', '#ffb84d', 0.6); kSign.position.set(0, 4.4, 3.6); kitchen.add(kSign);
  for (let i = 0; i < 3; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xff9d2e, emissiveIntensity: 1.8 }));
    win.position.set(-2.4 + i * 2.4, 2.4, 3.56); kitchen.add(win);
  }
  world.add(kitchen);
  // instanced fence posts along both shoulders
  const postGeo = new THREE.BoxGeometry(0.18, 1.1, 0.18);
  const posts = new THREE.InstancedMesh(postGeo,
    new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.9 }), 260);
  const dummy = new THREE.Object3D(); let pi = 0;
  for (let i = 0; i < 130 && pi < 260; i++) {
    for (const s of [-1, 1]) {
      dummy.position.set(s * 5.4, 0.55, i * 19 + rng() * 4);
      dummy.rotation.y = rng() * 0.2; dummy.updateMatrix();
      posts.setMatrixAt(pi++, dummy.matrix);
    }
  }
  world.add(posts);
  // instanced corn stalks in the harvest fields + pumpkin piles + hay stacks
  const stalkGeo = new THREE.ConeGeometry(0.32, 2.4, 6);
  const stalks = new THREE.InstancedMesh(stalkGeo, mat(0x7d9a3a, 0.95), 420);
  const col = new THREE.Color();
  for (let i = 0; i < 420; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    dummy.position.set(side * (7 + rng() * 9), 1.1, 820 + rng() * 760);
    dummy.rotation.set((rng() - 0.5) * 0.16, 0, (rng() - 0.5) * 0.16);
    const sc = 0.8 + rng() * 0.7; dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
    stalks.setMatrixAt(i, dummy.matrix);
    stalks.setColorAt(i, col.setHSL(0.22 + rng() * 0.06, 0.55, 0.32 + rng() * 0.14));
  }
  world.add(stalks);
  const pumpGeo = new THREE.SphereGeometry(0.34, 10, 8);
  const pumps = new THREE.InstancedMesh(pumpGeo, mat(0xe07b2a, 0.75), 90);
  for (let i = 0; i < 90; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    dummy.position.set(side * (5.2 + rng() * 3), 0.22, rng() * 2300);
    dummy.scale.set(1, 0.72, 1); dummy.rotation.set(0, rng() * 3, 0); dummy.updateMatrix();
    pumps.setMatrixAt(i, dummy.matrix);
  }
  world.add(pumps);
  // chickens: instanced little two-sphere birds near the barn
  const chickGeo = new THREE.SphereGeometry(0.22, 8, 6);
  const chicks = new THREE.InstancedMesh(chickGeo, mat(0xf3ead8, 0.9), 26);
  for (let i = 0; i < 26; i++) {
    dummy.position.set(-9 + rng() * 16, 0.24, 6 + rng() * 60);
    dummy.scale.set(1, 0.85, 1.25); dummy.rotation.set(0, rng() * 6, 0); dummy.updateMatrix();
    chicks.setMatrixAt(i, dummy.matrix);
  }
  world.add(chicks);
  // route signs
  const signs = [
    ['PARDON FARMS', -5.6, 30], ['HARVEST FIELDS', 5.6, 830],
    ["JED'S KITCHEN — NO ESCAPE", -5.6, 1650], ['FREEDOM GATE 500m', 5.6, 1900],
    ['FREEDOM GATE', -5.6, 2280],
  ];
  for (const [text, sx, sz] of signs) {
    const s = signMesh(text, 4.6, '#4a2c14', '#ffe9b0', 0.45);
    s.position.set(sx, 2.6, sz); s.rotation.y = Math.PI + (sx < 0 ? -0.3 : 0.3); world.add(s);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 6), mat(0x6b4a26, 0.9));
    pole.position.set(sx, 1.2, sz); world.add(pole);
  }
  // the Freedom Gate itself
  const gate = buildFreedomGate(); gate.position.set(0, 0, GATE_DISTANCE); world.add(gate);
  world.userData.gate = gate;
  // low sun disc + glow (dusk hero light cue), repositioned per rig by scenes
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(16, 24),
    new THREE.MeshBasicMaterial({ color: 0xffb84d, fog: false, transparent: true, opacity: 0 }));
  sunDisc.name = 'sunDisc'; world.add(sunDisc); world.userData.sunDisc = sunDisc;
  const sunGlow = makeGlowSprite(0xff9a3d, 0); sunGlow.scale.setScalar(90); sunGlow.name = 'sunGlow';
  world.add(sunGlow); world.userData.sunGlow = sunGlow;
  // string bulbs across the kitchen yard
  const bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
  const bulbs = new THREE.InstancedMesh(bulbGeo,
    new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 2.2 }), 40);
  for (let i = 0; i < 40; i++) {
    dummy.position.set(-5 + (i % 10), 3.4 - Math.sin((i % 10) / 9 * Math.PI) * 0.5, 1620 + Math.floor(i / 10) * 26);
    dummy.scale.set(1, 1, 1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  }
  world.add(bulbs);
  return world;
}
export function setSky(world, horizonHex, topHex) {
  const sky = world.userData.sky; if (!sky) return;
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d');
  const grad = x.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
  grad.addColorStop(0.75, '#' + horizonHex.toString(16).padStart(6, '0'));
  grad.addColorStop(1, '#' + horizonHex.toString(16).padStart(6, '0'));
  x.fillStyle = grad; x.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  if (sky.material.map) sky.material.map.dispose();
  sky.material.map = tex; sky.material.needsUpdate = true;
}
