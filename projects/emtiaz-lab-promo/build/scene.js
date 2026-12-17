// Emtiaz Lab website promo — deterministic 3D scene (render with window.renderAt(t))
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

window.READY = false;
window.ERR = null;
addEventListener('error', e => { window.ERR = String(e.message || e); });
addEventListener('unhandledrejection', e => { window.ERR = String((e.reason && e.reason.stack) || e.reason); });

const W = 1080, H = 1920, FOV = 35, TANH = Math.tan(FOV / 2 * Math.PI / 180);
const TL = await (await fetch('timeline.json')).json();
const META = await (await fetch('ui/meta.json')).json();
const WS = i => TL.w[i][0], WE = i => TL.w[i][1];

/* ---------------- helpers ---------------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const sstep = (a, b, x) => { const u = inv(a, b, x); return u * u * (3 - 2 * u); };
const E = {
  inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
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

/* ---------------- timing (film seconds, from VO word cues) ---------------- */
const T = {
  DETACH: WS(3), IMPACT: WE(4),
  U1: WS(11), U2: TL.lab1, U3: WS(12),
  OFFICIAL: WS(13), LOGO: WS(15), ZEFTA: WS(20),
  SVC: WS(21), SVC1: WS(25), SVC2: WS(29), SVC3: WS(31), SPC: WS(32), SPC_W: WS(33),
  GUIDE: WS(34), GCARD: WS(35), G160: WS(38), G160E: WS(40) + 0.32, GTEST: WS(41), GQ1: WS(42), GQ2: WS(44),
  PKG: WS(47), PK1: WS(50), PK2: WS(52), PK3: WS(55), PK4: WS(57),
  HOME: WS(59), ST1: WS(64), ST2: WS(65), ST3: WS(67), ST4: WS(71),
  CRED: WS(74), DOC: WS(75), B1: WS(77), B2: WS(82), B3: WS(87),
  INIT: WS(88), IPILL: WS(90), ORPH: WS(91), FREE: WS(94),
  CON: WS(95), CALL: WS(97), WA: WS(99), TAP: WS(100),
  CTA: WS(102), C1: WS(105), C2: WS(106), C3: WS(107),
  LOGO2: WS(108), SL: [WS(110), WS(111), WS(112), WS(113), WS(114), WS(115)], STING: WE(115) + 0.04, END: TL.dur,
};
T.SHRINK0 = T.U3 + 0.45; T.SHRINK1 = T.U3 + 0.9;
// hook -> phone assembly -> URL submit, all derived from the voice cues
T.BOOT = WS(10) - 0.08; T.CONV1 = T.BOOT - 0.02; T.CONV0 = T.CONV1 - 1.05;
T.VORTEX0 = Math.max(T.IMPACT + 0.4, Math.min(T.IMPACT + 0.76, T.CONV0 - 0.8)); T.CAMH = T.CONV0 + 0.35; T.SUBMIT = T.U3 + 0.4;

/* ---------------- fonts & images ---------------- */
await Promise.all(['900 80px Cairo', '800 80px Cairo', '700 80px Cairo', '600 80px Cairo', '800 60px Tajawal', '700 60px Tajawal', '500 60px Tajawal', '400 60px Tajawal']
  .map(f => document.fonts.load(f, 'امتياز emtiaz 0123+…')));
await document.fonts.ready;

const IMG = {}, HT = [], GT = [];
const LIST = {
  hero_logo: 'ui/hero_logo.png', site_logo: 'ui/site-logo.png', svc_basic: 'ui/svc_basic.png', svc_hormones: 'ui/svc_hormones.png', svc_micro: 'ui/svc_micro.png',
  spc_cyto: 'ui/spc_cyto.png', spc_fluids: 'ui/spc_fluids.png', spc_drugs: 'ui/spc_drugs.png', guide_card: 'ui/guide_card.png',
  pkg_1: 'ui/pkg_1.png', pkg_2: 'ui/pkg_2.png', pkg_3: 'ui/pkg_3.png', step_1: 'ui/step_1.png', step_2: 'ui/step_2.png', step_3: 'ui/step_3.png', step_4: 'ui/step_4.png',
  doc_b1: 'ui/doc_b1.png', doc_b2: 'ui/doc_b2.png', doc_b3: 'ui/doc_b3.png', director: 'ui/orig/director-CjNxkV3V.png', orphans: 'ui/orphans.png',
  btn_call: 'ui/btn_call.png', btn_whatsapp: 'ui/btn_whatsapp.png', social_row: 'ui/social_row.png',
};
await Promise.all([
  ...Object.entries(LIST).map(async ([k, s]) => { IMG[k] = await loadImg(s); }),
  ...Array.from({ length: 17 }, async (_, i) => { HT[i] = await loadImg(`ui/tiles/page_home_${String(i).padStart(2, '0')}.jpg`); }),
  ...Array.from({ length: 13 }, async (_, i) => { GT[i] = await loadImg(`ui/tiles/page_guide_${String(i).padStart(2, '0')}.jpg`); }),
]);
const ICONS = {};
async function icon(name, color, sw = 2) {
  const key = `${name}|${color}|${sw}`; if (ICONS[key]) return ICONS[key];
  let s = await (await fetch(`node_modules/lucide-static/icons/${name}.svg`)).text();
  s = s.replace(/currentColor/g, color).replace(/stroke-width="[\d.]+"/, `stroke-width="${sw}"`).replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"');
  return (ICONS[key] = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)));
}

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
const redL = new THREE.PointLight(0xff2333, 0, 16, 2); scene.add(redL);

const cam0 = new THREE.PerspectiveCamera(FOV, W / H, 0.5, 300);
cam0.position.set(0, 0, 13); cam0.lookAt(0, 0.6, 0); cam0.updateMatrixWorld();
function camRel(c, px, py, D, out = V3()) { return out.set((px - W / 2) / ppu(D), (H / 2 - py) / ppu(D), -D).applyMatrix4(c.matrixWorld); }

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const PLANE = new THREE.PlaneGeometry(1, 1);

/* ---------------- background ---------------- */
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uFlash: { value: 0 }, uRed: { value: 0 }, uPulse: { value: 0 }, uDark: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `uniform float uT,uFlash,uRed,uPulse,uDark; uniform vec2 uRes; varying vec2 vUv;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2((uv.x-0.5)*asp, uv.y-0.5);
    vec3 col=mix(vec3(0.075,0.145,0.30), vec3(0.043,0.078,0.196), smoothstep(0.0,1.0,uv.y));
    vec2 g1=vec2(0.10*sin(uT*0.23), 0.08+0.05*cos(uT*0.17)); col+=vec3(0.16,0.25,0.46)*0.50*exp(-dot(p-g1,p-g1)*4.5);
    vec2 g2=vec2(-0.22+0.04*sin(uT*0.13), -0.30+0.03*cos(uT*0.11)); col+=vec3(0.60,0.10,0.14)*0.20*exp(-dot(p-g2,p-g2)*7.0);
    vec2 g3=vec2(0.25, 0.34+0.03*sin(uT*0.19)); col+=vec3(0.22,0.32,0.70)*0.16*exp(-dot(p-g3,p-g3)*9.0);
    vec2 gp=uv*uRes/42.0+vec2(0.0,uT*0.12); vec2 f=fract(gp)-0.5;
    col+=vec3(0.55,0.70,1.0)*0.045*smoothstep(0.10,0.04,length(f))*(0.35+0.65*uv.y);
    float r=length(p-vec2(0.0,0.02)); col+=vec3(0.75,0.10,0.16)*uPulse*0.35*exp(-r*r*6.0);
    col=mix(col,col*0.16,uDark);
    col+=vec3(0.55,0.04,0.07)*uRed*exp(-length(p-vec2(0.0,-0.19))*2.2);
    col=mix(col,vec3(1.0,0.95,0.95),uFlash);
    float v=smoothstep(1.05,0.25,length(p*vec2(1.0,0.82))); col*=mix(0.5,1.0,v);
    col+=(hash(uv*uRes+fract(uT*13.0)*97.0)-0.5)*0.022;
    gl_FragColor=vec4(col,1.0);
  }`,
  depthTest: false, depthWrite: false,
});
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat); bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);

