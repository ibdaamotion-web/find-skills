// Emtiaz Lab — customer reviews video (3D). Deterministic: window.renderAt(t) draws film second t.
// Timing: timeline.json (VO word cues). Copy: script.json. Cards: the customers' real comments cropped from the flyers.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.READY = false;
window.ERR = null;
addEventListener('error', e => { window.ERR = String(e.message || e); });
addEventListener('unhandledrejection', e => { window.ERR = String((e.reason && e.reason.stack) || e.reason); });

const W = 1080, H = 1920, FOV = 35, TANH = Math.tan(FOV / 2 * Math.PI / 180);
const TL = await (await fetch('timeline.json')).json();
const SC = await (await fetch('script.json')).json();
const CIDX = await (await fetch('comments/index.json')).json();
const LINES = SC.lines, NL = LINES.length;
const LS = i => TL.lines[i].s, LE = i => TL.lines[i].e, WS = (i, j) => TL.lines[i].w[j][0], WE = (i, j) => TL.lines[i].w[j][1];
const MODE = m => LINES.findIndex(l => l.mode === m);
const L_IMPACT = MODE('impact'), L_WHEEL = MODE('wheel'), L_WALL = MODE('wall'), L_NOTIF = MODE('notif'), L_ASK = MODE('ask'),
  L_STEPS = MODE('steps'), L_CTA = MODE('cta'), L_RING = MODE('ring'), L_END = MODE('end');

/* ---------------- helpers ---------------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const E = {
  inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  out: x => 1 - Math.pow(1 - x, 3),
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  in: x => x * x * x,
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

/* ---------------- fonts, images, icons ---------------- */
await Promise.all(['900 80px Cairo', '800 80px Cairo', '700 80px Cairo', '700 60px Tajawal']
  .map(f => document.fonts.load(f, 'امتياز عملائنا 0123')));
await document.fonts.ready;
const LOGO = await loadImg('ui/site-logo.png');
async function icon(name, color, sw = 2) {
  let s = await (await fetch(`node_modules/lucide-static/icons/${name}.svg`)).text();
  s = s.replace(/currentColor/g, color).replace(/stroke-width="[\d.]+"/, `stroke-width="${sw}"`).replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"');
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
}
const [IC_PIN, IC_PHONE, IC_GLOBE, IC_VIDEO, IC_MSG, IC_SEND] = await Promise.all([
  icon('map-pin', '#ffffff', 2.4), icon('phone', '#e03a44', 2.4), icon('globe', '#ffffff', 2.4),
  icon('video', '#e03a44', 2.2), icon('message-circle-heart', '#e03a44', 2.2), icon('send', '#e03a44', 2.2)]);
const CIMG = {}; await Promise.all(CIDX.map(async c => { CIMG[c.id] = await loadImg(c.file); }));
const PHOTO_NAMES = ['reception', 'lounge', 'labhall', 'tube', 'analyzer', 'tubes_tray', 'trolley', 'corridor', 'coat', 'microscope', 'analyzer2', 'building'];
const PIMG = {}; await Promise.all(PHOTO_NAMES.map(async n => { PIMG[n] = await loadImg(`photos/${n}.jpg`); }));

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

