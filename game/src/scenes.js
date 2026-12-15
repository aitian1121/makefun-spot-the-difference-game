// The three hand-drawn night scenes. Every picture is vector art painted
// with Canvas 2D paths and gradients — no image files, no network.
// drawScene(ctx, level, variant, seed, timeMs) paints one panel in local
// 560x560 coordinates. variant 0 is the left (original) picture; variant 1
// is the right picture with the level's 7 differences applied.
import { makeRng } from './random.js';

const TAU = Math.PI * 2;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 560, 560);
}

/** A glowing paper lantern hanging from (x, y): body + caps + tassel. */
function paperLantern(ctx, x, y, r, color, lit) {
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(x - 3, y - r - 8, 6, 6);
  ctx.fillRect(x - 3, y + r + 2, 6, 6);
  const g = ctx.createRadialGradient(x, y, 2, x, y, r + 6);
  if (lit) {
    g.addColorStop(0, color);
    g.addColorStop(1, '#a33327');
  } else {
    g.addColorStop(0, '#5a4636');
    g.addColorStop(1, '#3c2c22');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,20,10,0.55)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55, r * 1.15, 0, -1.1 + i * 0.15, 1.1 + i * 0.15);
    ctx.stroke();
  }
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 8);
  ctx.lineTo(x, y + r + 20);
  ctx.stroke();
}

/** Full moon, or a crescent when `bitten` (variant 1 of diff 0, level 0). */
function moon(ctx, x, y, r, bitten) {
  const g = ctx.createRadialGradient(x - 8, y - 8, 4, x, y, r + 10);
  g.addColorStop(0, '#fff7d6');
  g.addColorStop(1, '#e8c97a');
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  if (bitten) {
    ctx.fillStyle = '#1c2438';
    circle(ctx, x + 16, y - 8, r * 0.85);
  }
}

/** A sitting cat; tailUp decides the tail's curve (diff 2, level 0). */
function sittingCat(ctx, x, y, scale, tailUp) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2e2a33';
  ellipse(ctx, 0, 0, 26, 18); // body
  circle(ctx, 14, -22, 13); // head
  ctx.beginPath(); // ears
  ctx.moveTo(4, -30); ctx.lineTo(8, -42); ctx.lineTo(14, -31);
  ctx.moveTo(16, -32); ctx.lineTo(22, -42); ctx.lineTo(26, -30);
  ctx.fill();
  ctx.fillStyle = '#f2b544'; // eyes
  circle(ctx, 10, -24, 2);
  circle(ctx, 19, -24, 2);
  ctx.strokeStyle = '#2e2a33'; // tail
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, 6);
  if (tailUp) ctx.quadraticCurveTo(-40, -6, -34, -26);
  else ctx.quadraticCurveTo(-40, 14, -30, 20);
  ctx.stroke();
  ctx.restore();
}

/** A koi fish seen from above, swimming at angle `a`. */
function koi(ctx, x, y, a, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = color;
  ellipse(ctx, 0, 0, 20, 8);
  ctx.beginPath(); // tail
  ctx.moveTo(-18, 0); ctx.lineTo(-30, -8); ctx.lineTo(-30, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  circle(ctx, 8, -2, 3);
  circle(ctx, -2, 3, 2);
  ctx.restore();
}

/** A stone garden lantern; `lit` decides whether its window glows. */
function stoneLantern(ctx, x, y, lit) {
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(x - 16, y - 58, 32, 12); // roof
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 58); ctx.lineTo(x, y - 78); ctx.lineTo(x + 22, y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a7266';
  ctx.fillRect(x - 10, y - 46, 20, 26); // light box
  ctx.fillStyle = lit ? '#ffd97a' : '#4a4238';
  ctx.fillRect(x - 6, y - 42, 12, 18);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 33, 2, x, y - 33, 46);
    g.addColorStop(0, 'rgba(255,217,122,0.5)');
    g.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = g;
    circle(ctx, x, y - 33, 46);
  }
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(x - 5, y - 20, 10, 26); // post
  ctx.fillRect(x - 18, y + 6, 36, 8); // base
}

