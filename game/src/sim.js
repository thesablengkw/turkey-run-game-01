// sim.js — pure game simulation: player physics, collisions, the farmer
// chase, scoring and win/lose state. No THREE / DOM imports, fixed-timestep
// friendly, fully deterministic for a given seed and input script.

import {
  LANE_SWITCH_TIME, GRAVITY, JUMP_VELOCITY, JUMP_CUT_VELOCITY, COYOTE_TIME,
  JUMP_BUFFER_TIME, START_SPEED, TOP_SPEED, SPEED_RAMP_METRES, ESCAPE_DISTANCE,
  PHASES, FARMER_START_GAP, FARMER_MAX_GAP, FARMER_CATCH_GAP, STUMBLE_GAP_COST,
  STUMBLE_WINDOW, GAP_RECOVERY, CORN_SCORE, GOLDEN_WINDOW, CHUNK_LENGTH, SPAWN_AHEAD,
} from './config.js';
import { createRng } from './random.js';
import { generateChunk } from './spawner.js';

export function phaseAt(distance) {
  for (let i = 0; i < PHASES.length; i++) if (distance < PHASES[i].until) return i;
  return PHASES.length - 1;
}

export function speedAt(distance) {
  const t = Math.min(1, distance / SPEED_RAMP_METRES);
  return START_SPEED + (TOP_SPEED - START_SPEED) * t;
}

export function createSim(seed) {
  const rng = createRng(seed);
  const sim = {
    status: 'title', // title | run | paused | caught | escaped
    time: 0, distance: 0, score: 0, corn: 0, best: 0,
    lane: 1, laneFrom: 1, laneT: 1, // eased lane position (float)
    y: 0, vy: 0, grounded: true, coyote: 0, jumpBuffer: 0,
    ducking: false, duckT: 0,
    gap: FARMER_START_GAP, stumbles: [], shield: false,
    goldenUntil: -1, combo: 0, comboT: 0,
    obstacles: [], pickups: [], generatedUntil: 0,
    events: [], // {kind:'stumble'|'nearmiss'|'corn'|'golden'|'shield'|'caught'|'escaped'|'jump'|'land'}
    rngState: () => rng.state(),
  };
  sim._rng = rng;
  return sim;
}

function ensureTrack(sim) {
  while (sim.generatedUntil < sim.distance + SPAWN_AHEAD) {
    const chunk = generateChunk(sim._rng, sim.generatedUntil, phaseAt(sim.generatedUntil + CHUNK_LENGTH / 2));
    sim.obstacles.push(...chunk.obstacles);
    sim.pickups.push(...chunk.pickups);
    sim.generatedUntil = chunk.endZ;
  }
  const cut = sim.distance - 30;
  sim.obstacles = sim.obstacles.filter((o) => o.z > cut);
  sim.pickups = sim.pickups.filter((p) => p.z > cut && !p.taken);
}

export function startRun(sim) {
  sim.status = 'run';
  ensureTrack(sim);
}

export function queueAction(sim, action) {
  if (sim.status !== 'run') return;
  if (action === 'left' && sim.lane > 0) { sim.laneFrom = sim.laneT; sim.lane--; sim.laneT = 0; }
  else if (action === 'right' && sim.lane < 2) { sim.laneFrom = sim.laneT; sim.lane++; sim.laneT = 0; }
  else if (action === 'jump') sim.jumpBuffer = JUMP_BUFFER_TIME;
  else if (action === 'duck') { sim.ducking = true; sim.duckT = 0.55; if (!sim.grounded && sim.vy > JUMP_CUT_VELOCITY) sim.vy = JUMP_CUT_VELOCITY; if (!sim.grounded) sim.vy = Math.min(sim.vy, -16); }
}

function registerStumble(sim) {
  if (sim.shield) {
    sim.shield = false;
    sim.events.push({ kind: 'shield-block' });
    return;
  }
  sim.gap -= STUMBLE_GAP_COST;
  sim.stumbles.push(sim.time);
  sim.events.push({ kind: 'stumble' });
  const recent = sim.stumbles.filter((t) => sim.time - t <= STUMBLE_WINDOW);
  if (recent.length >= 2 || sim.gap <= FARMER_CATCH_GAP) return catchTurkey(sim);
}

function catchTurkey(sim) {
  sim.status = 'caught';
  sim.events.push({ kind: 'caught' });
}

