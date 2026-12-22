// Shared engine: deterministic three.js scene + 2D Arabic kinetic text, composited on one canvas.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
export { THREE, SVGLoader };

export const W = 1080, H = 1920;
export const C = { cream: '#F4F1EA', paper: '#EDE6D6', white: '#FFFDF8', ink: '#161514', orange: '#FF5A20', orangeD: '#E5470F', teal: '#13C2B5', grey: '#B9B4A8' };

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  lin: x => x,
  out: x => 1 - Math.pow(1 - x, 3),
  out5: x => 1 - Math.pow(1 - x, 5),
  expo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  in: x => x * x * x,
  in5: x => x ** 5,
  io: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  io5: x => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  back: x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2),
  elastic: x => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin(((x * 10 - 0.75) * 2 * Math.PI) / 3) + 1),
  bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; },
};
export const seg = (t, a, b, e = E.out) => e(clamp((t - a) / (b - a)));
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let r = Math.imul(s ^ (s >>> 15), 1 | s); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
// keyframes: [[time, value|array, ease?], ...]
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb, e] = keys[i], k = (e || E.io)((t - a) / (b - a));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
  }
  return keys[keys.length - 1][1];
}
// decaying camera shake from a list of [time, amplitude]
export function shake(t, hits, decay = 6) {
  let x = 0, y = 0, r = 0;
  for (const [h, a] of hits) if (t >= h && t < h + 1.6) { const s = t - h, k = a * Math.exp(-s * decay); x += k * Math.sin(s * 71 + h); y += k * Math.cos(s * 83 + h * 2); r += k * 0.12 * Math.sin(s * 59 + h); }
  return [x, y, r];
}

// ---------- stage ----------
export class Stage {
  constructor(opts = {}) {
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H; this.g = this.cv.getContext('2d', { willReadFrequently: false });
    this.acc = document.createElement('canvas'); this.acc.width = W; this.acc.height = H; this.ag = this.acc.getContext('2d');
    this.gl = document.createElement('canvas');
    this.r = new THREE.WebGLRenderer({ canvas: this.gl, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true });
    this.r.setSize(W, H, false); this.r.setPixelRatio(opts.scale || 1);
    this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.setClearColor(0, 0);
    const pm = new THREE.PMREMGenerator(this.r); this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.clips = []; this.boxes = [];
  }
  scene({ env = 0.42, sun = 1.75, amb = 0.5, sunPos = [-5, 10, 8], area = 9, shadow = 2048, fov = 32 } = {}) {
    const s = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = env;
    const l = new THREE.DirectionalLight('#fff6e8', sun); l.position.set(...sunPos); l.castShadow = true;
    l.shadow.mapSize.set(shadow, shadow); Object.assign(l.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.5, far: 80 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.radius = 5; l.shadow.intensity = 0.5;
    s.add(l, l.target, new THREE.AmbientLight('#fff', amb)); s.sun = l; s.sunOff = new THREE.Vector3(...sunPos);
    const c = new THREE.PerspectiveCamera(fov, W / H, 0.05, 400); s.cam = c;
    return s;
  }
  async clip(name, fps = 30) {
    this.index ||= await (await fetch('/clips/index.json')).json();
    const n = this.index[name]; if (!n) throw new Error('no clip ' + name);
    const im = await img(`/clips/${name}/001.jpg`);
    const tex = new THREE.Texture(im); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const c = { name, n, tex, aspect: im.width / im.height, cur: 1, want: 1, img: im, at(t, loop = true) { let i = Math.floor(Math.max(0, t) * fps); i = loop ? pingpong(i, n) : Math.min(i, n - 1); c.want = i + 1; return c; } };
    this.clips.push(c); return c;
  }
  async sync() { await Promise.all(this.clips.map(async c => { if (c.want !== c.cur) { c.cur = c.want; c.img = await img(`/clips/${c.name}/${String(c.want).padStart(3, '0')}.jpg`); c.tex.image = c.img; c.tex.needsUpdate = true; } })); }
  draw3d(s) { if (this.dry) return; this.r.render(s, s.cam); this.g.drawImage(this.gl, 0, 0, W, H); }
  bg(color, dots = true, off = [0, 0]) {
    const g = this.g; g.fillStyle = color; g.fillRect(0, 0, W, H);
    if (dots) { g.fillStyle = dots === true ? 'rgba(22,21,20,.10)' : dots; const st = 54, ox = ((off[0] % st) + st) % st, oy = ((off[1] % st) + st) % st; for (let y = oy - st; y < H + st; y += st) for (let x = ox - st; x < W + st; x += st) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
  }
  flash(a, color = C.white) { if (a > 0.002) { const g = this.g; g.save(); g.globalAlpha = clamp(a); g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); } }
}
const pingpong = (i, n) => { const p = 2 * (n - 1); i %= p; return i < n ? i : p - i; };
const cache = new Map();
export function img(u) { if (cache.has(u)) return cache.get(u); const p = new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error('img ' + u)); i.src = u; }); cache.set(u, p); if (cache.size > 60) cache.delete(cache.keys().next().value); return p; }

