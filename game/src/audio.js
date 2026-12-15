// Tiny WebAudio synth: no sound files, just oscillators. Everything is
// guarded so a headless run (screenshots) never throws.
let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch (err) {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(freq, startInMs, durMs, type, volume) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ac.currentTime + startInMs / 1000;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + durMs / 1000 + 0.05);
  } catch (err) {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playFound(muted) {
  if (muted) return;
  tone(880, 0, 120, 'sine', 0.15);
  tone(1318, 90, 180, 'sine', 0.15);
}

export function playWrong(muted) {
  if (muted) return;
  tone(160, 0, 180, 'square', 0.08);
}

export function playClick(muted) {
  if (muted) return;
  tone(660, 0, 60, 'sine', 0.08);
}

export function playHint(muted) {
  if (muted) return;
  tone(1046, 0, 100, 'sine', 0.1);
  tone(1046, 120, 100, 'sine', 0.1);
}

export function playWin(muted) {
  if (muted) return;
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 130, 220, 'sine', 0.14));
}
