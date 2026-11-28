// config.js — every named constant for Turkey Run in one place.
export const LANE_X = [-2.3, 0, 2.3];
export const LANE_COUNT = 3;
export const GRAVITY = -38;
export const JUMP_VELOCITY = 13.5;
export const DUCK_TIME = 0.55;
export const LANE_SWITCH_TIME = 0.15;
export const BASE_SPEED = 12;
export const MAX_SPEED = 27;
export const SPEED_RAMP_PER_METER = 0.006;
export const GATE_DISTANCE = 2400; // Freedom Gate: crossing this escapes
export const CHUNK_LENGTH = 100;
export const STUMBLE_WINDOW = 4.5; // two stumbles inside this = caught
export const FARMER_START_GAP = 9;
export const FARMER_MIN_GAP = 2.2;
export const FARMER_MAX_GAP = 16;
export const FARMER_RECOVER_PER_SEC = 0.55;
export const FARMER_STUMBLE_COST = 3.4;
export const SEARCH_DURATION = 3.2; // seconds Jed spends searching after losing sight
export const PHASES = [
  { name: 'BARNYARD', zone: 'Barnyard', until: 800 },
  { name: 'HARVEST FIELDS', zone: 'Harvest Fields', until: 1600 },
  { name: 'KITCHEN YARD', zone: 'Kitchen Yard', until: GATE_DISTANCE },
  { name: 'FREEDOM GATE', zone: 'Freedom Gate', until: Infinity },
];
export function phaseAt(distance) {
  for (let i = 0; i < PHASES.length; i++) if (distance < PHASES[i].until) return i;
  return PHASES.length - 1;
}
export function speedAt(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * SPEED_RAMP_PER_METER);
}
export const COLORS = {
  bronze: 0x7a5532, breast: 0xefe4cc, red: 0xc8352b, orange: 0xe07b2a,
  denim: 0x33507a, straw: 0xd9b45c, ovenGlow: 0xff7a1e,
};
