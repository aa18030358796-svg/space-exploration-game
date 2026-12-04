// The salvage ship: where it is, how fast it drifts, and what thrust costs.
// Thrust has inertia on purpose: a route is a decision, and overshooting a planet hurts.
import { MAP, MISSION, STATION } from './config.js';

/** A fresh ship, docked at Dawn Station with a full tank. */
export function createShip() {
  return {
    x: STATION.x + 44,
    y: STATION.y,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: MISSION.startFuel,
    thrusting: false,
    thrustDirection: 0,
  };
}

/**
 * One physics step. `keys` holds the held thrust keys; the ship accelerates toward
 * them, drag bleeds speed, and the tank pays for every second of burn.
 * Returns the fuel spent this step, so the caller can say why the tank is low.
 */
export function updateShip(ship, keys, dt) {
  let ax = 0;
  let ay = 0;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  const pushing = (ax !== 0 || ay !== 0) && ship.fuel > 0;
  ship.thrusting = pushing;
  if (pushing) {
    const len = Math.hypot(ax, ay);
    ship.vx += (ax / len) * MISSION.thrustAccel * dt;
    ship.vy += (ay / len) * MISSION.thrustAccel * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.thrustDirection = ship.angle;
    ship.fuel = Math.max(0, ship.fuel - MISSION.fuelBurnPerSecond * dt);
  }
  // Drag: the drift fades, but never quite stops on its own.
  const dragFactor = Math.max(0, 1 - MISSION.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MISSION.maxSpeed) {
    ship.vx = (ship.vx / speed) * MISSION.maxSpeed;
    ship.vy = (ship.vy / speed) * MISSION.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The map's edge is a soft wall: the ship bounces back inside, losing a little speed.
  const minX = MAP.x + 14;
  const maxX = MAP.x + MAP.width - 14;
  const minY = MAP.y + 14;
  const maxY = MAP.y + MAP.height - 14;
  if (ship.x < minX) { ship.x = minX; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > maxX) { ship.x = maxX; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < minY) { ship.y = minY; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > maxY) { ship.y = maxY; ship.vy = -Math.abs(ship.vy) * 0.4; }
  return pushing ? MISSION.fuelBurnPerSecond * dt : 0;
}

/** Distance from the ship to a point. */
export function shipDistanceTo(ship, x, y) {
  return Math.hypot(ship.x - x, ship.y - y);
}

/**
 * Docking at the station tops the tank up. Returns the fuel gained this step,
 * so the log can say the crew is refuelling instead of spamming the entry.
 */
export function refuelAtStation(ship, dt) {
  const d = shipDistanceTo(ship, STATION.x, STATION.y);
  if (d > MISSION.stationRefuelRadius || ship.fuel >= MISSION.startFuel) return 0;
  const gained = Math.min(
    MISSION.startFuel - ship.fuel,
    MISSION.stationRefuelRate * dt,
  );
  ship.fuel += gained;
  return gained;
}
