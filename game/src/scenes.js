import { showPopup, showEnd, hideTitle, getBest } from "./hud.js";

export function parseShot() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get("shot") || "", seed: parseInt(q.get("seed") || "20261127", 10) || 20261127 };
}
function baseRun(sim, distance, score, corn) {
  sim.status = "running"; sim.distance = distance; sim.score = score; sim.corn = corn;
  sim.phase = distance >= 1600 ? 3 : distance >= 800 ? 2 : 1;
  sim.speed = Math.min(27, 12 + distance * 0.00625);
  sim.time = 30;
}
export function applyShot(shot, api) {
  const sim = api.sim;
  if (!shot) return false;
  api.frozen = true;
  if (shot === "title") {
    sim.status = "title"; sim.distance = 40; sim.score = 0; sim.corn = 0; sim.phase = 1;
    api.camCtrl.mode = "title";
    api.farmerGapOverride = 9;
    // A returning player's card row: the title screen shows the farm's standing bests.
    const best = getBest(); best.score = 24750; best.distance = 1320; best.escapes = 1;
    api.setObstacles([
      { type: "haybale", lane: 0, z: 58, done: false },
      { type: "fence", lane: 2, z: 66, done: false },
    ]);
    api.setPickups([
      { kind: "corn", lane: 1, z: 52, y: 0.2, taken: false },
      { kind: "corn", lane: 1, z: 54, y: 0.2, taken: false },
      { kind: "golden", lane: 1, z: 56, y: 0.3, taken: false },
    ]);
    api.turkey.position.set(0, 0, 0); api.farmer.position.set(-1.4, 0, 5.5);
    return true;
  }
  if (shot === "cover") {
    hideTitle();
    baseRun(sim, 1050, 18450, 23);
    sim.lane = 1; sim.x = 0; sim.targetX = 0; sim.combo = 2; sim.farmerGap = 0.38;
    sim.stumbles = [29.8]; sim.y = 0.15;
    api.setObstacles([
      { type: "oven", lane: 2, z: 1060, done: false },
      { type: "fence", lane: 0, z: 1072, done: false },
      { type: "haybale", lane: 1, z: 1082, done: false },
    ]);
    api.setPickups([
      { kind: "corn", lane: 1, z: 1058, y: 0.2, taken: false },
      { kind: "corn", lane: 1, z: 1060, y: 0.2, taken: false },
      { kind: "golden", lane: 0, z: 1068, y: 0.3, taken: false },
    ]);
    api.camCtrl.mode = "run";
    api.farmerGapOverride = 2.7;
    api.farmerXShift = 1.05;
    return true;
  }
  if (shot === "nearmiss") {
    hideTitle();
    baseRun(sim, 1750, 31200, 41);
    sim.lane = 1; sim.x = 0; sim.targetX = 0; sim.ducking = true; sim.duckTimer = 0.4;
    sim.farmerGap = 0.18; sim.combo = 3; sim.goldenTimer = 4;
    api.setObstacles([
      { type: "knifegate", lane: 1, z: 1751.2, done: false },
      { type: "oven", lane: 2, z: 1757, done: false },
      { type: "oven", lane: 0, z: 1754.5, done: false },
    ]);
    api.setPickups([{ kind: "golden", lane: 1, z: 1762, y: 0.3, taken: false }]);
    api.camCtrl.mode = "run";
    api.farmerGapOverride = 3.1;
    api.farmerXShift = 1.05;
    showPopup("CLOSE!", "danger");
    setInterval(() => showPopup("CLOSE!", "danger"), 900);
    return true;
  }
  if (shot === "end") {
    hideTitle();
    // Caught at night in the Kitchen Yard — a different world from the dusk cover.
    baseRun(sim, 1740, 29800, 39);
    sim.status = "caught"; sim.farmerGap = 0; sim.stumbles = [29.2, 29.9];
    sim.lane = 0; sim.x = -2.35; sim.targetX = -2.35;
    api.setObstacles([
      { type: "oven", lane: 2, z: 1756, done: false },
      { type: "oven", lane: 0, z: 1766, done: false },
      { type: "fence", lane: 1, z: 1778, done: false },
    ]);
    api.setPickups([
      { kind: "corn", lane: 0, z: 1750, y: 0.2, taken: false },
      { kind: "golden", lane: 2, z: 1762, y: 0.3, taken: false },
    ]);
    api.camCtrl.mode = "end";
    api.farmerGapOverride = 2.6;
    api.farmerXShift = 1.5;
    setTimeout(() => showEnd(sim), 60);
    return true;
  }
  api.frozen = false;
  return false;
}
export function installHooks(api) {
  window.__TURKEY = {
    get status() { return api.sim.status; },
    get score() { return api.sim.score; },
    get distance() { return api.sim.distance; },
    get phase() { return api.sim.phase; },
    get staged() { return api.frozen === true; },
    start() { api.start(); },
    restart() { api.restart(); },
    stepFrames(n) {
      for (let i = 0; i < (n || 1); i++) api.stepOnce();
    },
  };
}
