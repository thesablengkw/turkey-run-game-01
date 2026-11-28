// hazards.js — the four hazard builds (hay bale, fence, carving-knife gate,
// oven) and the three pickups (corn, golden corn, hay shield), pooled and
// synced to the simulation's obstacle/pickup lists each frame.
// The oven is the game's signature practical light: emissive interior, ajar
// door, flame tongues, glow sprite and a warm light pool on the ground.

import * as THREE from 'three';
import { LANES } from './config.js';
import { glowTexture, glowSprite } from './lighting.js';

const mat = (color, rough = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const glowTexWarm = () => glowTexture('rgba(255,170,70,1)', 'rgba(255,110,20,0)');

let _hayTex = null;
function hayTexture() {
  if (_hayTex) return _hayTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#d9a83e'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(140,95,25,0.8)'; g.lineWidth = 5;
  for (let r = 12; r < 90; r += 14) { g.beginPath(); g.arc(64, 64, r, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(255,230,150,0.6)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    g.beginPath(); g.moveTo(Math.random() * 128, Math.random() * 128);
    g.lineTo(Math.random() * 128, Math.random() * 128); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _hayTex = tex;
  return tex;
}

export function makeHayBale() {
  const grp = new THREE.Group();
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.05, 18),
    new THREE.MeshStandardMaterial({ map: hayTexture(), roughness: 1 }));
  bale.rotation.z = Math.PI / 2;
  bale.position.y = 0.62;
  bale.castShadow = true;
  grp.add(bale);
  return grp;
}

export function makeFence() {
  const grp = new THREE.Group();
  const wood = mat(0x8a6136, 0.9);
  for (const x of [-0.85, 0.85]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), wood);
    post.position.set(x, 0.5, 0); post.castShadow = true;
    grp.add(post);
  }
  for (const y of [0.42, 0.78]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.13, 0.09), mat(0x9a6c3c, 0.9));
    rail.position.y = y; rail.castShadow = true;
    grp.add(rail);
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.09, 0.07), mat(0x6f4a26, 0.9));
  brace.position.y = 0.6; brace.rotation.z = 0.52; brace.castShadow = true;
  grp.add(brace);
  return grp;
}

export function makeKnifeGate(glowTex) {
  const grp = new THREE.Group();
  const postMat = mat(0x5a4028, 0.85);
  for (const x of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), postMat);
    post.position.set(x, 1.15, 0); post.castShadow = true;
    grp.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat(0xc8352b, 0.7));
    cap.position.set(x, 2.36, 0);
    grp.add(cap);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.12), postMat);
  beam.position.y = 2.24;
  grp.add(beam);
  // The blade: bright polished metal, hung at duck-under height.
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.44, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xe4edf5, metalness: 0.55, roughness: 0.2, emissive: 0x4a5866, emissiveIntensity: 1.25 }));
  blade.position.y = 1.02;
  grp.add(blade);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.05, emissive: 0x8899aa, emissiveIntensity: 0.8 }));
  edge.position.y = 0.86;
  grp.add(edge);
  const glint = glowSprite(glowTex, 1.25, 1.0);
  glint.position.set(0.5, 1.05, 0.15);
  grp.add(glint);
  return grp;
}

export function makeOven(glowTex, glowScale = 6.0, glowOpacity = 0.95, poolOpacity = 0.5) {
  const grp = new THREE.Group();
  const iron = mat(0x33323a, 0.45, { metalness: 0.75 });
  const bodyM = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.0, 1.1), iron);
  bodyM.position.y = 1.0; bodyM.castShadow = true;
  grp.add(bodyM);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.25), mat(0x232228, 0.4, { metalness: 0.8 }));
  top.position.y = 2.05;
  grp.add(top);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 10), iron);
  pipe.position.set(-0.7, 2.6, 0);
  grp.add(pipe);
  // Door frame + ajar door.
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.08), mat(0x1d1c22, 0.4, { metalness: 0.8 }));
  frame.position.set(0, 0.95, 0.56);
  grp.add(frame);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xff8c30, emissive: 0xff6a12, emissiveIntensity: 3.6 }));
  interior.position.set(0, 0.95, 0.6);
  grp.add(interior);
  // Flame tongues inside the mouth.
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc44d });
  for (let i = 0; i < 5; i++) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5 + (i % 3) * 0.14, 6), flameMat);
    flame.position.set(-0.45 + i * 0.22, 0.62, 0.62);
    grp.add(flame);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.34, 1.14, 0.07), mat(0x3d3c44, 0.4, { metalness: 0.8 }));
  door.position.set(-0.95, 0.9, 0.72); door.rotation.y = -0.65; door.rotation.z = 0.1;
  grp.add(door);
  // (No per-oven point light here: a changing light count forces shader
  // recompiles. The hazard view owns ONE shared spill light instead.)
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), mat(0xb8bcc4, 0.3, { metalness: 1 }));
  handle.rotation.z = Math.PI / 2; handle.position.set(0, 1.72, 0.62);
  grp.add(handle);
  // Glow sprite + light pool on the ground in front.
  const glow = glowSprite(glowTex, glowScale, glowOpacity);
  glow.position.set(0, 1.0, 0.9);
  grp.add(glow);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.1, 20),
    new THREE.MeshBasicMaterial({ color: 0xff8c30, transparent: true, opacity: poolOpacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.03, 1.1);
  grp.add(pool);
  grp.userData.interior = interior;
  return grp;
}

