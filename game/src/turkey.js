// turkey.js — PARDON, the hero turkey: a multi-part primitive build (no
// single-box hero) with a canvas-banded tail fan, curved neck, snood and
// wattle, flapping wings, three-toe feet and a red escape bandana.
// Procedural animation: run cycle, wing flap, lean, squash-and-stretch,
// dizzy stars when caught.

import * as THREE from 'three';
import { PALETTE } from './config.js';
import { glowTexture, glowSprite } from './lighting.js';

function featherTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#8a5f36'; g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#5e3d1f'; g.fillRect(0, 84, 64, 44);
  g.fillStyle = '#2e2013'; g.fillRect(0, 96, 64, 10);
  g.fillStyle = '#f7ecd2'; g.fillRect(0, 106, 64, 22);
  g.fillStyle = 'rgba(60,38,18,0.5)';
  for (let i = 0; i < 9; i++) g.fillRect(6 + i * 6, 8, 2, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const mat = (color, rough = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

export function buildTurkey() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const bronze = mat(PALETTE.bronze);
  const dark = mat(0x5e3d1f);
  // Ellipsoid body + lighter breast.
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), bronze);
  torso.scale.set(0.92, 0.88, 1.25);
  torso.position.y = 0.78;
  torso.castShadow = true;
  body.add(torso);
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), mat(PALETTE.breast));
  breast.position.set(0, 0.72, 0.38);
  breast.scale.set(0.85, 0.95, 0.8);
  body.add(breast);

  // Tail fan: 7 banded feathers in a semicircle.
  const fan = new THREE.Group();
  const ftex = featherTexture();
  const fmat = new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: ftex, emissiveIntensity: 0.28 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 1.9;
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 6), fmat);
    feather.scale.set(1, 1, 0.28);
    feather.position.set(Math.sin(a) * 0.42, 1.06 + Math.cos(a) * 0.18, -0.62 - Math.abs(Math.sin(a)) * 0.1);
    feather.rotation.set(-0.5 - Math.cos(a) * 0.25, 0, -a * 0.8);
    feather.castShadow = true;
    fan.add(feather);
  }
  body.add(fan);

  // Curved neck (two segments) + head.
  const neckLow = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.42, 10), mat(0x9a6a3d));
  neckLow.position.set(0, 1.12, 0.5); neckLow.rotation.x = 0.5;
  body.add(neckLow);
  const neckHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.36, 10), mat(0xa8743f));
  neckHigh.position.set(0, 1.38, 0.66); neckHigh.rotation.x = 0.15;
  body.add(neckHigh);
  const head = new THREE.Group();
  head.position.set(0, 1.6, 0.74);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), mat(0xb08147));
  skull.castShadow = true;
  head.add(skull);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 8), mat(PALETTE.beak, 0.6));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.28);
  head.add(beak);
  const snood = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(PALETTE.red, 0.7));
  snood.scale.set(0.7, 2.1, 0.7); snood.position.set(0.03, -0.1, 0.3);
  head.add(snood);
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(PALETTE.red, 0.7));
  wattle.scale.set(1.1, 1.4, 0.6); wattle.position.set(0, -0.2, 0.14);
  head.add(wattle);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(0x14100c, 0.3));
    eye.position.set(s * 0.13, 0.06, 0.15);
    head.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(s * 0.13 + 0.012, 0.075, 0.18);
    head.add(glint);
  }
  // Red escape bandana around the neck.
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 14), mat(PALETTE.bandana, 0.8));
  bandana.position.set(0, -0.28, -0.05); bandana.rotation.x = 1.1;
  head.add(bandana);
  body.add(head);

  // Wings on both sides (flap on jump / run accents).
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), dark);
    wing.scale.set(0.22, 0.75, 1.15);
    wing.position.set(s * 0.5, 0.85, -0.05);
    wing.castShadow = true;
    body.add(wing);
    wings.push(wing);
  }

  // Legs with three-toe feet.
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.18, 0.42, 0);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.42, 6), mat(0xd88f2e, 0.7));
    shin.position.y = -0.2;
    leg.add(shin);
    for (let tI = 0; tI < 3; tI++) {
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 5), mat(0xd88f2e, 0.7));
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = (tI - 1) * 0.5;
      toe.position.set(Math.sin((tI - 1) * 0.5) * 0.07, -0.42, 0.07);
      leg.add(toe);
    }
    root.add(leg);
    legs.push(leg);
  }

  // Dizzy stars for the caught close-up (hidden unless caught).
  const stars = new THREE.Group();
  const starTex = glowTexture('rgba(255,240,170,1)', 'rgba(255,200,60,0)');
  for (let i = 0; i < 6; i++) {
    const spr = glowSprite(starTex, 0.52, 0.95);
    stars.add(spr);
  }
  stars.position.set(0, 1.95, 0.6);
  stars.visible = false;
  root.add(stars);

  return { root, body, head, fan, wings, legs, stars };
}