/* ---------------- background: navy shader + photo layer ---------------- */
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uFlash: { value: 0 }, uRed: { value: 0 }, uDark: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) }, tA: { value: null }, tB: { value: null }, uMix: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, zA: { value: 1 }, zB: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `uniform float uT,uFlash,uRed,uDark; uniform vec2 uRes; varying vec2 vUv;
  uniform sampler2D tA,tB; uniform float uMix,uA,uB,zA,zB;
  vec3 grade(vec3 c, vec2 uv){ c = c*0.42 + vec3(0.02,0.035,0.11); float v = smoothstep(1.0,0.2,length((uv-0.5)*vec2(1.0,1.2)));
    c *= mix(0.55,1.0,v); return mix(c, vec3(0.04,0.08,0.2), 0.18); }
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2((uv.x-0.5)*asp, uv.y-0.5);
    vec3 col=mix(vec3(0.075,0.145,0.30), vec3(0.043,0.078,0.196), smoothstep(0.0,1.0,uv.y));
    vec2 g1=vec2(0.10*sin(uT*0.23), 0.08+0.05*cos(uT*0.17)); col+=vec3(0.16,0.25,0.46)*0.50*exp(-dot(p-g1,p-g1)*4.5);
    vec2 g2=vec2(-0.22+0.04*sin(uT*0.13), -0.30+0.03*cos(uT*0.11)); col+=vec3(0.60,0.10,0.14)*0.18*exp(-dot(p-g2,p-g2)*7.0);
    vec2 g3=vec2(0.25, 0.34+0.03*sin(uT*0.19)); col+=vec3(0.22,0.32,0.70)*0.16*exp(-dot(p-g3,p-g3)*9.0);
    vec2 gp=uv*uRes/42.0+vec2(0.0,uT*0.12); vec2 f=fract(gp)-0.5;
    col+=vec3(0.55,0.70,1.0)*0.045*smoothstep(0.10,0.04,length(f))*(0.35+0.65*uv.y);
    float al = mix(uA, uB, uMix);
    if (al > 0.001) { vec3 pa = grade(texture2D(tA, (vUv-0.5)/zA+0.5).rgb, vUv), pb = grade(texture2D(tB, (vUv-0.5)/zB+0.5).rgb, vUv);
      col = mix(col, (uA*(1.0-uMix)*pa + uB*uMix*pb) / al, al); }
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

// photos: cover-cropped to 9:16, softly blurred (depth of field) — the sharp subject sits on top
function photoTex(img) {
  const c = mkCanvas(540, 960), g = c.getContext('2d'), s = Math.max(540 / img.width, 960 / img.height) * 1.12;
  g.filter = 'blur(8px) saturate(1.05)'; g.drawImage(img, (540 - img.width * s) / 2, (960 - img.height * s) / 2, img.width * s, img.height * s);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const PTEX = Object.fromEntries(PHOTO_NAMES.map(n => [n, photoTex(PIMG[n])]));
// photo cues: [time, name|null]
const PH = [];
const phAt = (t, n) => PH.push([t, n]);

/* ---------------- particles ---------------- */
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
const ND = 220, dust = points(ND), DB = [];
{ const r = rng(5); for (let i = 0; i < ND; i++) { DB.push([(r() - 0.5) * 14, (r() - 0.5) * 16, -12 + r() * 15, r() * 6.28, 0.05 + r() * 0.12]); dust.A.col.set(r() < 0.25 ? [1, 0.45, 0.5] : [0.75, 0.85, 1], i * 3); dust.A.sz[i] = 0.03 + r() * 0.05; } }
const NB = 480, burst = points(NB, false), BP = [];
{ const r = rng(91); for (let i = 0; i < NB; i++) { BP.push({ a: r() * 6.28, sp: 180 + r() * 620, life: 0.45 + r() * 0.7, z: (r() - 0.5) * 1.2 }); burst.A.col.set(r() < 0.5 ? [1, 0.92, 0.92] : [1, 0.22, 0.28], i * 3); burst.A.sz[i] = 0.05 + r() * 0.08; } }
burst.m.renderOrder = 95;
const BURSTS = [];
const addBurst = (t, x, y, n0, n1, D = 7.5) => BURSTS.push({ t, x, y, n0, n1, D });

/* ---------------- brand: open red ring + dots, drop, heart ---------------- */
class Arc extends THREE.Curve { constructor(a0, span) { super(); this.a0 = a0; this.span = span; } getPoint(u, o = new THREE.Vector3()) { const a = this.a0 + this.span * u; return o.set(Math.cos(a), Math.sin(a), 0); } }
const RSEG = 240, RRAD = 12, DOT_A = [17, 36, 54, 72];
const redMat = new THREE.MeshPhysicalMaterial({ color: 0xe03a44, emissive: 0x5a0610, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
function makeRing(tube) {
  const g = new THREE.Group(), geo = new THREE.TubeGeometry(new Arc(Math.PI / 2, Math.PI * 1.5), RSEG, tube, RRAD, false);
  g.add(new THREE.Mesh(geo, redMat));
  const cap0 = new THREE.Mesh(new THREE.SphereGeometry(tube, 16, 12), redMat); cap0.position.set(0, 1, 0); g.add(cap0);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(tube, 16, 12), redMat); g.add(tip);
  const dots = DOT_A.map((a, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(tube * (2.5 - i * 0.12), 24, 16), redMat); m.position.set(Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), 0); g.add(m); return m; });
  const grow = u => { u = clamp(u); geo.setDrawRange(0, Math.round(u * RSEG) * RRAD * 6); const a = Math.PI / 2 + Math.PI * 1.5 * u; tip.position.set(Math.cos(a), Math.sin(a), 0); tip.visible = cap0.visible = u > 0.002; };
  const pop = (t, t0, dt = 0.08) => dots.forEach((d, i) => { const s = spring(t - (t0 + i * dt), 2.4, 0.45); d.scale.setScalar(Math.max(1e-3, s)); d.visible = s > 0.001; });
  g.visible = false; scene.add(g);
  return { g, grow, dots, pop };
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
const bigHeart = new THREE.Mesh(heartGeo, new THREE.MeshPhysicalMaterial({ color: 0xe8202f, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6, emissive: 0x6a0010, side: THREE.DoubleSide })); bigHeart.visible = false; scene.add(bigHeart);

/* ---------------- comment cards ---------------- */
const RED = '#e03a44';
function logoRing(g, cx, cy, R, lw) {
  g.lineWidth = lw; g.lineCap = 'round'; g.strokeStyle = RED; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -2 * Math.PI, true); g.stroke();
  DOT_A.forEach((a, i) => { const t = a * Math.PI / 180; g.beginPath(); g.arc(cx + R * Math.cos(t), cy - R * Math.sin(t), lw * (1.25 - i * 0.06), 0, Math.PI * 2); g.fillStyle = RED; g.fill(); });
}
// card outline: a chat bubble (tail bottom-right). Used for the canvas face AND the extruded 3D slab.
const BB = 10, TAIL = 64;
function bubblePath(p, w, h, r, tail, tx) {
  const hb = h - tail;
  p.moveTo(r, 0); p.lineTo(w - r, 0); p.quadraticCurveTo(w, 0, w, r);
  p.lineTo(w, hb - r); p.quadraticCurveTo(w, hb, w - r, hb);
  p.lineTo(tx + 46, hb); p.quadraticCurveTo(tx + 40, hb + tail * 0.62, tx + 78, h);
  p.quadraticCurveTo(tx + 6, hb + tail * 0.72, tx - 48, hb);
  p.lineTo(r, hb); p.quadraticCurveTo(0, hb, 0, hb - r);
  p.lineTo(0, r); p.quadraticCurveTo(0, 0, r, 0);
}
function rrPath(p, w, h, r) { p.moveTo(r, 0); p.lineTo(w - r, 0); p.quadraticCurveTo(w, 0, w, r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(r, h); p.quadraticCurveTo(0, h, 0, h - r); p.lineTo(0, r); p.quadraticCurveTo(0, 0, r, 0); }
function shapeFrom(pathFn, w, h, wU) {
  const k = wU / w, hU = h * k, s = new THREE.Shape(), X = x => x * k - wU / 2, Y = y => hU / 2 - y * k;
  pathFn({ moveTo: (x, y) => s.moveTo(X(x), Y(y)), lineTo: (x, y) => s.lineTo(X(x), Y(y)), quadraticCurveTo: (a, b, x, y) => s.quadraticCurveTo(X(a), Y(b), X(x), Y(y)) });
  return s;
}
function faceCanvas(c, img) {
  const w = c.w + 2 * BB, h = c.h + 2 * BB + TAIL, tx = w - 210, cv = mkCanvas(w, h), g = cv.getContext('2d');
  const path = p => bubblePath(p, w, h, 58, TAIL, tx);
  g.save(); g.beginPath(); path(g); g.closePath(); g.clip();
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, BB, BB);
  const gr = g.createLinearGradient(0, 0, w, h * 1.6); gr.addColorStop(0, '#ff3b48'); gr.addColorStop(0.45, '#b52450'); gr.addColorStop(1, '#22386a');
  g.lineWidth = 2 * BB; g.strokeStyle = gr; g.beginPath(); path(g); g.closePath(); g.stroke();
  g.restore();
  return { cv, w, h, path, body: h - TAIL };
}
function backCanvas(f, sc = 0.45) {
  const c = mkCanvas(Math.round(f.w * sc), Math.round(f.h * sc)), g = c.getContext('2d');
  g.scale(sc, sc); g.beginPath(); f.path(g); g.closePath(); g.clip();
  const gr = g.createLinearGradient(0, 0, f.w, f.h); gr.addColorStop(0, '#22386a'); gr.addColorStop(1, '#0f1d40'); g.fillStyle = gr; g.fillRect(0, 0, f.w, f.h);
  g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); f.path(g); g.closePath(); g.stroke();
  logoRing(g, f.w / 2, f.body / 2, f.body * 0.27, f.body * 0.03);
  return c;
}
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; return t; };
const CW = 3.6, CARD_D = 0.07;
const sheenFS = `uniform sampler2D map; uniform float uP, uA; varying vec2 vUv;
  void main(){ float a = texture2D(map, vUv).a; float d = vUv.x * 0.75 + (1.0 - vUv.y) * 0.45 - uP; float band = exp(-d * d * 90.0) * 0.8 + exp(-d * d * 900.0) * 0.6;
    gl_FragColor = vec4(vec3(1.0), a * band * uA); }`;
function makeCard(face, back, wU) {
  const hU = wU * face.h / face.w, g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(shapeFrom(face.path, face.w, face.h, wU), { depth: CARD_D, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 12 });
  geo.translate(0, 0, -CARD_D / 2);
  const slabMat = new THREE.MeshPhysicalMaterial({ color: 0x23396b, roughness: 0.25, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  g.add(new THREE.Mesh(geo, slabMat));
  const ft = tex(face.cv), frontMat = new THREE.MeshBasicMaterial({ map: ft, transparent: true, alphaTest: 0.5, toneMapped: false });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), frontMat); front.position.z = CARD_D / 2 + 0.014; g.add(front);
  const sheenMat = new THREE.ShaderMaterial({ uniforms: { map: { value: ft }, uP: { value: -1 }, uA: { value: 0 } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: sheenFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), sheenMat); sheen.position.z = CARD_D / 2 + 0.017; g.add(sheen);
  const backMat = new THREE.MeshBasicMaterial({ map: tex(back), transparent: true, alphaTest: 0.5, toneMapped: false });
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(wU, hU), backMat); bk.rotation.y = Math.PI; bk.position.z = -CARD_D / 2 - 0.014; g.add(bk);
  g.visible = false; scene.add(g);
  return { g, wU, hU, sheenMat, setB(b) { frontMat.color.setScalar(b); backMat.color.setScalar(b); slabMat.color.setRGB(0.137 * b, 0.224 * b, 0.42 * b); },
    setSheen(u, a) { sheenMat.uniforms.uP.value = lerp(-0.6, 1.6, u); sheenMat.uniforms.uA.value = a; sheen.visible = a > 0.001; } };
}
const CARDS = CIDX.map((c, k) => {
  const f = faceCanvas(c, CIMG[c.id]), card = makeCard(f, backCanvas(f), CW);
  return Object.assign(card, { id: c.id, k, asp: f.h / f.w });
});
const KOF = Object.fromEntries(CARDS.map(c => [c.id, c.k]));
const NC = CARDS.length;

/* ---------------- kinetic type ---------------- */
const ov = document.getElementById('ov');
const ITEMS = [];
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function reg(el, o) { const it = Object.assign({ el, in: 0, out: 1e9, a: 'pop', xd: 0.3, settle: 0.55 }, o); ITEMS.push(it); return it; }
const XL = new Set([`${L_IMPACT}:0`, '0:0', '0:1']);   // the hook lines are big too
LINES.forEach((ln, i) => { if (ln.rows.length === 2 && ln.rows[0].length === 1 && (ln.mode === 'hero' || ln.mode === 'same')) XL.add(`${i}:0`); });
const FLOWS = [];
function lineFlow(i) {
  const ln = LINES[i], f = mk('div', 'flow'); ov.appendChild(f);
  const words = [];
  ln.rows.forEach((row, ri) => {
    const r = mk('div', 'krow'); r.style.gap = '24px';
    for (const k of row) {
      const cls = 'kw' + (ln.em.includes(k) ? ' em' : '') + (XL.has(`${i}:${ri}`) ? ' xl' : '');
      const s = mk('span', 't ' + cls, ln.tokens[k].replace(/[،,.]+$/, '')); r.appendChild(s); words.push({ el: s, k, em: ln.em.includes(k) });
    }
    f.appendChild(r);
    const w = r.getBoundingClientRect().width;
    if (w > 980) for (const s of r.querySelectorAll('.kw')) s.style.fontSize = (parseFloat(getComputedStyle(s).fontSize) * 980 / w).toFixed(1) + 'px';
  });
  return { el: f, words, h: f.getBoundingClientRect().height };
}
LINES.forEach((ln, i) => { if (ln.mode !== 'steps' && ln.mode !== 'end') FLOWS[i] = lineFlow(i); });

// composition per line
const ZONE0 = 280, ZONE1 = 1620, GAP = 70, STACK = 36, RING_Y = 820;
const topZone = h => ZONE0 + Math.max(0, 390 - h) / 2;
const HEROES = [];   // {k, line(comp), cy, wpx, tIn, tOut}
let lastComp = null;
LINES.forEach((ln, i) => {
  const fl = FLOWS[i];
  if (!fl) return;
  if (ln.mode === 'hook') fl.el.style.top = '1210px';
  else if (ln.mode === 'impact') fl.el.style.top = (RING_Y - 86) + 'px';
  else if (ln.mode === 'hero') {
    const hs = ln.heroes, wpx = hs.length > 1 ? 900 : 940, ch = hs.map(h => wpx * CARDS[KOF[h.id]].asp);
    const cardsH = ch.reduce((a, b) => a + b, 0) + STACK * (hs.length - 1);
    const top = ZONE0 + Math.max(0, (ZONE1 - ZONE0) - (fl.h + GAP + cardsH)) / 2;
    fl.el.style.top = top + 'px'; let y = top + fl.h + GAP;
    lastComp = { top, line: i, last: i };
    hs.forEach((h, n) => {
      const tIn = h.at ? WS(h.at[0], h.at[1]) - 0.3 : LS(i) - 0.32;
      HEROES.push({ k: KOF[h.id], comp: lastComp, cy: y + ch[n] / 2, wpx, tIn });
      if (h.at) lastComp.last = Math.max(lastComp.last, h.at[0]);
      y += ch[n] + STACK;
    });
  } else if (ln.mode === 'same') { fl.el.style.top = lastComp.top + 'px'; lastComp.last = Math.max(lastComp.last, i); }
  else if (ln.mode === 'ask') fl.el.style.top = '330px';
  else if (ln.mode === 'cta') fl.el.style.top = (ZONE0 + (ZONE1 - ZONE0 - (fl.h + 80 + 420)) / 2) + 'px';
  else fl.el.style.top = topZone(fl.h) + 'px';
});
HEROES.forEach(h => { h.tOut = LS(h.comp.last + 1) - 0.38; });
const CTA_HEART_Y = parseFloat(FLOWS[L_CTA].el.style.top) + FLOWS[L_CTA].h + 80 + 210;

// "record your review" scene: a phone camera that records 10 s, then sends the clip to the lab on WhatsApp
const CAM = {};
{
  const ph = mk('div', 'cam'); ov.appendChild(ph); CAM.el = ph;
  const top = parseFloat(FLOWS[L_ASK].el.style.top) + FLOWS[L_ASK].h + 56; CAM.top = top;
  ph.style.top = top + 'px'; ph.style.height = Math.min(1000, 1640 - top) + 'px';
  const cv = mkCanvas(560, 1000), g = cv.getContext('2d'), im = PIMG.reception, sc = Math.max(560 / im.width, 1000 / im.height);
  g.drawImage(im, (560 - im.width * sc) / 2, (1000 - im.height * sc) / 2, im.width * sc, im.height * sc);
  cv.className = 'shot'; ph.appendChild(cv); CAM.shot = cv;
  const vf = mk('div', 'vf'); ['tl', 'tr', 'bl', 'br'].forEach(c => vf.appendChild(mk('i', c))); ph.appendChild(vf); CAM.vf = vf;
  const bar = mk('div', 'cbar'), rec = mk('div', 'rec'), dot = mk('b'); rec.append(dot, mk('span', null, 'REC')); const tm = mk('div', 'tm', '00:00');
  bar.append(tm, rec); ph.appendChild(bar); CAM.dot = dot; CAM.tm = tm; CAM.bar = bar;
  const meter = mk('div', 'meter'); CAM.bars = [...Array(7)].map(() => { const b = mk('i'); meter.appendChild(b); return b; }); ph.appendChild(meter); CAM.meter = meter;
  const cap = mk('div', 'ccap'); ph.appendChild(cap); CAM.cap = cap;
  CAM.caps = ['سجّل فيديو ١٠ ثواني', 'احكي تجربتك بصراحة'].map(x => { const e = mk('span', 'cc', x); cap.appendChild(e); return e; });
  const btn = mk('div', 'rbtn'), ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('viewBox', '0 0 140 140');
  ring.innerHTML = '<circle cx="70" cy="70" r="64" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="7"/><circle class="pg" cx="70" cy="70" r="64" fill="none" stroke="#ff3b48" stroke-width="7" stroke-linecap="round" stroke-dasharray="402.1" stroke-dashoffset="402.1" transform="rotate(-90 70 70)"/>';
  const core = mk('b'); btn.append(ring, core); ph.appendChild(btn); CAM.core = core; CAM.pg = ring.querySelector('.pg'); CAM.btn = btn;
  const fl = mk('div', 'cflash'); ph.appendChild(fl); CAM.flash = fl;
  // chat screen
  const ch = mk('div', 'chat'), hd = mk('div', 'chd'), av = mkCanvas(120, 120), ag = av.getContext('2d');
  ag.fillStyle = '#fff'; ag.beginPath(); ag.arc(60, 60, 60, 0, 7); ag.fill(); ag.drawImage(LOGO, 14, 14, 92, 92); av.className = 'av';
  const nm = mk('div', 'nm'); nm.append(mk('div', 'n1', 'معمل امتياز'), mk('div', 'n2 ltr', '01141130500')); hd.append(av, nm); ch.appendChild(hd);
  const body = mk('div', 'cbody'), msg = mk('div', 'vmsg'), th = mkCanvas(330, 420), tg = th.getContext('2d');
  tg.drawImage(cv, 0, 150, 560, 714, 0, 0, 330, 420); th.className = 'th'; const play = mk('div', 'play'), dur = mk('div', 'dur ltr', '0:10'), tk = mk('div', 'tk', '✓✓');
  msg.append(th, play, dur, tk); body.appendChild(msg); ch.appendChild(body);
  const send = mk('div', 'csend', 'رأيك وصلنا ❤'); ch.appendChild(send);
  ph.appendChild(ch); CAM.chat = ch; CAM.msg = msg; CAM.tk = tk; CAM.sent = send; CAM.nm = nm;
  // shrink captions that would overflow
  for (const e of CAM.caps) { const w = e.getBoundingClientRect().width; if (w > 470) e.style.fontSize = (42 * 470 / w).toFixed(1) + 'px'; }
}
CAM.t = { in: LS(L_ASK) + 0.55, rec: WS(L_STEPS, 0) - 0.05, talk: WS(L_STEPS, 4) - 0.05, stop: WS(L_STEPS, 8) - 0.3, chat: WS(L_STEPS, 8) - 0.05, out: LS(L_CTA) - 0.34 };
CAM.t.msg = CAM.t.chat + 0.4; CAM.t.read = CAM.t.msg + 0.75; CAM.t.thx = WS(L_STEPS, 10);
function updCam(t) {
  const T_ = CAM.t, on = t > T_.in && t < T_.out + 0.5; CAM.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) { CAM.live = false; return; }
  const sp = spring(t - T_.in, 1.8, 0.55), ex = E.in(inv(T_.out, T_.out + 0.45, t));
  CAM.el.style.opacity = (clamp((t - T_.in) / 0.15) * (1 - ex)).toFixed(3);
  CAM.el.style.transform = `translateY(${((1 - clamp(sp)) * 380 + ex * 260).toFixed(1)}px) rotate(${((1 - sp) * -6).toFixed(2)}deg) scale(${(0.85 + 0.15 * sp).toFixed(4)})`;
  CAM.live = sp > 0.98 && t < T_.out;
  const recOn = t >= T_.rec && t < T_.stop, secs = clamp(inv(T_.rec, T_.stop, t)) * 10;
  CAM.shot.style.transform = `scale(${(1.08 + 0.04 * clamp((t - T_.in) / 5)).toFixed(4)})`;
  CAM.dot.style.opacity = recOn ? (Math.floor((t - T_.rec) * 2.4) % 2 ? 0.25 : 1) : 0.25;
  CAM.bar.classList.toggle('on', recOn);
  CAM.tm.textContent = '00:' + String(Math.min(10, Math.floor(secs + 1e-6))).padStart(2, '0');
  CAM.pg.setAttribute('stroke-dashoffset', (402.1 * (1 - clamp(inv(T_.rec, T_.stop, t)))).toFixed(1));
  const pr = clamp((t - T_.rec) / 0.18), back = clamp((t - T_.stop) / 0.18), m = recOn ? pr : (t >= T_.stop ? 1 - back : 0);
  CAM.core.style.borderRadius = lerp(50, 18, m) + '%'; CAM.core.style.transform = `scale(${lerp(1, 0.55, m).toFixed(3)})`;
  CAM.btn.style.transform = `scale(${(1 - 0.12 * Math.exp(-(((t - T_.rec) / 0.06) ** 2)) - 0.12 * Math.exp(-(((t - T_.stop) / 0.06) ** 2))).toFixed(3)})`;
  const tk = clamp((t - T_.talk) / 0.3) * (1 - clamp((t - T_.stop) / 0.2));
  CAM.meter.style.opacity = tk.toFixed(3);
  CAM.bars.forEach((b, i) => { const h = 0.25 + 0.75 * Math.abs(Math.sin(t * (7 + i * 1.7) + i * 1.3) * Math.sin(t * 3.1 + i)); b.style.transform = `scaleY(${(h * tk).toFixed(3)})`; });
  // captions: pop in, swap
  CAM.caps.forEach((e, i) => { const a = i ? T_.talk : T_.rec, b = i ? T_.stop : T_.talk, u = t - a;
    const vis = u > 0 && t < b + 0.2, o = clamp(u / 0.12) * (1 - clamp((t - b) / 0.2)), s_ = 0.7 + 0.3 * spring(u, 2.4, 0.5);
    e.style.opacity = vis ? o.toFixed(3) : 0; e.style.transform = `translate(-50%, ${((1 - clamp(u / 0.2)) * 20).toFixed(1)}px) scale(${s_.toFixed(3)})`;
    e._settled = vis && u > 0.5 && t < b; });
  CAM.flash.style.opacity = (t > T_.rec ? 0.7 * Math.exp(-(t - T_.rec) / 0.07) : 0) + (t > T_.stop ? 0.85 * Math.exp(-(t - T_.stop) / 0.09) : 0);
  // chat slides up over the camera
  const cu = E.out(clamp((t - T_.chat) / 0.45)); CAM.chat.style.transform = `translateY(${((1 - cu) * 102).toFixed(2)}%)`;
  const mu = t - T_.msg, ms = spring(mu, 2.2, 0.55);
  CAM.msg.style.opacity = clamp(mu / 0.1).toFixed(3); CAM.msg.style.transform = `translate(${((1 - clamp(ms)) * 160).toFixed(1)}px, ${((1 - clamp(ms)) * 60).toFixed(1)}px) scale(${(0.5 + 0.5 * ms).toFixed(3)})`;
  CAM.tk.style.color = t > T_.read ? '#34b7f1' : '#9aa6b8'; CAM.tk.style.opacity = clamp((t - T_.msg - 0.35) / 0.1);
  const su = t - T_.thx; CAM.sent.style.opacity = clamp(su / 0.12).toFixed(3); CAM.sent.style.transform = `translateX(-50%) scale(${(0.6 + 0.4 * spring(su, 2.4, 0.5)).toFixed(3)})`;
  CAM.sent._settled = su > 0.5 && t < T_.out;
}

// end card
const END = { el: mk('div', 'flow') };
ov.appendChild(END.el); END.el.style.top = '300px'; END.el.style.height = '1320px'; END.el.style.justifyContent = 'center'; END.el.style.gap = '22px';
const logoSlot = mk('div', 'slot'); logoSlot.style.width = logoSlot.style.height = '430px'; END.el.appendChild(logoSlot);
const LA = LINES[L_END], LB = LINES[L_END + 1], tk = (ln, k) => ln.tokens[k].replace(/[،,.]+$/, '');
const eTitle = mk('div', 't e-title', `${tk(LA, 0)} ${tk(LA, 1)}`), eSub = mk('div', 't e-sub', `${tk(LA, 2)} ${tk(LA, 3)}`);
const ePin = mk('div', 't pill red'); { const im = mk('img'); im.src = IC_PIN.src; ePin.append(im, document.createTextNode(`${tk(LA, 4)} ${tk(LA, 5)}`)); }
const sl1 = mk('div', 'krow'); sl1.style.gap = '18px';
const sl1a = mk('span', 't slogan', tk(LB, 0)), sl1b = mk('span', 't slogan em', tk(LB, 1)); sl1.append(sl1a, sl1b);
const sl2 = mk('span', 't slogan', LB.tokens.slice(2).map((_, n) => tk(LB, n + 2)).join(' '));
const pills = mk('div', 'krow'); pills.style.gap = '20px';
const phonePill = num => { const p = mk('div', 't pill ltr'); const im = mk('img'); im.src = IC_PHONE.src; p.append(im, document.createTextNode(num)); return p; };
const p1 = phonePill('01141130500'), p2 = phonePill('0404739123'); pills.append(p1, p2);
const web = mk('div', 't pill red ltr'); { const im = mk('img'); im.src = IC_GLOBE.src; web.append(im, document.createTextNode('emtiazlab.com')); }
END.el.append(eTitle, eSub, ePin, sl1, sl2, pills, web);

/* ---------------- timing ---------------- */
const T = {
  // the blast lands just ahead of «والثقة» so the word rides its tail
  DRAW0: -0.15, DRAW1: 0.45, DOTS: 0.42, IMPACT: WS(L_IMPACT, 0) - 0.14, END0: LS(L_END) - 0.6, LOGO: LS(L_END) + 0.05,
  CONTACT: LE(L_END + 1) + 0.1, DUR: TL.dur,
};
T.DROP0 = T.IMPACT - 0.55; T.SUCK = T.DROP0 - 0.05; T.BOOM0 = 0.74; T.SLAM = 0.16;   // opening: logo, then it blows up into the comments
const lineOut = i => Math.max(LE(i) + 0.08, (i + 1 < NL ? LS(i + 1) : T.DUR) - 0.34);
FLOWS.forEach((fl, i) => {
  if (!fl) return;
  let out = lineOut(i);
  if (i === L_ASK) out = LS(L_CTA) - 0.34;
  if (i === L_IMPACT - 1) out = T.IMPACT - 0.3;   // hook words clear before the ring blows
  if (i === L_RING) out = T.END0 - 0.1;
  fl.words.forEach(w => { w.it = reg(w.el, { in: WS(i, w.k) - 0.04, out, a: (w.em || i === 0) ? 'slam' : 'pop', em: w.em }); });
});

reg(eTitle, { in: WS(L_END, 0) - 0.04 }); reg(eSub, { in: WS(L_END, 2) - 0.04 }); reg(ePin, { in: WS(L_END, 4) - 0.04, a: 'slam' });
reg(sl1a, { in: WS(L_END + 1, 0) - 0.04 }); reg(sl1b, { in: WS(L_END + 1, 1) - 0.04, a: 'slam' }); reg(sl2, { in: WS(L_END + 1, 2) - 0.04 });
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

// photos behind the story
phAt(-1, null);
phAt(LS(2) - 0.3, 'reception'); phAt(LS(L_WHEEL) - 0.3, null); phAt(LS(4) - 0.3, 'lounge');
phAt(LS(5) - 0.3, 'labhall'); phAt(LS(6) - 0.3, 'tube'); phAt(LS(7) - 0.3, 'analyzer'); phAt(LS(8) - 0.25, 'tubes_tray');
phAt(LS(9) - 0.3, 'trolley'); phAt(WS(9, 2) - 0.2, 'corridor'); phAt(WS(9, 6) - 0.2, 'reception');
phAt(LS(L_WALL) - 0.3, null); phAt(LS(L_ASK) - 0.3, 'coat'); phAt(LS(L_STEPS) - 0.3, 'analyzer2'); phAt(LS(L_CTA) - 0.3, 'microscope');
phAt(LS(L_RING) - 0.3, null); phAt(T.END0, 'building');

/* ---------------- card choreography (per-card schedule of states) ---------------- */
const _f = V3();
function camPose(px, py, D, wpx, rx = 0, ry = 0, rz = 0, b = 1) { return { p: camRel(camera, px, py, D), q: camera.quaternion.clone().multiply(Qe(rx, ry, rz)), s: wpx / ppu(D) / CW, b }; }
// parking spots OUTSIDE the frame: cards burst out of shot and fly back in from the edges, so nothing idles behind the comments
const CLOUD = CARDS.map((c, k) => { const R = rng(100 + k * 7), sd = k % 2 ? 1 : -1;
  return { x: sd * (6.0 + R() * 0.8), y: 0.6 + (R() - 0.5) * 7.5, z: -1 + R() * 2, rx: (R() - 0.5) * 0.4, ry: 0.75 * sd, rz: (R() - 0.5) * 0.5 }; });
function cloudPose(k, t) { const c = CLOUD[k]; return { p: V3(c.x, c.y, c.z), q: Qe(c.rx, c.ry, c.rz), s: 0.5, b: 0.9 }; }
// drum of comments (L_WHEEL)
const WH = { cy: 1195, Df: 9, R: 1.75, wpx: 820, gap: 0.1 };
WH.s = WH.wpx / ppu(WH.Df) / CW;
WH.order = [8, 0, 13, 17, 3, 10, 2, 19, 5, 15, 7, 12, 1, 18, 4, 16, 6, 9, 11, 14];
WH.pos = []; { let c = 0; WH.order.forEach(k => { const h = CARDS[k].hU * WH.s; WH.pos[k] = c + h / 2; c += h + WH.gap; }); WH.len = c; }
WH.t0 = LS(L_WHEEL) - 0.4; WH.t1 = LS(L_WHEEL + 1) - 0.3;
const wheelPsi = t => Math.PI * WH.R / 2 - 0.15 + 13.5 * E.inOut(inv(WH.t0, WH.t1, t));
function wheelPose(k, t) {
  let a = (wheelPsi(t) - WH.pos[k]) / WH.R; const hid = Math.abs(a) > Math.PI / 2 + 0.02;
  a = clamp(a, -Math.PI / 2 - 0.02, Math.PI / 2 + 0.02);
  const c = camRel(camera, 540, WH.cy, WH.Df + WH.R), up = V3(0, 1, 0).applyQuaternion(camera.quaternion), bk = V3(0, 0, 1).applyQuaternion(camera.quaternion);
  return { p: c.add(up.multiplyScalar(WH.R * Math.sin(a))).add(bk.multiplyScalar(WH.R * Math.cos(a))), q: camera.quaternion.clone().multiply(Qe(-a, 0, 0)), s: hid ? 0.001 : WH.s, b: 1 - 0.6 * Math.abs(Math.sin(a)) };
}
// masonry wall (L_WALL)
const WALL = { colW: 300, gap: 20, y0: 700, D: 8, cols: [860, 540, 220] };
{ const hs = [0, 0, 0]; WALL.at = [];
  [...Array(NC).keys()].forEach(k => { const c = hs.indexOf(Math.min(...hs)), h = WALL.colW * CARDS[k].asp; WALL.at[k] = [WALL.cols[c], WALL.y0 + hs[c] + h / 2]; hs[c] += h + WALL.gap; });
  WALL.bottom = WALL.y0 + Math.max(...hs) - WALL.gap; }
function wallPose(k, t) { const [x, y] = WALL.at[k]; return camPose(x, y, WALL.D, WALL.colW, 0.03 * Math.sin(t * 0.8 + k), 0.05 * Math.sin(t * 0.6 + k * 1.7)); }
// incoming "thank you" messages (L_NOTIF)
const NOTIF = { ids: LINES[L_NOTIF].heroes.map(h => KOF[h.id]), wpx: 900, gap: 26, D: 7.2 };
NOTIF.y0 = parseFloat(FLOWS[L_NOTIF].el.style.top) + FLOWS[L_NOTIF].h + 50;
NOTIF.arr = NOTIF.ids.map((_, j) => lerp(LS(L_NOTIF) - 0.15, LE(L_NOTIF) - 0.55, j / (NOTIF.ids.length - 1)));
NOTIF.h = NOTIF.ids.map(k => NOTIF.wpx * CARDS[k].asp);
// when the next message would push a card past the safe line, that card sinks back into the cloud instead
NOTIF.outI = NOTIF.ids.map((_, j) => { let y = NOTIF.y0 + NOTIF.h[j]; for (let i = j + 1; i < NOTIF.ids.length; i++) { y += NOTIF.h[i] + NOTIF.gap; if (y > 1640) return i; } return null; });
function notifPose(j, t) {
  const stop = NOTIF.outI[j] ?? NOTIF.ids.length; let y = NOTIF.y0;
  for (let i = j + 1; i < stop; i++) if (t > NOTIF.arr[i]) y += (NOTIF.h[i] + NOTIF.gap) * clamp(spring(t - NOTIF.arr[i], 1.6, 0.7));
  return camPose(540, y + NOTIF.h[j] / 2, NOTIF.D, NOTIF.wpx, 0, 0.04 * Math.sin(t + j), 0);
}
// wreath around the logo ring (L_RING), collapsing into it for the end card
const WR = { cx: 540, cy: 1160, R: 400, wpx: 160, D: 9, ring: 230 };
let LOGO_C = [540, 515];
function ringFrame(t) {   // ring centre + radius in px, flying to the logo slot at the end
  const u = E.inOut(inv(T.END0, T.END0 + 0.75, t));
  return { x: lerp(WR.cx, LOGO_C[0], u), y: lerp(WR.cy, LOGO_C[1], u), r: lerp(WR.ring, 205, u), k: u };
}
// carousel of every review (L_RING): it spins so each comment passes the front while a counter counts them
const CAR = { cy: 1000, Dc: 17, R: 7, w: 2.1, tilt: 0.22, t0: LS(L_RING) - 0.15, t1: T.END0 - 0.3 };
const carPsi = t => 2 * Math.PI * (1 - 1 / NC) * E.out(inv(CAR.t0, CAR.t1, t));
CAR.tk = [CAR.t0]; for (let n = 1; n < NC; n++) { let t = CAR.t0; while (t < CAR.t1 && carPsi(t) < n * 2 * Math.PI / NC) t += 1 / 240; CAR.tk.push(t); }
function carPose(k, t) {
  const phi = -(k / NC) * 2 * Math.PI + carPsi(t), x = CAR.R * Math.sin(phi), z = CAR.R * Math.cos(phi);
  const p = camRel(camera, 540, CAR.cy, CAR.Dc).add(V3(x, -z * Math.sin(CAR.tilt), z * Math.cos(CAR.tilt)).applyQuaternion(camera.quaternion));
  const yaw = Math.cos(phi) >= 0 ? phi : phi + Math.PI;   // back half turns its face to us too (no card backs on show)
  return { p, q: camera.quaternion.clone().multiply(Qe(CAR.tilt, yaw, 0)), s: CAR.w / CW, b: 0.4 + 0.6 * ((Math.cos(phi) + 1) / 2) ** 1.5 };
}
const CNT = mk('div', 'cnt'), CNT_N = mk('div', 'n'), CNT_L = mk('div', 'l', 'رأي حقيقي'); CNT.append(CNT_N, CNT_L); ov.appendChild(CNT);
CNT.style.top = '965px';
const arDig = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function updCar(t) {
  const on = t > CAR.t0 && t < T.END0 + 0.15; CNT.style.visibility = on ? 'visible' : 'hidden'; if (!on) { CNT._settled = false; return; }
  let n = 0; while (n < NC && CAR.tk[n] <= t) n++;
  const dt = t - CAR.tk[Math.max(0, n - 1)], last = n === NC, bump = last ? 0.5 * Math.exp(-dt / 0.12) * Math.cos(dt * 26) : 0.18 * Math.exp(-dt / 0.07);
  CNT_N.textContent = '+' + arDig(Math.max(1, n));
  const o = clamp((t - CAR.t0) / 0.15) * (1 - clamp((t - T.END0) / 0.15));
  CNT.style.opacity = o.toFixed(3); CNT.style.transform = `translateX(-50%) scale(${(1 + bump).toFixed(3)})`;
  CNT.classList.toggle('done', last); CNT._settled = o > 0.99 && Math.abs(bump) < 0.02;
}
function wreathPose(k, t) {
  const f = ringFrame(t), a = Math.PI / 2 + (k / NC) * Math.PI * 2 + 0.12 * t, R = WR.R * lerp(1, 205 / WR.ring, f.k);
  return camPose(f.x + R * Math.cos(a), f.y - R * Math.sin(a), WR.D - 0.15 * (k % 2), WR.wpx, 0, 0.1 * Math.sin(t + k), 0);
}
function heroPose(h, t) { return camPose(540, h.cy, 7, h.wpx, 0.02 * Math.sin(t * 0.7 + h.k), 0.045 * Math.sin(t * 0.5 + h.k * 1.3), 0); }
// hook: comments stream out of the ring like a portal and rush past the camera (directions skip the text below the ring)
const STREAM = CARDS.map((c, k) => { const R = rng(300 + k * 13), j = (k * 7) % NC;
  return { t0: T.BOOM0 + k * 0.034, dur: 0.78, th: -Math.PI / 2 + 1.4 + ((j + 0.2 + 0.6 * R()) / NC) * (2 * Math.PI - 2.8), rw: 1.3 + 1.0 * R(), rz: (R() - 0.5) * 0.5 }; });
function streamPose(k, t) {
  const S = STREAM[k], u = clamp((t - S.t0) / S.dur);
  if (t < S.t0) return { p: camRel(camera, 540, RING_Y, 9), q: camera.quaternion.clone(), s: 0.001, b: 1 };
  const D = lerp(28, 1.6, u), off = S.rw * ppu(D), c = Math.cos(S.th), sn = Math.sin(S.th);
  return { p: camRel(camera, 540 + off * c, RING_Y - off * sn, D), q: camera.quaternion.clone().multiply(Qe(0.35 * sn * u, -0.5 * c * u, S.rz)),
    s: (2.0 / CW) * Math.max(0.003, E.out(clamp(u / 0.12))), b: lerp(0.35, 1, E.out(clamp(u / 0.4))) };
}
function statePose(e, k, t) {
  switch (e.st) {
    case 'ring0': return { p: camRel(camera, 540, RING_Y, 9), q: camera.quaternion.clone(), s: 0.12, b: 1 };
    case 'stream': return streamPose(k, t);
    case 'cloud': return cloudPose(k, t);
    case 'wheel': return wheelPose(k, t);
    case 'hero': return heroPose(e.arg, t);
    case 'wall': return wallPose(k, t);
    case 'notif': return notifPose(e.arg, t);
    case 'wreath': return wreathPose(k, t);
    case 'carou': return carPose(k, t);
    case 'shrink': return { p: camRel(camera, LOGO_C[0], LOGO_C[1], 9), q: camera.quaternion.clone(), s: 0.001, b: 1 };
  }
}
const EASE = { spring: u => spring(u * 1.25, 1.1, 0.62), inOut: E.inOut, out: E.out, outExpo: E.outExpo, in: E.in };
const SCHED = CARDS.map(() => []);
const add = (k, t, st, dur, ease, arc = 0, arg = null) => SCHED[k].push({ t, st, dur, ease, arc, arg });
CARDS.forEach((c, k) => {
  add(k, -1e9, 'stream', 0.01, 'out'); add(k, T.SUCK + k * 0.008, 'ring0', 0.5, 'in');
  add(k, T.IMPACT + k * 0.012, 'cloud', 1.1, 'out', 5.0);   // the blast throws every card past the viewer
  add(k, WH.t0 + WH.order.indexOf(k) * 0.02, 'wheel', 0.9, 'inOut', 0.6);
  add(k, WH.t1 - 0.1 + k * 0.01, 'cloud', 0.9, 'inOut', 0.5);
  add(k, LS(L_WALL) - 0.3 + k * 0.035, 'wall', 1.0, 'spring', 0.8);
  if (!NOTIF.ids.includes(k)) add(k, LS(L_NOTIF) - 0.35 + k * 0.01, 'cloud', 0.9, 'inOut', 0.5);
  add(k, LS(L_RING) - 0.5 + k * 0.012, 'carou', 0.8, 'spring', 0.6);
  add(k, T.END0 + 0.05 + k * 0.012, 'shrink', 0.55, 'in', 1.0);
});
HEROES.forEach(h => {
  SCHED[h.k] = SCHED[h.k].filter(e => !(e.t > h.tIn - 0.05 && e.t < h.tOut + 0.05));
  add(h.k, h.tIn, 'hero', 1.1, 'spring', 1.2, h); add(h.k, h.tOut, 'cloud', 0.75, 'inOut', 0.5);
});
NOTIF.ids.forEach((k, j) => {
  add(k, NOTIF.arr[j], 'notif', 0.8, 'spring', 0.5, j);
  const o = NOTIF.outI[j];
  if (o !== null) add(k, NOTIF.arr[o] - 0.04, 'cloud', 0.95, 'out', -1.6, 'sink');
  else add(k, LS(L_ASK) - 0.4 + j * 0.03, 'cloud', 0.9, 'inOut', 0.5);
});
SCHED.forEach(s => s.sort((a, b) => a.t - b.t));
const LAND_U = (() => { for (let u = 0; u <= 1; u += 0.002) if (EASE.spring(u) >= 0.985) return u; return 0.6; })();
const landOf = e => e.t + (e.ease === 'spring' ? LAND_U : 1) * e.dur;
// light sweep across a card after it lands, and a glow flare behind it
const SHEEN = CARDS.map(() => []), FLARES = [];
SCHED.forEach((es, k) => es.forEach(e => {
  if (e.st === 'hero' || e.st === 'notif') { SHEEN[k].push([landOf(e) - 0.05, 1]); FLARES.push({ k, t: landOf(e) - 0.08, big: e.st === 'hero' }); }
  else if (e.st === 'wall') SHEEN[k].push([landOf(e), 0.55]);
}));
const KICKS = [T.SLAM, T.BOOM0, T.IMPACT, ...FLARES.filter(f => f.big).map(f => f.t)];

function mixPose(a, b, u, arc) {
  const p = a.p.clone().lerp(b.p, u);
  if (arc) p.add(_f.set(0, 0, 1).applyQuaternion(camera.quaternion).multiplyScalar(arc * Math.sin(Math.PI * clamp(u))));
  return { p, q: a.q.clone().slerp(b.q, clamp(u)), s: lerp(a.s, b.s, u), b: lerp(a.b, b.b, clamp(u)) };
}
function poseAt(k, t, i) {
  const e = SCHED[k][i], S = statePose(e, k, t);
  if (i === 0) return S;
  const x = (t - e.t) / e.dur; if (x >= 1) return S;
  return mixPose(poseAt(k, t, i - 1), S, EASE[e.ease](clamp(x)), e.arc);
}
function cardPose(k, t) { const s = SCHED[k]; let i = 0; while (i + 1 < s.length && s[i + 1].t <= t) i++; return { pose: poseAt(k, t, i), e: s[i] }; }

/* ---------------- per-frame updates ---------------- */
function updCamera(t) {
  camera.position.set(0.55 * Math.sin(t * 0.12) + 0.08 * Math.sin(t * 0.37), 0.3 * Math.sin(t * 0.09 + 1.1), 13);
  for (const tk of KICKS) { const k = (t - tk) / 0.09; if (k > 0 && k < 8) camera.position.z -= 0.28 * k * Math.exp(1 - k); }
  const sh = (t > T.IMPACT ? 0.14 * Math.exp(-6 * (t - T.IMPACT)) : 0) + (t > T.BOOM0 && t < T.IMPACT ? 0.18 * Math.exp(-6 * (t - T.BOOM0)) : 0) + (t > T.SLAM && t < T.BOOM0 ? 0.2 * Math.exp(-7 * (t - T.SLAM)) : 0);
  camera.position.x += sh * Math.sin(t * 91.7); camera.position.y += sh * Math.cos(t * 77.3);
  camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld();
}
function updBg(t) {
  const U = bgMat.uniforms; U.uT.value = t;
  U.uDark.value = 0.35 * (1 - E.inOut(inv(0, 0.3, t)));
  U.uRed.value = (t >= T.SLAM ? 0.45 * Math.exp(-4 * (t - T.SLAM)) : 0) + (t >= T.BOOM0 ? 0.6 * Math.exp(-3 * (t - T.BOOM0)) : 0) + (t >= T.IMPACT ? 0.5 * Math.exp(-3 * (t - T.IMPACT)) : 0) + (t >= T.LOGO ? 0.25 * Math.exp(-3 * (t - T.LOGO)) : 0);
  U.uFlash.value = (t >= T.SLAM ? 0.5 * Math.exp(-14 * (t - T.SLAM)) : 0) + (t >= T.IMPACT ? 0.22 * Math.exp(-14 * (t - T.IMPACT)) : 0) + (t >= T.BOOM0 ? 0.35 * Math.exp(-12 * (t - T.BOOM0)) : 0);
  // photo layer: crossfade between the current and previous cue
  let i = 0; while (i + 1 < PH.length && PH[i + 1][0] <= t) i++;
  const [tb, nb] = PH[i], [ta, na] = i ? PH[i - 1] : PH[0], u = E.inOut(inv(tb, tb + 0.5, t)), P = bgMat.uniforms;
  P.tA.value = na ? PTEX[na] : PTEX.reception; P.tB.value = nb ? PTEX[nb] : PTEX.reception;
  P.uA.value = na ? 1 : 0; P.uB.value = nb ? 1 : 0; P.uMix.value = u;
  P.zA.value = 1 + 0.05 * clamp((t - ta) / 4); P.zB.value = 1 + 0.05 * clamp((t - tb) / 4);
}
function updHook(t) {
  // the ring slowly grows toward the blast and bumps on every hook word
  let bump = 0; LINES[0].tokens.forEach((_, k) => { const q = (t - WS(0, k)) / 0.07; if (q > 0 && q < 10) bump += 0.06 * q * Math.exp(1 - q); });
  const cx = 540, cy = RING_Y, D = 9, R = lerp(285, 325, E.inOut(inv(0, T.IMPACT, t))) * (1 + bump), vis = t < T.IMPACT + 0.6;
  hookRing.g.visible = false; if (!vis) return;   // no ring in the opening any more
  hookRing.grow(E.inOut(inv(T.DRAW0, T.DRAW1, t))); hookRing.pop(t, T.DOTS);
  const ex = t > T.IMPACT ? E.out(inv(T.IMPACT, T.IMPACT + 0.6, t)) : 0;
  camRel(camera, cx, cy, D, hookRing.g.position);
  hookRing.g.quaternion.copy(camera.quaternion).multiply(Qe(0, 0.08 * Math.sin(t * 1.1), 0.3 * ex + 0.05 * Math.sin(t * 0.9)));
  hookRing.g.scale.setScalar(R / ppu(D) * (1 + 0.02 * Math.sin(t * 3) * (t < T.IMPACT ? 1 : 0) + 1.6 * ex));
  if (ex > 0.95) hookRing.g.visible = false;
  drop.visible = t >= T.DROP0 && t < T.IMPACT;
  if (drop.visible) {
    const u = inv(T.DROP0, T.IMPACT, t); camRel(camera, cx, lerp(-140, cy, E.in(u)), D, drop.position); drop.quaternion.copy(camera.quaternion);
    const s = 70 / ppu(D) / 0.62, st = 1 + 0.35 * E.in(u); drop.scale.set(s / Math.sqrt(st), s * st, s / Math.sqrt(st));
  }
}
const glowTex = (() => { const c = mkCanvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,120,130,0.75)'); gr.addColorStop(0.6, 'rgba(224,58,68,0.25)'); gr.addColorStop(1, 'rgba(224,58,68,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
FLARES.forEach(f => { f.sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); f.sp.visible = false; scene.add(f.sp); });
const _bk = V3();
function updFlares(t) {
  for (const f of FLARES) {
    const u = t - f.t, c = CARDS[f.k], on = u > 0 && u < 0.9 && c.g.visible;
    f.sp.visible = on; if (!on) continue;
    _bk.set(0, 0, -1).applyQuaternion(camera.quaternion);
    f.sp.position.copy(c.g.position).addScaledVector(_bk, 0.35);
    const w = CW * c.g.scale.x, h = c.hU * c.g.scale.x, grow = 1 + 0.25 * E.out(clamp(u / 0.6));
    f.sp.scale.set(w * 1.25 * grow, h * 2.2 * grow, 1);
    f.sp.material.opacity = (f.big ? 0.75 : 0.5) * clamp(u / 0.06) * Math.exp(-u * 3.2);
  }
}
const HEARTS = CARDS.map(() => { const m = new THREE.Mesh(heartGeo, heartMat); m.visible = false; scene.add(m); return m; });
const HEART0 = LS(L_WALL) + 0.9, HEART_DT = Math.max(0.05, (LE(L_WALL) - HEART0) / NC), HEART_END = LS(L_NOTIF) - 0.3;
function updCards(t) {
  CARDS.forEach((c, k) => {
    const { pose, e } = cardPose(k, t);
    c.g.visible = pose.s > 0.003; c.state = e.st; c.e = e; c.live = c.g.visible;
    if (!c.g.visible) return;
    c.g.position.copy(pose.p); c.g.quaternion.copy(pose.q); c.g.scale.setScalar(pose.s); c.setB(pose.b);
    c.settled = t > e.t + e.dur && (e.st === 'hero' || e.st === 'wall');
    let sh = 0, su = 0; for (const [ts, a] of SHEEN[k]) { const u = (t - ts) / 0.75; if (u > 0 && u < 1) { sh = a * Math.sin(Math.PI * u) ** 0.5; su = u; } }
    c.setSheen(su, sh * pose.b);
  });
  HEARTS.forEach((hm, k) => {
    const c = CARDS[k], tk = HEART0 + k * HEART_DT, s = spring(t - tk, 2.6, 0.42) * (1 - E.in(inv(HEART_END - 0.25, HEART_END, t)));
    hm.visible = c.g.visible && c.state === 'wall' && t >= tk && s > 0.01;
    if (!hm.visible) return;
    c.g.updateMatrixWorld();
    hm.position.set(-CW / 2 + 0.3, c.hU / 2 - 0.05, CARD_D / 2 + 0.25).applyMatrix4(c.g.matrixWorld);
    hm.quaternion.copy(c.g.quaternion).multiply(Qe(0.15, 0.3 * Math.sin(t * 2 + k), 0.25));
    hm.scale.setScalar(Math.max(1e-3, 0.62 * c.g.scale.x * s));
  });
}
function updBigHeart(t) {
  const t0 = WS(L_CTA, 1) - 0.1, t1 = LS(L_RING) - 0.3, s = spring(t - t0, 1.6, 0.45) * (1 - E.in(inv(t1, t1 + 0.4, t)));
  bigHeart.visible = t > t0 && s > 0.01; if (!bigHeart.visible) return;
  const D = 7.5; camRel(camera, 540, CTA_HEART_Y, D, bigHeart.position);
  const beat = 1 + 0.07 * Math.pow(Math.max(0, Math.sin((t - t0) * Math.PI * 2 * 1.2)), 6);
  bigHeart.quaternion.copy(camera.quaternion).multiply(Qe(0.1 * Math.sin(t * 1.2), 0.5 * Math.sin(t * 0.9), 0));
  bigHeart.scale.setScalar(Math.max(1e-3, 380 / ppu(D) * s * beat));
}
const LOGO_CARD = (() => { const c = mkCanvas(760, 760), g = c.getContext('2d'); g.beginPath(); rrPath(g, 760, 760, 120); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.drawImage(LOGO, 40, 40, 680, 680);
  const f = { cv: c, w: 760, h: 760, body: 760, path: p => rrPath(p, 760, 760, 120) }; return makeCard(f, backCanvas(f, 0.6), 1.6); })();
// the film opens on the logo inside the ring; at BOOM0 it blasts toward the viewer and the comments pour out
const HOOK_LOGO = (() => { const c = mkCanvas(760, 760), g = c.getContext('2d'); g.beginPath(); rrPath(g, 760, 760, 120); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.drawImage(LOGO, 40, 40, 680, 680);
  const f = { cv: c, w: 760, h: 760, body: 760, path: p => rrPath(p, 760, 760, 120) }; return makeCard(f, backCanvas(f, 0.6), 1.6); })();
function updHookLogo(t) {
  const L = HOOK_LOGO, x = (t - T.BOOM0) / 0.2; L.g.visible = x < 1; if (!L.g.visible) return;
  // slams in from deep space, hits at T.SLAM with a squash, then blasts toward the viewer at BOOM0
  const a = clamp(t / T.SLAM), sp = t < T.SLAM ? 1 : 1 + 0.22 * Math.exp(-(t - T.SLAM) / 0.07) * Math.cos((t - T.SLAM) * 38), D = t < T.SLAM ? lerp(35, 9, E.in(a)) : lerp(9, 2.2, x > 0 ? E.in(clamp(x)) : 0);
  camRel(camera, 540, RING_Y, D, L.g.position);
  L.g.quaternion.copy(camera.quaternion).multiply(Qe(0.4 * clamp(x), 0.6 * clamp(x), 0.3 * clamp(x) + (1 - a) * 2.4));
  L.g.scale.setScalar(Math.max(1e-3, 640 / ppu(9) / 1.6 * sp * (1 + 0.06 * clamp((t - 0.25) / 0.45))));
  L.setB(1); const u = (t - 0.3) / 0.45; L.setSheen(clamp(u), u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.5 : 0);
}
function updEnd(t) {
  const r = logoSlot.getBoundingClientRect(); LOGO_C = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
  const on = false; endRing.g.visible = false;   // no ring at the end any more
  if (on) {
    const f = ringFrame(t), D = 8.5; camRel(camera, f.x, f.y, D, endRing.g.position);
    endRing.g.quaternion.copy(camera.quaternion).multiply(Qe(0, 0.15 * Math.sin(t * 0.6) * (1 - f.k), 0));
    endRing.g.scale.setScalar(f.r / ppu(D));
    endRing.grow(E.inOut(inv(LS(L_RING) - 0.45, LS(L_RING) + 0.25, t))); endRing.pop(t, LS(L_RING) + 0.2, 0.07);
  }
  LOGO_CARD.g.visible = t >= T.LOGO;
  if (LOGO_CARD.g.visible) {
    const D = 8.2, s = spring(t - T.LOGO, 1.6, 0.5); camRel(camera, LOGO_C[0], LOGO_C[1], D, LOGO_CARD.g.position);
    LOGO_CARD.g.quaternion.copy(camera.quaternion).multiply(Qe(0.05 * Math.sin(t * 0.8), -Math.PI * (1 - clamp(s)) + 0.18 * Math.sin(t * 0.6), 0));
    LOGO_CARD.g.scale.setScalar(Math.max(1e-3, 250 / ppu(D) / 1.6 * s)); LOGO_CARD.setB(1);
    const u = (t - T.LOGO - 0.55) / 0.8; LOGO_CARD.setSheen(clamp(u), u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.5 : 0);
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
addBurst(T.IMPACT, 540, RING_Y, 0, 200, 9); addBurst(T.BOOM0, 540, RING_Y, 320, 480, 9); addBurst(T.SLAM, 540, RING_Y, 200, 320, 9);
addBurst(WS(L_CTA, 1), 540, CTA_HEART_Y, 200, 320, 7.5);
addBurst(T.LOGO + 0.15, 540, 515, 320, 480, 8.5);

function renderAt(t) {
  window.__t = t;
  updCamera(t); updBg(t);
  for (const it of ITEMS) animItem(it, t);
  updEnd(t); updHook(t); updHookLogo(t); updCam(t); updCar(t); updCards(t); updFlares(t); updBigHeart(t); updParticles(t);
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
  const out = [];
  for (const [i, it] of ITEMS.entries()) {
    if (!it.vis || it.o < 0.05) continue;
    const r = it.el.getBoundingClientRect(); if (r.width < 2) continue;
    out.push({ id: 't' + i + ':' + it.el.textContent.slice(0, 18), kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: !!it.settled });
  }
  CARDS.forEach(c => { if (c.live && c.settled) out.push(Object.assign({ id: `card:${c.state}:${c.id}`, kind: 'card', settled: true }, projRect(c.g, CW / 2, c.hU / 2))); });
  if (CNT._settled) { const r = CNT.getBoundingClientRect(); out.push({ id: 'counter', kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: true }); }
  if (CAM.live) for (const e of [...CAM.caps, CAM.sent]) if (e._settled) { const r = e.getBoundingClientRect(); out.push({ id: 'cam:' + e.textContent.slice(0, 12), kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: true }); }
  if (CAM.live && window.__t > CAM.t.chat + 0.5) { const r = CAM.nm.getBoundingClientRect(); out.push({ id: 'cam:name', kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: true }); }
  if (LOGO_CARD.g.visible && window.__t > T.LOGO + 0.8) out.push(Object.assign({ id: 'logo', kind: 'card', settled: true }, projRect(LOGO_CARD.g, 0.8, 0.8)));
  if (bigHeart.visible && window.__t > WS(L_CTA, 1) + 0.8) out.push(Object.assign({ id: 'heart', kind: 'decor', settled: true }, projRect(bigHeart, 0.45, 0.42)));
  return out;
}

/* ---------------- SFX cue sheet ---------------- */
const SFX = [];
const cue = (t, type, o = {}) => SFX.push(Object.assign({ t: +t.toFixed(3), type }, o));
cue(0, 'drone', { dur: T.IMPACT }); 
cue(T.SLAM - 0.4, 'riser', { dur: 0.4 }); cue(T.SLAM, 'impact'); cue(T.SLAM, 'open'); cue(0.42, 'glint', { g: 0.6 }); cue(T.BOOM0 - 0.3, 'suck', { dur: 0.3, g: 1.0 }); cue(T.BOOM0, 'impact'); cue(T.BOOM0, 'open'); STREAM.forEach(S => cue(S.t0 + 0.72 * S.dur, 'flyby', { g: 0.32, p: +(0.8 * Math.cos(S.th)).toFixed(2) })); cue(T.SUCK, 'suck', { dur: 0.5, g: 1.3 });
cue(T.DROP0, 'riser', { dur: T.IMPACT - T.DROP0 }); cue(T.DROP0, 'drip'); cue(T.IMPACT, 'impact');
CARDS.forEach((c, k) => { if (k % 3 === 0) cue(T.IMPACT + k * 0.012 + 0.05, 'scatter', { g: 0.5 }); });
// cards: every flight gets a whoosh sized to the flight, every landing a thump, every sweep a glint
SCHED.forEach((es, k) => es.forEach(e => {
  const land = landOf(e);
  if (e.st === 'hero') { cue(e.t, 'send', { dur: land - e.t + 0.1, g: 0.9 }); cue(land - 0.5, 'typing', { dur: 0.36 }); cue(land - 0.04, 'land', { g: 1 }); }
  else if (e.st === 'notif') { cue(e.t, 'whoosh', { dur: land - e.t + 0.05, g: 0.55 }); cue(land - 0.03, 'ding', { g: 0.6 }); }
  else if (e.st === 'wall') cue(land - 0.03, 'card', { g: 0.45 });
  else if (e.st === 'cloud' && HEROES.some(h => h.k === k && Math.abs(h.tOut - e.t) < 0.01)) cue(e.t, 'flip', { dur: 0.75, g: 0.6 });
  else if (e.st === 'cloud' && e.arg === 'sink') cue(e.t + 0.02, 'flip', { dur: 0.6, g: 0.35 });
}));
// group moves: wall builds and breaks up, the last messages leave
cue(LS(L_WALL) - 0.3, 'whoosh', { dur: 1.0, g: 0.5 }); cue(LS(L_NOTIF) - 0.35, 'whoosh', { dur: 0.9, g: 0.6 });
cue(LS(L_ASK) - 0.4, 'whoosh', { dur: 0.9, g: 0.5 });
SHEEN.forEach(list => list.forEach(([ts, a]) => { if (a >= 1) cue(ts + 0.12, 'glint', { g: 0.5 }); }));
// the drum: a ratchet click each time a comment passes the front
cue(WH.t0, 'whoosh', { dur: 0.9, g: 0.8 }); cue(WH.t1 - 0.1, 'whoosh', { dur: 0.9, g: 0.7 });
for (const k of WH.order) { let prev = null; for (let t = WH.t0; t < WH.t1; t += 1 / 240) { const a = wheelPsi(t) - WH.pos[k]; if (prev !== null && prev < 0 && a >= 0) { cue(t, 'click', { g: 0.5 }); break; } prev = a; } }
CARDS.forEach((_, k) => cue(HEART0 + k * HEART_DT + 0.05, 'heart', { g: 0.5, i: k }));
// words
for (const it of ITEMS) cue(it.in + 0.02, it.a === 'slam' ? 'hit' : 'tick', { g: it.a === 'slam' ? (it.em === false ? 0.38 : 0.55) : 0.28 });
{ const C = CAM.t; cue(C.in, 'whoosh', { dur: 0.5, g: 0.7 }); cue(C.rec, 'shutter'); cue(C.rec + 0.08, 'step', { i: 0 });
  for (let n = 1; n <= 10; n++) cue(lerp(C.rec, C.stop, n / 10), 'tick', { g: 0.22 });
  cue(C.stop, 'shutter'); cue(C.chat, 'whoosh', { dur: 0.45, g: 0.5 }); cue(C.msg, 'send', { dur: 0.4, g: 0.9 }); cue(C.msg + 0.3, 'pop', { g: 0.7 });
  cue(C.read, 'step', { i: 1 }); cue(C.thx, 'heart', { g: 0.8 }); }
// photos change behind the story
PH.forEach(([t, n], i) => { if (i && n !== PH[i - 1][1]) cue(t - 0.1, 'air', { dur: 0.7, g: 0.6 }); });
// big heart: pop, then a heartbeat on every pulse
{ const t0 = WS(L_CTA, 1) - 0.1, t1 = LS(L_RING) - 0.3; cue(t0 + 0.1, 'pop', { g: 1.1 }); for (let n = 0; t0 + (0.25 + n) / 1.2 < t1; n++) cue(t0 + (0.25 + n) / 1.2 - 0.04, 'beat', { g: 0.8 }); }
cue(LS(L_RING) - 0.5, 'whoosh', { dur: 0.8, g: 0.9 }); cue(CAR.t0, 'swirl', { dur: CAR.t1 - CAR.t0 });
CAR.tk.forEach((tk, n) => { if (n) { cue(tk, 'click', { g: 0.75 }); cue(tk + 0.01, 'tick', { g: 0.35 }); } });
cue(CAR.tk[NC - 1], 'hit', { g: 1.0 }); cue(CAR.tk[NC - 1] + 0.05, 'glint', { g: 0.7 });
cue(T.END0 + 0.1, 'suck', { dur: 0.6 }); cue(T.LOGO, 'whoosh', { dur: 0.45, g: 0.7 }); cue(T.LOGO + 0.3, 'logo'); cue(T.LOGO + 0.6, 'glint', { g: 0.6 });
cue(T.CONTACT + 0.24, 'sting');
SFX.sort((a, b) => a.t - b.t);

window.T = T; window.SFX = SFX; window.layoutBoxes = layoutBoxes;
window.renderAt = renderAt;
renderAt(0);
window.READY = true;
