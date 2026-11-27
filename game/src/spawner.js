import { createRng } from "./random.js";
import { CHUNK_LENGTH, difficultyFor } from "./config.js";

const TYPES = ["haybale", "fence", "knifegate", "oven"];

export function isSolvable(rows) {
  let reachable = new Set([1]);
  let prevZ = -Infinity;
  for (const row of rows) {
    const next = new Set();
    for (const lane of reachable) {
      for (let nl = Math.max(0, lane - 1); nl <= Math.min(2, lane + 1); nl++) {
        const blockers = row.obstacles.filter((o) => o.lane === nl);
        let ok = true;
        let need = null;
        for (const b of blockers) {
          if (b.type === "oven") { ok = false; break; }
          if (need && need !== b.type) {
            const aJump = need === "haybale" || need === "fence";
            const bJump = b.type === "haybale" || b.type === "fence";
            if (aJump !== bJump) { ok = false; break; }
          }
          need = b.type;
        }
        if (ok) next.add(nl);
      }
    }
    void prevZ; prevZ = row.z;
    reachable = next;
    if (reachable.size === 0) return false;
  }
  return true;
}

function buildChunk(rng, start, densityScale) {
  const diff = difficultyFor(start);
  const obstacles = [];
  const pickups = [];
  const rows = [];
  let z = start + 12;
  const end = start + CHUNK_LENGTH;
  while (z < end - 8) {
    const row = { z, obstacles: [] };
    const count = rng.chance(0.35 * densityScale) && diff.maxPerRow > 1 ? 2 : 1;
    const lanes = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      const tmp = lanes[i]; lanes[i] = lanes[j]; lanes[j] = tmp;
    }
    if (rng.chance(0.82 * densityScale)) {
      for (let i = 0; i < count; i++) {
        const lane = lanes[i];
        let type = "haybale";
        const roll = rng.next();
        if (roll < diff.ovenChance) type = "oven";
        else if (roll < diff.ovenChance + diff.knifeChance) type = "knifegate";
        else if (roll < 0.62) type = "fence";
        const o = { type, lane, z, done: false };
        row.obstacles.push(o); obstacles.push(o);
      }
    }
    rows.push(row);
    if (rng.chance(0.7)) {
      const lane = rng.int(0, 2);
      const arc = rng.chance(0.3);
      const n = rng.int(3, 5);
      for (let i = 0; i < n; i++) {
        const golden = rng.chance(0.06);
        pickups.push({ kind: golden ? "golden" : "corn", lane, z: z + 3 + i * 1.6, y: arc ? Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 1.1 : 0.2, taken: false });
      }
      if (rng.chance(0.08)) pickups.push({ kind: "shield", lane: rng.int(0, 2), z: z + 6, y: 0.3, taken: false });
    }
    z += diff.rowGap * rng.range(0.85, 1.25);
  }
  return { start, end, obstacles, pickups, rows };
}

export function generateChunk(rng, start) {
  let scale = 1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const chunk = buildChunk(rng, start, scale);
    if (isSolvable(chunk.rows)) return chunk;
    scale *= 0.6;
  }
  const empty = buildChunk(rng, start, 0);
  empty.obstacles = []; empty.rows = empty.rows.map((r) => ({ z: r.z, obstacles: [] }));
  return empty;
}

export function generateTrack(seed, chunkCount) {
  const rng = createRng(seed);
  const chunks = [];
  for (let i = 0; i < chunkCount; i++) chunks.push(generateChunk(rng, i * CHUNK_LENGTH));
  return chunks;
}
export { TYPES };
