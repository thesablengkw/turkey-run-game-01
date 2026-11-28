// main.js — boot, fixed-timestep loop, input wiring, view sync.
import * as THREE from 'three';
import { createSim, stepSim } from './sim.js';
import { LANE_X, GATE_DISTANCE, phaseAt } from './config.js';
import { buildWorld } from './world.js';
import { buildTurkey, animateTurkey } from './turkey.js';
import { buildFarmer, animateFarmer } from './farmer.js';
import { buildObstacle, buildCorn } from './hazards.js';
import { buildLighting, applyRig } from './lighting.js';
import { buildCamera, updateCamera, punchIn } from './camera.js';
import { buildHud, syncHud, showEnd } from './hud.js';
import { sfx } from './audio.js';
import { stageShot, shotFromUrl } from './scenes.js';

const { shot, seed } = shotFromUrl();
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(1280, 720); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ec9ee);
const lighting = buildLighting(scene);
const world = buildWorld(scene, seed);
const turkey = buildTurkey(); turkey.traverse((o) => { o.castShadow = true; }); scene.add(turkey);
const farmer = buildFarmer(); farmer.traverse((o) => { o.castShadow = true; }); scene.add(farmer);
const camera = buildCamera();
const best = Number(localStorage.getItem('turkeyRunBest') || 0);

let sim = createSim(seed);
let obstacleMeshes = [];
function buildObstacleMeshes() {
  for (const m of obstacleMeshes) scene.remove(m);
  obstacleMeshes = [];
  for (const ob of sim.obstacles) {
    const m = buildObstacle(ob.kind);
    m.position.set(LANE_X[ob.lane], 0, ob.z); m.userData.ob = ob; scene.add(m); obstacleMeshes.push(m);
  }
  for (const c of sim.corns) {
    const m = buildCorn(c.golden);
    m.position.set(LANE_X[c.lane], 0, c.z); m.userData.cornRef = c; scene.add(m); obstacleMeshes.push(m);
  }
}
buildObstacleMeshes();

const input = { left: false, right: false, jump: false, duck: false };
let mode = shot ? 'staged' : 'title';
let staged = null;
const hud = buildHud({
  start() { hideTitle(); startRun(); },
  how() { document.getElementById('howPanel').style.display = 'block'; },
  restart() { hud.el.end.style.display = 'none'; startRun(); },
});
function hideTitle() { hud.el.title.style.display = 'none'; hud.el.hudRoot.style.display = 'block'; }
function startRun() {
  sim = createSim(seed + Math.floor(Math.random() * 1000));
  buildObstacleMeshes(); mode = 'run'; sfx.gobble();
}
window.addEventListener('keydown', (e) => {
  if (mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) { hideTitle(); startRun(); return; }
  if (mode === 'end' && e.code === 'Enter') { hud.el.end.style.display = 'none'; startRun(); return; }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') input.jump = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.duck = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
});
canvas.addEventListener('pointerdown', (e) => {
  if (mode === 'title') { hideTitle(); startRun(); return; }
  const x = e.clientX / window.innerWidth;
  if (x < 0.33) input.left = true; else if (x > 0.66) input.right = true; else input.jump = true;
});

if (shot) {
  staged = stageShot(shot, { scene, renderer, lighting, world, turkey, farmer, hud, camera });
  mode = staged.mode === 'title' ? 'title' : 'staged';
  syncHud(hud, staged.sim, GATE_DISTANCE);
  if (staged.end) showEnd(hud, staged.sim, best);
  if (shot === 'search') hud.showPopup('HIDDEN!', 'good');
} else {
  hud.el.title.style.display = 'flex'; hud.el.hudRoot.style.display = 'none';
  applyRig(lighting, scene, renderer, 1, 0);
  turkey.position.set(0, 0, 60); farmer.position.set(-6.5, 0, 69);
  turkey.scale.setScalar(1.9);
}

let last = performance.now(), acc = 0, elapsed = 0;
const STEP = 1 / 120;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
  if (mode === 'run') {
    acc += dt;
    while (acc >= STEP) {
      stepSim(sim, input, STEP);
      input.left = input.right = input.jump = input.duck = false;
      acc -= STEP;
    }
    for (const ev of sim.events.splice(0)) {
      if (ev.type === 'stumble') { hud.showPopup('STUMBLE!', 'bad'); sfx.thud(); punchIn(camera); }
      if (ev.type === 'corn') sfx.corn();
      if (ev.type === 'golden') { hud.showPopup('GOLDEN CORN 2×', 'good'); sfx.corn(); }
      if (ev.type === 'jump') sfx.whoosh();
      if (ev.type === 'searching') hud.showPopup('HIDDEN! JED IS SEARCHING…', 'good');
      if (ev.type === 'spotted') { hud.showPopup('SPOTTED!', 'bad'); sfx.spotted(); }
      if (ev.type === 'caught') { sfx.sting(); mode = 'end'; showEnd(hud, sim, best); saveBest(); }
      if (ev.type === 'escaped') { sfx.fanfare(); mode = 'end'; showEnd(hud, sim, best); saveBest(); }
    }
    if (sim.nearMiss) hud.showPopup('CLOSE!', '');
    turkey.position.set(sim.laneFloat * 2.3 - 2.3, sim.y, sim.distance);
    farmer.position.set(turkey.position.x * 0.7, 0, sim.distance - sim.farmerGap);
    applyRig(lighting, scene, renderer, Math.min(2, phaseAt(sim.distance)), 0);
    lighting.sun.position.z = sim.distance - 10; lighting.sun.target.position.z = sim.distance + 10;
    lighting.sun.target.updateMatrixWorld();
    for (const m of obstacleMeshes) {
      const ref = m.userData.ob || m.userData.cornRef;
      m.visible = Math.abs(m.position.z - sim.distance) < 90 && !(ref && (ref.hit || ref.taken));
    }
    animateTurkey(turkey, elapsed, { y: 0, laneFloat: sim.laneFloat, duck: sim.duckT > 0 });
    animateFarmer(farmer, elapsed, sim.farmerState);
    updateCamera(camera, turkey.position, sim.speed / 27, dt, 'run');
    syncHud(hud, sim, GATE_DISTANCE);
  } else if (mode === 'staged' && staged) {
    animateTurkey(turkey, 2.4, staged.turkeyOpts);
    animateFarmer(farmer, staged.farmerT || 2.4, staged.farmerState);
    // frozen frame: camera already placed by scenes.js
  } else if (mode === 'title') {
    animateTurkey(turkey, elapsed * 0.4, { y: 0, laneFloat: 1, duck: false });
    camera.cam.position.set(1.6, 1.7, 54); camera.cam.lookAt(0, 1.5, 61);
  }
  hud.tick(dt);
  renderer.render(scene, camera.cam);
}
function saveBest() {
  if (Math.floor(sim.score) > best) localStorage.setItem('turkeyRunBest', String(Math.floor(sim.score)));
}
requestAnimationFrame(frame);
window.__turkeyRunReady = true;
