// Emtiaz Lab — customer reviews video (3D). Deterministic: window.renderAt(t) draws film second t.
// Timing comes from timeline.json (VO word cues); copy and reviews from script.json.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

window.READY = false;
window.ERR = null;
addEventListener('error', e => { window.ERR = String(e.message || e); });
addEventListener('unhandledrejection', e => { window.ERR = String((e.reason && e.reason.stack) || e.reason); });

const W = 1080, H = 1920, FOV = 35, TANH = Math.tan(FOV / 2 * Math.PI / 180);
const TL = await (await fetch('timeline.json')).json();
const SC = await (await fetch('script.json')).json();
const LINES = SC.lines, NL = LINES.length, RV = Object.fromEntries(SC.reviews.map(r => [r.id, r]));
const LS = i => TL.lines[i].s, LE = i => TL.lines[i].e, WS = (i, j) => TL.lines[i].w[j][0], WE = (i, j) => TL.lines[i].w[j][1];

/* ---------------- helpers ---------------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const E = {
  inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  inBack: x => { const c1 = 1.70158, c3 = c1 + 1; return c3 * x * x * x - c1 * x * x; },
};
function spring(t, f = 2, z = 0.5) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ppu = D => H / (2 * D * TANH);
function rrect(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src.slice(0, 80))); i.src = src; });
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Qe = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const isLatin = s => /^[\x00-\x7F]/.test(s);

/* ---------------- fonts, images, icons ---------------- */
await Promise.all(['900 80px Cairo', '800 80px Cairo', '700 80px Cairo', '600 80px Cairo', '800 60px Tajawal', '700 60px Tajawal']
  .map(f => document.fonts.load(f, 'امتياز عملائنا Amr ❤️ 0123+”')));
await document.fonts.ready;
const LOGO = await loadImg('ui/site-logo.png');
const ICONS = {};
async function icon(name, color, sw = 2) {
  const key = `${name}|${color}|${sw}`; if (ICONS[key]) return ICONS[key];
  let s = await (await fetch(`node_modules/lucide-static/icons/${name}.svg`)).text();
  s = s.replace(/currentColor/g, color).replace(/stroke-width="[\d.]+"/, `stroke-width="${sw}"`).replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"');
  return (ICONS[key] = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)));
}
const IC_CHECK = await icon('badge-check', '#e03a44', 2.2), IC_PIN = await icon('map-pin', '#ffffff', 2.4), IC_PHONE = await icon('phone', '#e03a44', 2.4), IC_GLOBE = await icon('globe', '#ffffff', 2.4);
const ONE_FONT = await new Promise((res, rej) => new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json', res, undefined, rej));

/* ---------------- renderer / scene ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.setClearColor(0x05091a, 1);
const MAXANI = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.5, 300);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const keyL = new THREE.DirectionalLight(0xffffff, 2.4); keyL.position.set(5, 8, 10); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0x7f9dff, 1.8); rimL.position.set(-7, 2, -6); scene.add(rimL);
const fillL = new THREE.DirectionalLight(0xffd9dc, 0.6); fillL.position.set(-4, -3, 8); scene.add(fillL);
scene.add(new THREE.AmbientLight(0x8fa0d0, 0.35));
function camRel(c, px, py, D, out = V3()) { return out.set((px - W / 2) / ppu(D), (H / 2 - py) / ppu(D), -D).applyMatrix4(c.matrixWorld); }
camera.position.set(0, 0, 13); camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld();

/* ---------------- background ---------------- */
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uFlash: { value: 0 }, uRed: { value: 0 }, uDark: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `uniform float uT,uFlash,uRed,uDark; uniform vec2 uRes; varying vec2 vUv;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2((uv.x-0.5)*asp, uv.y-0.5);
    vec3 col=mix(vec3(0.075,0.145,0.30), vec3(0.043,0.078,0.196), smoothstep(0.0,1.0,uv.y));
    vec2 g1=vec2(0.10*sin(uT*0.23), 0.08+0.05*cos(uT*0.17)); col+=vec3(0.16,0.25,0.46)*0.50*exp(-dot(p-g1,p-g1)*4.5);
    vec2 g2=vec2(-0.22+0.04*sin(uT*0.13), -0.30+0.03*cos(uT*0.11)); col+=vec3(0.60,0.10,0.14)*0.18*exp(-dot(p-g2,p-g2)*7.0);
    vec2 g3=vec2(0.25, 0.34+0.03*sin(uT*0.19)); col+=vec3(0.22,0.32,0.70)*0.16*exp(-dot(p-g3,p-g3)*9.0);
    vec2 gp=uv*uRes/42.0+vec2(0.0,uT*0.12); vec2 f=fract(gp)-0.5;
    col+=vec3(0.55,0.70,1.0)*0.045*smoothstep(0.10,0.04,length(f))*(0.35+0.65*uv.y);
    col=mix(col,col*0.16,uDark);
    col+=vec3(0.55,0.04,0.07)*uRed*exp(-length(p-vec2(0.0,-0.05))*2.4);
    col=mix(col,vec3(1.0,0.95,0.95),uFlash);
    float v=smoothstep(1.05,0.25,length(p*vec2(1.0,0.82))); col*=mix(0.5,1.0,v);
    col+=(hash(uv*uRes+fract(uT*13.0)*97.0)-0.5)*0.022;
    gl_FragColor=vec4(col,1.0);
  }`,
  depthTest: false, depthWrite: false,
});
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat); bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);

