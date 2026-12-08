// V14 — 8-bit video game: the whole world is drawn on a 270x480 canvas (x4, nearest-neighbour), stepped motion,
// pixel-dissolve between stages, armoured spore monsters, HIT!/shield, game-dialog captions, achievements, LEVEL CLEAR.
const THEME = (() => {
const css = `
#stage{background:#14173a}
.cv{left:0;top:0;width:1080px;height:1920px;image-rendering:pixelated}
.px{font-family:'DejaVu Sans Mono',monospace;font-weight:700;direction:ltr}
.hud{left:40px;right:40px;top:56px;height:150px;z-index:40;display:flex;justify-content:space-between;align-items:center;border:6px solid #fff;background:#0b0d24;padding:0 28px;box-shadow:0 0 0 6px #0b0d24}
.hud .st{font-size:40px;color:#ffd23f}
.hud b{font-size:50px;font-weight:900;color:#fff;white-space:nowrap}
.hk{left:60px;right:60px;top:240px;z-index:41;text-align:center}
.hk .l{display:block;white-space:nowrap;font-weight:900;font-size:84px;line-height:1.3;color:#fff;text-shadow:6px 6px 0 #000}
.hk .l.r{color:#ff4a3d}
.hk span{display:inline-block}
.tg{position:absolute;z-index:42;font-weight:900;font-size:60px;color:#fff;background:#0b0d24;border:5px solid #fff;padding:4px 22px;white-space:nowrap;box-shadow:6px 6px 0 #000}
.tg.red{background:#DD352A}.tg.gold{background:#ffd23f;color:#0b0d24;border-color:#0b0d24}.tg.green{background:#1f8f4e}
.tg.hit{font-family:'DejaVu Sans Mono',monospace;direction:ltr;background:transparent;border:none;box-shadow:none;color:#ffd23f;font-size:84px;text-shadow:6px 6px 0 #DD352A,-3px -3px 0 #000}
.hp{left:60px;right:60px;top:236px;z-index:42;display:flex;align-items:center;gap:20px;background:#0b0d24;border:5px solid #fff;padding:10px 20px}
.hp b{font-size:46px;font-weight:900;color:#fff;white-space:nowrap}
.hp .bar{flex:1;height:44px;border:5px solid #fff;background:#000;position:relative}
.hp .bar i{position:absolute;left:0;top:0;bottom:0;width:100%;background:repeating-linear-gradient(90deg,#ffd23f 0 24px,#e0a800 24px 30px)}
.hp .sh{width:56px;height:56px}
.clk{left:70px;top:250px;z-index:42;font-size:74px;color:#7dff6a;background:#000;border:5px solid #7dff6a;padding:2px 22px}
.mul{right:70px;top:250px;z-index:42;font-size:74px;color:#ff4a3d;background:#000;border:5px solid #ff4a3d;padding:2px 22px}
.rules{left:60px;right:60px;top:920px;z-index:42;display:flex;flex-direction:column;gap:10px}
.rules .r{display:flex;align-items:center;gap:20px;background:#0b0d24;border:5px solid #3a3f7a;padding:0 18px;height:60px}
.rules .r.on{border-color:#ffd23f}
.rules .r i{font-style:normal;flex:0 0 52px;height:52px;border:5px solid #fff;font-family:'DejaVu Sans Mono',monospace;font-size:42px;line-height:44px;text-align:center;color:#1f8f4e;background:#000}
.rules .r b{font-size:44px;line-height:1.2;font-weight:900;color:#fff;white-space:nowrap}
.ach{left:90px;right:90px;top:250px;z-index:45;background:#0b0d24;border:6px solid #ffd23f;padding:14px 24px;display:flex;align-items:center;gap:22px;box-shadow:8px 8px 0 #000}
.ach .cup{flex:0 0 96px;height:96px}
.ach .tx2{display:flex;flex-direction:column}
.ach .a1{font-size:32px;color:#ffd23f}
.ach .a2{font-size:52px;font-weight:900;color:#fff;white-space:nowrap}
.dlg{left:44px;right:44px;top:1385px;height:230px;z-index:50;background:#0b0d24;border:6px solid #fff;box-shadow:0 0 0 6px #0b0d24,0 0 0 12px #fff}
.dlg .in{position:absolute;left:34px;right:34px;top:30px;font-weight:900;font-size:64px;line-height:1.35;color:#fff;white-space:nowrap;text-align:right}
.dlg .in em{font-style:normal;color:#ffd23f}
.dlg .nx{position:absolute;left:26px;bottom:14px;width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:20px solid #ffd23f}
.src{z-index:55;left:50%;top:1680px}
.srcin{font-weight:800;font-size:32px;color:#fff;background:#000;border:4px solid #fff;padding:4px 18px;white-space:nowrap}
.srcin b{font-weight:900;direction:ltr;unicode-bidi:embed}
.lc{left:60px;right:60px;top:300px;z-index:46;text-align:center;font-size:92px;color:#ffd23f;text-shadow:7px 7px 0 #DD352A}
.lgimg{left:270px;top:560px;width:540px;height:540px;border-radius:50%;z-index:45;object-fit:cover}
.endt{left:60px;right:60px;z-index:47;text-align:center;font-weight:900;color:#fff;white-space:nowrap;text-shadow:5px 5px 0 #000}
`;
const W = 270, Hh = 480;
let S, cv, cx, offA, offB, ca, cb, imgs = {}, hud, hudS, hudB, hk, tags = [], hpEl, clk, mul, rules, achs = [], dlg, dlgIn, srcs = [], lc, lgimg, endt1, endt2, logoPx = null;
const MON = ['..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', 'XXXXXXXX', '.X.XX.X.', 'X......X', '.X....X.'];
const MON2 = ['..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', 'XXXXXXXX', '.X.XX.X.', '.X....X.', 'X......X'];
function sprite(c, x, y, frame, col, shield, s = 1) {
  const m = frame ? MON2 : MON; c.fillStyle = col;
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) if (m[r][k] === 'X') c.fillRect(x + k * s, y + r * s, s, s);
  c.fillStyle = '#fff'; c.fillRect(x + 2 * s, y + 2 * s, s, s); c.fillRect(x + 5 * s, y + 2 * s, s, s);
  if (shield) { c.strokeStyle = shield; c.lineWidth = 1; c.strokeRect(x - 1.5, y - 1.5, 8 * s + 3, 8 * s + 3); }
}
function build(H, spec) {
  S = spec;
  cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; cv.className = 'L cv'; H.stage.appendChild(cv); cx = cv.getContext('2d');
  offA = document.createElement('canvas'); offA.width = W; offA.height = Hh; ca = offA.getContext('2d');
  offB = document.createElement('canvas'); offB.width = W; offB.height = Hh; cb = offB.getContext('2d');
  [ca, cb, cx].forEach(c => c.imageSmoothingEnabled = false);
  for (const s of H.beats('scene')) if (s.img && !imgs[s.img]) { const im = new Image(); im.src = H.img(s.img); imgs[s.img] = im; H.stage.appendChild(Object.assign(im, { style: 'display:none' })); }
  const lim = new Image(); lim.src = S.logo; lim.style.display = 'none'; H.stage.appendChild(lim); imgs._logo = lim;
  hud = H.el('hud', '<span class="st px tx"></span><b class="tx"></b>'); hudS = hud.firstChild; hudB = hud.lastChild;
  const hb = H.one('hook'); hk = H.el('hk', hb.lines.map(l => `<span class="l ${l.r ? 'r' : ''}">${l.w.map(w => `<span class="tx">${w[0]}</span>`).join(' ')}</span>`).join(''));
  hk.querySelectorAll('.l').forEach(l => H.fit(l, 960, 84, 40));
  for (const b of H.beats('tag')) { const d = H.el('tg tx ' + (b.cls || ''), b.text, `left:${b.x}px;top:${b.y}px`); if (b.fs) d.style.fontSize = b.fs + 'px'; tags.push([b, d]); }
  const hpB = H.one('hp');
  hpEl = H.el('hp', `<b class="tx">${hpB.label}</b><div class="bar"><i></i></div><svg class="sh" viewBox="0 0 8 8" shape-rendering="crispEdges"><path d="M1 1h6v3l-1 2-2 1-2-1-1-2z" fill="#ffd23f" stroke="#000" stroke-width=".6"/></svg>`);
  clk = H.el('clk px tx', '00:00'); mul = H.el('mul px tx', '×1');
  const rb = H.one('rules'); rules = H.el('rules', rb.items.map(i => `<div class="r"><i></i><b class="tx">${i.text}</b></div>`).join(''));
  rules.querySelectorAll('b').forEach(b => H.fit(b, 820, 44, 30));
  for (const a of H.beats('ach')) { const d = H.el('ach', `<svg class="cup" viewBox="0 0 12 12" shape-rendering="crispEdges"><path d="M3 1h6v1h2v3h-1v1h-2v2h-1v1h2v2h-6v-2h2v-1h-1v-2h-2v-1h-1v-3h2z" fill="#ffd23f"/><path d="M2 3h1v2h-1zM9 3h1v2h-1z" fill="#0b0d24"/></svg><div class="tx2"><span class="a1 px tx">ACHIEVEMENT UNLOCKED</span><span class="a2 tx">${a.text}</span></div>`); H.fit(d.querySelector('.a2'), 680, 52, 32); achs.push([a, d]); }
  dlg = H.el('dlg', '<div class="in tx"></div><div class="nx"></div>'); dlgIn = dlg.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  lc = H.el('lc px tx', 'LEVEL CLEAR'); lgimg = document.createElement('img'); lgimg.src = S.logo; lgimg.className = 'L lgimg'; H.stage.appendChild(lgimg);
  const e = H.one('end');
  endt1 = H.el('endt tx', e.title, 'top:1170px;font-size:60px'); endt2 = H.el('endt tx', e.share, 'top:1290px;font-size:46px;color:#ffd23f');
  H.fit(endt1, 960, 60, 34); H.fit(endt2, 960, 46, 28);
}
function bg(c, t, kind) {
  c.fillStyle = '#14173a'; c.fillRect(0, 0, W, Hh);
  const r = rng(11); c.fillStyle = '#2a2f6a';
  for (let i = 0; i < 60; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * Hh); if ((Math.floor(t * 4) + i) % 7) c.fillRect(x, y, 1, 1); }
  c.fillStyle = '#1e2250'; for (let x = 0; x < W; x += 16) for (let y = 440; y < Hh; y += 8) c.fillRect(x + ((y / 8) % 2) * 8, y, 15, 7);
  if (kind === 'rice') { const g = rng(5); for (let i = 0; i < 160; i++) { const x = Math.floor(g() * 230) + 20, y = Math.floor(g() * 200) + 90; c.fillStyle = i % 5 ? '#f4f1e6' : '#d8d2bd'; c.fillRect(x, y, 3, 2); } }
  if (kind === 'fire') { for (let x = 30; x < 240; x += 6) { const h = 8 + Math.floor((Math.sin(x * 0.7 + Math.floor(t * 8)) + 1) * 6); c.fillStyle = '#DD352A'; c.fillRect(x, 330 - h, 5, h); c.fillStyle = '#ffd23f'; c.fillRect(x + 1, 330 - h * 0.5, 3, h * 0.5); }
    c.fillStyle = '#5a5f8a'; c.fillRect(40, 240, 190, 70); c.fillStyle = '#7a80b0'; c.fillRect(34, 234, 202, 8); }
}
function drawScene(c, s, t) {
  bg(c, t, s.bgk);
  if (s.img && imgs[s.img] && imgs[s.img].complete) {
    const [x, y, w, h] = s.box; const p = cl((t - s.t) / Math.max(1, (s.t1 || s.t + 6) - s.t)); const z = 1 + Math.floor(p * 6) / 6 * 0.06;
    const sw = 690 / z, sh = 883 / z; c.fillStyle = '#fff'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#000'; c.fillRect(x - 1, y - 1, w + 2, h + 2);
    c.drawImage(imgs[s.img], (690 - sw) / 2, (883 - sh) / 2, sw, sh, x, y, w, h);
  }
}
function monsters(t, H) {
  for (const m of H.beats('mon')) {
    if (t < m.t || t >= m.t1) continue;
    let n = 0; for (const [tt, k] of m.n) if (t >= tt) n = k;
    const [ax, ay, aw, ah] = m.area; const r = rng(m.seed || 3);
    for (let i = 0; i < n; i++) {
      const bx = ax + Math.floor(r() * (aw - 10)), by = ay + Math.floor(r() * (ah - 10)); const born = m.n.find(z => z[1] > i) || m.n[0];
      const q = cl((t - born[0]) / 0.3); const jump = q < 1 ? Math.floor((1 - q) * 3) * -4 : (Math.floor(t * 4 + i) % 4 === 0 ? -1 : 0);
      const wx = Math.floor(Math.sin(t * 1.5 + i) * 3);
      const hit = H.S.beats.some(h => h.k === 'tag' && h.cls === 'hit' && t >= h.t && t < h.t + 0.25);
      const sh = m.shield !== undefined && t >= m.shield ? (hit && Math.floor(t * 20) % 2 ? '#fff' : '#ffd23f') : null;
      sprite(cx, bx + wx, by + jump, Math.floor(t * 4 + i) % 2, hit && Math.floor(t * 20) % 2 ? '#fff' : (m.col || '#ff4a3d'), sh, m.s || 1);
    }
  }
}
function render(t, H) {
  const sc = H.beats('scene'); let ci = 0; sc.forEach((s, i) => { if (t >= s.t) ci = i; });
  const s = sc[ci], ps = sc[ci - 1]; const q = ps ? cl((t - s.t) / 0.45) : 1;
  drawScene(cb, s, t);
  if (q < 1) { drawScene(ca, ps, t); cx.drawImage(offA, 0, 0); const r = rng(ci * 97 + 1);
    for (let y = 0; y < Hh; y += 10) for (let x = 0; x < W; x += 10) if (r() < Math.floor(q * 8) / 8) cx.drawImage(offB, x, y, 10, 10, x, y, 10, 10);
  } else cx.drawImage(offB, 0, 0);
  monsters(t, H);
  // shake (stepped) on hits
  const hitNow = S.beats.some(b => b.k === 'tag' && b.cls === 'hit' && t >= b.t && t < b.t + 0.2);
  cv.style.transform = hitNow ? `translate(${(Math.floor(t * 30) % 2 ? 8 : -8)}px,${(Math.floor(t * 30) % 3 - 1) * 8}px)` : 'none';
  // logo assembling
  const e = H.one('end');
  if (t >= e.t) {
    const L = imgs._logo, nw = L.naturalWidth || 1, nh = L.naturalHeight || 1;
    const qa = cl((t - e.t - 0.2) / 1.6); const r = rng(42);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const dx = x - 23.5, dy = y - 23.5; if (dx * dx + dy * dy > 24 * 24) continue;
      const sx = Math.floor(r() * W), sy = Math.floor(r() * Hh); const d = r() * 0.5; const k = cl((qa - d) / 0.5); const kk = Math.floor(k * 6) / 6;
      const tx = 63 + x * 3, ty = 140 + y * 3; const px = Math.round(lerp(sx, tx, kk)), py = Math.round(lerp(sy, ty, kk));
      cx.drawImage(L, (x + 0.5) * nw / 48, (y + 0.5) * nh / 48, 1, 1, px, py, 3, 3); }
  }
  const qr = cl((t - e.real) / 0.6); lgimg.style.opacity = t >= e.real ? Math.floor(qr * 5) / 5 : 0;
  lc.style.opacity = t >= e.clear ? (Math.floor((t - e.clear) * 6) % 2 || t - e.clear > 1 ? 1 : 0) : 0;
  lc.style.transform = `scale(${t - e.clear < 0.3 ? 1.4 - Math.floor((t - e.clear) * 10) * 0.13 : 1})`;
  endt1.style.opacity = t >= e.title_t ? 1 : 0; endt2.style.opacity = t >= e.share_t ? 1 : 0;
  // HUD
  const hb = H.cur('hudtxt', t); hud.style.opacity = hb && hb.text && t < e.t ? 1 : 0;
  if (hb) { hudS.textContent = hb.st; if (hudB.textContent !== hb.text) { hudB.textContent = hb.text; H.fit(hudB, 640, 50, 30); } }
  // hook words step in
  const hk0 = H.one('hook'); hk.style.opacity = t < hk0.t1 ? 1 : 0;
  hk.querySelectorAll('.l').forEach((l, li) => l.querySelectorAll('span').forEach((sp, wi) => { const w = hk0.lines[li].w[wi]; const k = cl((t - w[1]) / 0.2);
    sp.style.opacity = k > 0 ? 1 : 0; sp.style.transform = `scale(${[0.6, 0.8, 0.92, 1][Math.min(3, Math.floor(k * 4))]})`; }));
  for (const [b, d] of tags) { const on = t >= b.t && t < b.t1; d.style.opacity = on ? 1 : 0; if (!on) continue; const k = cl((t - b.t) / 0.25);
    d.style.transform = `scale(${[0.4, 0.7, 1.15, 1][Math.min(3, Math.floor(k * 4))]})`; }
  const hpB = H.one('hp'); hpEl.style.opacity = t >= hpB.t && t < hpB.t1 ? 1 : 0;
  hpEl.querySelector('.bar i').style.background = hitNow ? '#fff' : '';
  const ck = H.one('clock'); clk.style.opacity = t >= ck.t && t < ck.t1 ? 1 : 0; mul.style.opacity = clk.style.opacity;
  { const hrs = cl((t - ck.t) / (ck.t1 - ck.t)) * ck.hours; const hh = Math.floor(hrs), mm = Math.floor((hrs - hh) * 60 / 5) * 5; clk.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; }
  { const m = H.beats('mon').find(m => m.mulshow); let n = 1; if (m) for (const [tt, k] of m.n) if (t >= tt) n = k; mul.textContent = '×' + n; }
  const rb = H.one('rules'); rules.style.opacity = t >= rb.t && t < rb.t1 ? 1 : 0;
  rules.querySelectorAll('.r').forEach((r, i) => { const it = rb.items[i]; const vis = t >= it.t; r.style.opacity = vis ? 1 : 0; r.style.transform = `translateX(${vis ? -Math.floor((1 - cl((t - it.t) / 0.24)) * 4) * 60 : 0}px)`;
    const done = t >= it.done; r.classList.toggle('on', done); r.firstChild.textContent = done ? '✓' : ''; });
  achs.forEach(([a, d]) => { const on = t >= a.t && t < a.t + 1.6; d.style.opacity = on ? 1 : 0; const k = cl((t - a.t) / 0.25), ko = cl((t - a.t - 1.35) / 0.25);
    d.style.opacity = on ? (ko > 0 ? (Math.floor(ko * 6) % 2 ? 0 : 1) : 1) : 0; d.style.transform = `scale(${[0.5, 0.75, 1.06, 1][Math.min(3, Math.floor(k * 4))]})`; });
  // dialog: typed text
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) { dlg.style.opacity = 1;
    const parts = c.c.w.map((w, i) => { const nx = c.c.w[i + 1] ? c.c.w[i + 1][1] : w[1] + 0.45; const k = cl((t - w[1] + 0.03) / Math.max(0.12, Math.min(0.4, nx - w[1])));
      const n = Math.floor(w[0].length * k); return i === c.i ? `<em>${w[0].slice(0, n)}</em>` : w[0].slice(0, n); });
    if (dlg._id !== c.id) { dlg._id = c.id; dlgIn.innerHTML = c.c.w.map(w => w[0]).join(' '); dlg._fs = H.fit(dlgIn, 940, 64, 36); }
    dlgIn.innerHTML = parts.filter(p => p).join(' '); dlgIn.style.fontSize = dlg._fs + 'px';
    dlg.querySelector('.nx').style.opacity = c.i === c.c.w.length - 1 && Math.floor(t * 3) % 2 ? 1 : 0;
  } else dlg.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? 1 : 0; d.style.transform = 'translateX(-50%)'; });
}
return { css, build, render };
})();
