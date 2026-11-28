// turkey.js — PARDON the turkey: a sculpted multi-part mesh (never one box).
import * as THREE from 'three';
import { featherTexture } from './textures.js';
function mat(color, rough = 0.9, metal = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}
function featherMat(base, dark, light) {
  return new THREE.MeshStandardMaterial({ map: featherTexture(base, dark, light), roughness: 0.92 });
}
export function buildTurkey() {
  const g = new THREE.Group();
  const bronze = featherMat('#7a5532', '#3f2810', '#bd9663'), dark = featherMat('#54381e', '#2c1a08', '#8a6538'), cream = featherMat('#efe4cc', '#b8a071', '#fff6de'), red = mat(0xc8352b);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), bronze);
  body.scale.set(1, 0.92, 1.3); body.position.y = 0.78; g.add(body);
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), cream);
  breast.position.set(0, 0.72, 0.42); breast.scale.set(0.9, 0.95, 0.8); g.add(breast);
  // tail fan: 9 flattened cones in a semicircle, cream-tipped — the silhouette hook
  const tail = new THREE.Group(); tail.position.set(0, 0.95, -0.62);
  for (let i = 0; i < 9; i++) {
    const a = -1.15 + i * (2.3 / 8);
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 6), i % 2 ? bronze : dark);
    feather.scale.z = 0.32;
    feather.position.set(Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0);
    feather.rotation.z = -a; feather.rotation.x = -0.35;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), cream);
    tip.position.set(Math.sin(a) * 0.85, Math.cos(a) * 0.85, -0.05); tail.add(feather, tip);
  }
  g.add(tail); g.userData.tail = tail;
  // neck + head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.55, 10), featherMat('#9a6a3d', '#5f3d1a', '#c8a068'));
  neck.position.set(0, 1.28, 0.55); neck.rotation.x = 0.35; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), mat(0xb08a58));
  head.position.set(0, 1.58, 0.68); g.add(head); g.userData.head = head;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), mat(0xe07b2a, 0.6));
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.56, 0.98); g.add(beak);
  const snood = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), red);
  snood.scale.y = 2.1; snood.position.set(0.05, 1.42, 0.9); g.add(snood);
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), red);
  wattle.scale.y = 1.5; wattle.position.set(0, 1.36, 0.72); g.add(wattle);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mat(0x14100c, 0.3));
    eye.position.set(s * 0.16, 1.66, 0.86); g.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(s * 0.17, 1.69, 0.9); g.add(glint);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), dark);
    wing.scale.set(0.22, 0.8, 1.05); wing.position.set(s * 0.58, 0.82, 0.02);
    g.add(wing); g.userData[s < 0 ? 'wingL' : 'wingR'] = wing;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6), mat(0xd9a441, 0.7));
    leg.position.set(s * 0.2, 0.25, 0); g.add(leg);
    g.userData[s < 0 ? 'legL' : 'legR'] = leg;
    for (let tI = -1; tI <= 1; tI++) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 5), mat(0xd9a441, 0.7));
      toe.rotation.x = Math.PI / 2; toe.rotation.y = tI * 0.5;
      toe.position.set(s * 0.2 + tI * 0.05, 0.03, 0.1); g.add(toe);
    }
  }
  // escape bandana — named silhouette hook
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), mat(0x2e7d5b, 0.8));
  band.rotation.x = Math.PI / 2.3; band.position.set(0, 1.5, 0.6); g.add(band);
  return g;
}
export function animateTurkey(g, t, opts) {
  const run = Math.sin(t * 16);
  g.userData.legL.rotation.x = run * 0.9; g.userData.legR.rotation.x = -run * 0.9;
  g.userData.wingL.rotation.z = 0.25 + Math.sin(t * 16) * 0.18;
  g.userData.wingR.rotation.z = -0.25 - Math.sin(t * 16) * 0.18;
  g.userData.tail.rotation.x = -0.12 + Math.sin(t * 8) * 0.07;
  g.position.y = (opts.y || 0) + Math.abs(Math.sin(t * 8)) * 0.05;
  if (opts.duck) { g.scale.y = 0.62; g.userData.head.position.y = 1.15; }
  else { g.scale.y = 1; g.userData.head.position.y = 1.58; }
  g.rotation.z = -(opts.laneFloat - 1) * 0.18;
}
