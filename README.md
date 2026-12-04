# Starlight Salvage （星尘打捞者）

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aa18030358796-svg/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aa18030358796-svg/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An original space exploration game that plays offline in a desktop browser from its own files. Pilot the salvage ship *Starlight* across a charted star system: scan ten worlds, mine metal and crystal, mind the fuel gauge, and recover three lost ancient relics before the mission clock runs out — refuelling at Dawn Station when the tank runs low.

## Play it

Serve `game/` with any static server and open `game/index.html`, or run `node serve.ts` and open http://localhost:8080.

- **WASD / arrow keys**: thrust (with inertia drift)
- **Click a planet**: select it; click again to scan, then to mine
- **Q**: scan · **E**: mine · **R**: restart

## How it is built

Plain ES modules under `game/src/`, one job per file: `config.js` (tuning and fiction), `world.js` (the seeded star system), `ship.js` (physics and fuel), `scan.js` (scanning and mining), `log.js` (the discovery log), `render.js` (everything on screen), `input.js` (keyboard and mouse), `shots.js` (the scripted screenshot scenes) and `main.js` (the state machine and loop). No libraries, no network requests, no build step.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
