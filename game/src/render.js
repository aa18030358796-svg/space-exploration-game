// Everything the player sees: the starfield, the charted worlds, the ship, and the
// panels that say what the mission is worth. One fixed frame, 1280 by 720, drawn
// the same way in play and in the screenshots.
import { LOG, MAP, MISSION, PANEL, TOPBAR, VIEW } from './config.js';
import { recentLog } from './log.js';
import { scanReport } from './scan.js';
import { distanceTo } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'playing';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_STRANDED = 'stranded';
export const SCREEN_TIMEOUT = 'timeout';

const FONT = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
const INK = '#dfe8ff';
const MUTED = '#8fa3c8';
const GOLD = '#ffd166';
const PANEL_FILL = 'rgba(10, 18, 36, 0.86)';
const PANEL_LINE = 'rgba(120, 170, 255, 0.28)';

function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL_FILL;
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, weight = 400, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** The whole frame: world, ship, panels, and whichever overlay the screen asks for. */
export function render(state, ctx, timeSeconds) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawBackground(ctx, state.world, timeSeconds);
  drawRoutes(ctx, state.world);
  drawStation(ctx, state.world.station, timeSeconds);
  for (const planet of state.world.planets) drawPlanet(ctx, planet, state);
  drawShip(ctx, state.ship, timeSeconds);
  drawTopBar(ctx, state);
  drawSidePanel(ctx, state);
  drawLogPanel(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, timeSeconds);
  if (state.screen === SCREEN_COMPLETE) drawEnd(ctx, state, '任务完成', '三件古代文物全部回收，打捞船满载而归。');
  if (state.screen === SCREEN_STRANDED) drawEnd(ctx, state, '燃料耗尽', '飞船漂流在星海中，任务到此为止。');
  if (state.screen === SCREEN_TIMEOUT) drawEnd(ctx, state, '时间耗尽', '任务窗口关闭，打捞船返航。');
}

