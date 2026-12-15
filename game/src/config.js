// Shared geometry and tuning for Lantern Alley · 灯笼巷找不同.
// One canvas, two picture panels side by side, a HUD strip on top and a
// button strip at the bottom. All sizes are in CSS pixels of the canvas.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const PANEL_SIZE = 560;
export const LEFT_PANEL = { x: 40, y: 88 };
export const RIGHT_PANEL = { x: 680, y: 88 };
export const PANEL_GAP = 40;

export const HUD_HEIGHT = 72;
export const BOTTOM_BAR_Y = 660;

export const DIFFERENCES_PER_LEVEL = 7;
export const HINTS_PER_LEVEL = 3;
export const HINT_COST = 25;
export const FIND_POINTS = 100;
export const WRONG_CLICK_PENALTY = 10;
export const WRONG_CLICK_LOCK_MS = 1000;
export const HINT_FLASH_MS = 2000;

export const STAR_TIME_FAST = 90;
export const STAR_TIME_MID = 150;

export const LEVELS = [
  { id: 0, name: '第一关 · 灯笼庭院', scene: 'courtyard' },
  { id: 1, name: '第二关 · 夜市小摊', scene: 'market' },
  { id: 2, name: '第三关 · 荷塘暮色', scene: 'pond' },
];

export const PALETTE = {
  hudBg: '#1d1420',
  hudLine: '#4a2f3a',
  cream: '#f7ead0',
  gold: '#f2b544',
  red: '#d8443c',
  softRed: '#e86a5a',
  green: '#7fb069',
  panelFrame: '#3a2430',
};