/* ---------------- phone ---------------- */
const PW = 2.5, PH = 5.3, PD = 0.26, PR = 0.40, SW = 2.38, SH = 5.18, SR = 0.32, SCW = 1236, SCH = 2690;
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, false); return s; }
function shapeUV(w, h, r) { const g = new THREE.ShapeGeometry(rrShape(w, h, r), 28); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); uv.needsUpdate = true; return g; }
const phone = new THREE.Group(); scene.add(phone);
const bodyGeo = new THREE.ExtrudeGeometry(rrShape(PW - 0.08, PH - 0.08, PR - 0.04), { depth: PD - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 6, curveSegments: 28 });
bodyGeo.translate(0, 0, -(PD - 0.08) / 2);
const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x22304f, metalness: 0.95, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 1.3, emissive: 0x000000 });
phone.add(new THREE.Mesh(bodyGeo, bodyMat));
const glassFront = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(PW - 0.05, PH - 0.05, PR - 0.03), 28), new THREE.MeshPhysicalMaterial({ color: 0x05070d, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }));
glassFront.position.z = PD / 2 + 0.001; phone.add(glassFront);
for (const [x, y, h] of [[PW / 2 + 0.004, 1.15, 0.62], [-PW / 2 - 0.004, 1.45, 0.42], [-PW / 2 - 0.004, 0.9, 0.42]]) {
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.05, h, 0.08, 2, 0.02), bodyMat); b.position.set(x, y, 0); phone.add(b);
}
const scr = mkCanvas(SCW, SCH), sg = scr.getContext('2d');
const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.NoColorSpace; scrTex.anisotropy = MAXANI; scrTex.minFilter = THREE.LinearMipmapLinearFilter;
const FS_SCREEN = `uniform sampler2D map; uniform float uBright,uBoot; uniform vec4 uRect; varying vec2 vUv;
void main(){
  vec2 su = uRect.xy + vUv*uRect.zw;
  vec3 c = texture2D(map, vUv).rgb;
  float hh = uBoot*0.5; float d = abs(su.y-0.5);
  float ins = 1.0 - smoothstep(hh-0.004, hh, d);
  float edge = exp(-pow((d-hh)/0.006,2.0)) * step(0.001,uBoot) * (1.0-step(0.999,uBoot));
  gl_FragColor = vec4(c*uBright*ins + vec3(0.85,0.9,1.0)*edge*1.2, 1.0);
}`;
const screenMat = new THREE.ShaderMaterial({ uniforms: { map: { value: scrTex }, uBright: { value: 1 }, uBoot: { value: 0 }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) } }, vertexShader: VS, fragmentShader: FS_SCREEN });
const screen = new THREE.Mesh(shapeUV(SW, SH, SR), screenMat); screen.position.z = PD / 2 + 0.002; phone.add(screen);
// hi-res url bar plane (screen canvas x 40..1196, y 72..240)
const UW = 2312, UH = 336;
const urlC = mkCanvas(UW, UH), ug = urlC.getContext('2d');
const urlTex = new THREE.CanvasTexture(urlC); urlTex.colorSpace = THREE.NoColorSpace; urlTex.anisotropy = MAXANI; urlTex.minFilter = THREE.LinearMipmapLinearFilter;
const urlMat = new THREE.ShaderMaterial({ uniforms: { map: { value: urlTex }, uBright: { value: 1 }, uBoot: { value: 0 }, uRect: { value: new THREE.Vector4(40 / SCW, 1 - 240 / SCH, 1156 / SCW, 168 / SCH) } }, vertexShader: VS, fragmentShader: FS_SCREEN });
const URL_LOCAL = V3(0, SH / 2 - (72 + 84) / SCH * SH, PD / 2 + 0.0045);
const urlPlane = new THREE.Mesh(new THREE.PlaneGeometry(SW * 1156 / SCW, SH * 168 / SCH), urlMat); urlPlane.position.copy(URL_LOCAL); phone.add(urlPlane);
const sheenMat = new THREE.ShaderMaterial({
  uniforms: { uPos: { value: 0 }, uAmt: { value: 0.1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VS,
  fragmentShader: `uniform float uPos,uAmt; varying vec2 vUv; void main(){ float d=(vUv.x*0.55+vUv.y*0.45)-uPos; float b=exp(-d*d*40.0)*0.8+exp(-d*d*500.0)*0.5; float top=smoothstep(0.55,1.0,vUv.y)*0.12; gl_FragColor=vec4(vec3(1.0)*(b+top)*uAmt,1.0);} `,
});
const sheen = new THREE.Mesh(shapeUV(SW, SH, SR), sheenMat); sheen.position.z = PD / 2 + 0.006; sheen.renderOrder = 5; phone.add(sheen);

/* ---------------- screen content ---------------- */
const ICON_HOME = await icon('house', '#5f6368', 2.2), ICON_LOCK = await icon('lock', '#5f6368', 2.4);
function drawStatus(g) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, SCW, 72);
  g.fillStyle = '#111827'; g.font = '700 36px Cairo'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.direction = 'ltr';
  g.fillText('10:30', 70, 40);
  g.fillStyle = '#0b0b0f'; g.beginPath(); g.arc(SCW / 2, 38, 17, 0, Math.PI * 2); g.fill();
  const x0 = SCW - 260; g.fillStyle = '#111827';
  for (let i = 0; i < 4; i++) g.fillRect(x0 + i * 16, 54 - (i + 1) * 8, 10, (i + 1) * 8);
  g.strokeStyle = '#111827'; g.lineWidth = 5;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x0 + 112, 58, 10 + i * 9, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke(); }
  rrect(g, x0 + 152, 24, 62, 30, 7); g.lineWidth = 4; g.stroke(); g.fillRect(x0 + 216, 33, 5, 12); rrect(g, x0 + 158, 30, 44, 18, 4); g.fill();
}
function drawPage(g, page, scroll, dx) {
  const tiles = page === 'guide' ? GT : HT, y0 = scroll * 3, vis = SCH - 240;
  for (let i = 0; i < tiles.length; i++) {
    const ty0 = i * 2048, ty1 = ty0 + tiles[i].height, a = Math.max(ty0, y0), b = Math.min(ty1, y0 + vis);
    if (a < b) g.drawImage(tiles[i], 0, a - ty0, SCW, b - a, dx, 240 + (a - y0), SCW, b - a);
  }
  g.drawImage(tiles[0], 0, 0, SCW, 219, dx, 240, SCW, 219);
  g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(dx, 459, SCW, 3);
}
function drawScreen(st) {
  const g = sg;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, SCW, SCH);
  g.save(); g.beginPath(); g.rect(0, 240, SCW, SCH - 240); g.clip();
  if (st.blank < 1) {
    g.globalAlpha = 1 - st.blank;
    drawPage(g, st.page, st.scroll, st.dx);
    if (st.page2) drawPage(g, st.page2, st.scroll2, st.dx2);
    g.globalAlpha = 1;
  }
  if (st.tap) { const p = st.tap.p; g.fillStyle = `rgba(21,41,84,${(0.35 * (1 - p)).toFixed(3)})`; g.beginPath(); g.arc(st.tap.x, st.tap.y, 30 + 120 * E.out(p), 0, Math.PI * 2); g.fill(); }
  g.restore();
  drawStatus(g);
  g.fillStyle = '#ffffff'; g.fillRect(0, 72, SCW, 168); g.fillStyle = '#e3e6eb'; g.fillRect(0, 237, SCW, 3);
}
function drawURL(u) {
  const g = ug; g.fillStyle = '#ffffff'; g.fillRect(0, 0, UW, UH);
  g.drawImage(ICON_HOME, 26, 118, 100, 100);
  const x0 = 150, x1 = UW - 300, y0 = 64, hh = 208, cx = (x0 + x1) / 2, cy = y0 + hh / 2;
  rrect(g, x0, y0, x1 - x0, hh, hh / 2); g.fillStyle = u.focus ? '#ffffff' : '#eef1f6'; g.fill();
  if (u.focus) { g.lineWidth = 6; g.strokeStyle = '#1a73e8'; g.stroke(); }
  g.textBaseline = 'middle';
  if (u.text) {
    g.font = '700 96px Cairo'; g.direction = 'ltr'; g.textAlign = 'left';
    const tw = g.measureText(u.text).width, tx = cx - tw / 2;
    if (!u.focus) g.drawImage(ICON_LOCK, tx - 104, cy - 38, 76, 76);
    g.fillStyle = '#202124'; g.fillText(u.text, tx, cy + 6);
    if (u.cursor) { g.fillStyle = '#1a73e8'; g.fillRect(tx + tw + 10, cy - 54, 7, 108); }
  } else if (u.focus) {
    g.font = '500 72px Tajawal'; g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#80868b';
    g.fillText('ابحث أو اكتب عنوان ويب', cx, cy + 4);
    if (u.cursor) { g.fillStyle = '#1a73e8'; g.fillRect(x1 - 90, cy - 54, 7, 108); }
  }
  rrect(g, UW - 250, 118, 100, 100, 18); g.lineWidth = 9; g.strokeStyle = '#5f6368'; g.stroke();
  g.font = '700 56px Cairo'; g.fillStyle = '#5f6368'; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('1', UW - 200, 172);
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(UW - 75, 125 + i * 44, 9, 0, Math.PI * 2); g.fill(); }
  if (u.prog > 0 && u.prog < 1) { g.fillStyle = '#1a73e8'; g.fillRect(0, UH - 12, UW * E.out(u.prog), 12); }
  g.fillStyle = '#e3e6eb'; g.fillRect(0, UH - 3, UW, 3);
}
function typed(t, a, b, c) {
  let s = '';
  for (const [w, t0, d] of [['emtiaz', a, 0.34], ['lab', b, 0.15], ['.com', c, 0.22]]) {
    if (t < t0) return s; const n = Math.min(w.length, Math.floor((t - t0) / d * w.length) + 1); s += w.slice(0, n); if (n < w.length) return s;
  }
  return s;
}
const HK = [[T.LOGO + 0.8, T.SVC - 0.15, 0, 40], [T.SVC + 0.05, T.SVC + 1.3, 40, 1780], [T.SPC - 0.12, T.SPC + 0.3, 1780, 4200], [T.GUIDE - 0.1, T.GUIDE + 0.3, 4200, 4700],
  [T.PKG - 0.06, T.PKG - 0.05, 4700, 5330], [T.PK2 - 0.55, T.PK2 - 0.1, 5330, 5760], [T.PK3 - 0.55, T.PK3 - 0.1, 5760, 6210], [T.HOME, T.HOME + 0.8, 6210, 7020],
  [T.CRED - 0.05, T.CRED + 0.4, 7020, 2900], [T.B1 - 0.4, T.B1 - 0.05, 2900, 3300], [T.INIT - 0.05, T.INIT + 0.45, 3300, 7950], [T.CON - 0.05, T.CON + 0.4, 7950, 9350],
  [T.CTA + 0.1, T.CTA + 0.3, 9350, 0]];
function homeScroll(t) { let v = 0; for (const [a, b, f, to] of HK) { if (t >= b) v = to; else if (t > a) { v = lerp(f, to, E.inOut(inv(a, b, t))); break; } else break; } return v; }
const guideScroll = t => lerp(0, 2600, E.inOut(inv(T.GCARD + 1.0, T.PKG - 0.35, t)));
function screenState(t) {
  const s = { page: 'home', scroll: homeScroll(t), dx: 0, page2: null, scroll2: 0, dx2: 0, blank: 0, tap: null };
  if (t < T.SUBMIT + 0.05) s.blank = 1; else if (t < T.SUBMIT + 0.3) s.blank = 1 - E.out(inv(T.SUBMIT + 0.05, T.SUBMIT + 0.3, t));
  if (t >= T.CTA + 0.04 && t < T.C3 + 0.75) s.blank = t < T.C3 + 0.5 ? E.out(inv(T.CTA + 0.04, T.CTA + 0.2, t)) : 1 - E.out(inv(T.C3 + 0.5, T.C3 + 0.75, t));
  const g0 = T.GCARD + 0.45, g1 = T.GCARD + 0.8, b0 = T.PKG - 0.05, b1 = T.PKG + 0.3;
  if (t >= g0 && t < b1) {
    if (t < g1) { const p = E.inOut(inv(g0, g1, t)); s.dx = SCW * 0.3 * p; s.page2 = 'guide'; s.dx2 = -SCW * (1 - p); }
    else if (t < b0) { s.page = 'guide'; s.scroll = guideScroll(t); }
    else { const p = E.inOut(inv(b0, b1, t)); s.scroll = 5330; s.dx = -SCW * 0.3 * (1 - p); s.page2 = 'guide'; s.scroll2 = guideScroll(t); s.dx2 = SCW * p; }
  }
  const tp = T.GCARD + 0.12; if (t >= tp && t < tp + 0.4) s.tap = { x: 765, y: 240 + 3 * (5083 - 4700), p: inv(tp, tp + 0.4, t) };
  return s;
}
function urlState(t) {
  const u = { text: 'emtiazlab.com', focus: false, cursor: false, prog: 0 };
  let a = null;
  if (t < T.SUBMIT) { u.focus = true; a = [T.U1, T.U2, T.U3]; } else if (t < T.SUBMIT + 0.32) u.prog = inv(T.SUBMIT, T.SUBMIT + 0.32, t);
  if (t >= T.CTA + 0.04 && t < T.C3 + 0.36) { u.focus = true; a = [T.C1, T.C2, T.C3]; } else if (t >= T.C3 + 0.36 && t < T.C3 + 0.7) u.prog = inv(T.C3 + 0.36, T.C3 + 0.7, t);
  if (a) { u.text = typed(t, ...a); const busy = typed(t - 0.4, ...a) !== u.text; u.cursor = busy || (t * 1.6) % 1 < 0.55; }
  return u;
}

/* ---------------- phone poses ---------------- */
function mkPose(px, py, hpx, rx, ry, dim) { const D = PH * H / (2 * TANH * hpx); return { pos: camRel(cam0, px, py, D), rx, ry, dim }; }
const POSE = {
  URL: mkPose(540, 1240, 1055, -0.05, -0.14, 1), FWD: mkPose(540, 1130, 1240, -0.05, 0.16, 1), BACK: mkPose(540, 1050, 800, -0.04, 0.1, 0.12),
  BACKG: mkPose(540, 1050, 800, -0.04, -0.1, 0.22), CTA: mkPose(540, 1100, 1240, 0, 0, 1), GONE: mkPose(540, 1650, 420, 0.3, 0.6, 0),
};
let PSEG = [];
function mixPose(a, b, p) { return { pos: a.pos.clone().lerp(b.pos, p), rx: lerp(a.rx, b.rx, p), ry: lerp(a.ry, b.ry, p), dim: lerp(a.dim, b.dim, p) }; }
function phoneState(t) {
  if (t < T.CONV0 || t > T.LOGO2 + 0.8) return null;
  let cur = POSE.URL;
  for (const [a, b, name] of PSEG) { const tg = POSE[name]; if (t >= b) cur = tg; else if (t > a) { cur = mixPose(cur, tg, E.inOut(inv(a, b, t))); break; } else break; }
  const st = { pos: cur.pos.clone(), rx: cur.rx, ry: cur.ry, dim: cur.dim, s: 1 };
  st.pos.y += 0.035 * Math.sin(t * 0.9); st.ry += 0.05 * Math.sin(t * 0.55 + 1); st.rx += 0.018 * Math.sin(t * 0.7);
  if (t < T.CONV0 + 1.45) { const p = spring(t - T.CONV0, 0.95, 0.62); st.s = 0.18 + 0.82 * clamp(p, 0, 1.08); st.ry += (1 - E.out(inv(T.CONV0, T.CONV0 + 1.3, t))) * -6.2; st.pos.z -= (1 - clamp(p)) * 3; }
  st.quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(st.rx, st.ry, 0, 'YXZ'));
  st.m = new THREE.Matrix4().compose(st.pos, st.quat, V3(st.s, st.s, st.s));
  return st;
}