export function makeCorn(golden = false) {
  const grp = new THREE.Group();
  const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 4, 8),
    mat(golden ? 0xffc21f : 0xf2b83a, 0.55, golden ? { emissive: 0xa86a00, emissiveIntensity: 0.7 } : {}));
  cob.position.y = 0.1; cob.rotation.z = 0.5;
  grp.add(cob);
  const husk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 7), mat(0x5d8a3a, 0.9));
  husk.position.y = -0.12; husk.rotation.x = Math.PI;
  grp.add(husk);
  if (golden) {
    const spr = glowSprite(glowTexture('rgba(255,220,110,1)', 'rgba(255,180,40,0)'), 1.15, 0.9);
    grp.add(spr);
  }
  return grp;
}

export function makeShieldPickup() {
  const grp = new THREE.Group();
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 12),
    new THREE.MeshStandardMaterial({ map: hayTexture(), roughness: 1 }));
  bale.rotation.z = Math.PI / 2;
  grp.add(bale);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x7dd8ff, emissive: 0x2a7ab8, emissiveIntensity: 0.9, roughness: 0.4 }));
  grp.add(ring);
  return grp;
}

// Pooled view layer: one mesh per live sim obstacle / pickup.
export function createHazardView(scene) {
  const glowTex = glowTexWarm();
  // ONE shared oven spill light, repositioned to the nearest live oven
  // each frame (constant light count = no shader recompiles; the spill
  // lights the track / props / ground pool around the oven mouth).
  const spill = new THREE.PointLight(0xff8c30, 0, 14, 1.8);
  scene.add(spill);
  const factories = {
    hay: () => makeHayBale(),
    fence: () => makeFence(),
    knife: () => makeKnifeGate(glowTex),
    oven: () => makeOven(glowTex),
    corn: () => makeCorn(false),
    golden: () => makeCorn(true),
    shield: () => makeShieldPickup(),
  };
  const pools = {};
  const active = new Map();
  for (const k of Object.keys(factories)) pools[k] = [];
  function obtain(type) {
    const mesh = pools[type].pop() || factories[type]();
    scene.add(mesh);
    return mesh;
  }
  function release(item, mesh) {
    scene.remove(mesh);
    pools[item.type].push(mesh);
    active.delete(item);
  }
  return {
    sync(sim, t) {
      const seen = new Set();
      const place = (item, isPickup) => {
        seen.add(item);
        let mesh = active.get(item);
        if (!mesh) { mesh = obtain(item.type); active.set(item, mesh); }
        mesh.visible = true;
        mesh.position.set(LANES[item.lane], isPickup ? item.y + Math.sin(t * 3 + item.z) * 0.07 : 0, -(item.z - sim.distance));
        if (isPickup) mesh.rotation.y = t * 2.4 + item.z;
        if (item.type === 'oven' && mesh.userData.interior) {
          mesh.userData.interior.material.emissiveIntensity = 3.4 + Math.sin(t * 9 + item.z) * 0.5;
        }
      };
      for (const ob of sim.obstacles) if (!ob.hit && ob.z - sim.distance > -4 && ob.z - sim.distance < 130) place(ob, false);
      for (const p of sim.pickups) if (!p.taken && p.z - sim.distance > -4 && p.z - sim.distance < 130) place(p, true);
      for (const [item, mesh] of [...active]) if (!seen.has(item)) release(item, mesh);
      // Park the shared spill light on the nearest live oven.
      let nearest = null;
      for (const ob of sim.obstacles) {
        if (ob.type !== 'oven' || ob.hit) continue;
        const dz = ob.z - sim.distance;
        if (dz > -4 && dz < 130 && (!nearest || dz < nearest.dz)) nearest = { ob, dz };
      }
      if (nearest) {
        spill.position.set(LANES[nearest.ob.lane], 1.5, -nearest.dz + 1.0);
        spill.intensity = 22;
      } else spill.intensity = 0;
    },
    clear() { for (const [item, mesh] of [...active]) release(item, mesh); },
  };
}
