// camera.js — follow camera with dynamic FOV, stumble punch-in and shake.
import * as THREE from 'three';
export function buildCamera() {
  const cam = new THREE.PerspectiveCamera(62, 1280 / 720, 0.1, 400);
  return { cam, shake: 0, fov: 62 };
}
export function updateCamera(C, turkeyPos, speedRatio, dt, mode) {
  const cam = C.cam;
  if (mode === 'title') { cam.position.set(3.4, 2.0, 7.2); cam.lookAt(0, 1.2, 0); setFov(C, 40); return; }
  if (mode === 'end') { cam.position.set(turkeyPos.x + 2.6, 1.9, turkeyPos.z + 5.4); cam.lookAt(turkeyPos.x, 1.1, turkeyPos.z); setFov(C, 42); return; }
  const targetFov = 62 + speedRatio * 9;
  setFov(C, targetFov);
  C.shake = Math.max(0, C.shake - dt * 2.4);
  const sx = (Math.random() - 0.5) * C.shake * 0.3, sy = (Math.random() - 0.5) * C.shake * 0.22;
  cam.position.set(turkeyPos.x * 0.72 + sx, 3.6 + sy, turkeyPos.z - 7.6);
  cam.lookAt(turkeyPos.x * 0.9, 1.15, turkeyPos.z + 9);
}
function setFov(C, fov) {
  C.fov += (fov - C.fov) * 0.12;
  if (Math.abs(C.cam.fov - C.fov) > 0.05) { C.cam.fov = C.fov; C.cam.updateProjectionMatrix(); }
}
export function punchIn(C) { C.fov = 55; C.shake = 1; }