/* ---------------- hook: pipette, drop, floor, explosion ---------------- */
const TIP_Y = 1.85, DR = 1.25, DH = 0.31 * DR;
const dropGeo = (() => { const pts = []; for (let i = 0; i <= 64; i++) { const a = Math.PI * (1 - i / 64); pts.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * Math.pow(Math.sin(a / 2), 1.15)) * 0.26, Math.cos(a) * 0.31)); } return new THREE.LatheGeometry(pts, 64); })();
const bloodMat = new THREE.MeshPhysicalMaterial({ color: 0x9c0c17, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x3a0006, envMapIntensity: 1.8 });
const drop = new THREE.Mesh(dropGeo.clone().scale(DR, DR, DR), bloodMat); scene.add(drop);
const pipette = new THREE.Group(); scene.add(pipette);
pipette.add(new THREE.Mesh(new THREE.LatheGeometry([[0.028, 0], [0.036, 0.05], [0.05, 0.35], [0.09, 0.9], [0.12, 1.5], [0.125, 2.2], [0.125, 8]].map(([r, y]) => new THREE.Vector2(r, y)), 48),
  new THREE.MeshPhysicalMaterial({ color: 0xdfe8ff, roughness: 0.04, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 2.6, side: THREE.DoubleSide, depthWrite: false })));
