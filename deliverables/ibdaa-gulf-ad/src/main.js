// إبداع بيتحرك — Gulf dialects ad. Deterministic timeline: window.seek(t) draws frame at t seconds.
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
const P = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  out: p => 1 - Math.pow(1 - p, 3), in: p => p * p * p,
  io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  expo: p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p),
  back: p => { const c = 1.9, c3 = c + 1; return 1 + c3 * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  elastic: p => p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - .75) * (2 * Math.PI / 3)) + 1,
};
const bell = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const decay = (t, t0, d = .3) => t < t0 ? 0 : Math.exp(-(t - t0) / d) * (t - t0 < 2 ? 1 : 0);
function el(tag, cls, parent, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
const NS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function tf(e, { x = 0, y = 0, s = 1, sx, sy, r = 0, o = 1, ry = 0, rx = 0 } = {}) {
  e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)` + (ry || rx ? ` perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg)` : '') + ` rotate(${r.toFixed(2)}deg) scale(${(sx ?? s).toFixed(4)},${(sy ?? s).toFixed(4)})`;
  e.style.opacity = clamp(o).toFixed(3);
}
function box(e, x, y, w, h) { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); }
function mix(c1, c2, p) { const a = [1, 3, 5].map(i => parseInt(c1.substr(i, 2), 16)), b = [1, 3, 5].map(i => parseInt(c2.substr(i, 2), 16)); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], p))).join(',')})`; }
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const CUES = []; const cue = (t, type, g = 1) => CUES.push([+t.toFixed(3), type, g]); window.CUES = CUES;
const env = t => ENV[clamp(Math.floor(t * 30), 0, ENV.length - 1)] || 0;

const ORANGE2 = '#E5470F', ORANGE = '#FF5A20', TEAL = '#13C2B5', INK = '#161514', WHITE = '#FFFDF8', PAPER = '#EDE6D6';
const IMG = k => `../assets/img/${k}-image.jpg`;
const R = { x: 120, y: 360, w: 840, h: 990 };   // main photo card
const IMW = 1125, IMH = 2000;
const ICON = {
  play: `<svg viewBox="0 0 64 64"><path d="M22 13 L51 32 L22 51Z" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="7" stroke-linejoin="round"/></svg>`,
  scissors: `<svg viewBox="0 0 64 64" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><circle cx="18" cy="46" r="8"/><circle cx="46" cy="46" r="8"/><path d="M23 40 L46 12 M41 40 L18 12" /><circle cx="32" cy="28" r="2.5" fill="${ORANGE}" stroke="none"/></svg>`,
  sparkle: `<svg viewBox="0 0 64 64"><path d="M30 6 C33 22 38 27 54 30 C38 33 33 38 30 56 C27 38 22 33 6 30 C22 27 27 22 30 6Z" fill="${ORANGE}"/><path d="M50 4 C51 10 53 12 59 13 C53 14 51 16 50 22 C49 16 47 14 41 13 C47 12 49 10 50 4Z" fill="${TEAL}"/></svg>`,
  camera: `<svg viewBox="0 0 64 64" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M8 22 h12 l5 -7 h14 l5 7 h12 v30 h-48z"/><circle cx="32" cy="36" r="9" stroke="${ORANGE}"/></svg>`,
  speaker: `<svg viewBox="0 0 64 64" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 25 h10 l14 -11 v36 l-14 -11 h-10z" stroke="${INK}" fill="${INK}"/><path d="M42 24 q6 8 0 16 M48 17 q12 15 0 30" stroke="${TEAL}"/></svg>`,
  bubble: `<svg viewBox="0 0 64 64"><path d="M10 12 h44 a6 6 0 0 1 6 6 v22 a6 6 0 0 1 -6 6 h-26 l-12 10 v-10 h-6 a6 6 0 0 1 -6 -6 v-22 a6 6 0 0 1 6 -6z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="21" cy="29" r="4" fill="${ORANGE}"/><circle cx="32" cy="29" r="4" fill="${ORANGE}"/><circle cx="43" cy="29" r="4" fill="${ORANGE}"/></svg>`,
  check: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="${TEAL}"/><path d="M19 33 l9 9 l18 -19" fill="none" stroke="${WHITE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  heart: `<svg viewBox="0 0 64 64"><path d="M32 56 C10 40 4 30 4 21 A13 13 0 0 1 32 15 A13 13 0 0 1 60 21 C60 30 54 40 32 56Z" fill="${ORANGE}"/></svg>`,
  pin: `<svg viewBox="0 0 64 80"><path d="M32 78 C20 58 6 46 6 30 A26 26 0 0 1 58 30 C58 46 44 58 32 78Z" fill="${ORANGE}"/><circle cx="32" cy="30" r="10" fill="${WHITE}"/></svg>`,
  folder: `<svg viewBox="0 0 64 64"><path d="M6 16 a4 4 0 0 1 4 -4 h14 l6 6 h24 a4 4 0 0 1 4 4 v28 a4 4 0 0 1 -4 4 h-44 a4 4 0 0 1 -4 -4z" fill="${ORANGE}"/><rect x="6" y="26" width="52" height="4" fill="${WHITE}" opacity=".6"/></svg>`,
  photos: `<svg viewBox="0 0 64 64"><rect x="14" y="8" width="40" height="34" rx="4" fill="none" stroke="${TEAL}" stroke-width="5" transform="rotate(8 34 25)"/><rect x="8" y="20" width="40" height="34" rx="4" fill="${WHITE}" stroke="${INK}" stroke-width="5"/><path d="M12 50 l11 -12 l8 8 l5 -5 l8 9" fill="none" stroke="${ORANGE}" stroke-width="5" stroke-linejoin="round"/></svg>`,
  pen: `<svg viewBox="0 0 64 64"><path d="M12 52 l4 -14 l28 -28 l10 10 l-28 28z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M38 16 l10 10" stroke="${ORANGE}" stroke-width="5"/><path d="M12 52 l10 -4" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/></svg>`,
  star: `<svg viewBox="0 0 64 64"><path d="M32 2 C35 24 40 29 62 32 C40 35 35 40 32 62 C29 40 24 35 2 32 C24 29 29 24 32 2Z" fill="${ORANGE}"/></svg>`,
};
const LOGO = `<svg viewBox="0 0 520 320"><polygon points="30,160 270,28 270,292" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="28" stroke-linejoin="round"/><rect x="360" y="92" width="136" height="40" rx="20" fill="${TEAL}"/><rect x="360" y="140" width="156" height="40" rx="20" fill="${ORANGE}"/><rect x="360" y="188" width="136" height="40" rx="20" fill="${TEAL}"/></svg>`;
function flagEl(code, w, h, parent) { const f = el('div', 'flag A', parent, `<img src="../assets/flags/${code}.svg">`); f.style.width = w + 'px'; f.style.height = h + 'px'; return f; }

