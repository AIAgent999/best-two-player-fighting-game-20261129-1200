// One fighter: physics, pose state machine and strike hitboxes.
// A fighter is always in exactly one pose: idle, walk, jump, attack, block, hit, ko, win.
// Attacks run on frame counters (startup -> active -> recovery) taken from config MOVES.

import { ARENA, MATCH, PHYSICS } from './config.js';

export class Fighter {
  constructor(def, side) {
    this.def = def;
    this.side = side; // 0 = left player (P1), 1 = right player (P2)
    this.facing = side === 0 ? 1 : -1;
    this.reset(ARENA.width / 2 + (side === 0 ? -260 : 260));
    this.roundsWon = 0;
  }

  reset(x) {
    this.x = x;
    this.y = ARENA.groundY; // feet position
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.health = MATCH.maxHealth;
    this.displayHealth = MATCH.maxHealth; // lags behind health: the white chip bar
    this.combo = 0; // consecutive clean hits landed by this fighter
    this.comboTimer = 0; // frames left before the combo string expires
    this.comboDamage = 0; // total damage of the current combo string
    this.meter = 0;
    this.pose = 'idle';
    this.poseFrame = 0;
    this.move = null; // active MOVES key, while pose === 'attack'
    this.moveFrame = 0;
    this.moveHasHit = false;
    this.blocking = false;
    this.walkCycle = 0;
    this.idleCycle = Math.random() * 100;
  }

  get width() {
    return PHYSICS.bodyWidth;
  }

  get height() {
    return PHYSICS.bodyHeight;
  }

  get alive() {
    return this.health > 0;
  }