pipette.add(new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.04], [0.02, 0.06], [0.03, 0.35], [0.07, 0.9], [0.1, 1.5], [0.104, 2.0], [0.001, 2.02]].map(([r, y]) => new THREE.Vector2(r, y)), 40), bloodMat));
const floorMat = new THREE.MeshStandardMaterial({ color: 0x070d22, metalness: 0.6, roughness: 0.32, transparent: true, envMapIntensity: 0.3 });
floorMat.alphaMap = (() => { const c = mkCanvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#bbb'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
floorMat.depthWrite = false;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.9; scene.add(floor);
const IMP = V3(0, -0.9, 0);
// shards
const NS = 170;
const shardGeo = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.13); s.lineTo(-0.085, -0.07); s.lineTo(0.095, -0.055); s.lineTo(0, 0.13); const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); g.center(); return g; })();
const shards = new THREE.InstancedMesh(shardGeo, new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.4, transparent: true, opacity: 0.9, side: THREE.DoubleSide }), NS);
shards.frustumCulled = false; scene.add(shards);
const SHD = []; let VC = POSE.URL.pos.clone(), URLQ = new THREE.Quaternion();
{
  const r = rng(11);
  for (let i = 0; i < NS; i++) {
    const a = r() * Math.PI * 2, el = 0.15 + r() * 1.2, sp = 2.2 + r() * 6.5;
    SHD.push({
      p0: V3((r() - 0.5) * 0.5, -0.88, (r() - 0.5) * 0.5), v: V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * 0.8 + 0.25).normalize().multiplyScalar(sp),
      k: 1.6 + r() * 0.8, g: 1.4 + r() * 1.2, axis: V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), w: 4 + r() * 10,
      q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), s: 0.5 + r() * 1.3, sx: 0.6 + r() * 0.9,
      vr: 1.6 + r() * 2.4, vth: r() * Math.PI * 2, vw: 2.2 + r() * 2.5, vh: (r() - 0.5) * 4.6, red: r() < 0.35, tl: r(),
    });
    shards.setColorAt(i, SHD[i].red ? new THREE.Color(1.0, 0.42, 0.48) : new THREE.Color(1, 1, 1));
  }
}
// particles
const NP = 1400;
const PP = [], pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3), pSize = new Float32Array(NP), pAl = new Float32Array(NP);
{
  const r = rng(23);
  for (let i = 0; i < NP; i++) {
    const type = i < 650 ? 0 : i < 1050 ? 1 : 2, a = r() * Math.PI * 2, el = (type === 1 ? 0.35 : 0.05) + r() * 1.3;
    const sp = type === 0 ? 3 + r() * 9 : type === 1 ? 1.5 + r() * 4.5 : 1 + r() * 4;
    PP.push({
      type, p0: V3((r() - 0.5) * 0.3, -0.86, (r() - 0.5) * 0.3), v: V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * 0.7 + 0.3).normalize().multiplyScalar(sp),
      k: type === 0 ? 2.6 + r() * 1.5 : 1.2 + r(), g: type === 1 ? 3 + r() * 2 : 0.6 + r(), life: type === 0 ? 0.5 + r() * 0.8 : 0.8 + r() * 0.9,
      vr: 1.4 + r() * 2.6, vth: r() * 6.28, vw: 2 + r() * 2.8, vh: (r() - 0.5) * 5, ph: r() * 6.28, tl: r(),
    });
    const c = type === 0 ? (r() < 0.6 ? [1, 0.92, 0.85] : [1, 0.45, 0.4]) : type === 1 ? [0.95, 0.12, 0.16] : (r() < 0.5 ? [1, 0.3, 0.35] : [0.8, 0.88, 1]);
    pCol.set(c, i * 3); pSize[i] = type === 0 ? 0.04 + r() * 0.06 : type === 1 ? 0.08 + r() * 0.1 : 0.05 + r() * 0.07;
  }
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1)); pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAl, 1));
const PVS = `attribute float aSize; attribute vec3 aColor; attribute float aAlpha; varying vec3 vC; varying float vA;
void main(){ vC=aColor; vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=aSize*(1000.0/-mv.z); gl_Position=projectionMatrix*mv; }`;
const PFS = `varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0; float a=clamp(1.0-r,0.0,1.0); a=a*a*(0.6+0.4*a); gl_FragColor=vec4(vC, a*vA); }`;
const pts = new THREE.Points(pGeo, new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
pts.frustumCulled = false; pts.renderOrder = 50; scene.add(pts);
// crown splash
const NC = 26;
const crown = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), bloodMat, NC + 1); crown.frustumCulled = false; scene.add(crown);
// rings + flare
const ringGeo = new THREE.RingGeometry(0.93, 1.0, 96);
const ringMat = (c = 0xffd6da) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
const fr1 = new THREE.Mesh(ringGeo, ringMat()), fr2 = new THREE.Mesh(ringGeo, ringMat(0xff6b74)), vring = new THREE.Mesh(ringGeo, ringMat(0xffe4e6));
for (const m of [fr1, fr2]) { m.rotation.x = -Math.PI / 2; m.position.set(0, -0.885, 0); m.renderOrder = 40; scene.add(m); }
vring.renderOrder = 41; scene.add(vring);
function glowTex(stops, w = 256, h = 256, streak = false) {
  const c = mkCanvas(w, h), g = c.getContext('2d');
  const gr = streak ? g.createLinearGradient(0, 0, w, 0) : g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (streak) { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const flareMat = new THREE.MeshBasicMaterial({ map: glowTex([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,200,205,0.85)'], [0.45, 'rgba(230,40,55,0.35)'], [1, 'rgba(120,0,10,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 });
const flare = new THREE.Mesh(PLANE, flareMat); flare.renderOrder = 60; scene.add(flare);
const streakMat = new THREE.MeshBasicMaterial({ map: glowTex([[0, 'rgba(255,60,70,0)'], [0.5, 'rgba(255,235,238,1)'], [1, 'rgba(255,60,70,0)']], 512, 64, true), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 });
const streak = new THREE.Mesh(PLANE, streakMat); streak.renderOrder = 61; scene.add(streak);
// ambient dust
const ND = 240, dGeo = new THREE.BufferGeometry(), dPos = new Float32Array(ND * 3), dBase = [], dCol = new Float32Array(ND * 3), dSz = new Float32Array(ND), dAl = new Float32Array(ND);
{ const r = rng(5); for (let i = 0; i < ND; i++) { dBase.push([(r() - 0.5) * 14, (r() - 0.5) * 16, -12 + r() * 15, r() * 6.28, 0.05 + r() * 0.12]); dCol.set(r() < 0.25 ? [1, 0.45, 0.5] : [0.75, 0.85, 1], i * 3); dSz[i] = 0.03 + r() * 0.05; dAl[i] = 0.15 + r() * 0.3; } }
dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('aColor', new THREE.BufferAttribute(dCol, 3)); dGeo.setAttribute('aSize', new THREE.BufferAttribute(dSz, 1)); dGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAl, 1));
const dust = new THREE.Points(dGeo, new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
dust.frustumCulled = false; dust.renderOrder = 45; scene.add(dust);

/* ---------------- overlay DOM (flow layouts) ---------------- */
const ov = document.getElementById('ov');
const ITEMS = [], SLOT = {};
function mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function reg(e, o) { ITEMS.push(Object.assign({ el: e, a: 'pop', x: 'fadeUp', out: 1e9, xd: 0.3 }, o)); return e; }
const txt = (cls, html, o) => reg(mk('div', 't ' + cls, html), o);
function pill(text, ic, o, cls = 'pill') { const e = mk('div', 't ' + cls); if (ic) { const im = mk('img'); im.src = ic.src; e.appendChild(im); } e.appendChild(document.createTextNode(text)); return reg(e, o); }
function slot(key, w, img) { const h = img ? Math.round(w * img.height / img.width) : w; const e = mk('div', 'slot'); e.style.width = w + 'px'; e.style.height = h + 'px'; SLOT[key] = e; return e; }
function row(kids, gap = 22) { const e = mk('div', 'row'); e.style.gap = gap + 'px'; kids.forEach(k => e.appendChild(k)); return e; }
function col(kids, gap = 8) { const e = mk('div', 'col'); e.style.gap = gap + 'px'; kids.forEach(k => e.appendChild(k)); return e; }
function flow(kids, { top = 250, h = 1420, gap = 32, justify = 'center' } = {}) { const e = mk('div', 'flow'); Object.assign(e.style, { top: top + 'px', height: h + 'px', gap: gap + 'px', justifyContent: justify }); kids.forEach(k => e.appendChild(k)); ov.appendChild(e); return e; }

// custom card images
const ICON_USERS = await icon('users', '#152954', 2);
const ELDER = (() => {
  const c = mkCanvas(1140, 1290), g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1140, 1290);
  g.save(); rrect(g, 36, 36, 1068, 740, 56); g.clip();
  const gr = g.createLinearGradient(0, 36, 0, 776); gr.addColorStop(0, '#20386b'); gr.addColorStop(1, '#0d1a3d'); g.fillStyle = gr; g.fillRect(36, 36, 1068, 740);
  g.strokeStyle = '#d0303a'; g.lineWidth = 12; g.beginPath(); g.arc(330, 420, 230, Math.PI * 0.62, Math.PI * 2.2); g.stroke();
  for (const [x, y, r] of [[520, 225, 16], [562, 280, 12], [588, 345, 9], [598, 410, 7]]) { g.fillStyle = '#e03a44'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(330, 420, 150, 0, Math.PI * 2); g.fill();
  g.drawImage(ICON_USERS, 330 - 95, 420 - 95, 190, 190);
  g.fillStyle = '#ffffff'; g.font = '900 96px Cairo'; g.textAlign = 'right'; g.direction = 'rtl'; g.textBaseline = 'middle';
  g.fillText('باقة', 1050, 300); g.fillText('كبار السن', 1050, 430);
  g.fillStyle = '#e03a44'; rrect(g, 790, 520, 260, 14, 7); g.fill();
  g.restore();
  g.fillStyle = '#152954'; g.font = '800 54px Cairo'; g.textAlign = 'right'; g.direction = 'rtl'; g.textBaseline = 'middle'; g.fillText('باقة كبار السن', 1080, 880);
  g.fillStyle = '#6b7280'; g.font = '500 40px Tajawal'; g.fillText('التفاصيل بالتواصل مع الإدارة', 1080, 975);
  rrect(g, 54, 1068, 1032, 140, 70); g.fillStyle = '#152954'; g.fill();
  g.fillStyle = '#ffffff'; g.font = '700 46px Cairo'; g.textAlign = 'center'; g.fillText('عرض التفاصيل  ‹', 570, 1140);
  return c;
})();
const SOCIAL = (() => { const i = IMG.social_row, c = mkCanvas(i.width, i.height - 16); c.getContext('2d').drawImage(i, 0, -16); return c; })();
const LOGO2 = (() => { const c = mkCanvas(760, 760), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 760, 760); g.drawImage(IMG.site_logo, 30, 30, 700, 700); return c; })();

const IC = {
  help: await icon('circle-help', '#a51e27', 2.4), prep: await icon('clipboard-check', '#a51e27', 2.4),
  phoneW: await icon('phone', '#a51e27', 2.4), globe: await icon('globe', '#a51e27', 2.4), pin: await icon('map-pin', '#a51e27', 2.4),
};

// hook
flow([row([txt('hook', 'نقطة…', { in: WS(0), out: T.DETACH - 0.05, x: 'fade', xd: 0.22 }), txt('hook', 'واحدة…', { in: WS(1), out: T.DETACH - 0.05, x: 'fade', xd: 0.22 })], 34)], { top: 760, h: 260 });
flow([row([txt('hook2', 'بتحكي', { in: WS(2), out: T.IMPACT, a: 'up', x: 'blast', bx: 0.8, by: -0.6, xd: 0.32 }), txt('hook2', 'حكاية', { in: WS(3), out: T.IMPACT, a: 'up', x: 'blast', bx: -0.8, by: -0.6, xd: 0.32 })], 26),
  txt('hook3', 'صحتك!', { in: WS(4), out: T.IMPACT, a: 'slam', x: 'blast', bx: 0, by: 0.5, xd: 0.32 })], { top: 1330, h: 340, gap: 0 });
// bridge
flow([txt('title2', 'من النهارده…', { in: WS(7), out: T.U1 - 0.3, a: 'up' }), txt('big2', 'ليها عنوان', { in: WS(9), out: T.U1 - 0.3 })], { top: 250, h: 430, gap: 10 });
// url scene
const urlBox = mk('div', 'urlbox');
urlBox.append(reg(mk('span', 't', 'emtiaz'), { in: T.U1, a: 'slam', out: T.SVC - 0.25 }), reg(mk('span', 't', 'lab'), { in: T.U2, a: 'slam', out: T.SVC - 0.25 }), reg(mk('span', 't com', '.com'), { in: T.U3, a: 'slam', out: T.SVC - 0.25 }));
const zeftaPill = pill('في زفتى', null, { in: T.ZEFTA, out: T.SVC - 0.25 });
flow([urlBox, pill('الموقع الرسمي', null, { in: T.OFFICIAL, out: T.SVC - 0.25 }, 'pill red'), slot('logo', 400, IMG.hero_logo),
  row([txt('title2', 'معمل', { in: WS(15) + 0.08, out: T.SVC - 0.25, a: 'up' }), txt('title2', 'امتياز', { in: WS(16), out: T.SVC - 0.25, a: 'up' }), txt('title2', 'للتحاليل', { in: WS(17), out: T.SVC - 0.25, a: 'up' }), txt('title2', 'الطبية', { in: WS(18), out: T.SVC - 0.25, a: 'up' })], 16),
  zeftaPill], { gap: 30 });
// services
flow([txt('label', 'خدمات المعمل', { in: T.SVC + 0.2, out: T.SPC - 0.22 }), txt('title', 'كل ما تحتاجه من الفحوصات الطبية', { in: T.SVC + 0.45, out: T.SPC - 0.22, a: 'up', fit: 960 }),
  slot('svc1', 700, IMG.svc_basic), slot('svc2', 700, IMG.svc_hormones), slot('svc3', 700, IMG.svc_micro)], { gap: 32 });
flow([txt('title', 'الخدمات المتخصصة', { in: T.SPC + 0.08, out: T.GUIDE - 0.28, a: 'up' }), slot('spc1', 820, IMG.spc_cyto), slot('spc2', 820, IMG.spc_fluids), slot('spc3', 820, IMG.spc_drugs)], { gap: 34 });
// guide
const numEl = txt('num', '<b>+</b>0', { in: T.G160, out: T.PKG - 0.25, a: 'pop' }); numEl.style.minWidth = '430px'; numEl.style.textAlign = 'center';
flow([txt('label', 'محتوى توعوي', { in: T.GCARD + 0.85, out: T.PKG - 0.25 }), slot('guide', 780, IMG.guide_card),
  row([numEl, txt('sub', 'تحليل', { in: T.GTEST, out: T.PKG - 0.25, a: 'up' })], 18),
  row([pill('يعني إيه؟', IC.help, { in: T.GQ1, out: T.PKG - 0.25 }), pill('تحضّر له إزاي؟', IC.prep, { in: T.GQ2, out: T.PKG - 0.25 })], 22)], { gap: 30 });
// packages
const grid = mk('div', 'grid'); Object.assign(grid.style, { gridTemplateColumns: '440px 440px', gap: '36px' });
grid.append(slot('pk1', 440, IMG.pkg_1), slot('pk2', 440, IMG.pkg_2), slot('pk3', 440, IMG.pkg_3), slot('pk4', 440, ELDER));
flow([txt('label', 'الباقات', { in: T.PKG + 0.15, out: T.HOME - 0.22 }), txt('title', 'باقات مصممة لاحتياجاتك', { in: T.PKG + 0.35, out: T.HOME - 0.22, a: 'up', fit: 960 }), grid], { top: 270, justify: 'flex-start', gap: 36 });
// home collection
flow([txt('label', 'راحة أكبر… وخدمة تصل إليك', { in: T.HOME + 0.15, out: T.CRED - 0.22 }), txt('title', 'خدمة سحب العينات من المنزل', { in: T.HOME + 0.35, out: T.CRED - 0.22, a: 'up', fit: 960 }),
  slot('st1', 740, IMG.step_1), slot('st2', 740, IMG.step_2), slot('st3', 740, IMG.step_3), slot('st4', 740, IMG.step_4)], { gap: 28 });
// credibility
const PILLK = 720 / IMG.doc_b2.width;
flow([slot('doc', 400, IMG.director), col([txt('name', 'د. أحمد الهوريني', { in: T.DOC + 0.35, out: T.INIT - 0.22 }), txt('role', 'مدير المعمل', { in: T.DOC + 0.55, out: T.INIT - 0.22, a: 'up' })], 6),
  slot('b1', Math.round(IMG.doc_b1.width * PILLK), IMG.doc_b1), slot('b2', 720, IMG.doc_b2), slot('b3', Math.round(IMG.doc_b3.width * PILLK), IMG.doc_b3)], { gap: 34 });
// initiative
const freeEl = txt('free', 'مجانًا', { in: T.FREE, out: T.CON - 0.22, a: 'slam', nb: true });
const freeWrap = mk('div', 'freewrap'); freeWrap.appendChild(freeEl);
flow([slot('heart', 190), pill('مبادرة معمل امتياز', null, { in: T.IPILL, out: T.CON - 0.22 }, 'pill red'), slot('orph', 500, IMG.orphans), freeWrap], { gap: 28 });
// contact
flow([txt('label', 'تواصل معنا', { in: T.CON + 0.15, out: T.CTA - 0.2 }), txt('title', 'اتصال أو واتساب… بضغطة واحدة', { in: T.CON + 0.4, out: T.CTA - 0.2, a: 'up', fit: 960 }),
  slot('cphone', 380, { width: 380, height: 740 }), slot('call', 860, IMG.btn_call), slot('wa', 860, IMG.btn_whatsapp)], { gap: 28 });
// CTA push-in
const urlBox2 = mk('div', 'urlbox'); urlBox2.style.fontSize = '0';
for (const [s, tt, cls] of [['emtiaz', T.C1, 't'], ['lab', T.C2, 't'], ['.com', T.C3, 't com']]) { const e = reg(mk('span', cls, s), { in: tt, a: 'slam', out: T.LOGO2 - 0.2 }); e.style.fontSize = '104px'; urlBox2.append(e); }
flow([pill('ادخل دلوقتي', null, { in: T.CTA + 0.4, out: T.LOGO2 - 0.2 }, 'pill red'), urlBox2], { top: 250, h: 700, gap: 30 });
// CTA end card
const sw = (s, i, red) => txt('slogan' + (red ? ' red' : ''), s, { in: T.SL[i], out: 1e9, a: 'up' });
flow([slot('logo2', 360, LOGO2), col([row([sw('تحاليلك', 0), sw('بدقة…', 1, true)], 18), row([sw('واطمئنانك', 2), sw('يبدأ', 3), sw('من', 4), sw('هنا', 5, true)], 18)], 4),
  row([pill('01141130500', IC.phoneW, { in: T.SL[1] + 0.55 }, 'pill sm ltr'), pill('emtiazlab.com', IC.globe, { in: T.SL[1] + 0.75 }, 'pill sm ltr')], 20),
  txt('small', 'زفتى – أول شارع أبو الحسايب – أمام مسجد الفخراني', { in: T.SL[2] + 0.45, a: 'up' }), slot('social', 560, SOCIAL)], { gap: 26 });

// fit long titles, read slot rects
for (const it of ITEMS) if (it.fit) { let fs = parseFloat(getComputedStyle(it.el).fontSize); while (it.el.getBoundingClientRect().width > it.fit && fs > 24) { fs -= 2; it.el.style.fontSize = fs + 'px'; } }
const SRCT = {};
for (const [k, e] of Object.entries(SLOT)) { const r = e.getBoundingClientRect(); SRCT[k] = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; }
const urlR = urlBox.getBoundingClientRect(), URL_DY = 470 - (urlR.top + urlR.height / 2);
const zR = zeftaPill.getBoundingClientRect();

POSE.CONTACT = mkPose(SRCT.cphone.cx, SRCT.cphone.cy, SRCT.cphone.h, -0.03, 0.1, 1);
PSEG = [[T.SUBMIT + 0.15, T.SUBMIT + 0.75, 'BACK'], [T.SVC - 0.05, T.SVC + 0.5, 'FWD'], [T.SVC1 - 0.4, T.SVC1 + 0.1, 'BACK'], [T.GUIDE - 0.15, T.GUIDE + 0.35, 'FWD'],
  [T.GCARD + 0.35, T.GCARD + 0.85, 'BACKG'], [T.PKG - 0.1, T.PKG + 0.4, 'FWD'], [T.PK1 - 0.4, T.PK1 + 0.1, 'BACK'], [T.HOME - 0.1, T.HOME + 0.4, 'FWD'],
  [T.ST1 - 0.4, T.ST1 + 0.1, 'BACK'], [T.CON - 0.1, T.CON + 0.45, 'CONTACT'], [T.CTA - 0.15, T.CTA + 0.35, 'CTA'], [T.LOGO2 - 0.15, T.LOGO2 + 0.7, 'GONE']];
const URLW = URL_LOCAL.clone().applyMatrix4(phoneState(T.C1).m);

// shard / ember targets on the assembled phone
{
  const st = phoneState(T.CONV1); VC = st.pos.clone(); URLQ = st.quat.clone(); const r = rng(77);
  const onPhone = () => { let x, y; if (r() < 0.6) { const per = r() * 2 * (PW + PH); if (per < PW) { x = per - PW / 2; y = PH / 2; } else if (per < PW + PH) { x = PW / 2; y = PH / 2 - (per - PW); } else if (per < 2 * PW + PH) { x = PW / 2 - (per - PW - PH); y = -PH / 2; } else { x = -PW / 2; y = -PH / 2 + (per - 2 * PW - PH); } } else { x = (r() - 0.5) * SW; y = (r() - 0.5) * SH; } return V3(x, y, PD / 2).applyMatrix4(st.m); };
  for (const d of SHD) d.tgt = onPhone();
  for (const d of PP) d.tgt = onPhone();
}

/* ---------------- cards (pop out of the screen) ---------------- */
const I = META.items;
function cardCanvas(img, rp, fill = '#ffffff') {
  const vw = img.width, vh = img.height, pad = Math.round(Math.max(vw, vh) * 0.085), cw = vw + pad * 2, ch = vh + pad * 2;
  const c = mkCanvas(cw, ch), g = c.getContext('2d');
  g.save(); g.shadowColor = 'rgba(0,4,18,0.62)'; g.shadowBlur = pad * 0.75; g.shadowOffsetY = pad * 0.3;
  rrect(g, pad + 4, pad + 4, vw - 8, vh - 8, Math.max(0, rp - 4)); g.fillStyle = fill; g.fill(); g.restore();
  g.save(); rrect(g, pad, pad, vw, vh, rp); g.clip(); g.drawImage(img, pad, pad, vw, vh); g.restore();
  return { canvas: c, pad, cw, ch, vw, vh };
}
const FS_CARD = `uniform sampler2D map; uniform float uOpacity,uSheen,uFlash; uniform vec4 uRect; varying vec2 vUv;
void main(){
  vec4 c=texture2D(map,vUv);
  vec2 q=(vUv-uRect.xy)/(uRect.zw-uRect.xy);
  float ins=step(0.0,q.x)*step(q.x,1.0)*step(0.0,q.y)*step(q.y,1.0);
  float d=(q.x*0.7+(1.0-q.y)*0.5)-(uSheen*2.0-0.5);
  float band=exp(-d*d*70.0)*ins*step(0.001,uSheen)*step(uSheen,0.999);
  gl_FragColor=vec4(c.rgb+vec3(1.0)*(band*0.38+uFlash*0.35)*ins*c.a, c.a*uOpacity);
}`;
const B = (b, dy = 0) => ({ x: b.x, y: b.y + dy, w: b.w, h: b.h });
const CARD_SPECS = [
  { k: 'logo', img: LOGO2, box: { x: 76, y: 150, w: 262, h: 262 }, rp: 110, t0: T.LOGO, t1: T.SVC - 0.15, hero: true },
  { k: 'svc1', img: IMG.svc_basic, box: B(I.svc_basic), rp: 86, t0: T.SVC1, t1: T.SPC - 0.2 },
  { k: 'svc2', img: IMG.svc_hormones, box: B(I.svc_hormones), rp: 86, t0: T.SVC2, t1: T.SPC - 0.15 },
  { k: 'svc3', img: IMG.svc_micro, box: B(I.svc_micro), rp: 86, t0: T.SVC3, t1: T.SPC - 0.1 },
  { k: 'spc1', img: IMG.spc_cyto, box: B(I.spc_cyto), rp: 86, fill: '#1f2f54', t0: T.SPC + 0.36, t1: T.GUIDE - 0.32 },
  { k: 'spc2', img: IMG.spc_fluids, box: B(I.spc_fluids), rp: 86, fill: '#1f2f54', t0: T.SPC + 0.6, t1: T.GUIDE - 0.27 },
  { k: 'spc3', img: IMG.spc_drugs, box: B(I.spc_drugs), rp: 86, fill: '#1f2f54', t0: T.SPC_W + 0.04, t1: T.GUIDE - 0.22 },
  { k: 'guide', img: IMG.guide_card, box: { x: 16, y: 4897, w: 380, h: 239 }, rp: 86, t0: T.GCARD, t1: T.PKG - 0.22, hero: true },
  { k: 'pk1', img: IMG.pkg_1, box: B(I.pkg_1), rp: 86, t0: T.PK1, t1: T.HOME - 0.3, hero: true },
  { k: 'pk2', img: IMG.pkg_2, box: B(I.pkg_2), rp: 86, t0: T.PK2, t1: T.HOME - 0.25 },
  { k: 'pk3', img: IMG.pkg_3, box: B(I.pkg_3), rp: 86, t0: T.PK3, t1: T.HOME - 0.2 },
  { k: 'pk4', img: ELDER, box: null, rp: 86, t0: T.PK4, t1: T.HOME - 0.15 },
  { k: 'st1', img: IMG.step_1, box: B(I.step_1), rp: 86, t0: T.ST1, t1: T.CRED - 0.3 },
  { k: 'st2', img: IMG.step_2, box: B(I.step_2), rp: 86, t0: T.ST2, t1: T.CRED - 0.25 },
  { k: 'st3', img: IMG.step_3, box: B(I.step_3), rp: 86, t0: T.ST3, t1: T.CRED - 0.2 },
  { k: 'st4', img: IMG.step_4, box: B(I.step_4), rp: 86, t0: T.ST4, t1: T.CRED - 0.15 },
  { k: 'doc', img: IMG.director, box: { x: 29, y: 3010, w: 354, h: 439 }, rp: 60, t0: T.DOC, t1: T.INIT - 0.3, hero: true },
  { k: 'b1', img: IMG.doc_b1, box: B(I.doc_b1), rp: 52, t0: T.B1, t1: T.INIT - 0.25 },
  { k: 'b2', img: IMG.doc_b2, box: B(I.doc_b2), rp: 52, t0: T.B2, t1: T.INIT - 0.2 },
  { k: 'b3', img: IMG.doc_b3, box: B(I.doc_b3), rp: 52, t0: T.B3, t1: T.INIT - 0.15 },
  { k: 'orph', img: IMG.orphans, box: { x: 29, y: 8105, w: 354, h: 443 }, rp: 72, t0: T.ORPH, t1: T.CON - 0.25, hero: true },
  { k: 'call', img: IMG.btn_call, box: { x: 16, y: 9735, w: 380, h: 49 }, rp: 73, fill: '#a51e27', t0: T.CALL, t1: T.CTA - 0.12 },
  { k: 'wa', img: IMG.btn_whatsapp, box: { x: 16, y: 9768, w: 380, h: 51 }, rp: 76, fill: '#2b2f4f', t0: T.WA, t1: T.CTA - 0.08, press: T.TAP },
  { k: 'logo2', img: LOGO2, box: { x: 76, y: 150, w: 262, h: 262 }, rp: 110, t0: T.LOGO2, t1: 1e9, hero: true },
  { k: 'social', img: SOCIAL, box: null, fadeIn: true, rp: 40, fill: '#2d436c', t0: T.SL[2] + 0.8, t1: 1e9 },
];
const CARDS = CARD_SPECS.map((sp, i) => {
  const cc = cardCanvas(sp.img, sp.rp, sp.fill);
  const tex = new THREE.CanvasTexture(cc.canvas); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = MAXANI; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uOpacity: { value: 1 }, uSheen: { value: 0 }, uFlash: { value: 0 }, uRect: { value: new THREE.Vector4(cc.pad / cc.cw, cc.pad / cc.ch, 1 - cc.pad / cc.cw, 1 - cc.pad / cc.ch) } }, vertexShader: VS, fragmentShader: FS_CARD, transparent: true, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(PLANE, mat); mesh.renderOrder = 100 + i; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
  const s = SRCT[sp.k], D = 7;
  return Object.assign({}, sp, { mesh, mat, cw: cc.cw, ch: cc.ch, vw: cc.vw, vh: cc.vh, cx: s.cx, cy: s.cy, D, wW: s.w / ppu(D), side: i % 2 ? 1 : -1, ph: i * 1.37, xd: 0.42 });
});
function startPose(c) {
  const vwFrac = c.vw / c.cw, vhFrac = c.vh / c.ch;
  if (c.fadeIn) { const pos = camRel(cam0, c.cx, c.cy + 120, c.D + 3); const w = c.wW * 0.7 * (c.D + 3) / c.D; return { pos, quat: cam0.quaternion.clone(), sx: w / vwFrac, sy: w / vwFrac * c.ch / c.cw }; }
  const st = phoneState(c.t0) || phoneState(T.BOOT + 1);
  const scroll = screenState(c.t0).scroll;
  let cx = SCW / 2, cy = SCH * 0.55, ew = SCW * 0.42;
  if (c.box) { cx = (c.box.x + c.box.w / 2) * 3; cy = 240 + 3 * (c.box.y + c.box.h / 2 - scroll); ew = c.box.w * 3; }
  cy = clamp(cy, 300, SCH - 100);
  const pos = V3((cx / SCW - 0.5) * SW, (0.5 - cy / SCH) * SH, PD / 2 + 0.01).applyMatrix4(st.m);
  const vw = ew / SCW * SW * st.s;
  return { pos, quat: st.quat.clone(), sx: vw / vwFrac, sy: vw / vwFrac * c.ch / c.cw };
}
for (const c of CARDS) c.start = startPose(c);
const _p = V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _qe = new THREE.Quaternion(), _tp = V3(), _fw = V3();
function phoneCenter(t) { const st = phoneState(t); return st ? st.pos : V3(0, -2, -8); }
function updCard(c, t) {
  const xEnd = c.t1 + c.xd;
  if (t < c.t0 || t > xEnd) { c.mesh.visible = false; c.live = false; return; }
  c.mesh.visible = true; c.live = true;
  const tau = t - c.t0;
  camRel(camera, c.cx, c.cy, c.D, _tp);
  const tsx = c.wW * c.cw / c.vw, tsy = tsx * c.ch / c.cw;
  const p = c.fadeIn ? E.out(clamp(tau / 0.6)) : spring(tau, 1.7, 0.62), r = E.out(clamp(tau / 0.62));
  _p.lerpVectors(c.start.pos, _tp, p);
  if (!c.fadeIn) { camera.getWorldDirection(_fw); _p.addScaledVector(_fw, -Math.sin(Math.PI * clamp(tau / 0.5)) * 0.9); }
  _q.slerpQuaternions(c.start.quat, camera.quaternion, r);
  _e.set(-(1 - r) * 0.7 + 0.02 * Math.sin(t * 1.1 + c.ph), (1 - r) * c.side * 1.3 + 0.03 * Math.sin(t * 0.8 + c.ph * 2), (1 - r) * c.side * 0.15);
  _q.multiply(_qe.setFromEuler(_e));
  let sx = lerp(c.start.sx, tsx, p), sy = lerp(c.start.sy, tsy, p), op = c.fadeIn ? clamp(tau / 0.4) : 1, flash = 0;
  if (c.press) { const u = t - c.press; if (u > 0 && u < 0.35) { const b = Math.sin(Math.PI * u / 0.35); sx *= 1 - 0.06 * b; sy *= 1 - 0.06 * b; flash = Math.max(0, 1 - u / 0.3); } }
  if (c.k === 'logo2') { const u = t - T.STING; if (u > 0 && u < 0.5) { const b = Math.sin(Math.PI * u / 0.5) * 0.06; sx *= 1 + b; sy *= 1 + b; } }
  if (t > c.t1) { const e = E.in(inv(c.t1, xEnd, t)); _p.lerp(phoneCenter(t), e); sx *= 1 - 0.88 * e; sy *= 1 - 0.88 * e; op *= 1 - sstep(0.45, 1, e); }
  c.mesh.position.copy(_p); c.mesh.quaternion.copy(_q); c.mesh.scale.set(sx, sy, 1);
  const u = c.mat.uniforms; u.uOpacity.value = op; u.uFlash.value = flash;
  u.uSheen.value = c.k === 'logo2' && t > T.STING ? clamp((t - T.STING) / 0.7) : clamp((tau - 0.3) / 0.8);
}

/* ---------------- bouncing 3D icon chips ---------------- */
const D_CHIP = 9.5;
const chipGeo = new RoundedBoxGeometry(1, 1, 0.34, 5, 0.22);
const chipMats = {
  white: new THREE.MeshPhysicalMaterial({ color: 0xf2f5fb, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.0 }),
  red: new THREE.MeshPhysicalMaterial({ color: 0xb3202c, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.0 }),
};
const iconGeo = new THREE.PlaneGeometry(0.6, 0.6);
const CHIP_SPECS = [
  ['flask-conical', 'red', 118, 640, T.SVC + 0.15, T.SVC1 - 0.1], ['microscope', 'white', 962, 760, T.SVC + 0.3, T.SVC1 - 0.1], ['test-tube-diagonal', 'white', 118, 1230, T.SVC + 0.45, T.SVC1 - 0.05], ['activity', 'red', 962, 1380, T.SVC + 0.6, T.SVC1 - 0.05],
  ['book-open-text', 'white', 118, 900, T.GUIDE + 0.1, T.GCARD + 0.4], ['search', 'red', 962, 1040, T.GUIDE + 0.25, T.GCARD + 0.45],
  ['heart-pulse', 'red', 118, 720, T.PKG + 0.15, T.PK1 - 0.1], ['baby', 'white', 962, 840, T.PKG + 0.3, T.PK1 - 0.1], ['users', 'white', 118, 1300, T.PKG + 0.45, T.PK1 - 0.05], ['shield-check', 'red', 962, 1430, T.PKG + 0.6, T.PK1 - 0.05],
  ['house', 'white', 118, 720, T.HOME + 0.1, T.ST1 - 0.1], ['truck', 'red', 962, 820, T.HOME + 0.25, T.ST1 - 0.1], ['phone', 'red', 118, 1330, T.HOME + 0.4, T.ST1 - 0.05], ['calendar-check', 'white', 962, 1400, T.HOME + 0.55, T.ST1 - 0.05],
  ['award', 'red', 150, 540, T.DOC + 0.2, T.INIT - 0.25], ['graduation-cap', 'white', 930, 640, T.DOC + 0.35, T.INIT - 0.25], ['microscope', 'white', 150, 830, T.DOC + 0.5, T.INIT - 0.2], ['dna', 'red', 930, 900, T.DOC + 0.65, T.INIT - 0.2],
  ['hand-heart', 'white', 150, 880, T.ORPH + 0.3, T.CON - 0.25], ['baby', 'red', 930, 1000, T.ORPH + 0.45, T.CON - 0.25],
  ['message-circle', 'white', 150, 640, T.CON + 0.2, T.CTA - 0.2], ['phone', 'red', 930, 720, T.CON + 0.35, T.CTA - 0.2], ['map-pin', 'white', 150, 1020, T.CON + 0.5, T.CTA - 0.15], ['globe', 'red', 930, 1100, T.CON + 0.65, T.CTA - 0.15],
];
const CHIPS = [];
for (const [i, [name, style, x, y, t0, t1]] of CHIP_SPECS.entries()) {
  const img = await icon(name, style === 'red' ? '#ffffff' : '#152954', 2.1);
  const c = mkCanvas(256, 256); c.getContext('2d').drawImage(img, 0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAXANI;
  const g = new THREE.Group(); g.add(new THREE.Mesh(chipGeo, chipMats[style]));
  const ip = new THREE.Mesh(iconGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); ip.position.z = 0.172; g.add(ip);
  g.visible = false; scene.add(g);
  CHIPS.push({ g, x, y, t0, t1, size: 130, ph: i * 0.83 });
}
function hop(tau) {
  const HS = [[0.4, 64], [0.3, 26], [0.2, 9]]; let u = tau - 0.22, prev = 0;
  if (u < 0) return { y: 0, sq: 0 };
  for (const [d, h] of HS) {
    if (u < d) { const k = u / d; let sq = -0.07 * (h / 64) * Math.sin(Math.PI * k); if (prev && k < 0.2) sq += 0.16 * (prev / 64) * (1 - k / 0.2); return { y: 4 * h * k * (1 - k), sq }; }
    u -= d; prev = h;
  }
  return { y: 0, sq: u < 0.08 ? 0.06 * (1 - u / 0.08) : 0 };
}
function updChip(c, t) {
  const xe = c.t1 + 0.32;
  if (t < c.t0 || t > xe) { c.g.visible = false; c.live = false; return; }
  c.g.visible = true; c.live = true;
  const tau = t - c.t0, sIn = spring(tau, 2.3, 0.38), sOut = t > c.t1 ? 1 - E.inBack(inv(c.t1, xe, t)) : 1, hb = hop(tau);
  camRel(camera, c.x, c.y - hb.y - 10 * Math.sin((t + c.ph) * 2.3), D_CHIP, c.g.position);
  const s = c.size / ppu(D_CHIP) * Math.max(0, sIn) * Math.max(0, sOut);
  c.g.scale.set(s * (1 + hb.sq), s * (1 - hb.sq), s);
  c.g.quaternion.copy(camera.quaternion);
  _e.set(0.25 * Math.sin(t * 1.3 + c.ph) - 0.1, (c.x < 540 ? 0.45 : -0.45) + 0.3 * Math.sin(t * 0.9 + c.ph), 0.12 * Math.sin(t * 1.1 + c.ph * 1.7) + (1 - clamp(sIn)) * 1.2);
  c.g.quaternion.multiply(_qe.setFromEuler(_e));
}

/* ---------------- specials: pin, heart, pointer, rings, bursts ---------------- */
const pinMat = new THREE.MeshPhysicalMaterial({ color: 0xc4202c, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
const pin = new THREE.Group(); { const b = new THREE.Mesh(dropGeo, pinMat); b.rotation.x = Math.PI; pin.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 1 })); h.position.set(0, 0.12, 0.17); pin.add(h); }
pin.visible = false; scene.add(pin);
const heartGeo = (() => {
  const s = new THREE.Shape().moveTo(25, 25).bezierCurveTo(25, 25, 20, 0, 0, 0).bezierCurveTo(-30, 0, -30, 35, -30, 35).bezierCurveTo(-30, 55, -10, 77, 25, 95)
    .bezierCurveTo(60, 77, 80, 55, 80, 35).bezierCurveTo(80, 35, 80, 0, 50, 0).bezierCurveTo(35, 0, 25, 25, 25, 25);
  const g = new THREE.ExtrudeGeometry(s, { depth: 16, bevelEnabled: true, bevelThickness: 9, bevelSize: 7, bevelSegments: 8, curveSegments: 32 });
  g.center(); g.rotateZ(Math.PI); g.scale(1 / 110, 1 / 110, 1 / 110); return g;
})();
const heart = new THREE.Mesh(heartGeo, new THREE.MeshPhysicalMaterial({ color: 0xc81e2c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3, emissive: 0x2a0005 }));
heart.visible = false; scene.add(heart);
const ptrImgA = await icon('pointer', '#152954', 4.2), ptrImgB = await icon('pointer', '#ffffff', 1.9);
const ptrC = mkCanvas(256, 256); { const g = ptrC.getContext('2d'); g.drawImage(ptrImgA, 0, 0, 256, 256); g.drawImage(ptrImgB, 0, 0, 256, 256); }
const ptrTex = new THREE.CanvasTexture(ptrC); ptrTex.colorSpace = THREE.SRGBColorSpace;
const pointer = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: ptrTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
pointer.renderOrder = 400; pointer.visible = false; scene.add(pointer);
const RING_EV = [];
for (const c of CARDS) if (c.hero) RING_EV.push({ t: c.t0 + 0.32, x: c.cx, y: c.cy, r0: Math.max(SRCT[c.k].w, SRCT[c.k].h) * 0.45, r1: Math.max(SRCT[c.k].w, SRCT[c.k].h) * 0.95, D: 7.4, dur: 0.7, col: 0xffffff });
RING_EV.push({ t: T.TAP, x: SRCT.wa.cx + 120, y: SRCT.wa.cy, r0: 10, r1: 150, D: 6.75, dur: 0.5, col: 0xffffff, top: true });
RING_EV.push({ t: T.STING, x: SRCT.logo2.cx, y: SRCT.logo2.cy, r0: 150, r1: 520, D: 7.4, dur: 0.9, col: 0xff8a92 });
const ringPool = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(ringGeo, ringMat()); m.material.depthTest = false; m.renderOrder = 90; m.visible = false; scene.add(m); return m; });
const NB = 360, bGeo = new THREE.BufferGeometry(), bPos = new Float32Array(NB * 3), bCol = new Float32Array(NB * 3), bSz = new Float32Array(NB), bAl = new Float32Array(NB), BP = [];
{ const r = rng(91); for (let i = 0; i < NB; i++) { BP.push({ a: r() * 6.28, sp: 160 + r() * 520, z: (r() - 0.5) * 1.5, life: 0.5 + r() * 0.7 }); bCol.set(r() < 0.55 ? [1, 0.9, 0.9] : [1, 0.25, 0.3], i * 3); bSz[i] = 0.05 + r() * 0.07; } }
bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3)); bGeo.setAttribute('aColor', new THREE.BufferAttribute(bCol, 3)); bGeo.setAttribute('aSize', new THREE.BufferAttribute(bSz, 1)); bGeo.setAttribute('aAlpha', new THREE.BufferAttribute(bAl, 1));
const bursts = new THREE.Points(bGeo, new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
bursts.frustumCulled = false; bursts.renderOrder = 95; scene.add(bursts);
const BURST_EV = [{ t: T.LOGO + 0.3, x: SRCT.logo.cx, y: SRCT.logo.cy }, { t: T.FREE + 0.05, x: 540, y: (freeWrap.getBoundingClientRect().top + freeWrap.getBoundingClientRect().bottom) / 2 }, { t: T.LOGO2 + 0.3, x: SRCT.logo2.cx, y: SRCT.logo2.cy }, { t: T.STING, x: SRCT.logo2.cx, y: SRCT.logo2.cy }];
const HEART_BEATS = []; for (let tb = T.INIT + 0.25; tb < T.CON - 0.3; tb += 0.86) HEART_BEATS.push(tb);
const beatEnv = (t, list) => { let v = 0; for (const b of list) { const u = t - b; if (u > -0.05 && u < 0.6) v = Math.max(v, Math.exp(-Math.pow((u - 0.03) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((u - 0.25) / 0.06, 2))); } return v; };
const HOOK_BEATS = [WS(0), WS(1)];

/* ---------------- per-frame updates ---------------- */
const _M = new THREE.Matrix4(), _P = V3(), _Q = new THREE.Quaternion(), _S = V3(), _V = V3();
function updCamera(t) {
  const pos = V3(0, 0, 13), look = V3(0, 0.6, 0);
  if (t < T.CAMH) {
    const zH = t < T.IMPACT ? lerp(9.7, 9.0, E.inOut(inv(0, T.IMPACT, t))) : 9.0, k = E.inOut(inv(T.IMPACT + 0.5, T.CAMH, t));
    pos.set(0, 0.22, zH).lerp(V3(0, 0, 13), k); look.set(0, 0.22, 0).lerp(V3(0, 0.6, 0), k);
  }
  pos.x += 0.08 * Math.sin(t * 0.21); pos.y += 0.05 * Math.sin(t * 0.17);
  const sh = t > T.IMPACT ? 0.16 * Math.exp(-5.5 * (t - T.IMPACT)) : 0;
  pos.x += sh * Math.sin(t * 91.7); pos.y += sh * Math.cos(t * 77.3);
  if (t > T.CTA) {
    const k = E.inOut(inv(T.CTA + 0.1, T.C1 - 0.15, t)) * (1 - E.inOut(inv(T.LOGO2 - 0.25, T.LOGO2 + 0.45, t)));
    const dy = (1180 - 960) / ppu(6.2), dx = 0;
    pos.lerp(V3(URLW.x + dx, URLW.y + dy, URLW.z + 6.2), k); look.lerp(V3(URLW.x + dx, URLW.y + dy, URLW.z), k);
  }
  camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld();
}
function updHook(t) {
  // pipette
  const pin_ = t < 0.6 ? (1 - E.out(inv(0, 0.55, t))) * 3 : t > T.DETACH + 0.25 ? E.in(inv(T.DETACH + 0.25, T.DETACH + 1.1, t)) * 4.5 : 0;
  pipette.visible = t < T.DETACH + 1.2; pipette.position.set(0, TIP_Y + pin_, 0);
  // drop
  let vis = t < T.IMPACT, y, sxz = 1, sy = 1;
  const grow = 0.2 + 0.8 * E.out(inv(0.1, 0.62, t));
  if (t < T.DETACH) {
    const bt = beatEnv(t, HOOK_BEATS) * 0.09, wob = t > 0.6 ? 0.04 * Math.sin(2 * Math.PI * 3.2 * (t - 0.6)) * Math.exp(-1.5 * (t - 0.6)) : 0;
    const neck = sstep(T.DETACH - 0.6, T.DETACH, t) * 0.22;
    sxz = grow * (1 + bt * 0.6 - neck * 0.25); sy = grow * (1 + bt + wob + neck);
    y = TIP_Y + pin_ - DH * sy + 0.02;
  } else {
    const tau = t - T.DETACH, ti = T.IMPACT - T.DETACH, y0 = TIP_Y - DH + 0.02, dist = y0 - (-0.9 + DH * 1.12), v0 = 0.3, g = 2 * (dist - v0 * ti) / (ti * ti);
    y = y0 - v0 * tau - 0.5 * g * tau * tau; const osc = 0.05 * Math.sin(2 * Math.PI * 4 * tau) * Math.exp(-2 * tau);
    sxz = 0.94 - osc; sy = 1.12 + osc;
  }
  drop.visible = vis; if (vis) { drop.position.set(0, y, 0); drop.scale.set(sxz, sy, sxz); drop.rotation.y = t * 0.6; }
  // light
  const imp = t - T.IMPACT;
  if (t < T.IMPACT) { redL.position.set(0.3, (y ?? 0) + 0.1, 0.8); redL.intensity = (6 + 40 * sstep(T.DETACH, T.IMPACT, t)) * grow; }
  else { redL.position.set(0, -0.5, 0.8); redL.intensity = imp < 3 ? 160 * Math.exp(-6 * imp) + 4 * Math.exp(-imp) : 0; }
  // floor
  floor.visible = t < T.CONV0 + 0.05; floorMat.opacity = 1 - sstep(T.VORTEX0 + 0.05, T.CONV0 - 0.05, t);
  // rings / flare
  const ring = (m, t0, dur, smax, omax) => { const u = inv(t0, t0 + dur, t); m.visible = t > t0 && u < 1; if (m.visible) { const s = 0.2 + smax * E.out(u); m.scale.set(s, s, s); m.material.opacity = omax * (1 - u); } };
  ring(fr1, T.IMPACT, 0.9, 7, 0.9); ring(fr2, T.IMPACT + 0.09, 1.1, 5, 0.7); ring(vring, T.IMPACT, 0.55, 9, 0.55);
  vring.position.set(0, -0.6, 0.2); vring.quaternion.copy(camera.quaternion);
  const fa = imp > 0 && imp < 1.0 ? (imp < 0.05 ? imp / 0.05 : Math.exp(-4 * (imp - 0.05))) : 0;
  flare.visible = streak.visible = fa > 0.001;
  if (flare.visible) {
    flare.position.set(0, -0.75, 0.3); flare.quaternion.copy(camera.quaternion); const fs = 2.2 + 2.5 * fa; flare.scale.set(fs, fs, 1); flareMat.opacity = fa;
    streak.position.copy(flare.position); streak.quaternion.copy(camera.quaternion); streak.scale.set(9 * (0.6 + 0.4 * fa), 0.35, 1); streakMat.opacity = fa * 0.9;
  }
  // background
  const U = bgMat.uniforms; U.uT.value = t;
  U.uDark.value = t < T.IMPACT ? 0.82 : 0.82 * (1 - sstep(T.IMPACT + 0.3, T.CONV0 + 0.15, t));
  U.uFlash.value = imp > 0 && imp < 0.35 ? Math.exp(-imp * 14) * 0.85 : 0;
  U.uRed.value = imp > 0 ? 0.9 * Math.exp(-imp * 1.6) : 0.12 * beatEnv(t, HOOK_BEATS);
  U.uPulse.value = beatEnv(t, HOOK_BEATS) * 0.6 + beatEnv(t, HEART_BEATS) * 0.45;
  // crown splash
  const tc = t - T.IMPACT; crown.visible = tc > 0 && tc < 1.1;
  if (crown.visible) {
    for (let i = 0; i < NC; i++) {
      const a = i / NC * Math.PI * 2 + 0.1 * Math.sin(i * 7), sp = 1.1 + 0.35 * Math.sin(i * 3.1), vy = 2.4 + 0.5 * Math.cos(i * 5.3);
      const yy = -0.9 + vy * tc - 0.5 * 7.5 * tc * tc, s = yy < -0.92 ? 0 : 0.05 * (1 + 0.4 * Math.sin(i * 2.2)) * clamp(1 - (tc - 0.7) / 0.4);
      crown.setMatrixAt(i, _M.compose(_P.set(Math.cos(a) * (0.16 + sp * tc), Math.max(yy, -0.92), Math.sin(a) * (0.16 + sp * tc)), _Q.identity(), _S.set(s, s * 1.3, s)));
    }
    const jt = tc - 0.18; let js = 0, jy = -0.9; if (jt > 0) { jy = -0.9 + 3.2 * jt - 4.5 * jt * jt; js = jy < -0.9 ? 0 : 0.08 * clamp(1 - (jt - 0.5) / 0.25); }
    crown.setMatrixAt(NC, _M.compose(_P.set(0, jy, 0), _Q.identity(), _S.set(js * 0.8, js * 1.6, js * 0.8)));
    crown.instanceMatrix.needsUpdate = true;
  }
}
function updShards(t) {
  const tau = t - T.IMPACT;
  shards.visible = tau > 0 && t < T.CONV1 + 0.15; if (!shards.visible) return;
  const wv = sstep(T.VORTEX0, T.VORTEX0 + 0.9, t), tv = t - T.VORTEX0;
  for (let i = 0; i < NS; i++) {
    const d = SHD[i], e = 1 - Math.exp(-d.k * tau);
    _P.copy(d.p0).addScaledVector(d.v, e / d.k); _P.y = Math.max(-0.88, _P.y - d.g * (tau / d.k - e / (d.k * d.k)));
    if (wv > 0) { const rad = lerp(d.vr, 1.4, sstep(0, 2.2, tv)), th = d.vth + d.vw * tv + 1.2 * tv * tv; _V.set(VC.x + Math.cos(th) * rad, VC.y + d.vh * (1 - 0.5 * sstep(0, 2, tv)), VC.z + Math.sin(th) * rad); _P.lerp(_V, wv); }
    const ci = E.inOut(inv(T.CONV0 + d.tl * 0.35, T.CONV1 - 0.3 + d.tl * 0.3, t));
    if (ci > 0) _P.lerp(d.tgt, ci);
    _Q.setFromAxisAngle(d.axis, d.w * (1 - Math.exp(-1.2 * tau)) / 1.2 + 0.8 * tau).multiply(d.q0); if (ci > 0) _Q.slerp(URLQ, ci);
    const sc = d.s * (1 - sstep(T.CONV1 - 0.35 + d.tl * 0.3, T.CONV1 + 0.1, t)) * (0.4 + 0.6 * clamp(tau / 0.08));
    shards.setMatrixAt(i, _M.compose(_P, _Q, _S.set(sc * d.sx, sc, sc)));
  }
  shards.instanceMatrix.needsUpdate = true;
}
function updParticles(t) {
  const tau = t - T.IMPACT;
  pts.visible = tau > 0 && t < T.CONV1 + 0.35; if (!pts.visible) return;
  const wv = sstep(T.VORTEX0, T.VORTEX0 + 0.9, t), tv = t - T.VORTEX0;
  for (let i = 0; i < NP; i++) {
    const d = PP[i], e = 1 - Math.exp(-d.k * tau);
    let x = d.p0.x + d.v.x * e / d.k, y = Math.max(-0.89, d.p0.y + d.v.y * e / d.k - d.g * (tau / d.k - e / (d.k * d.k))), z = d.p0.z + d.v.z * e / d.k, a;
    if (d.type < 2) a = Math.pow(clamp(1 - tau / d.life), 1.6);
    else {
      a = clamp(tau / 0.1) * (0.55 + 0.45 * Math.sin(t * 9 + d.ph));
      if (wv > 0) { const rad = lerp(d.vr, 1.2, sstep(0, 2.2, tv)), th = d.vth + d.vw * tv + 1.3 * tv * tv; x = lerp(x, VC.x + Math.cos(th) * rad, wv); y = lerp(y, VC.y + d.vh * (1 - 0.5 * sstep(0, 2, tv)), wv); z = lerp(z, VC.z + Math.sin(th) * rad, wv); }
      const ci = E.inOut(inv(T.CONV0 + d.tl * 0.35, T.CONV1 - 0.3 + d.tl * 0.3, t));
      if (ci > 0) { x = lerp(x, d.tgt.x, ci); y = lerp(y, d.tgt.y, ci); z = lerp(z, d.tgt.z, ci); a *= 1 - sstep(T.CONV1 - 0.1, T.CONV1 + 0.3, t); }
    }
    pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pAl[i] = a;
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aAlpha.needsUpdate = true;
}
let scrKey = '', urlKey = '';
function updPhone(t) {
  const st = phoneState(t);
  phone.visible = !!st; if (!st) return null;
  phone.position.copy(st.pos); phone.quaternion.copy(st.quat); phone.scale.setScalar(st.s);
  const boot = t < T.CON ? E.out(inv(T.BOOT, T.BOOT + 0.3, t)) : 1;
  screenMat.uniforms.uBright.value = urlMat.uniforms.uBright.value = st.dim;
  screenMat.uniforms.uBoot.value = urlMat.uniforms.uBoot.value = boot;
  const fl = Math.exp(-Math.pow((t - T.BOOT - 0.03) / 0.12, 2));
  bodyMat.emissive.setRGB(0.55 * fl, 0.05 * fl, 0.08 * fl);
  sheenMat.uniforms.uPos.value = 0.35 + 0.35 * Math.sin(t * 0.33) + st.ry * 0.8; sheenMat.uniforms.uAmt.value = 0.1 * Math.max(0.3, st.dim);
  const ss = screenState(t), k1 = JSON.stringify([ss.page, ss.scroll.toFixed(1), ss.dx.toFixed(0), ss.page2, ss.scroll2.toFixed(1), ss.dx2.toFixed(0), ss.blank.toFixed(3), ss.tap && ss.tap.p.toFixed(3)]);
  if (k1 !== scrKey) { drawScreen(ss); scrTex.needsUpdate = true; scrKey = k1; }
  const us = urlState(t), k2 = JSON.stringify(us);
  if (k2 !== urlKey) { drawURL(us); urlTex.needsUpdate = true; urlKey = k2; }
  return st;
}
function updSpecials(t) {
  // map pin next to the "في زفتى" pill
  const pu = t - T.ZEFTA;
  pin.visible = pu > 0 && t < T.SVC - 0.1;
  if (pin.visible) {
    const sIn = spring(pu, 2.2, 0.4), out = t > T.SVC - 0.4 ? 1 - E.inBack(inv(T.SVC - 0.4, T.SVC - 0.1, t)) : 1;
    camRel(camera, zR.right + 62, (zR.top + zR.bottom) / 2, 6.8, pin.position);
    const s = 96 / (0.62 * ppu(6.8)) * Math.max(0, out) * clamp(sIn * 1.2); pin.scale.set(s, s, s);
    pin.quaternion.copy(camera.quaternion); pin.quaternion.multiply(_qe.setFromEuler(_e.set(0.1, 0.5 * Math.sin(t * 2.2), 0)));
  }
  // heart
  const hu = t - T.INIT;
  heart.visible = hu > 0 && t < T.CON - 0.1;
  if (heart.visible) {
    const sIn = spring(hu, 2, 0.4), out = t > T.CON - 0.4 ? 1 - E.inBack(inv(T.CON - 0.4, T.CON - 0.1, t)) : 1, bt = beatEnv(t, HEART_BEATS);
    camRel(camera, SRCT.heart.cx, SRCT.heart.cy, 6.8, heart.position);
    const s = SRCT.heart.w / ppu(6.8) * 1.02 * Math.max(0, sIn) * Math.max(0, out) * (1 + 0.1 * bt); heart.scale.set(s, s, s);
    heart.quaternion.copy(camera.quaternion); heart.quaternion.multiply(_qe.setFromEuler(_e.set(0.08 * Math.sin(t * 1.2), 0.5 * Math.sin(t * 1.1), 0)));
    heart.material.emissive.setRGB(0.16 + 0.5 * bt, 0.01, 0.03);
  }
  // pointer tap on the WhatsApp button
  const qu = t - (T.TAP - 0.55);
  pointer.visible = qu > 0 && t < T.TAP + 0.75;
  if (pointer.visible) {
    const tx = SRCT.wa.cx + 120, ty = SRCT.wa.cy + 40, k = E.out(clamp(qu / 0.5)), away = E.in(inv(T.TAP + 0.35, T.TAP + 0.75, t));
    const px = lerp(1010, tx, k) + away * 200, py = lerp(1880, ty, k) + away * 260;
    const press = Math.sin(Math.PI * inv(T.TAP - 0.04, T.TAP + 0.2, t));
    camRel(camera, px + 30, py + 50, 6.6, pointer.position);
    const s = 150 / ppu(6.6) * (1 - 0.15 * press); pointer.scale.set(s, s, 1); pointer.quaternion.copy(camera.quaternion);
    pointer.material.opacity = 1 - away;
  }
  // rings
  let ri = 0; for (const m of ringPool) m.visible = false;
  for (const ev of RING_EV) {
    const u = (t - ev.t) / ev.dur; if (u <= 0 || u >= 1 || ri >= ringPool.length) continue;
    const m = ringPool[ri++]; m.visible = true; camRel(camera, ev.x, ev.y, ev.D, m.position); m.quaternion.copy(camera.quaternion);
    const rr = lerp(ev.r0, ev.r1, E.out(u)) / ppu(ev.D); m.scale.set(rr, rr, 1); m.material.color.setHex(ev.col); m.material.opacity = 0.8 * (1 - u); m.renderOrder = ev.top ? 300 : 90;
  }
  // sparkle bursts
  let any = false;
  for (let i = 0; i < NB; i++) bAl[i] = 0;
  for (const [j, ev] of BURST_EV.entries()) {
    const u = t - ev.t; if (u < 0 || u > 1.3) continue; any = true;
    for (let i = (j % 3) * 120; i < (j % 3) * 120 + 120; i++) {
      const d = BP[i], k = 1 - Math.exp(-3.2 * u), r = d.sp * k;
      camRel(camera, ev.x + Math.cos(d.a) * r, ev.y + Math.sin(d.a) * r + 60 * u * u, 7.2 + d.z, _V);
      bPos[i * 3] = _V.x; bPos[i * 3 + 1] = _V.y; bPos[i * 3 + 2] = _V.z; bAl[i] = Math.pow(clamp(1 - u / d.life), 1.4);
    }
  }
  bursts.visible = any; if (any) { bGeo.attributes.position.needsUpdate = true; bGeo.attributes.aAlpha.needsUpdate = true; }
}
function updDust(t) {
  for (let i = 0; i < ND; i++) {
    const [x, y, z, ph, sp] = dBase[i]; let yy = y + t * sp; yy = ((yy + 8) % 16 + 16) % 16 - 8;
    dPos[i * 3] = x + 0.3 * Math.sin(t * 0.4 + ph); dPos[i * 3 + 1] = yy; dPos[i * 3 + 2] = z;
  }
  dGeo.attributes.position.needsUpdate = true;
  dust.material.opacity = 1;
}
function animItem(it, t) {
  const el = it.el, xd = it.xd;
  if (t < it.in || t > it.out + xd) { if (it.vis !== false) { el.style.visibility = 'hidden'; it.vis = false; } it.o = 0; return; }
  const tau = t - it.in; let x = 0, y = 0, s = 1, o = 1, b = 0;
  switch (it.a) {
    case 'pop': { const p = spring(tau, 2.4, 0.5); s = 0.35 + 0.65 * p; y = (1 - Math.min(1, p)) * 26; o = clamp(tau / 0.1); b = (1 - clamp(tau / 0.16)) * 9; break; }
    case 'up': { const p = E.outExpo(clamp(tau / 0.55)); y = (1 - p) * 56; o = clamp(tau / 0.22); b = (1 - clamp(tau / 0.28)) * 8; break; }
    case 'slam': { const p = spring(tau, 2.9, 0.42); s = 2.3 - 1.3 * p; o = clamp(tau / 0.05); b = (1 - clamp(tau / 0.12)) * 12; break; }
    case 'fade': o = E.out(clamp(tau / 0.35)); break;
  }
  if (t > it.out) {
    const e = E.in(inv(it.out, it.out + xd, t));
    if (it.x === 'blast') { o *= 1 - e; s *= 1 + 0.9 * e; b += 16 * e; x += (it.bx || 0) * 160 * e; y += (it.by ?? -0.4) * 120 * e; }
    else if (it.x === 'fade') o *= 1 - e;
    else { o *= 1 - e; y -= 40 * e; b += 6 * e; }
  }
  if (it.vis !== true) { el.style.visibility = 'visible'; it.vis = true; }
  it.o = o; it.settled = tau > 0.7 && t < it.out;
  el.style.opacity = o.toFixed(3);
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  el.style.filter = b > 0.05 && !it.nb ? `blur(${b.toFixed(2)}px)` : 'none';
}
let numLast = -1;
function updDOM(t) {
  for (const it of ITEMS) animItem(it, t);
  const k = E.inOut(inv(T.SHRINK0, T.SHRINK1, t));
  urlBox.style.transform = `translate(0px,${(URL_DY * (1 - k)).toFixed(1)}px) scale(${lerp(1.55, 1, k).toFixed(4)})`;
  const nv = Math.round(160 * E.out(inv(T.G160, T.G160E, t)));
  if (nv !== numLast) { numEl.innerHTML = `<b>+</b>${nv}`; numLast = nv; }
  const sh = inv(T.FREE + 0.35, T.FREE + 1.25, t);
  freeEl.style.backgroundPosition = `${lerp(100, 0, sh).toFixed(1)}% 0`;
}
function renderAt(t) {
  updCamera(t); updHook(t); updShards(t); updParticles(t);
  updPhone(t);
  for (const c of CARDS) updCard(c, t);
  for (const c of CHIPS) updChip(c, t);
  updSpecials(t); updDust(t); updDOM(t);
  renderer.render(scene, camera);
}

/* ---------------- QC: on-screen boxes ---------------- */
const _c = [V3(), V3(), V3(), V3()];
function projRect(mesh, hw, hh) {
  mesh.updateMatrixWorld();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].forEach(([a, b], i) => { const v = _c[i].set(a, b, 0).applyMatrix4(mesh.matrixWorld).project(camera); const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); });
  return { x0, y0, x1, y1 };
}
function layoutBoxes() {
  const out = [];
  for (const [i, it] of ITEMS.entries()) {
    if (!it.vis || it.o < 0.05) continue;
    const r = it.el.getBoundingClientRect(); if (r.width < 2) continue;
    out.push({ id: 't' + i + ':' + it.el.textContent.slice(0, 18), kind: 'text', x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, settled: !!it.settled });
  }
  for (const c of CARDS) if (c.live && c.mat.uniforms.uOpacity.value > 0.05) out.push(Object.assign({ id: 'card:' + c.k, kind: 'card', settled: (window.__t - c.t0) > 1.0 && window.__t < c.t1 }, projRect(c.mesh, 0.5 * c.vw / c.cw, 0.5 * c.vh / c.ch)));
  for (const [i, c] of CHIPS.entries()) if (c.live) out.push(Object.assign({ id: 'chip' + i, kind: 'decor', settled: true }, projRect(c.g, 0.5, 0.5)));
  if (heart.visible) out.push(Object.assign({ id: 'heart', kind: 'decor', settled: true }, projRect(heart, 0.55, 0.5)));
  if (pin.visible) out.push(Object.assign({ id: 'pin', kind: 'decor', settled: true }, projRect(pin, 0.2, 0.3)));
  const st = phoneState(window.__t);
  if (st && st.dim > 0.6) out.push(Object.assign({ id: 'phone', kind: 'phone', settled: true }, projRect(screen, SW / 2, SH / 2)));
  return out;
}

/* ---------------- SFX cue sheet (consumed by the audio mixer) ---------------- */
const SFX = [];
const cue = (t, type, o = {}) => SFX.push(Object.assign({ t: +t.toFixed(3), type }, o));
cue(0.0, 'swell', { dur: 0.6 }); cue(0.22, 'ting'); HOOK_BEATS.forEach(b => cue(b, 'beat'));
cue(T.DETACH, 'drip'); cue(T.DETACH + 0.15, 'riser', { dur: T.IMPACT - T.DETACH - 0.15 }); cue(T.IMPACT, 'impact'); cue(T.IMPACT + 0.04, 'glass');
cue(T.VORTEX0 - 0.1, 'swirl', { dur: T.CONV1 - T.VORTEX0 + 0.1 }); cue(T.CONV1 - 0.12, 'assemble'); cue(T.BOOT, 'boot');
const typeCues = (a, b, c) => { for (const [w, t0, d] of [['emtiaz', a, 0.34], ['lab', b, 0.15], ['.com', c, 0.22]]) for (let i = 0; i < w.length; i++) cue(t0 + i * d / w.length, 'key'); };
typeCues(T.U1, T.U2, T.U3); typeCues(T.C1, T.C2, T.C3);
cue(T.U1, 'slam', { g: 0.8 }); cue(T.U2, 'slam', { g: 0.85 }); cue(T.U3, 'slam', { g: 1 }); cue(T.SUBMIT, 'enter'); cue(T.C3 + 0.36, 'enter');
for (const [a, b] of HK) if (b - a > 0.05) cue(a, 'swipe', { dur: b - a });
cue(T.GCARD + 0.12, 'tap', { g: 0.6 }); cue(T.GCARD + 0.45, 'swipe', { dur: 0.35 }); cue(T.PKG - 0.05, 'swipe', { dur: 0.35 });
for (const c of CARDS) { cue(c.t0, c.hero ? 'pophero' : 'pop'); if (c.t1 < 900) cue(c.t1, 'suck', { g: 0.5 }); }
for (const c of CHIPS) { cue(c.t0, 'chip'); cue(c.t0 + 0.22 + 0.4, 'bounce', { g: 0.5 }); cue(c.t0 + 0.22 + 0.7, 'bounce', { g: 0.3 }); }
for (const it of ITEMS) { if (it.in < 1e8 && it.in > 0.5) cue(it.in, it.a === 'slam' ? 'hit' : 'tick', { g: it.a === 'slam' ? 0.7 : 0.35 }); }
for (let i = 0; i < 12; i++) cue(lerp(T.G160, T.G160E, E.out(i / 11)), 'count');
cue(T.ZEFTA, 'pin'); HEART_BEATS.forEach(b => cue(b, 'heart')); cue(T.FREE + 0.35, 'shimmer'); cue(T.TAP, 'click');
for (const [a, b, n] of PSEG) cue(a, 'whoosh', { dur: b - a, g: n === 'GONE' ? 0.9 : 0.45 });
cue(T.CTA + 0.1, 'pushin', { dur: T.C1 - T.CTA - 0.25 }); cue(T.LOGO2 - 0.25, 'pullback', { dur: 0.7 }); cue(T.LOGO2 + 0.3, 'logo'); cue(T.STING, 'sting');
SFX.sort((a, b) => a.t - b.t);

window.T = T; window.SFX = SFX; window.layoutBoxes = layoutBoxes;
// handles for the static cover page (cover.html / cover.js)
window.__S = { THREE, scene, camera, cam0, renderer, phone, CARDS, CHIPS, pin, heart, pointer, bgMat, screenMat, urlMat, scrTex, urlTex, drawScreen, drawURL, mkPose, camRel, ppu, ov, ITEMS, icon, mkCanvas, rrect, cardCanvas, redL, keyL, dust, bursts, flare, streak, drop, pipette, floor, sheenMat, bodyMat, W, H, PW, PH, PD, SW, SH, SCW, SCH, V3, IMG, LOGO2, ringGeo, chipGeo, chipMats, iconGeo, D_CHIP, E, clamp, lerp, PLANE, VS, FS_CARD, MAXANI, dropGeo, pinMat, glowTex, T };
window.renderAt = t => { window.__t = t; renderAt(t); };
renderAt(0.0);
window.READY = true;
