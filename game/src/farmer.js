// farmer.js — Farmer Jed: multi-part build with a plaid canvas torso, denim
// legs, straw hat, boots, a lantern in his off-hand (emissive + real point
// light at night) and a carving knife raised in his striking hand — the
// knife is oversized and bright so it reads in every screenshot.

import * as THREE from 'three';
import { PALETTE } from './config.js';
import { glowTexture, glowSprite } from './lighting.js';

function plaidTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#a33327'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,220,170,0.55)';
  for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 7, 128); g.fillRect(0, i, 128, 7); }
  g.fillStyle = 'rgba(40,16,10,0.5)';
  for (let i = 16; i < 128; i += 32) { g.fillRect(i, 0, 4, 128); g.fillRect(0, i, 128, 4); }
  g.fillStyle = 'rgba(255,160,60,0.35)';
  for (let i = 0; i < 128; i += 16) g.fillRect(0, i, 128, 1);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const mat = (color, rough = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

export function buildFarmer() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.21, 1.02, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.95, 8), mat(PALETTE.denim, 0.95));
    thigh.position.y = -0.48; thigh.castShadow = true;
    leg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.36), mat(PALETTE.boot, 0.8));
    boot.position.set(0, -0.98, 0.07);
    leg.add(boot);
    root.add(leg);
    legs.push(leg);
  }

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.92, 0.44),
    new THREE.MeshStandardMaterial({ map: plaidTexture(), roughness: 0.95 }));
  torso.position.y = 1.5; torso.castShadow = true;
  body.add(torso);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.46), mat(0x3a2412, 0.8));
  belt.position.y = 1.06;
  body.add(belt);

  const head = new THREE.Group();
  head.position.y = 2.18;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), mat(PALETTE.skin, 0.7));
  skull.castShadow = true;
  head.add(skull);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0xd89a6a, 0.7));
  nose.position.set(0, -0.03, 0.26);
  head.add(nose);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat(0x181008, 0.3));
    eye.position.set(s * 0.1, 0.05, 0.23);
    head.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.02), mat(0x6a5136, 0.9));
    brow.position.set(s * 0.1, 0.12, 0.25); brow.rotation.z = -s * 0.35;
    head.add(brow);
  }
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.05, 16), mat(PALETTE.straw, 0.95));
  brim.position.y = 0.17;
  head.add(brim);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd9b95e, 0.95));
  crown.position.y = 0.18;
  head.add(crown);
  body.add(head);

  // Striking arm (right): raised, holding the carving knife.
  const armKnife = new THREE.Group();
  armKnife.position.set(0.5, 1.88, 0);
  const upperK = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), mat(0xa33327, 0.95));
  upperK.position.y = -0.28;
  armKnife.add(upperK);
  const handK = new THREE.Group();
  handK.position.y = -0.58;
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(PALETTE.skin, 0.7));
  handK.add(fist);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 8), mat(0x2c1a0e, 0.6));
  handle.rotation.z = 0.5; handle.position.set(0.06, 0.12, 0);
  handK.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.62, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xdfe9f2, metalness: 0.55, roughness: 0.22, emissive: 0x39434e, emissiveIntensity: 0.8 }));
  blade.position.set(0.14, 0.48, 0); blade.rotation.z = 0.5;
  handK.add(blade);
  const glint = glowSprite(glowTexture('rgba(255,255,255,1)', 'rgba(200,220,255,0)'), 0.5, 0.9);
  glint.position.set(0.3, 0.72, 0);
  handK.add(glint);
  armKnife.add(handK);
  armKnife.rotation.z = -2.25; // arm raised high
  body.add(armKnife);

  // Off-hand (left): carries the lantern.
  const armLamp = new THREE.Group();
  armLamp.position.set(-0.5, 1.88, 0);
  const upperL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), mat(0xa33327, 0.95));
  upperL.position.y = -0.28;
  armLamp.add(upperL);
  const lantern = new THREE.Group();
  lantern.position.set(0, -0.66, 0.1);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 8, 1, true),
    mat(0x2c2c34, 0.5, { metalness: 0.7, side: THREE.DoubleSide }));
  lantern.add(cage);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffc46a, emissive: 0xff9a2e, emissiveIntensity: 3.2 }));
  lantern.add(core);
  const lampGlow = glowSprite(glowTexture(), 1.5, 0.85);
  lantern.add(lampGlow);
  const lampLight = new THREE.PointLight(0xffa040, 0, 11, 1.6); // lit at night / end scene
  lantern.add(lampLight);
  const lampTop = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.12, 8), mat(0x2c2c34, 0.5, { metalness: 0.7 }));
  lampTop.position.y = 0.2;
  lantern.add(lampTop);
  armLamp.add(lantern);
  armLamp.rotation.z = 0.5;
  body.add(armLamp);

  return { root, body, head, legs, armKnife, armLamp, lantern, lampLight, lampGlow };
}

export function animateFarmer(fm, t, mode) {
  if (mode === 'chase') {
    const p = t * 11;
    fm.legs[0].rotation.x = Math.sin(p) * 0.95;
    fm.legs[1].rotation.x = Math.sin(p + Math.PI) * 0.95;
    fm.body.position.y = Math.abs(Math.sin(p)) * 0.07;
    fm.body.rotation.x = 0.16;
    fm.armKnife.rotation.z = -2.25 + Math.sin(p * 0.5) * 0.16;
    fm.armLamp.rotation.x = Math.sin(p) * 0.4;
  } else if (mode === 'stand') { // end scene: lantern raised toward the turkey
    fm.body.rotation.x = 0.05;
    fm.armLamp.rotation.z = 0.95;
    fm.armLamp.rotation.x = -0.35;
    fm.armKnife.rotation.z = -2.3 + Math.sin(t * 1.3) * 0.06;
    fm.armKnife.rotation.x = 0;
    fm.head.rotation.y = -0.25;
  } else { // idle / title silhouette
    fm.body.position.y = Math.sin(t * 1.6) * 0.02;
    fm.armKnife.rotation.z = -2.1 + Math.sin(t * 0.9) * 0.08;
  }
}
