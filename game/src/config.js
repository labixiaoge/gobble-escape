// Gobble Escape — configuration: every tunable number for the run lives here,
// so the feel of the chase can be tuned without touching the loop or the art.
export const CONFIG = {
  // Canvas the game draws into (screenshots are 1280x720, same aspect).
  width: 1280,
  height: 720,
  groundY: 600,

  // The turkey.
  turkeyX: 300,
  turkeyW: 86,
  turkeyH: 96,
  slideH: 52,
  gravity: 2400,
  jumpV: -1150,
  doubleJumpV: -950,

  // The run.
  startSpeed: 340,
  maxSpeed: 780,
  speedRamp: 14, // px/s gained per second of running
  escapeDistance: 1500, // metres to the Pardon Gate: reach it and you are free
  startLives: 3,

  // Spawning (distances in px along the track, scaled by speed).
  spawnGapMin: 340,
  spawnGapMax: 620,
  cornGapMin: 260,
  cornGapMax: 520,

  // Scoring.
  metreScore: 1, // points per metre run
  cornScore: 50,
  featherScore: 150,

  // The farmer: how far behind the turkey he starts, and how a stumble pulls him in.
  farmerGapStart: 210,
  farmerCatchGap: 58,
  stumblePull: 52,
  recoverRate: 9, // px/s the gap re-opens while running clean

  // Palette.
  skyTop: '#ffd9a0',
  skyMid: '#ffb877',
  skyBot: '#ff9d5c',
  hillFar: '#c98a4b',
  hillNear: '#a86a32',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
};

// Obstacle kinds. Each one is a thing on the farm the turkey must clear or duck.
export const OBSTACLES = {
  oven: { w: 120, h: 110, label: 'OVEN' }, // a hot oven rolled onto the path: jump it
  knife: { w: 54, h: 150, label: 'KNIFE', falling: true }, // the carving knife drops: time it
  fence: { w: 90, h: 84, label: 'FENCE' }, // a farm fence: jump it
  hay: { w: 110, h: 66, label: 'HAY' }, // a hay bale: jump it low or slide past
  puddle: { w: 150, h: 18, label: 'GRAVY' }, // a gravy slick: slide or jump, never run through
};

// Pickups.
export const PICKUPS = {
  corn: { r: 20, score: 50 },
  feather: { r: 24, score: 150 },
};