/* ---------------- particles: dust + bursts ---------------- */
const PVS = `attribute float aSize; attribute vec3 aColor; attribute float aAlpha; varying vec3 vC; varying float vA;
void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=aSize*(1000.0/-mv.z); gl_Position=projectionMatrix*mv; }`;
const PFS = `varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0; float a=clamp(1.0-r,0.0,1.0); a=a*a*(0.6+0.4*a); gl_FragColor=vec4(vC, a*vA); }`;
function points(n, depthTest = true) {
  const geo = new THREE.BufferGeometry(), A = { pos: new Float32Array(n * 3), col: new Float32Array(n * 3), sz: new Float32Array(n), al: new Float32Array(n) };
  geo.setAttribute('position', new THREE.BufferAttribute(A.pos, 3)); geo.setAttribute('aColor', new THREE.BufferAttribute(A.col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(A.sz, 1)); geo.setAttribute('aAlpha', new THREE.BufferAttribute(A.al, 1));
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, depthTest, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; scene.add(m); return { m, geo, A };
}
const ND = 240, dust = points(ND), DB = [];
{ const r = rng(5); for (let i = 0; i < ND; i++) { DB.push([(r() - 0.5) * 14, (r() - 0.5) * 16, -12 + r() * 15, r() * 6.28, 0.05 + r() * 0.12]); dust.A.col.set(r() < 0.25 ? [1, 0.45, 0.5] : [0.75, 0.85, 1], i * 3); dust.A.sz[i] = 0.03 + r() * 0.05; } }
dust.m.renderOrder = 45;
const NB = 420, burst = points(NB, false), BP = [];
{ const r = rng(91); for (let i = 0; i < NB; i++) { BP.push({ a: r() * 6.28, sp: 180 + r() * 620, life: 0.45 + r() * 0.7, z: (r() - 0.5) * 1.2 }); burst.A.col.set(r() < 0.5 ? [1, 0.92, 0.92] : [1, 0.22, 0.28], i * 3); burst.A.sz[i] = 0.05 + r() * 0.08; } }
burst.m.renderOrder = 95;
const BURSTS = [];          // {t, x, y, D, n0, n1}
function addBurst(t, x, y, n0, n1, D = 7.5) { BURSTS.push({ t, x, y, n0, n1, D }); }

/* ---------------- brand: the logo's open red ring + dots, the drop ---------------- */
class Arc extends THREE.Curve { constructor(a0, span) { super(); this.a0 = a0; this.span = span; } getPoint(u, o = new THREE.Vector3()) { const a = this.a0 + this.span * u; return o.set(Math.cos(a), Math.sin(a), 0); } }
const RSEG = 240, RRAD = 12, DOT_A = [17, 36, 54, 72];
const redMat = new THREE.MeshPhysicalMaterial({ color: 0xe03a44, emissive: 0x5a0610, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
function makeRing(tube) {               // unit radius; arc from the top, counter-clockwise, 270 deg; dots close the top-right quadrant
  const g = new THREE.Group(), geo = new THREE.TubeGeometry(new Arc(Math.PI / 2, Math.PI * 1.5), RSEG, tube, RRAD, false);
  const arc = new THREE.Mesh(geo, redMat); g.add(arc);
  const cap0 = new THREE.Mesh(new THREE.SphereGeometry(tube, 16, 12), redMat); cap0.position.set(0, 1, 0); g.add(cap0);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(tube, 16, 12), redMat); g.add(tip);
  const dots = DOT_A.map((a, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(tube * (2.5 - i * 0.12), 24, 16), redMat); m.position.set(Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), 0); g.add(m); return m; });
  const grow = u => { u = clamp(u); geo.setDrawRange(0, Math.round(u * RSEG) * RRAD * 6); const a = Math.PI / 2 + Math.PI * 1.5 * u; tip.position.set(Math.cos(a), Math.sin(a), 0); tip.visible = cap0.visible = u > 0.002; };
  g.visible = false; scene.add(g);
  return { g, grow, dots };
}
const hookRing = makeRing(0.03), endRing = makeRing(0.03);
const dropGeo = (() => { const pts = []; for (let i = 0; i <= 64; i++) { const a = Math.PI * (1 - i / 64); pts.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * Math.pow(Math.sin(a / 2), 1.15)) * 0.26, Math.cos(a) * 0.31)); } return new THREE.LatheGeometry(pts, 64); })();
const drop = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color: 0xb3101e, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x3a0006, envMapIntensity: 1.8 }));
drop.visible = false; scene.add(drop);
const heartGeo = (() => {
  const s = new THREE.Shape().moveTo(25, 25).bezierCurveTo(25, 25, 20, 0, 0, 0).bezierCurveTo(-30, 0, -30, 35, -30, 35).bezierCurveTo(-30, 55, -10, 77, 25, 95)
    .bezierCurveTo(60, 77, 80, 55, 80, 35).bezierCurveTo(80, 35, 80, 0, 50, 0).bezierCurveTo(35, 0, 25, 25, 25, 25);
  const g = new THREE.ExtrudeGeometry(s, { depth: 16, bevelEnabled: true, bevelThickness: 9, bevelSize: 7, bevelSegments: 6, curveSegments: 24 });
  g.center(); g.rotateZ(Math.PI); g.scale(1 / 110, 1 / 110, 1 / 110); return g;
})();
const heartMat = new THREE.MeshPhysicalMaterial({ color: 0xd4202e, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3, emissive: 0x2a0005 });
const oneGeo = (() => { const g = new TextGeometry('1', { font: ONE_FONT, size: 1, depth: 0.34, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4 }); g.center(); return g; })();
const one = new THREE.Mesh(oneGeo, redMat); one.visible = false; scene.add(one);

