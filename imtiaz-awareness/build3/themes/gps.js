// V13 — GPS navigation world: the body is a night map, the venom is a red car on the vessel-road,
// wrong methods are "road closed" barriers, the right way is a re-routed blue line to the hospital.
const THEME = (() => {
const css = `
#stage{background:#0c1029}
.ph{left:0;top:0;width:1080px;height:1920px;overflow:hidden;transform-origin:50% 100%}
.ph img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.ph:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,30,.55),rgba(8,10,30,.05) 40%,rgba(8,10,30,.7))}
.map{left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.map svg{position:absolute;left:0;top:0}
.srch{left:70px;right:70px;top:250px;z-index:40;background:#fff;border-radius:44px;box-shadow:0 18px 50px rgba(0,0,0,.45);padding:26px 40px 26px 110px;font-weight:800;font-size:58px;line-height:1.45;color:#1b2140;min-height:90px}
.srch .ic{position:absolute;left:34px;top:34px;width:56px;height:56px}
.srch .cur{display:inline-block;width:5px;height:58px;background:#2a7fff;vertical-align:middle;margin-right:6px}
.res{left:70px;right:70px;top:620px;z-index:39;background:#fff;border-radius:30px;padding:26px 36px;display:flex;align-items:center;gap:26px;box-shadow:0 14px 40px rgba(0,0,0,.4)}
.res i{font-style:normal;flex:0 0 90px;height:90px;border-radius:50%;background:#DD352A;color:#fff;font-size:60px;font-weight:900;display:flex;align-items:center;justify-content:center}
.res b{font-size:54px;font-weight:900;color:#1b2140;white-space:nowrap}
.nav{left:40px;right:40px;top:60px;z-index:50;height:150px;background:#1d6b4f;border-radius:30px;display:flex;align-items:center;gap:26px;padding:0 30px;box-shadow:0 12px 30px rgba(0,0,0,.45)}
.nav.red{background:#b3261e}.nav.navy{background:#262A5C}
.nav .ar{flex:0 0 100px;height:100px}
.nav b{font-size:58px;font-weight:900;color:#fff;white-space:nowrap}
.closed{left:40px;top:240px;z-index:45;display:flex;flex-direction:column;gap:18px;align-items:flex-start}
.closed .c{display:flex;align-items:center;gap:18px;background:rgba(255,255,255,.96);border-radius:22px;padding:12px 26px 12px 18px;box-shadow:0 10px 26px rgba(0,0,0,.4)}
.closed .c i{font-style:normal;width:64px;height:64px;border-radius:12px;background:repeating-linear-gradient(45deg,#DD352A 0 14px,#fff 14px 28px);border:4px solid #DD352A}
.closed .c b{font-size:50px;font-weight:900;color:#1b2140;white-space:nowrap}
.who{left:90px;right:90px;top:640px;z-index:46;background:#fff;border-radius:30px;padding:26px 30px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.45)}
.who .h{font-size:44px;font-weight:800;color:#2a7fff}
.who .r{display:flex;justify-content:center;gap:24px;margin-top:30px}
.who .r b{font-size:58px;font-weight:900;color:#fff;background:#DD352A;border-radius:16px;padding:4px 26px;white-space:nowrap}
.card{left:50px;right:50px;top:860px;height:470px;z-index:44;background:#fff;border-radius:36px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.card img{position:absolute;right:0;top:0;width:430px;height:470px;object-fit:cover}
.card .tt{position:absolute;left:36px;width:470px;top:50%;transform:translateY(-50%);font-size:58px;font-weight:900;color:#1b2140;line-height:1.35}
.card .tag{display:inline-block;margin-top:16px;font-size:40px;font-weight:800;color:#fff;background:#2a7fff;border-radius:14px;padding:2px 20px}
.stat{left:60px;right:60px;top:430px;z-index:46;text-align:center}
.stat .n{direction:ltr;white-space:nowrap;font-size:150px;font-weight:900;color:#fff;line-height:1.15;text-shadow:0 0 40px rgba(221,53,42,.8)}
.stat .l{font-size:58px;font-weight:800;color:#ffd2cf;white-space:nowrap}
.sign{left:40px;right:40px;top:1400px;z-index:55;display:flex;justify-content:center}
.signin{background:#1d6b4f;border:7px solid #fff;outline:6px solid #1d6b4f;border-radius:22px;padding:10px 34px 16px;font-weight:900;font-size:62px;line-height:1.35;color:#e8fff3;white-space:nowrap}
.signin span{display:inline-block;margin:0 7px;opacity:.6}
.signin span.on{opacity:1;color:#ffe14d;text-shadow:0 0 18px rgba(255,225,77,.7)}
.signin span.done{opacity:1}
.src{z-index:60;left:40px;top:1760px}
.srcin{background:rgba(255,255,255,.88);color:#1b2140;font-weight:800;font-size:32px;padding:6px 18px;border-radius:10px;white-space:nowrap}
.srcin b{font-weight:900;direction:ltr;unicode-bidi:embed}
.lg{left:290px;top:610px;width:500px;height:500px;z-index:48}
.endt{left:60px;right:60px;z-index:49;text-align:center;font-weight:900;color:#fff;white-space:nowrap}
`;
let S, map, world, svg, route, rL, reroute, rrL, car, trail, pins = [], ph, srch, srchT, res, navs = [], closed, who, cards = [], stat, sign, signin, srcs = [], lg, endt1, endt2, blood, band, splint, hosp, bite, rerouteLine, spots;
const ROUTE = 'M1420 3480 C1430 3300 1400 3100 1380 2900 C1360 2700 1350 2500 1330 2300 C1310 2150 1260 2050 1230 1950 C1200 1700 1180 1450 1160 1180';
const REROUTE = 'M1420 3480 L1700 3480 L1700 3050 L2050 3050 L2050 2620 L2350 2620 L2350 2400';
function worldSVG() {
  const r = rng(77); let roads = '';
  for (let i = 0; i < 46; i++) { const x = -3000 + i * 190 + r() * 60; roads += `<path d="M${x} -6000 L${x + r() * 300 - 150} 10000" />`; }
  for (let i = 0; i < 80; i++) { const y = -6000 + i * 200 + r() * 60; roads += `<path d="M-4000 ${y} L7000 ${y + r() * 300 - 150}" />`; }
  let blocks = ''; for (let i = 0; i < 260; i++) { const x = -3000 + r() * 8400, y = -5000 + r() * 14000; blocks += `<rect x="${x}" y="${y}" width="${60 + r() * 120}" height="${50 + r() * 110}" rx="10"/>`; }
  let spotsS = ''; const r2 = rng(5); for (let i = 0; i < 150; i++) { const x = 1200 + (r2() - 0.5) * 9500, y = 2000 + (r2() - 0.5) * 16000; spotsS += `<g class="sp" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M0 0 C-60 -70 -80 -110 -80 -150 A80 80 0 1 1 80 -150 C80 -110 60 -70 0 0Z" fill="#DD352A" stroke="#fff" stroke-width="14"/></g>`; }
  return `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><g class="world">
   <rect x="-6000" y="-8000" width="16000" height="22000" fill="#0c1029"/>
   <g fill="#121842">${blocks}</g>
   <path d="M-4000 600 C0 900 2500 300 7000 800" stroke="#16306b" stroke-width="160" fill="none"/>
   <g stroke="#1a2152" stroke-width="18" fill="none">${roads}</g>
   <g class="body" fill="rgba(60,90,200,.08)" stroke="#5e7bff" stroke-width="12" stroke-dasharray="4 26" stroke-linecap="round">
    <circle cx="1200" cy="420" r="230"/>
    <path d="M1060 640 L1340 640 Q1660 700 1700 900 L1900 1900 Q1920 1980 1850 1990 L1780 1990 L1600 1150 L1560 1900 L1520 3550 Q1520 3650 1420 3650 L1300 3650 L1230 2100 L1170 2100 L1100 3650 L980 3650 Q880 3650 880 3550 L840 1900 L800 1150 L620 1990 L550 1990 Q480 1980 500 1900 L700 900 Q740 700 1060 640Z"/>
   </g>
   <g stroke="#3d4f9e" stroke-width="26" fill="none" stroke-linecap="round">
    <path d="${ROUTE}"/><path d="M1000 3480 C990 3000 1020 2500 1080 2300 C1120 2150 1150 2050 1170 1950"/>
    <path d="M1160 1180 C1300 1000 1500 950 1700 1700"/><path d="M1160 1180 C1000 1000 800 1000 650 1700"/><path d="M1160 1180 L1200 640"/>
   </g>
   <path class="reroad" d="${REROUTE}" stroke="#3d4f9e" stroke-width="26" fill="none" stroke-linejoin="round"/>
   <g class="heart" transform="translate(1160 1180)"><circle r="70" fill="#DD352A" opacity=".25"/><path d="M0 34 C-60 -10 -46 -56 -16 -50 C-6 -48 0 -40 0 -34 C0 -40 6 -48 16 -50 C46 -56 60 -10 0 34Z" fill="#ff5a4e"/></g>
   <path class="venom" d="${ROUTE}" stroke="#ff3b30" stroke-width="34" fill="none" stroke-linecap="round" opacity=".9"/>
   <circle class="blood" cx="1420" cy="3480" r="0" fill="#a3121a" opacity=".55"/>
   <g class="band" opacity="0"><rect x="1300" y="2955" width="200" height="44" rx="12" fill="#f2b84b" stroke="#111" stroke-width="6" transform="rotate(-4 1400 2977)"/></g>
   <g class="splint" opacity="0" stroke="#7fd4ff" stroke-width="18" stroke-linecap="round"><path d="M1360 3500 L1330 3120"/><path d="M1490 3500 L1460 3120"/><path d="M1340 3300 L1480 3300" stroke-width="10"/><path d="M1350 3420 L1490 3420" stroke-width="10"/></g>
   <path class="rr" d="${REROUTE}" stroke="#4fb3ff" stroke-width="30" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
   <g class="hosp" transform="translate(2350 2400)"><g class="hp"><path d="M0 0 C-70 -80 -95 -130 -95 -175 A95 95 0 1 1 95 -175 C95 -130 70 -80 0 0Z" fill="#fff" stroke="#2a7fff" stroke-width="12"/><path d="M-22 -215 h44 v40 h40 v44 h-40 v40 h-44 v-40 h-40 v-44 h40z" fill="#2a7fff"/></g></g>
   <g class="bite" transform="translate(1420 3480)"><g class="bp"><circle r="60" fill="none" stroke="#ff3b30" stroke-width="8" class="ring"/><path d="M0 0 C-60 -70 -80 -110 -80 -150 A80 80 0 1 1 80 -150 C80 -110 60 -70 0 0Z" fill="#DD352A" stroke="#fff" stroke-width="10"/><circle cy="-150" r="28" fill="#fff"/></g></g>
   <g class="car"><circle r="70" fill="#ff3b30" opacity=".25" class="glow"/><g transform="rotate(90)"><rect x="-34" y="-58" width="68" height="116" rx="22" fill="#ff3b30" stroke="#fff" stroke-width="8"/><rect x="-24" y="-30" width="48" height="30" rx="6" fill="#2b0b0b"/></g></g>
   <g class="spots">${spotsS}</g>
  </g></svg>`;
}
function build(H, spec) {
  S = spec;
  map = H.el('map', worldSVG()); svg = map.firstChild; world = svg.querySelector('.world');
  route = svg.querySelector('.venom'); rL = route.getTotalLength(); route.style.strokeDasharray = rL; route.style.strokeDashoffset = rL;
  reroute = svg.querySelector('.rr'); rrL = reroute.getTotalLength(); reroute.style.strokeDasharray = rrL; reroute.style.strokeDashoffset = rrL;
  car = svg.querySelector('.car'); blood = svg.querySelector('.blood'); band = svg.querySelector('.band'); splint = svg.querySelector('.splint');
  hosp = svg.querySelector('.hosp'); bite = svg.querySelector('.bite'); spots = [...svg.querySelectorAll('.sp')];
  const ho = H.one('hook');
  ph = H.el('ph', `<img src="${H.img(ho.img)}">`);
  srch = H.el('srch', `<svg class="ic" viewBox="0 0 56 56"><circle cx="24" cy="24" r="16" fill="none" stroke="#2a7fff" stroke-width="6"/><path d="M36 36 L50 50" stroke="#2a7fff" stroke-width="7" stroke-linecap="round"/></svg><span class="q tx"></span><span class="cur"></span>`);
  srchT = srch.querySelector('.q');
  res = H.el('res', `<i>✕</i><b class="tx">${ho.res}</b>`); H.fit(res.querySelector('b'), 780, 54, 34);
  for (const n of H.beats('nav')) { const d = H.el('nav ' + (n.cls || ''), `<svg class="ar" viewBox="0 0 100 100">${ARW[n.icon || 'up']}</svg><b class="tx">${n.text}</b>`); H.fit(d.querySelector('b'), 820, 58, 34); navs.push([n, d]); }
  const cb = H.one('closed'); closed = H.el('closed', cb.items.map(i => `<div class="c"><i></i><b class="tx">${i.text}</b></div>`).join(''));
  const wb = H.one('who'); who = H.el('who', `<div class="h tx">${wb.head}</div><div class="r">${wb.items.map(i => `<b class="tx">${i.text}</b>`).join('')}</div>`);
  for (const c of H.beats('card')) { const d = H.el('card', `<img src="${H.img(c.img)}"><div class="tt tx">${c.title}${c.tag ? `<br><span class="tag">${c.tag}</span>` : ''}</div>`); cards.push([c, d]); }
  const sb = H.one('stat'); stat = H.el('stat', `<div class="n tx">${sb.n}</div><div class="l tx">${sb.l}</div>`);
  sign = H.el('sign', '<div class="signin"></div>'); signin = sign.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx">المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  const e = H.one('end');
  lg = H.el('lg', `<svg width="500" height="500" viewBox="0 0 500 500"><circle class="lc" cx="250" cy="250" r="225" fill="none" stroke="#4fb3ff" stroke-width="22" stroke-linecap="round"/></svg>
   <img src="${S.logo}" style="position:absolute;left:55px;top:55px;width:390px;height:390px;border-radius:50%;object-fit:cover">
   <svg class="arr" width="140" height="190" viewBox="-80 -240 160 250" style="position:absolute;left:180px;top:-150px"><path d="M0 0 C-70 -80 -80 -130 -80 -165 A80 80 0 1 1 80 -165 C80 -130 70 -80 0 0Z" fill="#1d6b4f" stroke="#fff" stroke-width="10"/><path d="M-30 -165 l22 24 l40 -48" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  endt1 = H.el('endt tx', e.title, 'top:1180px;font-size:62px'); endt2 = H.el('endt tx', e.share, 'top:1300px;font-size:44px;color:#9fd8ff');
  H.fit(endt1, 960, 62, 36); H.fit(endt2, 960, 44, 28);
}
const ARW = {
  up: '<path d="M50 12 L82 50 H62 V88 H38 V50 H18Z" fill="#fff"/>',
  x: '<path d="M22 22 L78 78 M78 22 L22 78" stroke="#fff" stroke-width="16" stroke-linecap="round"/>',
  re: '<path d="M70 30 A30 30 0 1 0 80 58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M58 18 L82 30 L66 50Z" fill="#fff"/>',
  right: '<path d="M30 88 V50 Q30 34 46 34 H62 V18 L90 42 L62 66 V50 H48 V88Z" fill="#fff"/>',
  h: '<rect x="14" y="14" width="72" height="72" rx="16" fill="#fff"/><path d="M40 28 h20 v16 h16 v12 h-16 v16 h-20 v-16 h-16 v-12 h16z" fill="#2a7fff"/>',
  info: '<circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="10"/><path d="M50 44 V72" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="28" r="7" fill="#fff"/>',
};
function camAt(t, H) {
  const cs = H.beats('cam'); let a = cs[0], b = null;
  for (const c of cs) { if (c.t <= t) a = c; }
  const i = cs.indexOf(a), p = cs[i - 1] || a; const q = E.inout(prog(t, a.t, a.d || 1));
  return { x: lerp(p.x, a.x, q), y: lerp(p.y, a.y, q), z: Math.exp(lerp(Math.log(p.z), Math.log(a.z), q)), r: lerp(p.r || 0, a.r || 0, q) };
}
function carP(t, H) {
  const k = H.one('carp').kf; if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const q = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], q); }
  return k[k.length - 1][1];
}
function render(t, H) {
  const ho = H.one('hook'), mapT = ho.t1;
  // camera
  const c = camAt(t, H); world.setAttribute('transform', `translate(540 960) rotate(${c.r}) scale(${c.z}) translate(${-c.x} ${-c.y})`);
  // hook photo -> tilts into the map
  const qt = E.inout(prog(t, mapT - 0.15, 0.8));
  ph.style.opacity = 1 - prog(t, mapT + 0.3, 0.4); ph.style.display = t < mapT + 0.8 ? 'block' : 'none';
  ph.style.transform = `perspective(1400px) rotateX(${qt * 72}deg) scale(${1.08 + 0.08 * prog(t, 0, mapT) - qt * 0.2})`;
  const ws = ho.words, typed = [];
  ws.forEach((w, i) => { const nx = ws[i + 1] ? ws[i + 1][1] : w[1] + 0.5; const q = prog(t, w[1] - 0.05, Math.min(0.35, nx - w[1])); if (q > 0) typed.push(w[0].slice(0, Math.ceil(w[0].length * q))); });
  srchT.textContent = typed.join(' '); srch.style.opacity = t < mapT ? cl(prog(t, 0.1, 0.3) * 2) * (1 - prog(t, mapT - 0.3, 0.3)) : 0;
  srch.style.transform = `translateY(${(1 - E.back(prog(t, 0.1, 0.5))) * -200}px)`;
  srch.querySelector('.cur').style.opacity = Math.floor(t * 3) % 2;
  const qr = prog(t, ho.res_t, 0.45); res.style.opacity = t >= ho.res_t && t < mapT ? cl(qr * 3) * (1 - prog(t, mapT - 0.3, 0.3)) : 0; res.style.transform = `translateY(${(1 - E.back(qr)) * -80}px)`;
  // bite pin + car + venom trail
  const bb = H.one('bitepin'); const qb = prog(t, bb.t, 0.5);
  bite.style.opacity = t >= bb.t ? 1 : 0; bite.querySelector('.bp').setAttribute('transform', `translate(0 ${(1 - E.back(qb)) * -500}) scale(${1 + 0.4 * (1 / (c.z * 2.4) - 0.4) * 0})`);
  const rg = bite.querySelector('.ring'); const rp = ((t - bb.t) % 1.2) / 1.2; rg.setAttribute('r', 40 + rp * 160); rg.setAttribute('opacity', (1 - rp) * (t >= bb.t ? 1 : 0));
  const p = carP(t, H), p2 = carP(t + 0.1, H), spd = cl((p2 - p) * 40);
  const pt = route.getPointAtLength(rL * p), pa = route.getPointAtLength(rL * Math.min(1, p + 0.002));
  const ang = Math.atan2(pa.y - pt.y, pa.x - pt.x) * 180 / Math.PI;
  car.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang}) scale(${1.2 / Math.max(0.5, Math.min(1.4, c.z)) * 0.9})`);
  car.style.opacity = t >= bb.t + 0.3 && t < H.one('end').t ? 1 : 0;
  car.querySelector('.glow').setAttribute('r', 70 + 90 * spd + 10 * Math.sin(t * 12));
  route.style.strokeDashoffset = rL * (1 - p); route.style.opacity = t >= bb.t && t < H.one('end').t ? 0.9 : 0;
  // damage layers
  const bl = H.one('blood'); blood.setAttribute('r', 230 * E.out(prog(t, bl.t, 1.2)) + 12 * Math.sin(t * 3) * (t > bl.t ? 1 : 0));
  blood.setAttribute('opacity', t >= bl.t && t < bl.t1 ? 0.55 : 0);
  const bd = H.one('band'); band.setAttribute('opacity', t >= bd.t && t < bd.t1 ? 1 : 0);
  band.setAttribute('transform', `translate(0 ${(1 - E.back(prog(t, bd.t, 0.4))) * -300})`);
  if (t >= bd.dmg && t < bd.t1) svg.querySelector('.body').setAttribute('fill', `rgba(180,20,30,${0.08 + 0.15 * prog(t, bd.dmg, 0.8)})`); else svg.querySelector('.body').setAttribute('fill', 'rgba(60,90,200,.08)');
  const spb = H.one('splint'); const qs = prog(t, spb.t, 0.5); splint.setAttribute('opacity', t >= spb.t && t < spb.t1 ? cl(qs * 3) : 0);
  splint.setAttribute('transform', `translate(1410 3310) scale(${1 + 0.3 * (1 - E.back(qs))}) translate(-1410 -3310)`);
  // hospital + reroute
  const hb = H.one('hosp'); const qh = prog(t, hb.t, 0.5);
  hosp.style.opacity = t >= hb.t ? 1 : 0; hosp.querySelector('.hp').setAttribute('transform', `translate(0 ${(1 - E.back(qh)) * -600}) scale(${t >= hb.t ? 1 + 0.05 * Math.sin(t * 4) : 1})`);
  const rr = H.one('reroute'); reroute.style.strokeDashoffset = rrL * (1 - E.inout(prog(t, rr.t, rr.d)));
  reroute.style.opacity = t >= rr.t && t < H.one('end').t + 0.6 ? 1 : 0;
  // world-wide pins
  const st = H.one('stat'); spots.forEach((s, i) => { const t0 = st.t + 0.3 + i * 0.022; const q = prog(t, t0, 0.35);
    s.style.opacity = t >= t0 && t < st.t1 ? 1 : 0; s.setAttribute('transform', s.getAttribute('transform').replace(/ scale\([^)]*\)/, '') + ` scale(${0.2 + 0.8 * E.back(q)})`); });
  // UI: nav banner
  navs.forEach(([n, d], i) => { const nx = navs[i + 1] ? navs[i + 1][0].t : 1e9; const on = t >= n.t && t < Math.min(nx, n.t1 || 1e9);
    d.style.opacity = on ? 1 : 0; if (!on) return; const q = prog(t, n.t, 0.45); d.dataset.nochk = q < 0.6 ? '1' : ''; d.style.transform = `translateY(${(1 - E.expo(q)) * -220}px)`;
    if (n.icon === 're') d.querySelector('.ar').style.transform = `rotate(${(t - n.t) * 400}deg)`; else d.querySelector('.ar').style.transform = ''; });
  // closed roads list
  const cb = H.one('closed'); closed.style.opacity = t >= cb.t && t < cb.t1 ? 1 - prog(t, cb.t1 - 0.25, 0.25) : 0;
  closed.querySelectorAll('.c').forEach((el, i) => { const q = prog(t, cb.items[i].t, 0.4); el.style.opacity = q > 0 ? 1 : 0; el.dataset.nochk = q < 1 ? '1' : ''; el.style.transform = `translateX(${(1 - E.back(q)) * -600}px)`; });
  const wb = H.one('who'); who.style.opacity = t >= wb.t && t < wb.t1 ? cl(prog(t, wb.t, .3) * 3) * (1 - prog(t, wb.t1 - .25, .25)) : 0;
  who.style.transform = `scale(${0.6 + 0.4 * E.back(prog(t, wb.t, .45))})`;
  who.querySelectorAll('.r b').forEach((b, i) => { const q = prog(t, wb.items[i].t, .35); b.style.opacity = q > 0 ? 1 : 0; b.style.transform = `scale(${q < 1 ? 1.25 - 0.25 * E.out(q) : 1})`; });
  cards.forEach(([cc, d]) => { const on = t >= cc.t && t < cc.t1; d.style.opacity = on ? 1 - prog(t, cc.t1 - 0.25, 0.25) : 0; if (!on) return;
    const q = prog(t, cc.t, 0.5); d.style.opacity = cl(q * 2.5) * (1 - prog(t, cc.t1 - 0.25, 0.25)); d.style.transform = `translateY(${(1 - E.expo(q)) * 90}px) scale(${0.92 + 0.08 * E.back(q)})`;
    d.querySelector('img').style.transform = `scale(${1.05 + 0.08 * prog(t, cc.t, cc.t1 - cc.t)})`;
    const tg = d.querySelector('.tag'); if (tg) { const qq = prog(t, cc.tag_t || cc.t, 0.35); tg.style.opacity = t >= (cc.tag_t || cc.t) ? 1 : 0; tg.style.transform = `scale(${qq < 1 ? 1.6 - 0.6 * E.out(qq) : 1})`; } });
  { const q = prog(t, st.t + 0.2, 0.5); stat.style.opacity = t >= st.t && t < st.t1 ? cl(q * 3) * (1 - prog(t, st.t1 - .3, .3)) : 0; stat.style.transform = `scale(${0.7 + 0.3 * E.back(q)})`;
    const nq = E.out(prog(t, st.t + 0.2, 2.2)); stat.querySelector('.n').textContent = st.prefix + Math.round(st.num * nq).toLocaleString('en-US') + st.suffix; }
  // caption road sign
  const cp = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  if (cp && !nocap) {
    if (sign._id !== cp.id) { sign._id = cp.id; signin.innerHTML = cp.c.w.map(w => `<span class="tx">${w[0]}</span>`).join(''); H.fit(signin, 980, 62, 38); }
    signin.querySelectorAll('span').forEach((s, i) => s.className = 'tx ' + (i < cp.i ? 'done' : i === cp.i ? 'on' : ''));
    sign.style.opacity = cp.qc * (1 - cp.qo); sign.style.transform = `perspective(900px) rotateX(${(1 - E.out(cp.qc)) * 70}deg)`; sign.style.transformOrigin = '50% 100%';
  } else sign.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .3) * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; });
  // end: route circle draws around logo + arrived pin
  const e = H.one('end'); const ql = prog(t, e.t + 0.6, 1.4);
  lg.style.opacity = t >= e.t + 0.5 ? 1 : 0; const lc = lg.querySelector('.lc'); const LL = 2 * Math.PI * 225;
  lc.style.strokeDasharray = LL; lc.style.strokeDashoffset = LL * (1 - E.inout(ql)); lc.setAttribute('transform', 'rotate(-90 250 250)');
  lg.querySelector('img').style.transform = `scale(${E.back(prog(t, e.t + 0.9, 0.6))})`;
  const qa = prog(t, e.arrive, 0.5); const ar = lg.querySelector('.arr'); ar.style.opacity = t >= e.arrive ? 1 : 0; ar.style.transform = `translateY(${(1 - E.back(qa)) * -400}px)`;
  const q1 = prog(t, e.title_t, .5), q2 = prog(t, e.share_t, .5);
  endt1.style.opacity = t >= e.title_t ? cl(q1 * 3) : 0; endt1.style.transform = `translateY(${(1 - E.expo(q1)) * 50}px)`;
  endt2.style.opacity = t >= e.share_t ? cl(q2 * 3) : 0; endt2.style.transform = `translateY(${(1 - E.expo(q2)) * 50}px)`;
  map.style.filter = t >= e.t ? `brightness(${1 - 0.55 * prog(t, e.t, 0.8)})` : 'none';
}
return { css, build, render };
})();
