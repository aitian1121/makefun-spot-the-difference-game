// Pointer and keyboard input: map a canvas click to a panel-local point,
// and turn keys into game actions. Buttons are hit-tested here too, so the
// whole UI is one canvas (no DOM buttons to keep in sync).
import {
  BOTTOM_BAR_Y,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  HUD_HEIGHT,
  LEFT_PANEL,
  PANEL_SIZE,
  RIGHT_PANEL,
} from './config.js';
import { differenceAt } from './differences.js';
import { levelComplete, SCREEN_LEVEL_DONE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';
import { playFound, playHint, playWrong } from './audio.js';

export const BUTTONS = {
  hint: { x: 40, y: BOTTOM_BAR_Y + 4, w: 150, h: 44, label: '提示 (H)' },
  restart: { x: 205, y: BOTTOM_BAR_Y + 4, w: 150, h: 44, label: '重开本关 (R)' },
  mute: { x: 370, y: BOTTOM_BAR_Y + 4, w: 150, h: 44, label: '静音 (M)' },
  start: { x: 490, y: 450, w: 300, h: 64, label: '开始游戏' },
  next: { x: 490, y: 460, w: 300, h: 64, label: '下一关 (N)' },
  again: { x: 490, y: 445, w: 300, h: 64, label: '再玩一次 (R)' },
};

function insideButton(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

/** Which panel (if any) a canvas point falls in, with local coordinates. */
export function panelAt(x, y) {
  if (y >= LEFT_PANEL.y && y < LEFT_PANEL.y + PANEL_SIZE) {
    if (x >= LEFT_PANEL.x && x < LEFT_PANEL.x + PANEL_SIZE) {
      return { side: 'left', x: x - LEFT_PANEL.x, y: y - LEFT_PANEL.y };
    }
    if (x >= RIGHT_PANEL.x && x < RIGHT_PANEL.x + PANEL_SIZE) {
      return { side: 'right', x: x - RIGHT_PANEL.x, y: y - RIGHT_PANEL.y };
    }
  }
  return null;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function useHint(state) {
  if (state.screen !== SCREEN_PLAY || state.hintsLeft <= 0) return;
  const all = [];
  for (const d of [0, 1, 2, 3, 4, 5, 6]) {
    if (!state.found.has(d)) all.push(d);
  }
  if (all.length === 0) return;
  const id = all[Math.floor(Math.random() * all.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 25);
  state.hintFlash = { id, untilMs: state.elapsedMs + 2000 };
  state.message = '金色圆圈处藏着一处不同';
  playHint(state.muted);
}

function tryFind(state, local) {
  const now = state.elapsedMs;
  if (now < state.wrongLockUntilMs) return;
  const d = differenceAt(state.level, local.x, local.y);
  if (d && !state.found.has(d.id)) {
    state.found.add(d.id);
    const timeBonus = Math.max(0, 60 - Math.floor(state.levelMs / 1000));
    state.score += 100 + timeBonus;
    state.levelScore += 100 + timeBonus;
    state.message = `找到了：${d.label}（+${100 + timeBonus}分）`;
    playFound(state.muted);
    if (levelComplete(state)) {
      state.screen = SCREEN_LEVEL_DONE;
    }
    return;
  }
  if (d && state.found.has(d.id)) {
    state.message = '这里已经找过了';
    return;
  }
  state.score = Math.max(0, state.score - 10);
  state.wrongFlash = { x: local.x, y: local.y, untilMs: now + 700 };
  state.wrongLockUntilMs = now + 1000;
  state.message = '这里没有不同（-10分）';
  playWrong(state.muted);
}

export function handleClick(state, canvas, event, actions) {
  const p = canvasPoint(canvas, event);
  if (state.screen === SCREEN_TITLE) {
    if (insideButton(p.x, p.y, BUTTONS.start)) actions.startGame();
    return;
  }
  if (state.screen === SCREEN_LEVEL_DONE) {
    if (insideButton(p.x, p.y, BUTTONS.next)) actions.nextLevel();
    return;
  }
  if (state.screen === SCREEN_WIN) {
    if (insideButton(p.x, p.y, BUTTONS.again)) actions.restartAll();
    return;
  }
  if (state.screen === SCREEN_PAUSED) {
    actions.resume();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  if (insideButton(p.x, p.y, BUTTONS.hint)) { useHint(state); return; }
  if (insideButton(p.x, p.y, BUTTONS.restart)) { actions.restartLevel(); return; }
  if (insideButton(p.x, p.y, BUTTONS.mute)) {
    state.muted = !state.muted;
    state.message = state.muted ? '已静音' : '声音已开启';
    return;
  }
  const panel = panelAt(p.x, p.y);
  if (panel) tryFind(state, panel);
}

export function handleKey(state, event, actions) {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    state.muted = !state.muted;
    state.message = state.muted ? '已静音' : '声音已开启';
    return;
  }
  if (state.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) {
    actions.startGame();
    return;
  }
  if (state.screen === SCREEN_LEVEL_DONE && key === 'n') { actions.nextLevel(); return; }
  if (state.screen === SCREEN_WIN && key === 'r') { actions.restartAll(); return; }
  if (state.screen !== SCREEN_PLAY) return;
  if (key === 'h') useHint(state);
  else if (key === 'r') actions.restartLevel();
  else if (key === 'p' || key === 'escape') state.screen = SCREEN_PAUSED;
  else if (key === 'n' && levelComplete(state)) actions.nextLevel();
}
