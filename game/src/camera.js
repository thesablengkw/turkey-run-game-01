export function createCamera(THREE) {
  const cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 220);
  cam.position.set(0, 4.2, 7.5);
  return { cam, fov: 62, shake: 0, mode: "run" };
}
export function updateCamera(ctrl, dt, playerPos, state, farmerPos) {
  const cam = ctrl.cam;
  let targetFov = 62;
  let pos = null; let look = null;
  if (ctrl.mode === "title") {
    targetFov = 40;
    pos = { x: playerPos.x + 2.6, y: 1.7, z: playerPos.z + 4.6 };
    look = { x: playerPos.x, y: 1.1, z: playerPos.z };
  } else if (ctrl.mode === "end") {
    targetFov = 35;
    pos = { x: playerPos.x + 2.4, y: 2.2, z: playerPos.z + 5.4 };
    look = { x: playerPos.x, y: 1.0, z: playerPos.z + 0.6 };
  } else {
    const speedN = state ? Math.min(1, Math.max(0, (state.speed - 12) / 15)) : 0;
    targetFov = 62 + speedN * 10;
    if (state && state.invulnTimer > 0.55) targetFov = 55;
    pos = { x: playerPos.x * 0.72, y: 4.1 + playerPos.y * 0.32, z: playerPos.z + 7.4 };
    look = { x: playerPos.x * 0.9, y: 1.1 + playerPos.y * 0.4, z: playerPos.z - 7 };
  }
  void farmerPos;
  ctrl.fov += (targetFov - ctrl.fov) * Math.min(1, dt * 5);
  cam.fov = ctrl.fov; cam.updateProjectionMatrix();
  const k = Math.min(1, dt * 6.5);
  cam.position.x += (pos.x - cam.position.x) * k;
  cam.position.y += (pos.y - cam.position.y) * k;
  cam.position.z += (pos.z - cam.position.z) * k;
  if (ctrl.shake > 0) {
    ctrl.shake = Math.max(0, ctrl.shake - dt * 2.4);
    ctrl.shakePhase = (ctrl.shakePhase || 0) + dt * 61;
    cam.position.x += Math.sin(ctrl.shakePhase * 1.7) * ctrl.shake * 0.18;
    cam.position.y += Math.cos(ctrl.shakePhase * 2.3) * ctrl.shake * 0.15;
  }
  cam.lookAt(look.x, look.y, look.z);
  return cam;
}
export function punchShake(ctrl, amount) { ctrl.shake = Math.max(ctrl.shake, amount || 0.7); }
