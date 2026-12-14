// Reels v2 — deterministic timeline. window.render(t) draws frame at t seconds.
// data-at / data-out / data-k are in voice-over time; D = delay before the VO starts (explosion intro).
const D = 0.9;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, s, d) => cl((t - s) / d);
const oC = x => 1 - Math.pow(1 - x, 3), oQ = x => 1 - Math.pow(1 - x, 5);
const oB = x => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- seeded debris for explosions ----------
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const BURSTS = [
  { t: 0.10, x: 540, y: 990, n: 90, big: 1 },          // opening blast: phone bursts out
  { t: 9.14 + D, x: 540, y: 300, n: 40, big: .55 },    // logo impact
  { t: 13.18 + D, x: 540, y: 990, n: 55, big: .75 },   // "3D" impact
  { t: 41.24 + D, x: 540, y: 900, n: 90, big: 1 },     // end card blast
];
const COLORS = ['#FF5A20', '#13C2B5', '#161514', '#FF5A20', '#13C2B5'];
BURSTS.forEach((b, i) => {
  const r = rnd(1234 + i * 77); b.parts = [];
  for (let k = 0; k < b.n; k++) {
    const a = r() * Math.PI * 2, sp = (700 + r() * 2200) * b.big;
    b.parts.push({ a, sp, rot: r() * 6, vr: (r() - .5) * 18, sz: (10 + r() * 30) * (.6 + b.big * .5), c: COLORS[k % 5], kind: k % 3 });
  }
});
const cv = $('#fx'), cx = cv.getContext('2d');
function drawFx(t) {
  cx.clearRect(0, 0, 1080, 1920);
  for (const b of BURSTS) {
    const e = t - b.t; if (e < 0 || e > 1.8) continue;
    // flash
    if (e < .35) { cx.fillStyle = `rgba(255,253,248,${(1 - e / .35) * .9 * b.big})`; cx.fillRect(0, 0, 1080, 1920); }
    // speed lines
    if (e < .5) {
      cx.save(); cx.translate(b.x, b.y); cx.lineCap = 'round';
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2 + .1, r0 = 120 + e * 2600 * b.big, r1 = r0 + 220 * (1 - e / .5) * b.big;
        cx.strokeStyle = i % 2 ? 'rgba(22,21,20,.55)' : 'rgba(255,90,32,.8)'; cx.lineWidth = 8 * (1 - e / .5);
        cx.beginPath(); cx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); cx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); cx.stroke();
      }
      cx.restore();
    }
    // shockwave rings
    [['#FF5A20', 0, 30], ['#13C2B5', .07, 22], ['#161514', .14, 10]].forEach(([c, dl, w]) => {
      const q = e - dl; if (q < 0 || q > .9) return;
      const k = oC(q / .9); cx.strokeStyle = c; cx.globalAlpha = 1 - k; cx.lineWidth = w * (1 - k) * b.big + 1;
      cx.beginPath(); cx.arc(b.x, b.y, 60 + k * 1100 * b.big, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1;
    });
    // debris
    const fade = 1 - cl((e - .9) / .9);
    for (const q of b.parts) {
      const dist = q.sp * (1 - Math.exp(-e * 3.2)) / 3.2, x = b.x + Math.cos(q.a) * dist, y = b.y + Math.sin(q.a) * dist + 260 * e * e;
      cx.save(); cx.translate(x, y); cx.rotate(q.rot + q.vr * e); cx.globalAlpha = fade; cx.fillStyle = q.c;
      const s = q.sz * (1 - e * .35);
      if (q.kind === 0) { cx.beginPath(); cx.moveTo(-s * .6, 0); cx.lineTo(s * .5, -s * .55); cx.lineTo(s * .5, s * .55); cx.closePath(); cx.fill(); }
      else if (q.kind === 1) { cx.beginPath(); cx.roundRect(-s * .7, -s * .2, s * 1.4, s * .4, s * .2); cx.fill(); }
      else { cx.beginPath(); cx.arc(0, 0, s * .3, 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }
  }
}
function shake(t) {
  let x = 0, y = 0, r = 0;
  for (const b of BURSTS) { const e = t - b.t; if (e < 0 || e > .7) continue; const a = 34 * b.big * Math.pow(1 - e / .7, 2);
    x += a * Math.sin(e * 83); y += a * Math.sin(e * 61 + 1); r += a * .03 * Math.sin(e * 47); }
  // smaller kicks on screen-off
  { const e = t - (2.72 + D); if (e > 0 && e < .35) { const a = 12 * (1 - e / .35); x += a * Math.sin(e * 90); y += a * Math.sin(e * 70); } }
  return `translate(${x}px,${y}px) rotate(${r}deg)`;
}

// ---------- phone camera keyframes (absolute time) ----------
const V = v => v + D;
const K = [
  [0.10, { s: .25, ry: 70, rx: 25, rz: -14, y: 0 }],
  [0.50, { s: 1.08, ry: -10, rx: -4, rz: 2, y: 0 }],
  [0.95, { s: 1, ry: 0, rx: 0, rz: 0, y: 0 }],
  [V(2.6), { s: 1, ry: -6, rx: 2, rz: -1, y: 0 }],
  [V(3.0), { s: .94, ry: 8, rx: 4, rz: 2, y: 20 }],
  [V(4.2), { s: 1, ry: -8, rx: 0, rz: -2, y: 0 }],
  [V(6.9), { s: 1, ry: 10, rx: 2, rz: 2, y: 0 }],
  [V(9.0), { s: .97, ry: -6, rx: 3, rz: 0, y: 10 }],
  [V(12.6), { s: 1, ry: 0, rx: 0, rz: 0, y: 30 }],
  [V(13.5), { s: .93, ry: 360, rx: 0, rz: 0, y: 45 }],   // full spin (back shows the logo)
  [V(15.0), { s: .98, ry: 350, rx: 2, rz: -1.5, y: 0 }],
  [V(18.0), { s: 1.04, ry: 360, rx: 6, rz: 0, y: 0 }],
  [V(22.4), { s: 1.04, ry: 360, rx: 4, rz: 0, y: 0 }],
  [V(23.0), { s: 1, ry: 376, rx: 0, rz: 6, y: 0 }],
  [V(23.6), { s: 1, ry: 344, rx: 0, rz: -6, y: 0 }],
  [V(24.3), { s: 1, ry: 360, rx: 0, rz: 0, y: 0 }],
  [V(28.6), { s: 1, ry: 352, rx: 3, rz: -1, y: 0 }],
  [V(34.0), { s: 1, ry: 368, rx: 2, rz: 1, y: 0 }],
  [V(36.0), { s: 1, ry: 360, rx: 0, rz: 0, y: 0 }],
  [V(37.4), { s: 1.03, ry: 345, rx: 6, rz: -2, y: 0 }],
  [V(41.2), { s: .98, ry: 360, rx: 0, rz: 0, y: 0 }],
];
function cam(t) {
  let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[Math.min(i + 1, K.length - 1)];
  const k = t1 > t0 ? (i === 0 ? oQ(p(t, t0, t1 - t0)) : ioC(p(t, t0, t1 - t0))) : 1;
  const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k);
  if (t < t0) o.s = 0;
  const f = cl((t - 1) / 1.5);   // gentle float once settled
  o.y += f * 12 * Math.sin(t * 1.3); o.rx += f * 2 * Math.sin(t * .9); o.ry += f * 3 * Math.sin(t * .7);
  return o;
}

