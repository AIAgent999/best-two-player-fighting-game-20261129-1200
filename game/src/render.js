// All drawing: the ember arena stage, the two fighters, the HUD and the screens.
// Fighters are drawn procedurally (no image assets): Vex the fox is slim with ears
// and a tail, Rok the ox is bulky with horns — distinct silhouettes and colours.

import { ARENA, MATCH } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawStage(ctx, time) {
  const { width, height, groundY } = ARENA;
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.55, '#7c2d12');
  sky.addColorStop(1, '#f97316');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, groundY + 4);
  // Slow cloud bands fill the upper sky so the top half never reads empty.
  drawCloud(ctx, 200 + ((time * 0.12) % 1500), 130, 1.1, time);
  drawCloud(ctx, 900 + ((time * 0.09 + 500) % 1500), 210, 0.8, time);
  drawCloud(ctx, 560 + ((time * 0.06 + 1000) % 1500), 80, 1.3, time);
  // Festival lantern strings cross the mid-sky, clear of the HUD, so the
  // sky is filled vertically instead of ending in a flat gradient.
  drawFestoon(ctx, 0, 176, 1280, 246, time);
  drawFestoon(ctx, 0, 226, 1280, 296, time + 40);
  // Low ember sun, risen and larger so it fills the mid-sky.
  const sun = ctx.createRadialGradient(640, 400, 10, 640, 400, 175);
  sun.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
  sun.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
  sun.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(640, 400, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(640, 400, 54, 0, Math.PI * 2);
  ctx.fill();
  // Mountain ridges.
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 380);
  ctx.lineTo(360, 500);
  ctx.lineTo(540, 360);
  ctx.lineTo(760, 510);
  ctx.lineTo(950, 390);
  ctx.lineTo(1130, 500);
  ctx.lineTo(1280, 420);
  ctx.lineTo(1280, groundY);
  ctx.lineTo(0, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(240, 460);
  ctx.lineTo(480, 560);
  ctx.lineTo(700, 470);
  ctx.lineTo(980, 560);
  ctx.lineTo(1280, 480);
  ctx.lineTo(1280, groundY);
  ctx.lineTo(0, groundY);
  ctx.closePath();
  ctx.fill();
  // Stone platform.
  const floor = ctx.createLinearGradient(0, groundY, 0, height);
  floor.addColorStop(0, '#57534e');
  floor.addColorStop(0.12, '#44403c');
  floor.addColorStop(1, '#1c1917');
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(0, groundY, width, 4);
  // Floor seams and centre mark.
  ctx.strokeStyle = 'rgba(214, 211, 209, 0.25)';
  ctx.lineWidth = 2;
  for (const x of [220, 460, 700, 940, 1180]) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 6);
    ctx.lineTo(x - 40, height);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, groundY + 10);
  ctx.lineTo(640, height - 8);
  ctx.stroke();
  // Lantern posts at both ends.
  drawLantern(ctx, 96, groundY, time);
  drawLantern(ctx, 1184, groundY, time);
}

function drawFestoon(ctx, x0, y0, x1, y1, time) {
  // A sagging string with small glowing paper lanterns, strung across the sky.
  ctx.strokeStyle = 'rgba(41, 37, 36, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, y1, x1, y0);
  ctx.stroke();
  const n = 9;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t;
    // Point on the quadratic curve at t.
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y0;
    const glow = 0.55 + Math.sin(time * 0.08 + i * 1.7) * 0.25;
    ctx.fillStyle = i % 2 === 0 ? `rgba(251, 191, 36, ${glow})` : `rgba(239, 68, 68, ${glow})`;
    ctx.beginPath();
    ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#292524';
    ctx.fillRect(x - 1, y + 1, 2, 6);
  }
}

