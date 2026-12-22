import * as X from '../engine.js';
import * as M from '../models.js';
import T from '../../voice/timing.json';
export { X, M, T };
const { C, THREE, clamp, lerp, E, W, H, rng, seg, trans, say, rr, font } = X;
export const V = id => X.voice(T[id]);
// scenes: [[start, fn], ...]; cuts: [[time, type, colours, half-length], ...]; caps: say() options
export const seq = (st, scs, cuts = [], caps = []) => t => { let i = 0; while (i < scs.length - 1 && t >= scs[i + 1][0]) i++; scs[i][1](t, t - scs[i][0]); if (!window.NOCAP) caps.forEach(c => say(st, t, c)); cuts.forEach(c => trans(st, t, ...c)); };
export const fit3d = (word, width, m, depth = 0.25) => { const a = M.text3d(word, 1, 'red'), k = width / a.userData.w; return M.text3d(word, k, m, depth); };
// drifting brand shapes behind everything so the frame never freezes
export function motes(st, t, { n = 26, seed = 5, vx = 0, vy = -60, cols = [C.teal, C.orange, C.ink], a = 0.5, size = 1 } = {}) {
  const g = st.g, r = rng(seed); g.save(); g.globalAlpha = a; g.lineWidth = 6;
  for (let i = 0; i < n; i++) { const d = 0.4 + r() * 1.2, x0 = r() * (W + 200), y0 = r() * (H + 200), s = (10 + r() * 20) * d * size, k = i % 4, m = (v, l) => ((v % l) + l) % l; const x = m(x0 + vx * d * t, W + 200) - 100, y = m(y0 + vy * d * t, H + 200) - 100; if (y > 130 && y < 540) continue; g.save(); g.translate(x, y); g.rotate(t * (r() * 2 - 1) * 2 + r() * 6); g.strokeStyle = g.fillStyle = cols[i % cols.length];
    if (k === 0) { g.beginPath(); g.moveTo(-s, 0); g.lineTo(s * 0.7, -s); g.lineTo(s * 0.7, s); g.closePath(); g.fill(); } if (k === 1) { g.beginPath(); g.arc(0, 0, s * 0.8, 0, 7); g.stroke(); } if (k === 2) { rr(g, -s * 1.5, -s * 0.35, s * 3, s * 0.7, s); g.fill(); } if (k === 3) { g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); } g.restore(); }
  g.restore();
}
export function rays(st, t, color, a = 0.12, y = H / 2, n = 14, sp = 0.25) { const g = st.g; g.save(); g.translate(W / 2, y); g.rotate(t * sp); g.globalAlpha = a; g.fillStyle = color; for (let i = 0; i < n; i++) { g.rotate(6.2832 / n); g.beginPath(); g.moveTo(0, 0); g.lineTo(1700, -1700 * Math.PI / n / 1.9); g.lineTo(1700, 1700 * Math.PI / n / 1.9); g.fill(); } g.restore(); }
// grey endless social feed for the "everyone scrolls past" beats; crack 0..1 draws broken glass
export function feedTex(seed = 4, mine = false) {
  const r = rng(seed), P = Array.from({ length: 9 }, () => [r(), r(), r()]), pal = ['#C9C4B8', '#B7B1A4', '#D8D2C5', '#A9A396'], cr = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283 + r() * 0.3, p = [[0, 0]]; let q = 0; while (q < 760) { q += 50 + r() * 90; const b = a + (r() - 0.5) * 0.35; p.push([Math.cos(b) * q, Math.sin(b) * q]); } return p; });
  return M.canvasTex(600, 1300, (g, w, h, scroll = 0, crack = 0) => {
    g.fillStyle = '#F2EFE8'; g.fillRect(0, 0, w, h); const ph = 760, n = P.length, base = ((scroll % (ph * n)) + ph * n) % (ph * n);
    for (let k = -1; k < 3; k++) { const idx = Math.floor(base / ph) + k, y = idx * ph - base + 60, p = P[((idx % n) + n) % n]; const own = mine && ((idx % n) + n) % n === 0;
      g.fillStyle = '#fff'; rr(g, 24, y, w - 48, ph - 36, 34); g.fill(); g.fillStyle = '#CFC9BC'; g.beginPath(); g.arc(w - 82, y + 62, 32, 0, 7); g.fill(); rr(g, w - 330, y + 44, 200, 18, 9); g.fill(); rr(g, w - 260, y + 74, 130, 12, 6); g.fill();
      g.fillStyle = own ? '#BDB6A8' : pal[Math.floor(p[0] * 4)]; rr(g, 44, y + 116, w - 88, 440, 24); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; if (own) { g.direction = 'rtl'; g.textAlign = 'center'; g.font = font(110, 900); g.fillStyle = '#7d776b'; g.fillText('إعلانك', w / 2, y + 370); } else if (p[1] < 0.35) { g.beginPath(); g.arc(w / 2, y + 336, 110, 0, 7); g.fill(); } else if (p[1] < 0.7) { g.beginPath(); g.moveTo(80, y + 540); g.lineTo(240, y + 260); g.lineTo(340, y + 420); g.lineTo(410, y + 330); g.lineTo(530, y + 540); g.fill(); } else { rr(g, 170, y + 200, 260, 270, 30); g.fill(); }
      g.fillStyle = '#CFC9BC'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(w - 80 - j * 66, y + 610, 22, 0, 7); g.fill(); } rr(g, w - 360, y + 656, 300, 18, 9); g.fill(); }
    if (crack > 0) { g.save(); g.translate(w / 2, h * 0.45); for (const [lw, c] of [[11, 'rgba(22,21,20,.55)'], [5, '#fff']]) { g.lineWidth = lw; g.strokeStyle = c; g.lineJoin = 'round'; cr.forEach(p => { g.beginPath(); p.forEach(([x, y], i) => { const d = Math.hypot(x, y); if (d < crack * 860) i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }); for (const q of [90, 210, 380]) if (crack * 860 > q) { g.beginPath(); cr.forEach((p, i) => { const a = Math.atan2(p[1][1], p[1][0]), rr2 = q * (0.85 + (i * 7 % 5) * 0.07); i ? g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : g.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }); g.closePath(); g.stroke(); } } g.restore(); }
  });
}
export const allIcons = () => ['play', 'instagram', 'heart', 'clapper', 'snapchat', 'bars', 'chat', 'tiktok', 'donut', 'bulb', 'whatsapp', 'star', 'camera', 'youtube', 'mega', 'sound'].map(k => M.I[k]());
export const spinTo = (o, t, i, a = 0.35) => o.rotation.set(Math.sin(t * 1.3 + i) * a * 0.6, Math.sin(t * 1.7 + i * 2) * a * 1.6, Math.sin(t * 1.1 + i * 3) * a * 0.5);
// podium with rings that keep turning
export function podium(r = 1.7, c = C.orange) { const g = M.grp(M.cyl(r, r * 1.05, 0.35, C.white, [0, -0.17, 0]), M.cyl(r * 1.02, r * 1.02, 0.09, c, [0, -0.06, 0]), M.cyl(r * 1.25, r * 1.3, 0.25, C.paper, [0, -0.45, 0])); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.add(M.sph(0.07, i % 2 ? C.teal : c, [Math.cos(a) * r * 1.15, -0.28, Math.sin(a) * r * 1.15])); } return g; }
export function ecg(st, t, y, color, w = 14, sp = 620, amp = 190) { const g = st.g, off = t * sp, f = x => { const p = ((x + off) % 460 + 460) % 460 / 460; return p < 0.4 ? 0 : p < 0.46 ? -(p - 0.4) / 0.06 * 0.25 : p < 0.5 ? -0.25 + (p - 0.46) / 0.04 * 1.25 : p < 0.55 ? 1 - (p - 0.5) / 0.05 * 1.5 : p < 0.6 ? -0.5 + (p - 0.55) / 0.05 * 0.5 : 0; }; g.save(); g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = color; g.beginPath(); for (let x = -20; x <= W + 20; x += 6) { const yy = y - f(x) * amp; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); g.restore(); }
// label with a leader line to a 3D point
export function callout(st, s, p3, x, y, txt, k, o = {}) { if (k <= 0.01) return; const g = st.g, [px, py] = X.project(s, p3); g.save(); g.strokeStyle = o.line || C.ink; g.lineWidth = 6; g.lineCap = 'round'; const q = clamp(k * 1.4); g.beginPath(); g.moveTo(px, py); g.lineTo(lerp(px, x, q), lerp(py, y, q)); g.stroke(); g.fillStyle = C.orange; g.beginPath(); g.arc(px, py, 14, 0, 7); g.fill(); X.ring(g, px, py, 14 + ((st.t * 1.4) % 1) * 34, 5, C.orange, 1 - ((st.t * 1.4) % 1)); g.restore(); X.pill(st, txt, x, y, clamp(k * 1.5 - 0.5, 0, 1.1), { size: 46, ...o }); }
// grey <-> colour for a whole model
export function tint(o) { const m = new Set(); o.traverse(x => x.material && m.add(x.material)); const L = [...m].map(a => { const c = a.color.clone(), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, q = 0.16 + l * 0.42; return [a, c, new THREE.Color(q, q * 0.985, q * 0.95)]; }); let last = -1; return k => { k = clamp(k); if (k === last) return; last = k; L.forEach(([a, c, g]) => a.color.copy(g).lerp(c, k)); }; }
