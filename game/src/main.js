// Twin Pictures — a spot-the-difference game.
// Two near-identical procedural paintings side by side; click either picture
// where they differ. Twelve themed scenes, campaign / zen / daily / endless
// modes, stars, hints, combo scoring, procedural sound, saved progress.
// Keyboard: arrows/WASD move the loupe, Enter/Space clicks, H hint, P pause,
// M mute, Esc back. Mouse and touch click directly. No network, no assets.

import { drawObject, rr, circ, ell, shade } from './art.js';
import { SCENES, DIFF_COUNTS, MUT_LABEL, buildScene, paintBackdrop, PW, PH } from './scenes.js';

const W = 1280, H = 720;
const PANEL_Y = 96, LEFT_X = 24, RIGHT_X = W - 24 - PW;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const FONT = '"Avenir Next","Segoe UI",system-ui,sans-serif';
const SERIF = 'Georgia,"Times New Roman",serif';

// ---------- saved progress ----------
let save = { stars: {}, unlocked: 1, best: 0, muted: false, dailyDone: '' };
try { Object.assign(save, JSON.parse(localStorage.getItem('twin-pictures') || '{}')); } catch { /* fresh */ }
const persist = () => { try { localStorage.setItem('twin-pictures', JSON.stringify(save)); } catch { /* private mode */ } };

// ---------- audio (procedural WebAudio) ----------
let AC = null;
function tone(f, dur = .12, type = 'sine', vol = .16, when = 0, slide = 0) {
  if (save.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
  } catch { /* no audio */ }
}
const sfx = {
  found: combo => { tone(660 + combo * 60, .14, 'sine', .18); tone(990 + combo * 60, .18, 'sine', .14, .07); },
  wrong: () => tone(160, .22, 'sawtooth', .08, 0, -70),
  hint: () => { tone(880, .12, 'triangle', .14); tone(1174, .16, 'triangle', .12, .09); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .24, 'triangle', .16, i * .11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, .3, 'triangle', .14, i * .16)),
  click: () => tone(520, .06, 'triangle', .08),
};

// ---------- game state ----------
const G = {
  screen: 'title', // title | map | play | win | lose | help
  mode: 'campaign', level: 0, scene: null, found: new Set(), marks: [],
  score: 0, combo: 0, bestCombo: 0, mistakes: 0, hints: 3, hintsUsed: 0,
  timeLeft: 0, timeTotal: 0, paused: false, shake: 0, flash: null,
  cursor: { x: W / 2, y: H / 2, on: false }, particles: [], rings: [],
  message: '', msgUntil: 0, endlessRound: 0, startedAt: 0, elapsed: 0,
  hoverBtn: null, buttons: [], seed: 1, winStars: 0, lastGain: 0,
};
window.__game = G; // headless verification reads state + diff positions

function say(msg, ms = 2600) { G.message = msg; G.msgUntil = performance.now() + ms; statusEl.textContent = msg; }

function startLevel(level, mode = G.mode, seed = null) {
  G.mode = mode; G.level = ((level % 12) + 12) % 12;
  G.seed = seed ?? (1000 + G.level * 77);
  G.scene = buildScene(G.level, G.seed);
  G.found = new Set(); G.marks = []; G.particles = []; G.rings = [];
  G.combo = 0; G.bestCombo = 0; G.mistakes = 0; G.hints = 3; G.hintsUsed = 0;
  G.score = mode === 'endless' ? G.score : 0;
  const diffs = G.scene.diffs.length;
  G.timeTotal = G.timeLeft = mode === 'zen' ? Infinity : Math.max(70, 60 + diffs * 14 - G.level * 4);
  G.paused = false; G.screen = 'play'; G.startedAt = performance.now(); G.elapsed = 0;
  say(`${G.scene.def.name} — find ${diffs} differences!`);
}
function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
}
function startDaily() {
  const s = dailySeed();
  startLevel(s % 12, 'daily', s);
}
function startEndless() { G.score = 0; G.endlessRound = 1; startLevel(Math.floor(Math.random() * 12), 'endless', Math.floor(Math.random() * 1e6)); }

function remaining() { return G.scene.diffs.length - G.found.size; }

function burst(x, y, col) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: .7 + Math.random() * .5, col, r: 2 + Math.random() * 3.5 });
  }
}

