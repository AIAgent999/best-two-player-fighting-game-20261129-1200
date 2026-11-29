// Keyboard input for two players sharing one keyboard.
// P1: A/D move, W jump, S block, F jab, G heavy, H special.
// P2: Arrow keys move/jump/block, Comma jab, Period heavy, Slash special.
// Tracks held keys and one-frame "just pressed" edges so attacks fire once per tap.

export const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  jab: 'KeyF',
  heavy: 'KeyG',
  special: 'KeyH',
};

export const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  jab: 'Comma',
  heavy: 'Period',
  special: 'Slash',
};

// Keys the page must swallow so arrows/space never scroll the game.
const SWALLOW = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH',
  'Comma', 'Period', 'Slash',
]);

export function createKeyboard() {
  const held = new Set();
  const pressed = new Set();

  function onKeyDown(event) {
    if (SWALLOW.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    // True while the physical key is down.
    down(code) {
      return held.has(code);
    },
    // True only on the frame the key went down. Cleared by endFrame().
    wasPressed(code) {
      return pressed.has(code);
    },
    // Any of these codes went down this frame (menu confirm, restart).
    anyPressed(codes) {
      return codes.some((code) => pressed.has(code));
    },
    // Call once per game frame, after all input is read.
    endFrame() {
      pressed.clear();
    },
  };
}

// Reads one player's intent from the keyboard for this frame.
export function readPlayerInput(keyboard, mapping) {
  return {
    left: keyboard.down(mapping.left),
    right: keyboard.down(mapping.right),
    jump: keyboard.wasPressed(mapping.jump),
    block: keyboard.down(mapping.block),
    jab: keyboard.wasPressed(mapping.jab),
    heavy: keyboard.wasPressed(mapping.heavy),
    special: keyboard.wasPressed(mapping.special),
  };
}
