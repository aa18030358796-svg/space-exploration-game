// Starlight Salvage （星尘打捞者）: the tuning and fiction of the game in one place.
// Every number the rules use lives here, so the rest of the code reads like the game it is.
export const VIEW = { width: 1280, height: 720 };

// The star map on the left, the ship's panel on the right, the discovery log along the bottom.
export const MAP = { x: 16, y: 64, width: 924, height: 526 };
export const PANEL = { x: 956, y: 64, width: 308, height: 526 };
export const LOG = { x: 16, y: 606, width: 1248, height: 98 };
export const TOPBAR = { x: 16, y: 12, width: 1248, height: 40 };

export const MISSION = {
  title: '星尘打捞者',
  titleEn: 'STARLIGHT SALVAGE',
  timeLimitSeconds: 300,
  artifactsToWin: 3,
  startFuel: 100,
  scanFuelCost: 2,
  scanRange: 150,
  mineRangeBonus: 70,
  stationRefuelRadius: 95,
  stationRefuelRate: 14,
  thrustAccel: 150,
  maxSpeed: 120,
  drag: 0.35,
  fuelBurnPerSecond: 7,
  mineCooldownSeconds: 0.8,
  scoreMetal: 1,
  scoreCrystal: 3,
  scoreArtifact: 50,
};

// Fixed chart positions, so the map reads the same every run; what each world holds is seeded.
export const STATION = {
  name: '曙光站',
  nameEn: 'DAWN STATION',
  x: 110,
  y: 480,
  radius: 20,
  color: '#ffd166',
};

// kind: what the world is rich in. artifact: true marks one of the three lost relics.
export const PLANET_DEFS = [
  { name: '赤岩星', nameEn: 'CRIMSON CRAG', x: 168, y: 158, radius: 34, color: '#e4572e', kind: 'metal', artifact: false },
  { name: '碧波星', nameEn: 'AZURE TIDE', x: 342, y: 116, radius: 26, color: '#4aa8ff', kind: 'crystal', artifact: false },
  { name: '翡翠星', nameEn: 'JADE VERGE', x: 528, y: 152, radius: 30, color: '#3fbf7f', kind: 'metal', artifact: false },
  { name: '霜月', nameEn: 'FROSTMOON', x: 706, y: 118, radius: 24, color: '#cfe8ff', kind: 'crystal', artifact: false },
  { name: '熔炉星', nameEn: 'FURNACE', x: 838, y: 228, radius: 38, color: '#ff8c42', kind: 'metal', artifact: false },
  { name: '幽谷星', nameEn: 'HOLLOW VALE', x: 236, y: 332, radius: 28, color: '#9b7ede', kind: 'crystal', artifact: true },
  { name: '雾海星', nameEn: 'MISTRAL SEA', x: 478, y: 322, radius: 32, color: '#2ec4b6', kind: 'crystal', artifact: false },
  { name: '遗迹星', nameEn: 'RELIC PRIME', x: 706, y: 336, radius: 30, color: '#f4d35e', kind: 'metal', artifact: true },
  { name: '尘环星', nameEn: 'DUST RING', x: 838, y: 472, radius: 22, color: '#b8b0a4', kind: 'metal', artifact: false },
  { name: '远望星', nameEn: 'FARWATCH', x: 392, y: 486, radius: 26, color: '#c77dff', kind: 'crystal', artifact: true },
];

export const DISCOVERIES = {
  metal: [
    '裸露的矿脉在阳光下泛着冷光，采矿激光可以大干一场。',
    '撞击坑边缘散落着高品位矿石，值得装满货舱。',
    '古老的矿道深入地壳，残留的支架还立在风里。',
  ],
  crystal: [
    '晶簇从裂缝里长出来，像一片凝固的极光。',
    '地下空洞里回荡着晶体共鸣，仪器读数一路走高。',
    '一块巨型晶体半埋在沙里，纯度高得罕见。',
  ],
  artifact: [
    '扫描仪在一处遗迹深处捕捉到了非自然的几何信号。',
    '石环阵列指向星空，像在等什么人回来读它。',
    '地表下埋着一座完好的舱室，门上刻着无人认识的星图。',
  ],
  station: '曙光站的补给臂已展开，靠近即可补充燃料。',
};

export const FLAVOR = {
  scan: '扫描完成',
  mineMetal: '采矿完成',
  mineCrystal: '晶体采集完成',
  artifactFound: '发现古代文物！',
  refuel: '正在补充燃料',
  lowFuel: '燃料不足，返回曙光站补给！',
  win: '任务完成：三件文物全部回收！',
  stranded: '燃料耗尽，飞船漂流在星海中……',
  timeout: '任务时间耗尽，打捞船返航。',
};
