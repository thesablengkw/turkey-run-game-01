export const LANES = [-2.2, 0, 2.2];
export const GRAVITY = -38;
export const JUMP_VELOCITY = 13.5;
export const DUCK_DURATION = 0.55;
export const BASE_SPEED = 12;
export const TOP_SPEED = 27;
export const SPEED_RAMP_PER_METER = 0.00625;
export const PHASE2_AT = 800;
export const PHASE3_AT = 1600;
export const ESCAPE_DISTANCE = 2400;
export const STUMBLE_WINDOW_MS = 4500;
export const MAX_STUMBLES_IN_WINDOW = 2;
export const LANE_EASE_SECONDS = 0.15;
export const COYOTE_SECONDS = 0.1;
export const JUMP_BUFFER_SECONDS = 0.12;
export const CHUNK_LENGTH = 100;
export const PHASES = [
  { name: "BARNYARD", sky: 0x8ec9ee, fog: 0xa8d0e8, ground: 0x9a7b3f, accent: 0xff8c2e },
  { name: "HARVEST FIELDS", sky: 0xff9a4a, fog: 0xd98a5a, ground: 0x8a6a35, accent: 0xffb03a },
  { name: "KITCHEN YARD", sky: 0x1c2340, fog: 0x232038, ground: 0x3a3348, accent: 0xff6a1e },
];
export const DIFFICULTY_STEPS = [
  { until: 800, rowGap: 17, maxPerRow: 1, knifeChance: 0.18, ovenChance: 0.16 },
  { until: 1600, rowGap: 14, maxPerRow: 2, knifeChance: 0.26, ovenChance: 0.22 },
  { until: 99999, rowGap: 11.5, maxPerRow: 2, knifeChance: 0.34, ovenChance: 0.28 },
];
export function phaseFor(distance) {
  if (distance >= PHASE3_AT) return 3;
  if (distance >= PHASE2_AT) return 2;
  return 1;
}
export function difficultyFor(distance) {
  for (const step of DIFFICULTY_STEPS) if (distance < step.until) return step;
  return DIFFICULTY_STEPS[DIFFICULTY_STEPS.length - 1];
}
export function speedFor(distance) {
  return Math.min(TOP_SPEED, BASE_SPEED + distance * SPEED_RAMP_PER_METER);
}
