import * as THREE from "../vendor/three.module.min.js";
import { createSim, stepSim } from "./sim.js";
import { generateChunk } from "./spawner.js";
import { createRng } from "./random.js";
import { CHUNK_LENGTH, LANES } from "./config.js";
import { buildTurkey, animateTurkey } from "./turkey.js";
import { buildFarmer, animateFarmer } from "./farmer.js";
import { buildWorld, syncWorld } from "./world.js";
import { setupRenderer, createLighting, updateLighting } from "./lighting.js";
import { createCamera, updateCamera, punchShake } from "./camera.js";
import { syncHud, showPopup, showTitle, hideTitle, showEnd, hideEnd } from "./hud.js";
import { sfx, initAudio, startBassline, stopBassline } from "./audio.js";
import { parseShot, applyShot, installHooks } from "./scenes.js";

const canvas = document.getElementById("game-canvas");
const renderer = setupRenderer(THREE, canvas);
const scene = new THREE.Scene();
const lighting = createLighting(THREE, scene);
const camCtrl = createCamera(THREE);
const { shot, seed } = parseShot();
const rng = createRng(seed);
const world = buildWorld(THREE, scene, seed);
const turkey = buildTurkey(THREE); turkey.position.set(0, 0, 0); turkey.scale.setScalar(1.12); turkey.userData.baseScale = 1.12; scene.add(turkey);
const farmer = buildFarmer(THREE, { withLight: false }); farmer.scale.setScalar(0.98); scene.add(farmer);

let sim = createSim();
let obstacles = [];
let pickups = [];
let nextChunkAt = 0;
let paused = false;
let wasGrounded = true;
let prevStumbleCount = 0;

function ensureChunks() {
  while (nextChunkAt < sim.distance + 220) {
    const chunk = generateChunk(rng, nextChunkAt);
    obstacles.push(...chunk.obstacles); pickups.push(...chunk.pickups);
    nextChunkAt += CHUNK_LENGTH;
  }
  obstacles = obstacles.filter((o) => o.z > sim.distance - 12);
  pickups = pickups.filter((p) => p.z > sim.distance - 12 && !p.taken);
}
ensureChunks();

const api = {
  sim, camCtrl, turkey, farmer, frozen: false, farmerGapOverride: null,
  setObstacles(list) { obstacles = list.slice(); },
  setPickups(list) { pickups = list.slice(); },
  start, restart,
  stepOnce() { stepSim(sim, 1 / 60, {}, obstacles, pickups); },
};
function start() {
  initAudio(); hideTitle(); hideEnd();
  sim.status = "running"; api.frozen = false; camCtrl.mode = "run";
  sfx.gobble(); startBassline();
}
function restart() {
  const fresh = createSim();
  Object.assign(sim, fresh);
  obstacles = []; pickups = []; nextChunkAt = 0;
  ensureChunks();
  api.sim = sim; prevStumbleCount = 0;
  hideEnd(); hideTitle(); api.frozen = false; camCtrl.mode = "run";
  sim.status = "running"; sfx.gobble(); startBassline();
}
api.start = start; api.restart = restart;

document.getElementById("btn-run").addEventListener("click", start);
document.getElementById("btn-restart").addEventListener("click", restart);
document.getElementById("btn-how").addEventListener("click", () => {
  const h = document.getElementById("how-text"); h.style.display = h.style.display === "block" ? "none" : "block";
});

const queued = { left: false, right: false, jump: false, duck: false };
let duckHeld = false;
window.addEventListener("keydown", (e) => {
  initAudio();
  if (e.code === "ArrowLeft" || e.code === "KeyA") queued.left = true;
  else if (e.code === "ArrowRight" || e.code === "KeyD") queued.right = true;
  else if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") { queued.jump = true; e.preventDefault(); }
  else if (e.code === "ArrowDown" || e.code === "KeyS") duckHeld = true;
  else if (e.code === "KeyP") paused = !paused;
  else if (e.code === "Enter") { if (sim.status === "title") start(); else if (sim.status === "caught" || sim.status === "escaped") restart(); }
});
window.addEventListener("keyup", (e) => { if (e.code === "ArrowDown" || e.code === "KeyS") duckHeld = false; });
canvas.addEventListener("pointerdown", (e) => {
  initAudio();
  if (sim.status !== "running") return;
  const x = e.clientX / Math.max(1, window.innerWidth);
  if (x < 0.33) queued.left = true;
  else if (x > 0.66) queued.right = true;
  else queued.jump = true;
});
function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camCtrl.cam.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  camCtrl.cam.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const staged = applyShot(shot, api);
if (!staged) showTitle();
installHooks(api);
if (shot === "title") showTitle();

let last = performance.now();
let acc = 0;
const STEP = 1 / 120;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (!paused && !api.frozen && sim.status === "running") {
    acc += dt;
    while (acc >= STEP) {
      const input = { left: queued.left, right: queued.right, jump: queued.jump, duck: duckHeld };
      queued.left = queued.right = queued.jump = false;
      const beforeY = sim.y;
      void beforeY;
      stepSim(sim, STEP, input, obstacles, pickups);
      acc -= STEP;
      if (sim.status !== "running") break;
    }
    ensureChunks();
    if (sim.nearMiss) { punchShake(camCtrl, 0.35); sfx.whoosh(); showPopup("CLOSE!"); sim.nearMiss = false; }
    if (sim.stumbles.length > prevStumbleCount) {
      prevStumbleCount = sim.stumbles.length;
      punchShake(camCtrl, 0.9); sfx.thud(); showPopup("STUMBLE!", "danger");
    }
    if (!wasGrounded && sim.grounded) punchShake(camCtrl, 0.18);
    wasGrounded = sim.grounded;
    if (sim.lastEvent === "golden") { sfx.chime(); showPopup("GOLDEN CORN 2x"); sim.lastEvent = ""; }
    else if (sim.lastEvent === "corn") { sfx.coin(); sim.lastEvent = ""; }
    else if (sim.lastEvent === "shield") { showPopup("SHIELD SAVED YOU!"); sim.lastEvent = ""; }
    if (sim.status === "caught") { sfx.sting(); stopBassline(); showEnd(sim); camCtrl.mode = "end"; }
    if (sim.status === "escaped") { sfx.chime(); stopBassline(); showEnd(sim); }
  }
  turkey.position.x = sim.x;
  turkey.position.y = sim.y;
  animateTurkey(turkey, t, sim);
  const gapDist = api.farmerGapOverride !== null && api.farmerGapOverride !== undefined ? api.farmerGapOverride : 2 + (1 - sim.farmerGap) * -1.4 + sim.farmerGap * 2.2;
  farmer.position.set(sim.x * 0.85 + 1.15 + (api.farmerXShift || 0), 0, turkey.position.z + Math.max(1.1, gapDist));
  farmer.rotation.y = Math.PI;
  turkey.rotation.y = Math.PI;
  animateFarmer(farmer, t, sim);
  syncWorld(world, sim, obstacles, pickups, 0);
  let ovenPos = null;
  for (const o of obstacles) if (o.type === "oven" && o.z - sim.distance > 0 && o.z - sim.distance < 20) { ovenPos = { x: LANES[o.lane], z: -(o.z - sim.distance) }; break; }
  updateLighting(THREE, scene, lighting, sim.phase, api.frozen ? 5 : dt, { x: 0, y: 0, z: 0 }, ovenPos);
  updateCamera(camCtrl, dt, { x: sim.x, y: sim.y, z: 0 }, sim, farmer.position);
  syncHud(sim);
  renderer.render(scene, camCtrl.cam);
}
requestAnimationFrame(frame);
