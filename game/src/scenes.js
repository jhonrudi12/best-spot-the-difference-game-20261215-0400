// Twelve hand-themed scenes. Each is composed deterministically from a seed:
// a painted sky, distant silhouettes, three rows of themed objects and a
// scatter of small details, so both pictures are dense and alive. Differences
// are chosen from spread-out objects and given designed mutation types.

import { rng, pick, rr, circ, ell, tri, line, shade } from './art.js';

export const PW = 596, PH = 540; // one picture's logical size

export const SCENES = [
  { name: 'Harbor at Sunset', sub: 'Boats, lamps & a lighthouse', sky: ['#ffd9a0', '#ff8c69'], far: '#c65d7b', ground: '#2e7d9b', ground2: '#256b85', sun: '#fff3b0', sunPos: [.78, .2], celestial: 'sun', farKind: 'hills', detail: 'wave',
    kinds: ['boat', 'lighthouse', 'lamp', 'house', 'bird', 'fish', 'sign', 'cat'], cols: ['#e63950', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d', '#ef476f'] },
  { name: 'Night Market', sub: 'Stalls, lanterns & cake', sky: ['#2b2a5e', '#6d3b8a'], far: '#3d2c63', ground: '#4a3566', ground2: '#3d2b56', sun: '#fdf6d8', sunPos: [.85, .16], celestial: 'moon', farKind: 'skyline', detail: 'lantern',
    kinds: ['stall', 'lamp', 'cake', 'teapot', 'cat', 'sign', 'balloon', 'guitar'], cols: ['#e63950', '#ff9f43', '#c77dff', '#2ec4b6', '#ffd166', '#ef476f'] },
  { name: 'Mushroom Forest', sub: 'Owls under giant caps', sky: ['#b8e6c8', '#5fae7d'], far: '#3e7d57', ground: '#4c9455', ground2: '#3f7f47', sun: '#fff8c9', sunPos: [.16, .15], celestial: 'sun', farKind: 'pines', detail: 'grass',
    kinds: ['mushroom', 'owl', 'tree', 'pine', 'flowerpot', 'cat', 'tent', 'bird'], cols: ['#e63950', '#9b5de5', '#f15bb5', '#00bbf9', '#fee440', '#ef6f6c'] },
  { name: 'The Cake Bakery', sub: 'Tiered cakes & teapots', sky: ['#ffe5ec', '#ffc2d4'], far: '#e598b8', ground: '#c98a5e', ground2: '#b5774d', sun: '#fff3b0', sunPos: [.82, .18], celestial: 'sun', farKind: 'hills', detail: 'heart',
    kinds: ['cake', 'cupcake', 'teapot', 'house', 'cat', 'sign', 'flowerpot', 'clock'], cols: ['#ef476f', '#ff9f43', '#c77dff', '#4cc9f0', '#7bc950', '#e63950'] },
  { name: 'Train Station', sub: 'Clocks, signs & steam', sky: ['#a8d8ea', '#e8f6fb'], far: '#7fa8c9', ground: '#8a8f98', ground2: '#74797f', sun: '#fff3b0', sunPos: [.14, .16], celestial: 'sun', farKind: 'skyline', detail: 'stone',
    kinds: ['train', 'clock', 'sign', 'lamp', 'bench', 'house', 'cat', 'balloon'], cols: ['#e63950', '#2a9d8f', '#457b9d', '#f4a261', '#6d597a', '#e76f51'] },
  { name: 'City Park', sub: 'Fountains & ferris wheels', sky: ['#9be7ff', '#e0fbfc'], far: '#7fc8a9', ground: '#6abe30', ground2: '#57a047', sun: '#fff3b0', sunPos: [.86, .15], celestial: 'sun', farKind: 'skyline', detail: 'flower',
    kinds: ['ferris', 'fountain', 'tree', 'bench', 'lamp', 'bird', 'kite', 'flowerpot'], cols: ['#e63950', '#ff9f43', '#2ec4b6', '#c77dff', '#457b9d', '#7bc950'] },
  { name: 'Robot Workshop', sub: 'Bots, rockets & gears', sky: ['#3a4a6b', '#7f8fb3'], far: '#2c3a57', ground: '#54627e', ground2: '#45536c', sun: '#fdf6d8', sunPos: [.15, .15], celestial: 'moon', farKind: 'skyline', detail: 'star',
    kinds: ['robot', 'rocket', 'sign', 'lamp', 'cat', 'clock', 'balloon', 'guitar'], cols: ['#4cc9f0', '#f72585', '#ffd166', '#06d6a0', '#c77dff', '#ff9f43'] },
  { name: 'Beach Day', sub: 'Umbrellas, boats & fish', sky: ['#8be0ff', '#e6fbff'], far: '#5fb8d9', ground: '#f6d186', ground2: '#eec27a', sun: '#fff3b0', sunPos: [.5, .14], celestial: 'sun', farKind: 'sea', detail: 'shell',
    kinds: ['umbrella', 'boat', 'fish', 'bird', 'cat', 'sign', 'balloon', 'kite'], cols: ['#e63950', '#ff9f43', '#2ec4b6', '#ffd166', '#ef476f', '#457b9d'] },
  { name: 'Old Library', sub: 'Tall books & quiet owls', sky: ['#5c4033', '#8a6248'], far: '#4a332a', ground: '#7a5230', ground2: '#68452a', sun: '#ffe9a8', sunPos: [.84, .16], celestial: 'moon', farKind: 'shelves', detail: 'dust',
    kinds: ['book', 'owl', 'lamp', 'clock', 'cat', 'teapot', 'sign', 'guitar'], cols: ['#9d0208', '#2a6f4e', '#1d4e89', '#7f4f24', '#5a189a', '#bc6c25'] },
  { name: 'Kite Festival', sub: 'Kites over the rooftops', sky: ['#aee7ff', '#fff3d6'], far: '#e5989b', ground: '#8ac926', ground2: '#74ab1f', sun: '#fff3b0', sunPos: [.12, .14], celestial: 'sun', farKind: 'hills', detail: 'flower',
    kinds: ['kite', 'house', 'balloon', 'tree', 'bird', 'cat', 'sign', 'ferris'], cols: ['#e63950', '#ff9f43', '#ffd166', '#2ec4b6', '#c77dff', '#ef476f'] },
  { name: 'Snow Village', sub: 'Snowmen & pine lights', sky: ['#bcd9f7', '#eef7ff'], far: '#8fb4dd', ground: '#f4faff', ground2: '#dceefc', sun: '#fff3b0', sunPos: [.82, .15], celestial: 'sun', farKind: 'pines', detail: 'snow',
    kinds: ['snowman', 'house', 'pine', 'lamp', 'cat', 'sign', 'castle', 'owl'], cols: ['#e63950', '#2a9d8f', '#457b9d', '#c77dff', '#f4a261', '#ef476f'] },
  { name: 'Zoo Corner', sub: 'Elephants, giraffes & birds', sky: ['#7ec8f7', '#dff3c8'], far: '#8fbf6f', ground: '#a7c957', ground2: '#8fb84a', sun: '#fff3b0', sunPos: [.15, .15], celestial: 'sun', farKind: 'hills', detail: 'grass',
    kinds: ['elephant', 'giraffe', 'bird', 'tree', 'sign', 'cat', 'fountain', 'balloon'], cols: ['#a8b8d8', '#f2c14e', '#4cc9f0', '#7bc950', '#ef476f', '#c77dff'] },
];

export const DIFF_COUNTS = [5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11, 12];
export const MUT_TYPES = ['vanish', 'recolor', 'resize', 'shift', 'flip', 'badge', 'label', 'detail'];
export const MUT_LABEL = {
  vanish: 'something vanished', recolor: 'a colour changed', resize: 'something grew or shrank',
  shift: 'something moved', flip: 'something turned around', badge: 'a star badge appeared',
  label: 'a number or letter changed', detail: 'a small detail is missing',
};
const LABEL_KINDS = new Set(['stall', 'train', 'book', 'sign', 'clock']);
const FLIP_KINDS = new Set(['boat', 'bird', 'cat', 'fish', 'elephant', 'giraffe', 'teapot', 'guitar', 'lamp', 'kite', 'robot']);

// Compose one scene instance. seed varies objects/differences (Daily/Endless).
export function buildScene(idx, seed) {
  const def = SCENES[idx % SCENES.length];
  const r = rng(seed * 2654435761 + idx * 97 + 11);
  const objects = [];
  // Three rows of themed objects on a jittered slot grid (back row smaller).
  const rows = [
    { y: 240, s: 32, n: 6 }, { y: 350, s: 43, n: 5 }, { y: 456, s: 51, n: 5 },
  ];
  let id = 0;
  for (const row of rows) {
    const kinds = [...def.kinds].sort(() => r() - .5);
    for (let i = 0; i < row.n; i++) {
      const kind = kinds[i % kinds.length];
      const col = pick(r, def.cols);
      let alt = pick(r, def.cols);
      if (alt === col) alt = def.cols[(def.cols.indexOf(col) + 3) % def.cols.length];
      const os = row.s * (0.88 + r() * .3) * (kind === 'train' || kind === 'elephant' || kind === 'giraffe' ? .82 : 1);
      objects.push({
        id: id++, kind,
        x: Math.max(os + 10, Math.min(PW - os - 10, (i + .5) * (PW / row.n) + (r() - .5) * 30)),
        y: row.y + (r() - .5) * 20,
        s: os,
        col, alt, seed: Math.floor(r() * 997), label: Math.floor(r() * 9),
        mut: null, shiftX: 0, shiftY: 0,
      });
    }
  }
  // Sky extras: two floating objects so the top of the picture is in play too.
  for (let i = 0; i < 2; i++) {
    const kind = pick(r, def.kinds.filter(k => ['kite', 'balloon', 'bird', 'owl', 'rocket'].includes(k)).concat(['balloon']));
    const col = pick(r, def.cols);
    objects.push({
      id: id++, kind, x: PW * (0.22 + i * 0.52) + (r() - .5) * 60, y: 118 + r() * 40,
      s: 34 + r() * 10, col, alt: def.cols[(def.cols.indexOf(col) + 2) % def.cols.length],
      seed: Math.floor(r() * 997), label: Math.floor(r() * 9), mut: null, shiftX: 0, shiftY: 0,
    });
  }
  // Small detail scatter (identical in both pictures; pure richness).
  const details = [];
  const nDet = ['lantern','star','dust','heart'].includes(def.detail) ? 44 : 90;
  for (let i = 0; i < nDet; i++) details.push({ x: r() * PW, y: 300 + r() * (PH - 312), s: 3 + r() * 6, c: pick(r, def.cols), ph: r() * 7 });
  const skyBits = [];
  for (let i = 0; i < 46; i++) skyBits.push({ x: r() * PW, y: r() * 240, s: 1.5 + r() * 3.2, ph: r() * 7 });
  const clouds = [];
  for (let i = 0; i < 5; i++) clouds.push({ x: r() * PW, y: 36 + r() * 130, s: 26 + r() * 34 });

  // Choose differences: spread across the picture, varied mutation types.
  const count = DIFF_COUNTS[idx % SCENES.length];
  const pool = [...objects].sort(() => r() - .5);
  const chosen = [];
  for (const o of pool) {
    if (chosen.length >= count) break;
    if (chosen.some(p => Math.hypot(p.x - o.x, p.y - o.y) < 108)) continue;
    chosen.push(o);
  }
  for (const o of pool) { if (chosen.length >= count) break; if (!chosen.includes(o)) chosen.push(o); }
  const types = [...MUT_TYPES].sort(() => r() - .5);
  chosen.forEach((o, i) => {
    let t = types[i % types.length];
    if (LABEL_KINDS.has(o.kind) && i % 3 === 0) t = 'label';
    if (t === 'label' && !LABEL_KINDS.has(o.kind)) t = 'badge';
    if (t === 'flip' && !FLIP_KINDS.has(o.kind)) t = 'shift';
    if (t === 'detail' && o.s < 40) t = 'badge';
    o.mut = t;
    if (t === 'shift') { const a = r() * Math.PI * 2; o.shiftX = Math.cos(a) * 26; o.shiftY = Math.sin(a) * 14; }
  });
  const diffs = chosen.map(o => ({
    objId: o.id, kind: o.kind, mut: o.mut,
    x: o.x + (o.mut === 'shift' ? o.shiftX / 2 : 0),
    y: o.y + (o.mut === 'shift' ? o.shiftY / 2 : 0),
    r: Math.max(30, o.s * 1.05),
  }));
  return { def, idx, objects, details, skyBits, clouds, diffs };
}

// Paint the backdrop + details (identical for both pictures).
export function paintBackdrop(c, scene, t) {
  const { def } = scene;
  const g = c.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, def.sky[0]); g.addColorStop(.62, def.sky[1]); g.addColorStop(.63, def.ground); g.addColorStop(1, def.ground2);
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  // Sky bits: stars at night, sparkles by day.
  for (const b of scene.skyBits) {
    const tw = .45 + .55 * Math.abs(Math.sin(t * .0012 + b.ph));
    circ(c, b.x, b.y, b.s, def.celestial === 'moon' ? `rgba(255,248,214,${tw})` : `rgba(255,255,255,${.35 * tw})`);
  }
  // Sun / moon with halo.
  const sx = def.sunPos[0] * PW, sy = def.sunPos[1] * PH;
  const halo = c.createRadialGradient(sx, sy, 4, sx, sy, 110);
  halo.addColorStop(0, 'rgba(255,240,180,.75)'); halo.addColorStop(1, 'rgba(255,240,180,0)');
  circ(c, sx, sy, 110, halo);
  circ(c, sx, sy, 34, def.sun);
  if (def.celestial === 'moon') circ(c, sx + 15, sy - 8, 29, def.sky[0]);
  // Clouds.
  for (const cl of scene.clouds) {
    const cx = ((cl.x + t * .004) % (PW + 160)) - 80;
    c.fillStyle = def.celestial === 'moon' ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.82)';
    ell(c, cx, cl.y, cl.s, cl.s * .36, c.fillStyle);
    ell(c, cx - cl.s * .5, cl.y + 5, cl.s * .62, cl.s * .28, c.fillStyle);
    ell(c, cx + cl.s * .52, cl.y + 6, cl.s * .66, cl.s * .3, c.fillStyle);
  }
  // Distant silhouettes.
  c.fillStyle = def.far;
  if (def.farKind === 'hills' || def.farKind === 'sea') {
    c.beginPath(); c.moveTo(0, 345);
    for (let x = 0; x <= PW; x += 40) c.quadraticCurveTo(x + 20, 300 + Math.sin(x * .021 + scene.idx) * 26, x + 40, 338 + Math.cos(x * .017) * 12);
    c.lineTo(PW, 360); c.lineTo(0, 360); c.closePath(); c.fill();
  } else if (def.farKind === 'skyline' || def.farKind === 'shelves') {
    const r = rng(scene.idx * 31 + 7);
    for (let x = -6; x < PW; x += 52) {
      const h = 70 + r() * 95;
      c.fillRect(x, 352 - h, 46, h);
      if (def.farKind === 'skyline') for (let wy = 352 - h + 12; wy < 340; wy += 18)
        for (let wx = x + 8; wx < x + 38; wx += 14)
          if (r() > .45) { c.fillStyle = 'rgba(255,233,168,.85)'; c.fillRect(wx, wy, 7, 9); c.fillStyle = def.far; }
      else for (let wy = 352 - h + 10; wy < 344; wy += 22) { c.fillStyle = shade(def.far, 1.5); c.fillRect(x + 4, wy, 38, 5); c.fillStyle = def.far; }
    }
  } else if (def.farKind === 'pines') {
    const r = rng(scene.idx * 17 + 3);
    for (let x = 8; x < PW; x += 42) {
      const h = 85 + r() * 70;
      tri(c, x - 30, 356, x + 30, 356, x, 356 - h, def.far);
      tri(c, x - 22, 356 - h * .42, x + 22, 356 - h * .42, x, 356 - h * 1.12, shade(def.far, 1.12));
    }
  }
  // Ground band + path.
  c.fillStyle = 'rgba(255,255,255,.14)';
  c.beginPath(); c.ellipse(PW / 2, PH + 60, PW * .72, 150, 0, 0, 7); c.fill();
  // Detail scatter by theme.
  for (const d of scene.details) {
    if (def.detail === 'grass') { line(c, d.x, d.y, d.x - 3, d.y - d.s * 1.7, 'rgba(30,90,40,.55)', 2); line(c, d.x + 3, d.y, d.x + 6, d.y - d.s * 1.4, 'rgba(30,90,40,.45)', 2); }
    else if (def.detail === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 1.257; circ(c, d.x + Math.cos(a) * d.s * .7, d.y + Math.sin(a) * d.s * .7, d.s * .55, d.c); } circ(c, d.x, d.y, d.s * .45, '#fff3b0'); }
    else if (def.detail === 'wave') { c.beginPath(); c.arc(d.x, d.y, d.s * 1.5, .15 * Math.PI, .85 * Math.PI); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.stroke(); }
    else if (def.detail === 'lantern') { const ly = 70 + (d.ph * 41 % 230); line(c, d.x, ly - 26, d.x, ly - 8, 'rgba(255,255,255,.35)', 1.5); ell(c, d.x, ly, d.s * .95, d.s * 1.15, d.c); ell(c, d.x, ly, d.s * .45, d.s * .6, 'rgba(255,240,190,.95)'); }
    else if (def.detail === 'heart') { c.fillStyle = 'rgba(230,57,80,.5)'; c.beginPath(); c.moveTo(d.x, d.y + d.s); c.bezierCurveTo(d.x - d.s * 1.5, d.y - d.s * .4, d.x - d.s * .5, d.y - d.s * 1.4, d.x, d.y - d.s * .4); c.bezierCurveTo(d.x + d.s * .5, d.y - d.s * 1.4, d.x + d.s * 1.5, d.y - d.s * .4, d.x, d.y + d.s); c.fill(); }
    else if (def.detail === 'shell') ell(c, d.x, d.y, d.s, d.s * .65, 'rgba(255,255,255,.75)');
    else if (def.detail === 'snow') circ(c, d.x, (d.ph * 67 % 520), d.s * .55, 'rgba(255,255,255,.9)');
    else if (def.detail === 'star') circ(c, d.x, 30 + (d.ph * 53 % 250), d.s * .5, 'rgba(255,233,168,.85)');
    else if (def.detail === 'dust') circ(c, d.x, 60 + (d.ph * 47 % 320), d.s * .4, 'rgba(255,233,168,.5)');
    else ell(c, d.x, d.y, d.s * 1.2, d.s * .6, 'rgba(0,0,0,.16)');
  }
  // Vignette frame inside the picture.
  c.strokeStyle = 'rgba(40,26,54,.35)'; c.lineWidth = 3; rr(c, 1.5, 1.5, PW - 3, PH - 3, 14); c.stroke();
}
