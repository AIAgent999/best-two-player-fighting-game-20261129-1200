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
  comboWindow: 90, // frames a combo stays alive between clean hits (1.5s)
};

// One entry per move. startup/active/recovery are frames at 60fps.
// range is the reach of the strike in pixels from the attacker's front edge.
// Each fighter has their own move set, so the match-up is something to learn:
// Vex is fast, with quick jabs and a lunging dash special; Rok is slower,
// hits harder, reaches further, and slams the ground with Quake Slam.
export const FIGHTER_MOVES = {
  vex: {
    jab: {
      name: 'Ember Flick',
      startup: 4,
      active: 3,
      recovery: 8,
      range: 80,
      damage: 5,
      chipDamage: 1,
      pushback: 7,
      hitstun: 11,
      blockstun: 7,
      hitstop: 4,
      meterGain: 7,
      lunge: 30,
    },
    heavy: {
      name: 'Fox Fang',
      startup: 11,
      active: 4,
      recovery: 15,
      range: 118,
      damage: 12,
      chipDamage: 2,
      pushback: 16,
      hitstun: 19,
      blockstun: 10,
      hitstop: 7,
      meterGain: 11,
      lunge: 48,
    },
    special: {
      name: 'Ember Rush',
      startup: 18,
      active: 6,
      recovery: 22,
      range: 180,
      damage: 21,
      chipDamage: 3,
      pushback: 26,
      hitstun: 26,
      blockstun: 14,
      hitstop: 10,
      meterGain: 0,
      lunge: 120,
    },
    // Jump-in overhead: jump + jab/heavy in the air. Dives onto the foe and
    // beats block — the answer to a turtling opponent, and the reason to
    // anti-air with a quick jab instead of holding block.
    air: {
      name: 'Ember Dive',
      startup: 6,
      active: 5,
      recovery: 14,
      range: 95,
      damage: 10,
      chipDamage: 0,
      pushback: 12,
      hitstun: 16,
      blockstun: 0,
      hitstop: 6,
      meterGain: 8,
      lunge: 0,
    },
  },
  rok: {
    jab: {
      name: 'Stone Jab',
      startup: 7,
      active: 3,
      recovery: 11,
      range: 88,
      damage: 8,
      chipDamage: 1,
      pushback: 9,
      hitstun: 13,
      blockstun: 8,
      hitstop: 5,
      meterGain: 7,
      lunge: 22,
    },
    heavy: {
      name: 'Ox Horn',
      startup: 15,
      active: 5,
      recovery: 19,
      range: 132,
      damage: 15,
      chipDamage: 2,
      pushback: 18,
      hitstun: 21,
      blockstun: 11,
      hitstop: 8,
      meterGain: 11,
      lunge: 42,
    },
    special: {
      name: 'Quake Slam',
      startup: 24,
      active: 6,
      recovery: 26,
      range: 150,
      damage: 26,
      chipDamage: 4,
      pushback: 30,
      hitstun: 28,
      blockstun: 15,
      hitstop: 12,
      meterGain: 0,
      lunge: 60,
    },
    air: {
      name: 'Stone Drop',
      startup: 9,
      active: 6,
      recovery: 18,
      range: 105,
      damage: 14,
      chipDamage: 0,
      pushback: 16,
      hitstun: 18,
      blockstun: 0,
      hitstop: 8,
      meterGain: 8,
      lunge: 0,
    },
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
// Each carries their own move set (FIGHTER_MOVES above): same buttons, different
// timing, reach and damage — the match-up is something to learn.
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
    moves: FIGHTER_MOVES.vex,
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
    moves: FIGHTER_MOVES.rok,
  },
};
