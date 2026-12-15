// The 7 differences of each level, in panel-local coordinates (0..560).
// `id` is stable per level; `x, y, r` is the click target on either panel;
// `label` is the short name shown when a difference is found.
// The scene painters in scenes.js read `variant` (0 = left panel, 1 = right
// panel) and draw the altered version for each id on the right panel.
export const DIFFERENCES = [
  // Level 0 — Lantern Courtyard 灯笼庭院
  [
    { id: 0, x: 448, y: 78, r: 34, label: '月亮缺了一角' },
    { id: 1, x: 280, y: 52, r: 26, label: '少了一盏灯笼' },
    { id: 2, x: 96, y: 300, r: 30, label: '猫的尾巴垂下了' },
    { id: 3, x: 330, y: 445, r: 30, label: '少了一条锦鲤' },
    { id: 4, x: 120, y: 150, r: 26, label: '少了一朵梅花' },
    { id: 5, x: 470, y: 300, r: 28, label: '石灯笼灭了' },
    { id: 6, x: 500, y: 210, r: 28, label: '门灯变了颜色' },
  ],
  // Level 1 — Night Market Stall 夜市小摊
  [
    { id: 0, x: 130, y: 60, r: 24, label: '彩灯灭了一盏' },
    { id: 1, x: 210, y: 250, r: 30, label: '碗里的热气没了' },
    { id: 2, x: 420, y: 420, r: 28, label: '少了一个橘子' },
    { id: 3, x: 536, y: 440, r: 26, label: '车铃不见了' },
    { id: 4, x: 300, y: 130, r: 30, label: '招牌的字变了' },
    { id: 5, x: 90, y: 470, r: 30, label: '摊边的猫不见了' },
    { id: 6, x: 250, y: 190, r: 28, label: '棚布少了一道纹' },
  ],
  // Level 2 — Garden Pond at Dusk 荷塘暮色
  [
    { id: 0, x: 150, y: 430, r: 28, label: '少了一只青蛙' },
    { id: 1, x: 380, y: 400, r: 28, label: '荷花变了颜色' },
    { id: 2, x: 470, y: 120, r: 26, label: '少了一只萤火虫' },
    { id: 3, x: 280, y: 470, r: 30, label: '水中的月亮没了' },
    { id: 4, x: 60, y: 200, r: 26, label: '少了一竿竹子' },
    { id: 5, x: 505, y: 365, r: 30, label: '白鹭不见了' },
    { id: 6, x: 300, y: 300, r: 28, label: '桥板变了颜色' },
  ],
];

export function differencesFor(level) {
  return DIFFERENCES[level];
}

/** The difference whose circle contains panel-local point (x, y), or null. */
export function differenceAt(level, x, y) {
  for (const d of DIFFERENCES[level]) {
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}
