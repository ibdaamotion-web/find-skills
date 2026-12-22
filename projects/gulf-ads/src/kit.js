// Photo objects as inflated 3D bodies + vivid worlds + readable motion verbs. Everything is a pure function of t.
import * as X from './engine.js';
import * as M from './models.js';
import T from '../voice/timing.json';
import META from '../assets/obj/meta.json';
export { X, M };
const { C, THREE, clamp, lerp, E, W, H, seg, rr, font, img, wob, rng } = X;
export const V = id => X.voice(T[id]);
export const P = { orange: ['#FF8A3C', '#FF5A20'], teal: ['#3FE3D4', '#0FB3A7'], yellow: ['#FFD94A', '#FFB400'], red: ['#FF5B4F', '#D91E2B'], pink: ['#FF7DB4', '#F0337F'], violet: ['#9B6BFF', '#6430DC'], blue: ['#58B4FF', '#1F6FEB'], cream: ['#FFFDF6', '#F1E8D6'], green: ['#4BE08A', '#14A85B'], night: ['#3B2A66', '#1A1233'], grey: ['#E4E0D8', '#BDB7AB'], brown: ['#8A4B22', '#3E1D0B'] };
const vs = `varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const fs = `uniform sampler2D map; uniform float gray,white,sweep,dim,alpha; uniform vec3 tint; uniform float tk; varying vec2 vUv; varying vec3 vN;
void main(){ vec4 c=texture2D(map,vUv); if(c.a<.32) discard; c.a=smoothstep(.32,.8,c.a); vec3 k=c.rgb; float l=dot(k,vec3(.3,.59,.11)); k=mix(k,vec3(l*.62+.1),gray); k=mix(k,tint,tk); vec3 n=normalize(vN); float d=dot(n,normalize(vec3(-.45,.6,.75))); k*=mix(.8,1.1,smoothstep(-.1,.95,d)); float b=vUv.x+vUv.y*.6; k+=vec3(.75)*smoothstep(.13,0.,abs(b-sweep))*(.35+.65*l); k=mix(k,vec3(1.),white)*dim; gl_FragColor=vec4(k,c.a*alpha);
#include <colorspace_fragment>
}`;
const depthM = new Map();
// inflate a cut-out: front + back shells, so it can turn, flip and spin like a real toy
async function load(name) {
  const [a, h] = await Promise.all([img(`/assets/obj/${name}.png`), img(`/assets/obj/${name}.h.png`)]); const asp = a.width / a.height, nx = asp > 1 ? 72 : Math.max(18, Math.round(72 * asp)), ny = asp > 1 ? Math.max(18, Math.round(72 / asp)) : 72;
  const c = document.createElement('canvas'); c.width = nx + 1; c.height = ny + 1; const g = c.getContext('2d'); g.drawImage(h, 0, 0, nx + 1, ny + 1); const d = g.getImageData(0, 0, nx + 1, ny + 1).data;
  const tex = new THREE.Texture(a); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true;
  return { tex, asp, nx, ny, d };
}
const geoCache = new Map(), srcCache = new Map();
export async function preload(names) { await Promise.all([...new Set(names)].map(async n => { if (!srcCache.has(n)) srcCache.set(n, await load(n)); })); }
const FLAT = { crane: 0.04, cart: 0.1, door: 0.08, bags: 0.12, shopR: 0.12, shopC: 0.12, shopD: 0.12, shopS: 0.12, shopX: 0.12, tower: 0.12, villa: 0.12, page: 0.1, eye: 0.42, ball: 0.45, pizza: 0.12, plate: 0.12, box: 0.16, boxlid: 0.08, boxopen: 0.05, boxfront: 0.02, boxbody: 0.02, coffee: 0.24, claptop: 0.07, clapbase: 0.12, watch: 0.12 };
// size = longest side in world units
export function obj(name, size = 3, { puff = FLAT[name] ?? 0.2, shadow = true, back = true } = {}) {
  const s = srcCache.get(name); if (!s) throw new Error('preload ' + name); const key = name + puff + back; let geo = geoCache.get(key);
  if (!geo) { const { nx, ny, d, asp } = s, w = asp > 1 ? 1 : asp, h = asp > 1 ? 1 / asp : 1, mk = (sg, f = 1) => { const p = new THREE.PlaneGeometry(w, h, nx, ny), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, (sg * (d[i * 4] / 255) * puff * Math.min(w, h) * 0.8 + sg * 0.003) * f); if (sg < 0) { const ix = p.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } p.computeVertexNormals(); return p; }; geo = back ? [mk(-1), mk(-1, 0.45), mk(1, 0.45), mk(1)] : [mk(1)]; geoCache.set(key, geo); }
  const u = { map: { value: s.tex }, gray: { value: 0 }, white: { value: 0 }, sweep: { value: -1 }, dim: { value: 1 }, alpha: { value: 1 }, tint: { value: new THREE.Color() }, tk: { value: 0 } }; const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: true });
  let dm = depthM.get(name); if (!dm) { dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: s.tex, alphaTest: 0.5 }); depthM.set(name, dm); }
  const o = new THREE.Group(), body = new THREE.Group(); geo.forEach(q => { const e = new THREE.Mesh(q, m); if (shadow) { e.castShadow = true; e.customDepthMaterial = dm; } body.add(e); }); body.scale.setScalar(size); o.add(body); o.u = u; o.size = size; o.body = body; o.asp = s.asp; o.w = s.asp > 1 ? size : size * s.asp; o.h = s.asp > 1 ? size / s.asp : size; o.name = name; o.visible = false; return o;
}
// place a sub-part where it was in its cell; k = world units per cell
export function part(name, k, o = {}) { const b = META[name], w = (b[2] - b[0]) * k, h = (b[3] - b[1]) * k, g = obj(name, Math.max(w, h), o); g.home = [((b[0] + b[2]) / 2 - 0.5) * k, (0.5 - (b[1] + b[3]) / 2) * k]; return g; }
export const set = (o, x, y, z = 0, s = 1, rx = 0, ry = 0, rz = 0) => { o.visible = s > 0.002; o.position.set(x, y, z); o.scale.setScalar(Math.max(s, 0.001)); o.rotation.set(rx, ry, rz); };
const DIR = { left: [-7, 0, 0], right: [7, 0, 0], up: [0, 9, 0], down: [0, -9, 0], front: [0, 0, 13], back: [0, 0, -30], pop: [0, 0, 0] };
/* the main verb: fly in on t0, overshoot, live, then leave at t1.
   o.go(t, {t0, t1, at:[x,y,z], from, to, s, spin, d, tilt, life}) */
export function go(o, t, { t0 = 0, t1 = 99, at = [0, 0, 0], from = 'pop', to = 'pop', s = 1, spin = 1, d = 0.6, dx = 0.32, tilt = 0, life = 1, ph = 0, yaw = 0, hit = true, squash = 1 }) {
  if (t < t0 || t > t1 + dx) { o.visible = false; return 0; } const k = clamp((t - t0) / d), q = seg(t, t1, t1 + dx, E.in), A = DIR[from] || from, B = DIR[to] || to, mv = E.expo(k), si = from === 'pop' ? E.back(k) : from === 'back' ? 1 : lerp(0.75, 1, mv), l = t - t0;
  const ov = Math.exp(-l * 5) * Math.sin(l * 15) * clamp(l * 6), sq = hit ? ov * 0.16 * squash : 0; o.visible = true;
  o.position.set(at[0] + A[0] * (1 - mv) + B[0] * q - A[0] * ov * 0.012, at[1] + A[1] * (1 - mv) + B[1] * q - A[1] * ov * 0.012 + Math.sin(l * 2.1 + ph) * 0.09 * life, at[2] + A[2] * (1 - mv) + B[2] * q);
  o.rotation.set((1 - mv) * spin * 1.2 + Math.sin(l * 1.7 + ph) * 0.07 * life, (1 - mv) * spin * (o.u ? 1.25 : 5.2) + yaw + Math.sin(l * 1.45 + ph + 0.6) * 0.3 * life + q * spin * (o.u ? 0.9 : 2), tilt + (1 - mv) * spin * (o.u ? -1.7 : -0.9) + Math.sin(l * 1.2 + ph) * 0.045 * life + ov * 0.1);
  const S = s * si * (to === 'front' ? 1 : 1 - q * (to === 'pop' ? 1 : 0.2)); o.scale.set(Math.max(S * (1 + sq), 0.001), Math.max(S * (1 - sq), 0.001), Math.max(S, 0.001)); o.u && (o.u.sweep.value = -0.4 + clamp((l - d * 0.55) / 0.6) * 2.4); return k;
}
export const beat = (t, ts, a = 0.12, d = 8) => ts.reduce((m, h) => m + (t >= h ? a * Math.exp(-(t - h) * d) : 0), 0);
export const mul = (o, k) => { o.scale.multiplyScalar(k); return o; };
export const flick = (t, ts, n = 6) => ts.some(h => t >= h && t < h + n / 30 && Math.floor((t - h) * 15) % 2 === 0);

// ---------- worlds: one strong colour, big soft shapes, always drifting ----------
export function world(st, t, pal, { kind = 'blobs', y = 0.56, a = 1, spin = 1, spot = true } = {}) {
  const g = st.g, [c1, c2] = typeof pal === 'string' ? P[pal] : pal; const q = g.createRadialGradient(W / 2, H * y, 40, W / 2, H * y, 1250); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, W, H); g.save();
  g.fillStyle = g.strokeStyle = '#fff'; const cy = H * y;
  if (kind === 'rays') { g.translate(W / 2, cy); g.rotate(t * 0.22 * spin); g.globalAlpha = 0.13 * a; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(1700, -230); g.lineTo(1700, 230); g.fill(); } }
  if (kind === 'rings') { for (let i = 0; i < 6; i++) { const u = ((i + t * 0.35 * spin) % 6 + 6) % 6 / 6; g.globalAlpha = 0.2 * a * Math.sin(Math.PI * u); g.lineWidth = 60 + 70 * u; g.beginPath(); g.arc(W / 2, cy, 140 + u * 1150, 0, 7); g.stroke(); } }
  if (kind === 'blobs') { for (let i = 0; i < 4; i++) { g.globalAlpha = 0.1 * a; g.beginPath(); g.arc(W / 2 + Math.cos(i * 1.9 + t * 0.25 * spin) * 520, cy + Math.sin(i * 2.3 + t * 0.21) * 720, 260 + i * 70, 0, 7); g.fill(); } }
  if (kind === 'stripes') { g.globalAlpha = 0.11 * a; g.translate(W / 2, H / 2); g.rotate(-0.5); const off = (t * 130 * spin) % 260; for (let x = -1500; x < 1500; x += 260) g.fillRect(x + off, -1700, 130, 3400); }
  if (kind === 'grid') { g.globalAlpha = 0.16 * a; g.lineWidth = 3; const o = (t * 70 * spin) % 90; for (let x = 0; x <= W; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = o - 90; yy < H; yy += 90) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } }
  g.restore(); if (spot) { g.save(); g.globalAlpha = 0.24 * a; g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2, cy, 430 + 14 * Math.sin(t * 2), 0, 7); g.fill(); g.restore(); }
}
// colour wipe that grows out of a point on the beat
export function wipe(st, k, col, x = W / 2, y = H * 0.56) { if (k <= 0) return; const g = st.g; g.fillStyle = col; g.beginPath(); g.arc(x, y, k * 1450, 0, 7); g.fill(); }
export function vign(st, a = 0.35) { const g = st.g, q = g.createRadialGradient(W / 2, H * 0.55, 500, W / 2, H * 0.55, 1250); q.addColorStop(0, 'rgba(10,5,20,0)'); q.addColorStop(1, `rgba(10,5,20,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
// ---------- live phone screen ----------
export const SW = 620, SH = 1335;
export async function pics(names) { const o = {}; await Promise.all(names.map(async n => { o[n] = await img(`/assets/scn/${n}.jpg`); })); return o; }
export function cover(g, im, x, y, w, h, z = 1, px = 0, py = 0) { const k = Math.max(w / im.width, h / im.height) * z, iw = im.width * k, ih = im.height * k; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + w / 2 - iw / 2 + px * (iw - w) / 2, y + h / 2 - ih / 2 + py * (ih - h) / 2, iw, ih); g.restore(); }
export function phone(s = 1.4, draw = () => {}) { const tex = M.canvasTex(SW, SH, (g, w, h, ...a) => draw(g, w, h, ...a)), p = M.phone().userData.set(tex, SW / SH), o = new THREE.Group(); p.scale.setScalar(s); o.add(p); o.scr = (...a) => tex.redraw(...a); o.visible = false; o.h = 4.15 * s; return o; }
// post chrome drawn over any picture: play triangle, side buttons, progress
export function reelUI(g, t, { like = 0, prog = 0.4 } = {}) { const w = SW, h = SH; g.save(); const q = g.createLinearGradient(0, h * 0.7, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = q; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = '#fff'; g.beginPath(); g.arc(w - 74, h - 150, 34, 0, 7); g.fill(); g.globalAlpha = 0.9; rr(g, w - 370, h - 176, 230, 20, 10); g.fill(); rr(g, w - 300, h - 140, 160, 16, 8); g.fill(); const hx = 66, hy = h - 420, k = 1 + 0.5 * like; g.globalAlpha = 1; g.translate(hx, hy); g.scale(k * 2.1, k * 2.1); g.fillStyle = like > 0.02 ? '#FF2D55' : '#fff'; g.beginPath(); g.moveTo(0, 15); g.bezierCurveTo(-26, -2, -18, -22, -8, -20); g.bezierCurveTo(-3, -19, 0, -15, 0, -12); g.bezierCurveTo(0, -15, 3, -19, 8, -20); g.bezierCurveTo(18, -22, 26, -2, 0, 15); g.fill(); g.scale(1 / k / 2.1, 1 / k / 2.1); g.fillStyle = '#fff'; [110, 215].forEach((d, i) => { if (i) { g.beginPath(); g.moveTo(-26, d - 4); g.lineTo(28, d - 28); g.lineTo(6, d + 28); g.lineTo(0, d + 4); g.fill(); } else { rr(g, -28, d - 26, 56, 44, 20); g.fill(); g.beginPath(); g.moveTo(-14, d + 12); g.lineTo(-16, d + 32); g.lineTo(6, d + 14); g.fill(); } }); g.translate(-hx, -hy); g.globalAlpha = 0.35; rr(g, 40, h - 60, w - 80, 8, 4); g.fill(); g.globalAlpha = 1; rr(g, w - 40 - (w - 80) * prog, h - 60, (w - 80) * prog, 8, 4); g.fill(); g.restore(); }
// ---------- soft floor shadow under an object (2D, cheap and always clean) ----------
export function floor(st, s, x, y, z, r, a = 0.28, c = '40,10,30') { const [px, py] = X.project(s, [x, y, z]), [qx] = X.project(s, [x + r, y, z]), R = Math.abs(qx - px), g = st.g; if (!(R > 4 && R < 9000)) return; g.save(); g.translate(px, py); g.scale(1, 0.2); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.45})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
export const sc = (st, o = {}) => st.scene({ sunPos: [-4, 7, 9], shadow: 1024, ...o });
export const look = (s, t, { ox = 0, z = 17, sway = 0.8, y = 0, hits = [], push = 0, t0 = 0, tz, x = 0, dec = 6 } = {}) => { const [a, b, r] = X.shake(t, hits, dec); X.cam(s, [x + ox + Math.sin(t * 0.7) * sway + a, y + 0.2 + b, z - (t - t0) * push], [x + a * 0.4, y + b * 0.4, 0], r * 0.25); };
// ---------- captions: one block, one place ----------
export const cap = (i, o, lines, x = {}) => ({ in: i, out: o, lines: Array.isArray(lines) ? lines : [lines], y: 330, size: 116, ...x });
export const LIGHT = { color: '#fff', hot: '#161514' }, YEL = { color: '#fff', hot: '#FFE14A' };
/* film({dur, scenes:[[t,fn,trans?,cols?]], caps, sfx, blur}) – scene fn gets (t, local) */
export function film(st, { dur, scenes, caps = [], sfx = [], blur = [] }) {
  return { dur, sfx, blur, draw(t) { let i = 0; while (i < scenes.length - 1 && t >= scenes[i + 1][0]) i++; scenes[i][1](t, t - scenes[i][0]); if (!window.NOCAP) caps.forEach(c => X.say(st, t, c)); scenes.forEach(([t0, , ty, cols, d]) => ty && ty !== 'cut' && X.trans(st, t, t0, ty, cols, d)); } };
}
// ---------- shared: pick-up row. items = [[object, time, colour], ...]; each lands huge, then hops down to its place in the row ----------
export function relay(st, s, t, items, { t1, y = -3.35, at = [0, -0.55, 0.6], big = 1, small = 0.27, gap = 1.04 }) {
  items.forEach(([o, t0], i) => { const nx = items[i + 1]?.[1] ?? t1, mv = seg(t, nx - 0.24, nx + 0.16, E.io), x = ((items.length - 1) / 2 - i) * gap; go(o, t, { t0: t0 - 0.12, from: ['right', 'up', 'left', 'front', 'down'][i % 5], at, s: big, ph: i, d: 0.55 }); if (!o.visible) return; const f = Math.sin(Math.PI * mv); o.position.lerp(new THREE.Vector3(x, y, 0.4), mv); o.position.y += f * 0.9; o.rotation.y += mv * 6.283; mul(o, lerp(1, small, mv)); });
}
// ---------- shared: the agency's five-step relay, WhatsApp scene, logo beat ----------
export const waSfx = (T0, K, N) => [[T0 - 0.15, 'whoosh', 0.8], [T0 + 0.05, 'pop', 0.9], [K, 'type', 0.7, { d: 0.7 }], [K + 0.85, 'send', 0.8], [K + 1.9, 'notify', 0.7], [N, 'pop', 0.8]];
// giant WhatsApp bubble lands, then becomes the corner badge of a live chat; number pill stays readable
export function waScene(st, { T0, K, N, msg, reply, pal = 'green', photo = null, flip = 0.75 }) {
  const s = sc(st), wa = obj('wa', 3.4), tex = M.chatTex(msg, reply), ph = M.phone().userData.set(tex, 620 / 1270), hs = [0, 1, 2].map(() => obj('heart', 0.75)), pic = photo && obj(photo, 1.5); s.add(ph, wa, ...hs); pic && s.add(pic);
  return t => { world(st, t, pal, { kind: 'rings', y: 0.55 }); const m = seg(t, T0 + flip, T0 + flip + 0.5, E.io), k = E.expo(clamp((t - T0 - flip) / 0.75)); tex.redraw(Math.max(0, t - K)); ph.visible = k > 0.001; ph.scale.setScalar(1.3); ph.position.set(0, lerp(-10, -0.75, k) + wob(t, 0.06, 0.4), 0); ph.rotation.set(0, lerp(3.6, 0, k) + wob(t, 0.2, 0.33), wob(t, 0.03, 0.5) + X.bump(t, K + 0.85, 0.12));
    go(wa, t, { t0: T0, from: 'front', spin: 1, at: [lerp(0, 1.75, m), lerp(-0.6, 1.65, m), 1.4], s: lerp(1, 0.42, m) }); mul(wa, 1 + beat(t, [K + 0.85, K + 1.9], 0.25)); wa.rotation.z += Math.sin(Math.PI * m) * -0.7;
    hs.forEach((o, i) => { const q = clamp((t - K - 1.9 - i * 0.14) / 1.5); o.visible = q > 0 && q < 1; o.position.set(-1.9 + Math.sin(q * 5 + i) * 0.35, lerp(-2.6, 2.2, E.out(q)), 1.6); o.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * q) * (1 - i * 0.12))); o.rotation.set(0, Math.sin(q * 7 + i) * 0.4, Math.sin(q * 6 + i * 2) * 0.25); });
    if (pic) { const q = seg(t, K - 0.35, K + 0.75, E.io); pic.visible = t > K - 0.35 && q < 1; pic.position.set(lerp(-3.8, 0.2, q), lerp(-1, -1.5, q) + Math.sin(Math.PI * q) * 1.6, 2); pic.rotation.set(0, wob(t, 0.3, 1.2), lerp(0.6, 0, q)); pic.scale.setScalar(lerp(1.9, 0.55, q)); }
    look(s, t, { hits: [[T0 + 0.18, 0.2], [K + 0.85, 0.12]] }); st.draw3d(s); M.numberPill(st, t, N, 1470); };
}
