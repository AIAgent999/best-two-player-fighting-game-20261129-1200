// Hit sparks, floating embers, damage numbers and screen shake.
// Purely cosmetic: nothing here changes who wins, it only sells the hit.

export class Effects {
  constructor() {
    this.particles = [];
    this.texts = [];
    this.shake = 0;
    this.hitstop = 0;
    this.embers = [];
    for (let i = 0; i < 26; i++) {
      this.embers.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        r: 1 + Math.random() * 2.4,
        speed: 0.2 + Math.random() * 0.6,
        sway: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.45,
      });
    }
  }

  // Burst of sparks at a strike's contact point. power 1 = jab, 3 = special.
  spawnSpark(x, y, color, power) {
    const count = 10 + power * 8;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2 + Math.random() * 5) * (0.7 + power * 0.35);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 14 + Math.random() * 12,
        maxLife: 26,
        size: 2 + Math.random() * (2 + power),
        color: i % 3 === 0 ? '#ffffff' : color,
      });
    }
    this.shake = Math.max(this.shake, 2 + power * 2.2);
    this.hitstop = Math.max(this.hitstop, 2 + power * 2);
  }

  spawnBlockSpark(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * (2 + Math.random() * 3),
        vy: Math.sin(angle) * (2 + Math.random() * 3),
        life: 10 + Math.random() * 8,
        maxLife: 18,
        size: 2 + Math.random() * 2,
        color: '#93c5fd',
      });
    }
  }

  spawnText(x, y, text, color) {
    this.texts.push({ x, y, text, color, life: 40, maxLife: 40 });
  }

  // Freeze the action for a few frames after a clean hit (hitstop).
  freeze(frames) {
    this.hitstop = Math.max(this.hitstop, frames);
  }

  update() {
    if (this.hitstop > 0) this.hitstop--;
    this.shake *= 0.86;
    if (this.shake < 0.3) this.shake = 0;
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.y -= 0.9;
      t.life--;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const e of this.embers) {
      e.y -= e.speed;
      e.sway += 0.02;
      e.x += Math.sin(e.sway) * 0.3;
      if (e.y < -10) {
        e.y = 730;
        e.x = Math.random() * 1280;
      }
    }
  }

  // Random shake offset applied to the whole scene while it lasts.
  shakeOffset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shake,
      y: (Math.random() - 0.5) * this.shake,
    };
  }

  draw(ctx) {
    // Drifting background embers.
    for (const e of this.embers) {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Hit sparks.
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Floating damage numbers.
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 18);
      ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
