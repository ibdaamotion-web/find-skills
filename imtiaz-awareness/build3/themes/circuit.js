// V19 — neon circuit diagram: people are symbols in the circuit; current is a pulse of light running in the wire. Touch the
// victim and the circuit closes through you; the breaker drops and the whole board goes dark. Captions are flickering neon
// tubes; ending: current runs a wire around the logo, which flickers twice, then holds.
const THEME = (() => {
const COL = { cy: '#5ff1ff', red: '#ff4b3e', gray: '#b9c0cf', white: '#ffffff', dim: '#34407a', yel: '#ffd84a' };
const css = `
#stage{background:#070a24;font-family:Rakkas,Cairo,sans-serif}
.bgd{left:0;top:0;width:1080px;height:1920px;background:radial-gradient(circle at 50% 35%,#16215a,#070a24 70%)}
.bgd:after{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(95,241,255,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(95,241,255,.07) 2px,transparent 2px);background-size:60px 60px}
.lay{left:0;top:0;width:1080px;height:1920px}
.sch{left:0;top:0}
.chip{border:4px solid #5ff1ff;border-radius:18px;overflow:visible;box-shadow:0 0 24px rgba(95,241,255,.55),inset 0 0 24px rgba(95,241,255,.3)}
.chip .in{position:absolute;inset:0;border-radius:14px;overflow:hidden}
.chip img{width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(.55) contrast(1.1) brightness(1.2)}
.chip .tn{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,120,230,.35),rgba(7,10,36,.35));mix-blend-mode:soft-light}
.chip .sl{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 3px,transparent 3px 7px)}
.chip .pin{position:absolute;width:26px;height:10px;background:#5ff1ff;box-shadow:0 0 10px #5ff1ff}
.lbl{white-space:nowrap;text-align:center;line-height:1.3}
.lv{z-index:5}
.blk{left:0;top:0;width:1080px;height:1920px;background:#000;z-index:70;opacity:0;pointer-events:none}
.fl{left:0;top:0;width:1080px;height:1920px;background:#e8fdff;z-index:80;opacity:0;pointer-events:none}
.cw{left:30px;right:30px;top:1420px;z-index:50;display:flex;justify-content:center}
.cn{white-space:nowrap;font-size:76px;line-height:1.45;padding:6px 34px 14px;border-radius:26px;background:rgba(4,6,24,.72);border:3px solid rgba(95,241,255,.25)}
.cn span{display:inline-block;margin:0 8px}
.src{z-index:55;left:50%;top:1700px}
.srcin{font-family:Cairo;font-weight:800;font-size:32px;color:#5ff1ff;border:3px solid rgba(95,241,255,.6);border-radius:12px;padding:4px 24px 8px;white-space:nowrap;background:rgba(4,6,24,.7);box-shadow:0 0 16px rgba(95,241,255,.35)}
.srcin b{direction:ltr;unicode-bidi:embed}
.lgw{left:290px;top:370px;width:500px;height:500px;z-index:60}
.lgw img{position:absolute;left:90px;top:90px;width:320px;height:320px;border-radius:50%;object-fit:cover}
.endt{left:50px;right:50px;z-index:61;text-align:center;white-space:nowrap;color:#fff}
`;
const glow = (c, k = 1) => `0 0 ${6 * k}px ${c},0 0 ${18 * k}px ${c},0 0 ${36 * k}px ${c}`;
let S, lay, sch, gSch, blk, fl, cw, cn, srcs = [], lgw, lgRing, lgPulse, lgImg, endts = [];
const W = [], SY = [], CH = [], LB = [], LV = [];
const NS = 'http://www.w3.org/2000/svg';
const P = (d, extra) => `<path d="${d}" pathLength="1" ${extra || ''}/>`;
const SYM = {
  person: () => P('M34 -110 A34 34 0 1 1 -34 -110 A34 34 0 1 1 34 -110') + P('M0 -76 V30') + P('M-70 -30 L0 -50 L70 -30') + P('M-40 120 L0 30 L40 120'),
  src: () => P('M50 0 A50 50 0 1 1 -50 0 A50 50 0 1 1 50 0') + P('M-30 0 C-20 -28 -10 -28 0 0 S20 28 30 0'),
  gnd: () => P('M0 -30 V0') + P('M-44 0 H44') + P('M-28 16 H28') + P('M-12 32 H12'),
  ring: () => P('M170 0 A170 170 0 1 1 -170 0 A170 170 0 1 1 170 0', 'stroke-dasharray="0.02 0.02"'),
  no: () => P('M80 0 A80 80 0 1 1 -80 0 A80 80 0 1 1 80 0') + P('M-56 -56 L56 56'),
  block: () => P('M-190 -40 H190 V40 H-190Z') + P('M-150 40 L-110 -40 M-70 40 L-30 -40 M10 40 L50 -40 M90 40 L130 -40'),
  stick: () => P('M0 0 L240 0') + P('M0 14 L240 14'),
  tower: () => P('M-90 260 L-30 -200 L30 -200 L90 260') + P('M-70 120 L70 120 M-50 -20 L50 -20 M-150 -160 H150 M-120 -110 H120') + P('M-60 120 L50 -20 M60 120 L-50 -20'),
  bolt: () => P('M20 -80 L-30 10 H10 L-20 80 L40 -20 H0Z'),
  arrow2: () => P('M-110 0 H110') + P('M-80 -26 L-112 0 L-80 26') + P('M80 -26 L112 0 L80 26'),
  flat: () => P('M-340 0 H-120 L-100 -14 L-80 0 H340'),
  ok: () => P('M-26 0 L-8 20 L30 -24'),
  gap: () => P('M0 -40 V-12') + P('M0 12 V40') + P('M-30 -12 H30 M-30 12 H30'),
};
function build(H, spec) {
  S = spec;
  H.el('bgd');
  lay = H.el('lay');
  sch = document.createElementNS(NS, 'svg'); sch.setAttribute('width', 1080); sch.setAttribute('height', 1920); sch.setAttribute('class', 'L sch');
  sch.innerHTML = `<defs><filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#gl)"></g>`;
  lay.appendChild(sch); gSch = sch.querySelector('g');
  for (const b of S.beats) {
    if (b.k === 'w') {
      const g = document.createElementNS(NS, 'g'); g.innerHTML = `<path class="b" d="${b.d}" fill="none" stroke-width="${b.sw || 8}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/><path class="u" d="${b.d}" fill="none" stroke="#fff" stroke-width="${(b.sw || 8) - 1}" stroke-linecap="round"/>`;
      gSch.appendChild(g); const u = g.querySelector('.u'); W.push([b, g, g.querySelector('.b'), u, u.getTotalLength()]);
    } else if (b.k === 'sym') {
      const g = document.createElementNS(NS, 'g'); g.innerHTML = `<g class="j">${SYM[b.type]()}</g><g class="sp"></g>`; g.querySelectorAll('path').forEach(p => { p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', b.sw || 8); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); });
      if (b.shock) g.querySelector('.sp').innerHTML = Array.from({ length: 8 }, () => `<path d="" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('');
      gSch.appendChild(g); SY.push([b, g]);
    }
  }
  for (const b of H.beats('chip')) {
    const pins = [0.2, 0.4, 0.6, 0.8].map(f => `<div class="pin" style="left:-28px;top:${f * b.h - 5}px"></div><div class="pin" style="right:-28px;top:${f * b.h - 5}px"></div>`).join('');
    const d = H.el('chip', `<div class="in"><img src="${H.img(b.img)}"><div class="tn"></div><div class="sl"></div></div>${pins}`, `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`, lay); CH.push([b, d]);
  }
  for (const b of H.beats('lever')) {
    const d = H.el('lv', `<svg width="400" height="600" viewBox="0 0 400 600"><g filter="url(#gl)" fill="none" stroke-linecap="round">
      <rect x="20" y="20" width="360" height="560" rx="34" stroke="#5ff1ff" stroke-width="8"/><path d="M200 120 V480" stroke="#34407a" stroke-width="30"/>
      <circle class="led" cx="200" cy="66" r="18" fill="#ff4b3e" stroke="none"/><g class="hd"><rect x="80" y="-40" width="240" height="80" rx="20" stroke="#fff" stroke-width="8" fill="#16215a"/><path d="M200 -40 V40" stroke="#fff" stroke-width="6"/></g></g></svg>`, `left:${b.x - 200}px;top:${b.y - 300}px`, lay);
    d.querySelector('svg').style.overflow = 'visible'; LV.push([b, d]);
  }
  for (const b of H.beats('lbl')) {
    const c = COL[b.c || 'cy'];
    const d = H.el('lbl tx', b.text, `top:${b.y}px;font-size:${b.fs || 64}px;color:${b.c === 'gray' ? '#e9edf5' : '#fff'};text-shadow:${glow(c, b.c === 'gray' ? 0.6 : 1)}`, lay);
    H.fit(d, b.maxw || 940, b.fs || 64, 30); d.style.left = (b.x - d.offsetWidth / 2) + 'px'; d._w = d.offsetWidth;
    if (b.strike) d.insertAdjacentHTML('beforeend', `<div class="st" style="position:absolute;left:-10px;right:-10px;top:52%;height:10px;background:#ff4b3e;box-shadow:${glow('#ff4b3e', 0.6)};transform-origin:100% 50%;transform:scaleX(0)"></div>`);
    LB.push([b, d]);
  }
  blk = H.el('blk'); fl = H.el('fl');
  cw = H.el('cw', '<div class="cn tx"></div>'); cn = cw.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  lgw = H.el('lgw', `<svg width="500" height="500" viewBox="0 0 500 500" style="position:absolute;left:0;top:0;overflow:visible"><g filter="url(#gl)" fill="none"><circle class="r" cx="250" cy="250" r="200" stroke="#5ff1ff" stroke-width="10" pathLength="1"/><circle class="u" cx="250" cy="250" r="200" stroke="#fff" stroke-width="8"/>
    <path class="r" d="M250 50 V-60 M250 450 V560" stroke="#5ff1ff" stroke-width="10" pathLength="1"/></g></svg><img src="${S.logo}">`);
  lgRing = lgw.querySelectorAll('.r'); lgPulse = lgw.querySelector('.u'); lgImg = lgw.querySelector('img');
  const e = H.one('end');
  for (const [txt, y, fs, k, c] of [[e.title, 930, 104, 'title_t', '#5ff1ff'], [e.title2, 1085, 58, 'title2_t', '#5ff1ff'], [e.share, 1205, 44, 'share_t', '#ff4b3e']]) {
    const d = H.el('endt tx', txt, `top:${y}px;font-size:${fs}px;text-shadow:${glow(c, 0.8)}`); H.fit(d, 980, fs, 28); endts.push([d, e[k]]);
  }
}
const flick = (t, t0, n = 1) => { const x = t - t0; if (x < 0) return 0; if (x > 0.34 * n) return 1; const seq = [1, 0.15, 1, 0.3, 0.9, 0.2, 1]; return seq[Math.floor(x / (0.05 * n)) % seq.length]; };
function vis(b, t) { if (t < b.t || t >= b.t1) return 0; return 1 - prog(t, b.t1 - 0.2, 0.2); }
function render(t, H) {
  // power state: anything drawn as live wire loses its pulse in a blackout
  for (const [b, g, base, u, L] of W) {
    const o = vis(b, t); g.setAttribute('opacity', o); if (!o) continue;
    const q = E.out(prog(t, b.t, b.dd || 0.3)); const dead = b.off != null && t >= b.off;
    base.style.strokeDasharray = 1; base.style.strokeDashoffset = 1 - q; base.setAttribute('stroke', dead ? COL.dim : COL[b.c || 'cy']);
    const live = !dead && (b.pulse || []).some(([a, z]) => t >= a && t < z);
    u.setAttribute('opacity', live && q >= 1 ? 0.95 : 0); u.style.strokeDasharray = `${b.dash || 30} ${b.gapl || 90}`; u.style.strokeDashoffset = -((t * (b.speed || 520)) % 1e6);
  }
  for (const [b, g] of SY) {
    const o = vis(b, t); g.setAttribute('opacity', o); if (!o) continue;
    const q = E.out(prog(t, b.t, b.dd || 0.35));
    const shocked = (b.shock || []).some(([a, z]) => t >= a && t < z); const safe = b.safe != null && t >= b.safe;
    const c = b.c === 'red' || (shocked && !safe) ? COL.red : safe ? COL.white : COL[b.c || 'cy'];
    let x = b.x, y = b.y; if (b.mv) { x += kf(b.mv.map(m => [m[0], m[1]]), t); y += kf(b.mv.map(m => [m[0], m[2]]), t); }
    const r = b.mv && b.rot ? kf(b.rot, t) : (b.r || 0);
    let jx = 0, jy = 0; if (shocked && !safe) { const k = Math.floor(t * 30); jx = ((k * 7919) % 13 - 6) * 0.9; jy = ((k * 104729) % 11 - 5) * 0.9; }
    const pul = b.pulse ? 1 + 0.06 * Math.sin((t - b.t) * 7) : 1;
    g.setAttribute('transform', `translate(${x + jx} ${y + jy}) rotate(${r}) scale(${(b.s || 1) * pul})`);
    g.querySelectorAll('.j path').forEach(p => { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1 - q; p.setAttribute('stroke', c); });
    g.querySelectorAll('.sp path').forEach((p, i) => { if (!shocked || safe) { p.setAttribute('d', ''); return; } const k = Math.floor(t * 24) + i * 31;
      const a = ((k * 2654435761) % 360) * Math.PI / 180, r0 = 60 + (k % 5) * 14, len = 26 + (k % 3) * 12; const cx = (i % 2 ? 0 : (i % 4 < 2 ? -70 : 70)), cy = i % 2 ? -110 : -30;
      p.setAttribute('d', `M${(cx + Math.cos(a) * r0 * 0.5).toFixed(0)} ${(cy + Math.sin(a) * r0 * 0.5).toFixed(0)} l${(Math.cos(a) * len).toFixed(0)} ${(Math.sin(a) * len * 0.6).toFixed(0)} l${(-Math.sin(a) * 14).toFixed(0)} ${(Math.cos(a) * 14).toFixed(0)} l${(Math.cos(a) * len * 0.8).toFixed(0)} ${(Math.sin(a) * len * 0.5).toFixed(0)}`);
      p.setAttribute('opacity', (k % 3) ? 1 : 0.3); });
  }
  for (const [b, d] of CH) {
    const o = vis(b, t); d.style.opacity = o; if (!o) continue; const q = E.out(prog(t, b.t, 0.4));
    d.querySelector('.in').style.clipPath = `inset(${(1 - q) * 50}% 0 ${(1 - q) * 50}% 0)`; d.style.borderColor = flick(t, b.t) > 0.5 ? '#5ff1ff' : '#1d2a66';
    d.querySelector('img').style.transform = `scale(${lerp(1.04, 1.12, prog(t, b.t, b.t1 - b.t))})`;
  }
  for (const [b, d] of LV) {
    const o = vis(b, t); d.style.opacity = o; if (!o) continue; const q = E.back(prog(t, b.t, 0.4)); d.style.transform = `scale(${0.6 + 0.4 * q})`;
    const f = E.in(prog(t, b.flip - 0.12, 0.16)); const bounce = t > b.flip + 0.04 ? Math.sin((t - b.flip) * 30) * 10 * (1 - prog(t, b.flip, 0.4)) : 0;
    d.querySelector('.hd').setAttribute('transform', `translate(0 ${170 + f * 300 + bounce})`); d.querySelector('.led').setAttribute('fill', t >= b.flip ? '#1d2a66' : '#ff4b3e');
  }
  for (const [b, d] of LB) {
    const o = vis(b, t); d.style.opacity = o ? o * flick(t, b.t) : 0; if (!o) continue;
    d.style.transform = `scale(${1 + 0.08 * (1 - E.out(prog(t, b.t, 0.3)))})`;
    const st = d.querySelector('.st'); if (st) st.style.transform = `scaleX(${E.out(prog(t, b.strike, 0.35))})`;
  }
  // blackout (breaker) + flash + glitch
  let bo = 0; for (const b of H.beats('black')) if (t >= b.t && t < b.t + b.d + 0.4) bo = Math.max(bo, t < b.t + b.d ? 0.93 : 0.93 * (1 - prog(t, b.t + b.d, 0.4)));
  blk.style.opacity = bo;
  let fo = 0; for (const b of H.beats('flash')) fo = Math.max(fo, t >= b.t ? (1 - prog(t, b.t, b.d || 0.25)) * (b.a || 0.9) : 0); fl.style.opacity = fo;
  let gx = 0, hue = 0; for (const b of H.beats('glitch')) if (t >= b.t && t < b.t + (b.d || 0.2)) { const k = Math.floor(t * 40); gx = ((k * 7) % 9 - 4) * 9; hue = (k % 3) * 40; }
  lay.style.transform = `translateX(${gx}px)`; lay.style.filter = hue ? `hue-rotate(${hue}deg) saturate(1.6)` : 'none';
  // neon caption
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  const cm = H.cur('cm', t); const col = COL[cm ? cm.c : 'cy'];
  if (c && !nocap) {
    if (cw._id !== c.id) { cw._id = c.id; cn.innerHTML = c.c.w.map(w => `<span>${w[0]}</span>`).join(''); H.fit(cn, 1000, 76, 40); cn.style.borderColor = col + '55'; }
    cn.querySelectorAll('span').forEach((s, i) => {
      if (i < c.i) { s.style.color = '#e4fdff'; s.style.textShadow = glow(col, 0.55); s.style.opacity = 1; }
      else if (i === c.i) { s.style.color = '#fff'; s.style.textShadow = glow(col, 1.1); s.style.opacity = flick(t, c.c.w[i][1] - 0.03, 0.6); }
      else { s.style.color = 'rgba(255,255,255,.14)'; s.style.textShadow = 'none'; s.style.opacity = 1; }
    });
    cw.style.opacity = flick(t, c.c.w[0][1] - 0.05, 0.5) * (1 - c.qo);
  } else cw.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? flick(t, s.t) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = 'translateX(-50%)'; });
  // ending
  const e = H.one('end'); const on = t >= e.t;
  lgw.style.opacity = on ? 1 : 0;
  lgRing.forEach(r => { r.style.strokeDasharray = 1; r.style.strokeDashoffset = 1 - E.inout(prog(t, e.t, 0.9)); });
  lgPulse.style.strokeDasharray = '60 190'; lgPulse.style.strokeDashoffset = -((t - e.t) * 700); lgPulse.style.opacity = t >= e.t + 0.9 ? 0.9 : 0;
  const lf = t < e.logo ? 0 : t < e.logo + 0.08 ? 1 : t < e.logo + 0.2 ? 0.1 : t < e.logo + 0.3 ? 1 : t < e.logo + 0.42 ? 0.15 : 1;
  lgImg.style.opacity = lf; lgImg.style.boxShadow = lf > 0.5 ? glow('#5ff1ff', 1) : 'none';
  endts.forEach(([d, t0]) => { d.style.opacity = flick(t, t0, 0.8); });
}
const kf = (list, t) => { if (!list || !list.length) return 0; if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const q = E.inout((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return lerp(list[i - 1][1], list[i][1], q); } return list[list.length - 1][1]; };
return { css, build, render };
})();