  // Body rectangle used for receiving hits (feet-anchored, centered on x).
  bodyBox() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height,
      w: this.width,
      h: this.height,
    };
  }

  // Strike rectangle, only while the current move is in its active frames.
  // Range comes from this fighter's own move set, so Vex and Rok reach differently.
  attackBox() {
    if (this.pose !== 'attack' || !this.move) return null;
    const spec = this.moveSpec;
    if (this.moveFrame < spec.startup || this.moveFrame >= spec.startup + spec.active) return null;
    const reach = spec.range;
    const front = this.x + (this.facing * this.width) / 2;
    return {
      x: this.facing === 1 ? front : front - reach,
      y: this.y - this.height + 18,
      w: reach,
      h: 62,
    };
  }

  // The spec of the move in progress, from this fighter's own move set.
  get moveSpec() {
    return this.move ? this.def.moves[this.move] : null;
  }

  // Can this fighter start a new action right now?
  get busy() {
    return this.pose === 'attack' || this.pose === 'hit' || this.pose === 'ko';
  }

  startMove(name) {
    // Ground moves need the ground; the air move needs the air.
    if (this.busy) return false;
    if (name === 'air' && this.onGround) return false;
    if (name !== 'air' && !this.onGround) return false;
    if (name === 'special' && this.meter < MATCH.specialCost) return false;
    if (name === 'special') this.meter -= MATCH.specialCost;
    this.move = name;
    this.moveFrame = 0;
    this.moveHasHit = false;
    this.pose = 'attack';
    this.poseFrame = 0;
    // Lunging strikes carry the fighter forward a little.
    this.vx = this.facing * this.def.moves[name].lunge * 0.16;
    // An air attack dives: the strike falls onto the foe instead of sailing
    // over a grounded defender's head.
    if (name === 'air') this.vy = Math.max(this.vy, 7);
    return true;
  }

  // Apply an incoming strike. Returns 'blocked' | 'hit' | 'ko'.
  // An overhead (air attack) beats block: it lands for full damage.
  takeHit(spec, attacker, unblockable = false) {
    const damage = Math.round(spec.damage * attacker.def.damageScale);
    const chip = Math.round(spec.chipDamage * attacker.def.damageScale);
    if (!unblockable && this.blocking && this.onGround && this.pose !== 'hit') {
      this.health = Math.max(0, this.health - chip);
      this.pose = 'block';
      this.poseFrame = 0;
      this.vx = attacker.facing * spec.pushback * 0.35;
      this.meter = Math.min(MATCH.maxMeter, this.meter + 4);
      return this.health <= 0 ? 'ko' : 'blocked';
    }
    this.health = Math.max(0, this.health - damage);
    this.meter = Math.min(MATCH.maxMeter, this.meter + spec.meterGain);
    this.vx = attacker.facing * spec.pushback;
    if (this.health <= 0) {
      this.pose = 'ko';
      this.poseFrame = 0;
      this.move = null;
      return 'ko';
    }
    this.pose = 'hit';
    this.poseFrame = 0;
    this.move = null;
    return 'hit';
  }

  // One 60fps step of movement, gravity and pose timers.
  update(input, opponent) {
    this.poseFrame++;
    this.idleCycle += 0.06;
    if (this.pose === 'ko' || this.pose === 'win') {
      this.vx *= 0.8;
      this.x += this.vx;
      this.clampToArena();
      return;
    }

    // Face the opponent while standing on the ground.
    if (this.onGround && this.pose !== 'attack') {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.pose === 'attack') {
      this.moveFrame++;
      const spec = this.moveSpec;
      const total = spec.startup + spec.active + spec.recovery;
      // Forward drift only during the lunge window.
      if (this.moveFrame <= spec.startup + spec.active) this.x += this.vx * 0.4;
      if (this.moveFrame >= total) {
        this.pose = 'idle';
        this.poseFrame = 0;
        this.move = null;
        this.vx = 0;
      }
      this.applyGravity();
      this.clampToArena();
      return;
    }

    if (this.pose === 'hit') {
      const stun = this.lastHitstun ?? 12;
      if (this.poseFrame >= stun) {
        this.pose = 'idle';
        this.poseFrame = 0;
      }
      this.x += this.vx;
      this.vx *= 0.82;
      this.applyGravity();
      this.clampToArena();
      return;
    }

    // Free movement: walk, jump, block, attacks.
    this.blocking = Boolean(input.block && this.onGround);
    if (this.blocking) {
      this.pose = 'block';
      this.vx = 0;
    } else if (!this.onGround) {
      this.pose = 'jump';
    } else if (input.left || input.right) {
      this.pose = 'walk';
      this.walkCycle += 0.25;
      const dir = input.left ? -1 : 1;
      this.vx = dir * this.def.speed;
    } else {
      this.pose = 'idle';
      this.vx = 0;
    }

    if (input.jump && this.onGround && !this.blocking) {
      this.vy = -PHYSICS.jumpSpeed * this.def.jumpScale;
      this.onGround = false;
      this.pose = 'jump';
      this.poseFrame = 0;
    }

    // Air attack: jab or heavy while airborne starts the overhead dive.
    if (!this.onGround && !this.blocking) {
      if (input.jab || input.heavy) this.startMove('air');
    }

    if (this.onGround && !this.blocking) {
      if (input.special) this.startMove('special');
      else if (input.heavy) this.startMove('heavy');
      else if (input.jab) this.startMove('jab');
    }

    this.x += this.vx;
    this.applyGravity();
    this.clampToArena();
  }

  applyGravity() {
    if (!this.onGround) {
      this.vy += PHYSICS.gravity;
      this.y += this.vy;
      if (this.y >= ARENA.groundY) {
        this.y = ARENA.groundY;
        this.vy = 0;
        this.onGround = true;
        if (this.pose === 'jump') {
          this.pose = 'idle';
          this.poseFrame = 0;
        }
      }
    }
  }

  clampToArena() {
    const half = this.width / 2;
    this.x = Math.max(ARENA.leftWall + half, Math.min(ARENA.rightWall - half, this.x));
  }

  // How long the current hit stun lasts; set by combat when a hit lands.
  setHitstun(frames) {
    this.lastHitstun = frames;
  }

  celebrate() {
    this.pose = 'win';
    this.poseFrame = 0;
    this.move = null;
    this.vx = 0;
  }
}