// ---------------- timeline data ----------------
const C = [
  { code: 'kw', name: 'الكويت', sub: 'اللهجة الكويتية', img: 'dbeecb9c', greet: 'شلونكم؟', reveal: 'slices', kb: 'out' },
  { code: 'ae', name: 'الإمارات', sub: 'اللهجة الإماراتية', img: '29dffb2d', greet: 'مرحبا الساع!', reveal: 'circle', kb: 'panUp' },
  { code: 'sa', name: 'السعودية', sub: 'اللهجة السعودية', img: '6932344a', greet: 'يا هلا والله!', reveal: 'tri', kb: 'out' },
  { code: 'qa', name: 'قطر', sub: 'اللهجة القطرية', img: 'f3965dad', greet: 'هلا والله!', reveal: 'blinds', kb: 'panX' },
  { code: 'bh', name: 'البحرين', sub: 'اللهجة البحرينية', img: '5c73dfca', greet: 'هلا حبيبي!', reveal: 'mosaic', kb: 'out' },
  { code: 'om', name: 'عُمان', sub: 'اللهجة العُمانية', img: '463025a7', greet: 'حيّاك الله!', reveal: 'bands', kb: 'out' },
];
const GT = [3.75, 4.50, 5.33, 6.57, 7.23, 8.28], GEND = 9.22;
const SCN = [[9.85, 22.15], [23.25, 33.5], [34.3, 46.58], [47.5, 57.68], [58.5, 67.58], [68.45, 81.55]];
const TRN = [[9.22, 9.85, null, 'kw'], [22.15, 23.25, 'kw', 'ae'], [33.5, 34.3, 'ae', 'sa'], [46.58, 47.5, 'sa', 'qa'], [57.68, 58.5, 'qa', 'bh'], [67.58, 68.45, 'bh', 'om']];
const WIPES = [81.55, 89.55, 96.35, 101.25];
const TILE = (inner) => `<div class="tile">${inner}</div>`;
const HDR = [
  ...C.map((c, i) => ({ tin: [9.5, 23.0, 34.05, 47.25, 58.25, 68.2][i], tout: SCN[i][1] - (i === 5 ? 0.05 : 0), flag: `<img src="../assets/flags/${c.code}.svg">`, name: c.name, sub: c.sub })),
  { tin: 81.6, tout: 89.5, flag: TILE(`<span style="font-family:Amiri;font-weight:700;font-size:86px;line-height:1;margin-top:-10px">ض</span>`), name: 'الفصحى', sub: 'العربية الفصيحة' },
  { tin: 89.6, tout: 96.3, flag: TILE(`<span style="font-weight:900;font-size:52px">EN</span>`), name: 'English', sub: 'وأي لغة كمان' },
  { tin: 96.4, tout: 101.2, flag: TILE(`<div style="width:78px;height:78px">${ICON.folder}</div>`), name: 'شغل جاهز', sub: 'من الدرايف لإعلان' },
  { tin: 101.3, tout: 104.75, flag: TILE(`<div style="width:78px;height:78px">${ICON.photos}</div>`), name: 'كولاج بيتحرك', sub: 'من صورك' },
  { tin: 104.85, tout: 108.6, flag: TILE(`<div style="width:78px;height:78px">${ICON.pen}</div>`), name: 'من الصفر', sub: 'موشن جرافيك كامل' },
];
HDR.forEach(h => { cue(h.tin, 'flip', .5); cue(h.tin + .1, 'swish', .3); });
// captions [start, end, text, keyword-words, ltr]
const CAPS = [
  [9.60, 10.32, 'شلونكم؟', ''], [10.71, 12.91, 'تبون إعلان يوصل للناس بالكويت؟', 'بالكويت؟'], [13.32, 16.30, 'إبداع بيتحرك يسوّونه لكم بلهجتنا', 'بلهجتنا'],
  [16.71, 20.48, 'موشن جرافيك، مونتاج، ومحتوى بالذكاء الاصطناعي', 'بالذكاء الاصطناعي'], [20.93, 22.12, 'ترى شغلهم غير!', 'غير!'],
  [23.13, 23.93, 'مرحبا الساع!', ''], [24.41, 27.17, 'عندك مشروع في دبي ولا أبوظبي وتباه يبرز؟', 'يبرز؟'], [27.68, 30.46, 'إبداع بيتحرك يحوّلون فكرتك لحركة', 'لحركة'], [30.82, 33.48, 'بلهجتنا الإماراتية، وبجودة تشرّف', 'تشرّف'],
  [34.17, 35.38, 'يا هلا والله!', ''], [35.86, 38.45, 'ودّك إعلانك يكلّم السعوديين بلهجتهم؟', 'بلهجتهم؟'], [38.93, 41.74, 'إبداع بيتحرك يسوّون لك موشن جرافيك', 'موشن جرافيك'], [41.74, 43.77, 'يشد العين ويوصّل رسالتك', 'رسالتك'], [44.12, 45.09, 'من الرياض لجدة', ''], [45.47, 46.55, 'الكل يفهمك', 'يفهمك'],
  [47.44, 48.07, 'هلا والله!', ''], [48.70, 50.63, 'تبي إعلان لمشروعك في قطر بلهجتنا؟', 'قطر'], [51.08, 53.04, 'إبداع بيتحرك يضبطونه لك', ''], [53.04, 55.44, 'من الفكرة لين آخر لقطة', 'آخر لقطة'], [55.83, 57.65, 'شغل نظيف، وعلى كيفك', 'وعلى كيفك'],
  [58.44, 59.46, 'هلا حبيبي!', ''], [59.86, 62.26, 'تبي إعلانك يوصل لأهل البحرين بلهجتهم؟', 'البحرين'], [62.73, 66.14, 'إبداع بيتحرك يسوّونه لك صورة وصوت وموشن', 'وموشن'], [66.14, 67.55, 'وايد حلو، والله!', 'وايد حلو،'],
  [68.37, 69.30, 'حيّاك الله!', ''], [69.97, 73.80, 'عندك مشروع في مسقط وتريد إعلان بلهجتنا العُمانية؟', 'العُمانية؟'], [74.27, 79.26, 'إبداع بيتحرك يسوّوه لك بأحلى صورة وأحلى صوت', 'بأحلى'], [79.76, 81.15, 'وما شي أسهل من كذا', 'أسهل'],
  [81.87, 83.30, 'وإن أردتَ الفصحى..', 'الفصحى..'], [83.36, 85.80, 'فنحن نصنع لك إعلانًا', ''], [85.90, 89.16, 'بلغةٍ واضحةٍ، وصورةٍ تتحرّك', 'تتحرّك'],
  [89.84, 93.40, 'And if your audience speaks English.. we\'ve got you covered.', 'English..', 1], [93.56, 95.72, 'Same quality, any language.', 'any language.', 1],
  [96.71, 97.90, 'عندك شغل جاهز؟', ''], [97.96, 100.88, 'ابعتلنا الدرايف، ونطلّعلك منه إعلان', 'إعلان'],
  [101.55, 102.50, 'عندك صور بس؟', ''], [102.62, 104.57, 'نعملهالك كولاج بيتحرك', 'كولاج'],
  [105.00, 105.95, 'مفيش حاجة خالص؟', ''], [106.02, 107.17, 'نبدأ من الصفر..', 'الصفر..'], [107.56, 108.74, 'موشن جرافيك كامل', 'كامل'],
];

// ---------------- base layers ----------------
const stage = $('stage'), world = $('world'), scenesEl = $('scenes');
const SCENES = [];
function scene(t0, t1, build) { const root = el('div', 'L', scenesEl); root.style.display = 'none'; const s = { t0, t1, root }; build(s); SCENES.push(s); return s; }

// particles
const parts = [];
for (let i = 0; i < 18; i++) {
  const type = i % 4, size = [34, 18, 30, 26][type] + rnd() * 14;
  const e = el('div', 'A', $('parts'));
  if (type === 0) Object.assign(e.style, { width: size + 'px', height: size + 'px', border: `5px solid ${TEAL}`, borderRadius: '50%' });
  if (type === 1) Object.assign(e.style, { width: size + 'px', height: size + 'px', background: ORANGE, borderRadius: '50%' });
  if (type === 2) e.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 40 40"><polygon points="4,20 34,4 34,36" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
  if (type === 3) e.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M20 4 V36 M4 20 H36" stroke="${TEAL}" stroke-width="6" stroke-linecap="round"/></svg>`;
  parts.push({ e, x0: 40 + rnd() * 1000, y0: rnd() * 2100, sp: 18 + rnd() * 30, ph: rnd() * 6.28, rs: (rnd() - .5) * 60 });
}
const BUMPS = [9.4, ...TRN.map(x => (x[0] + x[1]) / 2), ...WIPES, 104.7, 108.8];
function drawParticles(t) {
  let b = 0; for (const c of BUMPS) b += 320 * (1 / (1 + Math.exp(-(t - c) * 9)));
  for (const p of parts) {
    const y = ((p.y0 - t * p.sp - b * (p.sp / 30)) % 2100 + 2100) % 2100 - 90;
    tf(p.e, { x: p.x0 + Math.sin(t * .6 + p.ph) * 34, y, r: t * p.rs, o: .5 });
  }
}

// waveform
const bars = []; for (let i = 0; i < 44; i++) { const b = el('div', 'A', $('wave')); Object.assign(b.style, { width: '10px', borderRadius: '6px', background: TEAL, left: (540 - 44 * 9 + i * 18) + 'px' }); bars.push(b); }
function drawWave(t, o = 1) {
  const e = env(t);
  bars.forEach((b, i) => {
    const sh = Math.sin(Math.PI * (i + .5) / 44);
    const h = 8 + 66 * e * sh * (.55 + .45 * Math.abs(Math.sin(i * 1.7 + t * 9.3)));
    b.style.height = h + 'px'; b.style.top = (1700 - h / 2) + 'px'; b.style.opacity = o;
  });
}

// top logo
$('logo').innerHTML = `<div style="width:76px;height:47px">${LOGO}</div><div class="wm txt">إبداع <span class="kw">بيتحرك</span></div>`;

// ---------------- header ----------------
let hdrIdx = -1;
function fitText(e, max, maxW) { let s = max; e.style.fontSize = s + 'px'; while (e.scrollWidth > maxW && s > 30) { s -= 2; e.style.fontSize = s + 'px'; } }
function drawHeader(t) {
  const hdr = $('hdr'); let k = HDR.findIndex(h => t >= h.tin && t < h.tout);
  if (k < 0) { hdr.style.opacity = 0; return; }
  const h = HDR[k];
  if (k !== hdrIdx) { hdrIdx = k; $('hdrFlag').innerHTML = h.flag; $('hdrName').textContent = h.name; $('hdrSub').textContent = h.sub; fitText($('hdrName'), 76, 400); }
  const pin = P(t, h.tin, h.tin + .55), pout = P(t, h.tout - .28, h.tout);
  tf(hdr, { y: -40 * E.in(pout), o: 1 - pout });
  tf($('hdrFlag'), { ry: 95 * (1 - E.back(pin)), s: lerp(.6, 1, E.back(pin)), o: P(t, h.tin, h.tin + .1) });
  const p2 = P(t, h.tin + .08, h.tin + .55), p3 = P(t, h.tin + .2, h.tin + .65);
  tf($('hdrName'), { x: 70 * (1 - E.expo(p2)), o: p2 * 1.5 });
  tf($('hdrSub'), { x: 50 * (1 - E.expo(p3)), o: p3 * 1.5 });
}

// ---------------- captions ----------------
const measure = el('div', '', stage); Object.assign(measure.style, { position: 'absolute', left: '-3000px', top: 0, width: '864px', fontWeight: 800, lineHeight: 1.38, textAlign: 'center' });
const LINES = CAPS.map(([a, b, text, kw, ltr]) => {
  const words = text.split(' '); const kws = kw ? kw.split(' ') : [];
  const cand = WORDS.filter(w => w[0] >= a - .7 && w[0] < b - .05);
  let times;
  if (cand.length === words.length) times = cand.map(w => Math.max(w[0], a));
  else { const tot = words.reduce((s, w) => s + w.length + 1, 0); let acc = 0; times = words.map(w => { const tt = a + (b - a) * .82 * acc / tot; acc += w.length + 1; return tt; }); }
  for (let i = 1; i < times.length; i++) times[i] = Math.max(times[i], times[i - 1] + .06);
  measure.style.direction = ltr ? 'ltr' : 'rtl'; measure.textContent = text; let fs = 64;
  do { measure.style.fontSize = fs + 'px'; if (measure.offsetHeight <= fs * 1.38 * 2 + 2) break; fs -= 2; } while (fs > 38);
  return { a, b, words, kws, times, fs, ltr: !!ltr };
});
LINES.forEach((L, i) => { const pv = LINES[i - 1]; if ((!pv || L.a - pv.b > .55) && L.a > 9.5 && L.a < 108.9) cue(L.a - .06, 'tick', .35); });
let capIdx = -1, spans = [];
function drawCaptions(t) {
  const cap = $('cap');
  let k = -1; for (let i = 0; i < LINES.length; i++) if (t >= LINES[i].a - .06) k = i;
  if (k < 0 || t < 9.5 || t > 108.95) { cap.style.opacity = 0; return; }
  const L = LINES[k], next = LINES[k + 1], prev = LINES[k - 1];
  const endHold = next ? Math.min(L.b + .35, next.a - .06) : L.b + .35;
  const gapAfter = !next || next.a - L.b > .55;
  const gapBefore = !prev || L.a - prev.b > .55;
  if (t > endHold && gapAfter && t > L.b + .45) { cap.style.opacity = 0; return; }
  if (k !== capIdx) {
    capIdx = k; const ct = $('capText'); ct.style.fontSize = L.fs + 'px'; ct.style.direction = L.ltr ? 'ltr' : 'rtl';
    ct.innerHTML = L.words.map(w => `<span class="${L.kws.includes(w) ? 'kw' : ''}">${w}</span>`).join(' ');
    spans = [...ct.children];
  }
  const pin = gapBefore ? E.back(P(t, L.a - .06, L.a + .3)) : 1;
  const pout = gapAfter ? P(t, L.b + .15, L.b + .45) : 0;
  tf(cap, { y: 40 * (1 - pin) + 30 * pout, s: lerp(.9, 1, pin), o: Math.min(P(t, L.a - .06, L.a + .12) * (gapBefore ? 1 : 9), 1) * (1 - pout) });
  spans.forEach((s, i) => { const p = P(t, L.times[i] - .03, L.times[i] + .3); tf(s, { y: 34 * (1 - E.out(p)), s: lerp(.6, 1, E.back(p)), o: P(t, L.times[i] - .03, L.times[i] + .1) }); });
}