/* ---------------- card faces (canvas) ---------------- */
const NAVY = '#152954', INK = '#2a3656', RED = '#e03a44';
const AV_COL = [['#22386a', '#101f44'], ['#ff4a56', '#c4202c'], ['#2d4c8a', '#152954'], ['#e03a44', '#8f1420']];
function avatar(g, cx, cy, r, rv) {
  const [c0, c1] = AV_COL[rv.id % 4], gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  g.lineWidth = r * 0.06; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
  g.font = `800 ${Math.round(r * 1.0)}px Cairo`; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = isLatin(rv.initial) ? 'ltr' : 'rtl';
  g.fillText(rv.initial, cx, cy + r * 0.06); g.textBaseline = 'alphabetic';
}
function fitFont(g, txt, weight, px, family, maxW) { let s = px; g.font = `${weight} ${s}px ${family}`; while (g.measureText(txt).width > maxW && s > 12) { s -= 2; g.font = `${weight} ${s}px ${family}`; } return s; }
function logoRing(g, cx, cy, R, lw) {     // the logo's open ring drawn in 2D (canvas y is down)
  g.lineWidth = lw; g.lineCap = 'round'; g.strokeStyle = RED; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -2 * Math.PI, true); g.stroke();
  DOT_A.forEach((a, i) => { const t = a * Math.PI / 180; g.beginPath(); g.arc(cx + R * Math.cos(t), cy - R * Math.sin(t), lw * (1.25 - i * 0.06), 0, Math.PI * 2); g.fillStyle = RED; g.fill(); });
}
function backCanvas(cw, ch) {
  const c = mkCanvas(cw, ch), g = c.getContext('2d'), r = Math.round(cw * 0.06);
  const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, '#22386a'); gr.addColorStop(1, '#0f1d40');
  rrect(g, 0, 0, cw, ch, r); g.fillStyle = gr; g.fill();
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.09)'; rrect(g, 10, 10, cw - 20, ch - 20, r - 8); g.stroke();
  logoRing(g, cw / 2, ch / 2, Math.min(cw, ch) * 0.27, Math.min(cw, ch) * 0.022);
  return c;
}
const MC = { w: 800, h: 640 };
function miniCanvas(rv) {
  const c = mkCanvas(MC.w, MC.h), g = c.getContext('2d');
  rrect(g, 0, 0, MC.w, MC.h, 48); g.fillStyle = '#ffffff'; g.fill();
  avatar(g, MC.w / 2, 210, 120, rv);
  g.direction = isLatin(rv.name) ? 'ltr' : 'rtl'; g.textAlign = 'center';
  fitFont(g, rv.name, 800, 88, 'Cairo', 720); g.fillStyle = NAVY; g.fillText(rv.name, MC.w / 2, 452);
  DOT_A.forEach((a, i) => { g.beginPath(); g.arc(MC.w / 2 + (i - 1.5) * 46, 548, 13 - i, 0, Math.PI * 2); g.fillStyle = RED; g.fill(); });
  return c;
}
const FC = { w: 1400, pad: 84, av: 150, font: '600 60px Cairo', lh: 100 };
const normW = w => w.replace(/[.،,!؟?]+$/g, '');
function layoutReview(rv, hl) {
  const g = mkCanvas(8, 8).getContext('2d'); g.font = FC.font; g.direction = 'rtl';
  const words = rv.text.split(/\s+/), sp = g.measureText(' ').width, maxW = FC.w - 2 * FC.pad, rows = [[]];
  let lw = 0;
  for (const w of words) {
    const ww = g.measureText(w).width, row = rows[rows.length - 1];
    if (row.length && lw + sp + ww > maxW) { rows.push([]); lw = 0; }
    const R = rows[rows.length - 1]; R.push({ w, ww }); lw += (R.length > 1 ? sp : 0) + ww;
  }
  const hw = hl.split(/\s+/), flat = rows.flat(), norm = flat.map(o => normW(o.w));
  let at = -1; for (let i = 0; i + hw.length <= norm.length && at < 0; i++) if (hw.every((x, k) => k === 0 ? norm[i].endsWith(x) : k === hw.length - 1 ? norm[i + k].startsWith(x) : norm[i + k] === x)) at = i;
  if (at < 0) throw new Error(`highlight not found in review ${rv.id}: ${hl}`);
  flat.forEach((o, i) => { o.hk = i >= at && i < at + hw.length ? i - at : -1; });
  const y0 = FC.pad + FC.av + 50;
  rows.forEach((R, li) => { let x = FC.w - FC.pad; R.forEach((o, k) => { o.x1 = x; o.x0 = x - o.ww; o.base = y0 + li * FC.lh + 66; o.nextHl = k + 1 < R.length && R[k + 1].hk >= 0 && o.hk >= 0; x -= o.ww + sp; }); });
  return { rows, flat, sp, nHl: hw.length, h: y0 + rows.length * FC.lh + FC.pad - 18 };
}
function drawFull(c, rv, L, fills) {
  const g = c.getContext('2d'), Wc = FC.w, Hc = c.height;
  g.clearRect(0, 0, Wc, Hc); rrect(g, 0, 0, Wc, Hc, 64); g.fillStyle = '#ffffff'; g.fill();
  g.font = '900 230px Cairo'; g.fillStyle = 'rgba(224,58,68,0.14)'; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('”', 40, 230);
  avatar(g, Wc - FC.pad - FC.av / 2, FC.pad + FC.av / 2, FC.av / 2, rv);
  const nx = Wc - FC.pad - FC.av - 34; g.direction = isLatin(rv.name) ? 'ltr' : 'rtl'; g.textAlign = 'right';
  fitFont(g, rv.name, 800, 66, 'Cairo', nx - 260); g.fillStyle = NAVY;
  if (rv.rec) {
    g.fillText(rv.name, nx, FC.pad + 64);
    g.direction = 'rtl'; g.font = '700 42px Tajawal'; g.fillStyle = RED; g.fillText(rv.rec, nx - 52, FC.pad + 128); g.drawImage(IC_CHECK, nx - 44, FC.pad + 92, 44, 44);
  } else g.fillText(rv.name, nx, FC.pad + FC.av / 2 + 24);
  g.font = FC.font; g.direction = 'rtl'; g.textAlign = 'right';
  for (const o of L.flat) {
    const f = o.hk >= 0 ? fills[o.hk] : 0;
    if (f > 0) {
      const ext = f >= 1 && o.nextHl ? L.sp : 0, xr = o.x1 + 10, xl = o.x1 - f * o.ww - ext - (f >= 1 ? 10 : 0);
      rrect(g, xl, o.base - 64, xr - xl, 86, 14); g.fillStyle = 'rgba(255,59,72,0.15)'; g.fill();
      g.fillStyle = '#ff3b48'; g.fillRect(xl, o.base + 14, xr - xl, 7);
    }
    g.fillStyle = f > 0.5 ? '#b3142a' : INK; g.fillText(o.w, o.x1, o.base);
  }
}