/* ---------------- Level 0 · Lantern Courtyard ---------------- */

function drawCourtyard(ctx, variant, rng) {
  sky(ctx, '#1c2438', '#3a2a3a');
  moon(ctx, 448, 78, 30, variant === 1);
  // stars
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  for (let i = 0; i < 26; i += 1) circle(ctx, rng() * 560, rng() * 200, 1.2);
  // courtyard floor
  ctx.fillStyle = '#4a3b33';
  ctx.fillRect(0, 380, 560, 180);
  ctx.fillStyle = '#54443a';
  for (let y = 400; y < 560; y += 28) ctx.fillRect(0, y, 560, 2);
  // back wall with the cat
  ctx.fillStyle = '#5d4038';
  ctx.fillRect(0, 268, 220, 52);
  ctx.fillStyle = '#6d4c42';
  ctx.fillRect(0, 268, 220, 8);
  sittingCat(ctx, 96, 300, 1, variant === 0);
  // plum tree, left
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(60, 380); ctx.quadraticCurveTo(70, 280, 90, 190);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(82, 240); ctx.quadraticCurveTo(120, 200, 150, 170);
  ctx.moveTo(86, 220); ctx.quadraticCurveTo(50, 180, 40, 140);
  ctx.stroke();
  ctx.fillStyle = '#e78aa5';
  const blossoms = [[120, 150], [150, 168], [42, 138], [95, 185], [130, 205], [70, 160]];
  blossoms.forEach(([bx, by], i) => {
    if (variant === 1 && i === 0) return; // one blossom missing
    circle(ctx, bx, by, 7);
    circle(ctx, bx + 8, by + 4, 6);
  });
  // lantern string across the top
  ctx.strokeStyle = '#2a1c14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 40); ctx.quadraticCurveTo(280, 70, 560, 40);
  ctx.stroke();
  [80, 160, 240, 280, 360, 440, 510].forEach((lx, i) => {
    if (variant === 1 && i === 3) return; // one lantern missing
    paperLantern(ctx, lx, 52, 15, '#e0492f', true);
  });
  // wooden gate, right
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(470, 180, 70, 200);
  ctx.fillStyle = '#54381e';
  ctx.fillRect(470, 180, 70, 10);
  ctx.fillRect(500, 180, 8, 200);
  paperLantern(ctx, 500, 210, 14, variant === 1 ? '#f2b544' : '#e0492f', true);
  // koi pond, bottom centre-right
  ctx.fillStyle = '#274b5f';
  ellipse(ctx, 330, 470, 130, 62);
  ctx.fillStyle = '#2f5d75';
  ellipse(ctx, 330, 470, 112, 50);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(330, 470, 90, 36, 0, 0.4, 2.2); ctx.stroke();
  koi(ctx, 300, 460, 0.2, '#e86a4a');
  koi(ctx, 360, 485, -0.4, '#f2f2f2');
  if (variant === 0) koi(ctx, 330, 440, 2.6, '#f2b544'); // third koi
  // stone lantern
  stoneLantern(ctx, 470, 330, variant === 0);
}

/* ---------------- Level 1 · Night Market Stall ---------------- */