function tryClick(px, py) {
  if (G.screen !== 'play' || G.paused) return;
  let lx = null;
  if (px >= LEFT_X && px < LEFT_X + PW) lx = px - LEFT_X;
  else if (px >= RIGHT_X && px < RIGHT_X + PW) lx = px - RIGHT_X;
  if (lx === null || py < PANEL_Y || py >= PANEL_Y + PH) return;
  const ly = py - PANEL_Y;
  const tol = Math.max(24, 36 - G.level * 1.1);
  let best = null, bestD = 1e9;
  G.scene.diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(d.x - lx, d.y - ly);
    if (dist < Math.max(tol, d.r * .82) && dist < bestD) { best = i; bestD = dist; }
  });
  if (best !== null) {
    const d = G.scene.diffs[best];
    G.found.add(best); G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    const gain = 100 + (G.combo - 1) * 25;
    G.score += gain; G.lastGain = gain;
    G.rings.push({ x: d.x, y: d.y, r: d.r, t: performance.now() });
    burst(LEFT_X + d.x, PANEL_Y + d.y, '#ffd94d'); burst(RIGHT_X + d.x, PANEL_Y + d.y, '#7df9ff');
    sfx.found(G.combo);
    say(remaining() ? `Found it — ${MUT_LABEL[d.mut]}! +${gain} · ${remaining()} remain` : 'That was the last one!');
    if (remaining() === 0) winLevel();
  } else {
    G.combo = 0; G.mistakes++; G.shake = 9;
    G.marks.push({ x: lx, y: ly, t: performance.now() });
    if (G.mode !== 'zen') { G.timeLeft = Math.max(0, G.timeLeft - 5); G.score = Math.max(0, G.score - 40); }
    sfx.wrong();
    say(G.mode === 'zen' ? 'Not there — keep looking.' : 'Not there! −5s · −40 pts');
  }
}

function useHint() {
  if (G.screen !== 'play' || G.paused || remaining() === 0) return;
  if (G.hints <= 0) { say('No hints left this level.'); return; }
  const left = G.scene.diffs.map((d, i) => i).filter(i => !G.found.has(i));
  const i = left[Math.floor(Math.random() * left.length)];
  const d = G.scene.diffs[i];
  G.hints--; G.hintsUsed++; G.score = Math.max(0, G.score - 60);
  G.flash = { x: d.x, y: d.y, r: d.r + 26, until: performance.now() + 2400 };
  sfx.hint();
  say(`Hint: look for where ${MUT_LABEL[d.mut]}. (−60)`);
}

function winLevel() {
  const timeBonus = G.mode === 'zen' ? 0 : Math.round(G.timeLeft) * 5;
  G.score += timeBonus;
  const frac = G.mode === 'zen' ? .5 : G.timeLeft / G.timeTotal;
  G.winStars = frac > .42 && G.mistakes <= 2 && G.hintsUsed === 0 ? 3 : frac > .18 && G.mistakes <= 6 ? 2 : 1;
  if (G.mode === 'campaign') {
    save.stars[G.level] = Math.max(save.stars[G.level] || 0, G.winStars);
    save.unlocked = Math.max(save.unlocked, Math.min(12, G.level + 2));
  }
  if (G.mode === 'daily') save.dailyDone = String(dailySeed());
  save.best = Math.max(save.best, G.score);
  persist();
  G.screen = 'win'; sfx.win();
  for (let i = 0; i < 5; i++) burst(200 + Math.random() * 880, 160 + Math.random() * 260, ['#ffd94d', '#ef476f', '#4cc9f0', '#7bc950', '#c77dff'][i]);
  say(`Level complete! ${G.winStars} star${G.winStars > 1 ? 's' : ''} · score ${G.score}`);
}
function loseLevel() {
  G.screen = 'lose'; sfx.lose();
  say(`Time up — ${remaining()} difference${remaining() > 1 ? 's' : ''} stayed hidden.`);
}