/* ---------------- 3D cards ---------------- */
const CARD_D = 0.07, MW = 2.0, MH = MW * MC.h / MC.w, FW = 3.6;
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; return t; };
function makeCard(face, wU, hU) {
  const g = new THREE.Group(), r = wU * 0.045;
  const slabMat = new THREE.MeshPhysicalMaterial({ color: 0xeef2f9, roughness: 0.35, clearcoat: 0.6, envMapIntensity: 0.9 });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(wU, hU, CARD_D, 4, Math.min(r, CARD_D / 2)), slabMat));
  const ft = tex(face), frontMat = new THREE.MeshBasicMaterial({ map: ft, transparent: true, alphaTest: 0.5, toneMapped: false });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), frontMat); front.position.z = CARD_D / 2 + 0.002; g.add(front);
  const backMat = new THREE.MeshBasicMaterial({ map: tex(backCanvas(Math.round(600 * wU / hU), 600)), transparent: true, alphaTest: 0.5, toneMapped: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), backMat); back.rotation.y = Math.PI; back.position.z = -CARD_D / 2 - 0.002; g.add(back);
  g.visible = false; scene.add(g);
  return { g, slabMat, frontMat, backMat, ft, wU, hU, setB(b) { frontMat.color.setScalar(b); backMat.color.setScalar(b); slabMat.color.setRGB(0.93 * b, 0.95 * b, 0.98 * b); } };
}
const MINIS = SC.reviews.map(rv => Object.assign(makeCard(miniCanvas(rv), MW, MH), { rv }));

// hero appearances: one full card per (line, review); timing from the voice
const HEROES = [];
for (const ln of LINES) ln.heroes.forEach((h, slot) => {
  const rv = RV[h.id], L = layoutReview(rv, h.hl), c = mkCanvas(FC.w, Math.round(L.h));
  const card = makeCard(c, FW, FW * c.height / FC.w);
  HEROES.push({ i: ln.i, rv, L, c, card, slot, n: ln.heroes.length, key: '' });
});

/* ---------------- kinetic type (DOM flows) ---------------- */
const ov = document.getElementById('ov');
const ITEMS = [];
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function reg(el, o) { const it = Object.assign({ el, in: 0, out: 1e9, a: 'pop', xd: 0.32, settle: 0.55 }, o); ITEMS.push(it); return it; }
const DIM_ROWS = new Set(['1:0', '6:0']), XL_ROWS = new Set(['7:1']), ONE_TOKEN = { line: 11, tok: 3 };
const FLOWS = [];
function lineFlow(i) {
  const ln = LINES[i], f = mk('div', 'flow'); ov.appendChild(f);
  const words = [];
  ln.rows.forEach((row, ri) => {
    const r = mk('div', 'krow'); r.style.gap = '24px';
    for (const k of row) {
      if (k === '•') { const d = mk('div', 't kdot'); r.appendChild(d); words.push({ el: d, k: -1, dot: true }); continue; }
      if (i === ONE_TOKEN.line && k === ONE_TOKEN.tok) { const s = mk('div', 't slot'); s.style.width = '92px'; s.style.height = '124px'; r.appendChild(s); words.push({ el: s, k, slot: true }); continue; }
      const cls = 'kw' + (ln.em.includes(k) ? ' em' : '') + (DIM_ROWS.has(`${i}:${ri}`) ? ' dim' : '') + (XL_ROWS.has(`${i}:${ri}`) ? ' xl' : '');
      const s = mk('span', 't ' + cls, ln.words[k]); r.appendChild(s); words.push({ el: s, k, em: ln.em.includes(k) });
    }
    f.appendChild(r);
    const w = r.getBoundingClientRect().width;
    if (w > 980) for (const s of r.querySelectorAll('.kw')) s.style.fontSize = (parseFloat(getComputedStyle(s).fontSize) * 980 / w).toFixed(1) + 'px';
  });
  return { el: f, words, h: f.getBoundingClientRect().height };
}
for (let i = 0; i < NL; i++) if (i < 14) FLOWS[i] = lineFlow(i);

// composition per line: kinetic block + gap + card(s), centred in the safe area (y 280..1620)
const ZONE0 = 280, ZONE1 = 1620, GAP = 70, STACK = 36;
const WALL = { x0: 70, y0: 700, w: 214, h: 171, gx: 28, gy: 22, D: 8 };
for (let i = 0; i < 14; i++) {
  const fl = FLOWS[i], hs = HEROES.filter(h => h.i === i);
  if (hs.length) {
    const wpx = hs.length > 1 ? 900 : 940, ch = hs.map(h => wpx * h.c.height / FC.w), cardsH = ch.reduce((a, b) => a + b, 0) + STACK * (hs.length - 1);
    const top = ZONE0 + Math.max(0, (ZONE1 - ZONE0) - (fl.h + GAP + cardsH)) / 2;
    fl.el.style.top = top + 'px'; let y = top + fl.h + GAP;
    hs.forEach((h, k) => { h.wpx = wpx; h.cy = y + ch[k] / 2; y += ch[k] + STACK; });
  } else {                       // wall lines: kinetic block centred above the wall
    fl.el.style.top = (ZONE0 + (WALL.y0 - 44 - ZONE0 - fl.h) / 2) + 'px';
  }
}