// ---------------- map ----------------
const mapSvg = $('map'), mapG = $('mapG'), mapFx = $('mapFx');
const mpaths = {};
MAP.forEach(m => {
  const gcc = !!m.id;
  const p = sv('path', { d: m.d, fill: gcc ? WHITE : '#E3D9C4', stroke: gcc ? TEAL : '#D2C7B1', 'stroke-width': gcc ? 3 : 1.6, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }, mapG);
  if (gcc) mpaths[m.id] = p;
});
const dotEls = {}; for (const c of C) { const g = sv('g', {}, mapFx); const ring = sv('circle', { r: 20, fill: 'none', stroke: ORANGE, 'stroke-width': 4 }, g); const d = sv('circle', { r: 11, fill: TEAL, stroke: WHITE, 'stroke-width': 4 }, g); dotEls[c.code] = { g, ring, d }; }
const route = sv('path', { fill: 'none', stroke: ORANGE, 'stroke-width': 6, 'stroke-dasharray': '16 12', 'stroke-linecap': 'round' }, mapFx);
const traveler = sv('circle', { r: 12, fill: ORANGE, stroke: WHITE, 'stroke-width': 4 }, mapFx);
TRN.forEach(([t0, t1, a, b]) => { const d = t1 - t0;
  if (a) { cue(t0, 'whoosh', .75); cue(t0 + .22 * d, 'zip', .45); cue(t0 + .66 * d, 'whoosh', .7); cue(t1 - .05, 'pop', .4); }
  else { C.forEach((c, i) => cue(t0 + (.05 + i * .04) * d + .05, 'pop', .25)); cue(t0 + .3 * d, 'whoom', .6); cue(t0 + .62 * d, 'whoosh', .6); } });
const CC = [540, 855];
let cam = { x: 0, y: 0, z: 1 };
const scr = pt => [CC[0] + (pt[0] - cam.x) * cam.z, CC[1] + (pt[1] - cam.y) * cam.z];
function setCam(x, y, z) { cam = { x, y, z }; mapG.setAttribute('transform', `translate(${CC[0]} ${CC[1]}) scale(${z}) translate(${-x} ${-y})`); }
const tcards = [el('div', 'card', $('scenes')), el('div', 'card', $('scenes'))];
tcards.forEach(c => { c.style.display = 'none'; c.style.backgroundSize = 'cover'; c.style.backgroundPosition = 'center'; c.style.zIndex = 5; });
function cardAt(c, x, y, w, h, rad, img) { c.style.display = 'block'; box(c, x, y, w, h); c.style.borderRadius = rad + 'px'; c.style.backgroundImage = img ? `url(${IMG(img)})` : 'none'; c.style.backgroundColor = img ? PAPER : WHITE; }
function rectFromDot(pt, p, size = 64) { // p:0 at dot -> 1 at R
  const [sx, sy] = scr(pt); const w = lerp(size, R.w, p), h = lerp(size, R.h, p);
  const cx = lerp(sx, R.x + R.w / 2, p), cy = lerp(sy, R.y + R.h / 2, p);
  return [cx - w / 2, cy - h / 2, w, h, lerp(size / 2, 40, p)];
}
function drawMap(t) {
  const tr = TRN.find(x => t >= x[0] && t < x[1]);
  tcards.forEach(c => c.style.display = 'none');
  if (!tr) { mapSvg.style.display = 'none'; return; }
  mapSvg.style.display = 'block';
  const [t0, t1, a, b] = tr, p = P(t, t0, t1);
  const B = PTS[b], A = a ? PTS[a] : [-70, 20];
  let q;
  if (!a) { // hook: overview -> Kuwait
    q = E.io(P(p, .3, .68)); const z = lerp(1.05, 2.6, q);
    setCam(lerp(A[0], B[0], q), lerp(A[1], B[1], q), z);
  } else {
    q = E.io(P(p, .2, .7));
    const zs = lerp(3.3, 2.6, E.out(P(p, 0, .2)));
    setCam(lerp(A[0], B[0], q), lerp(A[1], B[1], q), lerp(zs, 1.7, Math.sin(Math.PI * q)) * (q >= 1 ? 1 : 1));
  }
  mapSvg.style.opacity = a ? P(p, 0, .18) : P(p, 0, .25);
  for (const c of C) {
    let al = 0; if (a === c.code) al = 1 - q; if (b === c.code) al = q;
    mpaths[c.code] && mpaths[c.code].setAttribute('fill', mix(WHITE, ORANGE, al * .85));
    const [x, y] = scr(PTS[c.code]); const D = dotEls[c.code];
    D.g.setAttribute('transform', `translate(${x} ${y})`);
    const pop = a ? 1 : E.back(P(p, .05 + C.indexOf(c) * .04, .2 + C.indexOf(c) * .04));
    D.d.setAttribute('r', 11 * pop); D.d.setAttribute('fill', (c.code === b || c.code === a) ? ORANGE : TEAL);
    const pr = (t * 1.6) % 1; D.ring.setAttribute('r', 14 + 26 * pr); D.ring.setAttribute('opacity', (c.code === b) ? (1 - pr) * .9 : 0);
  }
  if (a) { // route arc
    const [ax, ay] = scr(A), [bx, by] = scr(B); const mx = (ax + bx) / 2, my = (ay + by) / 2 - 140;
    const q2 = E.io(P(p, .22, .7)); let d = '';
    for (let i = 0; i <= 30; i++) { const u = q2 * i / 30; const x = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * bx, y = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * my + u * u * by; d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); if (i === 30) { traveler.setAttribute('cx', x); traveler.setAttribute('cy', y); } }
    route.setAttribute('d', d); route.setAttribute('opacity', 1 - P(p, .85, 1)); traveler.setAttribute('opacity', q2 > 0 && q2 < 1 ? 1 : 0);
    const po = E.in(P(p, 0, .3));   // old card shrinks into its dot
    if (po < 1) { const [x, y, w, h, rad] = rectFromDot(A, 1 - po); cardAt(tcards[0], x, y, w, h, rad, C.find(c => c.code === a).img); }
  } else { route.setAttribute('d', ''); traveler.setAttribute('opacity', 0); }
  const pn = E.expo(P(p, a ? .66 : .62, 1));
  if (pn > 0) { const [x, y, w, h, rad] = rectFromDot(B, pn); cardAt(tcards[1], x, y, w, h, rad, null); }
}