// ---------- drawing helpers ----------
function text(str, x, y, size, col = '#fff', align = 'center', weight = 700, font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = col; ctx.fillText(str, x, y);
}
function panel(x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 16); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 16); ctx.stroke(); }
}
function button(id, x, y, w, h, label, opts = {}) {
  const hov = G.hoverBtn === id;
  ctx.save();
  if (opts.ghost) { panel(x, y, w, h, hov ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.1)', 'rgba(255,255,255,.35)'); }
  else {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, hov ? '#ffb703' : '#ff9f43'); g.addColorStop(1, hov ? '#fb8500' : '#f77f00');
    panel(x, y, w, h, g, 'rgba(255,255,255,.5)');
  }
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.ghost ? '#fff' : '#3a2403');
  ctx.restore();
  G.buttons.push({ id, x, y, w, h });
}
function star(x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd94d' : 'rgba(255,255,255,.22)'; ctx.fill();
  ctx.strokeStyle = filled ? '#b8860b' : 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function backdrop(t) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#241b3a'); g.addColorStop(.55, '#37255c'); g.addColorStop(1, '#1d2a4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 2654435761) >>> 8) % W, y = ((i * 40503 + 12345) >>> 4) % H;
    circ(ctx, x, y, 1 + (i % 3) * .7, `rgba(255,244,214,${.25 + .4 * Math.abs(Math.sin(t * .001 + i))})`);
  }
}

