// The whole mutable game state: one object, created fresh per run.
import {
  DIFFERENCES_PER_LEVEL,
  HINTS_PER_LEVEL,
  LEVELS,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEVEL_DONE = 'level-done';
export const SCREEN_WIN = 'win';
export const SCREEN_PAUSED = 'paused';

export function freshState(seed) {
  return {
    seed,
    screen: SCREEN_TITLE,
    level: 0,
    found: new Set(), // difference ids found on the current level
    score: 0,
    levelScore: 0,
    elapsedMs: 0,
    levelMs: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintFlash: null, // {id, untilMs} while a hint ring is pulsing
    wrongFlash: null, // {x, y, untilMs} while a wrong-click X shows
    wrongLockUntilMs: 0,
    message: '点击左右两图中的不同之处',
    muted: false,
    stars: [0, 0, 0],
    levelTimes: [0, 0, 0],
    totalScore: 0,
  };
}

export function levelName(state) {
  return LEVELS[state.level].name;
}

export function foundCount(state) {
  return state.found.size;
}

export function remainingCount(state) {
  return DIFFERENCES_PER_LEVEL - state.found.size;
}

export function levelComplete(state) {
  return state.found.size >= DIFFERENCES_PER_LEVEL;
}

/** Stars for a level from its clear time in seconds. */
export function starsForTime(seconds) {
  if (seconds <= 90) return 3;
  if (seconds <= 150) return 2;
  return 1;
}

export function startLevel(state, level) {
  state.level = level;
  state.found = new Set();
  state.levelScore = 0;
  state.levelMs = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintFlash = null;
  state.wrongFlash = null;
  state.screen = SCREEN_PLAY;
  state.message = '点击左右两图中的不同之处';
}
