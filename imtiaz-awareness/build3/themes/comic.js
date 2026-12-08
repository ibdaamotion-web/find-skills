// V12 — comic-book magazine: halftone pages that turn, inked panels slamming in, onomatopoeia, speech-bubble captions,
// hero-guide numbering, and a back cover with a POW star logo.
const THEME = (() => {
const css = `
#stage{background:#1b1d3a}
.pg{left:0;top:0;width:1080px;height:1920px;background:#f7f1e1;transform-origin:100% 50%;backface-visibility:hidden;overflow:hidden}
.pg:before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(38,42,92,.16) 2.4px,transparent 2.8px);background-size:16px 16px}
.pg .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.5),rgba(0,0,0,0) 60%);opacity:0;pointer-events:none;z-index:99}
.pan{position:absolute;overflow:hidden;background:#fff;border:9px solid #111;box-shadow:12px 12px 0 #262A5C}
.pan img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;filter:url(#poster) contrast(1.25) saturate(1.35)}
.pan .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(0,0,0,.22) 1.6px,transparent 2px);background-size:9px 9px;mix-blend-mode:multiply}
.pan svg{position:absolute;left:0;top:0}
.nb{position:absolute;background:#ffe14d;color:#111;border:6px solid #111;font-family:Lalezar,Cairo;font-size:62px;line-height:1.25;padding:6px 26px 2px;box-shadow:8px 8px 0 #111;white-space:nowrap;z-index:20}
.nb.navy{background:#262A5C;color:#fff}.nb.red{background:#DD352A;color:#fff}.nb.white{background:#fff}
.wd{position:absolute;z-index:30;font-family:Lalezar,Cairo;white-space:nowrap;color:#ffe14d;-webkit-text-stroke:5px #111;paint-order:stroke fill;text-shadow:8px 8px 0 #111}
.wd .burst{position:absolute;left:50%;top:50%;z-index:-1}
.wd.red{color:#DD352A}.wd.white{color:#fff}
.stp{position:absolute;z-index:31;width:230px;height:230px;border-radius:50%;border:14px solid #DD352A;color:#DD352A;font-family:Lalezar,Cairo;font-size:150px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.82)}
.stp.ok{border-color:#1a8f4c;color:#1a8f4c}
.cnt{position:absolute;z-index:32;width:150px;height:150px;border-radius:50%;background:#262A5C;color:#fff;border:7px solid #111;font-family:Lalezar,Cairo;font-size:96px;display:flex;align-items:center;justify-content:center;box-shadow:7px 7px 0 #111}
.cnt.rep{direction:ltr;background:#DD352A;border-radius:28px;width:170px}
.arr{position:absolute;z-index:29}
.bub{left:50px;right:50px;top:1395px;z-index:60;display:flex;justify-content:center}
.bubin{position:relative;background:#fff;border:7px solid #111;border-radius:70px;padding:10px 44px 4px;font-family:Lalezar,Cairo;font-size:66px;line-height:1.35;color:#111;white-space:nowrap;box-shadow:9px 9px 0 rgba(0,0,0,.35)}
.bubin span{display:inline-block;margin:0 10px;transition:none}
.bubin span.on{color:#DD352A}
.tail{position:absolute;z-index:59;top:1342px}
.src{z-index:65;left:50%;top:1700px}
.srcin{background:#ffe14d;color:#111;border:5px solid #111;font-family:Cairo;font-weight:800;font-size:34px;padding:6px 22px;white-space:nowrap;box-shadow:6px 6px 0 #111}
.srcin b{font-weight:900;direction:ltr;unicode-bidi:embed}
.badge{position:absolute;z-index:40}
.back{left:0;top:0;width:1080px;height:1920px;background:#262A5C;overflow:hidden;z-index:1}
.back:before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.12) 3px,transparent 3.5px);background-size:22px 22px}
.pow{left:140px;top:430px;width:800px;height:800px;z-index:5}
.endt{left:60px;right:60px;z-index:6;text-align:center;font-family:Lalezar,Cairo;color:#fff;white-space:nowrap;text-shadow:6px 6px 0 #111}
`;
const BURST = (w, h, col, n = 14, seed = 3) => { const r = rng(seed); let p = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? 0.62 + r() * 0.08 : 1; p += (i ? 'L' : 'M') + (w / 2 + Math.cos(a) * w / 2 * rr).toFixed(1) + ' ' + (h / 2 + Math.sin(a) * h / 2 * rr).toFixed(1); }
  return `<svg width="${w}" height="${h}" style="margin:${-h / 2}px 0 0 ${-w / 2}px;overflow:visible"><path d="${p}Z" fill="${col}" stroke="#111" stroke-width="8" stroke-linejoin="round"/></svg>`; };
let S, pages = [], items = [], cap, capin, tail, srcs = [], back, pow, endt1, endt2, stage;
function throatSVG() {
  return `<svg viewBox="0 0 1000 700" width="100%" height="100%" style="background:#fff">
  <g stroke="#111" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
   <path d="M640 40 Q420 20 330 170 Q300 230 280 270 L235 330 Q225 352 262 360 L270 362 Q258 396 282 412 Q270 442 294 460 Q305 520 385 520 L430 520 Q450 600 450 700 L800 700 Q770 520 830 390 Q890 180 640 40Z" fill="#ffe0c7"/>
   <path d="M270 395 Q380 380 470 405 Q540 420 545 470 L545 520" fill="#c2414a" stroke-width="8"/>
   <path d="M282 412 Q380 440 480 445" fill="none" stroke-width="6"/>
   <path class="trach" d="M470 520 L470 700 M530 520 L530 700" fill="none" stroke="#2f6bd8" stroke-width="12"/>
   <path d="M570 520 Q585 600 590 700 M640 500 Q650 600 660 700" fill="none" stroke="#a0522d" stroke-width="10"/>
  </g>
  <path class="tfill" d="M476 520 L524 520 L524 700 L476 700Z" fill="#bfe1ff"/>
  <ellipse class="swell" cx="555" cy="505" rx="0" ry="0" fill="#ff6a5a" stroke="#111" stroke-width="6"/>
  <path class="scr" d="M560 440 l-18 14 l22 6 l-20 16 l24 4" fill="none" stroke="#DD352A" stroke-width="9" stroke-linecap="round" opacity="0"/>
  <path class="opath" d="M300 405 Q420 410 500 440 Q520 480 500 560 L500 640" fill="none"/>
  <circle class="obj" r="30" fill="#ffd23f" stroke="#111" stroke-width="7"/>
  <g class="fing"><rect x="-330" y="-34" width="330" height="68" rx="34" fill="#f2b48a" stroke="#111" stroke-width="8"/><path d="M-40 -20 q22 0 22 20 q0 20 -22 20" fill="#fff" stroke="#111" stroke-width="5"/></g>
  </svg>`;
}
function phoneSVG() {
  return `<svg viewBox="0 0 600 600" width="100%" height="100%" style="background:#ffe14d">
   <g class="ph" transform="translate(300 300)"><rect x="-120" y="-210" width="240" height="420" rx="40" fill="#262A5C" stroke="#111" stroke-width="10"/>
   <rect x="-95" y="-165" width="190" height="300" rx="10" fill="#fff"/><text x="0" y="20" text-anchor="middle" font-family="Lalezar" font-size="130" fill="#DD352A">123</text>
   <circle cy="175" r="16" fill="#fff"/></g>
   <g class="waves" fill="none" stroke="#111" stroke-width="10" stroke-linecap="round"><path d="M450 190 q40 110 0 220"/><path d="M500 150 q60 150 0 300"/><path d="M150 190 q-40 110 0 220"/><path d="M100 150 q-60 150 0 300"/></g></svg>`;
}
function build(H, spec) {
  S = spec; stage = H.stage;
  stage.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><filter id="poster"><feComponentTransfer>
   <feFuncR type="discrete" tableValues="0 .25 .5 .75 1"/><feFuncG type="discrete" tableValues="0 .25 .5 .75 1"/><feFuncB type="discrete" tableValues="0 .25 .5 .75 1"/></feComponentTransfer></filter></svg>`);
  back = H.el('back'); const e = H.one('end');
  pow = H.el('pow', `<div style="position:absolute;left:400px;top:400px">${BURST(800, 800, '#DD352A', 16, 9)}</div><div style="position:absolute;left:400px;top:400px">${BURST(560, 560, '#ffe14d', 12, 4)}</div>
    <img src="${S.logo}" style="position:absolute;left:260px;top:260px;width:280px;height:280px;border-radius:50%;border:10px solid #111;object-fit:cover">`);
  endt1 = H.el('endt tx', e.title, 'top:1290px;font-size:74px'); endt2 = H.el('endt tx', e.share, 'top:1470px;font-size:56px;color:#ffe14d');
  H.fit(endt1, 960, 74, 40); H.fit(endt2, 960, 56, 34);
  const pgs = H.beats('page');
  pgs.forEach((p, i) => { const d = H.el('pg', '<div class="shade"></div>'); d.style.zIndex = 50 - i; pages.push([p, d]); });
  const host = t => { let r = pages[0][1]; for (const [p, d] of pages) if (t >= p.t - 0.01) r = d; return r; };
  for (const b of S.beats) {
    let d = null; const par = () => host(b.t);
    if (b.k === 'panel') {
      d = document.createElement('div'); d.className = 'pan';
      d.innerHTML = b.img ? `<img src="${H.img(b.img)}"><div class="dots"></div>` : b.svg === 'throat' ? throatSVG() : phoneSVG();
    } else if (b.k === 'nb') { d = document.createElement('div'); d.className = 'nb tx ' + (b.cls || ''); d.innerHTML = b.text; if (b.fs) d.style.fontSize = b.fs + 'px'; }
    else if (b.k === 'word') { d = document.createElement('div'); d.className = 'wd tx ' + (b.cls || ''); d.style.fontSize = (b.fs || 120) + 'px';
      d.innerHTML = (b.burst ? `<div class="burst">${BURST(b.burst[0], b.burst[1], b.bcol || '#fff', 12, Math.round(b.t * 10))}</div>` : '') + b.text; }
    else if (b.k === 'stamp') { d = document.createElement('div'); d.className = 'stp ' + (b.ok ? 'ok' : ''); d.textContent = b.ok ? '✓' : '✕'; }
    else if (b.k === 'count') { d = document.createElement('div'); d.className = 'cnt tx ' + (b.cls || ''); d.textContent = b.text; }
    else if (b.k === 'arrow') { d = document.createElement('div'); d.className = 'arr';
      d.innerHTML = `<svg width="${b.len + 60}" height="220" viewBox="0 0 ${b.len + 60} 220"><path d="M0 70 L${b.len - 90} 70 L${b.len - 90} 10 L${b.len + 50} 110 L${b.len - 90} 210 L${b.len - 90} 150 L0 150Z" fill="#DD352A" stroke="#111" stroke-width="10" stroke-linejoin="round"/></svg>`; }
    else continue;
    d.style.left = b.x + 'px'; d.style.top = b.y + 'px'; if (b.w) d.style.width = b.w + 'px'; if (b.h) d.style.height = b.h + 'px';
    par().appendChild(d); if (b.k === 'nb' || b.k === 'word') { /* keep inside 960 */ if (d.scrollWidth > (b.maxw || 980)) H.fit(d, b.maxw || 980, b.fs || 62, 30); }
    items.push([b, d]);
  }
  tail = H.el('tail', `<svg width="120" height="70"><path d="M10 66 L60 4 L100 66" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/><path d="M18 70 L92 70" stroke="#fff" stroke-width="10"/></svg>`);
  cap = H.el('bub', '<div class="bubin"></div>'); capin = cap.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); d.style.opacity = 0; srcs.push([s, d]); }
}
function render(t, H) {
  // global shake from slams
  let sh = 0; for (const [b] of items) if (b.shake) { const q = (t - b.t) / 0.35; if (q >= 0 && q < 1) sh = Math.max(sh, (1 - q) * b.shake); }
  const sx = Math.sin(t * 97) * 14 * sh, sy = Math.cos(t * 71) * 14 * sh;
  // pages + turn
  pages.forEach(([p, d], i) => {
    const vis = t >= p.t - 0.6 && t < p.t1; d.style.display = vis ? 'block' : 'none'; if (!vis) return;
    const q = p.last ? 0 : E.inout(prog(t, p.t1 - 0.55, 0.55));
    d.style.transform = `translate(${sx}px,${sy}px) perspective(2600px) rotateY(${q * 100}deg)`;
    d.firstChild.style.opacity = q * 1.2; d.dataset.nochk = (q > 0 || t < p.t) ? '1' : '';
  });
  // items
  for (const [b, d] of items) {
    const on = t >= b.t && (!b.t1 || t < b.t1); d.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
    const a = t - b.t; if (b.k === 'word' || b.k === 'nb') d.dataset.nochk = a < 0.32 ? '1' : '';
    if (b.k === 'panel') {
      const q = prog(t, b.t, 0.42); const from = { l: [-1200, 0], r: [1200, 0], t: [0, -1500], b: [0, 1500] }[b.from || 'r'];
      const k = 1 - E.back(q); d.style.transform = `translate(${from[0] * k}px,${from[1] * k}px) rotate(${(b.rot || 0) + k * 8}deg)`;
      const im = d.querySelector('img'); if (im) { const z = b.zoom || [1.04, 1.14]; const nx = b.t1 || (b.t + 6); const p = cl(a / (nx - b.t)); im.style.transform = `scale(${lerp(z[0], z[1], p)}) translate(${(b.pan || 0) * p}px,0)`; }
      if (b.svg === 'throat') throat(t, b, d); if (b.svg === 'phone') phone(t, b, d);
    } else if (b.k === 'nb') { const q = prog(t, b.t, 0.35); d.style.transform = `rotate(${b.rot || 0}deg) scale(${q < 1 ? 0.3 + 0.7 * E.back(q) : 1})`; d.style.opacity = cl(q * 4); }
    else if (b.k === 'word') { const q = prog(t, b.t, 0.3); const wob = Math.sin(a * 18) * 2 * Math.exp(-a * 2);
      d.style.transform = `rotate(${(b.rot || 0) + wob}deg) scale(${q < 1 ? 3.2 - 2.2 * E.out(q) : 1 + 0.03 * Math.sin(a * 6)})`; d.style.opacity = cl(q * 5); }
    else if (b.k === 'stamp') { const q = prog(t, b.t, 0.25); d.style.transform = `rotate(${b.rot || -12}deg) scale(${q < 1 ? 2.6 - 1.6 * E.in(q) : 1})`; d.style.opacity = cl(q * 4); }
    else if (b.k === 'count') { const q = prog(t, b.t, 0.3); d.style.transform = `scale(${q < 1 ? 0.2 + 0.8 * E.spring(q) : 1})`; }
    else if (b.k === 'arrow') { const q = prog(t, b.t, 0.4); const bob = Math.sin(a * 9) * 14;
      d.style.transform = `rotate(${b.rot}deg) translateX(${(1 - E.back(q)) * -400 + bob}px)`; d.style.transformOrigin = '0 50%'; d.style.opacity = cl(q * 4); }
  }
  // caption bubble
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) {
    if (cap._id !== c.id) { cap._id = c.id; capin.innerHTML = c.c.w.map(w => `<span class="tx">${w[0]}</span>`).join(''); H.fit(capin, 960, 66, 40);
      const ta = H.cur('tail', c.c.w[0][1]); cap._tx = ta ? ta.x : 700; cap._tf = ta ? ta.flip : 0; }
    capin.querySelectorAll('span').forEach((s, i) => { s.className = 'tx ' + (i === c.i ? 'on' : ''); const q = i === c.i ? c.q : 1; s.style.transform = i === c.i ? `translateY(${-14 * Math.sin(Math.PI * cl(q))}px) scale(${1 + 0.06 * Math.sin(Math.PI * cl(q))})` : 'none'; });
    const qi = prog(t, c.c.w[0][1] - 0.05, 0.25); const sc = qi < 1 ? 0.4 + 0.6 * E.back(qi) : 1;
    cap.style.opacity = (1 - c.qo); cap.style.transform = `scale(${sc * (1 - 0.3 * c.qo)})`;
    tail.style.opacity = (1 - c.qo) * cl(qi * 3); tail.style.left = cap._tx + 'px'; tail.style.transform = `scaleX(${cap._tf ? -1 : 1}) scaleY(${cl(qi * 1.5)})`; tail.style.transformOrigin = '50% 100%';
  } else { cap.style.opacity = 0; tail.style.opacity = 0; }
  srcs.forEach(([s, d]) => { const q = prog(t, s.t, .35); d.style.opacity = t >= s.t && t < s.t1 ? cl(q * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = `translateX(-50%) rotate(-2deg) scale(${q < 1 ? 0.5 + 0.5 * E.back(q) : 1})`; });
  // back cover
  const e = H.one('end'); back.style.display = t >= e.t - 0.6 ? 'block' : 'none';
  const qp = prog(t, e.pow, 0.38); pow.style.opacity = t >= e.pow ? 1 : 0;
  pow.style.transform = `scale(${qp < 1 ? 3 - 2 * E.in(qp) : 1 + 0.025 * Math.sin((t - e.pow) * 5)}) rotate(${(1 - qp) * -25 + Math.sin(t * 1.3) * 2}deg)`;
  const q1 = prog(t, e.title_t, .4), q2 = prog(t, e.share_t, .4);
  endt1.style.opacity = t >= e.title_t ? 1 : 0; endt1.style.transform = `scale(${q1 < 1 ? 0.3 + 0.7 * E.back(q1) : 1}) rotate(-2deg)`;
  endt2.style.opacity = t >= e.share_t ? 1 : 0; endt2.style.transform = `scale(${q2 < 1 ? 0.3 + 0.7 * E.back(q2) : 1}) rotate(1.5deg)`;
  const psh = (() => { const q = (t - e.pow) / 0.4; return q >= 0 && q < 1 ? 1 - q : 0; })();
  back.style.transform = `translate(${Math.sin(t * 97) * 18 * psh}px,${Math.cos(t * 71) * 18 * psh}px)`;
}
function throat(t, b, d) {
  const sv = d.querySelector('svg'); const op = sv.querySelector('.opath'), L = op.getTotalLength();
  const qf = E.out(prog(t, b.finger, 0.9)), qp = E.inout(prog(t, b.push, 1.3));
  const fing = sv.querySelector('.fing'); const fx = lerp(-60, 300, qf) + qp * 120;
  fing.setAttribute('transform', `translate(${fx} 405) rotate(${qp * 8})`);
  const pt = op.getPointAtLength(L * (0.05 + 0.95 * qp)); const ob = sv.querySelector('.obj'); ob.setAttribute('cx', pt.x); ob.setAttribute('cy', pt.y);
  const qs = prog(t, b.scratch, 0.3); sv.querySelector('.scr').setAttribute('opacity', qs > 0 ? (Math.floor(t * 8) % 2 ? 1 : .6) : 0);
  const qw = E.out(prog(t, b.swell, 1.2)); const sw = sv.querySelector('.swell'); sw.setAttribute('rx', 46 * qw); sw.setAttribute('ry', 30 * qw + 3 * Math.sin(t * 6) * qw);
  sv.querySelector('.tfill').setAttribute('d', `M${476 + 18 * qw} 520 L${524 - 18 * qw} 520 L524 700 L476 700Z`);
}
function phone(t, b, d) {
  const sv = d.querySelector('svg'); const a = t - b.t; const ring = Math.floor(a * 1.6) % 2 === 0;
  sv.querySelector('.ph').setAttribute('transform', `translate(300 300) rotate(${ring ? Math.sin(a * 60) * 7 : 0})`);
  sv.querySelector('.waves').setAttribute('opacity', ring ? 1 : 0.15);
}
return { css, build, render };
})();
