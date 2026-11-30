// Ember Clash entry point: canvas setup, the 60fps loop, screen flow and ?shot= mode.
// Owns no fighting rules — those live in combat.js, fighter.js and render.js.

import { ARENA } from './config.js';
import { Match } from './combat.js';
import { createKeyboard, readPlayerInput, P1_KEYS, P2_KEYS } from './input.js';
import { SoundBank } from './audio.js';
import { applyShotPreset } from './shots.js';
import {
  drawStage, drawFighter, drawHUD,
  drawTitle, drawBanner, drawMatchEnd, drawRoundEndHint,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const sounds = new SoundBank();
const keyboard = createKeyboard();
const match = new Match((name, power) => sounds.play(name, power));

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let frame = 0;
let shotMode = false;

if (shot) {
  // Screenshot mode: stage one frozen scene and render it, nothing advances.
  applyShotPreset(match, shot);
  shotMode = true;
}

window.addEventListener('keydown', () => sounds.unlock(), { once: false });
window.addEventListener('pointerdown', () => sounds.unlock());

function handleMenus() {
  if (match.phase === 'title') {
    if (keyboard.anyPressed(['Enter', 'Space', 'NumpadEnter'])) {
      sounds.play('select', 1);
      match.startMatch();
    }
  } else if (match.phase === 'matchEnd') {
    if (keyboard.wasPressed('KeyR') || keyboard.anyPressed(['Enter', 'Space'])) {
      sounds.play('select', 1);
      match.startMatch();
    }
  }
}

function step() {
  frame++;
  handleMenus();
  if (!shotMode) {
    const input1 = readPlayerInput(keyboard, P1_KEYS);
    const input2 = readPlayerInput(keyboard, P2_KEYS);
    match.update(input1, input2);
    keyboard.endFrame();
  }
  render();
  requestAnimationFrame(step);
}

function render() {
  ctx.save();
  const shake = match.effects.shakeOffset();
  ctx.translate(shake.x, shake.y);
  // In screenshot mode the frame is frozen at a blink peak, so the title and
  // result prompts read at full brightness in every capture.
  const time = shotMode ? 13 : frame;
  drawStage(ctx, time);
  if (match.phase === 'title') {
    drawTitle(ctx, match, time);
    // The HUD stays visible on the title screen, so even the title thumbnail
    // reads as a two-player fighting game at a glance.
    drawHUD(ctx, match);
  } else {
    drawFighter(ctx, match.p1);
    drawFighter(ctx, match.p2);
    match.effects.draw(ctx);
    drawHUD(ctx, match);
    if (match.phase === 'intro') drawBanner(ctx, match.banner, 'FIGHT!');
    else if (match.phase === 'roundEnd') {
      drawBanner(ctx, match.banner, match.subBanner);
      drawRoundEndHint(ctx, match);
    } else if (match.phase === 'matchEnd') {
      drawMatchEnd(ctx, match, time);
    } else if (match.phase === 'fight' && match.banner) {
      drawBanner(ctx, match.banner, match.subBanner);
    }
  }
  ctx.restore();

  // Controls footer, always visible so the keys are on every screenshot.
  if (match.phase !== 'title') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, ARENA.height - 26, ARENA.width, 26);
    ctx.fillStyle = '#e7e5e4';
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('P1 VEX: A/D · W jump · S block · F jab · G heavy · H Ember Rush · jump+F/G air attack     P2 ROK: ←/→ · ↑ jump · ↓ block · , jab · . heavy · / Quake Slam', 640, ARENA.height - 8);
    ctx.textAlign = 'left';
  }
}

requestAnimationFrame(step);
