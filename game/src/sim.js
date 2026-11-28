// sim.js — pure game simulation: player physics, collisions, stumble/catch,
// the hide/search farmer brain, scoring. No Three, no DOM: Node-testable.
import {
  GRAVITY, JUMP_VELOCITY, DUCK_TIME, GATE_DISTANCE, STUMBLE_WINDOW,
  FARMER_START_GAP, FARMER_MIN_GAP, FARMER_MAX_GAP, FARMER_RECOVER_PER_SEC,
  FARMER_STUMBLE_COST, SEARCH_DURATION, speedAt, phaseAt,
} from './config.js';
import { generateTrack } from './spawner.js';

export function createSim(seed) {
  const chunks = generateTrack(seed, 30);
  const obstacles = [];
  const corns = [];
  for (const chunk of chunks) {
    const base = chunk.index * 100;
    for (const row of chunk.rows) {
      row.cells.forEach((kind, lane) => { if (kind) obstacles.push({ z: base + row.z, lane, kind, hit: false }); });
      row.corn.forEach((lane) => corns.push({ z: base + row.z, lane, golden: row.golden, taken: false }));
    }
  }
  return {
    state: 'run', // run | caught | escaped
    time: 0, distance: 0, speed: speedAt(0), score: 0,
    lane: 1, laneFloat: 1, y: 0, vy: 0, duckT: 0, grounded: true,
    corn: 0, combo: 1, comboT: 0, feathers: 3,
    farmerGap: FARMER_START_GAP, farmerState: 'CHASE', searchT: 0,
    stumbles: [], events: [], hidden: false, nearMiss: false,
    obstacles, corns, seed,
  };
}

function emit(sim, type, data) { sim.events.push(Object.assign({ type, t: sim.time }, data || {})); }

export function stepSim(sim, input, dt) {
  if (sim.state !== 'run') return sim;
  sim.time += dt;
  sim.nearMiss = false;
  // lane movement
  if (input.left) sim.lane = Math.max(0, sim.lane - 1);
  if (input.right) sim.lane = Math.min(2, sim.lane + 1);
  sim.laneFloat += (sim.lane - sim.laneFloat) * Math.min(1, dt / 0.15);
  // jump / duck
  if (input.jump && sim.grounded) { sim.vy = JUMP_VELOCITY; sim.grounded = false; emit(sim, 'jump'); }
  if (input.duck && sim.grounded) sim.duckT = DUCK_TIME;
  if (sim.duckT > 0) sim.duckT -= dt;
  if (!sim.grounded) {
    sim.vy += GRAVITY * dt; sim.y += sim.vy * dt;
    if (sim.y <= 0) { sim.y = 0; sim.vy = 0; sim.grounded = true; emit(sim, 'land'); }
  }
  sim.speed = speedAt(sim.distance);
  sim.distance += sim.speed * dt;
  sim.score += sim.speed * dt * 0.6 * sim.combo;
  if (sim.comboT > 0) { sim.comboT -= dt; if (sim.comboT <= 0) sim.combo = 1; }

  const ducking = sim.duckT > 0;
  const jumping = !sim.grounded && sim.y > 0.9;

  // hide check: ducking right behind a hay bale in our lane breaks line of sight
  sim.hidden = false;
  if (ducking && sim.farmerState === 'CHASE') {
    for (const ob of sim.obstacles) {
      if (ob.kind === 'hay' && ob.lane === sim.lane && ob.z > sim.distance && ob.z - sim.distance < 4.5) {
        sim.hidden = true; break;
      }
    }
    if (sim.hidden) {
      sim.farmerState = 'SEARCH'; sim.searchT = SEARCH_DURATION;
      emit(sim, 'hidden'); emit(sim, 'searching');
    }
  }
  // farmer brain
  if (sim.farmerState === 'SEARCH') {
    sim.searchT -= dt;
    sim.farmerGap = Math.min(FARMER_MAX_GAP, sim.farmerGap + 1.6 * dt); // Jed falls behind, looking around
    if (sim.searchT <= 0) { sim.farmerState = 'CHASE'; emit(sim, 'spotted'); }
  } else {
    sim.farmerGap = Math.min(FARMER_MAX_GAP, sim.farmerGap + FARMER_RECOVER_PER_SEC * dt);
  }

  // collisions (forgiving edges: only a tight z window counts)
  for (const ob of sim.obstacles) {
    if (ob.hit || ob.z < sim.distance - 1) continue;
    if (Math.abs(ob.z - sim.distance) > 0.7) {
      if (!ob.hit && ob.lane !== sim.lane && Math.abs(ob.z - sim.distance) < 1.6) sim.nearMiss = true;
      continue;
    }
    if (ob.lane !== sim.lane) { sim.nearMiss = true; continue; }
    const cleared =
      (ob.kind === 'hay' && jumping) || (ob.kind === 'fence' && jumping) ||
      (ob.kind === 'knife' && ducking);
    if (ob.kind === 'oven') { stumble(sim); ob.hit = true; }
    else if (!cleared) { stumble(sim); ob.hit = true; }
    else ob.hit = true;
  }
  // corn pickups
  for (const c of sim.corns) {
    if (c.taken || Math.abs(c.z - sim.distance) > 0.9 || c.lane !== sim.lane) continue;
    c.taken = true; sim.corn++;
    sim.combo = Math.min(3, sim.combo + 0.15); sim.comboT = 4;
    sim.score += c.golden ? 100 : 25;
    emit(sim, c.golden ? 'golden' : 'corn');
  }
  if (sim.distance >= GATE_DISTANCE) { sim.state = 'escaped'; emit(sim, 'escaped'); }
  return sim;
}

function stumble(sim) {
  sim.stumbles.push(sim.time);
  sim.stumbles = sim.stumbles.filter((t) => sim.time - t <= STUMBLE_WINDOW);
  sim.feathers = Math.max(0, 3 - sim.stumbles.length);
  sim.farmerGap = Math.max(FARMER_MIN_GAP, sim.farmerGap - FARMER_STUMBLE_COST);
  sim.combo = 1;
  emit(sim, 'stumble', { count: sim.stumbles.length });
  if (sim.stumbles.length >= 2 || sim.farmerGap <= FARMER_MIN_GAP + 0.01) {
    sim.state = 'caught'; emit(sim, 'caught');
  }
}

export function simSummary(sim) {
  return {
    state: sim.state, distance: Math.floor(sim.distance), score: Math.floor(sim.score),
    corn: sim.corn, phase: phaseAt(sim.distance), farmerState: sim.farmerState,
  };
}
