// spawner.js — chunk generator with a path-search solvability proof per chunk.
// Pure module: no Three, no DOM. A chunk is only emitted once a survivable
// (lane x action) line through it has been found by breadth-first search.
import { makeRng, rngInt } from './random.js';
import { LANE_COUNT } from './config.js';

export const OBSTACLE_TYPES = ['hay', 'fence', 'knife', 'oven'];
// action needed to survive each type when staying in its lane
const NEEDED = { hay: 'jump', fence: 'jump', knife: 'duck', oven: 'move' };

export function survivable(chunk) {
  // BFS over rows; state = lane. From a lane you may stay or step one lane,
  // and you may jump or duck in place. An oven lane is never survivable in place.
  let reachable = new Set([1]);
  for (const row of chunk.rows) {
    const next = new Set();
    for (const lane of reachable) {
      for (const nl of [lane - 1, lane, lane + 1]) {
        if (nl < 0 || nl >= LANE_COUNT) continue;
        const hit = row.cells[nl];
        if (!hit) { next.add(nl); continue; }
        if (hit === 'oven') continue;               // full block: must not be here
        if (NEEDED[hit]) next.add(nl);               // jump/duck clears hay, fence, knife
      }
    }
    if (next.size === 0) return false;
    reachable = next;
  }
  return true;
}

export function generateChunk(rng, chunkIndex, density) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const rows = [];
    const rowCount = rngInt(rng, 3, 5);
    let z = 12;
    for (let r = 0; r < rowCount; r++) {
      const cells = [null, null, null];
      const blocked = rng() < density ? rngInt(rng, 1, 2) : 0;
      const lanes = [0, 1, 2].sort(() => rng() - 0.5);
      for (let b = 0; b < blocked; b++) {
        const kind = OBSTACLE_TYPES[rngInt(rng, 0, OBSTACLE_TYPES.length - 1)];
        cells[lanes[b]] = kind;
      }
      const corn = [];
      for (let l = 0; l < LANE_COUNT; l++) if (!cells[l] && rng() < 0.4) corn.push(l);
      rows.push({ z, cells, corn, golden: rng() < 0.08 });
      z += rngInt(rng, 14, 22);
    }
    const chunk = { index: chunkIndex, rows };
    if (survivable(chunk)) return chunk;
  }
  return { index: chunkIndex, rows: [{ z: 20, cells: [null, null, null], corn: [1], golden: false }] };
}

export function generateTrack(seed, chunkCount) {
  const rng = makeRng(seed);
  const chunks = [];
  for (let i = 0; i < chunkCount; i++) {
    const density = Math.min(0.95, 0.45 + i * 0.02);
    chunks.push(generateChunk(rng, i, density));
  }
  return chunks;
}