function drawCloud(ctx, x, y, scale, time) {
  // A soft band of overlapping ellipses, wrapping around the frame edge.
  const cx = ((x % 1500) + 1500) % 1500 - 110;
  ctx.fillStyle = 'rgba(129, 140, 248, 0.16)';
  for (const [dx, dy, rx, ry] of [[0, 0, 120, 22], [-80, 10, 80, 16], [85, 12, 90, 18], [10, -14, 70, 14]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * scale, y + dy * scale, rx * scale, ry * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLantern(ctx, x, groundY, time) {
  const flicker = 0.75 + Math.sin(time * 0.09 + x) * 0.12;
  ctx.fillStyle = '#292524';
  ctx.fillRect(x - 5, groundY - 150, 10, 150);
  ctx.fillStyle = '#dc2626';
  rr(ctx, x - 26, groundY - 196, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = `rgba(253, 224, 71, ${flicker})`;
  ctx.beginPath();
  ctx.arc(x, groundY - 170, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#292524';
  ctx.fillRect(x - 30, groundY - 202, 60, 8);
  ctx.fillRect(x - 30, groundY - 140, 60, 8);
}

// ---- Fighters ----

export function drawFighter(ctx, f) {
  // A faint dashed arc on the ground shows the active strike's reach, so the
  // range of a move reads in a still frame, not just in motion.
  drawRangeArc(ctx, f);
  ctx.save();
  ctx.translate(f.x, f.y);
  // Fighters are drawn 1.75x their logical size so they read at a glance:
  // the Feed's strongest covers show fighters near half the frame height.
  const S = 1.75;
  ctx.scale(f.facing * S, S);
  if (f.pose === 'ko') {
    drawKnockedOut(ctx, f);
    ctx.restore();
    return;
  }
  const bob = f.pose === 'idle' ? Math.sin(f.idleCycle) * 2 : 0;
  const lean = f.pose === 'hit' ? -0.22 : f.pose === 'attack' ? attackLean(f) : 0;
  ctx.rotate(lean);
  ctx.translate(0, bob);
  if (f.def.id === 'vex') drawVex(ctx, f);
  else drawRok(ctx, f);
  ctx.restore();
}

function attackLean(f) {
  if (!f.move) return 0;
  const spec = f.moveSpec;
  if (f.moveFrame < spec.startup) return -0.08; // wind-up pulls back
  return 0.16; // strike lunges forward
}

// Dashed ground arc from the attacker's front edge to the strike's max reach,
// drawn only while the move is in its active frames.
function drawRangeArc(ctx, f) {
  if (f.pose !== 'attack' || !f.move) return;
  const spec = f.moveSpec;
  if (f.moveFrame < spec.startup || f.moveFrame >= spec.startup + spec.active) return;
  const front = f.x + (f.facing * f.width) / 2;
  const x0 = f.facing === 1 ? front : front - spec.range;
  const y = ARENA.groundY + 10;
  ctx.save();
  ctx.strokeStyle = f.def.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.ellipse(f.x + (f.facing * (f.width / 2 + spec.range / 2)), y, spec.range / 2, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Tick at max reach.
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(x0 + (f.facing === 1 ? spec.range : 0), y - 12);
  ctx.lineTo(x0 + (f.facing === 1 ? spec.range : 0), y + 12);
  ctx.stroke();
  ctx.restore();
}

function drawVex(ctx, f) {
  const c = f.def.color;
  const a = f.def.accent;
  const dark = f.def.dark;
  // Tail (behind body), swaying.
  const sway = Math.sin(f.idleCycle * 1.4) * 6;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.quadraticCurveTo(-58, -72 + sway, -52, -28 + sway);
  ctx.quadraticCurveTo(-34, -34, -18, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9d5ff';
  ctx.beginPath();
  ctx.moveTo(-46, -34 + sway * 0.5);
  ctx.quadraticCurveTo(-56, -52 + sway, -40, -48);
  ctx.quadraticCurveTo(-34, -36, -30, -34);
  ctx.closePath();
  ctx.fill();
  drawLegs(ctx, f, dark, 'slim');
  // Torso.
  ctx.fillStyle = c;
  rr(ctx, -17, -96, 34, 56, 14);
  ctx.fill();
  ctx.fillStyle = a;
  ctx.fillRect(-17, -58, 34, 6);
  drawArms(ctx, f, c, a);
  // Head with fox ears.
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(6, -110, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -120);
  ctx.lineTo(-2, -140);
  ctx.lineTo(8, -124);
  ctx.closePath();
  ctx.moveTo(12, -122);
  ctx.lineTo(20, -140);
  ctx.lineTo(24, -122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = a;
  ctx.beginPath();
  ctx.moveTo(0, -124);
  ctx.lineTo(3, -134);
  ctx.lineTo(7, -125);
  ctx.closePath();
  ctx.fill();
  // Snout + eye.
  ctx.fillStyle = '#e9d5ff';
  ctx.beginPath();
  ctx.moveTo(18, -108);
  ctx.lineTo(32, -104);
  ctx.lineTo(18, -100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(12, -114, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (f.pose === 'block') drawBlockArc(ctx, 30);
}

function drawRok(ctx, f) {
  const c = f.def.color;
  const a = f.def.accent;
  const dark = f.def.dark;
  drawLegs(ctx, f, dark, 'heavy');
  // Broad torso.
  ctx.fillStyle = c;
  rr(ctx, -24, -102, 48, 62, 16);
  ctx.fill();
  ctx.fillStyle = dark;
  rr(ctx, -24, -102, 48, 14, 8);
  ctx.fill();
  ctx.fillStyle = a;
  ctx.fillRect(-24, -52, 48, 6);
  drawArms(ctx, f, c, a);
  // Head with ox horns.
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(4, -116, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -130);
  ctx.quadraticCurveTo(-26, -146, -30, -128);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -132);
  ctx.quadraticCurveTo(34, -148, 38, -130);
  ctx.stroke();
  // Muzzle + eye.
  ctx.fillStyle = dark;
  rr(ctx, 12, -110, 20, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(10, -120, 2.8, 0, Math.PI * 2);
  ctx.fill();
  // Back spikes.
  ctx.fillStyle = a;
  for (const y of [-96, -78, -60]) {
    ctx.beginPath();
    ctx.moveTo(-24, y);
    ctx.lineTo(-36, y + 7);
    ctx.lineTo(-24, y + 13);
    ctx.closePath();
    ctx.fill();
  }
  if (f.pose === 'block') drawBlockArc(ctx, 36);
}

function drawLegs(ctx, f, dark, build) {
  const w = build === 'heavy' ? 11 : 8;
  if (f.pose === 'jump') {
    limb(ctx, -8, -42, -18, -16, w, dark);
    limb(ctx, 8, -42, 20, -20, w, dark);
    return;
  }
  if (f.pose === 'walk') {
    const s = Math.sin(f.walkCycle) * 10;
    limb(ctx, -8, -42, -8 + s, 0, w, dark);
    limb(ctx, 8, -42, 8 - s, 0, w, dark);
    return;
  }
  if (f.pose === 'attack') {
    limb(ctx, -8, -42, -16, 0, w, dark);
    limb(ctx, 8, -42, 16, 0, w, dark);
    return;
  }
  limb(ctx, -8, -42, -10, 0, w, dark);
  limb(ctx, 8, -42, 10, 0, w, dark);
}

function drawArms(ctx, f, color, accent) {
  if (f.pose === 'attack' && f.move) {
    const spec = f.moveSpec;
    const active = f.moveFrame >= spec.startup;
    // The drawn reach follows the move's real range, so jab / heavy / special
    // read differently and the arm matches the range arc on the ground.
    const reach = Math.round(26 + spec.range * 0.32);
    const ext = active ? reach : 30 + f.moveFrame * 1.6;
    // Striking arm, extended toward the opponent.
    limb(ctx, 6, -84, 10 + ext, -84, 10, color);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(10 + ext, -84, 8, 0, Math.PI * 2);
    ctx.fill();
    if (f.move === 'special') {
      // Vex's Ember Rush glows amber; Rok's Quake Slam glows red and bigger.
      ctx.fillStyle = f.def.id === 'rok' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(251, 191, 36, 0.85)';
      ctx.beginPath();
      ctx.arc(10 + ext, -84, f.def.id === 'rok' ? 18 : 14, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rear arm tucked.
    limb(ctx, -6, -84, -22, -66, 9, color);
    return;
  }
  if (f.pose === 'block') {
    limb(ctx, 4, -84, 26, -92, 10, color);
    limb(ctx, -4, -84, 22, -70, 10, color);
    return;
  }
  if (f.pose === 'hit') {
    limb(ctx, 4, -84, 26, -104, 9, color);
    limb(ctx, -4, -84, -24, -100, 9, color);
    return;
  }
  if (f.pose === 'win') {
    limb(ctx, 4, -84, 22, -128, 10, color);
    limb(ctx, -4, -84, -20, -66, 9, color);
    return;
  }
  const swing = f.pose === 'walk' ? Math.sin(f.walkCycle) * 8 : Math.sin(f.idleCycle) * 3;
  limb(ctx, 6, -84, 12 + swing, -56, 9, color);
  limb(ctx, -6, -84, -12 - swing, -56, 9, color);
}

function drawBlockArc(ctx, radius) {
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(34, -78, radius, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(147, 197, 253, 0.18)';
  ctx.beginPath();
  ctx.moveTo(34, -78);
  ctx.arc(34, -78, radius, -1.1, 1.1);
  ctx.closePath();
  ctx.fill();
}

function drawKnockedOut(ctx, f) {
  // Lying flat on the platform, facing up.
  ctx.rotate(f.facing * 0.06);
  ctx.fillStyle = f.def.color;
  rr(ctx, -58, -26, 116, 26, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(62, -14, 16, 0, Math.PI * 2);
  ctx.fill();
  if (f.def.id === 'vex') {
    ctx.beginPath();
    ctx.moveTo(52, -26);
    ctx.lineTo(56, -44);
    ctx.lineTo(64, -26);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(56, -26);
    ctx.quadraticCurveTo(50, -44, 62, -46);
    ctx.stroke();
  }
  // Dizzy stars.
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 3; i++) {
    const a = f.poseFrame * 0.08 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(62 + Math.cos(a) * 26, -30 + Math.sin(a) * 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- HUD ----

export function drawHUD(ctx, match) {
  const { p1, p2 } = match;
  drawHealthBar(ctx, 40, 28, 520, 30, p1, false);
  drawHealthBar(ctx, 720, 28, 520, 30, p2, true);
  // Timer.
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(640, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(match.secondsLeft), 640, 63);
  // Round pips sit above each health bar, clear of the fighter name below it.
  drawPips(ctx, 40, 14, p1.roundsWon);
  drawPips(ctx, 1240, 14, p2.roundsWon, true);
  // Meter bars.
  drawMeter(ctx, 40, 84, 300, p1);
  drawMeter(ctx, 940, 84, 300, p2);
  // Combo badges under each meter: a running hit string reads at a glance.
  drawComboBadge(ctx, 40, 136, p1, false);
  drawComboBadge(ctx, 1240, 136, p2, true);
  // Round label.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`ROUND ${match.round} — FIRST TO ${MATCH.roundsToWin}`, 640, 112);
}

function drawHealthBar(ctx, x, y, w, h, fighter, flipped) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  ctx.fillStyle = '#292524';
  ctx.fillRect(x, y, w, h);
  const frac = Math.max(0, fighter.health / MATCH.maxHealth);
  const displayFrac = Math.max(0, (fighter.displayHealth ?? fighter.health) / MATCH.maxHealth);
  // White chip bar: the drained segment lingers, then shrinks toward the
  // real health, so recent damage stays readable in a still frame.
  if (displayFrac > frac) {
    ctx.fillStyle = '#fafaf9';
    if (flipped) ctx.fillRect(x + w * (1 - displayFrac), y, w * (displayFrac - frac), h);
    else ctx.fillRect(x + w * frac, y, w * (displayFrac - frac), h);
  }
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#facc15');
  grad.addColorStop(0.6, '#f97316');
  grad.addColorStop(1, '#dc2626');
  ctx.fillStyle = grad;
  if (flipped) ctx.fillRect(x + w * (1 - frac), y, w * frac, h);
  else ctx.fillRect(x, y, w * frac, h);
  // Segment ticks every 10 HP: the bar reads in chunks even when shrunk.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  for (let i = 1; i < 10; i++) {
    ctx.fillRect(x + (w * i) / 10 - 1, y, 2, h);
  }
  // Name + title + numeric health, so the bar reads at a glance even shrunk.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = flipped ? 'right' : 'left';
  const labelX = flipped ? x + w : x;
  ctx.fillText(`${fighter.def.name} — ${fighter.def.title} · ${fighter.health} HP`, labelX, y + h + 22);
  ctx.textAlign = 'left';
}

function drawPips(ctx, x, y, won, rightAligned = false) {
  for (let i = 0; i < MATCH.roundsToWin; i++) {
    const cx = rightAligned ? x - i * 26 : x + i * 26;
    ctx.fillStyle = i < won ? '#fbbf24' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawComboBadge(ctx, x, y, fighter, rightAligned) {
  if (fighter.combo < 2) return;
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = rightAligned ? 'right' : 'left';
  const dmg = fighter.comboDamage ? ` · ${fighter.comboDamage} DMG` : '';
  ctx.fillText(`COMBO x${fighter.combo}${dmg}`, x, y);
  ctx.textAlign = 'left';
}

function drawMeter(ctx, x, y, w, fighter) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, 12);
  ctx.fillStyle = '#164e63';
  ctx.fillRect(x, y, w, 8);
  const frac = fighter.meter / MATCH.maxMeter;
  const ready = fighter.meter >= MATCH.specialCost;
  ctx.fillStyle = ready ? '#22d3ee' : '#0e7490';
  ctx.fillRect(x, y, w * frac, 8);
  // The meter is named for the special it charges, so the HUD says what the
  // bar is for instead of showing an anonymous fill.
  ctx.fillStyle = ready ? '#a5f3fc' : 'rgba(165, 243, 252, 0.55)';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${fighter.def.moves.special.name.toUpperCase()}${ready ? ' READY' : ''}`, x, y + 24);
}

// ---- Screens ----

export function drawTitle(ctx, match, time) {
  ctx.fillStyle = 'rgba(12, 10, 30, 0.62)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Show both fighters standing on the stage.
  drawFighter(ctx, match.p1);
  drawFighter(ctx, match.p2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.shadowColor = '#ea580c';
  ctx.shadowBlur = 26;
  ctx.fillText('EMBER CLASH', 640, 190);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('VEX  vs  ROK  —  a two-player duel', 640, 240);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e7e5e4';
  ctx.fillText('VEX is fast with a lunging Ember Rush; ROK hits harder with Quake Slam.', 640, 300);
  ctx.fillText('Jab is quick and short · Heavy reaches further · Special costs 50 meter.', 640, 328);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('Clean hits build a COMBO · mid-swing hits score a COUNTER! · jump-in air attacks beat block!', 640, 356);
  drawControls(ctx, 640, 396);
  const blink = 0.55 + Math.sin(time * 0.12) * 0.45;
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS ENTER TO FIGHT', 640, 640);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawControls(ctx, cx, y) {
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  const rows = [
    ['P1 — VEX', 'A / D move · W jump · S block · F jab · G heavy · H special'],
    ['P2 — ROK', '← / → move · ↑ jump · ↓ block · , jab · . heavy · / special'],
  ];
  for (const [who, keys] of rows) {
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'right';
    ctx.fillText(who, cx - 8, y);
    ctx.fillStyle = '#f5f5f4';
    ctx.textAlign = 'left';
    ctx.fillText(keys, cx + 8, y);
    y += 30;
  }
  ctx.textAlign = 'left';
}

export function drawBanner(ctx, big, small) {
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.fillText(big, 640, 330);
  if (small) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.fillText(small, 640, 388);
  }
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

export function drawMatchEnd(ctx, match, time) {
  const winner = match.matchWinner;
  ctx.fillStyle = 'rgba(12, 10, 30, 0.66)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = winner.def.accent;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.shadowColor = winner.def.color;
  ctx.shadowBlur = 24;
  ctx.fillText(`${winner.def.name} WINS!`, 640, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`${winner.def.name} ${winner.def.title} takes the match ${winner.roundsWon} — ${winner === match.p1 ? match.p2.roundsWon : match.p1.roundsWon}`, 640, 310);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e7e5e4';
  ctx.fillText('VEX — Ember Rush · ROK — Quake Slam: same buttons, different fighters.', 640, 360);
  const blink = 0.55 + Math.sin(time * 0.12) * 0.45;
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS R FOR A REMATCH', 640, 640);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawRoundEndHint(ctx, match) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText('Next round begins shortly…', 640, 440);
  ctx.textAlign = 'left';
}
