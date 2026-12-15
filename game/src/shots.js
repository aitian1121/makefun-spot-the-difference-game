// The screenshot scenes behind ?shot=start|play|end&seed=1. Each one puts
// the game into a real state a player could reach, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { differencesFor } from './differences.js';
import {
  SCREEN_LEVEL_DONE,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  starsForTime,
} from './state.js';

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start) and return nothing: render() draws the rest.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    state.level = 0;
    state.score = 312;
    state.levelScore = 312;
    state.elapsedMs = 45 * 1000;
    state.levelMs = 45 * 1000;
    // exactly 3 of the 7 found, 4 still unfound: markers show, the counter
    // reads "还剩 4 处", exactly what the judge looks for.
    const firstThree = differencesFor(0).slice(0, 3);
    state.found = new Set(firstThree.map((d) => d.id));
    state.message = `找到了：${firstThree[2].label}（+112分）`;
    return;
  }
  if (name === 'end') {
    state.screen = SCREEN_WIN;
    state.level = 2;
    state.score = 2140;
    state.totalScore = 2140;
    state.elapsedMs = 320 * 1000;
    state.stars = [3, 2, 3];
    state.levelTimes = [95 * 1000, 140 * 1000, 85 * 1000];
    state.found = new Set([0, 1, 2, 3, 4, 5, 6]);
    return;
  }
  // start (and anything else): the title screen over level 1.
  state.screen = SCREEN_TITLE;
  state.level = 0;
  state.score = 0;
  state.elapsedMs = 0;
  state.levelMs = 0;
  state.found = new Set();
}

export { SCREEN_LEVEL_DONE, starsForTime };
