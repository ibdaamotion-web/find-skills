// V20 — investigation case file: a corkboard of evidence; flash polaroids get pinned with a thump, red string is pulled
// taut between clues, a case folder opens on an esophagus sketch with the battery stuck and the burn spreading; rubber
// stamps slam. Captions are typed on a paper tape, key words get a red stamp; ending: the folder shuts, logo stamp.
const THEME = (() => {
const css = `
#stage{background:#5a3a22;font-family:Cairo,sans-serif}
.cork{left:0;top:0;width:1080px;height:1920px;background:#8b5d39;
 background-image:radial-gradient(rgba(60,34,16,.35) 2px,transparent 3px),radial-gradient(rgba(190,140,90,.35) 2px,transparent 3px),radial-gradient(rgba(70,40,20,.25) 4px,transparent 6px);
 background-size:23px 19px,31px 29px,57px 61px;background-position:0 0,11px 7px,23px 31px}
.cork:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 26px #3d2614,inset 0 0 0 32px #2a190c,inset 0 0 220px rgba(0,0,0,.55)}
.brd{left:0;top:0;width:1080px;height:1920px;transform-origin:540px 800px}
.strs{left:0;top:0;z-index:30;pointer-events:none}
.pol{background:#f7f5ef;padding:20px 20px 30px;box-shadow:0 22px 40px rgba(0,0,0,.45);z-index:10}
.pol .im{position:relative;overflow:hidden}
.pol img{display:block;width:100%;height:100%;object-fit:cover}
.pol .fx{position:absolute;inset:0;background:#fff;opacity:0}
.pin{position:absolute;left:50%;top:-14px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a80,#DD352A 45%,#7a120c);box-shadow:0 8px 10px rgba(0,0,0,.45);z-index:3}
.card{background:#fbfaf6;padding:16px 30px 20px;box-shadow:0 16px 30px rgba(0,0,0,.4);z-index:20;white-space:nowrap;font-weight:800;color:#262A5C;line-height:1.4;
 background-image:linear-gradient(transparent 0 calc(100% - 4px),rgba(38,42,92,.0) 0),repeating-linear-gradient(180deg,transparent 0 44px,rgba(80,120,200,.18) 44px 46px);}
.card:before{content:'';position:absolute;top:0;bottom:0;right:18px;width:3px;background:rgba(221,53,42,.45)}
.card.red{background:#DD352A;color:#fff;background-image:none}.card.red:before{display:none}
.card.nv{background:#262A5C;color:#fff;background-image:none}.card.nv:before{display:none}
.stp{z-index:40;font-family:Jomhuria,Cairo;color:#DD352A;border:12px double #DD352A;border-radius:16px;padding:0 34px;white-space:nowrap;line-height:1.05;background:rgba(255,255,255,.08);text-shadow:0 0 1px #DD352A}
.stp.nv{color:#262A5C;border-color:#262A5C;background:rgba(255,255,255,.55)}
.mks{left:0;top:0;z-index:45;pointer-events:none}
.fold{z-index:25}
.fold .bk{position:absolute;inset:0;background:#e3c58f;border-radius:10px 26px 14px 14px;box-shadow:0 30px 60px rgba(0,0,0,.5)}
.fold .tab{position:absolute;left:40px;top:-60px;width:300px;height:80px;background:#e3c58f;border-radius:20px 20px 0 0;font-weight:900;font-size:40px;color:#7a5520;text-align:center;line-height:70px;white-space:nowrap}
.fold .pg{position:absolute;left:30px;top:30px;right:30px;bottom:30px;background:#fbfaf6;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.fold .cv{position:absolute;inset:0;background:#d9b67a;border-radius:10px 26px 14px 14px;transform-origin:50% 0;backface-visibility:hidden;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.fold .cv:after{content:'';position:absolute;left:60px;right:60px;top:70px;height:6px;background:rgba(122,85,32,.35);box-shadow:0 30px 0 rgba(122,85,32,.25),0 60px 0 rgba(122,85,32,.2)}
.fold .lb{position:absolute;white-space:nowrap;font-weight:800;color:#262A5C}
.blk{left:0;top:0;width:1080px;height:1920px;background:#fff;z-index:80;opacity:0;pointer-events:none}
.tape{left:40px;right:40px;top:1462px;z-index:60;display:flex;justify-content:center}
.tp{background:#f4efe3;padding:14px 40px 20px;box-shadow:0 14px 30px rgba(0,0,0,.45);white-space:nowrap;font-weight:700;font-size:62px;line-height:1.45;color:#1d2050;border-top:3px dashed rgba(38,42,92,.18);border-bottom:3px dashed rgba(38,42,92,.18)}
.tp span{display:inline-block;margin:0 7px;padding:0 6px;border-radius:8px;border:4px solid transparent;position:relative}
.tp span.kw{color:#DD352A;border-color:#DD352A}
.tp .cur{display:inline-block;width:5px;height:58px;background:#1d2050;vertical-align:middle;margin-right:4px}
.src{z-index:65;left:50%;top:1702px}
.srcin{font-weight:800;font-size:32px;color:#262A5C;background:#fbfaf6;padding:4px 24px 8px;white-space:nowrap;box-shadow:0 6px 14px rgba(0,0,0,.35);transform:rotate(-1deg)}
.srcin b{direction:ltr;unicode-bidi:embed}
.endf{left:120px;top:220px;width:840px;height:1140px;z-index:70}
.endf .bk{position:absolute;inset:0;background:#d9b67a;border-radius:10px 26px 14px 14px;box-shadow:0 30px 70px rgba(0,0,0,.55)}
.endf .tab{position:absolute;left:40px;top:-60px;width:300px;height:80px;background:#d9b67a;border-radius:20px 20px 0 0}
.lgs{left:270px;top:150px;width:520px;height:520px;z-index:72}
.lgs .ring{position:absolute;inset:0;border-radius:50%;border:18px double #DD352A}
.lgs img{position:absolute;left:70px;top:70px;width:380px;height:380px;border-radius:50%;object-fit:cover;mix-blend-mode:multiply}
.endt{left:150px;width:780px;z-index:73;text-align:center;white-space:nowrap;color:#262A5C;font-weight:900;line-height:1.3}
`;
const kf = (list, t) => { if (!list || !list.length) return 0; if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const q = E.inout((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return lerp(list[i - 1][1], list[i][1], q); } return list[list.length - 1][1]; };
const NS = 'http://www.w3.org/2000/svg';
let S, brd, strs, mks, blk, tape, tp, srcs = [], endf, lgs, endts = [];
const POL = [], CARD = [], STP = [], STR = [], MK = [], FOLD = [];
function foldHTML(b) {
  return `<div class="tab tx">${b.tab}</div><div class="bk"></div><div class="pg">
   <svg width="${b.w - 60}" height="${b.h - 60}" viewBox="0 0 740 980" style="position:absolute;left:0;top:0">
    <g fill="none" stroke="#262A5C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85">
     <path d="M300 90 C200 90 170 170 180 240 C150 270 150 300 180 310 C180 340 200 360 230 360 C240 400 260 420 300 430 L320 560"/>
     <path d="M420 120 C470 180 470 300 430 380 L430 560"/>
     <path d="M320 560 C300 640 280 760 360 820 C440 880 560 840 560 760 C560 680 480 650 430 640"/>
    </g>
    <path class="es" d="M352 300 C352 420 352 520 360 620" stroke="#c98b7a" stroke-width="40" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M352 300 C352 420 352 520 360 620" stroke="#262A5C" stroke-width="4" fill="none" stroke-dasharray="10 10" opacity=".6"/>
    <circle class="burn" cx="354" cy="430" r="0" fill="#DD352A" opacity=".45"/>
    <circle class="burn2" cx="354" cy="430" r="0" fill="none" stroke="#DD352A" stroke-width="6" stroke-dasharray="14 10"/>
    <g class="bat"><circle r="30" fill="#c9ced8" stroke="#4a4f66" stroke-width="5"/><circle r="20" fill="#e8ebf2"/><path d="M-9 0 H9 M0 -9 V9" stroke="#4a4f66" stroke-width="5"/></g>
    <g class="clk" transform="translate(600 150)"><circle r="80" fill="#fff" stroke="#262A5C" stroke-width="8"/><path class="wedge" d="" fill="#DD352A" opacity=".5"/><path d="M0 -62 V-50 M62 0 H50 M0 62 V50 M-62 0 H-50" stroke="#262A5C" stroke-width="6"/>
     <path class="hh" d="M0 0 V-40" stroke="#262A5C" stroke-width="8" stroke-linecap="round"/><path class="mh" d="M0 0 V-62" stroke="#DD352A" stroke-width="5" stroke-linecap="round"/><circle r="7" fill="#262A5C"/></g>
   </svg>${(b.labels || []).map(l => `<div class="lb tx" data-t="${l[0]}" style="left:${l[2]}px;top:${l[3]}px;font-size:${l[4] || 44}px;color:${l[5] || '#262A5C'}">${l[1]}</div>`).join('')}</div><div class="cv"></div>`;
}
function build(H, spec) {
  S = spec;
  H.el('cork');
  brd = H.el('brd');
  for (const b of H.beats('pol')) {
    const d = H.el('pol', `<div class="im" style="width:${b.w}px;height:${b.h}px"><img src="${H.img(b.img)}"><div class="fx"></div></div><div class="pin"></div>`, `left:${b.x}px;top:${b.y}px`, brd); POL.push([b, d]);
  }
  for (const b of H.beats('fold')) { const d = H.el('fold', foldHTML(b), `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`, brd); FOLD.push([b, d]); }
  for (const b of H.beats('card')) {
    const d = H.el('card tx ' + (b.cls || ''), b.text + '<div class="pin" style="top:-18px"></div>', `left:${b.x}px;top:${b.y}px;font-size:${b.fs || 56}px`, brd);
    H.fit(d, b.maxw || 900, b.fs || 56, 30); if (b.cx) d.style.left = (b.cx - d.offsetWidth / 2) + 'px'; CARD.push([b, d]);
  }
  strs = document.createElementNS(NS, 'svg'); strs.setAttribute('width', 1080); strs.setAttribute('height', 1920); strs.setAttribute('class', 'L strs'); brd.appendChild(strs);
  for (const b of H.beats('str')) { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#c8261c'); p.setAttribute('stroke-width', 6); p.setAttribute('stroke-linecap', 'round');
    p.style.filter = 'drop-shadow(0 6px 3px rgba(0,0,0,.4))'; strs.appendChild(p); const k1 = document.createElementNS(NS, 'circle'), k2 = document.createElementNS(NS, 'circle');
    for (const k of [k1, k2]) { k.setAttribute('r', 12); k.setAttribute('fill', '#DD352A'); k.setAttribute('stroke', '#7a120c'); k.setAttribute('stroke-width', 3); strs.appendChild(k); } STR.push([b, p, k1, k2]); }
  for (const b of H.beats('stamp')) { const d = H.el('stp tx ' + (b.cls || ''), b.text, `top:${b.y}px;font-size:${b.fs || 150}px`, brd); H.fit(d, b.maxw || 900, b.fs || 150, 60); d.style.left = ((b.cx || 540) - d.offsetWidth / 2) + 'px'; STP.push([b, d]); }
  mks = document.createElementNS(NS, 'svg'); mks.setAttribute('width', 1080); mks.setAttribute('height', 1920); mks.setAttribute('class', 'L mks'); brd.appendChild(mks);
  for (const b of H.beats('mk')) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', b.d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', b.c || '#DD352A'); p.setAttribute('stroke-width', b.sw || 12);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('pathLength', 1); p.setAttribute('opacity', 0.9); mks.appendChild(p); MK.push([b, p]); }
  blk = H.el('blk');
  tape = H.el('tape', '<div class="tp tx"></div>'); tp = tape.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  const e = H.one('end');
  endf = H.el('endf', '<div class="tab"></div><div class="bk"></div>');
  lgs = H.el('lgs', `<div class="ring"></div><img src="${S.logo}">`, '', endf);
  for (const [txt, y, fs, k, cls] of [[e.title, 660, 110, 'title_t', ''], [e.title2, 880, 62, 'title2_t', ''], [e.closed, 1000, 110, 'closed_t', 'stp']]) {
    const d = H.el((cls ? 'stp ' : 'endt ') + 'tx', txt, `top:${y}px;font-size:${fs}px`, endf);
    if (cls) { H.fit(d, 700, fs, 50); d.style.left = (420 - d.offsetWidth / 2) + 'px'; } else H.fit(d, 780, fs, 30); if (!cls) d.style.left = '30px';
    endts.push([d, e[k], cls]);
  }
}
const life = (b, t) => t >= b.t && t < b.t1 + 0.32;
const exitQ = (b, t) => prog(t, b.t1, 0.3);
function render(t, H) {
  const zb = H.cur('zoom', t); const z = zb ? lerp(zb.z0, zb.z1, E.inout(prog(t, zb.t, zb.d))) : 1;
  let sh = 0; for (const b of H.beats('thump')) { const q = prog(t, b.t, 0.22); if (q > 0 && q < 1) sh += (b.a || 8) * (1 - q) * Math.sin(q * 40); }
  brd.style.transform = `translateY(${sh}px) scale(${z})`;
  for (const [b, d] of POL) {
    if (!life(b, t)) { d.style.opacity = 0; continue; } const q = prog(t, b.t, 0.3), x = exitQ(b, t);
    d.style.opacity = 1 - x; d.style.transform = `translateY(${x * 300}px) rotate(${(b.rot || 0) + x * 20 + (1 - E.out(q)) * 8}deg) scale(${1 + 0.3 * (1 - E.out(q))})`;
    d.querySelector('.fx').style.opacity = 1 - prog(t, b.t, 0.35); d.querySelector('.pin').style.transform = `scale(${t >= b.t + 0.25 ? E.back(prog(t, b.t + 0.25, 0.2)) : 0})`;
    d.querySelector('img').style.transform = `scale(${lerp(1.0, 1.08, prog(t, b.t, b.t1 - b.t))})`; d.dataset.nochk = q < 1 || x > 0 ? '1' : '';
  }
  for (const [b, d] of CARD) {
    if (!life(b, t)) { d.style.opacity = 0; continue; } const q = prog(t, b.t, 0.35), x = exitQ(b, t);
    d.style.opacity = cl(q * 3) * (1 - x); d.style.transform = `translate(${(1 - E.out(q)) * (b.from || 160)}px,${x * 300}px) rotate(${(b.rot || 0) + x * -15}deg)`;
    d.querySelector('.pin').style.transform = `scale(${t >= b.t + 0.2 ? E.back(prog(t, b.t + 0.2, 0.2)) : 0})`; d.dataset.nochk = q < 1 || x > 0 ? '1' : '';
  }
  for (const [b, d] of STP) {
    if (!life(b, t)) { d.style.opacity = 0; continue; } const q = prog(t, b.t, 0.14), x = exitQ(b, t);
    d.style.opacity = (q > 0 ? 0.92 : 0) * (1 - x); d.style.transform = `translateY(${x * 300}px) rotate(${b.rot || -6}deg) scale(${q < 1 ? 1.9 - 0.9 * E.in(q) : 1})`; d.dataset.nochk = q < 1 || x > 0 ? '1' : '';
  }
  for (const [b, p, k1, k2] of STR) {
    if (!life(b, t)) { p.setAttribute('opacity', 0); k1.setAttribute('opacity', 0); k2.setAttribute('opacity', 0); continue; }
    const q = E.out(prog(t, b.t, 0.4)), x = exitQ(b, t); const [a, c] = b.pts; const ex = lerp(a[0], c[0], q), ey = lerp(a[1], c[1], q);
    const vib = t > b.t + 0.4 ? Math.sin((t - b.t - 0.4) * 50) * 22 * Math.exp(-(t - b.t - 0.4) * 6) : 0; const sag = (b.sag ?? 40) * (q < 1 ? 1.6 : 1) + vib;
    const mx = (a[0] + ex) / 2, my = (a[1] + ey) / 2 + sag;
    p.setAttribute('d', `M${a[0]} ${a[1]} Q${mx} ${my} ${ex} ${ey}`); p.setAttribute('opacity', 1 - x);
    k1.setAttribute('cx', a[0]); k1.setAttribute('cy', a[1]); k1.setAttribute('opacity', 1 - x); k2.setAttribute('cx', ex); k2.setAttribute('cy', ey); k2.setAttribute('opacity', q >= 1 ? 1 - x : 0);
  }
  for (const [b, p] of MK) { if (!life(b, t)) { p.setAttribute('opacity', 0); continue; } p.setAttribute('opacity', 0.9 * (1 - exitQ(b, t))); p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1 - E.inout(prog(t, b.t, b.dd || 0.45)); }
  for (const [b, d] of FOLD) {
    if (!life(b, t)) { d.style.opacity = 0; continue; } const q = prog(t, b.t, 0.4), x = exitQ(b, t);
    d.style.opacity = 1 - x; d.style.transform = `translate(${(1 - E.out(q)) * -900}px,${x * 400}px) rotate(${(1 - E.out(q)) * -12 + (b.rot || 0)}deg)`;
    const qo = E.inout(prog(t, b.open, 0.55)); const cv = d.querySelector('.cv'); cv.style.transform = `perspective(1800px) rotateX(${-qo * 178}deg)`; cv.style.opacity = qo > 0.55 ? 0 : 1;
    const sv = d.querySelector('svg'); const bq = E.out(prog(t, b.stuck - 0.9, 0.9)); const bat = sv.querySelector('.bat');
    bat.setAttribute('transform', `translate(${lerp(330, 354, bq)} ${lerp(130, 430, bq)}) rotate(${bq * 200})`); bat.setAttribute('opacity', t >= b.stuck - 0.9 ? 1 : 0);
    const r = kf(b.burn, t); sv.querySelector('.burn').setAttribute('r', r); sv.querySelector('.burn2').setAttribute('r', r > 1 ? r + 18 + Math.sin(t * 8) * 4 : 0);
    const ck = sv.querySelector('.clk'); const cq = prog(t, b.clock, 1.4); ck.setAttribute('opacity', t >= b.clock ? 1 : 0);
    ck.setAttribute('transform', `translate(600 150) scale(${t >= b.clock ? E.back(prog(t, b.clock, 0.3)) : 0})`);
    const ang = cq * 720; sv.querySelector('.mh').setAttribute('transform', `rotate(${ang})`); sv.querySelector('.hh').setAttribute('transform', `rotate(${ang / 12})`);
    const A = Math.min(ang, 719.9) % 360, big = ang >= 360; const ex = Math.sin(A * Math.PI / 180) * 60, ey = -Math.cos(A * Math.PI / 180) * 60;
    sv.querySelector('.wedge').setAttribute('d', big ? 'M0 0 m-60 0 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0' : (ang > 0 ? `M0 0 V-60 A60 60 0 ${A > 180 ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}Z` : ''));
    d.querySelectorAll('.lb').forEach(l => { const t0 = +l.dataset.t; const lq = prog(t, t0, 0.3); l.style.opacity = t >= t0 ? cl(lq * 3) : 0; l.style.transform = `translateY(${(1 - E.out(lq)) * 20}px)`; });
    d.dataset.nochk = q < 1 || x > 0 || (qo > 0 && qo < 1) ? '1' : '';
  }
  let fo = 0; for (const b of H.beats('flash')) fo = Math.max(fo, t >= b.t ? (1 - prog(t, b.t, b.d || 0.25)) * (b.a || 0.85) : 0); blk.style.opacity = fo;
  // typewriter tape
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (c && !nocap) {
    if (tape._id !== c.id) { tape._id = c.id; tp.innerHTML = c.c.w.map(w => `<span data-w="${w[0]}">${w[0]}</span>`).join(''); H.fit(tp, 1000, 62, 36);
      tp.style.minWidth = tp.offsetWidth + 'px'; tp.style.transform = `rotate(${c.id % 2 ? 0.8 : -0.8}deg)`; }
    tp.querySelectorAll('span').forEach((s, i) => { const w = s.dataset.w; const kw = (S.kw || []).includes(w);
      let n = 0; if (i < c.i) n = w.length; else if (i === c.i) n = Math.ceil(w.length * cl(c.q * 2.2));
      const txt = w.slice(0, n); if (s._n !== n) { s._n = n; s.textContent = txt || '​'; }
      s.style.visibility = n ? 'visible' : 'hidden'; s.className = kw && n === w.length ? 'kw' : ''; });
    tape.style.opacity = cl(c.qc * 4) * (1 - c.qo);
  } else tape.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .3) * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = 'translateX(-50%)'; });
  // ending: the case folder slides in shut, the logo stamp slams, «القضية اتقفلت»
  const e = H.one('end'); const qf = prog(t, e.t, 0.4);
  endf.style.opacity = t >= e.t ? 1 : 0; endf.style.transform = `translateX(${(1 - E.out(qf)) * 1100}px) rotate(${(1 - E.out(qf)) * 10 - 1.5}deg)`; endf.dataset.nochk = qf < 1 ? '1' : '';
  const ql = prog(t, e.logo, 0.14); lgs.style.opacity = t >= e.logo ? 0.95 : 0; lgs.style.transform = `rotate(-8deg) scale(${ql < 1 ? 1.9 - 0.9 * E.in(ql) : 1})`;
  endts.forEach(([d, t0, cls]) => { if (cls) { const q = prog(t, t0, 0.14); d.style.opacity = t >= t0 ? 0.92 : 0; d.style.transform = `rotate(-5deg) scale(${q < 1 ? 1.9 - 0.9 * E.in(q) : 1})`; d.dataset.nochk = q < 1 ? '1' : ''; }
    else { const q = prog(t, t0, 0.6); d.style.opacity = t >= t0 ? 1 : 0; d.style.clipPath = `inset(-30px 0 -30px ${100 - 100 * q}%)`; } });
}
return { css, build, render };
})();