// ---------------- photo card helper ----------------
function photoCard(root, img, rect = R, reveal = 'none') {
  const fr = el('div', 'frame A', root); box(fr, rect.x, rect.y, rect.w, rect.h);
  const card = el('div', 'card A', root); box(card, rect.x, rect.y, rect.w, rect.h);
  const kb = el('div', 'A', card); box(kb, 0, 0, rect.w, rect.h);
  const sc = Math.max(rect.w / IMW, rect.h / IMH), bw = IMW * sc, bh = IMH * sc, ox = (rect.w - bw) / 2, oy = (rect.h - bh) / 2;
  const pieces = [];
  const mk = (x, y, w, h) => { const pc = el('div', 'piece', kb); box(pc, x, y, w, h); pc.style.backgroundImage = `url(${IMG(img)})`; pc.style.backgroundSize = `${bw}px ${bh}px`; pc.style.backgroundPosition = `${ox - x}px ${oy - y}px`; pieces.push(pc); return pc; };
  if (reveal === 'slices') for (let i = 0; i < 6; i++) mk(i * rect.w / 6, 0, rect.w / 6 + 1, rect.h);
  else if (reveal === 'blinds') for (let i = 0; i < 8; i++) mk(0, i * rect.h / 8, rect.w, rect.h / 8 + 1);
  else if (reveal === 'mosaic') { for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const pc = mk(c * rect.w / 4, r * rect.h / 5, rect.w / 4 + 1, rect.h / 5 + 1); pc.dataset.d = Math.hypot(c - 1.5, r - 2); } }
  else if (reveal === 'bands') for (let i = 0; i < 3; i++) mk(0, i * rect.h / 3, rect.w, rect.h / 3 + 1);
  else mk(0, 0, rect.w, rect.h);
  return { fr, card, kb, pieces, rect, reveal };
}
function drawReveal(pc, lt) {
  const { pieces, reveal, rect } = pc;
  pieces.forEach((p, i) => {
    if (reveal === 'slices') { const q = E.expo(P(lt, .05 + (5 - i) * .07, .55 + (5 - i) * .07)); tf(p, { y: -rect.h * 1.05 * (1 - q) }); }
    else if (reveal === 'blinds') { const q = E.out(P(lt, .05 + i * .05, .45 + i * .05)); p.style.transformOrigin = 'top'; tf(p, { sy: Math.max(q, .0001) }); }
    else if (reveal === 'mosaic') { const q = E.back(P(lt, .05 + p.dataset.d * .09, .4 + p.dataset.d * .09)); tf(p, { s: Math.max(q, 0), o: q > 0 ? 1 : 0 }); }
    else if (reveal === 'bands') { const q = E.expo(P(lt, .05 + i * .1, .7 + i * .1)); tf(p, { x: (i % 2 ? -1 : 1) * rect.w * 1.1 * (1 - q) }); }
    else if (reveal === 'circle') { const q = E.expo(P(lt, .05, .8)); p.style.clipPath = `circle(${(q * 80).toFixed(2)}% at 50% 50%)`; }
    else if (reveal === 'tri') { const s = E.expo(P(lt, .05, .85)) * 2.4; p.style.clipPath = `polygon(${50 - 55 * s}% 50%, ${50 + 45 * s}% ${50 - 75 * s}%, ${50 + 45 * s}% ${50 + 75 * s}%)`; }
  });
}
function drawCardIdle(pc, t, t0, t1, kbType, ph = 0) {
  const lt = t - t0, d = t1 - t0, settle = 1 - P(t, t1 - .35, t1), fin = P(t, t0, t0 + .3);
  const fy = Math.sin(t * 1.3 + ph) * 8 * settle * fin, rr = Math.sin(t * .8 + ph) * .7 * settle * fin;
  tf(pc.card, { y: fy, r: rr });
  tf(pc.fr, { x: -26 * fin, y: 26 * fin + Math.sin(t * 1.3 + ph - .5) * 8 * settle * fin, r: rr * 1.2, o: fin });
  const k = P(lt, 0, d);
  if (kbType === 'out') tf(pc.kb, { s: lerp(1.14, 1, E.out(k)) });
  else if (kbType === 'in') tf(pc.kb, { s: lerp(1, 1.1, k) });
  else if (kbType === 'panUp') tf(pc.kb, { s: 1.16, y: lerp(70, 0, E.io(k)) });
  else if (kbType === 'panX') tf(pc.kb, { s: 1.16, x: lerp(-60, 0, E.io(k)) });
}
function badge(root, x, y, icon, size = 132) { const b = el('div', 'badge A', root, ICON[icon]); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', margin: `${-size / 2}px 0 0 ${-size / 2}px` }); return b; }
function popAt(e, t, t0, t1, base = {}, ph = 0) {
  const p = E.back(P(t, t0, t0 + .38)), out = P(t, t1 - .18, t1);
  tf(e, { ...base, s: Math.max(0, p) * (1 - out * .6) * (base.s || 1), y: (base.y || 0) + Math.sin(t * 2.2 + ph) * 7 * P(t, t0 + .3, t0 + .6), r: (base.r || 0) + (1 - E.out(P(t, t0, t0 + .4))) * -25, o: P(t, t0, t0 + .08) * (1 - out) });
}

// ---------------- SHOTS (multi-panel crops that change with every line) ----------------
const G = 18, LAY = {
  full: [[0, 0, 840, 990]],
  split2v: [[429, 0, 411, 990], [0, 0, 411, 990]],
  split2h: [[0, 0, 840, 486], [0, 504, 840, 486]],
  tri: [[572, 0, 268, 990], [286, 0, 268, 990], [0, 0, 268, 990]],
  big3: [[0, 0, 840, 600], [429, 618, 411, 372], [0, 618, 411, 372]],
  L3: [[320, 0, 520, 990], [0, 0, 302, 486], [0, 504, 302, 486]],
};
function cropBg(e, w, h, fx, fy, z) {
  const sc = Math.max(w / IMW, h / IMH) * z, bw = IMW * sc, bh = IMH * sc;
  const ox = clamp(w / 2 - fx * bw, w - bw, 0), oy = clamp(h / 2 - fy * bh, h - bh, 0);
  e.style.backgroundSize = `${bw.toFixed(1)}px ${bh.toFixed(1)}px`; e.style.backgroundPosition = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
}
function inT(type, p, j) {
  if (type === 'slide') return { x: 1150 * (1 - p) };
  if (type === 'rise') return { y: 1250 * (1 - p), r: (j % 2 ? 7 : -7) * (1 - p) };
  if (type === 'drop') return { y: -1250 * (1 - p), r: (j % 2 ? -7 : 7) * (1 - p) };
  if (type === 'zoom') return { s: lerp(1.3, 1, p), o: P(p, 0, .35) };
  if (type === 'unfold') return { sx: Math.max(p, .0001), origin: 'right center' };
  return {};
}
function outT(type, q) {
  if (type === 'slide') return { x: -1200 * q };
  if (type === 'rise') return { y: -1350 * q };
  if (type === 'drop') return { y: 1350 * q };
  if (type === 'zoom') return { s: lerp(1, .82, q), o: 1 - q };
  if (type === 'unfold') return { sx: Math.max(1 - q, .0001), origin: 'left center' };
  return {};
}
function combine(e, a, b, extra = {}) {
  e.style.transformOrigin = b.origin && (b.sx ?? 1) < 1 ? b.origin : (a.origin || 'center');
  tf(e, { x: (a.x || 0) + (b.x || 0) + (extra.x || 0), y: (a.y || 0) + (b.y || 0) + (extra.y || 0), r: (a.r || 0) + (b.r || 0), s: (a.s ?? 1) * (b.s ?? 1), sx: (a.s ?? 1) * (b.s ?? 1) * (a.sx ?? 1) * (b.sx ?? 1), sy: (a.s ?? 1) * (b.s ?? 1), o: (a.o ?? 1) * (b.o ?? 1) });
}
function shots(root, img, list, tEnd, pc) {
  const clip = el('div', 'A', root); box(clip, R.x - 40, R.y - 40, R.w + 80, R.h + 70); clip.style.overflow = 'hidden';
  const sets = list.map(sh => {
    cue(sh.t - .14, 'whoosh', .6);
    const ps = LAY[sh.l].map((r, j) => {
      cue(sh.t + j * .07 + .32, 'tap', .28);
      const e = el('div', 'card A', clip); box(e, 40 + r[0], 40 + r[1], r[2], r[3]);
      Object.assign(e.style, { borderRadius: '30px', backgroundImage: `url(${IMG(img)})`, backgroundRepeat: 'no-repeat', display: 'none' });
      return { e, r, c: sh.c[j] };
    });
    return { ...sh, ps };
  });
  const t0s = list.length ? list[0].t : 1e9;
  return t => {
    if (pc) {
      const o = E.in(P(t, t0s - .02, t0s + .35));
      if (o > 0) { combine(pc.card, {}, outT('zoom', o)); }
      pc.card.style.display = o >= 1 ? 'none' : 'block';
    }
    sets.forEach((S, k) => {
      const nx = sets[k + 1], tOut = nx ? nx.t : 1e9, last = !nx;
      const vis = t >= S.t - .02 && t < tOut + .45;
      S.ps.forEach((p, j) => {
        if (!vis) { p.e.style.display = 'none'; return; } p.e.style.display = 'block';
        const pin = E.expo(P(t, S.t + j * .07, S.t + j * .07 + .6));
        const pout = nx ? E.in(P(t, tOut + j * .04, tOut + j * .04 + .36)) : 0;
        const settle = last ? 1 - P(t, tEnd - .4, tEnd) : 1;
        combine(p.e, inT(S.in, pin, j), nx ? outT(nx.in, pout) : {}, { y: Math.sin(t * 1.4 + j * 1.3) * 6 * pin * settle });
        let [fx, fy, z] = p.c; const lt = t - S.t;
        let zz = z * (1 + .08 * P(lt, 0, 4)); fx += .018 * Math.sin(t * .7 + j); fy += .014 * Math.cos(t * .6 + j);
        if (last && S.l === 'full') { const q = E.io(P(t, tEnd - 1.3, tEnd)); zz = lerp(zz, 1, q); fx = lerp(fx, .5, q); fy = lerp(fy, .5, q); }
        cropBg(p.e, p.r[2], p.r[3], fx, fy, zz);
      });
    });
  };
}
const SHOTS = {
  kw: [{ t: 10.71, l: 'split2v', in: 'slide', c: [[.72, .55, 1.25], [.22, .65, 1.3]] }, { t: 13.32, l: 'tri', in: 'rise', c: [[.72, .42, 1.5], [.7, .62, 1.4], [.2, .75, 1.6]] }, { t: 16.71, l: 'big3', in: 'zoom', c: [[.68, .55, 1.15], [.25, .62, 1.5], [.3, .3, 1.4]] }, { t: 20.93, l: 'full', in: 'unfold', c: [[.5, .5, 1.15]] }],
  ae: [{ t: 24.41, l: 'split2h', in: 'slide', c: [[.5, .18, 1.2], [.25, .8, 1.2]] }, { t: 27.68, l: 'L3', in: 'rise', c: [[.5, .4, 1.0], [.85, .5, 1.4], [.2, .78, 1.5]] }, { t: 30.82, l: 'full', in: 'zoom', c: [[.5, .45, 1.15]] }],
  sa: [{ t: 35.86, l: 'tri', in: 'drop', c: [[.3, .3, 1.3], [.5, .45, 1.3], [.78, .65, 1.3]] }, { t: 38.93, l: 'split2v', in: 'slide', c: [[.3, .4, 1.1], [.75, .6, 1.2]] }, { t: 41.74, l: 'big3', in: 'rise', c: [[.45, .45, 1.0], [.25, .55, 1.6], [.8, .67, 1.6]] }, { t: 44.12, l: 'full', in: 'zoom', c: [[.5, .5, 1.12]] }],
  qa: [{ t: 48.70, l: 'split2v', in: 'unfold', c: [[.5, .12, 1.2], [.35, .6, 1.3]] }, { t: 51.08, l: 'tri', in: 'slide', c: [[.75, .6, 1.5], [.35, .55, 1.6], [.8, .85, 1.5]] }, { t: 53.04, l: 'split2h', in: 'zoom', c: [[.5, .1, 1.2], [.3, .65, 1.2]] }, { t: 55.83, l: 'full', in: 'rise', c: [[.5, .5, 1.12]] }],
  bh: [{ t: 59.86, l: 'split2h', in: 'slide', c: [[.25, .2, 1.4], [.55, .45, 1.2]] }, { t: 62.73, l: 'tri', in: 'rise', c: [[.55, .3, 1.6], [.25, .4, 1.8], [.6, .75, 1.6]] }, { t: 66.14, l: 'full', in: 'zoom', c: [[.5, .5, 1.12]] }],
  om: [{ t: 69.97, l: 'split2v', in: 'slide', c: [[.5, .45, 1.3], [.35, .72, 1.3]] }, { t: 74.27, l: 'L3', in: 'drop', c: [[.5, .3, 1.0], [.5, .45, 1.8], [.35, .72, 1.6]] }, { t: 79.76, l: 'full', in: 'zoom', c: [[.5, .5, 1.12]] }],
};

// ---------------- HOOK ----------------
scene(0, 9.55, s => {
  const r = s.root;
  const logo = el('div', 'A', r, LOGO); box(logo, 540 - 150, 440, 300, 185);
  const block = el('div', 'A', r); Object.assign(block.style, { left: 0, top: '750px', width: '1080px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '34px' });
  const HW = [['هو', 'إنت', 'فاكر'], ['إننا', 'بنشتغل'], ['لمصر', 'بس؟']], HT = [0.05, 0.3, 0.54, 0.84, 1.14, 1.72, 2.24];
  const hspans = []; let wi = 0;
  HW.forEach((ln, li) => { const d = el('div', 'big txt', block); d.style.fontSize = (li === 2 ? 158 : 120) + 'px'; ln.forEach(w => { const sp = el('span', w === 'بس؟' ? 'kw' : '', d, w); Object.assign(sp.style, { display: 'inline-block', margin: '0 16px' }); hspans.push([sp, HT[wi++]]); }); });
  const listen = el('div', 'A big txt', r); Object.assign(listen.style, { left: 0, top: '840px', width: '1080px', fontSize: '150px' });
  const lw = ['اسمع', 'كده..'].map((w, i) => { const sp = el('span', '', listen, w); Object.assign(sp.style, { display: 'inline-block', margin: '0 18px' }); return [sp, [2.96, 3.36][i]]; });
  const rings = [0, 1, 2, 3, 4].map(() => { const e = el('div', 'A', r); Object.assign(e.style, { left: '540px', top: '930px', width: '200px', height: '200px', margin: '-100px 0 0 -100px', borderRadius: '50%', border: `8px solid ${TEAL}` }); return e; });
  // deck
  const ROT = [-5, 4, -3, 6, -4, 2];
  const deck = C.map((c, i) => { const cd = el('div', 'card A', r); box(cd, 130, 320, 820, 1060); const im = el('div', 'piece', cd); box(im, -60, -80, 940, 1220); im.style.backgroundImage = `url(${IMG(c.img)})`; im.style.backgroundSize = 'cover'; im.style.backgroundPosition = 'center'; return { cd, im }; });
  const flags = C.map(c => { const f = flagEl(c.code, 170, 128, r); f.style.left = '835px'; f.style.top = '255px'; return f; });
  const gblk = C.map(c => { const g = el('div', 'A', r); Object.assign(g.style, { left: 0, top: '1425px', width: '1080px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }); el('div', 'big txt', g, c.greet).style.fontSize = '112px'; const n = el('div', 'txt', g, c.name); Object.assign(n.style, { fontWeight: 600, fontSize: '40px', lineHeight: 1.2, paddingBottom: '6px', borderBottom: `5px solid ${TEAL}` }); return g; });
  const flash = el('div', 'L', r); flash.style.background = WHITE;
  cue(0.02, 'pop', .5); cue(0.05, 'thump', .45);
  HT.forEach((h, i) => cue(h + .02, 'thump', i === 6 ? .85 : .32)); cue(2.26, 'pop', .45);
  cue(2.72, 'swish', .5); cue(2.86, 'whoom', .45); cue(2.98, 'pop', .3); cue(3.38, 'pop', .3);
  GT.forEach(g => { cue(g - .2, 'swish', .55); cue(g + .1, 'thump', .55); cue(g + .12, 'pop', .3); });
  cue(GEND - .05, 'whooshBig', .8);
  s.update = t => {
    // phase A: logo + question
    const outA = E.in(P(t, 2.72, 2.95));
    const lp = E.back(P(t, 0, .45));
    let pulse = 0; HT.forEach(h => pulse += decay(t, h, .12));
    tf(logo, { s: Math.max(0, lp) * (1 + .08 * pulse), r: -30 * (1 - E.out(P(t, 0, .45))), y: -480 * outA, o: (t < 3.1 ? 1 : 0) });
    hspans.forEach(([sp, ht], i) => { const p = P(t, ht, ht + .3); tf(sp, { s: 1 + 1.3 * (1 - E.out(p)), r: (i % 2 ? 7 : -7) * (1 - E.out(p)), o: P(t, ht, ht + .07) }); });
    tf(block, { y: -560 * outA, o: (1 - outA) * (t < 3.1 ? 1 : 0) });
    // phase B: listen
    const outB = P(t, 3.6, 3.82);
    listen.style.display = t > 2.8 && t < 3.85 ? 'block' : 'none';
    lw.forEach(([sp, ht]) => { const p = P(t, ht, ht + .3); tf(sp, { y: 60 * (1 - E.out(p)), s: lerp(.5, 1, E.back(p)), o: P(t, ht, ht + .08) }); });
    tf(listen, { s: 1 + 2.5 * E.in(outB), o: 1 - outB });
    rings.forEach((g, i) => { const p = P(t, 2.85 + i * .17, 3.75 + i * .17); g.style.display = p > 0 && p < 1 ? 'block' : 'none'; tf(g, { s: lerp(.3, 6, E.out(p)), o: (1 - p) * .7 }); });
    // phase C: greetings deck
    const cur = GT.reduce((k, g, i) => t >= g - .06 ? i : k, -1);
    deck.forEach(({ cd, im }, i) => {
      const ti = GT[i]; if (t < ti - .08) { cd.style.display = 'none'; return; } cd.style.display = 'block';
      const p = E.expo(P(t, ti - .07, ti + .22)), side = i % 2 ? -1 : 1, above = Math.max(0, cur - i);
      const ex = E.in(P(t, GEND + i * .025, GEND + .3 + i * .025)), ang = (i * 60 + 30) * Math.PI / 180;
      tf(cd, { x: side * 1300 * (1 - p) + Math.cos(ang) * 1700 * ex, y: -14 * above + Math.sin(ang) * 1700 * ex, r: lerp(side * 30, ROT[i], p) + side * 70 * ex, s: lerp(1.18, 1, p) * Math.pow(.965, above) });
      tf(im, { s: lerp(1.22, 1.04, P(t, ti, ti + 1.2)) });
    });
    flags.forEach((f, i) => { const on = i === cur && t < GEND; f.style.display = on ? 'block' : 'none'; if (on) { const p = E.back(P(t, GT[i] + .05, GT[i] + .35)); tf(f, { s: Math.max(0, p), r: lerp(40, 9, E.out(P(t, GT[i], GT[i] + .35))) }); } });
    gblk.forEach((g, i) => { const on = i === cur && t < GEND + .1; g.style.display = on ? 'flex' : 'none'; if (on) { const p = P(t, GT[i] - .02, GT[i] + .26); tf(g, { s: lerp(1.5, 1, E.back(p)), y: 30 * (1 - E.out(p)), o: P(t, GT[i] - .02, GT[i] + .06) * (1 - P(t, GEND, GEND + .1)) }); } });
    let fl = 0; GT.forEach(g => fl = Math.max(fl, .45 * Math.max(0, 1 - Math.abs(t - g + .02) / .09)));
    flash.style.opacity = fl;
  };
});

// ---------------- COUNTRY SCENES ----------------
function extrasFor(code, r) {
  const X = [];
  if (code === 'kw') {
    const bs = [[920, 540, 'play', 16.28], [955, 770, 'scissors', 17.8], [920, 1000, 'sparkle', 18.46]].map(([x, y, ic, t0], i) => { cue(t0 + .05, 'pop', .45); return { e: badge(r, x, y, ic), t0, i }; }); cue(21.17, 'thump', .5); cue(21.2, 'pop', .5);
    const st = el('div', 'A', r, `<div style="position:relative;width:290px;height:290px">${ICON.star.replace('<svg', '<svg style="position:absolute;inset:0;width:100%;height:100%"')}<div class="txt" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:${WHITE};font-weight:900;font-size:70px;line-height:1">غير!</div></div>`);
    box(st, 120, 1060, 290, 290);
    X.push(t => { bs.forEach(b => popAt(b.e, t, b.t0, 22.15, {}, b.i)); popAt(st, t, 21.15, 22.2, { r: -12 }); st.style.transform += ` rotate(${Math.sin(t * 3) * 4}deg)`; });
  }
  if (code === 'ae') {
    cue(32.9, 'chime', .4); const pins = [[370, 790, 'دبي', 25.18], [690, 1040, 'أبوظبي', 25.62]].map(([x, y, n, t0]) => { cue(t0 + .22, 'pop', .45); const g = el('div', 'A', r, `<div class="pill txt" style="position:relative;display:inline-block">${n}</div><div style="width:64px;height:80px;margin:6px auto 0">${ICON.pin}</div>`); Object.assign(g.style, { left: (x - 150) + 'px', top: (y - 170) + 'px', width: '300px', textAlign: 'center' }); return { g, t0 }; });
    const sp = [[230, 430], [850, 450], [170, 720], [910, 690], [540, 395]].map(([x, y], i) => { const e = el('div', 'A', r, ICON.sparkle); box(e, x - 40, y - 40, 80, 80); return { e, i }; });
    X.push(t => {
      pins.forEach(({ g, t0 }) => { const p = P(t, t0, t0 + .45), out = P(t, 33.2, 33.5); tf(g, { y: -420 * (1 - E.back(p)), o: P(t, t0, t0 + .1) * (1 - out) }); });
      sp.forEach(({ e, i }) => { const t0 = 32.85 + i * .06, p = P(t, t0, t0 + .6); tf(e, { s: Math.sin(Math.PI * p) * 1.2, r: p * 180, o: p > 0 && p < 1 ? 1 : 0 }); });
    });
  }
  if (code === 'sa') {
    const rc = el('div', 'A', r); box(rc, 250, 1140, 580, 170); Object.assign(rc.style, { background: WHITE, borderRadius: '30px', boxShadow: '0 16px 34px rgba(22,21,20,.2)' });
    const s = sv('svg', { width: 580, height: 170, viewBox: '0 0 580 170' }, rc);
    const ln = sv('path', { d: 'M480 66 Q290 10 100 66', fill: 'none', stroke: ORANGE, 'stroke-width': 6, 'stroke-dasharray': '14 11', 'stroke-linecap': 'round' }, s);
    const full = ln.getTotalLength ? 420 : 420;
    [[100, 'جدة'], [480, 'الرياض']].forEach(([x, n]) => { sv('circle', { cx: x, cy: 66, r: 14, fill: TEAL, stroke: WHITE, 'stroke-width': 4 }, s); const tx = sv('text', { x, y: 136, 'text-anchor': 'middle', 'font-family': 'Alexandria', 'font-weight': 800, 'font-size': 32, fill: INK, class: 'txt' }, s); tx.textContent = n; });
    const mv = sv('circle', { r: 11, fill: ORANGE, stroke: WHITE, 'stroke-width': 4 }, s);
    cue(43.88, 'pop', .4); cue(44.1, 'zip', .45); cue(45.0, 'tick', .4); const bb = [[300, 455], [540, 415], [780, 455]].map(([x, y], i) => { cue(45.55 + i * .12, 'pop', .35 + i * .03); return { e: badge(r, x, y, 'bubble', 120), i }; });
    X.push(t => {
      popAt(rc, t, 43.85, 46.4); const q = E.io(P(t, 44.1, 45.0)); const L = ln.getTotalLength();
      ln.setAttribute('stroke-dasharray', `14 11`); ln.style.clipPath = `inset(0 0 0 ${(1 - q) * 100}%)`;
      const pt = ln.getPointAtLength(L * q); mv.setAttribute('cx', pt.x); mv.setAttribute('cy', pt.y); mv.setAttribute('opacity', q > 0 ? 1 : 0);
      bb.forEach(b => popAt(b.e, t, 45.5 + b.i * .12, 46.45, {}, b.i));
    });
  }
  if (code === 'qa') {
    const strip = el('div', 'A', r); box(strip, 60, 1105, 1400, 200); Object.assign(strip.style, { background: INK, borderRadius: '18px', boxShadow: '0 16px 34px rgba(22,21,20,.25)' });
    for (let i = 0; i < 26; i++) { [14, 172].forEach(y => { const h = el('div', 'A', strip); box(h, 18 + i * 54, y, 26, 14); h.style.background = WHITE; h.style.borderRadius = '4px'; h.style.opacity = .85; }); }
    const pos = ['20% 30%', '70% 60%', '45% 85%', '85% 20%', '30% 55%', '60% 40%'];
    for (let i = 0; i < 6; i++) { const f = el('div', 'A', strip); box(f, 22 + i * 230, 40, 214, 120); Object.assign(f.style, { backgroundImage: `url(${IMG('f3965dad')})`, backgroundSize: '520px auto', backgroundPosition: pos[i], borderRadius: '8px' }); }
    const ck = badge(r, 900, 470, 'check', 130); cue(52.95, 'whoosh', .5); cue(56.6, 'chime', .4); cue(56.6, 'pop', .35);
    X.push(t => { const p = E.expo(P(t, 53.0, 53.6)), out = P(t, 55.5, 55.85); tf(strip, { x: 1200 * (1 - p) - 180 * P(t, 53.0, 55.8), o: 1 - out, r: -2 }); popAt(ck, t, 56.56, 57.6); });
  }
  if (code === 'bh') {
    const bs = [[300, 455, 'camera', 64.66], [540, 415, 'speaker', 65.3], [780, 455, 'play', 65.6]].map(([x, y, ic, t0], i) => { cue(t0 + .05, 'pop', .45); return { e: badge(r, x, y, ic), t0, i }; }); [0, 2, 4].forEach(k => cue(66.1 + k * .11, 'pop', .18));
    const hs = Array.from({ length: 8 }, (_, i) => { const e = el('div', 'A', r, ICON.heart); const sz = 60 + (i % 3) * 22; box(e, 220 + ((i * 97) % 640), 1250, sz, sz); return { e, i }; });
    X.push(t => { bs.forEach(b => popAt(b.e, t, b.t0, 67.5, {}, b.i)); hs.forEach(({ e, i }) => { const t0 = 66.05 + i * .11, p = P(t, t0, t0 + 1.3); tf(e, { y: -720 * E.out(p), x: Math.sin(p * 6 + i) * 40, s: lerp(.4, 1, E.back(P(t, t0, t0 + .3))), r: Math.sin(p * 5 + i) * 15, o: p > 0 ? (1 - P(p, .7, 1)) : 0 }); }); });
  }
  if (code === 'om') {
    cue(76.75, 'pop', .5); cue(76.95, 'chime', .35); const big = el('div', 'A', r); box(big, 540 - 110, 860 - 110, 220, 220);
    Object.assign(big.style, { borderRadius: '50%', background: WHITE, boxShadow: '0 20px 44px rgba(22,21,20,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    big.innerHTML = `<div style="width:100px;height:100px;margin-left:12px">${ICON.play}</div>`;
    const ring = sv('svg', { width: 520, height: 520, viewBox: '-260 -260 520 520', style: 'position:absolute;left:280px;top:600px;overflow:visible' }, r);
    const rb = Array.from({ length: 40 }, (_, i) => sv('rect', { x: -4, y: 0, width: 8, height: 20, rx: 4, fill: i % 10 === 0 ? ORANGE : TEAL, transform: `rotate(${i * 9}) translate(0 140)` }, ring));
    X.push(t => {
      popAt(big, t, 76.7, 81.3); const on = E.back(P(t, 76.9, 77.4)) * (1 - P(t, 81.0, 81.3)); ring.style.opacity = clamp(on);
      rb.forEach((b, i) => b.setAttribute('height', (10 + 70 * env(t) * (.5 + .5 * Math.abs(Math.sin(i * 2.1 + t * 7)))) * clamp(on)));
    });
  }
  return X;
}
C.forEach((c, i) => scene(SCN[i][0], SCN[i][1], s => {
  const pc = photoCard(s.root, c.img, R, c.reveal);
  let dust = [];
  if (c.code === 'om') dust = Array.from({ length: 26 }, (_, k) => { const d = el('div', 'A', pc.card); const sz = 6 + (k % 4) * 3; Object.assign(d.style, { width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: k % 3 ? WHITE : ORANGE, opacity: .7 }); return { d, x: (k * 137) % 840, y: (k * 263) % 990, sp: 20 + (k % 5) * 9 }; });
  const SH = shots(s.root, c.img, SHOTS[c.code], s.t1, pc);
  const X = extrasFor(c.code, s.root);
  const t0 = s.t0;
  ({ slices: () => [0, 1, 2, 3, 4, 5].forEach(k => cue(t0 + .05 + (5 - k) * .07 + .28, 'tap', .25)), circle: () => cue(t0 + .02, 'whoom', .55), tri: () => cue(t0 + .02, 'whoosh', .55),
     blinds: () => [0, 2, 4, 6].forEach(k => cue(t0 + .05 + k * .05 + .2, 'tick', .25)), mosaic: () => [0, 1, 2, 3, 4].forEach(k => cue(t0 + .1 + k * .09 + .2, 'tick', .22)), bands: () => [0, 1, 2].forEach(k => cue(t0 + .05 + k * .1, 'swish', .35)) })[c.reveal]();
  s.update = t => {
    drawReveal(pc, t - s.t0);
    drawCardIdle(pc, t, s.t0, s.t1, c.kb, i);
    SH(t);
    dust.forEach(o => tf(o.d, { x: ((o.x - t * o.sp) % 840 + 840) % 840, y: o.y + Math.sin(t + o.x) * 20 }));
    X.forEach(f => f(t));
  };
}));

// ---------------- FUSHA ----------------
scene(81.55, 89.55, s => {
  const pc = photoCard(s.root, '28df9c22');
  const w = el('div', 'A txt', s.root, 'الفصحى'); Object.assign(w.style, { left: '200px', top: '650px', width: '500px', textAlign: 'center', fontFamily: 'Amiri', fontWeight: 700, fontSize: '170px', lineHeight: 1.3, color: INK });
  const ul = el('div', 'A', s.root); box(ul, 270, 900, 360, 10); Object.assign(ul.style, { background: TEAL, borderRadius: '10px', transformOrigin: 'right' });
  const SH = shots(s.root, '28df9c22', [{ t: 85.9, l: 'L3', in: 'slide', c: [[.52, .48, 1.5], [.77, .17, 1.6], [.58, .78, 1.6]] }], s.t1, pc);
  cue(82.6, 'scribble', .5); cue(83.42, 'zip', .35);
  s.update = t => {
    drawCardIdle(pc, t, s.t0, s.t1, 'out', 2); SH(t);
    const wo = E.in(P(t, 85.88, 86.2)); w.style.display = ul.style.display = wo >= 1 ? 'none' : 'block';
    const q = E.io(P(t, 82.6, 83.5)); w.style.clipPath = `inset(-20% 0 -20% ${((1 - q) * 100).toFixed(1)}%)`;
    tf(w, { x: -1200 * wo, y: Math.sin(t * 1.3 + 2) * 8, o: 1 - wo });
    tf(ul, { x: -1200 * wo, sx: Math.max(.0001, E.out(P(t, 83.4, 83.9))), y: Math.sin(t * 1.3 + 2) * 8, o: 1 - wo });
  };
});

// ---------------- ENGLISH ----------------
scene(89.55, 96.35, s => {
  const pc = photoCard(s.root, '3f8d8263');
  const SH = shots(s.root, '3f8d8263', [{ t: 93.56, l: 'split2v', in: 'zoom', c: [[.55, .62, 1.5], [.83, .3, 1.5]] }], s.t1, pc);
  [0, 1, 2, 3, 4, 5].forEach(i => cue(90.12 + i * .18, 'pop', .3)); cue(94.95, 'chime', .35);
  const LANGS = ['English', 'Français', 'Español', 'Deutsch', 'Türkçe', 'اردو'];
  const chips = LANGS.map((n, i) => { const c = el('div', 'pill txt', s.root, n); c.style.left = 0; c.style.top = 0; if (i === 0) c.style.color = ORANGE; return c; });
  s.update = t => {
    drawCardIdle(pc, t, s.t0, s.t1, 'out', 3); SH(t);
    chips.forEach((c, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 3 + (t - 89.55) * .28, w = c.offsetWidth, h = c.offsetHeight;
      const x = 540 + Math.cos(a) * 330 - w / 2, y = 855 + Math.sin(a) * 470 - h / 2;
      const t0 = 90.1 + i * .18, p = E.back(P(t, t0, t0 + .4)), pulse = 1 + .14 * bell(t, 94.95 + i * .05, .12), out = P(t, 96.05, 96.35);
      tf(c, { x, y, s: Math.max(0, p) * pulse, o: P(t, t0, t0 + .08) * (1 - out) });
    });
  };
});

// ---------------- DRIVE ----------------
scene(96.35, 101.25, s => {
  const r = s.root;
  const pc = photoCard(r, '01285264', { x: 150, y: 360, w: 780, h: 620 });
  const fx = 540, fy = 1170;
  const back = el('div', 'A', r, `<svg viewBox="0 0 340 250" width="340" height="250"><path d="M0 24 a18 18 0 0 1 18 -18 h96 l26 26 h182 a18 18 0 0 1 18 18 v182 a18 18 0 0 1 -18 18 h-304 a18 18 0 0 1 -18 -18z" fill="${ORANGE2}"/></svg>`); box(back, fx - 170, fy - 125, 340, 250);
  const minis = ['dbeecb9c', '29dffb2d', '6932344a', 'f3965dad', '463025a7'].map(k => { const m = el('div', 'card A', r); box(m, fx - 75, fy - 100, 150, 200); Object.assign(m.style, { backgroundImage: `url(${IMG(k)})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '18px', border: `6px solid ${WHITE}` }); return m; });
  const front = el('div', 'A', r, `<svg viewBox="0 0 340 190" width="340" height="190"><rect x="0" y="0" width="340" height="190" rx="20" fill="${ORANGE}"/><rect x="40" y="70" width="260" height="10" rx="5" fill="${WHITE}" opacity=".55"/></svg>`); box(front, fx - 170, fy - 65, 340, 190); front.style.transformOrigin = '50% 100%';
  const play = badge(r, 540, 690, 'play', 170);
  cue(96.62, 'pop', .45); cue(96.7, 'thump', .4); cue(98.0, 'flip', .55); cue(98.4, 'whoosh', .55); [0, 1, 2, 3, 4].forEach(i => cue(98.8 + i * .1, 'tap', .22)); cue(99.95, 'swish', .45); cue(100.37, 'pop', .5); cue(100.42, 'chime', .4);
  s.update = t => {
    drawCardIdle(pc, t, s.t0, s.t1, 'out', 4);
    const fin = E.back(P(t, 96.6, 97.0)), fout = P(t, 100.9, 101.2);
    tf(back, { s: Math.max(0, fin), y: 260 * (1 - E.out(P(t, 96.6, 97.0))), o: 1 - fout });
    const open = E.out(P(t, 98.0, 98.4));
    tf(front, { s: Math.max(0, fin), y: 260 * (1 - E.out(P(t, 96.6, 97.0))), rx: -58 * open, o: 1 - fout });
    minis.forEach((m, i) => {
      const t0 = 98.45 + i * .1, p = E.out(P(t, t0, t0 + .55)), c = E.io(P(t, 99.95, 100.35));
      const tx = (i - 2) * 172, ty = -470 - Math.abs(i - 2) * -18;
      const arc = -160 * Math.sin(Math.PI * p);
      const x = lerp(lerp(0, tx, p), (i - 2) * 14, c), y = lerp(lerp(0, ty, p) + arc, -480, c);
      tf(m, { x, y, r: lerp((i - 2) * 9 * p, (i - 2) * 4, c), s: lerp(.4, 1, p) * lerp(1, 1.15, c), o: (p > 0 ? 1 : 0) * (1 - fout) });
      m.style.zIndex = p > .25 ? 3 : 1;
    });
    front.style.zIndex = 2; back.style.zIndex = 0; play.style.zIndex = 4;
    popAt(play, t, 100.35, 101.2);
  };
});

// ---------------- COLLAGE ----------------
scene(101.25, 104.8, s => {
  const r = s.root;
  const SL = [[330, 480, 400, 300, -6, 'f3965dad'], [760, 520, 330, 420, 5, '29dffb2d'], [300, 840, 360, 430, 4, '6932344a'], [740, 920, 400, 300, -4, '5c73dfca'], [380, 1180, 420, 250, -3, '463025a7'], [790, 1195, 300, 230, 7, 'dbeecb9c']];
  const pol = SL.map(([x, y, w, h, rot, k], i) => {
    const e = el('div', 'A', r); box(e, x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28); Object.assign(e.style, { background: WHITE, borderRadius: '14px', padding: '14px', boxShadow: '0 20px 40px rgba(22,21,20,.22)' });
    const im = el('div', '', e); Object.assign(im.style, { width: '100%', height: '100%', borderRadius: '6px', backgroundImage: `url(${IMG(k)})`, backgroundSize: 'cover', backgroundPosition: 'center' });
    const tape = el('div', 'A', e); box(tape, (w + 28) / 2 - 60, -16, 120, 36); Object.assign(tape.style, { background: TEAL, opacity: .85, borderRadius: '4px', transform: `rotate(${i % 2 ? 6 : -5}deg)` });
    cue(101.4 + i * .15 - .05, 'swish', .3); cue(101.4 + i * .15 + .3, 'paper', .45);
    return { e, rot, i, ang: (i * 60 + 200) * Math.PI / 180 };
  });
  cue(103.55, 'tick', .4); cue(104.48, 'whoosh', .6);
  s.update = t => {
    pol.forEach(({ e, rot, i, ang }) => {
      const t0 = 101.4 + i * .15, p = E.expo(P(t, t0, t0 + .5)), snap = bell(t, 103.55 + i * .03, .1), mv = P(t, 103.8, 104.1);
      const ex = E.in(P(t, 104.5 + i * .03, 104.8));
      tf(e, { x: Math.cos(ang) * 1500 * (1 - p) + Math.sin(t * 1.7 + i) * 14 * mv, y: Math.sin(ang) * 1500 * (1 - p) + Math.sin(t * 2.1 + i * 2) * 12 * mv - 1700 * ex, r: rot + (i % 2 ? 90 : -90) * (1 - p) + Math.sin(t * 1.5 + i) * 2.5 * mv + (i % 2 ? 40 : -40) * ex, s: 1 + .07 * snap });
    });
  };
});

// ---------------- SCRATCH -> LOGO ----------------
const LG = { x: 320, y: 625, k: 440 / 520 };
const lgp = (x, y) => [LG.x + x * LG.k, LG.y + y * LG.k];
const LTRI = [lgp(30, 160), lgp(270, 28), lgp(270, 292)];
const LBARS = [[360, 92, 136, TEAL], [360, 140, 156, ORANGE], [360, 188, 136, TEAL]].map(([x, y, w, c]) => { const [X, Y] = lgp(x, y); return { x: X, y: Y, w: w * LG.k, h: 40 * LG.k, c }; });
scene(104.8, 109.05, s => {
  const svg = sv('svg', { width: 1080, height: 1920, viewBox: '0 0 1080 1920', style: 'position:absolute;left:0;top:0;overflow:visible' }, s.root);
  const grid = []; for (let i = 0; i <= 6; i++) grid.push(sv('line', { x1: 160 + i * 126.7, y1: 380, x2: 160 + i * 126.7, y2: 1300, stroke: TEAL, 'stroke-width': 2, opacity: .45 }, svg));
  for (let j = 0; j <= 7; j++) grid.push(sv('line', { x1: 160, y1: 380 + j * 131.4, x2: 920, y2: 380 + j * 131.4, stroke: TEAL, 'stroke-width': 2, opacity: .45 }, svg));
  const circ = sv('circle', { cx: 300, cy: 540, r: 70, fill: 'none', stroke: TEAL, 'stroke-width': 12 }, svg);
  const squig = sv('path', { d: 'M640 1150 q40 -60 80 0 t80 0 t80 0', fill: 'none', stroke: INK, 'stroke-width': 12, 'stroke-linecap': 'round' }, svg);
  const sq = [[820, 500, ORANGE], [240, 1170, INK], [860, 980, TEAL]].map(([x, y, c]) => sv('rect', { x: -22, y: -22, width: 44, height: 44, rx: 8, fill: c, transform: `translate(${x} ${y})` }, svg));
  const T0 = [[320, 840], [620, 660], [620, 1020]];
  const tri = sv('polygon', { fill: ORANGE, 'fill-opacity': 0, stroke: ORANGE, 'stroke-width': 16, 'stroke-linejoin': 'round' }, svg);
  const B0 = [[680, 770, 150], [680, 840, 180], [680, 910, 150]];
  const bars = LBARS.map(b => sv('rect', { fill: b.c, rx: 17 }, svg));
  cue(105.0, 'zip', .3); cue(105.55, 'zip', .4); cue(105.9, 'zip', .3); cue(106.2, 'zip', .3); [0, 1, 2].forEach(i => cue(106.38 + i * .12, 'pop', .3)); cue(106.62, 'pop', .45); [0, 1, 2].forEach(i => cue(106.8 + i * .08, 'tick', .3)); cue(108.3, 'whoosh', .6); cue(108.98, 'thump', .55); cue(109.0, 'shimmer', .4);
  const len = el => { try { return el.getTotalLength(); } catch (e) { return 1000; } };
  s.update = t => {
    const gout = 1 - P(t, 108.3, 108.8);
    grid.forEach((g, i) => { const L = 1000, p = E.out(P(t, 105.0 + i * .03, 105.5 + i * .03)); g.setAttribute('stroke-dasharray', `${L * p} ${L}`); g.setAttribute('opacity', .45 * gout); });
    const cp = E.out(P(t, 105.9, 106.4)), cl = 440; circ.setAttribute('stroke-dasharray', `${cl * cp} ${cl}`);
    const orb = P(t, 107.2, 108.4);
    circ.setAttribute('transform', `translate(${Math.sin(t * 3) * 30 * orb} ${-Math.cos(t * 3) * 20 * orb - 600 * E.in(P(t, 108.35, 108.8))})`); circ.setAttribute('opacity', 1 - P(t, 108.5, 108.8));
    const sp = E.out(P(t, 106.2, 106.8)), sl = 300; squig.setAttribute('stroke-dasharray', `${sl * sp} ${sl}`);
    squig.setAttribute('transform', `translate(${Math.sin(t * 6) * 12 * orb} ${700 * E.in(P(t, 108.35, 108.8))})`);
    sq.forEach((e, i) => { const [x, y] = [[820, 500], [240, 1170], [860, 980]][i]; const p = E.back(P(t, 106.75 + i * .08, 107.1 + i * .08)), ex = E.in(P(t, 108.35, 108.75)); e.setAttribute('transform', `translate(${x + (x - 540) * ex * 2} ${y + (y - 860) * ex * 2}) rotate(${t * 120 + i * 30}) scale(${Math.max(0, p)})`); });
    // triangle
    const tp = E.out(P(t, 105.55, 106.2)), m = E.io(P(t, 108.3, 109.0)), bounce = P(t, 107.2, 108.3);
    const sc = 1 + .06 * Math.sin(t * 8) * bounce, rot = Math.sin(t * 4) * 4 * bounce;
    const cx = 520, cy = 840, cos = Math.cos(rot * Math.PI / 180), sin = Math.sin(rot * Math.PI / 180);
    const pts = T0.map(([x, y], i) => { let dx = (x - cx) * sc, dy = (y - cy) * sc; const rx = cx + dx * cos - dy * sin, ry = cy + dx * sin + dy * cos; return [lerp(rx, LTRI[i][0], m), lerp(ry, LTRI[i][1], m)]; });
    tri.setAttribute('points', pts.map(p => p.join(',')).join(' '));
    const per = 1100; tri.setAttribute('stroke-dasharray', `${per * tp} ${per}`); tri.setAttribute('fill-opacity', E.out(P(t, 106.6, 106.9)));
    tri.setAttribute('stroke-width', lerp(16, 28 * LG.k, m));
    bars.forEach((b, i) => {
      const g = E.back(P(t, 106.3 + i * .12, 106.75 + i * .12)), pul = 1 + .12 * Math.sin(t * 9 - i) * bounce;
      const w = lerp(B0[i][2] * Math.max(0, g) * pul, LBARS[i].w, m), h = lerp(44, LBARS[i].h, m), x = lerp(B0[i][0], LBARS[i].x, m), y = lerp(B0[i][1], LBARS[i].y, m);
      b.setAttribute('x', x); b.setAttribute('y', y); b.setAttribute('width', Math.max(0, w)); b.setAttribute('height', h); b.setAttribute('rx', h / 2);
    });
  };
});

// ---------------- OUTRO ----------------
scene(109.05, 117.1, s => {
  const r = s.root;
  const svg = sv('svg', { width: 1080, height: 1920, viewBox: '0 0 1080 1920', style: 'position:absolute;left:0;top:0' }, r);
  const tri = sv('polygon', { points: LTRI.map(p => p.join(',')).join(' '), fill: ORANGE, stroke: ORANGE, 'stroke-width': 28 * LG.k, 'stroke-linejoin': 'round' }, svg);
  const bars = LBARS.map(b => sv('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: b.h / 2, fill: b.c }, svg));
  const col = el('div', 'A', r); Object.assign(col.style, { left: 0, top: '235px', width: '1080px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' });
  const h1 = el('div', 'big txt', col); h1.style.fontSize = '90px';
  const hw = [['بأي', 109.25], ['لهجة..', 109.78], ['وبأي', 110.3], ['لغة', 110.88]].map(([w, t0]) => { const sp = el('span', '', h1, w); Object.assign(sp.style, { display: 'inline-block', margin: '0 12px' }); return [sp, t0]; });
  const h2 = el('div', 'big txt', col, `فكرتك <span class="kw">بتتحرك</span>`); h2.style.fontSize = '58px'; h2.style.fontWeight = 800;
  const div = el('div', 'A', r); box(div, 140, 540, 800, 6); Object.assign(div.style, { background: TEAL, borderRadius: '6px' });
  const wm = el('div', 'A big txt', r, `إبداع <span class="kw">بيتحرك</span>`); Object.assign(wm.style, { left: 0, top: '925px', width: '1080px', fontSize: '92px' });
  const frow = el('div', 'A', r); Object.assign(frow.style, { left: 0, top: '1085px', width: '1080px', display: 'flex', justifyContent: 'center', gap: '26px' });
  const fl = C.map(c => { const g = el('div', '', frow); Object.assign(g.style, { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', willChange: 'transform' }); const f = el('div', 'flag', g, `<img src="../assets/flags/${c.code}.svg">`); Object.assign(f.style, { width: '128px', height: '96px' }); const n = el('div', 'txt', g, c.name); Object.assign(n.style, { fontWeight: 600, fontSize: '30px', lineHeight: 1.2 }); return g; });
  const cta = el('div', 'A', r); Object.assign(cta.style, { left: 0, top: '1290px', width: '1080px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '22px' });
  const pill = el('div', 'txt', cta, 'ابعتلنا دلوقتي'); Object.assign(pill.style, { background: ORANGE, color: WHITE, fontWeight: 800, fontSize: '54px', lineHeight: 1.2, padding: '24px 76px', borderRadius: '999px', boxShadow: `0 18px 36px rgba(229,71,15,.35)` });
  const sub = el('div', 'txt', cta, `واتساب <span dir="ltr" style="display:inline-block;font-weight:800">+20 113 080 8848</span>`); Object.assign(sub.style, { fontWeight: 600, fontSize: '34px', lineHeight: 1.2 });
  [109.25, 109.78, 110.3, 110.88].forEach(x => cue(x, 'pop', .25)); cue(109.3, 'zip', .3); cue(111.28, 'swish', .45); cue(113.05, 'tick', .3); C.forEach((c, i) => cue(113.55 + i * .1, 'pop', .3)); cue(114.45, 'pop', .5); cue(114.5, 'chime', .45);
  s.update = t => {
    hw.forEach(([sp, t0], i) => { const p = P(t, t0 - .03, t0 + .3); tf(sp, { y: 50 * (1 - E.out(p)), s: lerp(.5, 1, E.back(p)), o: P(t, t0 - .03, t0 + .08) }); });
    const p2 = P(t, 113.05, 113.4); tf(h2, { y: 30 * (1 - E.out(p2)), o: p2 });
    tf(div, { sx: Math.max(.0001, E.io(P(t, 109.3, 109.9))) });
    const breathe = 1 + .03 * Math.sin(t * 3);
    tri.setAttribute('transform', `translate(${(LTRI[0][0] + LTRI[1][0]) / 2} 760) scale(${breathe}) translate(${-(LTRI[0][0] + LTRI[1][0]) / 2} -760)`);
    bars.forEach((b, i) => { const k = 1 + .18 * env(t) * Math.abs(Math.sin(t * 6 + i)); b.setAttribute('width', LBARS[i].w * k); });
    const pw = E.io(P(t, 111.28, 111.9)); wm.style.clipPath = `inset(-20% 0 -20% ${((1 - pw) * 100).toFixed(1)}%)`; tf(wm, { y: 20 * (1 - pw) });
    fl.forEach((g, i) => { const t0 = 113.5 + i * .1, p = E.back(P(t, t0, t0 + .4)); tf(g, { y: 60 * (1 - E.out(P(t, t0, t0 + .4))), s: Math.max(0, p), o: P(t, t0, t0 + .1) }); });
    const pc = E.back(P(t, 114.4, 114.85)); tf(pill, { s: Math.max(0, pc) * (1 + .035 * Math.sin(t * 5) * P(t, 115, 115.5)) , o: P(t, 114.4, 114.5) });
    tf(sub, { o: P(t, 114.7, 115.0), y: 20 * (1 - E.out(P(t, 114.7, 115.0))) });
  };
});

// ---------------- wipe ----------------
WIPES.forEach(w => cue(w - .3, 'whooshBig', .7));
const wipeSvg = $('wipe');
const wT = sv('polygon', { fill: TEAL }, wipeSvg), wO = sv('polygon', { fill: ORANGE }, wipeSvg);
function triPts(X) { return `${X},960 ${X + 3400},${960 - 3086} ${X + 3400},${960 + 3086}`; }
function drawWipe(t) {
  const w = WIPES.find(c => t > c - .4 && t < c + .34);
  if (w === undefined) { wipeSvg.style.display = 'none'; return; }
  wipeSvg.style.display = 'block';
  const e = E.io(P(t, w - .38, w + .32)), X = 1100 - 4600 * e;
  wT.setAttribute('points', triPts(X - 170)); wO.setAttribute('points', triPts(X));
}

// ---------------- frame ----------------
const SHAKES = [[2.24, 14], ...GT.map(g => [g, 7]), [GEND, 10], [21.6, 6], [103.55, 6]];
function seek(t) {
  t = Math.max(0, t);
  for (const s of SCENES) { const vis = t >= s.t0 && t < s.t1; s.root.style.display = vis ? 'block' : 'none'; if (vis) s.update(t); }
  drawMap(t); drawParticles(t); drawHeader(t); drawCaptions(t); drawWipe(t);
  const lv = P(t, 9.3, 9.8) * (1 - P(t, 108.6, 109.0)); tf($('logo'), { o: lv, x: -30 * (1 - E.out(P(t, 9.3, 9.8))) });
  drawWave(t, t < 2.85 ? 0 : 1);
  let sx = 0, sy = 0; for (const [t0, a] of SHAKES) { const d = decay(t, t0, .12) * a; sx += Math.sin(t * 91) * d; sy += Math.cos(t * 77) * d; }
  let punch = 0; SCN.forEach(([a]) => punch += decay(t, a - .1, .18) * .018);
  world.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) scale(${1 + punch})`;
}
window.seek = seek;
window.DURATION = 117.0;
window.textCheck = function () {
  const els = [...document.querySelectorAll('.txt')].filter(e => { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; let n = e, o = 1; while (n && n !== document.body) { const s = getComputedStyle(n); o *= +s.opacity; if (s.display === 'none') return false; n = n.parentElement; } return o > .5; });
  const rs = els.map(e => { const rg = document.createRange(); rg.selectNodeContents(e); return { e, r: rg.getBoundingClientRect() }; }).filter(x => x.r.width > 1 && x.r.height > 1);
  const hits = [];
  rs.forEach((a, i) => {
    const { r } = a; if (r.left < 30 || r.right > 1050 || r.top < 90 || r.bottom > 1850) hits.push(['out', a.e.textContent.slice(0, 20), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
    rs.slice(i + 1).forEach(b => { if (a.e.contains(b.e) || b.e.contains(a.e)) return; const ix = Math.min(r.right, b.r.right) - Math.max(r.left, b.r.left), iy = Math.min(r.bottom, b.r.bottom) - Math.max(r.top, b.r.top); if (ix > 2 && iy > 2) hits.push(['overlap', a.e.textContent.slice(0, 20), b.e.textContent.slice(0, 20)]); });
  });
  return hits;
};
window.READY = (async () => { const ft='إبداع بيتحرك الفصحى ض English Français Türkçe اردو 0123'; await Promise.all(['500','600','800','900'].map(w=>document.fonts.load(`${w} 60px Alexandria`,ft)).concat([document.fonts.load('700 60px Amiri',ft)])); await document.fonts.ready; await Promise.all(['dbeecb9c','29dffb2d','6932344a','f3965dad','5c73dfca','463025a7','28df9c22','3f8d8263','01285264'].map(k=>new Promise(r=>{const im=new Image();im.onload=im.onerror=r;im.src=IMG(k);}))); await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); const urls = new Set(); document.querySelectorAll('*').forEach(e => { const m = (e.style.backgroundImage || '').match(/url\("?([^")]+)"?\)/); if (m) urls.add(m[1]); }); await Promise.all([...urls].map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = u; }))); seek(0); return true; })();
