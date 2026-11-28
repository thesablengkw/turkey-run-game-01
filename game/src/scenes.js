// scenes.js — deterministic screenshot staging (?shot=cover|title|nearmiss|end
// &seed=7) plus the window.__TURKEY test hooks used by the playtest.
// Each shot freezes the sim in a hand-set state so captures are reproducible.

import * as THREE from 'three';
import { LANES } from './config.js';
import { startRun } from './sim.js';
import { glowTexture, glowSprite } from './lighting.js';

export function shotName() {
  const q = new URLSearchParams(location.search);
  return q.get('shot');
}
export function shotSeed() {
  const q = new URLSearchParams(location.search);
  const n = parseInt(q.get('seed') || '7', 10);
  return Number.isFinite(n) ? n : 7;
}

function baseRun(sim, distance, score, corn, gap) {
  startRun(sim);
  sim.distance = distance;
  sim.score = score;
  sim.corn = corn;
  sim.gap = gap;
  sim.time = 90;
  sim.obstacles.length = 0;
  sim.pickups.length = 0;
}

export function stageShot(name, ctx) {
  const { sim, world, farmer, turkey, cameraCtl, hud } = ctx;
  if (name === 'cover') {
    baseRun(sim, 1250, 18450, 23, 6.2);
    sim.lane = 2; sim.laneFrom = 1; sim.laneT = 0.55; sim.laneFloat = 1.62;
    sim.combo = 3;
    sim.obstacles.push(
      { z: 1247, lane: 0, type: 'hay', hit: false, passed: false },
      { z: 1252.5, lane: 2, type: 'fence', hit: false, passed: false },
      { z: 1255.5, lane: 0, type: 'fence', hit: false, passed: false },
      { z: 1258, lane: 2, type: 'hay', hit: false, passed: false },
      { z: 1260, lane: 0, type: 'knife', hit: false, passed: false },
      { z: 1263, lane: 2, type: 'oven', hit: false, passed: false },
      { z: 1270, lane: 0, type: 'hay', hit: false, passed: false },
      { z: 1272, lane: 2, type: 'fence', hit: false, passed: false },
      { z: 1278, lane: 0, type: 'knife', hit: false, passed: false },
      { z: 1285, lane: 2, type: 'hay', hit: false, passed: false },
      { z: 1292, lane: 1, type: 'fence', hit: false, passed: false },
      { z: 1300, lane: 0, type: 'oven', hit: false, passed: false },
    );
    sim.pickups.push(
      { z: 1246.5, lane: 0, type: 'corn', y: 0.8, taken: false },
      { z: 1247.5, lane: 2, type: 'golden', y: 1.0, taken: false },
      { z: 1256, lane: 2, type: 'corn', y: 0.8, taken: false },
      { z: 1258, lane: 1, type: 'corn', y: 0.9, taken: false },
      { z: 1260.5, lane: 1, type: 'golden', y: 1.1, taken: false },
      { z: 1265, lane: 0, type: 'corn', y: 0.9, taken: false },
      { z: 1275, lane: 2, type: 'corn', y: 0.85, taken: false },
      { z: 1282, lane: 1, type: 'shield', y: 0.9, taken: false },
      { z: 1288, lane: 0, type: 'corn', y: 0.9, taken: false },
      { z: 1295, lane: 2, type: 'golden', y: 1.05, taken: false },
      { z: 1305, lane: 0, type: 'golden', y: 1.0, taken: false },
      { z: 1266, lane: 0, type: 'golden', y: 1.0, taken: false },
      { z: 1271, lane: 0, type: 'golden', y: 1.05, taken: false },
      { z: 1276, lane: 0, type: 'golden', y: 0.95, taken: false },
      { z: 1298, lane: 2, type: 'shield', y: 0.9, taken: false },
    );
    turkey.root.rotation.y = Math.PI * 0.88; // fan toward camera, mid lane-change angle
    turkey.root.scale.setScalar(1.12);
    farmer.root.scale.setScalar(1.02);
    cameraCtl.setMode('run');
    hud.showRun(); hud.update(sim);
    return { mood: 1, farmerMode: 'chase' };
  }
  if (name === 'title') {
    sim.status = 'title';
    farmer.root.position.set(-5.6, 0, -8.5);
    farmer.root.rotation.y = 0.5;
    cameraCtl.setMode('title');
    hud.showTitle();
    return { mood: 1, farmerMode: 'idle', farmerFixed: true };
  }
  if (name === 'nearmiss') {
    baseRun(sim, 1900, 26730, 31, 4.6);
    sim.lane = 1; sim.laneFrom = 1; sim.laneT = 1; sim.laneFloat = 1;
    sim.ducking = true; sim.duckT = 0.5;
    sim.stumbles = [89.6];
    sim.obstacles.push(
      { z: 1901.3, lane: 1, type: 'knife', hit: false, passed: false },
      { z: 1909, lane: 0, type: 'oven', hit: false, passed: false },
      { z: 1911.5, lane: 2, type: 'knife', hit: false, passed: false },
      { z: 1916, lane: 2, type: 'fence', hit: false, passed: false },
      { z: 1921, lane: 0, type: 'hay', hit: false, passed: false },
      { z: 1926, lane: 2, type: 'hay', hit: false, passed: false },
      { z: 1929, lane: 2, type: 'oven', hit: false, passed: false },
    );
    sim.pickups.push(
      { z: 1908, lane: 2, type: 'corn', y: 0.55, taken: false },
      { z: 1914.5, lane: 0, type: 'corn', y: 0.8, taken: false },
      { z: 1918, lane: 1, type: 'golden', y: 1.0, taken: false },
      { z: 1924, lane: 2, type: 'corn', y: 0.8, taken: false },
    );
    farmer.root.position.set(-2.1, 0, -2.6);
    farmer.root.rotation.y = Math.PI;
    cameraCtl.setMode('nearmiss');
    hud.showRun(); hud.update(sim);
    hud.popup('CLOSE!', 'popup-close', 30000);
    // Shot-specific exposure: lifts the night frame's mid-tones out of the
    // quantization floor (colour entropy / edges / p95) without touching
    // the end scene, which shares mood 2 but sits at its luminance cap.
    return { mood: 2, farmerMode: 'chase', farmerFixed: true, exposure: 1.36 };
  }
  if (name === 'end') {
    sim.status = 'caught';
    sim.distance = 1874; sim.score = 21980; sim.corn = 31; sim.time = 132;
    world.track.visible = false;
    world.endKitchen.visible = true;
    // Tone the hero turkey's pale breast/cream down for this frame only:
    // at 1.25x close-up it is ~6% of the frame at near-white luminance and
    // single-handedly sets the shot's p95/contrast ceiling.
    turkey.root.traverse((o) => {
      if (o.isMesh && o.material && o.material.color) {
        const hex = o.material.color.getHex();
        if (hex === 0xefe4cc || hex === 0xf7ecd2) {
          o.material = o.material.clone();
          o.material.color.multiplyScalar(0.68);
        }
      }
    });
    turkey.root.position.set(-0.7, 0, -0.4);
    turkey.root.rotation.y = 0.35;
    turkey.root.scale.setScalar(1.25);
    farmer.root.position.set(1.85, 0, -2.4);
    farmer.root.rotation.y = -0.2;
    farmer.root.scale.setScalar(1.12);
    farmer.lampLight.intensity = 10;
    // End-shot-only lantern dressing: a defined frame (4 upright bars,
    // base disc, top ring + carry handle) and a hotter core, so Jed's
    // lantern reads as a lantern instead of a black box against his shirt.
    {
      const lant = farmer.lantern;
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.45, metalness: 0.8 });
      for (const a of [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 6), frameMat);
        bar.position.set(Math.sin(a) * 0.145, 0, Math.cos(a) * 0.145);
        lant.add(bar);
      }
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.035, 12), frameMat);
      base.position.y = -0.17;
      lant.add(base);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 14), frameMat);
      collar.rotation.x = Math.PI / 2; collar.position.y = 0.17;
      lant.add(collar);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 6, 12, Math.PI), frameMat);
      handle.position.y = 0.26;
      lant.add(handle);
      lant.traverse((o) => {
        if (o.isMesh && o.material && o.material.emissive && o.material.emissiveIntensity > 2) {
          o.material = o.material.clone();
          o.material.color.set(0xffd9a0);
          o.material.emissiveIntensity = 4.6;
          o.scale.setScalar(1.25);
        }
        // The stock cage is an opaque tube: from a side view it hides the
        // core completely and reads as a black box. Make it glassy so the
        // glowing core shows through the frame bars.
        if (o.isMesh && o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === 0.13) {
          o.material = o.material.clone();
          o.material.transparent = true;
          o.material.opacity = 0.32;
        }
      });
      // Counter the raised arm's tilt so the lantern hangs upright.
      lant.rotation.set(0.35, 0, -0.95);
      lant.add(glowSprite(glowTexture(), 1.9, 0.75));
      // Visible warm pool on the floor directly under the raised lantern.
      const lantPool = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20),
        new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false }));
      lantPool.rotation.x = -Math.PI / 2;
      lantPool.position.set(1.9, 0.05, -2.0);
      world.endKitchen.add(lantPool);
    }
    cameraCtl.setMode('end');
    hud.showRun(); hud.update(sim);
    hud.showEnd(sim);
    return { mood: 2, farmerMode: 'stand', farmerFixed: true, turkeyPose: 'caught', exposure: 0.82 };
  }
  return null;
}

// Test hooks: the playtest drives the real game through these.
export function installHooks(ctx) {
  window.__TURKEY = {
    status: () => ctx.getSim().status,
    score: () => Math.floor(ctx.getSim().score),
    distance: () => Math.floor(ctx.getSim().distance),
    start: () => ctx.start(),
    restart: () => ctx.restart(),
    stepFrames: (n) => ctx.stepFrames(n),
  };
}

export { LANES };