// end card flow (lines 14-15 + contacts)
const END = { el: mk('div', 'flow'), rows: [] };
ov.appendChild(END.el); END.el.style.top = '300px'; END.el.style.height = '1320px'; END.el.style.justifyContent = 'center'; END.el.style.gap = '22px';
const logoSlot = mk('div', 'slot'); logoSlot.style.width = logoSlot.style.height = '430px'; END.el.appendChild(logoSlot);
const L14 = LINES[14], L15 = LINES[15];
const eTitle = mk('div', 't e-title', `${L14.words[0]} ${L14.words[1]}`), eSub = mk('div', 't e-sub', `${L14.words[2]} ${L14.words[3]}`);
const ePin = mk('div', 't pill red'); { const im = mk('img'); im.src = IC_PIN.src; ePin.append(im, document.createTextNode(`${L14.words[4]} ${L14.words[5]}`)); }
const sl1 = mk('div', 'krow'); sl1.style.gap = '18px';
const sl1a = mk('span', 't slogan', L15.words[0]), sl1b = mk('span', 't slogan em', L15.words[1] + '...'); sl1.append(sl1a, sl1b);
const sl2 = mk('span', 't slogan', L15.words.slice(2).join(' '));
const pills = mk('div', 'krow'); pills.style.gap = '20px';
const phonePill = num => { const p = mk('div', 't pill ltr'); const im = mk('img'); im.src = IC_PHONE.src; p.append(im, document.createTextNode(num)); return p; };
const p1 = phonePill('01141130500'), p2 = phonePill('0404739123'); pills.append(p1, p2);
const web = mk('div', 't pill red ltr'); { const im = mk('img'); im.src = IC_GLOBE.src; web.append(im, document.createTextNode('emtiazlab.com')); }
END.el.append(eTitle, eSub, ePin, sl1, sl2, pills, web);

/* ---------------- timing table ---------------- */
const T = { DRAW0: 0.08, DRAW1: 0.62, DOTS: 0.58, DROP0: LS(0) - 0.55, IMPACT: LS(0), END0: LS(14) - 0.62, LOGO: LS(14) + 0.05, CONTACT: LE(15) + 0.15, DUR: TL.dur };
HEROES.forEach(h => {
  h.tIn = h.slot === 0 ? (h.i === 0 ? T.IMPACT : LS(h.i) - 0.32) : WS(h.i, 1) - 0.34;
  const nx = HEROES.find(o => o.i > h.i);
  h.tOut = (nx ? LS(nx.i) : LS(13)) - 0.38; h.tGone = h.tOut + 0.45;
});
const WALLS = [{ in: LS(1) + 0.08, st: 0.055, out: LS(2) - 0.5, xd: 0.5 }, { in: LS(13) + 0.02, st: 0.05, out: T.END0, xd: 0.55, end: true }];
const HEART0 = LS(13) + 0.75, HEART_DT = Math.max(0.06, (LE(13) - HEART0) / 20);
const HEARTS = MINIS.map(() => { const m = new THREE.Mesh(heartGeo, heartMat); m.visible = false; scene.add(m); return m; });

// kinetic items
FLOWS.forEach((fl, i) => {
  if (!fl) return;
  const out = i + 1 < 14 ? LS(i + 1) - 0.22 : T.END0 - 0.05;
  fl.words.forEach((w, n) => {
    const tIn = w.dot ? (WS(i, 0) + WE(i, 0)) / 2 : WS(i, w.k) - 0.04;
    w.it = w.slot ? null : reg(w.el, { in: tIn, out, a: w.em ? 'slam' : 'pop' });
    if (w.slot) w.tIn = tIn;
  });
});
reg(eTitle, { in: WS(14, 0) - 0.04, a: 'pop' }); reg(eSub, { in: WS(14, 2) - 0.04 }); reg(ePin, { in: WS(14, 4) - 0.04, a: 'slam' });
reg(sl1a, { in: WS(15, 0) - 0.04 }); reg(sl1b, { in: WS(15, 1) - 0.04, a: 'slam' }); reg(sl2, { in: WS(15, 2) - 0.04 });
reg(p1, { in: T.CONTACT }); reg(p2, { in: T.CONTACT + 0.12 }); reg(web, { in: T.CONTACT + 0.24, a: 'slam' });

