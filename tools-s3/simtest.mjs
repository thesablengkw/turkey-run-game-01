// simtest.mjs — Node self-tests for the pure sim/spawner (run: node tools-s3/simtest.mjs)
import { createSim, stepSim } from '../game/src/sim.js';
import { generateTrack, survivable } from '../game/src/spawner.js';
import { hashState } from '../game/src/random.js';
import { GATE_DISTANCE } from '../game/src/config.js';
let pass = 0, fail = 0;
const ok = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); cond ? pass++ : fail++; };

// 1. determinism: same seed + same inputs -> same state hash
function runHash(seed) {
  const sim = createSim(seed);
  for (let i = 0; i < 3000 && sim.state === 'run'; i++) {
    stepSim(sim, { jump: i % 97 === 0, duck: i % 131 === 0, left: i % 211 === 0, right: i % 173 === 0 }, 1 / 120);
  }
  return hashState(JSON.stringify([sim.distance.toFixed(3), sim.score.toFixed(2), sim.corn, sim.state]));
}
ok('determinism same-seed hash', runHash(7) === runHash(7) && runHash(7) !== runHash(8));

// 2. spawner solvability: >=1500 chunks, 0 unsolvable
let total = 0, bad = 0;
for (let s = 1; s <= 60; s++) for (const ch of generateTrack(s, 30)) { total++; if (!survivable(ch)) bad++; }
ok('spawner solvability ' + total + ' chunks, ' + bad + ' unsolvable', total >= 1500 && bad === 0);

// 3. scripted bot reaches Freedom Gate = ESCAPED reachable.
// Bot policy per tick: look at nearest obstacle ahead; oven -> change lane to a
// free lane; hay/fence -> jump in time; knife -> duck in time.
function botRun(seed) {
  const sim = createSim(seed);
  const dt = 1 / 120;
  for (let i = 0; i < 120 * 400 && sim.state === 'run'; i++) {
    const input = {};
    let nearest = null;
    for (const ob of sim.obstacles) {
      if (ob.lane !== sim.lane) continue;
      const dz = ob.z - sim.distance;
      if (dz > 0 && dz < 9 && (!nearest || dz < nearest.dz)) nearest = { ...ob, dz };
    }
    if (nearest) {
      if (nearest.kind === 'oven') {
        const free = [0, 1, 2].find((l) => !sim.obstacles.some((o) => o.lane === l && Math.abs(o.z - nearest.z) < 1.5));
        if (free !== undefined && nearest.dz < 6) { if (free < sim.lane) input.left = true; if (free > sim.lane) input.right = true; }
      } else if (nearest.kind === 'knife') { if (nearest.dz < sim.speed * 0.3) input.duck = true; }
      else if (nearest.dz < sim.speed * 0.36 && nearest.dz > sim.speed * 0.12) input.jump = true;
    }
    // hide opportunity is optional for the bot; pure dodge must suffice
    stepSim(sim, input, dt);
  }
  return sim;
}
let escaped = 0;
for (const s of [7, 11, 23]) { const r = botRun(s); console.log('  bot seed', s, r.state, Math.floor(r.distance)); if (r.state === 'escaped') escaped++; }
ok('bot reaches Freedom Gate (ESCAPED reachable)', escaped >= 1);

// 4. idle turkey gets CAUGHT
{
  const sim = createSim(7);
  for (let i = 0; i < 120 * 120 && sim.state === 'run'; i++) stepSim(sim, {}, 1 / 120);
  ok('idle turkey CAUGHT (state=' + sim.state + ' dist=' + Math.floor(sim.distance) + ')', sim.state === 'caught');
}
// 5. gate distance sane
ok('gate distance ' + GATE_DISTANCE, GATE_DISTANCE > 0);
console.log('RESULT', pass, 'pass', fail, 'fail');
process.exit(fail ? 1 : 0);