function drawBackground(ctx, world, t) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const nebula of world.nebulae) {
    const gradient = ctx.createRadialGradient(nebula.x, nebula.y, 0, nebula.x, nebula.y, nebula.r);
    gradient.addColorStop(0, `rgba(${nebula.color}, ${nebula.alpha})`);
    gradient.addColorStop(1, `rgba(${nebula.color}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(nebula.x - nebula.r, nebula.y - nebula.r, nebula.r * 2, nebula.r * 2);
  }
  for (const star of world.stars) {
    const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + star.twinkle));
    ctx.fillStyle = star.warm ? `rgba(255, 220, 170, ${alpha})` : `rgba(220, 235, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoutes(ctx, world) {
  ctx.strokeStyle = 'rgba(120, 170, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  for (const [x1, y1, x2, y2] of world.routes) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawStation(ctx, station, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  ctx.strokeStyle = `rgba(255, 209, 102, ${0.25 + 0.25 * pulse})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(station.x, station.y, station.radius + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(station.x, station.y, station.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(station.x - station.radius - 12, station.y);
  ctx.lineTo(station.x + station.radius + 12, station.y);
  ctx.moveTo(station.x, station.y - station.radius - 8);
  ctx.lineTo(station.x, station.y + station.radius + 8);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(station.x, station.y, 4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '曙光站', station.x, station.y + station.radius + 16, 13, INK, 600, 'center');
  text(ctx, 'DAWN STATION · 补给', station.x, station.y + station.radius + 32, 10, MUTED, 400, 'center');
}

function drawPlanet(ctx, planet, state) {
  const selected = state.selected === planet;
  if (selected) {
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(state.ship.x, state.ship.y, MISSION.scanRange, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(state.ship.x, state.ship.y);
    ctx.lineTo(planet.x, planet.y);
    ctx.stroke();
  }
  const gradient = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35, planet.y - planet.radius * 0.35, planet.radius * 0.1,
    planet.x, planet.y, planet.radius,
  );
  gradient.addColorStop(0, shade(planet.color, 1.5));
  gradient.addColorStop(0.55, planet.color);
  gradient.addColorStop(1, shade(planet.color, 0.35));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  for (const crater of planet.craters) {
    ctx.beginPath();
    ctx.arc(planet.x + crater.dx, planet.y + crater.dy, crater.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (planet.ring) {
    ctx.strokeStyle = 'rgba(220, 210, 190, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.radius * 1.7, planet.radius * 0.45, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (selected) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const label = planet.scanned
    ? `${planet.name} · ${scanReport(planet)}`
    : planet.name;
  text(ctx, label, planet.x, planet.y + planet.radius + 15, 13, selected ? GOLD : INK, 600, 'center');
  text(ctx, planet.nameEn, planet.x, planet.y + planet.radius + 31, 9, MUTED, 400, 'center');
  if (planet.scanned && planet.artifact && !planet.artifactTaken) {
    text(ctx, '◈ 文物信号', planet.x, planet.y - planet.radius - 14, 11, GOLD, 600, 'center');
  }
  if (planet.mined) {
    text(ctx, '已开采', planet.x, planet.y - planet.radius - 14, 11, MUTED, 400, 'center');
  }
}

function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 10 + Math.sin(t * 40) * 4;
    ctx.fillStyle = 'rgba(255, 170, 60, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-12 - flicker, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, 8);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#59c2ff';
  ctx.beginPath();
  ctx.arc(4, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function chip(ctx, x, label, value, color) {
  text(ctx, label, x, TOPBAR.y + 20, 12, MUTED, 600);
  const labelWidth = ctx.measureText(label).width;
  text(ctx, value, x + labelWidth + 6, TOPBAR.y + 20, 14, color, 700);
  return x + labelWidth + 6 + ctx.measureText(value).width + 26;
}

function drawTopBar(ctx, state) {
  panel(ctx, TOPBAR.x, TOPBAR.y, TOPBAR.width, TOPBAR.height);
  let x = TOPBAR.x + 16;
  const fuelColor = state.ship.fuel < 25 ? '#ff6b6b' : INK;
  x = chip(ctx, x, '燃料 FUEL', String(Math.round(state.ship.fuel)), fuelColor);
  x = chip(ctx, x, '金属 METAL', String(state.resources.metal), INK);
  x = chip(ctx, x, '晶体 CRYSTAL', String(state.resources.crystal), INK);
  x = chip(ctx, x, '文物 ARTIFACTS', `${state.resources.artifacts}/${MISSION.artifactsToWin}`, GOLD);
  x = chip(ctx, x, '积分 SCORE', String(state.score), INK);
  const left = Math.max(0, Math.ceil(MISSION.timeLimitSeconds - state.elapsed));
  const clock = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  text(ctx, `时间 TIME ${clock}`, TOPBAR.x + TOPBAR.width - 16, TOPBAR.y + 20, 14, left < 60 ? '#ff6b6b' : INK, 700, 'right');
}

function drawSidePanel(ctx, state) {
  panel(ctx, PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  let y = PANEL.y + 24;
  text(ctx, '任务 MISSION', PANEL.x + 16, y, 12, MUTED, 700);
  y += 26;
  text(ctx, '回收 3 件古代文物', PANEL.x + 16, y, 15, INK, 600);
  y += 22;
  text(ctx, `文物 ${state.resources.artifacts} / ${MISSION.artifactsToWin}　·　已扫描 ${state.stats.scanned} 颗行星`, PANEL.x + 16, y, 12, MUTED);
  y += 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(PANEL.x + 16, y, PANEL.width - 32, 6);
  ctx.fillStyle = GOLD;
  ctx.fillRect(PANEL.x + 16, y, (PANEL.width - 32) * (state.resources.artifacts / MISSION.artifactsToWin), 6);
  y += 30;
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, y);
  ctx.lineTo(PANEL.x + PANEL.width - 16, y);
  ctx.stroke();
  y += 26;
  text(ctx, '选中天体 SELECTED', PANEL.x + 16, y, 12, MUTED, 700);
  y += 26;
  const target = state.selected;
  if (!target) {
    text(ctx, '未选中任何天体', PANEL.x + 16, y, 14, INK, 600);
    y += 22;
    text(ctx, '点击一颗行星选中它。', PANEL.x + 16, y, 12, MUTED);
  } else if (target.name === '曙光站') {
    text(ctx, '曙光站 DAWN STATION', PANEL.x + 16, y, 15, GOLD, 700);
    y += 22;
    text(ctx, '靠近即可补充燃料。', PANEL.x + 16, y, 12, MUTED);
  } else {
    text(ctx, `${target.name} ${target.nameEn}`, PANEL.x + 16, y, 15, INK, 700);
    y += 22;
    const kind = target.kind === 'metal' ? '金属行星' : '晶体行星';
    text(ctx, `${kind}　·　半径 ${target.radius}`, PANEL.x + 16, y, 12, MUTED);
    y += 22;
    if (target.scanned) {
      text(ctx, scanReport(target), PANEL.x + 16, y, 12, INK);
      y += 20;
      if (target.artifact && !target.artifactTaken) text(ctx, '◈ 探测到文物信号', PANEL.x + 16, y, 12, GOLD, 600);
      else if (target.remaining > 0) text(ctx, '可开采', PANEL.x + 16, y, 12, INK);
      else text(ctx, '已采空', PANEL.x + 16, y, 12, MUTED);
    } else {
      text(ctx, '未扫描：飞近后按 Q 扫描', PANEL.x + 16, y, 12, MUTED);
    }
  }
  y += 34;
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, y);
  ctx.lineTo(PANEL.x + PANEL.width - 16, y);
  ctx.stroke();
  y += 26;
  text(ctx, '操作 CONTROLS', PANEL.x + 16, y, 12, MUTED, 700);
  const controls = [
    'WASD / 方向键：推进（带惯性）',
    '点击行星：选中 / 扫描 / 采矿',
    'Q：扫描　E：采矿',
    '靠近曙光站：补充燃料',
    'R：重新开始',
  ];
  for (const line of controls) {
    y += 22;
    text(ctx, line, PANEL.x + 16, y, 12, INK);
  }
  if (state.ship.fuel < 25 && state.screen === SCREEN_PLAY) {
    y += 30;
    text(ctx, '⚠ 燃料不足，返回曙光站！', PANEL.x + 16, y, 13, '#ff6b6b', 700);
  }
}

function drawLogPanel(ctx, state) {
  panel(ctx, LOG.x, LOG.y, LOG.width, LOG.height);
  text(ctx, '发现日志 DISCOVERY LOG', LOG.x + 16, LOG.y + 18, 12, MUTED, 700);
  const entries = recentLog(state.log, 3);
  let y = LOG.y + 40;
  if (entries.length === 0) {
    text(ctx, '暂无发现 — 飞向一颗行星，扫描它。', LOG.x + 16, y, 13, MUTED);
    return;
  }
  for (const entry of entries) {
    text(ctx, entry.stamp, LOG.x + 16, y, 12, GOLD, 600);
    text(ctx, entry.text, LOG.x + 76, y, 13, INK);
    y += 20;
  }
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(4, 8, 18, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawTitle(ctx, state, timeSeconds) {
  dim(ctx);
  panel(ctx, 340, 150, 600, 380);
  text(ctx, '星尘打捞者', 640, 215, 46, INK, 800, 'center');
  text(ctx, 'S T A R L I G H T   S A L V A G E', 640, 258, 15, GOLD, 600, 'center');
  text(ctx, '驾驶打捞船穿越星图，扫描十颗行星，', 640, 310, 15, INK, 400, 'center');
  text(ctx, '回收三件失落的古代文物 — 别让燃料见底。', 640, 334, 15, INK, 400, 'center');
  text(ctx, 'WASD / 方向键推进 · 点击行星选中 · Q 扫描 · E 采矿', 640, 384, 13, MUTED, 400, 'center');
  text(ctx, '靠近曙光站可以补充燃料', 640, 408, 13, MUTED, 400, 'center');
  const pulse = 0.6 + 0.4 * Math.sin(timeSeconds * 2.5);
  text(ctx, '点击任意处或按 Enter 开始', 640, 468, 16, `rgba(255, 209, 102, ${pulse})`, 700, 'center');
}

function drawEnd(ctx, state, headline, subline) {
  dim(ctx);
  panel(ctx, 330, 120, 620, 470);
  text(ctx, headline, 640, 168, 38, GOLD, 800, 'center');
  text(ctx, subline, 640, 210, 14, INK, 400, 'center');
  const rows = [
    ['古代文物', `${state.resources.artifacts} / ${MISSION.artifactsToWin}`],
    ['金属', `${state.resources.metal} 单元`],
    ['晶体', `${state.resources.crystal} 单元`],
    ['积分', String(state.score)],
    ['用时', `${Math.floor(state.elapsed / 60)} 分 ${Math.floor(state.elapsed % 60)} 秒`],
    ['扫描行星', `${state.stats.scanned} 颗`],
  ];
  let y = 258;
  for (const [label, value] of rows) {
    text(ctx, label, 480, y, 14, MUTED, 400);
    text(ctx, value, 800, y, 14, INK, 700, 'right');
    y += 26;
  }
  y += 10;
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath();
  ctx.moveTo(380, y);
  ctx.lineTo(900, y);
  ctx.stroke();
  y += 22;
  text(ctx, '发现日志', 480, y, 12, MUTED, 700);
  y += 20;
  for (const entry of recentLog(state.log, 3)) {
    text(ctx, entry.stamp, 480, y, 12, GOLD, 600);
    const short = entry.text.length > 42 ? `${entry.text.slice(0, 42)}…` : entry.text;
    text(ctx, short, 540, y, 12, INK);
    y += 20;
  }
  text(ctx, '按 R 再来一次', 640, 556, 15, GOLD, 700, 'center');
}