// ---------- generic element animations ----------
const els = $$('[data-at]').map(e => ({ e, at: +e.dataset.at + D, fx: e.dataset.fx || 'slam' }));
const outs = $$('[data-out]').map(e => ({ e, out: +e.dataset.out + D, first: Math.min(...[...e.querySelectorAll('[data-at]'), e].filter(x => x.dataset.at).map(x => +x.dataset.at)) + D }));
const ks = $$('[data-k]').map(e => ({ e, at: +e.dataset.k + D }));
function animEl(o, t) {
  const { e, at, fx } = o, x = p(t, at, fx === 'logo' ? .9 : .32);
  if (fx === 'slam') { const k = x === 0 ? 0 : oB(x); e.style.opacity = cl(x * 4); e.style.transform = `scale(${lerp(1.1, 1, k)})`; e.style.filter = `blur(${(1 - cl(x * 2)) * 10}px)`; }
  else if (fx === 'up') { const k = oC(p(t, at, .45)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 50}px)`; }
  else if (fx === 'pop') { const k = x === 0 ? 0 : oB(x); e.style.opacity = cl(x * 4); e.style.transform = `scale(${Math.max(0, k)})`; }
  else if (fx === 'rise') { const k = oB(p(t, at, .4)); e.style.opacity = cl(p(t, at, .12)); e.style.transform = `translateY(${(1 - k) * 160}px)`; }
  else if (fx === 'logo') {
    e.style.opacity = cl(p(t, at, .1));
    const lt = e.querySelector('.lt'); lt.style.transform = `translateX(${(1 - oQ(p(t, at, .5))) * 300}px)`;
    e.querySelectorAll('.lb').forEach((b, i) => { b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'left'; b.style.transform = `scaleX(${oB(p(t, at + .3 + i * .13, .4))})`; });
  }
}

window.render = function (t) {
  $('#world').style.transform = shake(t);
  $('#bg').style.backgroundPosition = `${-t * 10}px ${t * 16}px`;
  $('#ring1').style.transform = `translate(-50%,-50%) rotate(${t * 8}deg) scale(${oB(p(t, .25, .8))})`;
  $('#ring2').style.transform = `translate(-50%,-50%) scale(${oB(p(t, .35, .9)) * (1 + .02 * Math.sin(t))})`;
  // big outline 3D behind phone
  { const x = p(t, V(13.18), .5), out = oC(p(t, V(14.6), .4)); const g = $('#big3d');
    g.style.opacity = cl(x * 3) * (1 - out); g.style.transform = `translateY(-50%) scale(${lerp(2.2, 1, x === 0 ? 0 : oB(x)) + out * .3})`; }
  // phone
  const c = cam(t);
  $('#rig').style.transform = `translateY(${c.y}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg) scale(${Math.max(0, c.s)})`;
  $('#frame').style.transform = `translateZ(-60px) rotate(${-4 + 2 * Math.sin(t * .6)}deg)`;
  $('#frame').style.opacity = cl(p(t, .4, .3));
  // screen: off at "قفلته" (CRT collapse) and back on with a glitch
  const scr = $('#scr'), crt = $('#crt');
  const off = V(2.72), on = V(3.75);
  if (t >= off && t < on) {
    const e = t - off; const sy = e < .12 ? lerp(1, .012, oC(e / .12)) : .012, sx = e < .12 ? 1 : lerp(1, 0, oC(cl((e - .12) / .12)));
    scr.style.transform = `scale(${sx},${sy})`; scr.style.filter = 'brightness(3)'; crt.style.opacity = 0;
  } else if (t >= on && t < on + .45) {
    const e = (t - on) / .45; const j = Math.floor(t * 30) % 3;
    scr.style.transform = `translateX(${(1 - e) * [24, -18, 10][j]}px) scale(${lerp(1.15, 1, oC(e))})`;
    scr.style.filter = `hue-rotate(${(1 - e) * [90, -60, 30][j]}deg) saturate(${1 + (1 - e)})`; crt.style.opacity = (1 - e) * .5 * (j === 0);
  } else { scr.style.transform = 'none'; scr.style.filter = 'none'; crt.style.opacity = 0; }
  const fi = cl(Math.floor(t * 30) + 1, 1, 1320), src = `frames_app/${String(fi).padStart(4, '0')}.jpg`;
  if (!scr.src.endsWith(src)) scr.src = src;

  // stamps / chips
  els.forEach(o => animEl(o, t));
  outs.forEach(({ e, out, first }) => {
    const k = oC(p(t, out - .2, .17));
    e.style.visibility = t < first - .01 || k >= 1 ? 'hidden' : 'visible';
    e.style.opacity = 1 - k; e.style.translate = `0 ${-k * 60}px`;
  });
  ks.forEach(({ e, at }) => e.style.setProperty('--k', oC(p(t, at, .3))));
  // phone number typing
  { const num = '011 30 80 88 48', n = Math.round(p(t, V(39.6), 1.1) * num.length);
    $('#num').textContent = num.slice(0, n) + (n < num.length && Math.floor(t * 4) % 2 ? '|' : ''); }

  // end card
  const ec = $('#endc'), ek = t >= V(41.24) ? 1 : 0;
  ec.style.display = ek ? 'flex' : 'none';
  ec.style.transform = `scale(${lerp(1.25, 1, oQ(p(t, V(41.24), .6)))})`;
  ec.style.backgroundPosition = `${-t * 10}px ${t * 16}px`;

  drawFx(t);
  return scr.complete ? true : scr.decode().then(() => true).catch(() => true);
};
window.render(0);
