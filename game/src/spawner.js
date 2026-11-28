// spawner.js — pure chunk generator with a path-search solvability proof.
// A chunk is ~100 m of rows. Each row may hold obstacles and pickups.
// Before a chunk is accepted, a breadth-first search over (lane, posture)
// states must find a survivable line through every row; otherwise the chunk
// is regenerated, and as a last resort an empty chunk is emitted.
// No THREE / DOM imports: this module is unit-testable in plain Node.

import { CHUNK_LENGTH } from './config.js';

export const OBSTACLE_TYPES = ['hay', 'fence', 'knife', 'oven'];
// hay/fence are cleared by jumping, knife by ducking, oven never (lane change).
const CLEAR_MODE = { hay: 'air', fence: 'air', knife: 'duck', oven: 'none' };

function rowIsSurvivable(row, lane, mode) {
  for (const ob of row.obstacles) {
    if (ob.lane !== lane) continue;
    if (CLEAR_MODE[ob.type] !== mode) return false;
  }
  return true;
}

// Breadth-first path search: states are (lane, mode) at each row boundary.
// A jump keeps the turkey airborne for the row it starts on and the next one.
export function proveSolvable(rows) {
  // state key: lane * 4 + modeCode (0 ground, 1 duck, 2 air-first, 3 air-second)
  let frontier = new Set([1 * 4 + 0, 1 * 4 + 1, 1 * 4 + 2]); // start centre lane
  for (const row of rows) {
    const next = new Set();
    for (const key of frontier) {
      const lane = Math.floor(key / 4);
      const modeCode = key % 4;
      for (let dl = -1; dl <= 1; dl++) {
        const nl = lane + dl;
        if (nl < 0 || nl > 2) continue;
        // choose this row's posture
        const options = [];
        if (modeCode === 2) options.push(['air', 3]); // jump continues
        else if (modeCode === 3) options.push(['ground', 0], ['duck', 1]); // landed
        else options.push(['ground', 0], ['duck', 1], ['air', 2]); // fresh jump
        for (const [mode, nextCode] of options) {
          if (rowIsSurvivable(row, nl, mode)) next.add(nl * 4 + nextCode);
        }
      }
    }
    if (next.size === 0) return false;
    frontier = next;
  }
  return true;
}

function buildRows(rng, phase, density) {
  const rows = [];
  const rowCount = 9 + Math.floor(rng.next() * 3); // 9-11 rows per chunk
  const spacing = CHUNK_LENGTH / rowCount;
  for (let i = 0; i < rowCount; i++) {
    const row = { dz: 12 + i * spacing + rng.range(-1.5, 1.5), obstacles: [], pickups: [] };
    if (rng.next() < density) {
      const blocked = new Set();
      const nObs = rng.chance(0.3 + phase * 0.12) ? 2 : 1;
      for (let k = 0; k < nObs; k++) {
        const lane = rng.int(0, 2);
        if (blocked.has(lane)) continue;
        blocked.add(lane);
        let type = rng.pick(OBSTACLE_TYPES);
        if (phase === 0 && type === 'oven') type = 'hay'; // ovens arrive later
        if (phase === 0 && type === 'knife') type = 'fence';
        row.obstacles.push({ lane, type });
      }
      // A full-width threat row: every lane blocked, but all clearable one way.
      if (phase >= 1 && rng.chance(0.14)) {
        const type = rng.chance(0.5) ? 'fence' : 'knife';
        row.obstacles = [0, 1, 2].map((lane) => ({ lane, type }));
      }
    }
    // Pickups: a short corn trail, sometimes arcing over a jump.
    if (rng.chance(0.55)) {
      const lane = rng.int(0, 2);
      const arc = rng.chance(0.3);
      for (let k = 0; k < 3; k++) {
        row.pickups.push({ lane, dz: row.dz + k * 2.2, type: 'corn', y: arc ? 0.7 + Math.sin((k / 2) * Math.PI) * 0.8 : 0.55 });
      }
    }
    if (rng.chance(0.07)) row.pickups.push({ lane: rng.int(0, 2), dz: row.dz + 3, type: 'golden', y: 0.8 });
    if (rng.chance(0.05)) row.pickups.push({ lane: rng.int(0, 2), dz: row.dz + 5, type: 'shield', y: 0.6 });
    rows.push(row);
  }
  return rows;
}

// Generate one chunk starting at absolute distance startZ. Returns flat lists
// of obstacles / pickups with absolute z positions.
export function generateChunk(rng, startZ, phase) {
  const density = 0.45 + phase * 0.16;
  for (let attempt = 0; attempt < 24; attempt++) {
    const rows = buildRows(rng, phase, density);
    if (proveSolvable(rows)) return flatten(rows, startZ);
  }
  return flatten([], startZ); // empty chunk is trivially solvable
}

function flatten(rows, startZ) {
  const obstacles = [];
  const pickups = [];
  for (const row of rows) {
    for (const ob of row.obstacles) obstacles.push({ z: startZ + row.dz, lane: ob.lane, type: ob.type, hit: false, passed: false });
    for (const p of row.pickups) pickups.push({ z: startZ + p.dz, lane: p.lane, type: p.type, y: p.y, taken: false });
  }
  obstacles.sort((a, b) => a.z - b.z);
  pickups.sort((a, b) => a.z - b.z);
  return { obstacles, pickups, endZ: startZ + CHUNK_LENGTH };
}
