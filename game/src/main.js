// Boot and game loop for Lantern Alley · 灯笼巷找不同.
// Reads ?shot= and ?seed=, wires canvas input, ticks the timer and renders.
import { CANVAS_HEIGHT, CANVAS_WIDTH, LEVELS } from './config.js';
import { handleClick, handleKey } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import {
  SCREEN_LEVEL_DONE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  freshState,
  levelComplete,
  starsForTime,
  startLevel,
} from './state.js';
import { playClick, playWin } from './audio.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');
const state = freshState(seed);

function finishLevel() {
  const seconds = state.levelMs / 1000;
  state.stars[state.level] = starsForTime(seconds);
  state.levelTimes[state.level] = state.levelMs;
  state.totalScore = state.score;
  playWin(state.muted);
}

const actions = {
  startGame() {
    playClick(state.muted);
    state.score = 0;
    state.totalScore = 0;
    state.elapsedMs = 0;
    state.stars = [0, 0, 0];
    state.levelTimes = [0, 0, 0];
    startLevel(state, 0);
    announce();
  },
  restartLevel() {
    playClick(state.muted);
    startLevel(state, state.level);
    announce();
  },
  restartAll() {
    actions.startGame();
  },
  nextLevel() {
    playClick(state.muted);
    if (state.level < LEVELS.length - 1) {
      startLevel(state, state.level + 1);
    } else {
      state.screen = SCREEN_WIN;
      state.totalScore = state.score;
    }
    announce();
  },
  resume() {
    if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
  },
};

canvas.addEventListener('click', (event) => {
  handleClick(state, canvas, event, actions);
  announce();
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  handleKey(state, event, actions);
  announce();
});

function announce() {
  if (!statusLine) return;
  const remaining = 7 - state.found.size;
  statusLine.textContent =
    state.screen === SCREEN_TITLE
      ? '灯笼巷找不同：标题画面，点击开始游戏。'
      : `${LEVELS[state.level].name}：已找到 ${state.found.size} 处，还剩 ${remaining} 处，分数 ${state.score}。`;
}

let lastTick = performance.now();
let levelDoneHandled = false;

function tick(now) {
  const dt = Math.min(100, now - lastTick);
  lastTick = now;
  if (state.screen === SCREEN_PLAY) {
    state.elapsedMs += dt;
    state.levelMs += dt;
  }
  if (state.screen === SCREEN_LEVEL_DONE && !levelDoneHandled) {
    levelDoneHandled = true;
    finishLevel();
  }
  if (state.screen !== SCREEN_LEVEL_DONE) levelDoneHandled = false;
  render(ctx, state, now);
  requestAnimationFrame(tick);
}

if (shot) {
  stageShot(shot, state);
  // Screenshots render one deterministic frame: draw once now, and keep the
  // loop running (it repaints the same state; the timer only advances while
  // playing, and the play shot's numbers are staged, so frames stay stable
  // for the first seconds — screenshot tools capture immediately on load).
  render(ctx, state, 0);
  announce();
  requestAnimationFrame(tick);
} else {
  state.screen = SCREEN_TITLE;
  announce();
  requestAnimationFrame(tick);
}

// Keep the screen-reader line fresh while playing.
setInterval(() => {
  if (state.screen === SCREEN_PLAY && state.found.size > 0) announce();
}, 5000);

export { state, levelComplete };
