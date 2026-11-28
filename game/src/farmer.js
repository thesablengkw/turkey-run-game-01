// farmer.js — Farmer Jed: multi-part mesh, BIG readable carving knife,
// chase / search / catch animation states.
import * as THREE from 'three';
import { plaidTexture } from './textures.js';
function mat(color, rough = 0.85, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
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
  // BROAD carving knife: chunky dark handle + brass guard + WIDE flat blade.
  // No big glow sprite — the steel silhouette itself must read at 512px.
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.46, 10), mat(0x2e1a0c, 0.65));
  handle.position.y = 0.1; knife.add(handle);
  const grip1 = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12), mat(0x8a5f14, 0.5, 0.6));
  grip1.rotation.x = Math.PI / 2; grip1.position.y = 0.0; knife.add(grip1);
  const grip2 = grip1.clone(); grip2.position.y = 0.2; knife.add(grip2);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.62), mat(0xc8a038, 0.35, 0.8));
  guard.position.y = 0.36; knife.add(guard);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xdfe6ec, roughness: 0.35, metalness: 0.35, emissive: 0x707e8c, emissiveIntensity: 0.5 });
  // wide blade: 0.62 deep (z) x 0.95 tall — a carving-knife slab, not a sliver
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 0.62), bladeMat);
  blade.position.set(0, 0.86, 0.1); knife.add(blade);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.95, 0.1), mat(0x9aa4ae, 0.3, 0.9));
  spine.position.set(0, 0.86, -0.16); knife.add(spine);
  const edge = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.42, 4), bladeMat);
  edge.scale.x = 0.1; edge.position.set(0, 1.52, 0.1); knife.add(edge);
  const glint = makeGlowSprite(0xffffff, 0.28); glint.position.set(0, 1.0, 0.42); glint.scale.setScalar(0.55); knife.add(glint);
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
    g.userData.headPivot.rotation.x = 0.18;                   // head tipped, scanning the ground
    g.userData.armR.rotation.x = -0.55;                        // knife lowered while searching
    g.userData.armL.rotation.x = -1.55 + Math.sin(t * 1.7) * 0.22; // lantern raised high, sweeping
    g.position.y = 0;
  } else {
    g.userData.headPivot.rotation.y = 0;
    g.userData.headPivot.rotation.x = 0;
    g.userData.armR.rotation.x = -2.35 + Math.sin(t * 11) * 0.16; // knife pumps, raised
    g.userData.armL.rotation.x = -run * 0.6;
    g.position.y = Math.abs(Math.sin(t * 11)) * 0.06;
  }
}
