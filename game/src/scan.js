// Scanning and mining: the two verbs of the game.
// A scan reveals a world from afar and writes what the crew found into the log.
// A mine, flown up close, hauls its riches aboard — and, on three worlds, a lost relic.
import { DISCOVERIES, FLAVOR, MISSION } from './config.js';
import { pick } from './random.js';
import { addLog } from './log.js';
import { distanceTo } from './world.js';

/** The scan's verdict on a planet: what it holds, in words and numbers. */
export function scanReport(planet) {
  if (planet.kind === 'metal') return `金属储量 ${planet.richness} 单元`;
  return `晶体储量 ${planet.richness} 单元`;
}

/**
 * Scan a planet. Costs a little fuel and only answers inside scan range.
 * Returns 'ok', 'too-far', 'already' or 'no-fuel'.
 */
export function scanPlanet(state, planet) {
  const ship = state.ship;
  if (planet.scanned) return 'already';
  if (distanceTo(ship.x, ship.y, planet) > MISSION.scanRange) return 'too-far';
  if (ship.fuel < MISSION.scanFuelCost) return 'no-fuel';
  ship.fuel -= MISSION.scanFuelCost;
  planet.scanned = true;
  state.stats.scanned += 1;
  const found = planet.artifact
    ? pick(state.rng, DISCOVERIES.artifact)
    : pick(state.rng, DISCOVERIES[planet.kind]);
  addLog(state.log, state.elapsed, `${FLAVOR.scan}：${planet.name} — ${scanReport(planet)}。${found}`);
  return 'ok';
}

/**
 * Mine a planet, flown up close. Hauls the whole remaining richness aboard at once,
 * takes the relic on the first dig where one is buried, and starts the cooldown.
 * Returns 'ok', 'too-far', 'empty' or 'cooling'.
 */
export function minePlanet(state, planet) {
  const ship = state.ship;
  if (state.mineCooldown > 0) return 'cooling';
  if (distanceTo(ship.x, ship.y, planet) > planet.radius + MISSION.mineRangeBonus) return 'too-far';
  if (planet.remaining <= 0 && !planet.artifact) return 'empty';
  state.mineCooldown = MISSION.mineCooldownSeconds;
  state.stats.mined += 1;
  const haul = planet.remaining;
  planet.remaining = 0;
  planet.mined = true;
  if (planet.kind === 'metal') {
    state.resources.metal += haul;
    state.score += haul * MISSION.scoreMetal;
    addLog(state.log, state.elapsed, `${FLAVOR.mineMetal}：${planet.name} 采得金属 ${haul} 单元。`);
  } else {
    state.resources.crystal += haul;
    state.score += haul * MISSION.scoreCrystal;
    addLog(state.log, state.elapsed, `${FLAVOR.mineCrystal}：${planet.name} 采得晶体 ${haul} 单元。`);
  }
  if (planet.artifact && !planet.artifactTaken) {
    planet.artifactTaken = true;
    state.resources.artifacts += 1;
    state.score += MISSION.scoreArtifact;
    addLog(state.log, state.elapsed, `${FLAVOR.artifactFound} ${planet.name} 出土古代文物（${state.resources.artifacts}/${MISSION.artifactsToWin}）。`);
  }
  return 'ok';
}

/** The hint line under the selected planet: what the player can do from here. */
export function actionHint(state, planet) {
  if (!planet) return '点击一颗行星选中它，再飞过去扫描。';
  if (planet.name === '曙光站') return '曙光站：靠近即可补充燃料。';
  const d = distanceTo(state.ship.x, state.ship.y, planet);
  if (!planet.scanned) {
    return d <= MISSION.scanRange
      ? `按 Q 或点击「扫描」：${planet.name} 已进入扫描范围。`
      : `飞近一点才能扫描 ${planet.name}（扫描范围 ${MISSION.scanRange}）。`;
  }
  if (planet.remaining > 0) {
    return d <= planet.radius + MISSION.mineRangeBonus
      ? `按 E 或点击「采矿」：${scanReport(planet)}可采。`
      : `飞到 ${planet.name} 表面附近才能采矿。`;
  }
  return `${planet.name} 已采空。`;
}
