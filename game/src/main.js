// main.js — boot, fixed-timestep loop (120 Hz sim decoupled from render),
// input wiring, event reactions (audio / HUD popups / camera), and the
// title -> run -> end -> restart state flow.

import * as THREE from 'three';
import { LANES, FIXED_STEP } from './config.js';
import { createSim, startRun, stepSim, queueAction, phaseAt } from './sim.js';
import { createRng } from './random.js';
import { createWorld } from './world.js';
import { buildTurkey, animateTurkey } from './turkey.js';
import { buildFarmer, animateFarmer } from './farmer.js';
import { createHazardView } from './hazards.js';
import { createRig, setMood } from './lighting.js';
import { createCamera } from './camera.js';
import { createHud } from './hud.js';
import { createAudio } from './audio.js';
import { shotName, shotSeed, stageShot, installHooks } from './scenes.js';

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const rig = createRig(scene, renderer);
const world = createWorld(scene);
const turkey = buildTurkey();
scene.add(turkey.root);
const farmer = buildFarmer();
farmer.root.scale.setScalar(1.12);
scene.add(farmer.root);
const hazardView = createHazardView(scene);
const cameraCtl = createCamera();
const audio = createAudio();

const shot = shotName();
let seed = shot ? shotSeed() : (Date.now() % 100000) + 1;
let sim = createSim(seed);
let paused = false;
let staged = null;
let endedShown = false;

const hud = createHud({
  onStart: () => startGame(),
  onRestart: () => restartGame(),
});

function laneX(simRef) {
  const lf = simRef.laneFloat ?? simRef.lane;
  const lo = Math.max(0, Math.min(2, Math.floor(lf)));
  const hi = Math.max(0, Math.min(2, Math.ceil(lf)));
  return LANES[lo] + (LANES[hi] - LANES[lo]) * (lf - lo);
}

function startGame() {
  audio.ensure();
  if (sim.status === 'title') {
    startRun(sim);
    turkey.root.rotation.y = Math.PI; // tail fan to the camera while running
    hud.showRun();
    cameraCtl.setMode('run');
    audio.gobble();
  }
}

function restartGame() {
  seed = (Date.now() % 100000) + 1;
  sim = createSim(seed);
  endedShown = false;
  world.track.visible = true;
  world.endKitchen.visible = false;
  world.endGate.visible = false;
  turkey.root.position.set(0, 0, 0);
  turkey.root.rotation.set(0, Math.PI, 0);
  turkey.root.scale.setScalar(1);
  farmer.root.rotation.set(0, 0, 0);
  hazardView.clear();
  startRun(sim);
  hud.showRun();
  cameraCtl.setMode('run');
  audio.gobble();
}

function showEnd() {
  endedShown = true;
  cameraCtl.setMode('end');
  if (sim.status === 'caught') {
    world.track.visible = false;
    world.endKitchen.visible = true;
    turkey.root.position.set(-0.7, 0, -0.4);
    turkey.root.rotation.y = 0.35;
    turkey.root.scale.setScalar(1.25);
    farmer.root.position.set(1.85, 0, -2.4);
    farmer.root.rotation.y = -0.2;
    farmer.lampLight.intensity = 10;
    audio.sting();
  } else {
    world.endGate.visible = true;
    audio.fanfare();
  }
  hud.showEnd(sim);
}

function handleEvents() {
  for (const ev of sim.events) {
    if (ev.kind === 'stumble') { audio.stumble(); cameraCtl.addShake(0.7); cameraCtl.punchIn(); hud.popup('STUMBLE!', 'popup-bad'); }
    else if (ev.kind === 'shield-block') { audio.shieldBlock(); hud.popup('HAY SHIELD SAVED YOU!', 'popup-good'); }
    else if (ev.kind === 'nearmiss') { audio.whoosh(); hud.popup('CLOSE!', 'popup-close'); }
    else if (ev.kind === 'corn') audio.coin();
    else if (ev.kind === 'golden') { audio.golden(); hud.popup('GOLDEN CORN 2x!', 'popup-good'); }
    else if (ev.kind === 'shield') { audio.shieldUp(); hud.popup('HAY SHIELD!', 'popup-good'); }
    else if (ev.kind === 'jump') audio.whoosh();
    else if (ev.kind === 'land') audio.land();
  }
  sim.events.length = 0;
}

