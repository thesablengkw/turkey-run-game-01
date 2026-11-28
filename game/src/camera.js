// camera.js — follow camera with speed-scaled FOV, stumble punch-in and
// shake, plus the staged framings for title (40°) and end (35°) shots.

import * as THREE from 'three';
import { LANES } from './config.js';

export function createCamera() {
  const cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 400);
  cam.position.set(0, 3.4, 7.4);
  const ctl = {
    cam, mode: 'title', shake: 0, punch: 0, fov: 40,
    setMode(mode) { ctl.mode = mode; },
    addShake(amount) { ctl.shake = Math.min(0.5, ctl.shake + amount); },
    punchIn() { ctl.punch = 1; },
    update(dt, sim, turkeyPos, t) {
      let targetFov = 62;
      let pos = new THREE.Vector3(0, 3.4, 7.4);
      let look = new THREE.Vector3(0, 1.1, -6);
      if (ctl.mode === 'run' && sim) {
        const speedT = Math.min(1, Math.max(0, (sim.distance ? 12 : 12) / 27));
        const speed = 12 + 15 * Math.min(1, sim.distance / 2100);
        targetFov = 62 + (speed - 12) / 15 * 9; // 62 -> 71 degrees
        if (ctl.punch > 0) { targetFov = 55; ctl.punch = Math.max(0, ctl.punch - dt * 2.2); }
        const laneX = LANES[Math.round(sim.laneFloat ?? sim.lane)];
        pos.set(laneX * 0.55, 3.3 + sim.y * 0.3, 7.4);
        look.set(laneX * 0.8, 1.15 + sim.y * 0.4, -7);
      } else if (ctl.mode === 'title') {
        targetFov = 40;
        pos.set(2.1, 1.5, 5.0);
        look.set(-0.2, 1.2, 0);
      } else if (ctl.mode === 'end') {
        targetFov = 35;
        pos.set(1.9, 1.55, 5.1);
        look.set(-0.2, 1.0, -1.2);
      } else if (ctl.mode === 'nearmiss') {
        targetFov = 58;
        pos.set(1.1, 2.5, 6.2);
        look.set(-0.3, 0.9, -6);
      }
      ctl.fov += (targetFov - ctl.fov) * Math.min(1, dt * 7);
      cam.fov = ctl.fov;
      cam.updateProjectionMatrix();
      cam.position.lerp(pos, Math.min(1, dt * 6 + 0.35));
      if (ctl.shake > 0.001) {
        cam.position.x += Math.sin(t * 71) * ctl.shake * 0.14;
        cam.position.y += Math.cos(t * 83) * ctl.shake * 0.11;
        ctl.shake *= Math.pow(0.02, dt);
      } else ctl.shake = 0;
      cam.lookAt(look);
    },
  };
  return ctl;
}