function drawMarket(ctx, variant, rng) {
  sky(ctx, '#241a2e', '#4a2c33');
  // string lights across the top
  ctx.strokeStyle = '#2a1c14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 48); ctx.quadraticCurveTo(280, 74, 560, 48);
  ctx.stroke();
  [60, 130, 200, 270, 340, 410, 480].forEach((lx, i) => {
    const lit = !(variant === 1 && i === 1); // one bulb out
    ctx.fillStyle = lit ? '#ffd97a' : '#4a3a30';
    circle(ctx, lx, 62, 7);
    if (lit) {
      ctx.fillStyle = 'rgba(255,217,122,0.35)';
      circle(ctx, lx, 62, 13);
    }
  });
  // sign board
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(240, 108, 120, 46);
  ctx.strokeStyle = '#4a2f18';
  ctx.lineWidth = 3;
  ctx.strokeRect(240, 108, 120, 46);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(variant === 1 ? '禄' : '福', 300, 132);
  // striped awning
  for (let i = 0; i < 8; i += 1) {
    const stripe = i % 2 === 0;
    let color = stripe ? '#c0392b' : '#f7ead0';
    if (variant === 1 && i === 3) color = '#c0392b'; // one stripe changed
    ctx.fillStyle = color;
    ctx.fillRect(90 + i * 48, 180, 48, 34);
  }
  ctx.fillStyle = '#8a2f24';
  ctx.fillRect(84, 214, 396, 8);
  // stall counter and bowls
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(100, 380, 360, 90);
  ctx.fillStyle = '#54381e';
  ctx.fillRect(100, 380, 360, 10);
  ctx.fillStyle = '#f2ede2';
  ellipse(ctx, 210, 372, 34, 12);
  ctx.fillStyle = '#d8443c';
  ellipse(ctx, 210, 368, 26, 7);
  if (variant === 0) { // steam rising from the hot bowl
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(200, 350); ctx.quadraticCurveTo(214, 320, 202, 290); ctx.quadraticCurveTo(194, 268, 206, 250);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(222, 352); ctx.quadraticCurveTo(210, 322, 222, 296);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2ede2';
  ellipse(ctx, 320, 372, 30, 11);
  ctx.fillStyle = '#7fb069';
  ellipse(ctx, 320, 368, 22, 6);
  // crate of oranges
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(380, 420, 90, 44);
  ctx.fillStyle = '#f28c28';
  const oranges = [[398, 414], [420, 408], [442, 414], [408, 428], [432, 428]];
  oranges.forEach(([ox, oy], i) => {
    if (variant === 1 && i === 4) return; // one orange missing
    circle(ctx, ox, oy, 10);
  });
  ctx.fillStyle = '#7fb069';
  circle(ctx, 420, 400, 4);
  // bicycle leaning at the right
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(500, 500, 26, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(545, 500, 26, 0, TAU); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(500, 500); ctx.lineTo(522, 462); ctx.lineTo(545, 500);
  ctx.moveTo(522, 462); ctx.lineTo(512, 440); ctx.moveTo(522, 462); ctx.lineTo(536, 444);
  ctx.stroke();
  if (variant === 0) { // bell on the handlebar
    ctx.fillStyle = '#f2b544';
    circle(ctx, 536, 440, 6);
  }
  // the stall cat
  if (variant === 0) sittingCat(ctx, 90, 470, 0.9, true);
  // ground
  ctx.fillStyle = '#3a2a26';
  ctx.fillRect(0, 520, 560, 40);
}

/* ---------------- Level 2 · Garden Pond at Dusk ---------------- */

function drawPond(ctx, variant, rng) {
  sky(ctx, '#2b1e3a', '#5a3a4a');
  moon(ctx, 90, 80, 26, false);
  // bamboo grove, left
  ctx.strokeStyle = '#4a7a3a';
  ctx.lineWidth = 8;
  [40, 62, 84].forEach((bx, i) => {
    if (variant === 1 && i === 1) return; // one bamboo stalk missing
    ctx.beginPath();
    ctx.moveTo(bx, 330); ctx.lineTo(bx - 6, 120);
    ctx.stroke();
  });
  ctx.fillStyle = '#5d8a4a';
  for (let i = 0; i < 8; i += 1) {
    ellipse(ctx, 30 + rng() * 70, 130 + rng() * 120, 16, 6);
  }
  // fireflies at fixed spots, so the missing one (index 4) is findable
  const fireflies = [[400, 80], [430, 110], [520, 90], [490, 150], [470, 120], [410, 160], [540, 130], [450, 70], [510, 170]];
  fireflies.forEach(([fx, fy], i) => {
    if (variant === 1 && i === 4) return; // one firefly missing
    ctx.fillStyle = 'rgba(255,230,120,0.9)';
    circle(ctx, fx, fy, 3);
    ctx.fillStyle = 'rgba(255,230,120,0.25)';
    circle(ctx, fx, fy, 9);
  });
  // pond water
  const g = ctx.createLinearGradient(0, 250, 0, 560);
  g.addColorStop(0, '#2f5d75');
  g.addColorStop(1, '#1d3a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 250, 560, 310);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(120 + i * 80, 300 + i * 44, 40, 8, 0, 0.2, 2.6);
    ctx.stroke();
  }
  // moon reflection
  if (variant === 0) {
    ctx.fillStyle = 'rgba(255,240,190,0.55)';
    ellipse(ctx, 280, 470, 34, 10);
    ellipse(ctx, 280, 492, 22, 6);
  }
  // lily pads and lotus
  ctx.fillStyle = '#4a7a3a';
  [[120, 420], [250, 470], [380, 400], [430, 500]].forEach(([px, py]) => ellipse(ctx, px, py, 34, 12));
  ctx.fillStyle = variant === 1 ? '#f2f2f2' : '#e78aa5'; // lotus colour
  for (let p = 0; p < 5; p += 1) {
    const a = (-Math.PI / 2) + (p - 2) * 0.5;
    ctx.beginPath();
    ctx.ellipse(380 + Math.cos(a) * 12, 392 + Math.sin(a) * 10, 7, 13, a, 0, TAU);
    ctx.fill();
  }
  circle(ctx, 380, 396, 6);
  // frogs
  function frog(fx, fy) {
    ctx.fillStyle = '#6a9a4a';
    ellipse(ctx, fx, fy, 20, 12);
    circle(ctx, fx - 10, fy - 10, 7);
    circle(ctx, fx + 10, fy - 10, 7);
    ctx.fillStyle = '#1d1420';
    circle(ctx, fx - 10, fy - 11, 2.5);
    circle(ctx, fx + 10, fy - 11, 2.5);
  }
  if (variant === 0) frog(150, 430); // one frog missing on the right
  frog(250, 472);
  // arched bridge
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(220, 330); ctx.quadraticCurveTo(300, 250, 380, 330);
  ctx.lineTo(380, 352); ctx.quadraticCurveTo(300, 272, 220, 352);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = variant === 1 ? '#f2b544' : '#c0392b'; // one plank colour
  ctx.fillRect(288, 288, 24, 10);
  ctx.fillStyle = '#7a2a20';
  ctx.fillRect(240, 300, 8, 40);
  ctx.fillRect(352, 300, 8, 40);
  // heron in the shallows
  if (variant === 0) {
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(500, 400); ctx.lineTo(500, 350); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(500, 350); ctx.quadraticCurveTo(516, 336, 528, 344); ctx.stroke();
    ctx.fillStyle = '#e8e2d4';
    ellipse(ctx, 498, 372, 16, 10);
    ctx.beginPath(); ctx.moveTo(528, 344); ctx.lineTo(544, 348); ctx.lineTo(528, 350); ctx.closePath(); ctx.fill();
  }
  // stone lantern on the far bank
  stoneLantern(ctx, 60, 250, true);
}

const PAINTERS = [drawCourtyard, drawMarket, drawPond];

export function drawScene(ctx, level, variant, seed, timeMs) {
  ctx.save();
  ctx.clearRect(0, 0, 560, 560);
  const rng = makeRng(seed * 1000 + level * 77 + 13);
  PAINTERS[level](ctx, variant, rng, timeMs);
  ctx.restore();
}
