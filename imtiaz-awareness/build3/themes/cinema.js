// V16 — quiet horror film: letterbox, ember-lit shots with slow dolly, film grain/scratches, an invisible gas that only
// appears once it is named and rises like water, a level gauge with no numbers, silent-film intertitles,
// film subtitles, and a morning window that opens to reveal the logo.
const THEME = (() => {
const css = `
#stage{background:#000}
.shot{left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.shot img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.warm{left:0;top:0;width:1080px;height:1920px;z-index:10;mix-blend-mode:multiply;background:radial-gradient(ellipse at 50% 70%,#ffb26b 0%,#7a3a1a 45%,#0b0e22 100%)}
.cool{left:0;top:0;width:1080px;height:1920px;z-index:10;mix-blend-mode:screen;background:linear-gradient(200deg,rgba(220,235,255,.65),rgba(220,235,255,0) 60%)}
.gas{left:0;top:0;width:1080px;height:1920px;z-index:12;overflow:hidden}
.gas .lvl{position:absolute;left:0;right:0;bottom:0;overflow:hidden;-webkit-mask-image:linear-gradient(0deg,#000 70%,transparent)}
.gas .lvl i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(200,210,226,.28),rgba(200,210,226,0) 70%);filter:blur(30px)}
.gas .lvl:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(190,200,220,.22),rgba(190,200,220,.08))}
.grain{left:0;top:0;width:1080px;height:1920px;z-index:20;mix-blend-mode:screen;image-rendering:pixelated;opacity:.12}
.flick{left:0;top:0;width:1080px;height:1920px;z-index:21;background:#000;pointer-events:none}
.gauge{left:1000px;top:420px;width:28px;height:1080px;z-index:30;border:3px solid rgba(255,255,255,.55);border-radius:14px;overflow:hidden}
.gauge i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,#DD352A,#ff8a5c)}
.card{left:0;top:0;width:1080px;height:1920px;z-index:40;background:#050505;display:flex;align-items:center;justify-content:center}
.card .fr{position:relative;width:860px;padding:70px 50px;border:4px solid #c9b48a;outline:2px solid #c9b48a;outline-offset:14px;text-align:center}
.card .fr:before,.card .fr:after{content:'❦';position:absolute;left:50%;transform:translateX(-50%);color:#c9b48a;font-size:54px;background:#050505;padding:0 20px}
.card .fr:before{top:-42px}.card .fr:after{bottom:-42px;transform:translateX(-50%) rotate(180deg)}
.card .l1{font-family:Ruqaa,Cairo;font-size:110px;line-height:1.35;color:#efe6d2;white-space:nowrap}
.card .l2{font-family:Cairo;font-weight:600;font-size:48px;color:#c9b48a;margin-top:18px;white-space:nowrap}
.card.red .l1{color:#ff4a3d}
.ghost{z-index:35;font-family:Messiri,Cairo;font-weight:700;color:#f3ead8;white-space:nowrap;text-shadow:0 0 30px rgba(0,0,0,.9),0 0 8px rgba(0,0,0,.9)}
.ghost.red{color:#ff5a4e}
.bar{left:0;width:1080px;background:#000;z-index:50}
.sub{left:60px;right:60px;top:1690px;z-index:60;text-align:center}
.subin{display:inline-block;font-weight:600;font-size:54px;line-height:1.4;color:#fff;white-space:nowrap;text-shadow:0 2px 6px #000}
.subin span{display:inline-block;margin:0 6px;transition:none}
.src{z-index:60;left:50%;top:170px}
.srcin{font-weight:600;font-size:30px;color:rgba(255,255,255,.6);letter-spacing:1px;white-space:nowrap}
.srcin b{font-weight:800;direction:ltr;unicode-bidi:embed}
.morn{left:0;top:0;width:1080px;height:1920px;z-index:44;background:#f6f1e6;overflow:hidden}
.morn .win{position:absolute;left:190px;top:330px;width:700px;height:900px;background:linear-gradient(180deg,#bfe3ff,#fff3d6);border:18px solid #262A5C}
.morn .sh{position:absolute;top:330px;width:350px;height:900px;background:#2d3157;border:6px solid #1b1e3a;transform-origin:0 50%}
.morn .ray{position:absolute;left:-200px;top:200px;width:1500px;height:1700px;background:linear-gradient(160deg,rgba(255,236,190,.0) 30%,rgba(255,236,190,.55) 50%,rgba(255,236,190,0) 70%)}
.morn img{position:absolute;left:340px;top:480px;width:400px;height:400px;border-radius:50%;object-fit:cover;box-shadow:0 20px 50px rgba(0,0,0,.2)}
.endt{left:60px;right:60px;z-index:62;text-align:center;font-weight:800;color:#262A5C;white-space:nowrap}
`;
let S, shots = [], warm, cool, gas, lvl, grainC, gx, flick, gauge, gaugeI, cards = [], ghosts = [], barT, barB, sub, subin, srcs = [], morn, shL, shR, endt1, endt2;
function build(H, spec) {
  S = spec;
  for (const b of H.beats('shot')) { const d = H.el('shot', `<img src="${H.img(b.img)}">`); d.style.opacity = 0; shots.push([b, d]); }
  warm = H.el('warm'); cool = H.el('cool');
  gas = H.el('gas', '<div class="lvl"></div>'); lvl = gas.firstChild; const r = rng(16);
  for (let i = 0; i < 44; i++) { const s = 420 + r() * 520; const e = document.createElement('i'); e.style.width = s + 'px'; e.style.height = s * 0.55 + 'px';
    e._x = r() * 1180 - 50; e._y = r() * 1700; e._v = 10 + r() * 25; e._p = r() * 6; lvl.appendChild(e); }
  grainC = document.createElement('canvas'); grainC.width = 216; grainC.height = 384; grainC.className = 'L grain'; grainC.style.width = '1080px'; grainC.style.height = '1920px'; H.stage.appendChild(grainC); gx = grainC.getContext('2d');
  flick = H.el('flick');
  gauge = H.el('gauge', '<i></i>'); gaugeI = gauge.firstChild;
  for (const c of H.beats('card')) { const d = H.el('card ' + (c.cls || ''), `<div class="fr"><div class="l1 tx">${c.l1}</div>${c.l2 ? `<div class="l2 tx">${c.l2}</div>` : ''}</div>`); H.fit(d.querySelector('.l1'), 760, 110, 50); if (c.l2) H.fit(d.querySelector('.l2'), 760, 48, 28); cards.push([c, d]); }
  for (const g of H.beats('ghost')) { const d = H.el('ghost tx ' + (g.cls || ''), g.text, `left:${g.x}px;top:${g.y}px;font-size:${g.fs || 96}px`); H.fit(d, 1000 - g.x, g.fs || 96, 40); ghosts.push([g, d]); }
  barT = H.el('bar', '', 'top:0;height:260px'); barB = H.el('bar', '', 'bottom:0;height:260px');
  sub = H.el('sub', '<div class="subin"></div>'); subin = sub.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  morn = H.el('morn', `<div class="win"></div><img src="${S.logo}"><div class="sh" style="left:190px"></div><div class="sh" style="left:540px;transform-origin:100% 50%"></div><div class="ray"></div>`);
  [shL, shR] = morn.querySelectorAll('.sh');
  const e = H.one('end');
  endt1 = H.el('endt tx', e.title, 'top:1330px;font-size:58px'); endt2 = H.el('endt tx', e.share, 'top:1440px;font-size:44px;color:#DD352A');
  H.fit(endt1, 960, 58, 34); H.fit(endt2, 960, 44, 28);
}
const kf = (list, t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const q = E.sine((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return lerp(list[i - 1][1], list[i][1], q); } return list[list.length - 1][1]; };
function render(t, H) {
  const e = H.one('end');
  // shots with film dissolves + slow dolly
  let ci = -1; shots.forEach(([b], i) => { if (b.t <= t) ci = i; });
  shots.forEach(([b, d], i) => {
    const nx = shots[i + 1] ? shots[i + 1][0].t : S.dur; const fadeIn = i === 0 ? 1 : cl((t - b.t) / 0.6);
    const vis = (i === ci) || (i === ci - 1 && t < shots[ci][0].t + 0.6); d.style.opacity = vis ? (i === ci ? fadeIn : 1) : 0; d.style.zIndex = i === ci ? 3 : 2;
    if (!vis) return; const p = cl((t - b.t) / (nx - b.t + 0.6)); const z = b.zoom || [1.05, 1.12];
    d.firstChild.style.transform = `scale(${lerp(z[0], z[1], p)}) translate(${(b.pan || [0, 0])[0] * p}px,${(b.pan || [0, 0])[1] * p}px)`; d.firstChild.style.transformOrigin = b.origin || '50% 60%';
  });
  // light: warm ember flicker until the window opens, then cool morning
  const win = H.one('window').t; const qw = prog(t, win, 1.5);
  const fl = 0.85 + 0.1 * Math.sin(t * 11.3) * Math.sin(t * 3.7) + 0.05 * Math.sin(t * 27);
  warm.style.opacity = (1 - qw) * fl; cool.style.opacity = qw * 0.8;
  shots.forEach(([b, d]) => d.firstChild.style.filter = `saturate(${0.75 + 0.25 * qw}) brightness(${lerp(0.95, 1.05, qw)}) contrast(1.08)`);
  // gas: invisible until named, rises like water; drained after the window opens
  const gb = H.one('gas'); const level = kf(gb.level, t); const vis = kf(gb.vis, t);
  lvl.style.height = (level * 1660) + 'px'; gas.style.opacity = vis;
  lvl.querySelectorAll('i').forEach((e2, i) => { const x = e2._x + Math.sin(t * 0.25 + e2._p) * 80 + (t * e2._v) % 120 - 60; const y = e2._y - 1700 + level * 1400 + Math.sin(t * 0.4 + i) * 40;
    e2.style.transform = `translate(${x}px,${-y}px)`; e2.style.bottom = '0'; });
  const gaugeOn = t < e.t; gauge.style.opacity = gaugeOn ? 0.9 : 0; gaugeI.style.height = (level * 100) + '%';
  // grain, dust, scratches
  { const f = Math.floor(t * 24); const r = rng(f * 131 + 7); const im = gx.createImageData(216, 384); const d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = r() < 0.004 ? 255 : r() * 90; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    gx.putImageData(im, 0, 0); gx.fillStyle = 'rgba(255,255,255,.6)'; if (r() < 0.5) gx.fillRect(Math.floor(r() * 216), 0, 1, 384); }
  flick.style.opacity = Math.max(0, 0.06 * Math.sin(t * 50) * Math.sin(t * 7)) + kf(H.one('blackk').seq, t);
  // intertitle cards
  cards.forEach(([c, d]) => { const on = t >= c.t && t < c.t1; d.style.opacity = on ? cl((t - c.t) / 0.25) * (1 - prog(t, c.t1 - 0.25, 0.25)) : 0;
    if (on) { d.style.transform = `translate(${(Math.floor(t * 24) % 3 - 1) * 1.5}px,${(Math.floor(t * 24) % 2) * 1.5}px)`; d.querySelector('.fr').style.transform = `scale(${1.04 - 0.04 * E.out(prog(t, c.t, 1.2))})`; } });
  ghosts.forEach(([g, d]) => { const on = t >= g.t && t < g.t1; const q = prog(t, g.t, 0.9);
    d.style.opacity = on ? E.sine(q) * (1 - prog(t, g.t1 - 0.4, 0.4)) * (0.85 + 0.15 * Math.sin(t * 9)) : 0; d.style.filter = `blur(${(1 - E.out(q)) * 12}px)`;
    d.style.transform = `translateY(${-Math.min(t - g.t, 3) * 12}px) scale(${1 + 0.04 * Math.min(t - g.t, 1)})`; d.style.transformOrigin = '50% 50%'; });
  // letterbox retracts at the very end
  const qb = E.inout(prog(t, e.open + 0.8, 1.2)); barT.style.height = (260 * (1 - qb)) + 'px'; barB.style.height = (260 * (1 - qb)) + 'px';
  // subtitles: film style, words fade in
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) { if (sub._id !== c.id) { sub._id = c.id; subin.innerHTML = c.c.w.map(w => `<span class="tx">${w[0]}</span>`).join(''); H.fit(subin, 960, 54, 34); }
    subin.querySelectorAll('span').forEach((s, i) => s.style.opacity = i < c.i ? 1 : i === c.i ? 0.3 + 0.7 * E.out(c.q) : 0);
    sub.style.opacity = cl(c.qc * 1.5) * (1 - c.qo);
  } else sub.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .5) * 2) * (1 - prog(t, s.t1 - .3, .3)) : 0; d.style.transform = 'translateX(-50%)'; });
  // morning reveal
  morn.style.opacity = t >= e.open ? 1 : 0;
  const qo = E.inout(prog(t, e.open, 1.6)); shL.style.transform = `perspective(1400px) rotateY(${-qo * 100}deg)`; shR.style.transform = `perspective(1400px) rotateY(${qo * 100}deg)`;
  morn.querySelector('.ray').style.opacity = prog(t, e.open + 0.6, 1.5); morn.style.filter = `brightness(${0.15 + 0.85 * prog(t, e.open, 1.4)})`;
  morn.querySelector('img').style.transform = `scale(${0.92 + 0.08 * E.out(prog(t, e.open + 0.6, 2))})`;
  const q1 = prog(t, e.title_t, .8), q2 = prog(t, e.share_t, .8);
  endt1.style.opacity = t >= e.title_t ? E.sine(q1) : 0; endt2.style.opacity = t >= e.share_t ? E.sine(q2) : 0;
}
return { css, build, render };
})();
