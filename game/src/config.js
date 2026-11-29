// Ember Clash — tuning constants: arena size, match rules, fighter stats and move data.
// Every number that shapes how the fight feels lives here, so balance tweaks touch one file.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 618,
  leftWall: 70,
  rightWall: 1210,
};

export const MATCH = {
  roundsToWin: 2, // first to 2 round wins takes the match
  roundSeconds: 60, // round clock; timeout goes to the healthier fighter
  maxHealth: 100,
  maxMeter: 100,
  specialCost: 50, // meter spent by a special move
  introFrames: 50, // "ROUND 1 — FIGHT!" beat before controls unlock
  roundEndFrames: 110, // banner hold after a KO before the next round
  matchEndFrames: 200, // banner hold before the results screen
};

// One entry per move. startup/active/recovery are frames at 60fps.
// range is the reach of the strike in pixels from the attacker's front edge.
export const MOVES = {
  jab: {
    name: 'Jab',
    startup: 5,
    active: 3,
    recovery: 9,
    range: 84,
    damage: 6,
    chipDamage: 1,
    pushback: 7,
    hitstun: 12,
    blockstun: 7,
    hitstop: 4,
    meterGain: 7,
    lunge: 26,
  },
  heavy: {
    name: 'Heavy',
    startup: 13,
    active: 4,
    recovery: 17,
    range: 122,
    damage: 13,
    chipDamage: 2,
    pushback: 16,
    hitstun: 19,
    blockstun: 10,
    hitstop: 7,
    meterGain: 11,
    lunge: 46,
  },
  special: {
    name: 'Ember Rush',
    startup: 20,
    active: 6,
    recovery: 24,
    range: 176,
    damage: 22,
    chipDamage: 3,
    pushback: 26,
    hitstun: 26,
    blockstun: 14,
    hitstop: 10,
    meterGain: 0,
    lunge: 110,
  },
};

export const PHYSICS = {
  gravity: 0.75,
  jumpSpeed: 13.5,
  walkAccel: 0.9,
  friction: 0.8,
  bodyWidth: 80,
  bodyHeight: 152,
};

// The two original fighters. Vex is the quick fox duelist, Rok the heavy stone ox.
export const FIGHTER_DEFS = {
  vex: {
    id: 'vex',
    name: 'VEX',
    title: 'the Ember Fox',
    color: '#8b5cf6', // violet body
    accent: '#22d3ee', // cyan trim
    dark: '#4c1d95',
    speed: 5.4,
    damageScale: 1.0,
    jumpScale: 1.05,
  },
  rok: {
    id: 'rok',
    name: 'ROK',
    title: 'the Stone Ox',
    color: '#f59e0b', // amber body
    accent: '#ef4444', // red trim
    dark: '#78350f',
    speed: 4.3,
    damageScale: 1.15,
    jumpScale: 0.95,
  },
};
