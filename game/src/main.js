// Starlight Salvage: the state machine and the loop.
// Title -> playing -> complete / stranded / timeout, with R to fly again.
// A ?shot= query runs one of the scripted scenes instead, for the screenshots.
import { FLAVOR, MISSION, STATION } from './config.js';
import { mulberry32 } from './random.js';
import { buildWorld } from './world.js';
import { createShip, refuelAtStation, shipDistanceTo, updateShip } from './ship.js';
import { addLog, createLog } from './log.js';
import { minePlanet, scanPlanet } from './scan.js';
import { SOUND, unlockAudio } from './audio.js';
import { attachInput, clickedTarget, createKeys } from './input.js';
import {
  SCREEN_COMPLETE,
  SCREEN_PLAY,
  SCREEN_STRANDED,
  SCREEN_TIMEOUT,
  SCREEN_TITLE,
  render,
} from './render.js';
import { runShotScene } from './shots.js';

/** A fresh mission: a new world, a full tank, an empty log. */
export function createState(seed) {
  const state = {
    seed,
    rng: mulberry32(seed),
    world: buildWorld(seed),
    ship: createShip(),
    resources: { metal: 0, crystal: 0, artifacts: 0 },
    score: 0,
    elapsed: 0,
    timeLeft: MISSION.timeLimitSeconds,
    log: createLog(),
    selected: null,
    screen: SCREEN_TITLE,
    mineCooldown: 0,
    stats: { scanned: 0, mined: 0 },
    refuelNoted: false,
    lowFuelNoted: false,
  };
  addLog(state.log, 0, '打捞船离开曙光站，星图已展开。回收 3 件古代文物。');
  return state;
}

/** One fixed step of the mission: physics, refuel, clock, and the end conditions. */
export function stepGame(state, keys, dt) {
  if (state.screen !== SCREEN_PLAY) return;
  state.elapsed += dt;
  state.mineCooldown = Math.max(0, state.mineCooldown - dt);
  updateShip(state.ship, keys, dt);
  const nearStation = shipDistanceTo(state.ship, STATION.x, STATION.y) <= MISSION.stationRefuelRadius;
  const gained = refuelAtStation(state.ship, dt);
  if (gained > 0 && !state.refuelNoted) {
    state.refuelNoted = true;
    addLog(state.log, state.elapsed, `${FLAVOR.refuel}：燃料回升中。`);
  }
  // The note is per docking: it resets only once the ship leaves the station.
  if (!nearStation) state.refuelNoted = false;
  if (state.ship.fuel < 25 && !state.lowFuelNoted) {
    state.lowFuelNoted = true;
    addLog(state.log, state.elapsed, FLAVOR.lowFuel);
  }
  if (state.ship.fuel >= 25) state.lowFuelNoted = false;
  if (state.ship.fuel <= 0 && Math.hypot(state.ship.vx, state.ship.vy) < 4) {
    state.screen = SCREEN_STRANDED;
    addLog(state.log, state.elapsed, FLAVOR.stranded);
    return;
  }
  if (state.elapsed >= MISSION.timeLimitSeconds) {
    state.screen = SCREEN_TIMEOUT;
    addLog(state.log, state.elapsed, FLAVOR.timeout);
    return;
  }
  if (state.resources.artifacts >= MISSION.artifactsToWin) {
    state.screen = SCREEN_COMPLETE;
    addLog(state.log, state.elapsed, FLAVOR.win);
    SOUND.win();
  }
}

function tryScan(state) {
  if (state.screen !== SCREEN_PLAY || !state.selected || state.selected.name === '曙光站') return;
  const result = scanPlanet(state, state.selected);
  if (result === 'ok') SOUND.scan();
  else if (result === 'too-far' || result === 'no-fuel') SOUND.denied();
}

function tryMine(state) {
  if (state.screen !== SCREEN_PLAY || !state.selected || state.selected.name === '曙光站') return;
  const before = state.resources.artifacts;
  const result = minePlanet(state, state.selected);
  if (result === 'ok') {
    if (state.resources.artifacts > before) SOUND.artifact();
    else SOUND.mine();
  } else if (result === 'too-far') SOUND.denied();
}

function handlePointer(state, x, y) {
  unlockAudio();
  if (state.screen === SCREEN_TITLE) {
    state.screen = SCREEN_PLAY;
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  const target = clickedTarget(state.world, x, y);
  if (!target) {
    state.selected = null;
    return;
  }
  const wasSelected = state.selected === target;
  state.selected = target;
  // A second click on the selected world acts on it: scan first, then mine.
  if (wasSelected && target.name !== '曙光站') {
    if (!target.scanned) tryScan(state);
    else tryMine(state);
  }
}

/** Boot the game on a canvas. Returns the state, for the shot scenes and tests. */
export function bootGame(canvas, seed = 1) {
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const state = createState(seed);
  const keys = createKeys();
  const handlers = {
    onStart: () => {
      unlockAudio();
      if (state.screen === SCREEN_TITLE) state.screen = SCREEN_PLAY;
    },
    onScan: () => tryScan(state),
    onMine: () => tryMine(state),
    onRestart: () => {
      if (state.screen !== SCREEN_PLAY && state.screen !== SCREEN_TITLE) {
        const fresh = createState(seed);
        Object.assign(state, fresh);
        state.screen = SCREEN_PLAY;
      }
    },
    onPointer: (x, y) => handlePointer(state, x, y),
  };
  attachInput(canvas, keys, handlers);

  if (shot === 'start' || shot === 'play' || shot === 'end') {
    // A scripted scene: the autopilot flies the real rules, then one frame is drawn
    // at a fixed time, so the screenshot is the same every run.
    runShotScene(state, shot);
    render(state, ctx, 3.0);
    document.title = 'shot-ready';
    return state;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(state, keys, dt);
    render(state, ctx, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}

// The page's own boot: the canvas in index.html, the seed from the query or 1.
const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
bootGame(canvas, seed);
