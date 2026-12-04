// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, steered by a simple autopilot, so the frame is what
// a short game really looks like — and the same seed always gives the same frame.
import { MISSION } from './config.js';
import { SCREEN_PLAY } from './render.js';
import { minePlanet, scanPlanet } from './scan.js';
import { stepGame } from './main.js';
import { distanceTo } from './world.js';
import { shipDistanceTo } from './ship.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 28;
const END_LIMIT_SECONDS = 600;
const REFUEL_BELOW = 35;
const CRUISE_SPEED = 90;

/** Where the autopilot wants to go next: the station when the tank is low. */
function pickTarget(state, rushRelics) {
  const ship = state.ship;
  if (ship.fuel < REFUEL_BELOW && shipDistanceTo(ship, state.world.station.x, state.world.station.y) > 60) {
    return state.world.station;
  }
  const relics = state.world.planets.filter((p) => p.artifact && !p.artifactTaken);
  const unscanned = state.world.planets.filter((p) => !p.scanned);
  const mineable = state.world.planets.filter((p) => p.scanned && p.remaining > 0);
  // The end scene rushes the relics; the play scene explores, nearest world first.
  const pool = rushRelics
    ? (relics.length > 0 ? relics : unscanned.length > 0 ? unscanned : mineable)
    : (unscanned.length > 0 ? unscanned : mineable.length > 0 ? mineable : relics);
  if (pool.length === 0) return null;
  let best = pool[0];
  let bestDistance = Infinity;
  for (const planet of pool) {
    const d = distanceTo(ship.x, ship.y, planet);
    if (d < bestDistance) {
      best = planet;
      bestDistance = d;
    }
  }
  return best;
}

/**
 * Thrust keys that chase a target speed toward a point: full speed far away,
 * gentle near it, and braking when the drift would carry the ship past.
 */
function steerKeys(state, target) {
  const ship = state.ship;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const distance = Math.hypot(dx, dy);
  const speed = Math.min(CRUISE_SPEED, distance * 1.4);
  const wantX = distance === 0 ? 0 : (dx / distance) * speed;
  const wantY = distance === 0 ? 0 : (dy / distance) * speed;
  const ax = wantX - ship.vx;
  const ay = wantY - ship.vy;
  return {
    up: ay < -25,
    down: ay > 25,
    left: ax < -25,
    right: ax > 25,
  };
}

/** One autopilot step: steer, scan in range, mine up close. */
function autopilotStep(state, rushRelics) {
  const target = pickTarget(state, rushRelics);
  if (!target) return { up: false, down: false, left: false, right: false };
  state.selected = target;
  if (target.name !== '曙光站') {
    const d = distanceTo(state.ship.x, state.ship.y, target);
    if (!target.scanned && d <= MISSION.scanRange) scanPlanet(state, target);
    if (target.scanned && d <= target.radius + MISSION.mineRangeBonus) minePlanet(state, target);
  }
  return steerKeys(state, target);
}

/** Fly the real rules forward for `seconds`, at fixed steps. */
function simulate(state, seconds, rushRelics) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (state.screen !== SCREEN_PLAY) break;
    stepGame(state, autopilotStep(state, rushRelics), STEP);
  }
}

/**
 * Build one of the three scenes on a fresh state:
 * start shows the title over the chart; play flies 45 seconds in;
 * end flies until the third relic is aboard and the mission completes.
 */
export function runShotScene(state, shot) {
  if (shot === 'start') {
    state.screen = 'title';
    state.selected = null;
    return;
  }
  state.screen = SCREEN_PLAY;
  if (shot === 'play') {
    simulate(state, PLAY_SECONDS, false);
    return;
  }
  // end: fly until the mission completes, or the clock runs out trying.
  let waited = 0;
  while (state.screen === SCREEN_PLAY && waited < END_LIMIT_SECONDS) {
    stepGame(state, autopilotStep(state, true), STEP);
    waited += STEP;
  }
  if (state.screen === SCREEN_PLAY) state.screen = SCREEN_COMPLETE;
}