// ---------- screens ----------
function drawPicture(ox, altered, t) {
  ctx.save();
  ctx.translate(ox, PANEL_Y);
  rr(ctx, 0, 0, PW, PH, 14); ctx.clip();
  paintBackdrop(ctx, G.scene, t);
  const sorted = [...G.scene.objects].sort((a, b) => a.y - b.y);
  for (const o of sorted) drawObject(ctx, o, altered);
  // Found markers on BOTH pictures.
  G.scene.diffs.forEach((d, i) => {
    if (!G.found.has(i)) return;
    const pulse = 1 + Math.sin(t * .004 + i) * .04;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, 7);
    ctx.strokeStyle = '#ff2e63'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 5, 0, 7);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    circ(ctx, d.x + d.r * .72, d.y - d.r * .72, 13, '#ff2e63');
    text('✓', d.x + d.r * .72, d.y - d.r * .71, 15, '#fff');
  });
  // Expanding ring on the newest find.
  for (const rg of G.rings) {
    const age = (t - rg.t) / 650;
    if (age < 1) {
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r + age * 46, 0, 7);
      ctx.strokeStyle = `rgba(255,217,77,${1 - age})`; ctx.lineWidth = 5; ctx.stroke();
    }
  }
  // Hint pulse.
  if (G.flash && t < G.flash.until) {
    const p = .6 + .4 * Math.sin(t * .012);
    ctx.beginPath(); ctx.arc(G.flash.x, G.flash.y, G.flash.r * p + 14, 0, 7);
    ctx.strokeStyle = 'rgba(125,249,255,.95)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  // Wrong-click X marks fade out.
  G.marks = G.marks.filter(m => t - m.t < 1100);
  for (const m of G.marks) {
    const a = 1 - (t - m.t) / 1100;
    ctx.strokeStyle = `rgba(255,46,99,${a})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
    ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5;
  rr(ctx, ox, PANEL_Y, PW, PH, 14); ctx.stroke();
}

function drawPlay(t) {
  const sc = G.scene;
  // HUD top bar.
  panel(16, 12, W - 32, 70, 'rgba(20,14,38,.72)', 'rgba(255,255,255,.22)');
  text(`LEVEL ${G.level + 1} · ${sc.def.name.toUpperCase()}`, 36, 36, 21, '#fff', 'left', 800);
  text(sc.def.sub + (G.mode !== 'campaign' ? ` · ${G.mode.toUpperCase()}${G.mode === 'endless' ? ' round ' + G.endlessRound : ''}` : ''), 36, 62, 14.5, 'rgba(255,255,255,.72)', 'left', 600);
  // Counter — the heart of the HUD.
  const found = G.found.size, total = sc.diffs.length;
  panel(W / 2 - 190, 20, 380, 54, 'rgba(255,46,99,.92)', 'rgba(255,255,255,.65)');
  text(`${found} of ${total} found · ${total - found} remain`, W / 2, 48, 27, '#fff', 'center', 900);
  // Timer + score right.
  if (G.mode === 'zen') text('ZEN · no timer', W - 36, 32, 19, '#7df9ff', 'right', 800);
  else {
    const secs = Math.max(0, Math.ceil(G.timeLeft));
    const low = G.timeLeft < 20;
    text(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W - 36, 30, 26, low ? '#ff5d73' : '#fff', 'right', 900);
    panel(W - 216, 46, 180, 11, 'rgba(255,255,255,.18)');
    const frac = Math.max(0, G.timeLeft / G.timeTotal);
    ctx.fillStyle = low ? '#ff2e63' : frac < .35 ? '#ffb703' : '#2ec4b6';
    rr(ctx, W - 216, 46, 180 * frac, 11, 6); ctx.fill();
  }
  text(`SCORE ${G.score}${G.combo > 1 ? ` · COMBO ×${G.combo}` : ''}`, W - 36, 70, 15, '#ffd94d', 'right', 800);

  const shakeX = G.shake > 0 ? (Math.random() - .5) * G.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  drawPicture(LEFT_X, false, t);
  drawPicture(RIGHT_X, true, t);
  ctx.restore();
  text('ORIGINAL', LEFT_X + PW / 2, PANEL_Y + PH + 20, 14, 'rgba(255,255,255,.75)', 'center', 800);
  text('TWIN — spot what changed', RIGHT_X + PW / 2, PANEL_Y + PH + 20, 14, 'rgba(255,255,255,.75)', 'center', 800);

  // Bottom bar: message + controls.
  const by = H - 44;
  if (t < G.msgUntil) text(G.message, 36, by + 6, 18, '#ffe9a8', 'left', 700);
  button('hint', W - 470, by - 14, 150, 42, `Hint ×${G.hints}  (H)`, { ghost: true, size: 17 });
  button('pause', W - 306, by - 14, 110, 42, G.paused ? 'Resume' : 'Pause  (P)', { ghost: true, size: 17 });
  button('map', W - 182, by - 14, 150, 42, 'Levels', { ghost: true, size: 17 });

  if (G.paused) {
    ctx.fillStyle = 'rgba(16,10,32,.78)'; ctx.fillRect(0, 0, W, H);
    panel(W / 2 - 260, H / 2 - 170, 520, 340, 'rgba(38,28,64,.97)', 'rgba(255,255,255,.3)');
    text('Paused', W / 2, H / 2 - 110, 44, '#fff', 'center', 800, SERIF);
    text(`${found} of ${total} found · ${total - found} remain`, W / 2, H / 2 - 62, 19, '#ffd94d');
    button('resume', W / 2 - 150, H / 2 - 26, 300, 54, 'Keep looking');
    button('restart', W / 2 - 150, H / 2 + 44, 300, 54, 'Restart level', { ghost: true });
    button('tomap', W / 2 - 150, H / 2 + 114, 300, 54, 'Level map', { ghost: true });
  }
  drawCursor();
}

function drawCursor() {
  if (!G.cursor.on || G.screen !== 'play' || G.paused) return;
  const { x, y } = G.cursor;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, 7);
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 29, 0, 7);
  ctx.strokeStyle = 'rgba(255,46,99,.8)'; ctx.lineWidth = 2; ctx.stroke();
  circ(ctx, x, y, 3, '#ff2e63');
  line2(x - 36, y, x - 18, y); line2(x + 18, y, x + 36, y); line2(x, y - 36, x, y - 18); line2(x, y + 18, x, y + 36);
}
function line2(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.stroke();
}

function drawTitle(t) {
  // Live twin pictures behind the title, dimmed.
  if (!G.scene) { G.scene = buildScene(1, 1077); G.found = new Set([0, 2]); }
  ctx.save(); ctx.globalAlpha = .5;
  drawPicture(LEFT_X, false, t); drawPicture(RIGHT_X, true, t);
  ctx.restore();
  ctx.fillStyle = 'rgba(20,12,40,.45)'; ctx.fillRect(0, 0, W, H);
  panel(W / 2 - 430, 66, 860, 588, 'rgba(30,20,56,.9)', 'rgba(255,255,255,.3)');
  text('TWIN PICTURES', W / 2, 150, 76, '#fff', 'center', 900, SERIF);
  text('A spot-the-difference adventure · 12 hand-painted scenes', W / 2, 202, 21, '#ffd94d', 'center', 700);
  text('Two pictures look the same… but 5 to 12 things quietly changed.', W / 2, 240, 19, 'rgba(255,255,255,.88)', 'center', 600);
  text('Click either picture where they differ. Wrong clicks cost 5 seconds!', W / 2, 270, 19, 'rgba(255,255,255,.88)', 'center', 600);
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  button('play', W / 2 - 210, 306, 420, 64, 'Play campaign', { size: 24 });
  button('map', W / 2 - 210, 386, 202, 54, 'Level map', { ghost: true });
  button('daily', W / 2 + 8, 386, 202, 54, save.dailyDone === String(dailySeed()) ? 'Daily ✓ done' : 'Daily scene', { ghost: true });
  button('zen', W / 2 - 210, 456, 202, 54, 'Zen mode', { ghost: true });
  button('endless', W / 2 + 8, 456, 202, 54, 'Endless ∞', { ghost: true });
  button('help', W / 2 - 210, 526, 202, 54, 'How to play', { ghost: true });
  button('mute', W / 2 + 8, 526, 202, 54, save.muted ? 'Sound: off' : 'Sound: on', { ghost: true });
  text(`★ ${totalStars} / 36 stars · best score ${save.best} · keyboard: arrows + Enter, H hint, P pause`, W / 2, 622, 16, 'rgba(255,255,255,.7)', 'center', 600);
}

function drawMap(t) {
  text('LEVEL MAP', W / 2, 64, 48, '#fff', 'center', 900, SERIF);
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  text(`Twelve scenes, sharper eyes every level · ★ ${totalStars} / 36`, W / 2, 106, 19, '#ffd94d', 'center', 700);
  // Winding path.
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const p = mapPos(i);
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 5; ctx.setLineDash([4, 12]); ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const p = mapPos(i), locked = i + 1 > save.unlocked, stars = save.stars[i] || 0;
    const hov = G.hoverBtn === 'lvl' + i;
    circ(ctx, p.x, p.y + 5, 52, 'rgba(0,0,0,.3)');
    const g = ctx.createRadialGradient(p.x - 16, p.y - 18, 6, p.x, p.y, 56);
    g.addColorStop(0, locked ? '#6b7280' : hov ? '#ffe29a' : '#ffd166');
    g.addColorStop(1, locked ? '#4b5563' : '#f77f00');
    circ(ctx, p.x, p.y, 52, g);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 52, 0, 7); ctx.stroke();
    text(locked ? '✕' : String(i + 1), p.x, p.y - 8, locked ? 30 : 36, locked ? '#e5e7eb' : '#3a2403', 'center', 900);
    text(`${DIFF_COUNTS[i]} diffs`, p.x, p.y + 24, 14.5, locked ? '#d1d5db' : '#5c3a05', 'center', 800);
    for (let sIdx = 0; sIdx < 3; sIdx++) star(p.x - 26 + sIdx * 26, p.y + 72, 13, sIdx < stars);
    text(SCENES[i].name, p.x, p.y + 98, 16.5, '#fff', 'center', 800);
    if (!locked) G.buttons.push({ id: 'lvl' + i, x: p.x - 56, y: p.y - 56, w: 112, h: 112 });
  }
  button('back', 36, H - 74, 170, 50, '← Title', { ghost: true });
  button('daily', W - 206, H - 74, 170, 50, 'Daily scene', { ghost: true });
}
function mapPos(i) {
  const col = i % 6, row = Math.floor(i / 6);
  const x = row === 0 ? 150 + col * 196 : 150 + (5 - col) * 196;
  return { x, y: 232 + row * 252 + (col % 2 ? 26 : -14) };
}

function drawEnd(t, won) {
  drawPlay(t);
  ctx.fillStyle = 'rgba(16,10,32,.72)'; ctx.fillRect(0, 0, W, H);
  panel(W / 2 - 340, 108, 680, 504, 'rgba(38,28,64,.97)', 'rgba(255,255,255,.32)');
  if (won) {
    text('Picture Perfect!', W / 2, 178, 50, '#fff', 'center', 900, SERIF);
    for (let i = 0; i < 3; i++) {
      const big = i === 1;
      star(W / 2 + (i - 1) * 104, 262 + (big ? -14 : 8), big ? 52 : 42, i < G.winStars);
    }
    text(`Every difference found in ${G.scene.def.name}`, W / 2, 338, 20, 'rgba(255,255,255,.9)', 'center', 600);
  } else {
    text('Time Up!', W / 2, 178, 50, '#fff', 'center', 900, SERIF);
    text(`${remaining()} difference${remaining() > 1 ? 's' : ''} stayed hidden in ${G.scene.def.name}:`, W / 2, 238, 20, '#ffd94d', 'center', 700);
    const hidden = G.scene.diffs.filter((d, i) => !G.found.has(i)).map(d => MUT_LABEL[d.mut]);
    hidden.slice(0, 4).forEach((h, i) => text(`• ${h}`, W / 2, 276 + i * 30, 18, 'rgba(255,255,255,.88)', 'center', 600));
  }
  const statsY = won ? 392 : 412;
  const stats = [
    [`${G.found.size}/${G.scene.diffs.length}`, 'found'],
    [String(G.score), 'score'],
    [`×${Math.max(1, G.bestCombo)}`, 'best combo'],
    [String(G.mistakes), 'mistakes'],
    [String(G.hintsUsed), 'hints used'],
  ];
  stats.forEach(([v, l], i) => {
    const x = W / 2 + (i - 2) * 126;
    panel(x - 56, statsY - 34, 112, 76, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.2)');
    text(v, x, statsY - 8, 25, '#ffd94d', 'center', 900);
    text(l, x, statsY + 20, 13.5, 'rgba(255,255,255,.75)', 'center', 700);
  });
  if (G.mode === 'endless' && won) button('next', W / 2 - 310, 492, 300, 58, `Round ${G.endlessRound + 1} →`, { size: 21 });
  else if (won && G.level < 11 && G.mode === 'campaign') button('next', W / 2 - 310, 492, 300, 58, `Next: ${SCENES[G.level + 1].name} →`, { size: 19 });
  else button('again', W / 2 - 310, 492, 300, 58, won ? 'Play again' : 'Try again', { size: 21 });
  button('tomap', W / 2 + 10, 492, 300, 58, 'Level map', { ghost: true, size: 21 });
  if (won && G.mode === 'campaign' && G.level < 11)
    button('again', W / 2 - 150, 560, 300, 40, 'Replay for 3 stars', { ghost: true, size: 16 });
}

function drawHelp() {
  panel(W / 2 - 460, 60, 920, 600, 'rgba(30,20,56,.96)', 'rgba(255,255,255,.3)');
  text('How to play', W / 2, 124, 46, '#fff', 'center', 900, SERIF);
  const lines = [
    '•  Two pictures, one lie each: the twin quietly changed 5–12 things —',
    '      a vanished boat, a recoloured roof, a moved lamp, a flipped cat,',
    '      a new star badge, a changed number or letter, a missing detail…',
    '•  Click either picture where they differ. A pink ring marks each find',
    '      on both sides; the counter up top says how many remain.',
    '•  Beat the clock — wrong clicks cost 5 seconds, 40 points, your combo.',
    '•  Combos pay: finds in a row are worth 100, 125, 150… plus time bonus.',
    '•  Three hints per level pulse around a hidden difference (−60 each).',
    '★  Up to 3 stars per scene for speed, accuracy and saving hints.',
    '•  Keyboard: arrows/WASD move the loupe, Enter clicks, H hint, P pause.',
    '•  Zen = no timer · Daily = one shared scene · Endless = chain scenes.',
  ];
  lines.forEach((l, i) => text(l, W / 2 - 408, 190 + i * 38, 19.5, i % 3 === 0 || !l.startsWith(' ') ? '#ffe9a8' : 'rgba(255,255,255,.92)', 'left', 650));
  button('back', W / 2 - 140, 586, 280, 54, '← Back');
}

// ---------- main loop ----------
let lastT = performance.now();
function frame(t) {
  const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
  G.buttons = [];
  if (G.screen === 'play' && !G.paused && G.mode !== 'zen') {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; loseLevel(); }
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
  G.particles = G.particles.filter(p => (p.life -= dt) > 0);
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }

  backdrop(t);
  if (G.screen === 'title') drawTitle(t);
  else if (G.screen === 'map') drawMap(t);
  else if (G.screen === 'help') drawHelp();
  else if (G.screen === 'play') drawPlay(t);
  else if (G.screen === 'win') drawEnd(t, true);
  else if (G.screen === 'lose') drawEnd(t, false);

  for (const p of G.particles) circ(ctx, p.x, p.y, p.r, p.col);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
function pressButton(id) {
  sfx.click();
  if (id === 'play') startLevel(Math.min(save.unlocked - 1, 11), 'campaign');
  else if (id === 'map' || id === 'tomap') { G.screen = 'map'; G.paused = false; }
  else if (id === 'back') G.screen = 'title';
  else if (id === 'daily') startDaily();
  else if (id === 'zen') startLevel(Math.min(save.unlocked - 1, 11), 'zen');
  else if (id === 'endless') startEndless();
  else if (id === 'help') G.screen = 'help';
  else if (id === 'mute') { save.muted = !save.muted; persist(); }
  else if (id === 'hint') useHint();
  else if (id === 'pause') G.paused = !G.paused;
  else if (id === 'resume') G.paused = false;
  else if (id === 'restart' || id === 'again') startLevel(G.level, G.mode, G.mode === 'campaign' || G.mode === 'zen' ? null : G.seed);
  else if (id === 'next') {
    if (G.mode === 'endless') { G.endlessRound++; startLevel(Math.floor(Math.random() * 12), 'endless', Math.floor(Math.random() * 1e6)); }
    else startLevel(G.level + 1, 'campaign');
  } else if (id.startsWith('lvl')) startLevel(Number(id.slice(3)), 'campaign');
}
canvas.addEventListener('pointermove', e => {
  const p = toLogical(e);
  G.cursor.x = p.x; G.cursor.y = p.y;
  const b = G.buttons.find(b => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h);
  G.hoverBtn = b ? b.id : null;
  canvas.style.cursor = b ? 'pointer' : 'crosshair';
});
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  G.cursor.on = false;
  const b = [...G.buttons].reverse().find(b => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h);
  if (b) pressButton(b.id);
  else tryClick(p.x, p.y);
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? 42 : 20;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'arrowleft' || k === 'a') { G.cursor.x -= step; G.cursor.on = true; }
  else if (k === 'arrowright' || k === 'd') { G.cursor.x += step; G.cursor.on = true; }
  else if (k === 'arrowup' || k === 'w') { G.cursor.y -= step; G.cursor.on = true; }
  else if (k === 'arrowdown' || k === 's') { G.cursor.y += step; G.cursor.on = true; }
  else if (k === 'enter' || k === ' ') {
    if (G.screen === 'title') pressButton('play');
    else if (G.screen === 'play') { G.cursor.on = true; tryClick(G.cursor.x, G.cursor.y); }
    else if (G.screen === 'win' || G.screen === 'lose') pressButton(G.mode === 'campaign' && G.level < 11 && G.screen === 'win' ? 'next' : 'again');
  }
  else if (k === 'h') useHint();
  else if (k === 'p') { if (G.screen === 'play') G.paused = !G.paused; }
  else if (k === 'm') { save.muted = !save.muted; persist(); say(save.muted ? 'Sound off' : 'Sound on'); }
  else if (k === 'escape') {
    if (G.screen === 'play') G.paused = !G.paused;
    else G.screen = 'title';
  }
  G.cursor.x = Math.max(0, Math.min(W, G.cursor.x));
  G.cursor.y = Math.max(0, Math.min(H, G.cursor.y));
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
}
window.addEventListener('resize', resize);
resize();

// ---------- seeded screenshot states (real game states, ?shot=1..4) ----------
if (SHOT === '1') { // cover: richest market scene, 3 found, several remain
  startLevel(1, 'campaign');
  [0, 2, 4].forEach(i => G.found.add(i));
  G.score = 375; G.combo = 3; G.timeLeft = G.timeTotal * .68;
  say('Found it! +150 · 3 remain — keep those sharp eyes moving.', 60000);
} else if (SHOT === '2') { // late game: zoo, 12 differences, 5 found
  save.unlocked = 12;
  startLevel(11, 'campaign');
  [0, 1, 3, 5, 8].forEach(i => G.found.add(i));
  G.score = 925; G.combo = 4; G.timeLeft = G.timeTotal * .44;
  say('Found it — something vanished! +175 · 7 remain', 60000);
} else if (SHOT === '3') { // level map with stars
  save.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 1, 6: 2 };
  save.unlocked = 9;
  G.screen = 'map';
} else if (SHOT === '4') { // win screen over the snow village
  save.unlocked = 12;
  startLevel(10, 'campaign');
  G.scene.diffs.forEach((d, i) => G.found.add(i));
  G.score = 1840; G.bestCombo = 6; G.mistakes = 1; G.hintsUsed = 0;
  G.timeLeft = G.timeTotal * .52; G.winStars = 3; G.screen = 'win'; say('Level complete! 3 stars · score 1840', 60000);
}
requestAnimationFrame(frame);