// ---------- 2D kinetic Arabic text ----------
export const font = (sz, w = 900) => `${w} ${sz}px Alex`;
/* say(stage,t,{ in, out, y, size, lines:['كلمة *مهمة* هنا', ...], color, style, plate, stagger })
   *word* = orange. y = vertical centre of the block. Always auto-fits the safe width and logs its box. */
export function say(st, t, o) {
  if (t < o.in || t > o.out) return;
  const g = st.g, { style = 'pop', color = C.ink, hot = C.orange, plate = null, stagger = 0.07, maxW = 900, x = W / 2, weight = 900 } = o;
  let size = o.size || 104; const lines = o.lines.map(l => l.replace(/\*([^*]+)\*/g, (_, q) => q.split(/\s+/).map(z => `*${z}*`).join(' ')).split(/\s+/).map(w => { const h = /\*.*\*/.test(w); return { s: w.replace(/\*/g, ''), h }; }));
  g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const measure = () => { g.font = font(size, weight); const sp = size * 0.27; for (const l of lines) { l.w = 0; for (const w of l) { w.w = g.measureText(w.s).width; l.w += w.w; } l.w += sp * (l.length - 1); } return Math.max(...lines.map(l => l.w)); };
  let mw = measure(); const lim = plate ? maxW - 90 : maxW; if (mw > lim) { size *= lim / mw; mw = measure(); }
  const lh = size * 1.5, bh = lh * lines.length, top = o.y - bh / 2, sp = size * 0.27; let idx = 0;
  const ko = seg(t, o.out - 0.22, o.out, E.in), box = [x - mw / 2, top, mw, bh];
  if (plate) {
    const k = seg(t, o.in, o.in + 0.32, E.back) * (1 - ko), pw = mw + 90, ph = bh + size * 0.42; box[0] = x - pw / 2; box[1] = o.y - ph / 2; box[2] = pw; box[3] = ph;
    g.save(); g.translate(x, o.y); g.scale(k, lerp(0.6, 1, k)); g.globalAlpha = clamp(k * 1.6); g.shadowColor = 'rgba(22,21,20,.22)'; g.shadowBlur = 34; g.shadowOffsetY = 14; rr(g, -pw / 2, -ph / 2, pw, ph, 30); g.fillStyle = plate; g.fill(); g.shadowColor = 'transparent'; if (o.rule !== false) { rr(g, pw / 2 - 12, -ph / 2 + 22, 12, ph - 44, 6); g.fillStyle = C.teal; g.fill(); } g.restore();
  }
  if (plate && (style === 'slide' || style === 'drop' || style === 'rise')) { g.beginPath(); g.rect(box[0], box[1], box[2] - 14, box[3]); g.clip(); }
  lines.forEach((l, li) => {
    let cx = x + l.w / 2; const by = top + lh * li + lh * 0.70;
    for (const w of l) {
      const wx = cx - w.w / 2; cx -= w.w + sp; const s = t - o.in - idx++ * stagger - (plate ? 0.08 : 0); if (s < 0) continue;
      const p = clamp(s / 0.42); let dx = 0, dy = 0, sc = 1, rot = 0, a = clamp(s / 0.08);
      if (style === 'pop') { sc = lerp(0.3, 1, E.back(p)); dy = lerp(50, 0, E.out(p)); }
      if (style === 'slam') { sc = lerp(1.5, 1, E.expo(clamp(s / 0.3))); a = clamp(s / 0.12); }
      if (style === 'rise') { dy = lerp(size * 1.1, 0, E.expo(p)); }
      if (style === 'drop') { dy = lerp(-260, 0, E.bounce(clamp(s / 0.62))); rot = lerp(-0.25, 0, E.out(p)); }
      if (style === 'slide') { dx = lerp(420, 0, E.expo(clamp(s / 0.5))); }
      if (style === 'flip') { sc = 1; g.save(); }
      g.save();
      if (style === 'rise') { g.beginPath(); g.rect(wx - w.w / 2 - 30, by - lh * 0.86, w.w + 60, lh * 1.22); g.clip(); }
      g.translate(wx + dx, by - size * 0.33 + dy - ko * 40); g.rotate(rot); g.scale(sc * (1 - ko * 0.25), (style === 'flip' ? E.back(p) : sc) * (1 - ko * 0.25)); g.globalAlpha = a * (1 - ko);
      g.font = font(size, weight);
      if (o.halo) { g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = o.halo; g.strokeText(w.s, 0, size * 0.33); }
      g.fillStyle = w.h ? hot : color; g.fillText(w.s, 0, size * 0.33);
      if (w.h && o.under) { const u = seg(s, 0.25, 0.55, E.expo); g.fillStyle = C.teal; rr(g, w.w / 2 - w.w * u, size * 0.58, w.w * u, size * 0.075, size * 0.04); g.fill(); }
      g.restore(); if (style === 'flip') g.restore();
    }
  });
  g.restore();
  if (t > o.in + 0.7 && t < o.out - 0.25) st.boxes.push({ box, id: o.lines.join(' / '), t });
}
export function rr(g, x, y, w, h, r) { g.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); if (w <= 0 || h <= 0) return; g.roundRect(x, y, w, h, r); }
// pill label
export function pill(st, txt, x, y, k, { bg = C.white, fg = C.ink, size = 44, bar = C.teal, id = true } = {}) {
  if (k <= 0.01) return; const g = st.g; g.save(); g.direction = 'rtl'; g.font = font(size, 800); g.textAlign = 'center'; const w = g.measureText(txt).width + size * 1.5, h = size * 1.85;
  g.translate(x, y); g.scale(k, k); g.globalAlpha = clamp(k * 2); g.shadowColor = 'rgba(22,21,20,.22)'; g.shadowBlur = 22; g.shadowOffsetY = 9; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = bg; g.fill(); g.shadowColor = 'transparent';
  if (bar) { g.beginPath(); g.arc(w / 2 - size * 0.55, 0, size * 0.17, 0, 7); g.fillStyle = bar; g.fill(); }
  g.fillStyle = fg; g.fillText(txt, bar ? -size * 0.2 : 0, size * 0.34); g.restore();
  if (id && k > 0.97) st.boxes.push({ box: [x - w / 2, y - h / 2, w, h], id: txt, t: st.t });
}
export function ring(g, x, y, r, w, color, a = 1) { if (r <= 0 || a <= 0) return; g.save(); g.globalAlpha = a; g.lineWidth = Math.max(0.5, w); g.strokeStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); }
// comic speed lines from the edges toward a centre
export function speedLines(g, x, y, k, seed, color = C.ink, n = 46) { if (k <= 0) return; const r = rng(seed); g.save(); g.fillStyle = color; for (let i = 0; i < n; i++) { const a = r() * 6.283, w = 0.006 + r() * 0.018, d = lerp(1300, 520 + r() * 420, k); g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a - w) * 1500, y + Math.sin(a - w) * 1500); g.lineTo(x + Math.cos(a + w) * 1500, y + Math.sin(a + w) * 1500); g.fill(); } g.restore(); }

