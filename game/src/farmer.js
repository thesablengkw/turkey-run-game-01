// farmer.js — Farmer Jed: multi-part mesh, BIG readable carving knife,
// chase / search / catch animation states.
import * as THREE from 'three';
function mat(color, rough = 0.85, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function plaidTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#a33327'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,220,150,.55)';
  for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 4, 64); x.fillRect(0, i, 64, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildFarmer() {
  const g = new THREE.Group();
  const denim = mat(0x33507a), skin = mat(0xd9a077, 0.7);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.95, 8), denim);
    leg.position.set(s * 0.22, 0.48, 0); g.add(leg); g.userData[s < 0 ? 'legL' : 'legR'] = leg;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.4), mat(0x3a2a18));
    boot.position.set(s * 0.22, 0.07, 0.06); g.add(boot);
  }
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.85, 0.42),
    new THREE.MeshStandardMaterial({ map: plaidTexture(), roughness: 0.9 }));
  torso.position.y = 1.38; g.add(torso);
  const headPivot = new THREE.Group(); headPivot.position.y = 1.95; g.add(headPivot);
  g.userData.headPivot = headPivot;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), skin);
  head.position.y = 0.14; headPivot.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 16), mat(0xd9b45c));
  brim.position.y = 0.3; headPivot.add(brim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd9b45c));
  dome.position.y = 0.3; headPivot.add(dome);
  for (const s of [-1, 1]) { // eyes, angry brows
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), mat(0x14100c, 0.3));
    eye.position.set(s * 0.1, 0.16, 0.24); headPivot.add(eye);
  }
  // right arm raised, holding the CARVING KNIFE — big bright blade + glint sprite
  const armR = new THREE.Group(); armR.position.set(0.5, 1.72, 0); g.add(armR); g.userData.armR = armR;
  const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.7, 8), mat(0xa33327));
  armMesh.position.y = -0.3; armR.add(armMesh);
  const knife = new THREE.Group(); knife.position.y = -0.68; armR.add(knife); g.userData.knife = knife;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.3, 8), mat(0x4a2c14, 0.7));
  knife.add(handle);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.12, metalness: 1.0, emissive: 0x8fa3b8, emissiveIntensity: 0.55 });
  // blade points UP from the fist — silhouettes against the sky when the arm is raised
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.3, 0.32), bladeMat);
  blade.position.y = 0.78; knife.add(blade);
  const edge = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), bladeMat);
  edge.scale.x = 0.16; edge.position.y = 1.6; knife.add(edge);
  const glint = makeGlowSprite(0xffffff, 0.95); glint.position.y = 0.95; glint.scale.setScalar(1.5); knife.add(glint);
  const glint2 = makeGlowSprite(0xcfe4ff, 0.8); glint2.position.y = 1.5; glint2.scale.setScalar(0.9); knife.add(glint2);
  // left arm holds a lantern (practical light at night, search prop by day)
  const armL = new THREE.Group(); armL.position.set(-0.5, 1.72, 0); g.add(armL); g.userData.armL = armL;
  const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.66, 8), mat(0xa33327));
  armMeshL.position.y = -0.28; armL.add(armMeshL);
  const lantern = new THREE.Group(); lantern.position.y = -0.72; armL.add(lantern);
  const lampGlass = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xff9d2e, emissiveIntensity: 2.2 }));
  lantern.add(lampGlass);
  const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 8), mat(0x333333, 0.5, 0.6));
  lampCap.position.y = 0.16; lantern.add(lampCap);
  const lampGlow = makeGlowSprite(0xffb84d, 0.5); lampGlow.scale.setScalar(1.1); lantern.add(lampGlow);
  g.userData.lantern = lantern;
  armR.rotation.x = -2.35; // knife arm raised high — reads in every frame
  return g;
}
export function makeGlowSprite(color, opacity) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const grad = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = grad; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  return s;
}
export function animateFarmer(g, t, farmerState) {
  const run = Math.sin(t * 11);
  g.userData.legL.rotation.x = run * 0.75; g.userData.legR.rotation.x = -run * 0.75;
  if (farmerState === 'SEARCH') {
    g.userData.headPivot.rotation.y = Math.sin(t * 1.7) * 0.85; // looking left / right
    g.userData.armR.rotation.x = -0.7;                        // knife lowered while searching
    g.userData.armL.rotation.x = -0.9 + Math.sin(t * 1.7) * 0.25; // lantern sweeps
    g.position.y = 0;
  } else {
    g.userData.headPivot.rotation.y = 0;
    g.userData.armR.rotation.x = -2.35 + Math.sin(t * 11) * 0.16; // knife pumps, raised
    g.userData.armL.rotation.x = -run * 0.6;
    g.position.y = Math.abs(Math.sin(t * 11)) * 0.06;
  }
}
