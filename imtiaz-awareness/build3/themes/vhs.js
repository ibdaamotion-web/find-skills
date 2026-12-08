// V11 — VHS home-video world: OSD, tracking tears, rewind, anatomy in neon, chapters, eject ending.
const THEME = (() => {
const css = `
#stage{background:#05060f}
.ph{left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.ph img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.12) saturate(.82) sepia(.12) brightness(.92)}
.tear{left:0;width:1080px;overflow:hidden}
.tear img{position:absolute;left:0;width:1080px;height:1920px;object-fit:cover;filter:contrast(1.2) saturate(1.4) hue-rotate(-12deg)}
.scan{left:0;top:0;width:1080px;height:1920px;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 5px);mix-blend-mode:multiply;z-index:60}
.nz{left:0;top:0;width:1080px;height:1920px;z-index:61;image-rendering:pixelated;mix-blend-mode:screen}
.vig{left:0;top:0;width:1080px;height:1920px;z-index:59;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(0,0,10,.75) 100%)}
.osd{z-index:70;direction:ltr;font-family:'DejaVu Sans Mono',monospace;font-weight:700;color:#e9ffe9;text-shadow:3px 3px 0 #000,0 0 12px rgba(160,255,170,.6);font-size:52px;letter-spacing:2px}
.osdtc{z-index:70;direction:ltr;font-family:'DejaVu Sans Mono',monospace;font-weight:700;color:#e9ffe9;text-shadow:3px 3px 0 #000;font-size:40px}
.blue{left:0;top:0;width:1080px;height:1920px;background:#1029b8;z-index:30}
.hook{left:60px;right:60px;top:300px;z-index:40;text-align:center;font-weight:900;line-height:1.35}
.hook .ln{display:block;white-space:nowrap;font-size:92px;color:#fff;text-shadow:5px 5px 0 #000,0 0 30px rgba(0,0,0,.6)}
.hook .ln.r{color:#ff3b30;font-size:132px}
.hook span{display:inline-block}
.dia{left:90px;top:330px;width:900px;height:1020px;z-index:35}
.dlab{z-index:41;font-weight:900;font-size:58px;padding:6px 30px;background:#000;color:#fff;border-right:12px solid #DD352A;white-space:nowrap;text-shadow:none}
.x2{z-index:42;width:190px;height:190px;border-radius:50%;background:#DD352A;color:#fff;font-weight:900;font-size:110px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 10px #000,0 0 60px #ff3b30;direction:ltr}
.menu{left:90px;right:90px;top:360px;z-index:40}
.menu .mh{font-weight:900;font-size:54px;color:#fff;background:#000;padding:10px 26px;display:inline-block;border-bottom:8px solid #DD352A}
.menu .row{margin-top:46px;display:flex;align-items:center;gap:26px;background:rgba(0,0,0,.78);padding:22px 26px;border:4px solid #e9ffe9}
.menu .row i{font-style:normal;width:96px;height:96px;flex:0 0 96px;background:#DD352A;color:#fff;font-size:70px;font-weight:900;display:flex;align-items:center;justify-content:center;font-family:Cairo}
.menu .row b{font-size:60px;font-weight:900;color:#fff;line-height:1.3}
.stopt{left:60px;right:60px;top:760px;z-index:41;text-align:center;font-weight:900;font-size:120px;color:#fff;text-shadow:6px 6px 0 #000}
.chap{left:70px;right:70px;top:250px;z-index:40;display:flex;flex-direction:column;align-items:flex-start;gap:18px}
.chap .no{direction:ltr;font-family:'DejaVu Sans Mono',monospace;font-weight:700;font-size:40px;color:#000;background:#e9ffe9;padding:4px 18px}
.chap .tt{font-weight:900;font-size:76px;line-height:1.3;color:#fff;background:#DD352A;padding:6px 30px;box-shadow:10px 10px 0 #000;white-space:nowrap}
.chips{left:60px;right:60px;top:560px;z-index:41;display:flex;flex-direction:column;align-items:center;gap:26px}
.chips .c{font-weight:900;font-size:66px;color:#fff;background:#262A5C;border:5px solid #fff;padding:6px 40px;box-shadow:10px 10px 0 #000}
.big{z-index:42;font-weight:900;color:#fff;text-shadow:6px 6px 0 #000;white-space:nowrap}
.cap{left:50px;right:50px;top:1400px;z-index:50;display:flex;justify-content:center}
.capin{background:rgba(0,0,0,.82);padding:14px 30px 22px;font-weight:800;font-size:64px;line-height:1.35;white-space:nowrap;color:#fff}
.capin span{display:inline-block;position:relative;margin:0 6px;opacity:.55}
.capin span.on,.capin span.done{opacity:1}
.capin span i{position:absolute;left:0;right:0;bottom:-8px;height:9px;background:#DD352A;transform-origin:100% 50%}
.src{z-index:55;left:50%;top:1630px;transform:translateX(-50%)}
.srcin{display:flex;align-items:center;background:#f4efe3;color:#262A5C;font-weight:800;font-size:34px;padding:8px 26px 8px 26px;border-top:10px solid #DD352A;box-shadow:6px 6px 0 #000;white-space:nowrap}
.srcin b{font-weight:900;margin-right:10px;direction:ltr;unicode-bidi:embed}
.cass{left:90px;top:500px;width:900px;height:585px;z-index:45}
.endt{left:60px;right:60px;line-height:1.4;white-space:nowrap;z-index:46;text-align:center;font-weight:900;color:#fff;text-shadow:5px 5px 0 #000}
.ser{left:0;right:0;top:250px;z-index:40;text-align:center}
.ser b{display:inline-block;font-weight:900;font-size:62px;background:#DD352A;color:#fff;padding:6px 34px;box-shadow:8px 8px 0 #000}
`;
let S, P = {}, ph = [], tears = [], nzc, nzx, osd, tc, blue, hook, dia, menus = [], stopt, chaps = [], chips, cap, capin, srcs = [], cass, endt1, endt2, ser, x2, lab1, lab2, lab3, rec;
function svgDia() {
  return `<svg viewBox="0 0 900 1020" width="900" height="1020">
  <defs><filter id="gl"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <path d="M250 250 Q170 40 420 18 Q660 0 690 170 Q700 245 640 262 L625 330 Q720 370 790 440 L840 1010 M250 250 Q262 310 330 335 L335 370 Q190 410 120 470 L70 1010" fill="none" stroke="#9bd3ff" stroke-width="5" opacity=".28" stroke-dasharray="2 14" stroke-linecap="round"/>
  <g fill="none" stroke="#e9ffe9" stroke-width="7" stroke-linecap="round" opacity=".9">
    <path d="M300 60 Q450 10 600 60 Q640 140 580 190 L520 200"/>
    <path d="M380 200 L520 200"/>
    <path d="M410 200 Q395 420 420 620 Q430 700 470 740"/>
    <path d="M490 200 Q480 420 500 600 Q510 660 540 690"/>
    <path d="M470 740 Q360 800 380 900 Q420 990 560 975 Q700 955 700 840 Q700 720 540 690"/>
    <path class="trach" d="M520 200 Q600 330 610 470" stroke="#9bd3ff" opacity="0"/>
    <path class="trach" d="M560 200 Q650 330 660 470" stroke="#9bd3ff" opacity="0"/>
  </g>
  <g class="lungs" opacity="0" fill="rgba(155,211,255,.25)" stroke="#9bd3ff" stroke-width="6">
    <path d="M600 470 Q520 520 530 660 Q560 720 620 680 Q640 600 630 480Z"/><path d="M670 470 Q760 520 750 660 Q720 720 660 680 Q645 600 650 480Z"/>
  </g>
  <path class="burn" d="M450 200 Q440 420 460 620 Q470 690 505 715" fill="none" stroke="#ff3b30" stroke-width="40" stroke-linecap="round" filter="url(#gl)" opacity=".85"/>
  <path class="route" d="M450 120 L450 200 Q440 420 460 620 Q470 690 505 715 Q560 760 560 850" fill="none" stroke="none"/>
  <path class="aroute" d="M450 120 L450 200 L540 200 Q625 330 635 470 L635 560" fill="none" stroke="none"/>
  <circle class="blob" r="34" fill="#7dff6a" filter="url(#gl)" opacity="0"/>
  <circle class="blob2" r="30" fill="#c9e86a" filter="url(#gl)" opacity="0"/>
  </svg>`;
}
function svgCass() {
  return `<svg viewBox="0 0 800 520" width="900" height="585"><rect x="10" y="10" width="780" height="500" rx="26" fill="#14151c" stroke="#3a3c48" stroke-width="8"/>
  <rect x="70" y="50" width="660" height="250" rx="10" fill="#f4efe3"/><rect x="70" y="50" width="660" height="40" fill="#DD352A"/>
  <rect x="170" y="330" width="460" height="130" rx="65" fill="#0b0c12" stroke="#3a3c48" stroke-width="6"/>
  <g class="reel"><circle cx="270" cy="395" r="48" fill="#2b2d38"/><g stroke="#888" stroke-width="8"><line x1="270" y1="355" x2="270" y2="435"/><line x1="230" y1="395" x2="310" y2="395"/></g></g>
  <g class="reel2"><circle cx="530" cy="395" r="48" fill="#2b2d38"/><g stroke="#888" stroke-width="8"><line x1="530" y1="355" x2="530" y2="435"/><line x1="490" y1="395" x2="570" y2="395"/></g></g></svg>
  <img src="${S.logo}" style="position:absolute;left:355px;top:118px;width:190px;height:190px;border-radius:50%;object-fit:cover">`;
}
function build(H, spec) {
  S = spec;
  for (const b of H.beats('photo')) {
    const d = H.el('ph', `<img src="${H.img(b.img)}">`); d.style.opacity = 0; d.style.zIndex = 2; ph.push([b, d]);
    const tr = H.el('tear', `<img src="${H.img(b.img)}">`); tr.style.zIndex = 3; tr.style.opacity = 0; tears.push(tr);
  }
  blue = H.el('blue'); blue.style.opacity = 0;
  H.el('vig'); H.el('scan');
  nzc = document.createElement('canvas'); nzc.width = 216; nzc.height = 384; nzc.className = 'L nz'; nzc.style.width = '1080px'; nzc.style.height = '1920px'; H.stage.appendChild(nzc); nzx = nzc.getContext('2d');
  osd = H.el('osd', '', 'left:70px;top:90px'); tc = H.el('osdtc', '', 'right:70px;top:98px');
  ser = H.el('ser', '<b class="tx">غلط بنعمله كلنا</b>');
  const hb = H.one('hook');
  hook = H.el('hook', hb.lines.map(l => `<span class="ln ${l.r ? 'r' : ''}">${l.w.map(w => `<span class="tx">${w[0]}</span>`).join(' ')}</span>`).join(''));
  hook.querySelectorAll('.ln').forEach(l => H.fit(l, 960, l.classList.contains('r') ? 132 : 92, 50));
  dia = H.el('dia', svgDia()); dia.style.opacity = 0;
  lab1 = H.el('dlab tx', 'بيحرق وهو نازل', 'right:90px;top:1160px'); lab2 = H.el('dlab tx', 'ويحرق تاني وهو طالع', 'right:90px;top:1160px'); lab3 = H.el('dlab tx', 'يتشرّق… ونَفَسه يقف', 'right:90px;top:1160px');
  x2 = H.el('x2', '×2', 'left:760px;top:520px');
  for (const m of H.beats('menu')) {
    const d = H.el('menu', `<div class="mh tx">${m.title}</div>` + m.items.map(i => `<div class="row"><i>✕</i><b class="tx">${i.text}</b></div>`).join('')); d.style.opacity = 0; menus.push([m, d]);
  }
  stopt = H.el('stopt tx', H.one('stop').text); stopt.style.opacity = 0;
  for (const c of H.beats('chap')) { const d = H.el('chap', `<div class="no tx">CH.${String(c.n).padStart(2, '0')}</div><div class="tt tx">${c.text}</div>`); d.style.opacity = 0; chaps.push([c, d]); }
  const cb = H.one('chips'); chips = H.el('chips', cb.items.map(i => `<div class="c tx">${i.text}</div>`).join('')); chips.style.opacity = 0;
  rec = H.el('', `<svg viewBox="0 0 800 360" width="800" height="360"><g fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
   <circle cx="150" cy="170" r="52" fill="#fff"/><path d="M200 210 L470 230 L640 220"/><path d="M330 220 L360 120 L450 90"/><path d="M470 230 L560 300 L700 290"/><path d="M640 220 L740 240"/></g>
   <path d="M120 250 Q100 300 80 330" stroke="#5ee3ff" stroke-width="10" fill="none" stroke-dasharray="14 12"/><text x="40" y="350" font-size="40" fill="#5ee3ff" font-family="Cairo" font-weight="900">↓</text></svg>`, 'left:140px;top:700px;z-index:41');
  rec.style.opacity = 0;
  cap = H.el('cap', '<div class="capin"></div>'); capin = cap.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); d.style.opacity = 0; srcs.push([s, d]); }
  cass = H.el('cass', svgCass()); cass.style.opacity = 0;
  const e = H.one('end');
  endt1 = H.el('endt tx', e.title, 'top:1150px;font-size:56px'); endt2 = H.el('endt tx', e.share, 'top:1280px;font-size:48px;color:#ffd7d2');
  H.fit(endt1, 960, 56, 36); H.fit(endt2, 960, 48, 30);
  P.route = dia.querySelector('.route'); P.aroute = dia.querySelector('.aroute'); P.burn = dia.querySelector('.burn');
  P.blob = dia.querySelector('.blob'); P.blob2 = dia.querySelector('.blob2'); P.RL = P.route.getTotalLength(); P.AL = P.aroute.getTotalLength(); P.BL = P.burn.getTotalLength();
  P.burn.style.strokeDasharray = P.BL; P.burn.style.strokeDashoffset = P.BL;
}
function noise(t, amt) {
  const f = Math.floor(t * 30); const r = rng(f * 7919 + 13);
  const im = nzx.createImageData(216, 384); const d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  nzx.putImageData(im, 0, 0);
  // bright tracking band
  const by = ((t * 0.37) % 1.3 - 0.15) * 384; nzx.fillStyle = 'rgba(255,255,255,.35)'; nzx.fillRect(0, by, 216, 6 + 30 * amt);
  nzc.style.opacity = 0.05 + 0.55 * amt;
}
function render(t, H) {
  const mode = H.cur('mode', t) || { m: 'play', t: 0 };
  const glitch = H.S.beats.filter(b => b.k === 'photo' || b.k === 'glitch').reduce((a, b) => { const q = (t - b.t) / 0.4; return q >= 0 && q < 1 ? Math.max(a, 1 - q) : a; }, 0);
  const rew = mode.m === 'rew' ? 1 : 0;
  noise(t, Math.max(glitch, rew * 0.55, mode.m === 'pause' ? 0.35 : 0));
  // photos
  let ci = -1; ph.forEach(([b], i) => { if (b.t <= t) ci = i; });
  ph.forEach(([b, d], i) => {
    const on = i === ci && !(b.t1 && t > b.t1); d.style.opacity = on ? 1 : 0; tears[i].style.opacity = 0;
    if (!on) return;
    const nx = ph[i + 1] ? ph[i + 1][0].t : S.dur; const p = cl((t - b.t) / (nx - b.t));
    const z = (b.zoom || [1.05, 1.15]); let s = lerp(z[0], z[1], E.sine(p));
    let jy = 0, jx = 0;
    if (mode.m === 'pause') { jy = (Math.floor(t * 30) % 2) * 3; }
    if (rew) { jy = Math.sin(t * 90) * 6; jx = Math.sin(t * 41) * 10; }
    const im = d.firstChild; im.style.transform = `translate(${(b.pan || 0) * p + jx}px,${jy}px) scale(${s})`;
    im.style.filter = `contrast(1.12) saturate(${rew ? .5 : .82}) sepia(.12) brightness(${(b.dark || .92) * (1 + glitch * .5)})` + (glitch > 0 ? ` drop-shadow(${12 * glitch}px 0 0 rgba(255,0,60,.7)) drop-shadow(${-12 * glitch}px 0 0 rgba(0,220,255,.6))` : '');
    if (glitch > 0.05 || rew) {
      const tr = tears[i], k = glitch || 0.4; const r = rng(Math.floor(t * 30) + i * 31);
      const y0 = r() * 1700, h = 40 + r() * 220 * k; tr.style.top = y0 + 'px'; tr.style.height = h + 'px'; tr.style.opacity = 1;
      tr.firstChild.style.top = -y0 + 'px'; tr.firstChild.style.transform = `translateX(${(r() - .5) * 260 * k}px) scale(${s})`;
    }
  });
  blue.style.opacity = H.S.beats.filter(b => b.k === 'blue').some(b => t >= b.t && t < b.t1) ? 1 : 0;
  // OSD
  const labels = { play: '▶ PLAY', rew: '◀◀ REW', stop: '■ STOP', pause: 'II PAUSE' };
  const blink = mode.m !== 'play' ? (Math.floor(t * 2.5) % 2 ? 1 : 0.15) : (t - mode.t < 2.5 ? 1 : 0);
  osd.textContent = labels[mode.m]; osd.style.opacity = blink * (t < S.vo_end ? 1 : 0);
  const sec = Math.floor(t + 731); tc.textContent = `SP 0:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; tc.style.opacity = t < S.vo_end ? 0.9 : 0;
  // series badge (pre-roll)
  const hb = H.one('hook');
  ser.style.opacity = t < hb.t ? 1 : 1 - prog(t, hb.t, 0.2);
  // hook words
  const lns = hook.querySelectorAll('.ln'); let k = 0;
  hb.lines.forEach((l, li) => { const sp = lns[li].querySelectorAll('span');
    l.w.forEach((w, wi) => { const q = prog(t, w[1], 0.25); const s = sp[wi];
      s.style.opacity = q > 0 ? 1 : 0; s.style.transform = `translateY(${(1 - E.expo(q)) * 30}px) scale(${1 + 0.1 * (1 - E.expo(q))})`;
      s.style.filter = q < 1 ? `blur(${(1 - q) * 8}px)` : 'none'; }); });
  hook.style.opacity = t < hb.t1 ? 1 : 0;
  // diagram
  const db = H.one('diag'); const ab = H.one('airway');
  const dOn = t >= db.t && t < ab.t1; dia.style.opacity = dOn ? 1 : 0;
  if (dOn) {
    const qd = E.inout(prog(t, db.down, db.downD)); const qr = E.inout(prog(t, db.up, db.upD));
    const pos = db.up <= t && t < ab.t ? 1 - qr : qd; const pt = P.route.getPointAtLength(P.RL * (0.08 + 0.92 * pos));
    P.blob.setAttribute('cx', pt.x); P.blob.setAttribute('cy', pt.y); P.blob.setAttribute('opacity', t < ab.t ? 1 : 0);
    const burnF = t < db.up ? qd : 1; P.burn.style.strokeDashoffset = P.BL * (1 - burnF);
    const second = t >= db.up && t < ab.t; P.burn.setAttribute('stroke-width', second ? 40 + 22 * qr + 6 * Math.sin(t * 20) : 40);
    P.burn.setAttribute('opacity', t < ab.t ? .85 : .35);
    // airway
    const qa = prog(t, ab.t, 0.6); dia.querySelectorAll('.trach').forEach(p => p.setAttribute('opacity', qa));
    const lq = prog(t, ab.t, 0.6); const dim = prog(t, ab.stop, 0.8);
    const lungs = dia.querySelector('.lungs'); lungs.setAttribute('opacity', lq);
    const br = 1 + 0.06 * Math.sin(t * 4) * (1 - dim); lungs.setAttribute('transform', `translate(635 600) scale(${br}) translate(-635 -600)`);
    lungs.setAttribute('fill', dim > 0 ? `rgba(255,59,48,${0.25 + 0.3 * dim})` : 'rgba(155,211,255,.25)'); lungs.setAttribute('stroke', dim > 0 ? '#ff3b30' : '#9bd3ff');
    const qb = E.inout(prog(t, ab.flow, 1.2)); const pa = P.aroute.getPointAtLength(P.AL * qb);
    P.blob2.setAttribute('cx', pa.x); P.blob2.setAttribute('cy', pa.y); P.blob2.setAttribute('opacity', t >= ab.flow ? 1 : 0);
    dia.style.transform = `scale(${1 + 0.02 * Math.sin(t * 2)})`;
  }
  const show = (el, a, b, dx) => { const q = prog(t, a, 0.3), qo = prog(t, b - 0.2, 0.2); el.style.opacity = t >= a && t < b ? cl(q * 3) * (1 - qo) : 0; el.style.transform = `translateX(${(1 - E.expo(q)) * (dx || 300)}px)`; };
  show(lab1, db.lab1, db.up, -300); show(lab2, db.lab2, ab.t, -300); show(lab3, ab.lab, ab.t1, -300);
  { const q = prog(t, db.x2, 0.35); x2.style.opacity = t >= db.x2 && t < ab.t ? 1 : 0; x2.style.transform = `scale(${q < 1 ? 2.4 - 1.4 * E.in(q) : 1 + 0.06 * Math.sin((t - db.x2) * 9)}) rotate(${-8 + 8 * q}deg)`; }
  // menus
  menus.forEach(([m, d]) => { const on = t >= m.t && t < m.t1; d.style.opacity = on ? 1 : 0; if (!on) return;
    d.querySelector('.mh').style.transform = `translateY(${(1 - E.expo(prog(t, m.t, .4))) * -60}px)`;
    d.querySelectorAll('.row').forEach((r, i) => { const q = prog(t, m.items[i].t, 0.35); r.style.opacity = q > 0 ? 1 : 0;
      r.style.transform = `translateX(${(1 - E.expo(q)) * 500}px)`; const ic = r.querySelector('i'); ic.style.transform = `scale(${q > 0 ? 1 + 0.6 * (1 - E.spring(prog(t, m.items[i].t + 0.15, .5))) : 0})`; }); });
  // stop screen
  const sb = H.one('stop'); stopt.style.opacity = t >= sb.t && t < sb.t1 ? cl(prog(t, sb.t, 0.15) * 3) : 0; stopt.style.transform = `scale(${1 + 0.15 * (1 - E.expo(prog(t, sb.t, .4)))})`;
  // chapters
  chaps.forEach(([c, d]) => { const on = t >= c.t && t < c.t1; d.style.opacity = on ? 1 : 0; if (!on) return;
    const q = prog(t, c.t + 0.1, 0.45); d.firstChild.dataset.nochk = q < 1 ? '1' : ''; d.firstChild.style.transform = `translateX(${(1 - E.expo(q)) * 400}px)`;
    const q2 = prog(t, c.t + 0.22, 0.5); d.lastChild.style.clipPath = `inset(0 0 0 ${100 - 100 * E.expo(q2)}%)`; });
  const cb = H.one('chips'); chips.style.opacity = t >= cb.t && t < cb.t1 ? 1 : 0;
  chips.querySelectorAll('.c').forEach((c, i) => { const q = prog(t, cb.items[i].t, 0.45); const up = prog(t, cb.up, 0.6);
    c.style.opacity = q > 0 ? 1 : 0; c.dataset.nochk = q < 1 ? '1' : ''; c.style.transform = `translateX(${(1 - E.expo(q)) * (i % 2 ? 900 : -900)}px) translateY(${-E.inout(up) * 70}px) rotate(${(1 - E.spring(q)) * (i % 2 ? 6 : -6)}deg)`; });
  const rb = H.one('recov'); rec.style.opacity = t >= rb.t && t < rb.t1 ? cl(prog(t, rb.t, .3) * 3) : 0; rec.style.transform = `translateX(${(1 - E.expo(prog(t, rb.t, .6))) * 400}px)`;
  // captions
  const c = H.cap(t); const nocap = H.S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) {
    if (cap._id !== c.id) { cap._id = c.id; capin.innerHTML = c.c.w.map(w => `<span class="tx">${w[0]}<i></i></span>`).join(''); H.fit(capin, 960, 64, 40); }
    capin.querySelectorAll('span').forEach((s, i) => { s.className = 'tx ' + (i < c.i ? 'done' : i === c.i ? 'on' : '');
      const q = i < c.i ? 1 : i === c.i ? E.out(c.q) : 0; s.firstElementChild.style.transform = `scaleX(${q})`; });
    cap.style.opacity = c.qc * (1 - c.qo); cap.style.transform = `translateY(${(1 - E.out(c.qc)) * 20}px)`;
  } else cap.style.opacity = 0;
  srcs.forEach(([s, d]) => { const q = prog(t, s.t, .35); d.style.opacity = t >= s.t && t < s.t1 ? cl(q * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = `translateX(-50%) translateY(${(1 - E.expo(q)) * 60}px)`; });
  // ending: eject
  const e = H.one('end'); const qe = prog(t, e.eject, 0.9);
  cass.style.opacity = t >= e.t ? 1 : 0; cass.style.transform = `translateY(${(1 - E.back(qe)) * 1300}px) rotate(${(1 - qe) * -6}deg)`;
  cass.querySelectorAll('.reel,.reel2').forEach((r, i) => r.setAttribute('transform', `rotate(${(t * 200) % 360} ${i ? 530 : 270} 395)`));
  const q1 = prog(t, e.title_t, .5), q2 = prog(t, e.share_t, .5);
  endt1.style.opacity = t >= e.title_t ? cl(q1 * 3) : 0; endt1.style.transform = `translateY(${(1 - E.expo(q1)) * 40}px)`;
  endt2.style.opacity = t >= e.share_t ? cl(q2 * 3) : 0; endt2.style.transform = `translateY(${(1 - E.expo(q2)) * 40}px)`;
}
return { css, build, render };
})();