// Animate from sim state. pose: 'run' | 'title' | 'caught' | 'escaped'.
export function animateTurkey(tk, sim, pose, t) {
  const runPhase = t * (10 + (sim ? sim.distance * 0.02 : 0));
  if (pose === 'run' && sim) {
    tk.legs[0].position.set(-0.18, 0.42, 0); tk.legs[1].position.set(0.18, 0.42, 0);
    tk.legs[0].rotation.z = 0; tk.legs[1].rotation.z = 0;
    tk.legs[0].rotation.x = Math.sin(runPhase) * 0.85;
    tk.legs[1].rotation.x = Math.sin(runPhase + Math.PI) * 0.85;
    tk.body.position.y = Math.abs(Math.sin(runPhase)) * 0.05 + sim.y;
    tk.body.rotation.z = -((sim.laneFloat ?? sim.lane) - 1) * 0.14;
    tk.body.rotation.x = sim.ducking ? 0.55 : 0.04;
    tk.body.scale.y = sim.ducking ? 0.72 : 1;
    const flap = sim.grounded ? Math.sin(runPhase * 0.5) * 0.12 : 0.75 + Math.sin(t * 26) * 0.3;
    tk.wings[0].rotation.z = flap; tk.wings[1].rotation.z = -flap;
    tk.fan.rotation.x = Math.sin(runPhase * 0.5) * 0.08;
    tk.head.rotation.y = Math.sin(t * 1.7) * 0.08;
    tk.stars.visible = false;
  } else if (pose === 'caught') {
    tk.body.rotation.z = 0.5;
    tk.body.position.y = 0.06;
    // Slumped caught pose: the body rolls toward -x, so BOTH leg pivots
    // move under the rolled torso and splay with it — previously the legs
    // kept their run stance and one read as a detached stick in the floor.
    tk.legs[0].position.set(-0.36, 0.42, 0.03);
    tk.legs[0].rotation.set(0.5, 0, 0.32);
    tk.legs[1].position.set(-0.03, 0.42, -0.03);
    tk.legs[1].rotation.set(-0.45, 0, 0.3);
    tk.head.rotation.z = 0.4;
    tk.stars.visible = true;
    tk.stars.children.forEach((spr, i) => {
      const a = t * 2.4 + (i / 6) * Math.PI * 2;
      spr.position.set(Math.cos(a) * 0.52, Math.sin(a * 1.3) * 0.18, Math.sin(a) * 0.26);
    });
  } else if (pose === 'title' || pose === 'escaped') {
    tk.legs[0].position.set(-0.18, 0.42, 0); tk.legs[1].position.set(0.18, 0.42, 0);
    tk.legs[0].rotation.set(0, 0, 0); tk.legs[1].rotation.set(0, 0, 0);
    tk.body.position.y = Math.sin(t * 2) * 0.03 + 0.02;
    tk.wings[0].rotation.z = 0.25 + Math.sin(t * 2) * 0.1;
    tk.wings[1].rotation.z = -0.25 - Math.sin(t * 2) * 0.1;
    tk.head.rotation.y = Math.sin(t * 0.8) * 0.2;
    tk.stars.visible = false;
  }
}