// ---------- 3D bursts (closed form => any frame can be rendered on its own) ----------
export class Burst {
  constructor(scene, { n = 120, at = [0, 0, 0], t0 = 0, speed = [4, 12], drag = 1.6, gravity = -6, life = 2.2, size = [0.05, 0.2], colors = [C.orange, C.teal, C.white, C.ink], geo, dir = null, spread = 1, seed = 3, floor = null, rough = 0.6, basic = false }) {
    const r = rng(seed); this.o = { n, t0, drag, gravity, life, floor, at };
    geo ||= new THREE.BoxGeometry(1, 1, 0.18); const mat = basic ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: rough });
    this.m = new THREE.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.castShadow = !basic; this.p = []; const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(); if (dir) v.multiplyScalar(spread).add(new THREE.Vector3(...dir)).normalize(); v.multiplyScalar(lerp(speed[0], speed[1], r()));
      this.p.push({ v, w: [r() * 14 - 7, r() * 14 - 7, r() * 14 - 7], s: lerp(size[0], size[1], r() ** 1.6), l: life * (0.6 + 0.4 * r()) }); this.m.setColorAt(i, col.set(colors[i % colors.length]));
    }
    scene.add(this.m); this.d = new THREE.Object3D();
  }
  update(t) {
    const s = t - this.o.t0, { drag, gravity, floor, at } = this.o; this.m.visible = s >= 0 && s < this.o.life; if (!this.m.visible) return;
    const k = (1 - Math.exp(-drag * s)) / drag, d = this.d;
    this.p.forEach((p, i) => { let y = at[1] + p.v.y * k + 0.5 * gravity * s * s * 0.6; if (floor !== null && y < floor + p.s / 2) y = floor + p.s / 2; d.position.set(at[0] + p.v.x * k, y, at[2] + p.v.z * k); const e = Math.exp(-s * 0.7); d.rotation.set(p.w[0] * s * e, p.w[1] * s * e, p.w[2] * s * e); const sc = p.s * clamp(s * 14) * (1 - seg(s, p.l * 0.7, p.l, E.in)); d.scale.setScalar(Math.max(sc, 1e-4)); d.updateMatrix(); this.m.setMatrixAt(i, d.matrix); });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
// cartoon smoke: spheres that swell then shrink
export class Smoke extends Burst {
  constructor(scene, o) { super(scene, { n: 46, speed: [2, 6], drag: 3.2, gravity: 0.5, life: 1.3, size: [0.5, 1.2], colors: [C.white, C.paper, C.cream], geo: new THREE.SphereGeometry(0.5, 16, 12), rough: 1, ...o }); }
  update(t) { super.update(t); if (!this.m.visible) return; const s = t - this.o.t0, m = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); this.p.forEach((p, i) => { this.m.getMatrixAt(i, m); m.decompose(pos, q, sc); const k = Math.sin(Math.PI * Math.pow(clamp(s / p.l), 0.45)); sc.setScalar(Math.max(p.s * k, 1e-4)); m.compose(pos, q, sc); this.m.setMatrixAt(i, m); }); }
}
export function shock(scene, color = C.orange) { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 96), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; scene.add(m); m.at = (s, max = 12, dur = 0.8) => { m.visible = s > 0 && s < dur; const k = clamp(s / dur); m.scale.setScalar(Math.max(0.01, E.out(k) * max)); m.material.opacity = (1 - k) ** 1.4; }; return m; }
export const cam = (s, p, l, roll = 0, fov) => { s.cam.position.set(...p); s.cam.up.set(0, 1, 0); s.cam.lookAt(...l); if (roll) s.cam.rotateZ(roll); if (fov) { s.cam.fov = fov; s.cam.updateProjectionMatrix(); } };
export function project(s, v) { s.cam.updateMatrixWorld(); const p = new THREE.Vector3(...v).project(s.cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }
export const ground = (s, y = 0, op = 0.22) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: op, color: '#161514' })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; s.add(m); return m; };

