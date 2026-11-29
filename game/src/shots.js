// Deterministic screenshot scenes for ?shot=title | fight | ko.
// A shot preset freezes the match in a staged pose so a screenshot is the same
// every run: no timers advance, no input is read, the frame is rendered once.

import { MATCH } from './config.js';

export function applyShotPreset(match, shot) {
  const { p1, p2 } = match;
  if (shot === 'title') {
    match.phase = 'title';
    p1.reset(430);
    p2.reset(850);
    p1.pose = 'idle';
    p2.pose = 'idle';
    return;
  }
  if (shot === 'fight') {
    // Mid-bout cover: Vex's Fox Fang lands clean on Rok — hit sparks, damage
    // number clear of the heads, and the dashed range arc under the strike.
    match.phase = 'fight';
    match.round = 2;
    match.timerFrames = 47 * 60;
    p1.reset(540);
    p2.reset(730);
    p1.health = 82;
    p2.health = 64;
    p1.meter = 38;
    p2.meter = 74;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p1.facing = 1;
    p2.facing = -1;
    p1.move = 'heavy';
    p1.moveFrame = 12; // one frame into the active window (startup 11)
    p1.pose = 'attack';
    p1.poseFrame = 12;
    p2.pose = 'hit';
    p2.poseFrame = 6;
    match.effects.spawnSpark(700, 500, p1.def.accent, 2);
    match.effects.spawnText(700, 436, '-12', '#ffffff');
    match.banner = '';
    return;
  }
  if (shot === 'special') {
    // The long-range finisher: Vex's Ember Rush connects at full stretch —
    // ember burst, damage number, and the 180px range arc on the ground.
    match.phase = 'fight';
    match.round = 2;
    match.timerFrames = 31 * 60;
    p1.reset(560);
    p2.reset(750);
    p1.health = 58;
    p2.health = 71;
    p1.meter = 0; // just spent 50 on Ember Rush
    p2.meter = 60;
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p1.facing = 1;
    p2.facing = -1;
    p1.move = 'special';
    p1.moveFrame = 19; // one frame into the active window (startup 18)
    p1.pose = 'attack';
    p1.poseFrame = 19;
    p2.pose = 'hit';
    p2.poseFrame = 8;
    match.effects.spawnSpark(710, 500, p1.def.accent, 3);
    match.effects.spawnEmberBurst(710, 500, p1.def.accent);
    match.effects.spawnTrail(540, 546, p1.def.accent);
    match.effects.spawnText(710, 436, '-21', '#ffffff');
    match.banner = '';
    return;
  }
  if (shot === 'ko') {
    // Match point: Rok is down, Vex celebrates, the result screen is up.
    match.phase = 'matchEnd';
    match.round = 3;
    match.timerFrames = 12 * 60;
    p1.reset(520);
    p2.reset(820);
    p1.health = 34;
    p2.health = 0;
    p1.meter = 20;
    p2.meter = 90;
    p1.roundsWon = 2;
    p2.roundsWon = 1;
    p1.facing = 1;
    p2.facing = -1;
    p1.celebrate();
    p2.pose = 'ko';
    p2.poseFrame = 40;
    match.matchWinner = p1;
    match.winner = p1;
    match.banner = 'K.O.!';
    match.subBanner = 'VEX TAKES ROUND 3';
    match.effects.spawnSpark(820, 560, p1.def.accent, 3);
    return;
  }
  // Unknown ?shot= falls back to the title screen.
  match.phase = 'title';
}

export const SHOT_NAMES = ['title', 'fight', 'special', 'ko'];
