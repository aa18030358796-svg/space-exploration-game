// Keyboard and mouse, translated into what the game understands:
// which thrust keys are held, and which world the player clicked on.
import { planetAt } from './world.js';

/** The held-key state the ship reads every step. */
export function createKeys() {
  return { up: false, down: false, left: false, right: false };
}

const KEY_MAP = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

/**
 * Wire the canvas to the game. `handlers` answers the discrete actions:
 * onStart, onScan, onMine, onRestart and onSelect.
 * Returns a detach function, for the rare test that wants one.
 */
export function attachInput(canvas, keys, handlers) {
  function onKeyDown(event) {
    const direction = KEY_MAP[event.code];
    if (direction) {
      keys[direction] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') handlers.onStart?.();
    if (event.code === 'KeyQ') handlers.onScan?.();
    if (event.code === 'KeyE') handlers.onMine?.();
    if (event.code === 'KeyR') handlers.onRestart?.();
  }
  function onKeyUp(event) {
    const direction = KEY_MAP[event.code];
    if (direction) keys[direction] = false;
  }
  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    handlers.onPointer?.(x, y);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
  };
}

/** Resolve a click to the planet or station it names, if any. */
export function clickedTarget(world, x, y) {
  return planetAt(world, x, y);
}
