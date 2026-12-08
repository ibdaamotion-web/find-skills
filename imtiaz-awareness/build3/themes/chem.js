// V17 — chemistry lab: a chalkboard where equations write themselves, rotating 3D ball-and-stick molecules that react,
// a yellow-green gas plume, photos seen through a round-bottom flask, hazard-triangle safety cards,
// periodic-table tiles for key caption words, and molecules that assemble around the logo.
const THEME = (() => {
const css = `
#stage{background:#16213a}
.board{left:0;top:0;width:1080px;height:1920px;background:radial-gradient(ellipse at 30% 25%,#2b3a5e 0%,#1d2944 55%,#141c30 100%)}
.board:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 70% 60%,rgba(255,255,255,.05),transparent 30%),radial-gradient(circle at 20% 80%,rgba(255,255,255,.04),transparent 25%),radial-gradient(circle at 80% 15%,rgba(255,255,255,.035),transparent 20%)}
.board:after{content:'';position:absolute;inset:0;border:22px solid #6b4a2c;box-shadow:inset 0 0 0 6px #4a311b,inset 0 0 80px rgba(0,0,0,.5)}
.ch{z-index:30;font-family:ReemKufi,Cairo,'DejaVu Sans';font-weight:700;color:#f2f0e6;white-space:nowrap;text-shadow:0 0 2px rgba(255,255,255,.6),2px 2px 0 rgba(0,0,0,.15);opacity:.95}
.ch.red{color:#ff6a5e}.ch.yel{color:#e9f27a}.ch.blue{color:#9fd3ff}
.ch .tl{direction:ltr;unicode-bidi:embed;font-family:Cairo;font-weight:800}
.mol{left:0;top:0;width:1080px;height:1920px;z-index:25;pointer-events:none}
.gasL{left:0;top:0;width:1080px;height:1920px;z-index:26;pointer-events:none;overflow:hidden}
.gasL i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(205,235,90,.55),rgba(170,220,60,0) 70%);filter:blur(16px)}
.fl{z-index:22}
.pour{z-index:24}
.safe{left:90px;right:90px;top:300px;z-index:32;display:flex;flex-direction:column;align-items:center}
.safe .tri{width:340px;height:300px}
.safe .no{margin-top:10px;font-family:ReemKufi,Cairo;font-size:44px;color:#e9f27a;white-space:nowrap}
.safe .tt{margin-top:14px;font-family:ReemKufi,Cairo;font-weight:700;font-size:70px;line-height:1.35;color:#f2f0e6;text-align:center;white-space:nowrap}
.cap{left:40px;right:40px;top:1400px;z-index:50;display:flex;justify-content:center}
.capin{display:flex;align-items:flex-end;gap:16px;flex-direction:row;white-space:nowrap;background:rgba(10,16,30,.55);border-radius:22px;padding:14px 26px}
.capin .w{font-family:Cairo;font-weight:800;font-size:60px;line-height:1.3;color:#e9e6da;opacity:.5}
.capin .w.on{opacity:1;color:#fff}.capin .w.done{opacity:1}
.capin .tile{display:flex;flex-direction:column;align-items:center;min-width:120px;border:5px solid #e9f27a;border-radius:10px;padding:2px 14px 6px;background:rgba(233,242,122,.08);opacity:.45}
.capin .tile.on,.capin .tile.done{opacity:1}
.capin .tile.on{background:#e9f27a}.capin .tile.on b,.capin .tile.on span{color:#16213a}
.capin .tile b{direction:ltr;font-family:Cairo,'DejaVu Sans';font-weight:900;font-size:58px;line-height:1.1;color:#e9f27a}
.capin .tile span{font-family:Cairo;font-weight:800;font-size:30px;color:#e9e6da}
.capin .tile.red{border-color:#ff6a5e}.capin .tile.red b{color:#ff6a5e}.capin .tile.red.on{background:#ff6a5e}
.src{z-index:55;left:50%;top:1680px}
.srcin{font-family:Cairo;font-weight:700;font-size:30px;color:#cfd6e6;border:3px dashed rgba(233,242,122,.6);border-radius:12px;padding:6px 20px;white-space:nowrap}
.srcin b{font-weight:900;direction:ltr;unicode-bidi:embed;color:#e9f27a}
.lg{left:340px;top:520px;width:400px;height:400px;border-radius:50%;z-index:34;object-fit:cover;box-shadow:0 0 0 10px #f2f0e6}
.endt{left:60px;right:60px;z-index:36;text-align:center;font-family:ReemKufi,Cairo;font-weight:700;color:#f2f0e6;white-space:nowrap}
`;
const ATOM = { Cl: ['#9be564', '#3f8a1e', 36], O: ['#ff7a6e', '#b3261e', 30], N: ['#8fc2ff', '#2a5fb8', 31], H: ['#ffffff', '#a9b1c2', 20], Na: ['#c9a2ff', '#6a3fb8', 38] };
const MOL = {
  bleach: { a: [['Na', -1.7, 0, 0], ['O', 0, 0, 0], ['Cl', 1.4, 0.5, 0.2]], b: [[0, 1], [1, 2]] },
  nh3: { a: [['N', 0, 0.2, 0], ['H', 0.95, -0.35, 0.3], ['H', -0.55, -0.35, 0.85], ['H', -0.45, -0.35, -0.9]], b: [[0, 1], [0, 2], [0, 3]] },
  nh2cl: { a: [['N', 0, 0, 0], ['H', -0.85, -0.55, 0.45], ['H', -0.85, -0.55, -0.45], ['Cl', 1.4, 0.35, 0]], b: [[0, 1], [0, 2], [0, 3]] },
  hcl: { a: [['H', -0.7, 0, 0], ['Cl', 0.7, 0, 0]], b: [[0, 1]] },
  cl2: { a: [['Cl', -0.75, 0, 0], ['Cl', 0.75, 0, 0]], b: [[0, 1]] },
};
const TILES = { 'الكلور': 'Cl', 'والكلور': 'Cl', 'النشادر': 'NH₃', 'غاز': '(g)', 'غازات': '(g)', 'سام': '☠', 'السامة': '☠', 'الكلورامين': 'NH₂Cl', 'حمض': 'H⁺', 'قاتلة': '☠', 'كحة': '!', 'هوا': 'O₂', 'الطوارئ': '+', 'كيميا': 'Lab', 'الكيميا': 'Lab' };
const RED = new Set(['☠', '!', '+']);
let S, molSvg, gasL, gasBlobs = [], chalks = [], flasks = [], pours = [], safes = [], cap, capin, srcs = [], lg, endt1, endt2;
function nrmw(w) { return w.replace(/[ً-ْـ«»…،.:؟!,]/g, ''); }
function build(H, spec) {
  S = spec; H.el('board');
  molSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); molSvg.setAttribute('width', 1080); molSvg.setAttribute('height', 1920); molSvg.setAttribute('class', 'L mol');
  molSvg.innerHTML = '<defs>' + Object.entries(ATOM).map(([k, [c1, c2]]) => `<radialGradient id="g${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`).join('') + '</defs><g class="mg"></g>';
  H.stage.appendChild(molSvg);
  gasL = H.el('gasL'); const r = rng(17);
  for (let i = 0; i < 46; i++) { const e = document.createElement('i'); const s = 120 + r() * 260; e.style.width = e.style.height = s + 'px'; e._s = s; e._a = r(); e._b = r(); e._c = r(); gasL.appendChild(e); gasBlobs.push(e); }
  for (const f of H.beats('flask')) { const d = H.el('fl', flaskSVG(f, H), `left:${f.x}px;top:${f.y}px`); flasks.push([f, d]); }
  for (const p of H.beats('pour')) { const d = H.el('pour', pourSVG(), `left:${p.x}px;top:${p.y}px`); pours.push([p, d]); }
  for (const c of H.beats('chalk')) { const d = H.el('ch tx ' + (c.cls || ''), c.text, `left:${c.x}px;top:${c.y}px;font-size:${c.fs || 72}px`); H.fit(d, c.maxw || (1020 - c.x), c.fs || 72, 30); chalks.push([c, d]); }
  for (const s of H.beats('safe')) { const d = H.el('safe', `<svg class="tri" viewBox="0 0 340 300"><path d="M170 14 L326 286 L14 286Z" fill="#ffd23f" stroke="#111" stroke-width="16" stroke-linejoin="round"/>${ICON[s.icon]}</svg><div class="no tx">قاعدة سلامة ${s.n}</div><div class="tt tx">${s.text}</div>`); H.fit(d.querySelector('.tt'), 900, 70, 36); safes.push([s, d]); }
  cap = H.el('cap', '<div class="capin"></div>'); capin = cap.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  lg = document.createElement('img'); lg.src = S.logo; lg.className = 'L lg'; H.stage.appendChild(lg);
  const e = H.one('end');
  endt1 = H.el('endt tx', e.title, 'top:1080px;font-size:66px'); endt2 = H.el('endt tx', e.title2, 'top:1190px;font-size:52px;color:#e9f27a');
  H.fit(endt1, 960, 66, 36); H.fit(endt2, 960, 52, 30);
}
const ICON = {
  mix: '<g stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"><path d="M110 250 L130 150 L150 250Z" fill="#111"/><path d="M190 250 L210 150 L230 250Z" fill="#111"/><path d="M120 120 L220 220 M220 120 L120 220" stroke="#DD352A" stroke-width="18"/></g>',
  one: '<g fill="#111"><path d="M150 120 h40 v30 l30 90 a10 10 0 0 1 -10 14 h-80 a10 10 0 0 1 -10 -14 l30 -90z"/></g><text x="170" y="236" text-anchor="middle" font-family="Cairo" font-weight="900" font-size="54" fill="#ffd23f">1</text>',
  win: '<g stroke="#111" stroke-width="12" fill="none"><rect x="110" y="120" width="120" height="130"/><path d="M170 120 v130 M110 185 h120"/><path d="M240 140 q30 20 0 40 M250 190 q30 20 0 40" stroke-linecap="round"/></g>',
  out: '<g stroke="#111" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="190" y="110" width="60" height="150"/><circle cx="130" cy="130" r="14" fill="#111"/><path d="M130 150 l-10 50 l30 50 M120 200 l-30 40 M125 170 l40 10 l20 -20"/></g>',
  er: '<g fill="#DD352A"><rect x="150" y="110" width="40" height="140" rx="6"/><rect x="100" y="160" width="140" height="40" rx="6"/></g>',
};
function flaskSVG(f, H) {
  const id = 'fc' + Math.round(f.t * 10);
  return `<svg width="560" height="720" viewBox="0 0 560 720"><defs><clipPath id="${id}"><path d="M215 20 h130 v190 A250 250 0 1 1 215 210 Z"/></clipPath></defs>
   <g clip-path="url(#${id})"><image class="fi" href="${H.img(f.img)}" x="-40" y="-20" width="640" height="780" preserveAspectRatio="xMidYMid slice"/>
   <rect width="560" height="720" fill="rgba(160,220,255,.08)"/></g>
   <path d="M215 20 h130 v190 A250 250 0 1 1 215 210 Z" fill="none" stroke="#e8f4ff" stroke-width="12" opacity=".9"/>
   <path d="M200 20 h160" stroke="#e8f4ff" stroke-width="18" stroke-linecap="round"/>
   <path d="M120 360 A200 200 0 0 1 200 260" stroke="#fff" stroke-width="16" fill="none" opacity=".45" stroke-linecap="round"/></svg>`;
}
function pourSVG() {
  return `<svg width="900" height="700" viewBox="0 0 900 700">
   <g class="fa" transform="translate(250 380)"><path d="M-60 -200 h120 M-40 -200 v110 L-150 120 a20 20 0 0 0 18 30 h264 a20 20 0 0 0 18 -30 L40 -90 v-110" fill="rgba(200,230,255,.12)" stroke="#e8f4ff" stroke-width="10" stroke-linejoin="round"/>
    <path class="la" d="M-120 70 L120 70 L150 120 a20 20 0 0 1 -18 30 h-264 a20 20 0 0 1 -18 -30Z" fill="#f2f6c8" opacity=".85"/><text x="0" y="40" text-anchor="middle" font-family="Cairo" font-weight="900" font-size="44" fill="#e9f27a">كلور</text></g>
   <path class="st" d="M0 0" stroke="#f2f6c8" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>
   <g transform="translate(650 430)"><path d="M-60 -200 h120 M-40 -200 v110 L-150 120 a20 20 0 0 0 18 30 h264 a20 20 0 0 0 18 -30 L40 -90 v-110" fill="rgba(200,230,255,.12)" stroke="#e8f4ff" stroke-width="10" stroke-linejoin="round"/>
    <path class="lb" d="M-100 40 L100 40 L150 120 a20 20 0 0 1 -18 30 h-264 a20 20 0 0 1 -18 -30Z" fill="#7fd0ff" opacity=".8"/><text x="0" y="10" text-anchor="middle" font-family="Cairo" font-weight="900" font-size="40" fill="#9fd3ff">منظف</text>
    <g class="bub"></g></g></svg>`;
}
function drawMol(g, kind, cx, cy, s, ang, tilt, alpha, H) {
  const m = MOL[kind]; const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), stt = Math.sin(tilt);
  const P = m.a.map(([el, x, y, z]) => { let X = x * ca + z * sa, Z = -x * sa + z * ca; let Y = y * ct - Z * stt; Z = y * stt + Z * ct; const k = 1 / (1 + Z * 0.08); return [el, cx + X * 70 * s * k, cy + Y * 70 * s * k, Z, k]; });
  let out = m.b.map(([i, j]) => `<line x1="${P[i][1].toFixed(1)}" y1="${P[i][2].toFixed(1)}" x2="${P[j][1].toFixed(1)}" y2="${P[j][2].toFixed(1)}" stroke="#dfe6f2" stroke-width="${(12 * s).toFixed(1)}" stroke-linecap="round" opacity="${alpha}"/>`).join('');
  out += P.map((p, i) => [p, i]).sort((a, b) => b[0][3] - a[0][3]).map(([p]) => `<circle cx="${p[1].toFixed(1)}" cy="${p[2].toFixed(1)}" r="${(ATOM[p[0]][2] * s * p[4]).toFixed(1)}" fill="url(#g${p[0]})" opacity="${alpha}"/>`).join('');
  return out;
}
function render(t, H) {
  // molecules + reactions
  let svgOut = '';
  for (const rx of H.beats('rxn')) {
    if (t < rx.t || t >= rx.t1) continue; const a = t - rx.t; const fade = cl((t - rx.t) / 0.4) * (1 - prog(t, rx.t1 - 0.4, 0.4));
    const qm = prog(t, rx.mt - 0.9, 0.9); const ang = a * 0.9;
    if (t < rx.mt) {
      const dx = lerp(300, 150, E.in(qm)); svgOut += drawMol(null, rx.a, rx.x - dx, rx.y + Math.sin(a * 2) * 10, rx.s || 1, ang, 0.3, fade, H) + drawMol(null, rx.b, rx.x + dx, rx.y - Math.sin(a * 2) * 10, rx.s || 1, -ang * 1.2, -0.2, fade, H);
    } else {
      const qp = prog(t, rx.mt, 0.5); const fl = 1 - qp;
      svgOut += `<circle cx="${rx.x}" cy="${rx.y}" r="${(60 + 300 * qp).toFixed(0)}" fill="none" stroke="#e9f27a" stroke-width="${(14 * fl).toFixed(1)}" opacity="${fl}"/>`;
      svgOut += drawMol(null, rx.p, rx.x, rx.y, (rx.s || 1) * (0.4 + 0.6 * E.back(qp)) * 1.25, ang * 1.4, 0.35, fade, H);
    }
  }
  // end: atoms swirl into a ring around the logo
  const e = H.one('end');
  if (t >= e.t) { const q = prog(t, e.t, 1.6); const els = ['Cl', 'O', 'N', 'H', 'Cl', 'Na', 'N', 'H', 'Cl', 'O', 'H', 'N', 'Cl', 'H', 'O', 'N', 'Cl', 'H'];
    els.forEach((el, i) => { const a0 = i / els.length * Math.PI * 2 + t * 0.6; const R = lerp(900, 270, E.out(q)); const x = 540 + Math.cos(a0 + (1 - q) * 3) * R, y = 720 + Math.sin(a0 + (1 - q) * 3) * R;
      svgOut += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ATOM[el][2] * 0.8}" fill="url(#g${el})"/>`; });
    for (let i = 0; i < els.length; i++) { const a0 = i / els.length * Math.PI * 2 + t * 0.6, a1 = (i + 1) / els.length * Math.PI * 2 + t * 0.6; const R = 270;
      if (q > 0.85) svgOut = `<line x1="${540 + Math.cos(a0) * R}" y1="${720 + Math.sin(a0) * R}" x2="${540 + Math.cos(a1) * R}" y2="${720 + Math.sin(a1) * R}" stroke="#dfe6f2" stroke-width="10" opacity="${prog(t, e.t + 1.4, 0.4)}"/>` + svgOut; } }
  molSvg.querySelector('.mg').innerHTML = svgOut;
  lg.style.opacity = t >= e.t + 1.2 ? prog(t, e.t + 1.2, 0.5) : 0; lg.style.transform = `scale(${0.5 + 0.5 * E.back(prog(t, e.t + 1.2, 0.6))}) rotate(${(1 - E.out(prog(t, e.t + 1.2, 0.8))) * -90}deg)`;
  // gas plume
  let amt = 0, gx = 540, gy = 1300, spread = 1; for (const g of H.beats('gas')) if (t >= g.t && t < g.t1) { amt = Math.max(amt, cl((t - g.t) / 1.2) * (1 - prog(t, g.t1 - 0.8, 0.8)) * (g.amt || 1)); gx = g.x; gy = g.y; spread = g.spread || 1; }
  gasL.style.opacity = amt;
  if (amt > 0) gasBlobs.forEach((b, i) => { const life = ((t * (0.18 + b._a * 0.15) + b._b) % 1); const x = gx + (b._c - 0.5) * 300 * spread * (0.3 + life) + Math.sin(t + i) * 40; const y = gy - life * 1100 * spread;
    b.style.transform = `translate(${x - b._s / 2}px,${y - b._s / 2}px) scale(${0.6 + life * 1.6})`; b.style.opacity = Math.sin(life * Math.PI); });
  // flasks (photos)
  flasks.forEach(([f, d]) => { const on = t >= f.t && t < f.t1; d.style.opacity = on ? cl((t - f.t) / 0.4) * (1 - prog(t, f.t1 - 0.4, 0.4)) : 0; if (!on) return;
    const q = prog(t, f.t, 0.7); d.style.transform = `translateY(${(1 - E.back(q)) * 140}px) rotate(${Math.sin((t - f.t) * 1.2) * 1.5}deg) scale(${f.s || 1})`; d.style.transformOrigin = '50% 0';
    d.querySelector('.fi').setAttribute('transform', `translate(${-30 * prog(t, f.t, f.t1 - f.t)} 0)`); });
  // pouring flasks + bubbles
  pours.forEach(([p, d]) => { const on = t >= p.t && t < p.t1; d.style.opacity = on ? cl((t - p.t) / 0.4) * (1 - prog(t, p.t1 - 0.4, 0.4)) : 0; if (!on) return;
    const qt = E.inout(prog(t, p.pour, 0.8)); d.querySelector('.fa').setAttribute('transform', `translate(${250 + qt * 120} ${380 - qt * 140}) rotate(${qt * 62})`);
    const ps = prog(t, p.pour + 0.6, 0.3) * (1 - prog(t, p.stop, 0.3)); const sx = 250 + 120 + 130, sy = 380 - 140 - 60;
    d.querySelector('.st').setAttribute('d', ps > 0 ? `M${sx} ${sy} Q ${sx + 80} ${sy + 20} ${sx + 110} ${sy + 60 + 220 * ps}` : 'M0 0'); d.querySelector('.st').style.opacity = ps > 0 ? 0.9 : 0;
    const lb = d.querySelector('.lb'); const rise = prog(t, p.pour + 0.6, 2.2) * 50; lb.setAttribute('d', `M${-100 - rise * 0.5} ${40 - rise} L${100 + rise * 0.5} ${40 - rise} L150 120 a20 20 0 0 1 -18 30 h-264 a20 20 0 0 1 -18 -30Z`);
    lb.setAttribute('fill', t >= p.boil ? '#c9e86a' : '#7fd0ff');
    let bub = ''; if (t >= p.boil) { const r = rng(Math.floor(t * 12)); for (let i = 0; i < 14; i++) { const ph = ((t * (0.8 + (i % 5) * 0.2) + i * 0.13) % 1); bub += `<circle cx="${(-110 + (i * 37) % 220).toFixed(0)}" cy="${(120 - ph * 140).toFixed(0)}" r="${(6 + (i % 4) * 4) * (1 - ph * 0.4)}" fill="none" stroke="#efffb0" stroke-width="4" opacity="${1 - ph}"/>`; } }
    d.querySelector('.bub').innerHTML = bub; });
  // chalk writing (draw-on, right to left)
  chalks.forEach(([c, d]) => { const on = t >= c.t && t < c.t1; d.style.opacity = on ? 0.95 * (1 - prog(t, c.t1 - 0.3, 0.3)) : 0; if (!on) return;
    const q = prog(t, c.t, c.dur || 0.8); d.style.clipPath = `inset(-30px 0 -30px ${100 - 100 * q}%)`; d.dataset.nochk = q < 1 ? '1' : ''; });
  safes.forEach(([s, d]) => { const on = t >= s.t && t < s.t1; d.style.opacity = on ? cl((t - s.t) / 0.3) * (1 - prog(t, s.t1 - 0.3, 0.3)) : 0; if (!on) return;
    const q = prog(t, s.t, 0.6); const tri = d.querySelector('.tri'); tri.style.transform = `rotate(${(1 - E.back(q)) * -180}deg) scale(${0.3 + 0.7 * E.back(q)})`;
    d.querySelector('.tt').style.clipPath = `inset(-30px 0 -30px ${100 - 100 * prog(t, s.t + 0.3, 0.7)}%)`; d.dataset.nochk = q < 1 ? '1' : ''; });
  // caption with periodic-table tiles
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) {
    if (cap._id !== c.id) { cap._id = c.id; capin.innerHTML = c.c.w.map(w => { const sy = TILES[nrmw(w[0])]; return sy ? `<div class="tile tx ${RED.has(sy) ? 'red' : ''}"><b>${sy}</b><span>${w[0]}</span></div>` : `<div class="w tx">${w[0]}</div>`; }).join('');
      capin.style.transform = ''; const W0 = capin.scrollWidth; if (W0 > 990) capin.style.transform = `scale(${990 / W0})`; }
    [...capin.children].forEach((el, i) => { el.classList.toggle('on', i === c.i); el.classList.toggle('done', i < c.i); if (el.classList.contains('tile')) { const q = i === c.i ? c.q : 1; el.style.transform = i === c.i ? `translateY(${-10 * Math.sin(Math.PI * q)}px)` : ''; } });
    cap.style.opacity = c.qc * (1 - c.qo);
  } else cap.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .3) * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = 'translateX(-50%)'; });
  const q1 = prog(t, e.title_t, 0.9), q2 = prog(t, e.title2_t, 1.0);
  endt1.style.opacity = t >= e.title_t ? 1 : 0; endt1.style.clipPath = `inset(-30px 0 -30px ${100 - 100 * q1}%)`;
  endt2.style.opacity = t >= e.title2_t ? 1 : 0; endt2.style.clipPath = `inset(-30px 0 -30px ${100 - 100 * q2}%)`;
}
return { css, build, render };
})();
