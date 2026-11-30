// The match: round flow, strike resolution, timer and win tracking.
// Phases: title -> intro -> fight -> roundEnd -> (intro | matchEnd) -> title.
// Combat rules live here: a strike lands once per swing, only inside its active
// frames, only while both fighters are in the fight phase.

import { ARENA, MATCH } from './config.js';
import { Fighter } from './fighter.js';
import { Effects } from './effects.js';
import { FIGHTER_DEFS } from './config.js';

export class Match {
  constructor(onSound) {
    this.onSound = onSound; // (name, power) => void, wired to audio.js
    this.effects = new Effects();
    this.p1 = new Fighter(FIGHTER_DEFS.vex, 0);
    this.p2 = new Fighter(FIGHTER_DEFS.rok, 1);
    this.phase = 'title';
    this.phaseFrame = 0;
    this.round = 1;
    this.timerFrames = MATCH.roundSeconds * 60;
    this.banner = '';
    this.subBanner = '';
    this.winner = null; // Fighter who won the current round
    this.matchWinner = null;
  }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.matchWinner = null;
    this.startRound();
  }

  startRound() {
    this.p1.reset(ARENA.width / 2 - 260);
    this.p2.reset(ARENA.width / 2 + 260);
    this.timerFrames = MATCH.roundSeconds * 60;
    this.phase = 'intro';
    this.phaseFrame = 0;
    this.banner = `ROUND ${this.round}`;
    this.subBanner = 'FIGHT!';
    this.winner = null;
  }

  // One 60fps step. input1/input2 are this frame's player intents.
  update(input1, input2) {
    this.phaseFrame++;
    if (this.effects.hitstop > 0) {
      this.effects.update();
      return; // hitstop freezes the fighters, not the sparks
    }

    if (this.phase === 'intro') {
      if (this.phaseFrame >= MATCH.introFrames) {
        this.phase = 'fight';
        this.phaseFrame = 0;
        this.banner = '';
      }
      this.effects.update();
      return;
    }

    if (this.phase === 'roundEnd') {
      this.effects.update();
      if (this.phaseFrame >= MATCH.roundEndFrames) {
        if (this.matchWinner) {
          this.phase = 'matchEnd';
          this.phaseFrame = 0;
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    if (this.phase === 'matchEnd' || this.phase === 'title') {
      this.effects.update();
      return;
    }

    // Fight phase.
    this.p1.update(input1, this.p2);
    this.p2.update(input2, this.p1);
    this.spawnSpecialTrails();
    this.resolveStrikes();
    this.separateBodies();
    this.updateComboTimers();
    this.updateDisplayHealth();

    this.timerFrames--;
    if (this.timerFrames <= 0) this.endRoundByTimeout();
    this.effects.update();
  }

  // A strike lands once per swing when its active box overlaps the other body.
  resolveStrikes() {
    this.tryStrike(this.p1, this.p2);
    this.tryStrike(this.p2, this.p1);
  }

  // A combo string lives 1.5s between clean hits; getting hit ends your own.
  updateComboTimers() {
    for (const f of [this.p1, this.p2]) {
      if (f.comboTimer > 0) {
        f.comboTimer--;
        if (f.comboTimer === 0) { f.combo = 0; f.comboDamage = 0; }
      }
    }
  }

  // The white chip bar on the HUD drains toward real health, so recent
  // damage stays readable for a beat after the hit.
  updateDisplayHealth() {
    for (const f of [this.p1, this.p2]) {
      if (f.displayHealth > f.health) {
        f.displayHealth = Math.max(f.health, f.displayHealth - Math.max(0.35, (f.displayHealth - f.health) * 0.05));
      } else {
        f.displayHealth = f.health;
      }
    }
  }

  tryStrike(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.moveHasHit) return;
    if (!defender.alive || defender.pose === 'ko') return;
    const body = defender.bodyBox();
    const overlaps =
      box.x < body.x + body.w && box.x + box.w > body.x &&
      box.y < body.y + body.h && box.y + box.h > body.y;
    if (!overlaps) return;
    attacker.moveHasHit = true;
    const spec = attacker.moveSpec;
    const contactX = attacker.x < defender.x ? body.x : body.x + body.w;
    const contactY = body.y + 34;
    // A counter: the defender is mid-swing (startup or active frames) when
    // the strike lands — reading the opponent is rewarded with a bigger beat.
    const isCounter = defender.pose === 'attack' && defender.move &&
      defender.moveFrame < defender.moveSpec.startup + defender.moveSpec.active;
    // An air attack is an overhead: it beats a standing block.
    const isOverhead = attacker.move === 'air';
    const beatsBlock = isOverhead && defender.blocking && defender.onGround;
    const result = defender.takeHit(spec, attacker, isOverhead);
    defender.setHitstun(spec.hitstun);
    attacker.meter = Math.min(MATCH.maxMeter, attacker.meter + spec.meterGain);
    if (result === 'blocked') {
      attacker.combo = 0;
      attacker.comboTimer = 0;
      attacker.comboDamage = 0;
      this.effects.spawnBlockSpark(contactX, contactY);
      this.onSound('block', 1);
    } else {
      // Clean hit: extend the attacker's combo, end the defender's.
      const damage = Math.round(spec.damage * attacker.def.damageScale);
      attacker.combo = attacker.comboTimer > 0 ? attacker.combo + 1 : 1;
      attacker.comboDamage = attacker.comboTimer > 0 ? (attacker.comboDamage || 0) + damage : damage;
      attacker.comboTimer = MATCH.comboWindow;
      defender.combo = 0;
      defender.comboTimer = 0;
      defender.comboDamage = 0;
      const power = attacker.move === 'special' ? 3 : attacker.move === 'heavy' ? 2 : 1;
      this.effects.spawnSpark(contactX, contactY, attacker.def.accent, power);
      if (power >= 2 || attacker.move === 'air') {
        this.effects.spawnSlash(contactX, contactY, attacker.def.accent, attacker.facing);
      }
      this.effects.spawnText(contactX, contactY - 26, `-${damage}`, '#ffffff');
      this.effects.freeze(spec.hitstop + (isCounter ? 4 : 0));
      if (isCounter) {
        this.effects.spawnText(contactX, contactY - 92, 'COUNTER!', '#fde047', 34);
      }
      if (beatsBlock) {
        this.effects.spawnText(contactX, contactY - 92, 'OVERHEAD!', '#fde047', 34);
      }
      if (attacker.combo >= 2) {
        this.effects.spawnText(contactX, contactY - 58, `COMBO x${attacker.combo}`, '#fbbf24', 30);
      }
      this.onSound('hit', power);
      // Each special finishes differently: Ember Rush bursts into embers,
      // Quake Slam cracks the ground under the defender.
      if (attacker.move === 'special') {
        if (attacker.def.id === 'rok') {
          this.effects.spawnShockwave(defender.x, ARENA.groundY);
          this.effects.shake = Math.max(this.effects.shake, 10);
        } else {
          this.effects.spawnEmberBurst(contactX, contactY, attacker.def.accent);
        }
      }
    }
    if (result === 'ko') this.endRound(attacker, defender);
  }

  // While a special dashes, leave a trail of embers behind the attacker.
  spawnSpecialTrails() {
    for (const f of [this.p1, this.p2]) {
      if (f.pose !== 'attack' || f.move !== 'special') continue;
      const spec = f.moveSpec;
      if (f.moveFrame < spec.startup || f.moveFrame >= spec.startup + spec.active) continue;
      this.effects.spawnTrail(f.x - f.facing * 34, f.y - 72, f.def.accent);
    }
  }

  // Keep bodies from walking through each other.
  separateBodies() {
    const minGap = (this.p1.width + this.p2.width) / 2 - 6;
    const gap = this.p2.x - this.p1.x;
    if (Math.abs(gap) < minGap && this.p1.alive && this.p2.alive) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      this.p1.x -= push * dir;
      this.p2.x += push * dir;
      this.p1.clampToArena();
      this.p2.clampToArena();
    }
  }

  endRoundByTimeout() {
    const winner = this.p1.health === this.p2.health
      ? (this.p1.meter >= this.p2.meter ? this.p1 : this.p2)
      : (this.p1.health > this.p2.health ? this.p1 : this.p2);
    const loser = winner === this.p1 ? this.p2 : this.p1;
    this.endRound(winner, loser, true);
  }

  endRound(winner, loser, timeout = false) {
    this.winner = winner;
    winner.roundsWon++;
    loser.pose = 'ko';
    loser.poseFrame = 0;
    winner.celebrate();
    // KO slow-mo: hold the action for a beat so the finish lands.
    this.effects.freeze(16);
    this.effects.shake = Math.max(this.effects.shake, 9);
    this.banner = timeout ? 'TIME UP' : 'K.O.!';
    this.subBanner = `${winner.def.name} TAKES ROUND ${this.round}`;
    this.phase = 'roundEnd';
    this.phaseFrame = 0;
    this.onSound('ko', 3);
    if (winner.roundsWon >= MATCH.roundsToWin) {
      this.matchWinner = winner;
    }
  }

  get secondsLeft() {
    return Math.max(0, Math.ceil(this.timerFrames / 60));
  }
}
