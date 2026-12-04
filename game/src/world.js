// The star system: one seeded build gives the background stars, the nebulae and every
// planet's hidden haul. The chart positions come from config.js; the amounts and the
// discovery each world tells are rolled here, so seed 1 always deals the same hand.
import { MAP, PLANET_DEFS, STATION } from './config.js';
import { mulberry32, pick, rangeInt } from './random.js';

/** A planet as the game plays it: chart data plus what a scan reveals. */
function buildPlanet(def, rng) {
  const rich = def.kind === 'metal'
    ? rangeInt(rng, 18, 42)
    : rangeInt(rng, 8, 20);
  return {
    ...def,
    richness: rich,
    remaining: rich,
    scanned: false,
    mined: false,
    artifactTaken: false,
    // Craters and surface marks, placed once so the planet looks the same every frame.
    craters: Array.from({ length: 5 }, () => ({
      dx: (rng() - 0.5) * def.radius * 1.1,
      dy: (rng() - 0.5) * def.radius * 1.1,
      r: 2 + rng() * def.radius * 0.16,
    })),
    ring: def.name === '尘环星',
  };
}

/** Build the whole system for one seed: sky, planets and the home station. */
export function buildWorld(seed) {
  const rng = mulberry32(seed);
  const stars = Array.from({ length: 240 }, () => ({
    x: rng() * 1280,
    y: rng() * 720,
    r: 0.4 + rng() * 1.5,
    twinkle: rng() * Math.PI * 2,
    warm: rng() < 0.25,
  }));
  const nebulae = [
    { x: 220, y: 130, r: 260, color: '88, 60, 180' },
    { x: 860, y: 420, r: 300, color: '20, 90, 120' },
    { x: 560, y: 560, r: 220, color: '140, 40, 70' },
    { x: 1000, y: 130, r: 200, color: '30, 70, 140' },
  ].map((n) => ({ ...n, alpha: 0.10 + rng() * 0.08 }));
  const planets = PLANET_DEFS.map((def) => buildPlanet(def, rng));
  return {
    seed,
    stars,
    nebulae,
    planets,
    station: { ...STATION },
    // A faint route line joins the station to the nearest worlds, for the chart's sake.
    routes: [
      [STATION.x, STATION.y, 168, 158],
      [STATION.x, STATION.y, 236, 332],
      [STATION.x, STATION.y, 392, 486],
    ],
  };
}

/** The world a planet belongs to, for the log and the panel. */
export function planetByName(world, name) {
  return world.planets.find((p) => p.name === name) ?? null;
}

/** Distance from a point to a planet's centre. */
export function distanceTo(ax, ay, planet) {
  return Math.hypot(ax - planet.x, ay - planet.y);
}

/** The planet under a click, if the click lands on one; else null. */
export function planetAt(world, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const planet of world.planets) {
    const d = Math.hypot(x - planet.x, y - planet.y);
    if (d <= planet.radius + 10 && d < bestDistance) {
      best = planet;
      bestDistance = d;
    }
  }
  if (best) return best;
  const s = world.station;
  if (Math.hypot(x - s.x, y - s.y) <= s.radius + 10) return s;
  return null;
}

/** True when a point is inside the star map (not over a panel). */
export function insideMap(x, y) {
  return x >= MAP.x && x <= MAP.x + MAP.width && y >= MAP.y && y <= MAP.y + MAP.height;
}
