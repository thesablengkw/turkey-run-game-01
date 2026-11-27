export function createRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range(min, max) { return min + next() * (max - min); },
    int(min, max) { return Math.floor(min + next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    get state() { return a >>> 0; },
  };
}
export function range(rng, min, max) { return rng.range(min, max); }
export function pick(rng, list) { return rng.pick(list); }
export function chance(rng, p) { return rng.chance(p); }
