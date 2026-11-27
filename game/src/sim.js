import { LANES, GRAVITY, JUMP_VELOCITY, DUCK_DURATION, STUMBLE_WINDOW_MS, MAX_STUMBLES_IN_WINDOW, ESCAPE_DISTANCE, COYOTE_SECONDS, JUMP_BUFFER_SECONDS, phaseFor, speedFor } from "./config.js";

export function createSim() {
  return {
    status: "title", lane: 1, x: LANES[1], targetX: LANES[1],
    y: 0, vy: 0, grounded: true, coyote: 0, jumpBuffer: 0,
    duckTimer: 0, ducking: false, distance: 0, speed: 0,
    score: 0, corn: 0, combo: 1, goldenTimer: 0, shield: false,
    stumbles: [], phase: 1, time: 0, farmerGap: 1,
    invulnTimer: 0, nearMiss: false, lastEvent: "",
  };
}

function pruneStumbles(s) {
  const cutoff = s.time * 1000 - STUMBLE_WINDOW_MS;
  s.stumbles = s.stumbles.filter((t) => t * 1000 >= cutoff);
}

export function registerStumble(s) {
  if (s.invulnTimer > 0) return "ignored";
  if (s.shield) {
    s.shield = false; s.invulnTimer = 1; s.lastEvent = "shield";
    return "shield";
  }
  pruneStumbles(s);
  s.stumbles.push(s.time);
  s.farmerGap = Math.max(0, s.farmerGap - 0.55);
  s.invulnTimer = 1;
  s.combo = 1;
  s.lastEvent = "stumble";
  if (s.stumbles.length >= MAX_STUMBLES_IN_WINDOW) {
    s.status = "caught"; s.lastEvent = "caught";
  }
  return s.lastEvent;
}

function obstacleHits(s, o) {
  if (o.done) return false;
  const dz = o.z - s.distance;
  if (dz < -0.7 || dz > 0.7) return false;
  if (o.lane !== s.lane && Math.abs(LANES[o.lane] - s.x) > 1.1) return false;
  if (o.lane !== s.lane) return false;
  const shrink = 0.18;
  if (Math.abs(dz) > 0.7 - shrink) return false;
  if (o.type === "oven") return true;
  if (o.type === "haybale") return s.y < 0.65;
  if (o.type === "fence") return s.y < 0.85;
  if (o.type === "knifegate") return !s.ducking && s.y < 1.2;
  return false;
}

export function stepSim(s, dt, input, obstacles, pickups) {
  if (s.status !== "running") return s;
  const inp = input || {};
  s.time += dt;
  s.nearMiss = false;
  if (inp.left) { s.lane = Math.max(0, s.lane - 1); }
  if (inp.right) { s.lane = Math.min(2, s.lane + 1); }
  s.targetX = LANES[s.lane];
  const ease = Math.min(1, dt / 0.15);
  s.x += (s.targetX - s.x) * Math.min(1, ease * 1.9);

  if (inp.jump) s.jumpBuffer = JUMP_BUFFER_SECONDS;
  else s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
  if (s.grounded) s.coyote = COYOTE_SECONDS;
  else s.coyote = Math.max(0, s.coyote - dt);
  if (s.jumpBuffer > 0 && (s.grounded || s.coyote > 0)) {
    s.vy = JUMP_VELOCITY; s.grounded = false; s.jumpBuffer = 0; s.coyote = 0; s.duckTimer = 0; s.ducking = false;
  }
  if (inp.duck) {
    if (!s.grounded) { s.vy = Math.min(s.vy, -22); }
    else { s.duckTimer = DUCK_DURATION; }
  }
  if (s.duckTimer > 0) { s.duckTimer -= dt; s.ducking = true; }
  else s.ducking = false;

  if (!s.grounded || s.y > 0) {
    s.vy += GRAVITY * dt * (inp.duck && !s.grounded ? 1.6 : 1);
    s.y += s.vy * dt;
    if (s.y <= 0) { s.y = 0; s.vy = 0; s.grounded = true; s.lastEvent = "land"; }
    else s.grounded = false;
  }

  s.speed = speedFor(s.distance);
  s.distance += s.speed * dt;
  s.phase = phaseFor(s.distance);
  if (s.goldenTimer > 0) s.goldenTimer = Math.max(0, s.goldenTimer - dt);
  if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
  pruneStumbles(s);
  s.farmerGap = Math.min(1, s.farmerGap + dt * 0.045);
  const mult = (s.goldenTimer > 0 ? 2 : 1) * s.combo;
  s.score += s.speed * dt * 1.6 * mult;

  if (obstacles) {
    for (const o of obstacles) {
      if (!o.done && o.z < s.distance - 1 && o.lane === s.lane) {
        o.done = true;
        const cleared = (o.type === "haybale" || o.type === "fence") ? s.y >= 0.4 : o.type === "knifegate" ? s.ducking : true;
        if (cleared && o.z > s.distance - 3) { s.nearMiss = true; s.score += 15 * mult; }
        continue;
      }
      if (obstacleHits(s, o)) {
        o.done = true;
        registerStumble(s);
        if (s.status !== "running") return s;
      }
    }
  }
  if (pickups) {
    for (const p of pickups) {
      if (p.taken) continue;
      const dz = p.z - s.distance;
      if (dz < -0.8 || dz > 0.8) continue;
      if (p.lane !== s.lane) continue;
      const py = p.y || 0;
      if (Math.abs(py - s.y) > 1.1 && !(py < 0.6 && s.y < 1.1)) continue;
      p.taken = true;
      if (p.kind === "shield") { s.shield = true; s.lastEvent = "shieldPickup"; }
      else if (p.kind === "golden") { s.goldenTimer = 8; s.corn += 1; s.score += 100 * mult; s.lastEvent = "golden"; }
      else { s.corn += 1; s.combo = Math.min(5, s.combo + 0.25); s.score += 50 * mult; s.lastEvent = "corn"; }
    }
  }
  if (s.distance >= ESCAPE_DISTANCE) { s.status = "escaped"; s.lastEvent = "escaped"; }
  return s;
}