function moodFor(distance) {
  if (distance < 760) return 0;
  if (distance < 840) return (distance - 760) / 80;
  if (distance < 1560) return 1;
  if (distance < 1640) return 1 + (distance - 1560) / 80;
  return 2;
}

let last = performance.now();
let accumulator = 0;
let elapsed = 0;

function stepFrames(n) {
  for (let i = 0; i < n; i++) stepSim(sim, FIXED_STEP);
  handleEvents();
  renderFrame(1 / 60);
}

function renderFrame(dt) {
  elapsed += dt;
  const t = elapsed;
  if (!staged || !staged.farmerFixed) {
    if (sim.status === 'run' || sim.status === 'title') {
      farmer.root.position.set(laneX(sim) * 0.75, 0, sim.status === 'run' ? 1.0 - sim.gap * 0.35 : -9);
      farmer.root.rotation.y = sim.status === 'run' ? Math.PI : 0; // back to camera while chasing
    }
  }
  if (!staged) {
    turkey.root.position.x = laneX(sim);
    turkey.root.position.y = 0;
  }
  const farmerMode = staged ? staged.farmerMode : (sim.status === 'run' ? 'chase' : sim.status === 'caught' ? 'stand' : 'idle');
  const turkeyPose = staged?.turkeyPose || (sim.status === 'caught' ? 'caught' : sim.status === 'title' ? 'title' : sim.status === 'escaped' ? 'escaped' : 'run');
  animateTurkey(turkey, sim, turkeyPose, t);
  animateFarmer(farmer, t, farmerMode);
  const mood = staged ? staged.mood : (sim.status === 'escaped' ? 1 : moodFor(sim.distance));
  setMood(rig, scene, renderer, mood);
  farmer.lampLight.intensity = staged?.farmerFixed && sim.status === 'caught' ? 7 : (mood >= 1.6 ? 26 : mood >= 0.6 ? 5 : 0);
  hazardView.sync(sim, t);
  world.update(sim, t);
  cameraCtl.update(dt, sim, turkey.root.position, t);
  renderer.render(scene, cameraCtl.cam);
}

function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.25, (now - last) / 1000); // clamp: below ~4 fps the sim would otherwise slow-motion instead of keeping real-time pace
  last = now;
  if (!shot && !paused && sim.status === 'run') {
    accumulator += dt;
    while (accumulator >= FIXED_STEP) {
      stepSim(sim, FIXED_STEP);
      accumulator -= FIXED_STEP;
    }
    handleEvents();
    hud.update(sim);
    if ((sim.status === 'caught' || sim.status === 'escaped') && !endedShown) showEnd();
  }
  renderFrame(dt);
}

// Input: keyboard + mouse.
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
};
window.addEventListener('keydown', (e) => {
  audio.ensure();
  if (e.code === 'KeyP' && sim.status === 'run') {
    paused = !paused;
    hud.setPaused(paused);
    return;
  }
  if (e.code === 'Enter') {
    if (sim.status === 'title') startGame();
    else if (sim.status === 'caught' || sim.status === 'escaped') restartGame();
    return;
  }
  const action = KEYMAP[e.code];
  if (action) {
    e.preventDefault();
    if (sim.status === 'title' && (action === 'jump')) { startGame(); return; }
    if (action === 'duck') audio.duck();
    queueAction(sim, action);
  }
});
canvas.addEventListener('pointerdown', () => {
  audio.ensure();
  if (sim.status === 'title') startGame();
  else if (sim.status === 'caught' || sim.status === 'escaped') restartGame();
});
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  cameraCtl.cam.aspect = window.innerWidth / window.innerHeight;
  cameraCtl.cam.updateProjectionMatrix();
});

// Boot: staged shot or live title screen.
if (shot) {
  staged = stageShot(shot, { sim, world, farmer, turkey, cameraCtl, hud });
  if (staged?.exposure) rig.exposureMul = staged.exposure;
  if (shot === 'title') sim.distance = 30;
} else {
  hud.showTitle();
  cameraCtl.setMode('title');
  farmer.root.position.set(-5.6, 0, -8.5);
}
installHooks({
  getSim: () => sim,
  start: () => startGame(),
  restart: () => restartGame(),
  stepFrames,
});
requestAnimationFrame(loop);