function animItem(it, t) {
  const u = t - it.in;
  if (u < 0 || t > it.out + it.xd) { if (it.vis !== false) it.el.style.visibility = 'hidden'; it.vis = false; it.o = 0; it.settled = false; return; }
  let o = 1, s = 1, y = 0;
  if (it.a === 'pop') { const sp = spring(u, 2.2, 0.52); s = 0.6 + 0.4 * sp; o = clamp(u / 0.12); y = (1 - clamp(sp)) * 30; }
  else if (it.a === 'slam') { const sp = spring(u, 2.6, 0.42); s = 1.55 - 0.55 * sp; o = clamp(u / 0.08); }
  if (t > it.out) { const v = E.in(inv(it.out, it.out + it.xd, t)); o *= 1 - v; y -= v * 46; }
  it.vis = true; it.o = o; it.settled = u > it.settle && t < it.out;
  it.el.style.visibility = 'visible'; it.el.style.opacity = o.toFixed(3); it.el.style.transform = `translateY(${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
}

/* ---------------- poses ---------------- */
const _f = V3();
function camPose(px, py, D, wpx, wU, rx = 0, ry = 0, rz = 0) { return { p: camRel(camera, px, py, D), q: camera.quaternion.clone().multiply(Qe(rx, ry, rz)), s: wpx / ppu(D) / wU }; }
function mixPose(a, b, u, arc = 0) {
  const p = a.p.clone().lerp(b.p, u);
  if (arc) p.add(_f.set(0, 0, 1).applyQuaternion(camera.quaternion).multiplyScalar(arc * Math.sin(Math.PI * clamp(u))));
  return { p, q: a.q.clone().slerp(b.q, clamp(u)), s: lerp(a.s, b.s, u) };
}
const CLOUD = SC.reviews.map((r, k) => { const R = rng(100 + k * 7); return { x: (R() - 0.5) * 14, y: -8 + R() * 16.5, z: -17 + R() * 10, rx: (R() - 0.5) * 0.6, ry: (R() - 0.5) * 1.1, rz: (R() - 0.5) * 0.7, ph: R() * 6.28 }; });
function cloudPose(k, t) {
  const c = CLOUD[k];
  return { p: V3(c.x + 0.3 * Math.sin(0.31 * t + c.ph), c.y + 0.4 * Math.sin(0.23 * t + 2 * c.ph), c.z), q: Qe(c.rx + 0.12 * Math.sin(0.4 * t + c.ph), Math.PI + c.ry + 0.2 * Math.sin(0.27 * t + c.ph), c.rz), s: 1 };
}
function wallXY(k) { const c = k % 4, r = Math.floor(k / 4); return [WALL.x0 + (3 - c) * (WALL.w + WALL.gx) + WALL.w / 2, WALL.y0 + r * (WALL.h + WALL.gy) + WALL.h / 2]; }
function wallPose(k, t) { const [x, y] = wallXY(k); return camPose(x, y, WALL.D, WALL.w, MW, 0.03 * Math.sin(t * 0.8 + k), 0.05 * Math.sin(t * 0.6 + k * 1.7), 0); }
let LOGO_C = [540, 600];
function suckPose(t) { return { p: camRel(camera, LOGO_C[0], LOGO_C[1], 9), q: camera.quaternion.clone(), s: 0.02 }; }
function miniState(k, t) {
  const cl = cloudPose(k, t); let pose = cl, b = 0.42, gone = false;
  for (const w of WALLS) {
    const ti = w.in + k * w.st, to = w.out + k * 0.012;
    if (t < ti) continue;
    if (t > to + w.xd) { if (w.end) gone = true; continue; }
    const wp = wallPose(k, t);
    if (t < to) { const u = spring(t - ti, 1.25, 0.66); pose = mixPose(cl, wp, u, 1.2); b = lerp(0.42, 1, clamp(u)); }
    else { const v = E.inOut(inv(to, to + w.xd, t)); pose = mixPose(wp, w.end ? suckPose(t) : cl, w.end ? E.in(v) : v, w.end ? 0 : 0.8); b = w.end ? 1 : lerp(1, 0.42, v); }
  }
  return { pose, b, gone };
}
function heroSlot(h, t) { return camPose(540, h.cy, 7, h.wpx, FW, 0.02 * Math.sin(t * 0.7 + h.i), 0.045 * Math.sin(t * 0.5 + h.i * 1.3), 0); }
function heroFrom(h) {
  if (h.from) return h.from;
  if (h.i === 0) { const p = heroSlot(h, h.tIn); return (h.from = { p: p.p, q: p.q, s: 0.03 }); }
  const k = h.rv.id - 1, ms = miniState(k, h.tIn).pose;
  return (h.from = { p: ms.p, q: ms.q, s: ms.s * MW / FW });
}
function heroTo(h) { if (h.to) return h.to; const k = h.rv.id - 1, ms = miniState(k, h.tGone).pose; return (h.to = { p: ms.p, q: ms.q, s: ms.s * MW / FW }); }

/* ---------------- per-frame updates ---------------- */
function updCamera(t) {
  let z = 13;
  for (const w of WALLS) z += 1.8 * E.inOut(inv(w.in - 0.2, w.in + 1.4, t)) * (1 - E.inOut(inv(w.out - 0.1, w.out + 0.8, t)));
  camera.position.set(0.08 * Math.sin(t * 0.21), 0.05 * Math.sin(t * 0.17), z);
  const sh = t > T.IMPACT ? 0.12 * Math.exp(-6 * (t - T.IMPACT)) : 0;
  camera.position.x += sh * Math.sin(t * 91.7); camera.position.y += sh * Math.cos(t * 77.3);
  camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld();
}
function updBg(t) {
  const U = bgMat.uniforms; U.uT.value = t;
  U.uDark.value = 0.75 * (1 - E.inOut(inv(0, 0.7, t)));
  U.uRed.value = 0.5 * Math.exp(-3 * Math.max(0, t - T.IMPACT)) * (t >= T.IMPACT ? 1 : 0) + 0.25 * Math.exp(-3 * Math.max(0, t - T.LOGO)) * (t >= T.LOGO ? 1 : 0);
  U.uFlash.value = t >= T.IMPACT ? 0.22 * Math.exp(-14 * (t - T.IMPACT)) : 0;
}
function updHook(t) {
  const h0 = HEROES[0], cx = 540, cy = h0.cy, D = 9, R = 300;   // ring is born where the first card will land
  const vis = t < T.IMPACT + 0.6;
  hookRing.g.visible = vis;
  if (vis) {
    hookRing.grow(E.inOut(inv(T.DRAW0, T.DRAW1, t)));
    hookRing.dots.forEach((d, i) => { const s = spring(t - (T.DOTS + i * 0.08), 2.4, 0.45); d.scale.setScalar(Math.max(1e-3, s)); d.visible = s > 0.001; });
    const ex = t > T.IMPACT ? E.out(inv(T.IMPACT, T.IMPACT + 0.6, t)) : 0;
    camRel(camera, cx, cy, D, hookRing.g.position); hookRing.g.quaternion.copy(camera.quaternion).multiply(Qe(0, 0, 0.3 * ex));
    hookRing.g.scale.setScalar(R / ppu(D) * (1 + 1.6 * ex));
    redMat.opacity = 1; redMat.transparent = false;
    hookRing.g.traverse(o => { if (o.isMesh) o.visible = o.visible && ex < 0.98; });
  }
  drop.visible = t >= T.DROP0 && t < T.IMPACT;
  if (drop.visible) {
    const u = inv(T.DROP0, T.IMPACT, t), py = lerp(-140, cy, E.in(u));
    camRel(camera, cx, py, D, drop.position); drop.quaternion.copy(camera.quaternion);
    const s = 70 / ppu(D) / 0.62, st = 1 + 0.35 * E.in(u); drop.scale.set(s / Math.sqrt(st), s * st, s / Math.sqrt(st));
  }
}
function updMinis(t) {
  const heroBusy = new Set(); HEROES.forEach(h => { if (t >= h.tIn && t < h.tGone) heroBusy.add(h.rv.id); });
  MINIS.forEach((m, k) => {
    const st = miniState(k, t);
    m.g.visible = !st.gone && !heroBusy.has(m.rv.id);
    m.live = m.g.visible; m.wall = false;
    if (!m.g.visible) return;
    m.g.position.copy(st.pose.p); m.g.quaternion.copy(st.pose.q); m.g.scale.setScalar(Math.max(1e-4, st.pose.s)); m.setB(st.b);
    m.wall = st.b > 0.97;
  });
  HEARTS.forEach((hm, k) => {
    const m = MINIS[k], tk = HEART0 + k * HEART_DT, s = spring(t - tk, 2.6, 0.42);
    hm.visible = m.g.visible && t >= tk && t < T.END0 + 0.2;
    if (!hm.visible) return;
    m.g.updateMatrixWorld();
    hm.position.set(MW / 2 - 0.24, MH / 2 - 0.24, CARD_D / 2 + 0.08).applyMatrix4(m.g.matrixWorld);
    hm.quaternion.copy(m.g.quaternion).multiply(Qe(0.15, 0.3 * Math.sin(t * 2 + k), 0.2));
    hm.scale.setScalar(Math.max(1e-3, 0.32 * m.g.scale.x * s * (1 + 0.08 * Math.sin((t - tk) * 9) * Math.exp(-(t - tk) * 2))));
  });
}
function heroFills(h, t) {
  const n = h.L.nHl, ln = LINES[h.i], f = new Array(n).fill(0);
  if (n === ln.words.length) for (let k = 0; k < n; k++) f[k] = inv(WS(h.i, k) - 0.05, WE(h.i, k), t);
  else { const p = inv(LS(h.i), LE(h.i), t) * n; for (let k = 0; k < n; k++) f[k] = clamp(p - k); }
  return f;
}
function updHeroes(t) {
  for (const h of HEROES) {
    const c = h.card, on = t >= h.tIn && t < h.tGone;
    c.g.visible = on; h.live = on; if (!on) continue;
    const slot = heroSlot(h, t);
    let pose;
    if (t < h.tOut) { const u = spring(t - h.tIn, 1.3, h.i === 0 ? 0.5 : 0.62); pose = mixPose(heroFrom(h), slot, u, h.i === 0 ? 0 : 1.4); }
    else { const v = E.in(inv(h.tOut, h.tGone, t)); pose = mixPose(slot, heroTo(h), v, 0.6); }
    c.g.position.copy(pose.p); c.g.quaternion.copy(pose.q); c.g.scale.setScalar(Math.max(1e-4, pose.s)); c.setB(1);
    h.settled = t > h.tIn + 0.85 && t < h.tOut;
    const fills = heroFills(h, t), key = fills.map(x => x.toFixed(2)).join(',');
    if (key !== h.key) { drawFull(h.c, h.rv, h.L, fills); c.ft.needsUpdate = true; h.key = key; }
  }
}
function updOne(t) {
  const fl = FLOWS[ONE_TOKEN.line], w = fl && fl.words.find(x => x.slot);
  const out = LS(12) - 0.22, vis = w && t >= w.tIn && t < out + 0.3;
  one.visible = !!vis; if (!vis) return;
  const r = w.el.getBoundingClientRect(), D = 6.5, sp = spring(t - w.tIn, 1.8, 0.45), v = t > out ? E.in(inv(out, out + 0.3, t)) : 0;
  camRel(camera, (r.left + r.right) / 2, (r.top + r.bottom) / 2 - 4, D, one.position);
  one.quaternion.copy(camera.quaternion).multiply(Qe(0.12 * Math.sin(t * 1.3), -Math.PI * 2 * (1 - clamp(sp)) + 0.35 * Math.sin(t * 1.1), 0));
  one.scale.setScalar(Math.max(1e-3, 118 / ppu(D) * sp * (1 - v)));
  w.box = r;
}
const LOGO_CARD = makeCard((() => { const c = mkCanvas(760, 760), g = c.getContext('2d'); rrect(g, 0, 0, 760, 760, 120); g.fillStyle = '#fff'; g.fill(); g.save(); rrect(g, 0, 0, 760, 760, 120); g.clip(); g.drawImage(LOGO, 40, 40, 680, 680); g.restore(); return c; })(), 1.6, 1.6);
function updEnd(t) {
  const r = logoSlot.getBoundingClientRect(); LOGO_C = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
  const on = t >= T.END0 + 0.15;
  endRing.g.visible = on; LOGO_CARD.g.visible = t >= T.LOGO;
  if (on) {
    const D = 8.5; camRel(camera, LOGO_C[0], LOGO_C[1], D, endRing.g.position);
    endRing.g.quaternion.copy(camera.quaternion).multiply(Qe(0, 0.12 * Math.sin(t * 0.6), 0));
    endRing.g.scale.setScalar(205 / ppu(D));
    endRing.grow(E.inOut(inv(T.END0 + 0.15, T.END0 + 0.7, t)));
    endRing.dots.forEach((d, i) => { const s = spring(t - (T.END0 + 0.66 + i * 0.07), 2.4, 0.45); d.scale.setScalar(Math.max(1e-3, s)); d.visible = s > 0.001; });
  }
  if (LOGO_CARD.g.visible) {
    const D = 8.2, s = spring(t - T.LOGO, 1.6, 0.5); camRel(camera, LOGO_C[0], LOGO_C[1], D, LOGO_CARD.g.position);
    LOGO_CARD.g.quaternion.copy(camera.quaternion).multiply(Qe(0.05 * Math.sin(t * 0.8), -Math.PI * (1 - clamp(s)) + 0.18 * Math.sin(t * 0.6), 0));
    LOGO_CARD.g.scale.setScalar(Math.max(1e-3, 250 / ppu(D) / 1.6 * s)); LOGO_CARD.setB(1);
  }
}
function updParticles(t) {
  for (let i = 0; i < ND; i++) { const b = DB[i]; dust.A.pos.set([b[0] + 0.3 * Math.sin(t * 0.2 + b[3]), b[1] + ((t * b[4] + b[3]) % 16) - 8, b[2]], i * 3); dust.A.al[i] = 0.35 + 0.25 * Math.sin(t * 1.3 + b[3]); }
  dust.geo.attributes.position.needsUpdate = true; dust.geo.attributes.aAlpha.needsUpdate = true;
  burst.A.al.fill(0);
  for (const ev of BURSTS) {
    const u = t - ev.t; if (u < 0 || u > 1.3) continue;
    const c = camRel(camera, ev.x, ev.y, ev.D);
    for (let i = ev.n0; i < ev.n1; i++) {
      const p = BP[i], k = u / p.life; if (k > 1) continue;
      const d = p.sp * E.out(k) / ppu(ev.D), q = V3(Math.cos(p.a) * d, Math.sin(p.a) * d - 0.9 * u * u, p.z).applyQuaternion(camera.quaternion);
      burst.A.pos.set([c.x + q.x, c.y + q.y, c.z + q.z], i * 3); burst.A.al[i] = (1 - k) * (1 - k);
    }
  }
  burst.geo.attributes.position.needsUpdate = true; burst.geo.attributes.aAlpha.needsUpdate = true;
}
addBurst(T.IMPACT, 540, HEROES[0].cy, 0, 180, 9);
addBurst(WS(10, 3), 540, 700, 180, 300, 7.5);
addBurst(T.LOGO + 0.15, 540, 600, 300, 420, 8.5);

function renderAt(t) {
  window.__t = t;
  updCamera(t); updBg(t);
  for (const it of ITEMS) animItem(it, t);
  updEnd(t); updHook(t); updMinis(t); updHeroes(t); updOne(t); updParticles(t);
  renderer.render(scene, camera);
}

/* ---------------- QC: settled on-screen boxes ---------------- */
const _c = V3();
function projRect(obj, hw, hh) {
  obj.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [a, b] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) { const v = _c.set(a, b, 0).applyMatrix4(obj.matrixWorld).project(camera); const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  return { x0, y0, x1, y1 };
}
function layoutBoxes() {
  const out = [], t = window.__t;
  for (const [i, it] of ITEMS.entries()) {
    if (!it.vis || it.o < 0.05) continue;
    const r = it.el.getBoundingClientRect(); if (r.width < 2) continue;
    out.push({ id: 't' + i + ':' + it.el.textContent.slice(0, 18), kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: !!it.settled });
  }
  for (const h of HEROES) if (h.live) out.push(Object.assign({ id: `card:${h.i}:${h.rv.id}`, kind: 'card', settled: !!h.settled }, projRect(h.card.g, FW / 2, h.card.hU / 2)));
  MINIS.forEach((m, k) => { if (m.live && m.wall) out.push(Object.assign({ id: 'mini:' + m.rv.id, kind: 'card', settled: true }, projRect(m.g, MW / 2, MH / 2))); });
  if (one.visible && t > LS(11) + 0.6 && t < LS(12) - 0.25) out.push(Object.assign({ id: 'one', kind: 'decor', settled: true }, projRect(one, 0.36, 0.5)));
  if (LOGO_CARD.g.visible && t > T.LOGO + 0.8) out.push(Object.assign({ id: 'logo', kind: 'card', settled: true }, projRect(LOGO_CARD.g, 0.8, 0.8)));
  return out;
}

/* ---------------- SFX cue sheet (for tools/sfx.py) ---------------- */
const SFX = [];
const cue = (t, type, o = {}) => SFX.push(Object.assign({ t: +t.toFixed(3), type }, o));
cue(0, 'swell', { dur: T.DRAW1 }); cue(T.DRAW0, 'draw', { dur: T.DRAW1 - T.DRAW0 }); DOT_A.forEach((_, i) => cue(T.DOTS + i * 0.08, 'dot'));
cue(T.DROP0, 'drip'); cue(T.IMPACT, 'impact');
HEROES.forEach(h => { if (h.i) cue(h.tIn, 'whoosh', { dur: 0.45 }); cue(h.tIn + 0.32, 'pop'); cue(h.tOut, 'flip', { dur: 0.45 }); });
for (const it of ITEMS) cue(it.in, it.a === 'slam' ? 'hit' : 'tick', { g: it.a === 'slam' ? 0.7 : 0.35 });
WALLS.forEach(w => { for (let k = 0; k < 20; k += 2) cue(w.in + k * w.st + 0.25, 'card', { g: 0.4 }); cue(w.out, w.end ? 'suck' : 'whoosh', { dur: w.xd }); });
MINIS.forEach((_, k) => cue(HEART0 + k * HEART_DT, 'heart', { g: 0.45 }));
cue(WS(11, 3), 'medal'); cue(WS(10, 3), 'sparkle'); cue(T.END0 + 0.15, 'draw', { dur: 0.55 }); cue(T.LOGO, 'logo'); cue(T.CONTACT + 0.24, 'sting');
SFX.sort((a, b) => a.t - b.t);

window.T = T; window.SFX = SFX; window.layoutBoxes = layoutBoxes;
window.renderAt = renderAt;
renderAt(0);
window.READY = true;
