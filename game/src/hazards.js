// hazards.js — oven / carving-knife gate / hay bale / fence / corn / freedom gate meshes.
import * as THREE from 'three';
import { makeGlowSprite } from './farmer.js';
import { hayTextureRich, steelTexture, woodTexture } from './textures.js';
function mat(color, rough = 0.85, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function signTexture(text, bg, fg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 128);
  x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112);
  x.fillStyle = fg; x.font = 'bold 52px system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildOven() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ map: steelTexture(), roughness: 0.4, metalness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 1.1), steel); body.position.y = 1.0; g.add(body);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.3, 0.1), mat(0x2c2f36, 0.3, 0.7));
  door.position.set(0, 0.95, 0.58); g.add(door);
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.0),
    new THREE.MeshStandardMaterial({ color: 0xff7a1e, emissive: 0xff6a00, emissiveIntensity: 3.2 }));
  mouth.position.set(0, 0.95, 0.64); g.add(mouth);
  for (let i = 0; i < 4; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10), mat(0x191b1f, 0.4, 0.5));
    knob.rotation.x = Math.PI / 2; knob.position.set(-0.6 + i * 0.4, 1.82, 0.6); g.add(knob);
  }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 10), steel);
  pipe.position.set(0.6, 2.4, 0); g.add(pipe);
  const glow = makeGlowSprite(0xff8c2e, 0.5); glow.scale.setScalar(2.4); glow.position.set(0, 1.0, 0.9); g.add(glow);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20),
    new THREE.MeshBasicMaterial({ color: 0xff7a1e, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.03, 1.1); g.add(pool);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55),
    new THREE.MeshStandardMaterial({ map: signTexture("JED'S OVEN", '#3a1408', '#ffb84d'), emissive: 0xffffff, emissiveMap: signTexture("JED'S OVEN", '#3a1408', '#ffb84d'), emissiveIntensity: 0.35 }));
  sign.position.set(0, 2.25, 0.57); g.add(sign);
  return g;
}
export function buildKnifeGate() {
  const g = new THREE.Group();
  const post = mat(0x6b4a26, 0.8);
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), post);
    p.position.set(s * 1.15, 1.3, 0); g.add(p);
  }
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.12, metalness: 1.0, emissive: 0x9fb4c8, emissiveIntensity: 0.6 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.5, 0.05), bladeMat);
  blade.position.y = 1.55; g.add(blade);
  const edge = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.5, 4), bladeMat);
  edge.rotation.z = Math.PI / 2; edge.scale.set(1, 1, 0.12); edge.position.y = 1.22; g.add(edge);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.62, 0.14), mat(0x4a2c14, 0.7));
  handle.position.set(-1.42, 1.55, 0); g.add(handle);
  const glint = makeGlowSprite(0xffffff, 0.9); glint.scale.setScalar(1.2); glint.position.set(0.5, 1.55, 0.15); g.add(glint);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48),
    new THREE.MeshBasicMaterial({ map: signTexture('DUCK!', '#7a1408', '#ffe9b0') }));
  sign.position.set(0, 2.35, 0.12); g.add(sign);
  return g;
}
function hayTexture() { return hayTextureRich(); }
export function buildHayBale(big) {
  const g = new THREE.Group();
  const r = big ? 0.95 : 0.72;
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 1.15, 18),
    new THREE.MeshStandardMaterial({ map: hayTexture(), roughness: 0.95 }));
  bale.rotation.z = Math.PI / 2; bale.position.y = r; g.add(bale);
  const band = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.03, 6, 24), mat(0x8a5f14, 0.8));
  band.rotation.y = Math.PI / 2; band.position.y = r; g.add(band);
  return g;
}
export function buildFence() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.85 });
  for (const px of [-0.85, 0, 0.85]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), wood);
    p.position.set(px, 0.52, 0); g.add(p);
  }
  for (const ry of [0.42, 0.82]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.15, 0.08), wood);
    rail.position.y = ry; g.add(rail);
  }
  return g;
}
export function buildCorn(golden) {
  const g = new THREE.Group();
  const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 4, 8),
    new THREE.MeshStandardMaterial({ color: golden ? 0xffd94d : 0xf2c230, emissive: golden ? 0xffaa00 : 0x664d00, emissiveIntensity: golden ? 1.4 : 0.35, roughness: 0.6 }));
  cob.position.y = 0.75; g.add(cob);
  const glow = makeGlowSprite(golden ? 0xffd94d : 0xffe98a, golden ? 0.8 : 0.4);
  glow.scale.setScalar(golden ? 0.9 : 0.55); glow.position.y = 0.75; g.add(glow);
  return g;
}
export function buildFreedomGate() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture('#5f4126', '#33200c', '#8a6538'), roughness: 0.8 });
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 0.4), wood);
    post.position.set(s * 3.6, 2.3, 0); g.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 2.6 }));
    lamp.position.set(s * 3.6, 4.35, 0.25); g.add(lamp);
    const glow = makeGlowSprite(0xffc46b, 0.8); glow.scale.setScalar(2.3); glow.position.copy(lamp.position); g.add(glow);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 0.4), wood);
  beam.position.y = 4.5; g.add(beam);
  // string bulbs under the beam — bright practicals that pop at twilight,
  // festive multi-colour so the dark end scene gains colour buckets
  const bulbCols = [0xffd94d, 0xff5a3c, 0x7dc95e, 0xffb84d, 0x6ec3ff];
  for (let i = 0; i < 9; i++) {
    const bx = -3.2 + i * 0.8, by = 4.22 - Math.sin((i / 8) * Math.PI) * 0.16;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6),
      new THREE.MeshStandardMaterial({ color: bulbCols[i % bulbCols.length], emissive: bulbCols[i % bulbCols.length], emissiveIntensity: 3.4 }));
    bulb.position.set(bx, by, 0.3); g.add(bulb);
    const bGlow = makeGlowSprite(bulbCols[i % bulbCols.length], 0.55); bGlow.scale.setScalar(1.0); bGlow.position.copy(bulb.position); g.add(bGlow);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 4), mat(0x1c1410, 0.9));
    drop.position.set(bx, by + 0.12, 0.3); g.add(drop);
  }
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.05),
    new THREE.MeshStandardMaterial({ map: signTexture('FREEDOM GATE', '#1d4d33', '#ffe9b0'), emissive: 0xffffff, emissiveMap: signTexture('FREEDOM GATE', '#1d4d33', '#ffe9b0'), emissiveIntensity: 0.4, side: THREE.DoubleSide }));
  banner.position.set(0, 3.8, 0.22); banner.rotation.y = Math.PI; g.add(banner);
  // pumpkin piles + leaf confetti anchors at the gate feet
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.3 - i * 0.05, 10, 8), mat(0xe07b2a, 0.75));
    p.scale.y = 0.75; p.position.set(s * (3.0 + i * 0.35), 0.2, 0.5 - i * 0.3); g.add(p);
  }
  return g;
}
export function buildObstacle(kind) {
  // fronts face -z: the runner (and the camera behind the runner) approaches from -z
  if (kind === 'oven') { const o = buildOven(); o.rotation.y = Math.PI; return o; }
  if (kind === 'knife') { const k = buildKnifeGate(); k.rotation.y = Math.PI; return k; }
  if (kind === 'hay') return buildHayBale(false);
  return buildFence();
}
