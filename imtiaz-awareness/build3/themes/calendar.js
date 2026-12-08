// V15 — wall calendar + macro drop: tear-off pages count the days, the drop's tiny world fills with microbes,
// rubber stamps, a mirror covered in hand-written sticky notes; captions are hand-written on sticky notes.
const THEME = (() => {
const css = `
#stage{background:#f3f1ec}
.wall{left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#f6f4ef,#e9e6de);}
.wall:after{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(38,42,92,.035) 2px,transparent 2px),linear-gradient(90deg,rgba(38,42,92,.035) 2px,transparent 2px);background-size:120px 120px}
.ph{left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.ph img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.ph:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(246,244,239,0) 55%,rgba(246,244,239,.95) 78%)}
.cal{width:560px;height:660px;z-index:20}
.cal .bd{position:absolute;left:0;top:0;width:560px;height:660px;background:#fff;border-radius:18px;box-shadow:0 30px 60px rgba(38,42,92,.25)}
.cal .hd{position:absolute;left:0;top:0;width:560px;height:130px;background:#DD352A;border-radius:18px 18px 0 0}
.cal .rg{position:absolute;top:-26px;width:26px;height:60px;border-radius:13px;background:#262A5C}
.cal .pg{position:absolute;left:0;top:130px;width:560px;height:530px;background:#fff;border-radius:0 0 18px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;transform-origin:50% 0;backface-visibility:hidden}
.cal .pg .n{font-weight:900;font-size:250px;line-height:1;color:#262A5C}
.cal .pg .s{font-weight:800;font-size:64px;color:#DD352A;margin-top:10px}
.cal .mo{position:absolute;left:0;right:0;top:26px;text-align:center;font-weight:900;font-size:62px;color:#fff}
.drop{z-index:25}
.box{z-index:22}
.grid{z-index:22;width:880px;left:100px;background:#fff;border-radius:24px;box-shadow:0 26px 60px rgba(38,42,92,.22);padding:26px}
.grid .gh{white-space:nowrap;font-weight:900;font-size:56px;color:#262A5C;text-align:center;margin-bottom:16px}
.grid .gg{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;direction:ltr}
.grid .d{height:92px;border-radius:14px;background:#eef0f7;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px;color:#262A5C;position:relative}
.grid .d.on{background:#262A5C;color:#fff}
.grid .d.last{background:#DD352A;color:#fff}
.grid .d svg{position:absolute;left:-8px;top:-8px}
.stp{z-index:40;font-weight:900;color:#DD352A;border:10px solid #DD352A;border-radius:18px;padding:6px 30px;white-space:nowrap;mix-blend-mode:multiply;background:rgba(221,53,42,.05)}
.note{z-index:35;background:#fff27a;padding:26px 34px;font-family:Marhey,Cairo;font-weight:600;color:#262A5C;line-height:1.35;box-shadow:0 18px 30px rgba(0,0,0,.18);white-space:nowrap}
.note:before{content:'';position:absolute;left:30%;right:30%;top:-16px;height:34px;background:rgba(255,255,255,.55)}
.note.pink{background:#ffc9d6}.note.blue{background:#cfe9ff}.note.green{background:#d4f5c9}
.pol{z-index:33;background:#fff;padding:18px 18px 70px;box-shadow:0 20px 40px rgba(0,0,0,.25)}
.pol img{display:block;object-fit:cover}
.mir{left:70px;top:110px;width:940px;height:1220px;z-index:15;border-radius:460px 460px 30px 30px;background:linear-gradient(135deg,#dfeaf2,#b9cad8 55%,#d7e4ee);border:16px solid #262A5C;overflow:hidden}
.mir:before{content:'';position:absolute;left:-200px;top:-100px;width:260px;height:1800px;background:rgba(255,255,255,.45);transform:rotate(28deg)}
.mir:after{content:'';position:absolute;left:150px;top:-100px;width:80px;height:1800px;background:rgba(255,255,255,.35);transform:rotate(28deg)}
.sn{left:50px;right:50px;top:1400px;z-index:50;display:flex;justify-content:center}
.snin{background:#fff27a;padding:18px 40px 22px;font-family:Marhey,Cairo;font-weight:600;font-size:62px;line-height:1.4;color:#262A5C;white-space:nowrap;box-shadow:0 16px 28px rgba(0,0,0,.2);position:relative}
.snin:before{content:'';position:absolute;left:35%;right:35%;top:-14px;height:30px;background:rgba(255,255,255,.6)}
.snin span{display:inline-block;margin:0 6px;position:relative}
.snin span i{position:absolute;left:-4px;right:-4px;bottom:6px;height:16px;background:rgba(221,53,42,.35);transform-origin:100% 50%}
.src{z-index:55;left:50%;top:1680px}
.srcin{font-weight:800;font-size:32px;color:#262A5C;background:#fff;border-radius:40px;padding:6px 24px;white-space:nowrap;box-shadow:0 6px 16px rgba(38,42,92,.18)}
.srcin b{font-weight:900;direction:ltr;unicode-bidi:embed}
.lgn{z-index:45;left:290px;top:420px;width:500px;height:560px;background:#fff27a;box-shadow:0 26px 40px rgba(0,0,0,.25)}
.lgn:before{content:'';position:absolute;left:32%;right:32%;top:-18px;height:38px;background:rgba(255,255,255,.6)}
.lgn img{position:absolute;left:50px;top:60px;width:400px;height:400px;border-radius:50%;object-fit:cover}
.endt{left:60px;right:60px;z-index:46;text-align:center;font-family:Marhey,Cairo;font-weight:700;color:#262A5C;white-space:nowrap}
`;
let S, ph, phImg, cals = [], drops = [], boxes = [], grid, stamps = [], notes = [], pols = [], mir, sn, snin, srcs = [], lgn, lgA, lgB, endt1, endt2;
function dropSVG(b, H) {
  const r = rng(Math.round(b.t * 100)); let mic = '';
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 200; const x = 260 + Math.cos(a) * d, y = 330 + Math.sin(a) * d * 0.9;
    const s = 10 + r() * 18; mic += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="mc"><ellipse rx="${s}" ry="${(s * 0.55).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)})" fill="${i % 3 ? '#4caf6a' : '#d8b13a'}" stroke="#1d4d2b" stroke-width="3" opacity=".85"/></g></g>`; }
  return `<svg width="520" height="600" viewBox="0 0 520 600"><defs><clipPath id="dc${b.t | 0}"><path d="M260 20 C330 140 470 260 470 380 A210 210 0 0 1 50 380 C50 260 190 140 260 20Z"/></clipPath>
   <radialGradient id="dg${b.t | 0}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#cdeaff" stop-opacity=".15"/><stop offset="1" stop-color="#2a5d8a" stop-opacity=".45"/></radialGradient></defs>
   <g clip-path="url(#dc${b.t | 0})"><image class="di" href="${H.img(b.img)}" x="-60" y="-40" width="640" height="820" preserveAspectRatio="xMidYMid slice"/>${mic}
   <rect width="520" height="600" fill="url(#dg${b.t | 0})"/></g>
   <path d="M260 20 C330 140 470 260 470 380 A210 210 0 0 1 50 380 C50 260 190 140 260 20Z" fill="none" stroke="#fff" stroke-width="8" opacity=".9"/>
   <ellipse cx="180" cy="300" rx="40" ry="70" fill="#fff" opacity=".55" transform="rotate(25 180 300)"/></svg>`;
}
function boxSVG(b) {
  return `<svg width="620" height="700" viewBox="0 0 620 700">
   <g class="bx"><rect x="40" y="170" width="300" height="470" rx="16" fill="#fff" stroke="#262A5C" stroke-width="8"/><rect x="40" y="170" width="300" height="90" fill="#262A5C"/>
   <text x="190" y="230" text-anchor="middle" font-family="Cairo" font-weight="900" font-size="46" fill="#fff">قطرة</text>
   <path d="M120 330 q70 -60 140 0 q-70 60 -140 0z" fill="none" stroke="#DD352A" stroke-width="10"/><circle cx="190" cy="330" r="22" fill="#262A5C"/>
   <rect x="70" y="520" width="240" height="80" rx="10" fill="#f3f1ec"/><text x="190" y="575" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="40" fill="#262A5C">${b.exp}</text></g>
   <g class="bt"><rect x="400" y="300" width="160" height="340" rx="40" fill="#e8f3fb" stroke="#262A5C" stroke-width="8"/><rect x="400" y="420" width="160" height="120" fill="#fff" stroke="#262A5C" stroke-width="6"/>
   <path d="M450 300 L460 230 L500 230 L510 300Z" fill="#fff" stroke="#262A5C" stroke-width="7"/></g>
   <g class="cap"><rect x="440" y="150" width="80" height="90" rx="16" fill="#DD352A" stroke="#262A5C" stroke-width="7"/><path d="M450 175 h60 M450 200 h60 M450 225 h60" stroke="#fff" stroke-width="5"/></g>
   <g class="lk" opacity="0"><rect x="125" y="400" width="130" height="100" rx="18" fill="#262A5C"/><path d="M150 400 v-34 a40 40 0 0 1 80 0 v34" fill="none" stroke="#262A5C" stroke-width="16"/><circle cx="190" cy="448" r="14" fill="#ffd23f"/></g>
  </svg>`;
}
function build(H, spec) {
  S = spec;
  H.el('wall');
  ph = H.el('ph', '<img>'); phImg = ph.firstChild;
  mir = H.el('mir'); mir.style.opacity = 0;
  for (const c of H.beats('cal')) {
    const d = H.el('cal', `<div class="bd"></div><div class="hd"><div class="mo">${c.month || ''}</div></div>${[100, 220, 340, 460].map(x => `<div class="rg" style="left:${x - 13}px"></div>`).join('')}<div class="pg a"><div class="n"></div><div class="s"></div></div><div class="pg b"><div class="n"></div><div class="s"></div></div>`, `left:${c.x}px;top:${c.y}px`);
    cals.push([c, d]);
  }
  for (const b of H.beats('drop')) { const d = H.el('drop', dropSVG(b, H), `left:${b.x}px;top:${b.y}px`); drops.push([b, d]); }
  for (const b of H.beats('box')) { const d = H.el('box', boxSVG(b), `left:${b.x}px;top:${b.y}px`); boxes.push([b, d]); }
  const gb = H.one('grid');
  grid = H.el('grid', `<div class="gh tx">${gb.head}</div><div class="gg">${Array.from({ length: 28 }, (_, i) => `<div class="d">${i + 1}</div>`).join('')}</div>`, `top:${gb.y}px`); H.fit(grid.querySelector('.gh'), 820, 56, 34);
  for (const b of H.beats('stamp')) { const d = H.el('stp tx', b.text, `left:${b.x}px;top:${b.y}px;font-size:${b.fs || 70}px`); stamps.push([b, d]); }
  for (const b of H.beats('pol')) { const d = H.el('pol', `<img src="${H.img(b.img)}" style="width:${b.w}px;height:${b.h}px">`, `left:${b.x}px;top:${b.y}px`); pols.push([b, d]); }
  for (const b of H.beats('note')) { const d = H.el('note tx ' + (b.cls || ''), b.text, `left:${b.x}px;top:${b.y}px;font-size:${b.fs || 56}px`); if (b.maxw) H.fit(d, b.maxw, b.fs || 56, 30); notes.push([b, d]); }
  sn = H.el('sn', '<div class="snin"></div>'); snin = sn.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  lgn = H.el('lgn', `<img class="a" src="${S.logo}" style="filter:grayscale(1) contrast(4) brightness(1.15);mix-blend-mode:multiply"><img class="b" src="${S.logo}">`); lgA = lgn.querySelector('.a'); lgB = lgn.querySelector('.b');
  const e = H.one('end');
  endt1 = H.el('endt tx', e.title, 'top:1080px;font-size:70px'); endt2 = H.el('endt tx', e.share, 'top:1210px;font-size:46px;color:#DD352A');
  H.fit(endt1, 960, 70, 36); H.fit(endt2, 960, 46, 28);
}
const kf = (list, t) => { if (!list || !list.length) return 0; if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const q = E.inout((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return lerp(list[i - 1][1], list[i][1], q); } return list[list.length - 1][1]; };
function render(t, H) {
  // photo with rack-focus blur keyframes
  const pb = H.cur('photo', t); const pon = pb && (!pb.t1 || t < pb.t1);
  ph.style.opacity = pon ? cl((t - pb.t) / 0.5) * (pb.t1 ? 1 - prog(t, pb.t1 - 0.4, 0.4) : 1) : 0;
  if (pon) { const src = H.img(pb.img); if (phImg._s !== src) { phImg.src = src; phImg._s = src; }
    phImg.style.filter = `blur(${kf(pb.blur, t)}px) saturate(.9)`; phImg.style.transform = `scale(${lerp(pb.zoom[0], pb.zoom[1], prog(t, pb.t, (pb.t1 || S.dur) - pb.t))})`; }
  const mb = H.one('mirror'); mir.style.opacity = t >= mb.t && t < mb.t1 ? cl((t - mb.t) / 0.5) : 0; mir.style.transform = `scale(${1.06 - 0.06 * E.out(prog(t, mb.t, 0.8))})`;
  // calendars: tear-off pages
  cals.forEach(([c, d]) => {
    const on = t >= c.t && t < c.t1; d.style.opacity = on ? cl((t - c.t) / 0.3) * (1 - prog(t, c.t1 - 0.3, 0.3)) : 0; if (!on) return;
    let i = 0; c.pages.forEach((p, k) => { if (t >= p[0]) i = k; });
    const A = d.querySelector('.pg.a'), B = d.querySelector('.pg.b');
    B.querySelector('.n').textContent = c.pages[i][1]; B.querySelector('.s').textContent = c.pages[i][2] || '';
    const q = i > 0 ? prog(t, c.pages[i][0], c.rip || 0.32) : 1;
    if (q < 1) { A.style.display = 'flex'; A.querySelector('.n').textContent = c.pages[i - 1][1]; A.querySelector('.s').textContent = c.pages[i - 1][2] || '';
      A.style.transform = `translate(${-E.in(q) * 200}px,${E.in(q) * 900}px) rotate(${-E.in(q) * 50}deg) rotateX(${q * 40}deg)`; A.style.zIndex = 3; A.style.opacity = 1 - q * 0.3; }
    else A.style.display = 'none';
    const bl = kf(c.blur, t); d.style.filter = bl > 0.2 ? `blur(${bl}px)` : 'none'; d.dataset.nochk = bl > 2 ? '1' : '';
    const sc = kf(c.scale, t) || 1; d.style.transform = `scale(${sc}) rotate(${c.rot || 0}deg)`;
    B.querySelector('.n').style.color = c.pages[i][3] || '#262A5C';
  });
  drops.forEach(([b, d]) => { const on = t >= b.t && t < b.t1; d.style.opacity = on ? cl((t - b.t) / 0.35) * (1 - prog(t, b.t1 - 0.35, 0.35)) : 0; if (!on) return;
    const q = prog(t, b.t, 0.7); const wob = Math.sin((t - b.t) * 5) * 0.015;
    d.style.transform = `scale(${(0.3 + 0.7 * E.back(q)) * (b.s || 1)}) scaleX(${1 + wob}) scaleY(${1 - wob})`;
    let n = 0; for (const [tt, k] of b.mic) if (t >= tt) n = k;
    d.querySelectorAll('.mc').forEach((m, i) => { const born = (b.mic.find(z => z[1] > i) || b.mic[0])[0]; const qq = prog(t, born, 0.5);
      m.style.opacity = i < n ? 1 : 0; m.style.transform = `scale(${i < n ? E.back(qq) : 0})`; m.style.transformBox = 'fill-box'; m.style.transformOrigin = 'center'; });
    d.querySelector('.di').setAttribute('transform', `translate(${-20 * prog(t, b.t, b.t1 - b.t)} 0)`); d.style.filter = `blur(${kf(b.blur, t)}px)`; });
  boxes.forEach(([b, d]) => { const on = t >= b.t && t < b.t1; d.style.opacity = on ? cl((t - b.t) / 0.35) * (1 - prog(t, b.t1 - 0.3, 0.3)) : 0; if (!on) return;
    d.style.transform = `translateY(${(1 - E.out(prog(t, b.t, 0.6))) * 120}px) scale(${b.s || 1})`; d.style.transformOrigin = '50% 0';
    const lk = d.querySelector('.lk'); lk.setAttribute('opacity', t >= b.lock_t && t < b.open_t ? 1 : 0); lk.setAttribute('transform', `translate(0 ${(1 - E.back(prog(t, b.lock_t, 0.4))) * -60})`);
    const qo = E.out(prog(t, b.open_t, 0.5)); d.querySelector('.cap').setAttribute('transform', `translate(${qo * 90} ${-qo * 140}) rotate(${qo * 35} 480 195)`); });
  const gb = H.one('grid'); grid.style.opacity = t >= gb.t && t < gb.t1 ? cl((t - gb.t) / 0.4) * (1 - prog(t, gb.t1 - 0.3, 0.3)) : 0;
  grid.style.transform = `translateY(${(1 - E.out(prog(t, gb.t, 0.6))) * 80}px)`;
  grid.querySelectorAll('.d').forEach((d, i) => { const ti = gb.f0 + (gb.f1 - gb.f0) * i / 27; d.className = 'd' + (t >= ti ? (i === 27 ? ' last' : ' on') : '');
    if (i === 27) { if (t >= gb.circle && !d.querySelector('svg')) d.insertAdjacentHTML('beforeend', '<svg width="140" height="108"><ellipse class="ce" cx="70" cy="54" rx="64" ry="48" fill="none" stroke="#DD352A" stroke-width="8"/></svg>');
      const ce = d.querySelector('.ce'); if (ce) { const L = 360; ce.style.strokeDasharray = L; ce.style.strokeDashoffset = L * (1 - E.out(prog(t, gb.circle, 0.6))); } } });
  stamps.forEach(([b, d]) => { const on = t >= b.t && t < b.t1; d.style.opacity = on ? 1 - prog(t, b.t1 - 0.3, 0.3) : 0; if (!on) return; const q = prog(t, b.t, 0.22);
    d.style.transform = `rotate(${b.rot || -8}deg) scale(${q < 1 ? 1.9 - 0.9 * E.in(q) : 1})`; d.dataset.nochk = q < 1 ? '1' : ''; });
  const stick = (b, d) => { const on = t >= b.t && t < b.t1; d.style.opacity = on ? cl((t - b.t) / 0.15) * (1 - prog(t, b.t1 - 0.3, 0.3)) : 0; if (!on) return; const q = prog(t, b.t, 0.45);
    d.style.transform = `rotate(${(b.rot || 0) + (1 - E.out(q)) * 10}deg) scale(${1 + 0.18 * (1 - E.back(q))})`; d.style.boxShadow = `0 ${18 + 30 * (1 - q)}px ${30 + 20 * (1 - q)}px rgba(0,0,0,${0.18 + 0.1 * (1 - q)})`; d.dataset.nochk = q < 0.7 ? '1' : ''; };
  pols.forEach(([b, d]) => stick(b, d)); notes.forEach(([b, d]) => stick(b, d));
  // caption sticky note, written word by word
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) {
    if (sn._id !== c.id) { sn._id = c.id; snin.innerHTML = c.c.w.map(w => `<span class="tx">${w[0]}<i></i></span>`).join(''); H.fit(snin, 940, 62, 38); snin.style.background = ['#fff27a', '#ffd9a8', '#fff27a', '#d9f2ff'][c.id % 4]; }
    snin.querySelectorAll('span').forEach((s, i) => { const q = i < c.i ? 1 : i === c.i ? c.q : 0; s.style.clipPath = `inset(-20px 0 -20px ${100 - 100 * (i < c.i ? 1 : i === c.i ? cl(c.q * 1.6) : 0)}%)`;
      s.firstElementChild.style.transform = `scaleX(${i === c.i ? E.out(cl((c.q - 0.4) * 2)) : 0})`; });
    const qi = c.qc; sn.style.opacity = qi * (1 - c.qo); sn.style.transform = `rotate(${c.id % 2 ? 1.6 : -1.4}deg) scale(${1 + 0.12 * (1 - E.out(qi))})`;
  } else sn.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .3) * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = 'translateX(-50%)'; });
  // ending: a sticky note with the hand-drawn logo, which becomes the real logo
  const e = H.one('end'); const qn = prog(t, e.t, 0.5);
  lgn.style.opacity = t >= e.t ? cl(qn * 4) : 0; lgn.style.transform = `rotate(${-3 + (1 - E.out(qn)) * 14}deg) scale(${1 + 0.2 * (1 - E.back(qn))})`;
  const qd = prog(t, e.t + 0.4, 1.2); lgA.style.clipPath = `circle(${E.inout(qd) * 75}% at 50% 50%)`; lgA.style.opacity = 1 - prog(t, e.real, 0.6); lgB.style.opacity = prog(t, e.real, 0.6);
  const q1 = prog(t, e.title_t, .5), q2 = prog(t, e.share_t, .5);
  endt1.style.opacity = t >= e.title_t ? cl(q1 * 3) : 0; endt1.style.clipPath = `inset(-30px 0 -30px ${100 - 100 * E.out(cl(q1 * 1.4))}%)`;
  endt2.style.opacity = t >= e.share_t ? cl(q2 * 3) : 0; endt2.style.transform = `translateY(${(1 - E.out(q2)) * 30}px)`;
}
return { css, build, render };
})();
