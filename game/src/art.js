// Procedural illustration kit: every object in every scene is drawn from
// vector primitives here — no images, no network. A "mut" (mutation) describes
// how the right-hand picture differs for one object: vanish / recolor /
// resize / shift / flip / badge / label / detail. Drawers honour it so each
// difference is designed, legible, and exactly where its marker sits.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

const INK = 'rgba(38,28,48,.55)';
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } }
function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) * f)) | 0;
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) * f)) | 0;
  const b = Math.min(255, Math.max(0, (n & 255) * f)) | 0;
  return `rgb(${r},${g},${b})`;
}

// Each drawer: (c, o) where o = {x,y,s,col,alt,seed,mut,label}; s ~ half-width.
// Origin is the object's centre; ground objects sit with base near y+s*0.9.
const D = {
  house(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = shade(col, 1.25); rr(c, x - s * .72, y - s * .1, s * 1.44, s * 1.0, 4); c.fill();
    tri(c, x - s * .92, y - s * .08, x + s * .92, y - s * .08, x, y - s * .95, col);
    c.fillStyle = shade(col, .72); rr(c, x + s * .38, y - s * .92, s * .26, s * .5, 3); c.fill(); // chimney
    if (o.mut !== 'detail') { ell(c, x + s * .51, y - s * 1.05, s * .17, s * .13, 'rgba(255,255,255,.85)'); ell(c, x + s * .66, y - s * 1.22, s * .13, s * .1, 'rgba(255,255,255,.7)'); }
    c.fillStyle = '#fff3c9'; rr(c, x - s * .55, y + s * .12, s * .34, s * .34, 3); c.fill(); rr(c, x + s * .22, y + s * .12, s * .34, s * .34, 3); c.fill();
    line(c, x - s * .38, y + s * .12, x - s * .38, y + s * .46, INK, 2); line(c, x + s * .39, y + s * .12, x + s * .39, y + s * .46, INK, 2);
    c.fillStyle = shade(col, .62); rr(c, x - s * .16, y + s * .34, s * .32, s * .56, s * .14); c.fill();
    circ(c, x + s * .08, y + s * .62, s * .045, '#ffd94d');
    circ(c, x, y - s * .42, s * .17, '#fff3c9'); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  },
  tree(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = '#7a4a2b'; rr(c, x - s * .11, y + s * .25, s * .22, s * .68, 4); c.fill();
    line(c, x, y + s * .35, x - s * .42, y - s * .05, '#7a4a2b', s * .13); line(c, x, y + s * .3, x + s * .4, y - s * .12, '#7a4a2b', s * .12);
    for (const [dx, dy, r] of [[0, -.55, .62], [-.48, -.2, .45], [.48, -.22, .47], [-.2, -.05, .42], [.22, -.02, .4]])
      circ(c, x + dx * s, y + dy * s, r * s, shade(col, .92 + (dx + .5) * .25));
    if (o.mut !== 'detail') for (const [dx, dy] of [[-.35, -.45], [.15, -.7], [.45, -.3], [-.05, -.2], [.3, -.05]])
      circ(c, x + dx * s, y + dy * s, s * .09, '#e63950');
  },
  pine(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = '#6b4226'; rr(c, x - s * .1, y + s * .55, s * .2, s * .38, 3); c.fill();
    for (let i = 0; i < 3; i++) {
      const w = s * (0.95 - i * .24), ty = y + s * (.62 - i * .5);
      tri(c, x - w, ty, x + w, ty, x, ty - s * .72, shade(col, .85 + i * .14));
    }
    if (o.mut !== 'detail') { circ(c, x, y - s * 1.28, s * .11, '#ffd94d'); for (const [dx, dy] of [[-.3, .1], [.28, -.25], [-.12, -.55]]) circ(c, x + dx * s, y + dy * s, s * .07, '#ff8fab'); }
  },
  lamp(c, o) {
    const { x, y, s, col } = o;
    line(c, x, y + s * .95, x, y - s * .55, '#33404f', s * .11);
    line(c, x, y - s * .55, x + s * .42, y - s * .55, '#33404f', s * .09);
    const g = c.createRadialGradient(x + s * .42, y - s * .32, 2, x + s * .42, y - s * .32, s * .85);
    g.addColorStop(0, 'rgba(255,214,110,.75)'); g.addColorStop(1, 'rgba(255,214,110,0)');
    circ(c, x + s * .42, y - s * .32, s * .85, g);
    tri(c, x + s * .16, y - s * .42, x + s * .68, y - s * .42, x + s * .42, y - s * .68, col);
    circ(c, x + s * .42, y - s * .3, s * .17, o.mut === 'detail' ? '#5b6b7a' : '#ffe9a8');
    c.fillStyle = '#33404f'; rr(c, x - s * .2, y + s * .88, s * .4, s * .12, 3); c.fill();
  },
  boat(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * .95, y + s * .35, x + s * .95, y + s * .35, x + s * .62, y + s * .85, col);
    tri(c, x - s * .95, y + s * .35, x - s * .62, y + s * .85, x + s * .62, y + s * .85, shade(col, .8));
    c.fillStyle = '#fff7e6'; rr(c, x - s * .95, y + s * .22, s * 1.9, s * .16, 4); c.fill();
    line(c, x, y + s * .25, x, y - s * 1.05, '#6b4226', s * .09);
    tri(c, x + s * .06, y - s * 1.0, x + s * .06, y + s * .18, x + s * .78, y + s * .18, '#ffffff');
    tri(c, x - s * .06, y - s * .82, x - s * .06, y + s * .18, x - s * .58, y + s * .18, shade(col, 1.35));
    if (o.mut !== 'detail') tri(c, x, y - s * 1.05, x + s * .42, y - s * .94, x, y - s * .83, '#e63950');
    for (const dx of [-.45, 0, .45]) circ(c, x + dx * s, y + s * .58, s * .1, '#fff3c9');
  },
  stall(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = '#8a5a33'; rr(c, x - s * .85, y + s * .25, s * 1.7, s * .65, 4); c.fill();
    line(c, x - s * .8, y + s * .9, x - s * .8, y - s * .35, '#6b4226', s * .1); line(c, x + s * .8, y + s * .9, x + s * .8, y - s * .35, '#6b4226', s * .1);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff7e6' : col; const ax = x - s * .98 + i * s * .327; c.beginPath(); c.moveTo(ax, y - s * .32); c.lineTo(ax + s * .327, y - s * .32); c.lineTo(ax + s * .26, y - s * .78); c.lineTo(ax + s * .07, y - s * .78); c.closePath(); c.fill(); }
    const goods = ['#ff9f43', '#e63950', '#7bc950', '#ffd94d', '#c77dff', '#ff8fab'];
    for (let i = 0; i < 6; i++) circ(c, x - s * .62 + i * s * .25, y + s * .12, s * .13, goods[(i + o.seed) % 6]);
    if (o.mut !== 'detail') for (let i = 0; i < 4; i++) circ(c, x - s * .45 + i * s * .3, y - s * .08, s * .1, goods[(i + o.seed + 2) % 6]);
    c.fillStyle = '#fff7e6'; rr(c, x - s * .3, y + s * .42, s * .6, s * .3, 3); c.fill();
    c.fillStyle = '#43304f'; c.font = `700 ${s * .3}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.mut === 'label' ? String((o.label + 3) % 10) : String(o.label), x, y + s * .58);
  },
  mushroom(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = '#f3e5cf'; c.beginPath(); c.moveTo(x - s * .3, y + s * .9); c.quadraticCurveTo(x - s * .34, y + s * .1, x - s * .16, y - s * .1);
    c.lineTo(x + s * .16, y - s * .1); c.quadraticCurveTo(x + s * .34, y + s * .1, x + s * .3, y + s * .9); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(x, y - s * .08, s * .95, s * .62, 0, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
    if (o.mut !== 'detail') for (const [dx, dy, r] of [[-.45, -.35, .14], [.05, -.55, .17], [.5, -.3, .12], [-.1, -.22, .1]])
      ell(c, x + dx * s, y + dy * s, r * s, r * s * .75, 'rgba(255,255,255,.9)');
    circ(c, x - s * .1, y + s * .42, s * .06, '#43304f'); circ(c, x + s * .12, y + s * .42, s * .06, '#43304f');
    c.beginPath(); c.arc(x, y + s * .5, s * .13, .15 * Math.PI, .85 * Math.PI); c.strokeStyle = '#43304f'; c.lineWidth = 2.5; c.stroke();
    ell(c, x - s * .3, y + s * .58, s * .11, s * .07, 'rgba(255,143,171,.8)'); ell(c, x + s * .32, y + s * .58, s * .11, s * .07, 'rgba(255,143,171,.8)');
  },
  cake(c, o) {
    const { x, y, s, col } = o;
    ell(c, x, y + s * .88, s * .95, s * .16, '#dfe6ee');
    c.fillStyle = shade(col, 1.15); rr(c, x - s * .78, y + s * .3, s * 1.56, s * .55, 6); c.fill();
    c.fillStyle = col; rr(c, x - s * .58, y - s * .18, s * 1.16, s * .5, 6); c.fill();
    c.fillStyle = '#fff7e6';
    for (let i = 0; i < 7; i++) circ(c, x - s * .66 + i * s * .22, y + s * .34, s * .11, '#fff7e6');
    for (let i = 0; i < 5; i++) circ(c, x - s * .44 + i * s * .22, y - s * .14, s * .1, '#fff7e6');
    const n = o.mut === 'detail' ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const cx = x + (i - (n - 1) / 2) * s * .36;
      c.fillStyle = ['#ff8fab', '#ffd94d', '#7bc950'][i % 3]; rr(c, cx - s * .05, y - s * .62, s * .1, s * .42, 2); c.fill();
      ell(c, cx, y - s * .72, s * .07, s * .13, '#ffb703');
    }
    for (const dx of [-.5, -.15, .2, .52]) circ(c, x + dx * s, y + s * .58, s * .09, '#e63950');
  },
  cupcake(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * .62, y + s * .05, x + s * .62, y + s * .05, x + s * .42, y + s * .92, shade(col, .8));
    tri(c, x - s * .62, y + s * .05, x - s * .42, y + s * .92, x + s * .42, y + s * .92, col);
    for (let i = -2; i <= 2; i++) line(c, x + i * s * .22, y + s * .1, x + i * s * .16, y + s * .88, 'rgba(255,255,255,.45)', 3);
    circ(c, x - s * .38, y - s * .12, s * .34, '#fff1f6'); circ(c, x + s * .38, y - s * .12, s * .34, '#fff1f6'); circ(c, x, y - s * .38, s * .42, '#fff7fa');
    if (o.mut !== 'detail') { circ(c, x, y - s * .82, s * .17, '#e63950'); line(c, x, y - s * .95, x + s * .16, y - s * 1.12, '#3f7d2c', 3); }
    for (const [dx, dy, cc] of [[-.3, -.3, '#ffd94d'], [.25, -.45, '#4cc9f0'], [0, -.12, '#c77dff'], [.42, -.05, '#7bc950']])
      rr(c, x + dx * s - 4, y + dy * s - 2, 8, 4, 2), c.fillStyle = cc, c.fill();
  },
  train(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = col; rr(c, x - s * 1.05, y - s * .25, s * 1.55, s * .85, 8); c.fill();
    c.fillStyle = shade(col, .75); rr(c, x + s * .5, y - s * .72, s * .55, s * 1.32, 8); c.fill();
    c.fillStyle = '#cfeef7'; rr(c, x + s * .6, y - s * .6, s * .36, s * .42, 4); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = '#fff3c9'; rr(c, x - s * .88 + i * s * .44, y - s * .08, s * .3, s * .34, 4); c.fill(); }
    c.fillStyle = shade(col, .6); rr(c, x - s * .95, y - s * .62, s * .3, s * .4, 4); c.fill();
    if (o.mut !== 'detail') { ell(c, x - s * .8, y - s * .85, s * .22, s * .16, 'rgba(255,255,255,.9)'); ell(c, x - s * 1.05, y - s * 1.08, s * .28, s * .2, 'rgba(255,255,255,.75)'); }
    c.fillStyle = '#ffd94d'; rr(c, x - s * 1.05, y + s * .38, s * 2.1, s * .14, 4); c.fill();
    for (const dx of [-.7, -.05, .68]) { circ(c, x + dx * s, y + s * .78, s * .24, '#33404f'); circ(c, x + dx * s, y + s * .78, s * .1, '#aebfd0'); }
    c.fillStyle = '#fff'; c.font = `800 ${s * .34}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.mut === 'label' ? String((o.label + 4) % 10) : String(o.label), x - s * .28, y + s * .45);
  },
  robot(c, o) {
    const { x, y, s, col } = o;
    line(c, x - s * .62, y + s * .05, x - s * .92, y + s * .55, shade(col, .7), s * .2);
    line(c, x + s * .62, y + s * .05, x + s * .92, y - s * .3, shade(col, .7), s * .2);
    circ(c, x - s * .95, y + s * .6, s * .15, shade(col, .55)); circ(c, x + s * .95, y - s * .35, s * .15, shade(col, .55));
    c.fillStyle = col; rr(c, x - s * .62, y - s * .05, s * 1.24, s * .85, s * .18); c.fill();
    c.fillStyle = '#eaf6fb'; rr(c, x - s * .4, y + s * .12, s * .8, s * .42, 6); c.fill();
    const bars = o.mut === 'detail' ? 2 : 4;
    for (let i = 0; i < bars; i++) { c.fillStyle = ['#e63950', '#ffd94d', '#7bc950', '#4cc9f0'][i]; rr(c, x - s * .3 + i * s * .17, y + s * .42 - (i % 3 + 1) * s * .09, s * .11, (i % 3 + 1) * s * .09, 2); c.fill(); }
    c.fillStyle = shade(col, 1.18); rr(c, x - s * .52, y - s * .95, s * 1.04, s * .82, s * .22); c.fill();
    c.fillStyle = '#22303f'; rr(c, x - s * .4, y - s * .82, s * .8, s * .52, s * .16); c.fill();
    circ(c, x - s * .19, y - s * .58, s * .11, '#7df9ff'); circ(c, x + s * .19, y - s * .58, s * .11, '#7df9ff');
    c.beginPath(); c.arc(x, y - s * .48, s * .16, .15 * Math.PI, .85 * Math.PI); c.strokeStyle = '#7df9ff'; c.lineWidth = 3; c.stroke();
    line(c, x, y - s * .95, x, y - s * 1.22, shade(col, .7), 4); circ(c, x, y - s * 1.3, s * .11, '#e63950');
    c.fillStyle = shade(col, .65); rr(c, x - s * .45, y + s * .8, s * .34, s * .18, 4); c.fill(); rr(c, x + s * .11, y + s * .8, s * .34, s * .18, 4); c.fill();
  },
  umbrella(c, o) {
    const { x, y, s, col } = o;
    line(c, x, y - s * .1, x, y + s * .85, '#8a5a33', s * .09);
    c.beginPath(); c.arc(x, y + s * .85, s * .16, 0, Math.PI); c.strokeStyle = '#8a5a33'; c.lineWidth = s * .09; c.stroke();
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + i * Math.PI / 6, a1 = Math.PI + (i + 1) * Math.PI / 6;
      c.beginPath(); c.moveTo(x, y - s * .15);
      c.arc(x, y - s * .15, s * 1.0, a0, a1); c.closePath();
      c.fillStyle = i % 2 ? '#fff7e6' : col; c.fill();
    }
    if (o.mut !== 'detail') circ(c, x, y - s * 1.22, s * .1, '#ffd94d');
    ell(c, x, y + s * .98, s * .55, s * .1, 'rgba(0,0,0,.14)');
  },
  book(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = shade(col, .78); rr(c, x - s * .62, y - s * .88, s * 1.24, s * 1.78, 6); c.fill();
    c.fillStyle = col; rr(c, x - s * .52, y - s * .88, s * 1.14, s * 1.78, 6); c.fill();
    c.fillStyle = '#fff7e6'; rr(c, x - s * .36, y - s * .66, s * .82, s * .5, 4); c.fill();
    c.fillStyle = '#43304f'; c.font = `800 ${s * .42}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.mut === 'label' ? String.fromCharCode(65 + (o.label + 5) % 26) : String.fromCharCode(65 + o.label % 26), x + s * .05, y - s * .4);
    if (o.mut !== 'detail') { tri(c, x + s * .3, y - s * .02, x + s * .58, y - s * .02, x + s * .44, y + s * .3, '#ffd94d'); circ(c, x + s * .44, y - s * .14, s * .09, '#fff3c9'); }
    line(c, x - s * .3, y + s * .45, x + s * .4, y + s * .45, 'rgba(255,255,255,.65)', 4);
    line(c, x - s * .3, y + s * .64, x + s * .28, y + s * .64, 'rgba(255,255,255,.5)', 4);
    c.fillStyle = '#e63950'; c.beginPath(); c.moveTo(x + s * .28, y + s * .9); c.lineTo(x + s * .28, y + s * .35); c.lineTo(x + s * .46, y + s * .35); c.lineTo(x + s * .46, y + s * .9); c.lineTo(x + s * .37, y + s * .76); c.closePath(); c.fill();
  },
  kite(c, o) {
    const { x, y, s, col } = o;
    tri(c, x, y - s * .95, x + s * .68, y - s * .1, x, y + s * .55, col);
    tri(c, x, y - s * .95, x - s * .68, y - s * .1, x, y + s * .55, shade(col, 1.3));
    tri(c, x - s * .68, y - s * .1, x + s * .68, y - s * .1, x, y + s * .55, 'rgba(255,247,230,.55)');
    line(c, x, y - s * .95, x, y + s * .55, INK, 2); line(c, x - s * .68, y - s * .1, x + s * .68, y - s * .1, INK, 2);
    if (o.mut !== 'detail') circ(c, x, y - s * .18, s * .16, '#fff7e6');
    c.beginPath(); c.moveTo(x, y + s * .55);
    c.quadraticCurveTo(x - s * .5, y + s * .95, x + s * .1, y + s * 1.3);
    c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    for (const [dx, dy] of [[-.28, .82], [-.08, 1.05], [.08, 1.28]]) {
      tri(c, x + dx * s - s * .13, y + dy * s, x + dx * s + s * .13, y + dy * s, x + dx * s, y + dy * s + s * .16, '#ffd94d');
    }
  },
  snowman(c, o) {
    const { x, y, s, col } = o;
    circ(c, x, y + s * .45, s * .62, '#ffffff'); circ(c, x, y - s * .38, s * .44, '#ffffff');
    c.strokeStyle = 'rgba(120,160,200,.5)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y + s * .45, s * .62, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y - s * .38, s * .44, 0, 7); c.stroke();
    line(c, x - s * .5, y + s * .25, x - s * 1.0, y - s * .15, '#7a4a2b', s * .09);
    line(c, x + s * .5, y + s * .25, x + s * 1.0, y - s * .3, '#7a4a2b', s * .09);
    circ(c, x - s * .15, y - s * .5, s * .06, '#22303f'); circ(c, x + s * .15, y - s * .5, s * .06, '#22303f');
    tri(c, x, y - s * .42, x + s * .42, y - s * .34, x, y - s * .28, '#ff8c42');
    for (let i = 0; i < 5; i++) circ(c, x - s * .24 + i * s * .12, y - s * .18 + Math.abs(i - 2) * s * .035, s * .035, '#22303f');
    c.fillStyle = col; rr(c, x - s * .46, y - s * .08, s * .92, s * .24, s * .1); c.fill();
    if (o.mut !== 'detail') { rr(c, x + s * .18, y + s * .12, s * .26, s * .55, 4); c.fill(); line(c, x + s * .18, y + s * .55, x + s * .44, y + s * .55, '#fff', 3); }
    c.fillStyle = '#22303f'; rr(c, x - s * .34, y - s * 1.05, s * .68, s * .42, 4); c.fill(); rr(c, x - s * .52, y - s * .68, s * 1.04, s * .12, 4); c.fill();
    c.fillStyle = col; rr(c, x - s * .34, y - s * .78, s * .68, s * .13, 2); c.fill();
    circ(c, x, y + s * .42, s * .07, '#22303f'); circ(c, x, y + s * .66, s * .07, '#22303f');
  },
  cat(c, o) {
    const { x, y, s, col } = o;
    c.beginPath(); c.moveTo(x + s * .55, y + s * .75); c.quadraticCurveTo(x + s * 1.15, y + s * .5, x + s * .95, y - s * .35);
    c.strokeStyle = shade(col, .85); c.lineWidth = s * .2; c.lineCap = 'round'; c.stroke();
    ell(c, x, y + s * .42, s * .66, s * .52, col);
    circ(c, x - s * .08, y - s * .42, s * .5, col);
    tri(c, x - s * .5, y - s * .72, x - s * .38, y - s * 1.18, x - s * .08, y - s * .82, col);
    tri(c, x + s * .34, y - s * .72, x + s * .28, y - s * 1.18, x + s * .02, y - s * .82, col);
    tri(c, x - s * .42, y - s * .8, x - s * .37, y - s * 1.05, x - s * .18, y - s * .84, '#ffafcc');
    tri(c, x + s * .26, y - s * .8, x + s * .25, y - s * 1.05, x + s * .08, y - s * .84, '#ffafcc');
    if (o.mut !== 'detail') for (const dx of [-.35, -.05, .25]) line(c, x + dx * s, y + s * .02, x + dx * s, y + s * .3, shade(col, .68), s * .1);
    circ(c, x - s * .26, y - s * .46, s * .07, '#22303f'); circ(c, x + s * .12, y - s * .46, s * .07, '#22303f');
    tri(c, x - s * .12, y - s * .3, x + s * .0, y - s * .3, x - s * .06, y - s * .2, '#e63950');
    ell(c, x - s * .35, y + s * .92, s * .24, s * .11, shade(col, .9)); ell(c, x + s * .3, y + s * .92, s * .24, s * .11, shade(col, .9));
  },
  bird(c, o) {
    const { x, y, s, col } = o;
    line(c, x - s * .15, y + s * .55, x - s * .15, y + s * .95, '#e08a2e', 4); line(c, x + s * .2, y + s * .55, x + s * .2, y + s * .95, '#e08a2e', 4);
    tri(c, x - s * .55, y + s * .15, x - s * 1.15, y - s * .35, x - s * .95, y + s * .45, shade(col, .75));
    ell(c, x, y + s * .1, s * .72, s * .55, col);
    ell(c, x + s * .12, y + s * .3, s * .45, s * .34, 'rgba(255,255,255,.75)');
    circ(c, x + s * .55, y - s * .45, s * .38, col);
    tri(c, x + s * .88, y - s * .5, x + s * 1.25, y - s * .36, x + s * .88, y - s * .24, '#ffb703');
    circ(c, x + s * .62, y - s * .52, s * .07, '#22303f');
    if (o.mut !== 'detail') { ell(c, x - s * .12, y + s * .02, s * .4, s * .26, shade(col, .78)); line(c, x - s * .42, y + s * .1, x + s * .18, y - s * .08, 'rgba(255,255,255,.6)', 3); }
    for (const dx of [-.1, .12, .34]) line(c, x + s * .5 + dx * s * .4, y - s * .78, x + s * .42 + dx * s * .5, y - s * 1.05, shade(col, .8), 5);
  },
  elephant(c, o) {
    const { x, y, s, col } = o;
    for (const dx of [-.5, .38]) { c.fillStyle = shade(col, .88); rr(c, x + dx * s, y + s * .35, s * .34, s * .6, 6); c.fill(); }
    ell(c, x - s * .05, y, s * .85, s * .62, col);
    circ(c, x + s * .72, y - s * .18, s * .46, col);
    ell(c, x + s * .45, y - s * .12, s * .34, s * .44, shade(col, 1.22));
    if (o.mut !== 'detail') ell(c, x + s * .45, y - s * .12, s * .2, s * .3, '#ffafcc');
    c.beginPath(); c.moveTo(x + s * 1.05, y - s * .05); c.quadraticCurveTo(x + s * 1.3, y + s * .45, x + s * 1.05, y + s * .8);
    c.strokeStyle = col; c.lineWidth = s * .24; c.lineCap = 'round'; c.stroke();
    circ(c, x + s * .82, y - s * .32, s * .07, '#22303f');
    tri(c, x + s * .92, y + s * .12, x + s * 1.18, y + s * .3, x + s * .9, y + s * .34, '#fff7e6');
    c.fillStyle = '#e63950'; rr(c, x - s * .48, y - s * .68, s * .85, s * .34, 6); c.fill();
    for (let i = 0; i < 4; i++) circ(c, x - s * .32 + i * s * .22, y - s * .51, s * .06, '#ffd94d');
    line(c, x - s * .88, y - s * .2, x - s * 1.05, y + s * .45, shade(col, .8), s * .1);
  },
  giraffe(c, o) {
    const { x, y, s, col } = o;
    for (const dx of [-.55, -.25, .3, .58]) { c.fillStyle = shade(col, .92); rr(c, x + dx * s, y + s * .3, s * .16, s * .68, 5); c.fill(); }
    ell(c, x, y + s * .12, s * .85, s * .48, col);
    // Long neck as a tapered quad from shoulder to head.
    c.beginPath();
    c.moveTo(x + s * .38, y + s * .05); c.lineTo(x + s * .86, y - s * .92);
    c.lineTo(x + s * 1.12, y - s * .82); c.lineTo(x + s * .72, y + s * .28);
    c.closePath(); c.fillStyle = col; c.fill();
    ell(c, x + s * 1.08, y - s * .95, s * .34, s * .25, col);
    ell(c, x + s * 1.32, y - s * .88, s * .19, s * .15, shade(col, 1.25));
    circ(c, x + s * 1.3, y - s * .92, s * .04, '#43304f');
    circ(c, x + s * .98, y - s * 1.04, s * .06, '#22303f');
    ell(c, x + s * .8, y - s * 1.12, s * .16, s * .08, shade(col, .9));
    line(c, x + s * .9, y - s * 1.14, x + s * .84, y - s * 1.42, '#8a5a33', 5); circ(c, x + s * .84, y - s * 1.45, s * .09, '#8a5a33');
    line(c, x + s * 1.1, y - s * 1.16, x + s * 1.08, y - s * 1.44, '#8a5a33', 5); circ(c, x + s * 1.08, y - s * 1.47, s * .09, '#8a5a33');
    if (o.mut !== 'detail') for (const [dx, dy, r] of [[-.5, .0, .16], [-.05, .28, .13], [.35, -.08, .15], [.66, -.42, .11], [.84, -.7, .09], [-.72, .3, .11]])
      ell(c, x + dx * s, y + dy * s, r * s, r * s * .8, '#a9713d');
    line(c, x - s * .82, y - s * .05, x - s * 1.0, y + s * .55, shade(col, .85), s * .09);
    circ(c, x - s * 1.0, y + s * .62, s * .11, '#6b4226');
  },
  ferris(c, o) {
    const { x, y, s, col } = o;
    line(c, x, y - s * .1, x - s * .75, y + s * .95, '#5b6b7a', s * .11);
    line(c, x, y - s * .1, x + s * .75, y + s * .95, '#5b6b7a', s * .11);
    c.beginPath(); c.arc(x, y - s * .1, s * .92, 0, 7); c.strokeStyle = col; c.lineWidth = s * .09; c.stroke();
    c.beginPath(); c.arc(x, y - s * .1, s * .62, 0, 7); c.strokeStyle = shade(col, 1.3); c.lineWidth = 3; c.stroke();
    const cols = ['#e63950', '#ffd94d', '#4cc9f0', '#7bc950', '#c77dff', '#ff8fab', '#ff9f43', '#2ec4b6'];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + .4, gx = x + Math.cos(a) * s * .92, gy = y - s * .1 + Math.sin(a) * s * .92;
      line(c, x, y - s * .1, gx, gy, 'rgba(91,107,122,.7)', 2.5);
      if (!(o.mut === 'detail' && i === 1)) { c.fillStyle = cols[i]; rr(c, gx - s * .17, gy - s * .02, s * .34, s * .3, 6); c.fill(); tri(c, gx - s * .2, gy, gx + s * .2, gy, gx, gy - s * .2, shade(cols[i], .75)); }
    }
    circ(c, x, y - s * .1, s * .16, '#ffd94d');
  },
  balloon(c, o) {
    const { x, y, s, col } = o;
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.ellipse(x, y - s * .35, s * .78, s * .68, 0, 0, 7);
      c.save(); c.clip();
      c.fillStyle = i % 2 ? '#fff7e6' : shade(col, 1 + i * .08);
      c.fillRect(x + i * s * .32 - s * .16, y - s * 1.1, s * .32, s * 1.5); c.restore();
    }
    c.beginPath(); c.ellipse(x, y - s * .35, s * .78, s * .68, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    line(c, x - s * .4, y + s * .22, x - s * .26, y + s * .62, INK, 2); line(c, x + s * .4, y + s * .22, x + s * .26, y + s * .62, INK, 2);
    c.fillStyle = '#a9713d'; rr(c, x - s * .3, y + s * .62, s * .6, s * .42, 4); c.fill();
    line(c, x - s * .3, y + s * .78, x + s * .3, y + s * .78, '#7a4a2b', 3);
    if (o.mut !== 'detail') { circ(c, x, y - s * .38, s * .2, '#ffd94d'); circ(c, x, y - s * .38, s * .11, '#fff3c9'); }
  },
  sign(c, o) {
    const { x, y, s, col } = o;
    line(c, x, y + s * .95, x, y - s * .2, '#6b4226', s * .13);
    c.fillStyle = col; rr(c, x - s * .85, y - s * .95, s * 1.7, s * .85, 8); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; rr(c, x - s * .74, y - s * .84, s * 1.48, s * .63, 6); c.stroke();
    c.fillStyle = '#fff'; c.font = `800 ${s * .58}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.mut === 'label' ? String((o.label + 6) % 20 + 1) : String(o.label + 1), x, y - s * .52);
    if (o.mut !== 'detail') { circ(c, x - s * .68, y - s * .78, s * .06, '#ffd94d'); circ(c, x + s * .68, y - s * .78, s * .06, '#ffd94d'); }
  },
  clock(c, o) {
    const { x, y, s, col } = o;
    line(c, x, y + s * .95, x, y + s * .25, '#33404f', s * .12);
    circ(c, x, y - s * .35, s * .68, col); circ(c, x, y - s * .35, s * .56, '#fffaf0');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circ(c, x + Math.sin(a) * s * .45, y - s * .35 - Math.cos(a) * s * .45, i % 3 ? 2.5 : 4.5, '#43304f'); }
    const hA = (o.label % 12) * Math.PI / 6, mA = o.mut === 'label' ? 2.4 : .7;
    line(c, x, y - s * .35, x + Math.sin(hA) * s * .3, y - s * .35 - Math.cos(hA) * s * .3, '#22303f', 6);
    line(c, x, y - s * .35, x + Math.sin(mA) * s * .46, y - s * .35 - Math.cos(mA) * s * .46, '#e63950', 4);
    circ(c, x, y - s * .35, s * .07, '#22303f');
    tri(c, x - s * .6, y - s * .92, x + s * .6, y - s * .92, x, y - s * 1.3, shade(col, .75));
  },
  fountain(c, o) {
    const { x, y, s, col } = o;
    ell(c, x, y + s * .72, s * .95, s * .3, shade(col, .8));
    ell(c, x, y + s * .64, s * .82, s * .24, '#8fd8f2');
    c.fillStyle = col; rr(c, x - s * .14, y - s * .1, s * .28, s * .8, 5); c.fill();
    ell(c, x, y - s * .12, s * .48, s * .16, shade(col, .85)); ell(c, x, y - s * .18, s * .4, s * .12, '#8fd8f2');
    circ(c, x, y - s * .48, s * .17, col);
    c.strokeStyle = 'rgba(120,200,240,.9)'; c.lineWidth = 3.5; c.lineCap = 'round';
    const arcs = o.mut === 'detail' ? 2 : 4;
    for (let i = 0; i < arcs; i++) {
      const d = (i - (arcs - 1) / 2) * s * .42;
      c.beginPath(); c.moveTo(x, y - s * .55); c.quadraticCurveTo(x + d, y - s * .95, x + d * 1.7, y + s * .55); c.stroke();
    }
    for (const dx of [-.6, -.2, .25, .62]) circ(c, x + dx * s, y + s * .58, 3.5, 'rgba(255,255,255,.9)');
  },
  bench(c, o) {
    const { x, y, s, col } = o;
    for (let i = 0; i < 3; i++) { c.fillStyle = shade(col, .9 + i * .12); rr(c, x - s * .95, y - s * .55 + i * s * .26, s * 1.9, s * .17, 5); c.fill(); }
    c.fillStyle = shade(col, 1.1); rr(c, x - s * .95, y + s * .28, s * 1.9, s * .18, 5); c.fill();
    line(c, x - s * .78, y + s * .45, x - s * .78, y + s * .92, '#33404f', s * .11);
    line(c, x + s * .78, y + s * .45, x + s * .78, y + s * .92, '#33404f', s * .11);
    if (o.mut !== 'detail') { circ(c, x + s * .45, y + s * .1, s * .17, '#e63950'); line(c, x + s * .45, y - s * .05, x + s * .58, y - s * .2, '#3f7d2c', 3); }
  },
  rocket(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * .42, y + s * .35, x - s * .85, y + s * .95, x - s * .3, y + s * .8, shade(col, .75));
    tri(c, x + s * .42, y + s * .35, x + s * .85, y + s * .95, x + s * .3, y + s * .8, shade(col, .75));
    c.beginPath(); c.moveTo(x, y - s * 1.15);
    c.quadraticCurveTo(x + s * .55, y - s * .5, x + s * .45, y + s * .75);
    c.lineTo(x - s * .45, y + s * .75); c.quadraticCurveTo(x - s * .55, y - s * .5, x, y - s * 1.15);
    c.fillStyle = '#f4f7fa'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    tri(c, x - s * .3, y - s * .78, x + s * .3, y - s * .78, x, y - s * 1.15, col);
    circ(c, x, y - s * .3, s * .24, col); circ(c, x, y - s * .3, s * .17, '#bfe9f7');
    if (o.mut !== 'detail') { tri(c, x - s * .22, y + s * .78, x + s * .22, y + s * .78, x, y + s * 1.3, '#ff9f43'); tri(c, x - s * .12, y + s * .78, x + s * .12, y + s * .78, x, y + s * 1.12, '#ffd94d'); }
    c.fillStyle = col; rr(c, x - s * .45, y + s * .42, s * .9, s * .16, 3); c.fill();
  },
  castle(c, o) {
    const { x, y, s, col } = o;
    c.fillStyle = shade(col, 1.12); rr(c, x - s * .85, y - s * .35, s * .55, s * 1.28, 5); c.fill(); rr(c, x + s * .3, y - s * .35, s * .55, s * 1.28, 5); c.fill();
    c.fillStyle = col; rr(c, x - s * .45, y - s * .05, s * .9, s * .98, 5); c.fill();
    tri(c, x - s * .95, y - s * .35, x - s * .2, y - s * .35, x - s * .57, y - s * 1.0, '#7c5cbf');
    tri(c, x + s * .2, y - s * .35, x + s * .95, y - s * .35, x + s * .57, y - s * 1.0, '#7c5cbf');
    if (o.mut !== 'detail') { tri(c, x - s * .57, y - s * 1.0, x - s * .2, y - s * .9, x - s * .57, y - s * .8, '#e63950'); tri(c, x + s * .57, y - s * 1.0, x + s * .94, y - s * .9, x + s * .57, y - s * .8, '#ffd94d'); }
    c.fillStyle = '#43304f'; rr(c, x - s * .2, y + s * .35, s * .4, s * .58, s * .18); c.fill();
    for (const dx of [-.57, .57]) { c.fillStyle = '#fff3c9'; rr(c, x + dx * s - s * .11, y - s * .05, s * .22, s * .32, s * .1); c.fill(); }
    circ(c, x, y + s * .18, s * .13, '#fff3c9');
  },
  lighthouse(c, o) {
    const { x, y, s, col } = o;
    c.beginPath(); c.moveTo(x - s * .42, y + s * .95); c.lineTo(x - s * .3, y - s * .55); c.lineTo(x + s * .3, y - s * .55); c.lineTo(x + s * .42, y + s * .95); c.closePath();
    c.fillStyle = '#fff7e6'; c.fill();
    c.save(); c.clip();
    c.fillStyle = col; c.fillRect(x - s * .5, y - s * .42, s, s * .34); c.fillRect(x - s * .5, y + s * .22, s, s * .36);
    c.restore();
    c.fillStyle = '#33404f'; rr(c, x - s * .4, y - s * .72, s * .8, s * .2, 4); c.fill();
    circ(c, x, y - s * .88, s * .24, o.mut === 'detail' ? '#5b6b7a' : '#ffe9a8');
    tri(c, x - s * .34, y - s * 1.02, x + s * .34, y - s * 1.02, x, y - s * 1.34, col);
    if (o.mut !== 'detail') { const g = c.createLinearGradient(x, y - s * .88, x + s * 1.6, y - s * .6); g.addColorStop(0, 'rgba(255,233,168,.55)'); g.addColorStop(1, 'rgba(255,233,168,0)'); tri(c, x + s * .15, y - s * .95, x + s * 1.7, y - s * 1.25, x + s * 1.7, y - s * .35, g); }
    c.fillStyle = '#43304f'; rr(c, x - s * .13, y + s * .5, s * .26, s * .45, s * .12); c.fill();
  },
  tent(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * 1.0, y + s * .9, x + s * 1.0, y + s * .9, x, y - s * .85, col);
    tri(c, x, y - s * .85, x + s * 1.0, y + s * .9, x + s * .25, y + s * .9, shade(col, .78));
    tri(c, x - s * .34, y + s * .9, x + s * .3, y + s * .9, x, y - s * .05, '#43304f');
    tri(c, x - s * .34, y + s * .9, x - s * .05, y + s * .9, x, y - s * .05, '#5b4368');
    if (o.mut !== 'detail') { line(c, x, y - s * .85, x, y - s * 1.2, '#6b4226', 4); tri(c, x, y - s * 1.2, x + s * .45, y - s * 1.08, x, y - s * .96, '#ffd94d'); }
    for (const dx of [-.72, .72]) line(c, x + dx * s, y + s * .55, x + dx * 1.25 * s, y + s * .95, INK, 2);
  },
  teapot(c, o) {
    const { x, y, s, col } = o;
    ell(c, x, y + s * .3, s * .78, s * .58, col);
    c.beginPath(); c.moveTo(x - s * .7, y + s * .05); c.quadraticCurveTo(x - s * 1.25, y - s * .25, x - s * 1.15, y - s * .62);
    c.quadraticCurveTo(x - s * .85, y - s * .3, x - s * .62, y - s * .18); c.closePath(); c.fillStyle = shade(col, .85); c.fill();
    c.beginPath(); c.arc(x + s * .82, y + s * .28, s * .34, -1.2, 1.2); c.strokeStyle = shade(col, .8); c.lineWidth = s * .16; c.stroke();
    ell(c, x, y - s * .3, s * .42, s * .16, shade(col, 1.2));
    circ(c, x, y - s * .48, s * .13, '#ffd94d');
    if (o.mut !== 'detail') for (const [dx, dy] of [[-.35, .25], [0, .48], [.35, .25], [-.15, .05], [.18, .05]])
      circ(c, x + dx * s, y + dy * s, s * .09, 'rgba(255,255,255,.85)');
    ell(c, x, y + s * .92, s * .62, s * .1, shade(col, .7));
  },
  guitar(c, o) {
    const { x, y, s, col } = o;
    c.save(); c.translate(x, y); c.rotate(-.55);
    circ(c, 0, s * .42, s * .55, col); circ(c, 0, -s * .05, s * .42, shade(col, 1.08));
    circ(c, 0, s * .05, s * .2, '#43304f');
    c.fillStyle = '#6b4226'; rr(c, -s * .11, -s * 1.25, s * .22, s * 1.05, 4); c.fill();
    c.fillStyle = shade(col, .7); rr(c, -s * .16, -s * 1.5, s * .32, s * .3, 5); c.fill();
    if (o.mut !== 'detail') for (let i = -1; i <= 1; i++) line(c, i * s * .07, -s * 1.2, i * s * .07, s * .62, 'rgba(255,255,255,.75)', 2);
    c.restore();
  },
  pumpkin(c, o) {
    const { x, y, s, col } = o;
    for (const [dx, rx] of [[-.45, .5], [.45, .5], [0, .62]]) ell(c, x + dx * s, y + s * .3, rx * s, s * .62, shade(col, .92 + (dx + .5) * .16));
    c.fillStyle = '#3f7d2c'; rr(c, x - s * .09, y - s * .55, s * .18, s * .32, 4); c.fill();
    if (o.mut !== 'detail') {
      tri(c, x - s * .42, y + s * .12, x - s * .14, y + s * .12, x - s * .28, y - s * .14, '#43304f');
      tri(c, x + s * .14, y + s * .12, x + s * .42, y + s * .12, x + s * .28, y - s * .14, '#43304f');
      c.beginPath(); c.arc(x, y + s * .3, s * .42, .2 * Math.PI, .8 * Math.PI);
      c.lineTo(x + s * .2, y + s * .52); c.lineTo(x, y + s * .68); c.lineTo(x - s * .2, y + s * .52); c.closePath();
      c.fillStyle = '#43304f'; c.fill();
    }
  },
  fish(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * .55, y, x - s * 1.1, y - s * .55, x - s * 1.1, y + s * .55, shade(col, .78));
    ell(c, x, y, s * .85, s * .52, col);
    ell(c, x + s * .15, y + s * .18, s * .55, s * .3, 'rgba(255,255,255,.55)');
    if (o.mut !== 'detail') for (const dx of [-.35, -.05, .25]) { c.beginPath(); c.arc(x + dx * s, y, s * .42, -1.1, 1.1); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = s * .12; c.stroke(); }
    ell(c, x - s * .05, y - s * .52, s * .34, s * .2, shade(col, .85));
    circ(c, x + s * .52, y - s * .12, s * .1, '#fff'); circ(c, x + s * .55, y - s * .12, s * .055, '#22303f');
    c.beginPath(); c.arc(x + s * .68, y + s * .12, s * .14, .2, 2.2); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    for (const [dx, dy, r] of [[.95, -.55, .11], [1.15, -.9, .08], [.8, -.95, .06]]) {
      c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.stroke();
    }
  },
  owl(c, o) {
    const { x, y, s, col } = o;
    ell(c, x, y + s * .15, s * .62, s * .78, col);
    ell(c, x, y + s * .38, s * .42, s * .5, shade(col, 1.3));
    tri(c, x - s * .55, y - s * .5, x - s * .62, y - s * 1.0, x - s * .18, y - s * .68, shade(col, .85));
    tri(c, x + s * .55, y - s * .5, x + s * .62, y - s * 1.0, x + s * .18, y - s * .68, shade(col, .85));
    circ(c, x - s * .26, y - s * .38, s * .26, '#fff7e6'); circ(c, x + s * .26, y - s * .38, s * .26, '#fff7e6');
    circ(c, x - s * .26, y - s * .38, s * .12, '#22303f'); circ(c, x + s * .26, y - s * .38, s * .12, '#22303f');
    circ(c, x - s * .21, y - s * .43, s * .04, '#fff'); circ(c, x + s * .31, y - s * .43, s * .04, '#fff');
    tri(c, x - s * .11, y - s * .14, x + s * .11, y - s * .14, x, y + s * .04, '#ffb703');
    if (o.mut !== 'detail') for (const [dx, dy] of [[-.2, .3], [.05, .45], [.28, .28], [-.05, .68], [.2, .62]])
      { c.beginPath(); c.arc(x + dx * s, y + dy * s, s * .1, .1 * Math.PI, .9 * Math.PI); c.strokeStyle = shade(col, .7); c.lineWidth = 3; c.stroke(); }
    ell(c, x - s * .58, y + s * .25, s * .2, s * .48, shade(col, .82)); ell(c, x + s * .58, y + s * .25, s * .2, s * .48, shade(col, .82));
    line(c, x - s * .25, y + s * .92, x - s * .25, y + s * 1.02, '#e08a2e', 5); line(c, x + s * .25, y + s * .92, x + s * .25, y + s * 1.02, '#e08a2e', 5);
  },
  flowerpot(c, o) {
    const { x, y, s, col } = o;
    tri(c, x - s * .55, y + s * .25, x + s * .55, y + s * .25, x + s * .4, y + s * .95, '#c96f4a');
    tri(c, x - s * .55, y + s * .25, x - s * .4, y + s * .95, x + s * .4, y + s * .95, '#b85c38');
    c.fillStyle = '#a34d2c'; rr(c, x - s * .62, y + s * .08, s * 1.24, s * .24, 4); c.fill();
    for (const dx of [-.38, 0, .38]) line(c, x, y + s * .1, x + dx * s, y - s * .45, '#3f7d2c', 5);
    ell(c, x - s * .3, y - s * .15, s * .24, s * .12, '#57a047'); ell(c, x + s * .3, y - s * .2, s * .24, s * .12, '#57a047');
    const blooms = o.mut === 'detail' ? [[0, -.62]] : [[-.42, -.58], [0, -.78], [.42, -.58]];
    for (const [dx, dy] of blooms) {
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(c, x + dx * s + Math.cos(a) * s * .17, y + dy * s + Math.sin(a) * s * .17, s * .15, s * .11, col); }
      circ(c, x + dx * s, y + dy * s, s * .13, '#ffd94d');
    }
  },
};

export const KINDS = Object.keys(D);

// Draw one object, applying its mutation for the altered picture.
// Returns the (possibly shifted) centre so markers can follow.
export function drawObject(c, o, altered) {
  const mut = altered ? o.mut : null;
  if (mut === 'vanish') return { x: o.x, y: o.y };
  let { x, y, s } = o;
  let col = o.col;
  if (mut === 'shift') { x += o.shiftX; y += o.shiftY; }
  if (mut === 'resize') s = s * (o.seed % 2 ? 1.38 : 0.64);
  if (mut === 'recolor') col = o.alt;
  c.save();
  ell(c, x, y + s * .98, s * .8, s * .13, 'rgba(30,20,40,.16)');
  if (mut === 'flip') { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); }
  D[o.kind](c, { ...o, x, y, s, col, mut });
  c.restore();
  if (mut === 'badge') {
    // A star badge appears on the altered picture only.
    c.save(); c.translate(x + s * .62, y - s * .72); c.rotate(.3);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .14 : s * .3;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fillStyle = '#ffd94d'; c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  return { x, y };
}
export { rr, circ, ell, tri, line, shade };
