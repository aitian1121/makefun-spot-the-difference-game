// Everything drawn on the canvas besides the two pictures themselves:
// the HUD, the panel frames and labels, the found markers, the wrong-click
// X, the hint pulse, and the title / level-done / win / paused overlays.
import {
  BOTTOM_BAR_Y,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  HUD_HEIGHT,
  LEFT_PANEL,
  PALETTE,
  PANEL_SIZE,
  RIGHT_PANEL,
} from './config.js';
import { differencesFor } from './differences.js';
import { BUTTONS } from './input.js';
import {
  SCREEN_LEVEL_DONE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  foundCount,
  levelName,
  remainingCount,
  starsForTime,
} from './state.js';
import { drawScene } from './scenes.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, b, label, enabled) {
  ctx.fillStyle = enabled ? '#f2b544' : '#5a4a42';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.fillStyle = enabled ? '#241812' : '#cbb9a8';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);
  ctx.fillStyle = PALETTE.hudLine;
  ctx.fillRect(0, HUD_HEIGHT - 2, CANVAS_WIDTH, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('灯笼巷 · 找不同', 24, 30);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText(levelName(state), 300, 30);
  // the remaining counter: big, gold, impossible to miss
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`已找到 ${foundCount(state)}/7 · 还剩 ${remainingCount(state)} 处`, 640, 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '20px sans-serif';
  ctx.fillText(`时间 ${formatTime(state.elapsedMs)}`, 1000, 30);
  ctx.fillText(`分数 ${state.score}`, 1180, 30);
  ctx.textAlign = 'left';
}

function drawPanels(ctx, state, nowMs) {
  const labels = ['原图', '找不同'];
  [LEFT_PANEL, RIGHT_PANEL].forEach((panel, i) => {
    ctx.fillStyle = PALETTE.panelFrame;
    ctx.fillRect(panel.x - 6, panel.y - 6, PANEL_SIZE + 12, PANEL_SIZE + 12);
    ctx.save();
    ctx.beginPath();
    ctx.rect(panel.x, panel.y, PANEL_SIZE, PANEL_SIZE);
    ctx.clip();
    ctx.translate(panel.x, panel.y);
    drawScene(ctx, state.level, i, state.seed, nowMs);
    ctx.restore();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], panel.x + PANEL_SIZE / 2, panel.y - 18);
    ctx.textAlign = 'left';
  });
  // markers on the differences found, on both panels
  for (const d of differencesFor(state.level)) {
    if (!state.found.has(d.id)) continue;
    [LEFT_PANEL, RIGHT_PANEL].forEach((panel) => {
      ctx.strokeStyle = '#ff5a3c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(panel.x + d.x, panel.y + d.y, d.r + 6, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(panel.x + d.x, panel.y + d.y, d.r + 9, 0, TAU);
      ctx.stroke();
    });
  }
  // hint pulse on the next unfound difference
  if (state.hintFlash && nowMs < state.hintFlash.untilMs) {
    const d = differencesFor(state.level).find((x) => x.id === state.hintFlash.id);
    if (d) {
      const pulse = 1 + 0.15 * Math.sin(nowMs / 120);
      [LEFT_PANEL, RIGHT_PANEL].forEach((panel) => {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(panel.x + d.x, panel.y + d.y, (d.r + 8) * pulse, 0, TAU);
        ctx.stroke();
      });
    }
  }
  // wrong-click X on the right panel (drawn in panel-local coords)
  if (state.wrongFlash && nowMs < state.wrongFlash.untilMs) {
    const { x, y } = state.wrongFlash;
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const cx = RIGHT_PANEL.x + x;
    const cy = RIGHT_PANEL.y + y;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 12); ctx.lineTo(cx + 12, cy + 12);
    ctx.moveTo(cx + 12, cy - 12); ctx.lineTo(cx - 12, cy + 12);
    ctx.stroke();
  }
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, BOTTOM_BAR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - BOTTOM_BAR_Y);
  button(ctx, BUTTONS.hint, `提示 (H) ×${state.hintsLeft}`, state.hintsLeft > 0);
  button(ctx, BUTTONS.restart, '重开本关 (R)', true);
  button(ctx, BUTTONS.mute, state.muted ? '取消静音 (M)' : '静音 (M)', true);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 540, BOTTOM_BAR_Y + 26);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(10,6,12,0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function overlayCard(ctx, y, h) {
  ctx.fillStyle = 'rgba(29,20,32,0.96)';
  roundRect(ctx, 340, y, 600, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 340, y, 600, h, 16);
  ctx.stroke();
}

function drawTitle(ctx, state) {
  dim(ctx);
  overlayCard(ctx, 110, 450);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('灯笼巷 · 找不同', 640, 190);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '22px sans-serif';
  ctx.fillText('Lantern Alley — Spot the Difference', 640, 232);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText('左右两幅夜景图里藏着 7 处不同，点一点把它们找出来。', 640, 290);
  ctx.fillText('找对 +100 分，点错 -10 分；按 H 可以提示，3 关全部找完获胜。', 640, 322);
  ctx.fillText('鼠标点击找不同 · H 提示 · R 重开 · P 暂停 · M 静音', 640, 354);
  button(ctx, BUTTONS.start, '开始游戏', true);
  ctx.fillStyle = '#a89478';
  ctx.font = '16px sans-serif';
  ctx.fillText('原创手绘场景 · 无网络 · 键盘鼠标均可玩', 640, 545);
  ctx.textAlign = 'left';
}

function drawLevelDone(ctx, state) {
  dim(ctx);
  overlayCard(ctx, 150, 390);
  const seconds = Math.floor(state.levelMs / 1000);
  const stars = starsForTime(seconds);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(`${levelName(state)} · 找齐了！`, 640, 215);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '24px sans-serif';
  ctx.fillText(`用时 ${formatTime(state.levelMs)}   本关得分 ${state.levelScore}`, 640, 275);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 330);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '19px sans-serif';
  ctx.fillText(state.level < 2 ? '下一关是新的夜景，还有 7 处不同等你。' : '三关全部找齐，看看总成绩！', 640, 380);
  button(ctx, BUTTONS.next, state.level < 2 ? '下一关 (N)' : '查看总成绩 (N)', true);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  dim(ctx);
  overlayCard(ctx, 120, 420);
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('三关找齐 · 通关！', 640, 185);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '24px sans-serif';
  ctx.fillText(`总分 ${state.totalScore}   总用时 ${formatTime(state.elapsedMs)}`, 640, 245);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('★'.repeat(totalStars) + '☆'.repeat(9 - totalStars), 640, 300);
  ctx.fillStyle = '#d8c9a8';
  ctx.font = '19px sans-serif';
  ctx.fillText('灯笼巷的 21 处不同全部找到，眼睛真尖。', 640, 355);
  button(ctx, BUTTONS.again, '再玩一次 (R)', true);
  ctx.fillStyle = '#a89478';
  ctx.font = '16px sans-serif';
  ctx.fillText('原创手绘场景 · 灯笼巷找不同', 640, 530);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('已暂停', 640, 340);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText('点一下或按 P 继续', 640, 385);
  ctx.textAlign = 'left';
}

export function render(ctx, state, nowMs) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#14101a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawHud(ctx, state);
  drawPanels(ctx, state, nowMs);
  drawBottomBar(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state);
  else if (state.screen === SCREEN_LEVEL_DONE) drawLevelDone(ctx, state);
  else if (state.screen === SCREEN_WIN) drawWin(ctx, state);
  else if (state.screen === SCREEN_PAUSED) drawPaused(ctx);
}