export function stepSim(sim, dt) {
  if (sim.status !== 'run') return;
  sim.time += dt;
  const speed = speedAt(sim.distance);
  sim.distance += speed * dt;
  const golden = sim.time < sim.goldenUntil;
  sim.score += speed * dt * (golden ? 2 : 1);

  // Lane easing toward the target lane.
  sim.laneT = Math.min(1, sim.laneT + dt / LANE_SWITCH_TIME);
  const e = 1 - Math.pow(1 - sim.laneT, 3);
  sim.laneFloat = sim.laneFrom + (sim.lane - sim.laneFrom) * e;

  // Vertical physics with jump buffer + coyote time.
  sim.jumpBuffer = Math.max(0, sim.jumpBuffer - dt);
  sim.coyote = sim.grounded ? COYOTE_TIME : Math.max(0, sim.coyote - dt);
  if (sim.jumpBuffer > 0 && (sim.grounded || sim.coyote > 0)) {
    sim.vy = JUMP_VELOCITY; sim.grounded = false; sim.jumpBuffer = 0; sim.coyote = 0;
    sim.events.push({ kind: 'jump' });
  }
  if (!sim.grounded) {
    sim.vy += GRAVITY * dt;
    sim.y += sim.vy * dt;
    if (sim.y <= 0) { sim.y = 0; sim.vy = 0; sim.grounded = true; sim.events.push({ kind: 'land' }); }
  }
  if (sim.ducking) { sim.duckT -= dt; if (sim.duckT <= 0) sim.ducking = false; }

  // Farmer: gap recovers on clean running, tightens late in the run.
  sim.gap = Math.min(FARMER_MAX_GAP, sim.gap + GAP_RECOVERY * dt - (phaseAt(sim.distance) === 2 ? 0.12 * dt : 0));
  if (sim.gap <= FARMER_CATCH_GAP) return catchTurkey(sim);

  ensureTrack(sim);
  collide(sim);
  collect(sim);

  if (sim.comboT > 0) { sim.comboT -= dt; if (sim.comboT <= 0) sim.combo = 0; }
  if (sim.distance >= ESCAPE_DISTANCE && sim.status === 'run') {
    sim.status = 'escaped';
    sim.score += 500;
    sim.events.push({ kind: 'escaped' });
  }
  sim.best = Math.max(sim.best, Math.floor(sim.score));
}

function collide(sim) {
  const laneNow = Math.round(sim.laneFloat ?? sim.lane);
  for (const ob of sim.obstacles) {
    if (ob.passed || ob.hit) continue;
    const dz = ob.z - sim.distance;
    if (dz < -1.2) { // slipped past: near-miss credit when it was close
      ob.passed = true;
      if (ob.lane === laneNow && !ob.hit) sim.events.push({ kind: 'nearmiss' });
      continue;
    }
    if (Math.abs(dz) > 0.85 || ob.lane !== laneNow) continue;
    const cleared =
      (ob.type === 'hay' || ob.type === 'fence') ? sim.y > 0.62 :
      ob.type === 'knife' ? (sim.ducking && sim.y < 0.3) : false;
    if (!cleared) { ob.hit = true; registerStumble(sim); }
    else ob.passed = true;
  }
}

function collect(sim) {
  const laneNow = Math.round(sim.laneFloat ?? sim.lane);
  for (const p of sim.pickups) {
    if (p.taken || Math.abs(p.z - sim.distance) > 0.9 || p.lane !== laneNow) continue;
    if (Math.abs(sim.y + 0.55 - p.y) > 1.15) continue;
    p.taken = true;
    if (p.type === 'corn') {
      sim.corn++; sim.combo++; sim.comboT = 3;
      sim.score += CORN_SCORE * (sim.time < sim.goldenUntil ? 2 : 1) * (1 + Math.min(4, sim.combo) * 0.1);
      sim.events.push({ kind: 'corn' });
    } else if (p.type === 'golden') {
      sim.corn++; sim.goldenUntil = sim.time + GOLDEN_WINDOW;
      sim.score += CORN_SCORE * 4;
      sim.events.push({ kind: 'golden' });
    } else if (p.type === 'shield') {
      sim.shield = true;
      sim.events.push({ kind: 'shield' });
    }
  }
}

// Compact fingerprint of the whole state, for the determinism test.
export function fingerprint(sim) {
  const parts = [
    sim.status, sim.time.toFixed(4), sim.distance.toFixed(3), Math.floor(sim.score),
    sim.corn, sim.lane, (sim.laneFloat ?? 0).toFixed(3), sim.y.toFixed(3),
    sim.gap.toFixed(3), sim.stumbles.length, sim.obstacles.length, sim.rngState(),
  ];
  return parts.join('|');
}
