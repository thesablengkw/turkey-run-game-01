// scenes.js — deterministic ?shot= staging. Fixed seed, frozen frames,
// zero network. Shots: cover | title | search | end.
// Revision 2 (after first capture): fronts of hazards now face the camera,
// cover recomposed so Jed + knife read at readable scale beside the hero
// turkey, title is a FRONT hero view, search peeks the turkey from behind
// the bale with Jed clear of it, end frames the gate banner + turkey.
import * as THREE from 'three';
import { LANE_X, GATE_DISTANCE } from './config.js';
import { applyRig, RIGS } from './lighting.js';
import { setSky } from './world.js';
import { buildObstacle, buildHayBale, buildCorn } from './hazards.js';

function fakeSim(over) {
  return Object.assign({
    state: 'run', score: 0, distance: 0, feathers: 3, farmerGap: 9,
    farmerState: 'CHASE', corn: 0, combo: 1, speed: 16,
  }, over || {});
}
function dress(scene, anchorZ) {
  const plan = [
    ['hay', 0, -14], ['fence', 2, -9], ['corn', 1, -6],
    ['knife', 0, 22], ['hay', 2, 27], ['fence', 1, 34], ['corn', 0, 17],
  ];
  for (const [kind, lane, dz] of plan) {
    const m = kind === 'corn' ? buildCorn(false) : buildObstacle(kind);
    m.position.set(LANE_X[lane], 0, anchorZ + dz);
    scene.add(m);
  }
}
export function stageShot(name, C) {
  C.turkey.visible = true; C.farmer.visible = true;
  C.hud.el.title.style.display = 'none'; C.hud.el.end.style.display = 'none';
  C.hud.el.hudRoot.style.display = 'block';
  if (name === 'title') return stageTitle(C);
  if (name === 'search') return stageSearch(C);
  if (name === 'end') return stageEnd(C);
  return stageCover(C);
}
function setRig(C, idx) {
  applyRig(C.lighting, C.scene, C.renderer, idx, 0);
  const R = RIGS[idx];
  setSky(C.world, R.horizon, R.sky);
  const disc = C.world.userData.sunDisc, glow = C.world.userData.sunGlow;
  disc.material.color.setHex(0xffa63d);
  return { R, disc, glow };
}
function placeSun(C, anchor, x, y, dz, opacity) {
  const { disc, glow } = setRigKeep(C);
  disc.material.opacity = opacity; glow.material.opacity = opacity * 0.55;
  disc.position.set(x, y, anchor + dz); disc.lookAt(0, 3, anchor);
  glow.position.copy(disc.position);
}
let _rig = null;
function setRigKeep(C) { return _rig; }
function stageCover(C) {
  // Bottleneck 1 fix: dusk chase. Turkey LARGE center-left, mid lane-change,
  // airborne. Jed readable at right, close behind, knife raised to the sky.
  // Oven ahead in the right lane, emissive mouth facing the camera.
  const anchor = 1100;
  _rig = setRig(C, 1);
  const disc = C.world.userData.sunDisc, glow = C.world.userData.sunGlow;
  disc.scale.setScalar(0.62); disc.material.opacity = 0.95; glow.material.opacity = 0.5;
  disc.position.set(-24, 12, anchor + 90); disc.lookAt(0, 4, anchor);
  glow.position.copy(disc.position);
  dress(C.scene, anchor);
  // NOTE: camera looks along +z, so world +x renders on screen-LEFT.
  const oven = buildObstacle('oven'); oven.position.set(LANE_X[0], 0, anchor + 12); oven.scale.setScalar(1.3); C.scene.add(oven);
  C.lighting.ovenLight.position.set(LANE_X[0], 1.4, anchor + 11);
  C.lighting.ovenLight.intensity = 60;
  C.turkey.position.set(0.85, 0, anchor); C.turkey.rotation.y = 0.22; C.turkey.scale.setScalar(1.42);
  C.farmer.position.set(-1.5, 0, anchor - 6.6); C.farmer.rotation.y = -0.18; C.farmer.scale.setScalar(1.15);
  C.camera.cam.position.set(0.3, 2.3, anchor - 10.6);
  C.camera.cam.lookAt(-0.1, 1.35, anchor + 6);
  C.camera.cam.fov = 44; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ score: 12840, distance: anchor + 240, farmerGap: 4.1, corn: 17, combo: 1.9, speed: 21 });
  return { sim, turkeyOpts: { y: 0.55, laneFloat: 0.68, duck: false }, farmerState: 'CHASE', farmerT: 2.4, mode: 'staged' };
}
function stageTitle(C) {
  // FRONT hero view: camera ahead of the turkey, looking back at its face,
  // Jed silhouetted behind it against the dusk sun.
  const anchor = 60;
  _rig = setRig(C, 1);
  const disc = C.world.userData.sunDisc, glow = C.world.userData.sunGlow;
  disc.scale.setScalar(0.62); disc.material.opacity = 0.95; glow.material.opacity = 0.5;
  disc.position.set(-16, 11, anchor - 70); disc.lookAt(0, 3, anchor);
  glow.position.copy(disc.position);
  C.turkey.position.set(-2.7, 0, anchor); C.turkey.scale.setScalar(1.75);
  C.farmer.position.set(5.6, 0, anchor - 6.0); C.farmer.rotation.y = 0.45; C.farmer.scale.setScalar(1.35);
  const bale = buildHayBale(true); bale.position.set(7.4, 0, anchor + 2.5); C.scene.add(bale);
  const bale2 = buildHayBale(false); bale2.position.set(-7.2, 0, anchor + 5); C.scene.add(bale2);
  C.camera.cam.position.set(1.5, 1.75, anchor + 7.0);
  C.camera.cam.lookAt(-0.9, 1.5, anchor);
  C.camera.cam.fov = 40; C.camera.cam.updateProjectionMatrix();
  C.hud.el.title.style.display = 'flex';
  C.hud.el.hudRoot.style.display = 'none';
  document.getElementById('bestCards').innerHTML =
    '<div class="card">BEST SCORE<b>18,240</b></div><div class="card">BEST DISTANCE<b>2,214 m</b></div><div class="card">ESCAPES<b>3</b></div>';
  return { sim: fakeSim({}), turkeyOpts: { y: 0, laneFloat: 1, duck: false }, farmerState: 'CHASE', farmerT: 2.4, mode: 'title' };
}
function stageSearch(C) {
  // Bottleneck 2 fix: daylight Barnyard hide/search. Turkey ducked BEHIND the
  // big bale, head + tail fan peeking past its right edge; Jed clear of the
  // bale at left, mid-frame, head turned, knife lowered, lantern raised.
  const anchor = 320;
  _rig = setRig(C, 0);
  const bale = buildHayBale(true); bale.scale.setScalar(1.5); bale.position.set(0.1, 0, anchor + 1.4); C.scene.add(bale);
  const bale2 = buildHayBale(false); bale2.position.set(LANE_X[0], 0, anchor - 7); C.scene.add(bale2);
  dress(C.scene, anchor);
  C.turkey.position.set(1.55, 0, anchor + 0.2); C.turkey.rotation.y = -0.3; C.turkey.scale.setScalar(1.3);
  C.farmer.position.set(-2.5, 0, anchor + 4.4); C.farmer.rotation.y = 0.55; C.farmer.scale.setScalar(1.42);
  C.camera.cam.position.set(0.9, 2.25, anchor - 7.4);
  C.camera.cam.lookAt(-0.3, 1.15, anchor + 2.5);
  C.camera.cam.fov = 47; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ score: 4310, distance: anchor + 60, farmerGap: 11.5, farmerState: 'SEARCH', corn: 9, combo: 1.3, speed: 15 });
  C.hud.showPopup('HIDDEN!', 'good');
  return { sim, turkeyOpts: { y: 0, laneFloat: 1.15, duck: true }, farmerState: 'SEARCH', farmerT: 0.92, mode: 'staged' };
}
function stageEnd(C) {
  // Bottleneck 2 fix: ESCAPED at the Freedom Gate, dawn rig. Camera pulled
  // back so the banner + both lantern posts frame the turkey, which stands
  // just through the gate, clear of the stats panel.
  const anchor = GATE_DISTANCE;
  _rig = setRig(C, 3);
  const disc = C.world.userData.sunDisc, glow = C.world.userData.sunGlow;
  disc.scale.setScalar(0.62); disc.material.opacity = 0.9; glow.material.opacity = 0.45;
  disc.position.set(22, 14, anchor + 100); disc.lookAt(0, 4, anchor);
  glow.position.copy(disc.position);
  C.turkey.position.set(2.1, 0, anchor + 1.6); C.turkey.rotation.y = 0.35; C.turkey.scale.setScalar(1.45);
  C.farmer.position.set(3.1, 0, anchor - 8); C.farmer.scale.setScalar(1.05); C.farmer.rotation.y = -0.4;
  const leafGeo = new THREE.PlaneGeometry(0.22, 0.3);
  const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 60);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  const palette = [0xe07b2a, 0xc8352b, 0xffd94d, 0x7dc95e, 0xe8a13a];
  for (let i = 0; i < 60; i++) {
    dummy.position.set(-4 + (i * 37 % 80) / 10, 0.6 + (i * 53 % 34) / 10, anchor - 3 + (i * 29 % 90) / 10);
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.4); dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    leaves.setColorAt(i, col.setHex(palette[i % palette.length]));
  }
  C.scene.add(leaves);
  const extra = buildObstacle('hay'); extra.position.set(LANE_X[2], 0, anchor - 6); C.scene.add(extra);
  C.camera.cam.position.set(0.3, 2.6, anchor - 10.5);
  C.camera.cam.lookAt(0, 1.9, anchor + 2);
  C.camera.cam.fov = 46; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ state: 'escaped', score: 24180, distance: GATE_DISTANCE + 12, farmerGap: 14, corn: 31, combo: 2.2, speed: 24 });
  return { sim, turkeyOpts: { y: 0.7, laneFloat: 0.85, duck: false }, farmerState: 'SEARCH', farmerT: 0.92, mode: 'staged', end: true };
}
export function shotFromUrl() {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot'), seed: parseInt(q.get('seed') || '7', 10) || 7 };
}