// ---------- timing: words of the recorded voice ----------
export function voice(T) { const L = T.map(l => l.words); const w = (l, i = 0) => L[l][i < 0 ? L[l].length + i : i][1]; w.end = l => L[l][L[l].length - 1][2]; return w; }
// ---------- transitions: draw on top, scene switches exactly at t0 ----------
export function trans(st, t, t0, type = 'bars', cols = [C.orange, C.teal, C.ink], d = 0.3) {
  const s = (t - t0) / d; if (s < -1 || s > 1) return; const g = st.g; g.save();
  if (type === 'bars') { const n = 6, h = H / n + 2; for (let i = 0; i < n; i++) { const o = (i % 3) * 0.13, k = clamp((s + 1 - o) / (2 - 0.26)), x = lerp(W + 80, -W * 2.1 - 80, E.io(k)); g.fillStyle = cols[i % cols.length]; rr(g, x, i * H / n - 1, W * 2.1, h, h / 2); g.fill(); } }
  if (type === 'circle') { g.fillStyle = cols[0]; if (s < 0) { g.beginPath(); g.arc(W / 2, H / 2, 1150 * E.in(1 + s), 0, 7); g.fill(); } else { g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, 1150 * E.out(s), 0, 7, true); g.fill('evenodd'); } }
  if (type === 'tri') { const k = s < 0 ? E.in(1 + s) : 1, q = s > 0 ? E.in(s) : 0; g.translate(W / 2 - q * 3400, H / 2); g.fillStyle = cols[0]; g.beginPath(); g.moveTo(lerp(W, -2600, k), 0); g.lineTo(lerp(W + 1800, 1500, k), -2400); g.lineTo(lerp(W + 1800, 1500, k), 2400); g.fill(); }
  if (type === 'up' || type === 'down') { const sg = type === 'up' ? 1 : -1; cols.forEach((c, i) => { const k = clamp((s + 1 - i * 0.12) / (2 - 0.24)); g.fillStyle = c; const y = lerp(H + 60, -H * 1.7 - 60, E.io(k)); if (sg < 0) { g.setTransform(1, 0, 0, -1, 0, H); } rr(g, -20, y, W + 40, H * 1.7, 160); g.fill(); }); }
  if (type === 'flash') { g.globalAlpha = 1 - Math.abs(s); g.fillStyle = cols[0]; g.fillRect(0, 0, W, H); }
  g.restore();
}
export const wob = (t, a = 1, f = 1, p = 0) => Math.sin(t * f * 6.283 + p) * a;
// squash-and-stretch pop: 0 -> 1 with overshoot, volume kept
export function popIn(o, t, t0, s = 1, d = 0.45) { const k = clamp((t - t0) / d); if (k <= 0) { o.visible = false; return 0; } o.visible = true; const e = E.back(k), q = Math.sin(k * Math.PI * 2) * (1 - k) * 0.35; o.scale.set(s * Math.max(e * (1 - q), 0.001), s * Math.max(e * (1 + q), 0.001), s * Math.max(e * (1 - q), 0.001)); return k; }
export const bump = (t, t0, a = 0.2, d = 7) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * d) * Math.cos((t - t0) * 26));
