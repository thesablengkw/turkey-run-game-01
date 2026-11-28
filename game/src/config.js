// config.js — every tuning constant for Turkey Run in one place.
// Distances in metres, times in seconds, speeds in metres per second.

export const LANES = [-2.3, 0, 2.3]; // x position of lane 0, 1, 2
export const LANE_SWITCH_TIME = 0.15; // eased lane change duration
export const GRAVITY = -42;
export const JUMP_VELOCITY = 14.2;
export const JUMP_CUT_VELOCITY = 5.5; // fast-fall clamps upward speed
export const COYOTE_TIME = 0.1;
export const JUMP_BUFFER_TIME = 0.12;

export const START_SPEED = 12;
export const TOP_SPEED = 27;
export const SPEED_RAMP_METRES = 2100; // distance over which speed climbs to top

export const ESCAPE_DISTANCE = 2400; // Freedom Gate: crossing it wins the run
export const PHASES = [
  { name: 'BARNYARD', chip: 'ZONE: BARNYARD', until: 800 },
  { name: 'HARVEST FIELDS', chip: 'ZONE: HARVEST FIELDS', until: 1600 },
  { name: 'KITCHEN YARD', chip: 'ZONE: KITCHEN YARD', until: Infinity },
];

export const FARMER_START_GAP = 15; // metres behind the turkey
export const FARMER_MAX_GAP = 17;
export const FARMER_CATCH_GAP = 2.1; // at or below this, Jed grabs the turkey
export const STUMBLE_GAP_COST = 5.2; // metres of gap lost per stumble
export const STUMBLE_WINDOW = 4.5; // two stumbles inside this window = caught
export const GAP_RECOVERY = 0.5; // metres per second regained on clean running

export const CORN_SCORE = 25;
export const GOLDEN_WINDOW = 6; // seconds of 2x scoring after a golden corn
export const CHUNK_LENGTH = 100; // spawner chunk size in metres
export const SPAWN_AHEAD = 320; // keep this much track generated ahead

export const FIXED_STEP = 1 / 120; // simulation timestep (Hz)

export const PALETTE = {
  bronze: 0x7a5532, breast: 0xefe4cc, cream: 0xf7ecd2, beak: 0xf08a1d,
  red: 0xc8352b, bandana: 0xb33a2b, denim: 0x33507a, skin: 0xe8b48a,
  straw: 0xe3c26a, boot: 0x4a3421, accent: 0xff8c2e, ovenGlow: 0xff7a26,
};
