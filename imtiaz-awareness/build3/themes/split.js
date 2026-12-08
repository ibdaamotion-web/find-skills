// V18 — split screen: right half = «الغلط ✗» (red), left half = «الصح ✓» (navy). One white divider slides to give the
// floor to whichever side the narrator talks about. Infographic cards (arm + embedded splinter) react in sync; captions are
// two-colour labels whose current word fills with colour; ending: the halves close like a door, logo at the seam, gauze ring.
const THEME = (() => {
const css = `
#stage{background:#14173a;font-family:Changa,Cairo,sans-serif}
.rig{left:0;top:0;width:1080px;height:1920px}
.pane{left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.pane .bg{position:absolute;left:0;top:0;width:1080px;height:1920px}
.pane.L .bg{background:radial-gradient(circle at 50% 40%,#323872,#1b1e48 70%);}
.pane.R .bg{background:radial-gradient(circle at 50% 40%,#e0473b,#8e1c15 75%);}
.pane.L .bg:after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 3px,transparent 3px);background-size:46px 46px}
.pane.R .bg:after{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,rgba(0,0,0,.08) 0 18px,transparent 18px 44px)}
.pane .ph{position:absolute;top:0;width:1506px;height:1920px;object-fit:cover;opacity:0}
.pane .tint{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none}
.pane.L .tint{background:linear-gradient(180deg,rgba(27,30,72,.55) 0%,rgba(27,30,72,0) 18%,rgba(27,30,72,0) 34%,rgba(27,30,72,.9) 55%,rgba(27,30,72,.96) 100%)}
.pane.R .tint{background:linear-gradient(180deg,rgba(110,18,12,.55) 0%,rgba(110,18,12,0) 18%,rgba(110,18,12,0) 34%,rgba(110,18,12,.9) 55%,rgba(110,18,12,.96) 100%)}
.pc{top:0;width:680px;height:1920px;transform-origin:50% 0}
.hdw{left:0;width:680px;top:96px;display:flex;justify-content:center}
.hd{display:flex;align-items:center;gap:14px;background:#fff;border-radius:60px;padding:6px 34px 10px 18px;font-weight:800;font-size:56px;white-space:nowrap;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.hd i{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.hd i svg{width:42px;height:42px}
.L .hd{color:#262A5C}.L .hd i{background:#262A5C}.R .hd{color:#DD352A}.R .hd i{background:#DD352A}
.tw{left:0;width:680px;display:flex;justify-content:center}
.tag{display:flex;align-items:center;gap:16px;border-radius:24px;padding:10px 30px 16px 16px;font-weight:800;white-space:nowrap;box-shadow:0 16px 36px rgba(0,0,0,.35);position:relative;overflow:hidden}
.tag i{flex:none;width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.22)}
.tag i svg{width:50px;height:50px}
.tag.x{background:#DD352A;color:#fff}.tag.v{background:#fff;color:#262A5C}.tag.v i{background:#262A5C}
.tag .sh{position:absolute;top:0;bottom:0;width:120px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent)}
.bigw{left:0;width:680px;top:470px;display:flex;justify-content:center}
.big{width:300px;height:300px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 18px rgba(255,255,255,.25),0 30px 60px rgba(0,0,0,.4)}
.big svg{width:200px;height:200px}
.big.x{background:#DD352A}.big.v{background:#fff}
.artw{left:20px;width:640px;height:520px}
.artw svg{display:block;filter:drop-shadow(0 26px 40px rgba(0,0,0,.4))}
.dv{top:0;width:14px;height:1920px;margin-left:-7px;background:#fff;z-index:30;box-shadow:0 0 30px rgba(0,0,0,.45)}
.dv .kn{position:absolute;left:-43px;top:200px;width:100px;height:100px;border-radius:50%;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center}
.fl{left:0;top:0;width:1080px;height:1920px;background:#fff;z-index:80;pointer-events:none;opacity:0}
.cw{left:40px;right:40px;top:1452px;z-index:50;display:flex;justify-content:center}
.cp{display:flex;align-items:center;gap:18px;border-radius:30px;padding:12px 30px 18px 16px;background:#fff;white-space:nowrap;box-shadow:0 20px 44px rgba(0,0,0,.4);border-bottom:10px solid #262A5C}
.cp.x{border-bottom-color:#DD352A}.cp.i{border-bottom-color:#9aa0c8}
.cp .ic{flex:none;width:80px;height:80px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#262A5C}
.cp.x .ic{background:#DD352A}.cp.i .ic{background:#9aa0c8}
.cp .ic svg{width:52px;height:52px}
.cp .ws{font-weight:800;font-size:64px;line-height:1.35;color:#262A5C}
.cp.x .ws{color:#6d1610}
.cp .ws span{display:inline-block;margin:0 5px;padding:0 10px;border-radius:14px;background-repeat:no-repeat;background-position:right center}
.src{z-index:55;left:50%;top:1702px}
.srcin{display:flex;align-items:center;gap:12px;font-weight:800;font-size:32px;color:#fff;background:rgba(10,12,40,.7);border:3px solid rgba(255,255,255,.7);border-radius:40px;padding:4px 26px 8px;white-space:nowrap}
.srcin b{direction:ltr;unicode-bidi:embed;font-weight:800}
.srcin u{width:16px;height:16px;border-radius:4px;background:#fff;text-decoration:none;display:inline-block}
.door{top:0;width:540px;height:1920px;z-index:60}
.door.L{background:linear-gradient(90deg,#1b1e48,#262A5C)}.door.R{background:linear-gradient(270deg,#8e1c15,#DD352A)}
.door.L:after,.door.R:after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 3px,transparent 3px);background-size:46px 46px}
.seam{left:533px;top:0;width:14px;height:1920px;background:#fff;z-index:61;transform-origin:50% 50%}
.lgw{left:340px;top:420px;width:400px;height:400px;z-index:65}
.lgw img{position:absolute;left:30px;top:30px;width:340px;height:340px;border-radius:50%;object-fit:cover;border:10px solid #fff;box-sizing:border-box}
.lgw svg{position:absolute;left:0;top:0}
.endt{left:60px;right:60px;z-index:66;text-align:center;color:#fff;white-space:nowrap;font-weight:800;text-shadow:0 6px 24px rgba(0,0,0,.45)}
`;
const IX = c => `<svg viewBox="0 0 40 40"><path d="M11 11 L29 29 M29 11 L11 29" stroke="${c || '#fff'}" stroke-width="6.5" stroke-linecap="round"/></svg>`;
const IV = c => `<svg viewBox="0 0 40 40"><path d="M8 21 L17 30 L32 11" stroke="${c || '#fff'}" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const II = c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="10" r="4" fill="${c || '#fff'}"/><path d="M20 18 V32" stroke="${c || '#fff'}" stroke-width="6.5" stroke-linecap="round"/></svg>`;
const ICON = { x: IX, v: IV, i: II };
const kf = (list, t) => { if (!list || !list.length) return 0; if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const q = E.inout((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return lerp(list[i - 1][1], list[i][1], q); } return list[list.length - 1][1]; };
let S, rig, P = {}, dv, fl, cw, cp, srcs = [], doorL, doorR, seam, lgw, lgRing, endts = [];
const items = [];
const GZ0 = `<pattern id="gz" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fbfbf7"/><path d="M0 0 L12 12 M12 0 L0 12" stroke="#d9d9cf" stroke-width="1.4"/></pattern>`;
function armSVG(b) {
  const gid = 'gz' + (++GID), GZ = GZ0.replace('id="gz"', `id="${gid}"`);
  const drips = Array.from({ length: 10 }, (_, i) => `<circle class="dp" r="${7 + (i % 3) * 2}" fill="#c4231a"/>`).join('');
  const ring = (x) => `<g transform="translate(${x} 352)">${[0, 1, 2].map(k => `<circle class="rg" r="20" fill="none" stroke="#262A5C" stroke-width="6"/>`).join('')}</g>`;
  const thumb = (x, c) => `<g class="${c}" transform="translate(${x} 0)"><rect x="-34" y="-150" width="68" height="160" rx="34" fill="#e8b48e" stroke="#8c5636" stroke-width="5"/><rect x="-20" y="-10" width="40" height="16" rx="8" fill="#f6d6c0"/></g>`;
  return `<svg width="640" height="520" viewBox="0 0 640 520"><defs>${GZ}<clipPath id="cc${b.t | 0}${b.side}"><rect width="640" height="520" rx="36"/></clipPath></defs>
   <g clip-path="url(#cc${b.t | 0}${b.side})"><rect width="640" height="520" fill="#fff"/><rect y="440" width="640" height="80" fill="#eef0f7"/>
   <rect x="34" y="96" width="38" height="300" rx="19" fill="#eef0f7"/><rect class="mf" x="34" y="396" width="38" height="0" rx="19" fill="#DD352A"/>
   <path d="M53 40 C66 58 72 68 72 76 A19 19 0 0 1 34 76 C34 68 40 58 53 40Z" fill="#DD352A"/>
   <g class="spl"><path d="M352 336 L370 334 L302 150 L284 158Z" fill="#a8723a" stroke="#5d3a18" stroke-width="5" stroke-linejoin="round"/><path d="M350 300 L296 160" stroke="#d4a06a" stroke-width="4"/></g>
   <rect x="96" y="300" width="560" height="112" rx="56" fill="#e8b48e" stroke="#8c5636" stroke-width="6"/>
   <rect x="96" y="300" width="96" height="112" fill="#262A5C"/><path d="M192 300 V412" stroke="#1b1e48" stroke-width="6"/>
   <ellipse class="pool" cx="360" cy="304" rx="0" ry="0" fill="#c4231a"/>
   <ellipse cx="360" cy="303" rx="16" ry="6" fill="#7a1a12"/>
   <g class="pd"><rect class="p1" x="268" y="250" width="66" height="56" rx="12" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/><rect class="p2" x="384" y="250" width="66" height="56" rx="12" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/>
    <rect class="p3" x="262" y="200" width="70" height="56" rx="12" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/><rect class="p4" x="392" y="200" width="70" height="56" rx="12" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/>
    <g class="wr">${[0, 1, 2, 3, 4, 5].map(i => `<path class="w${i}" d="M${226 + i * 42} 292 l30 0 l-26 126 l-30 0Z" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="3"/>`).join('')}</g>
    <g class="sk" opacity="0"><ellipse cx="300" cy="280" rx="50" ry="40" fill="#c4231a" opacity=".75"/><ellipse cx="420" cy="280" rx="50" ry="40" fill="#c4231a" opacity=".75"/><ellipse cx="360" cy="360" rx="110" ry="44" fill="#c4231a" opacity=".55"/></g></g>
   <g class="l2"><rect x="256" y="160" width="90" height="70" rx="14" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/><rect x="376" y="160" width="90" height="70" rx="14" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="4"/></g>
   <g class="drp">${drips}</g>
   <g class="gl"><circle cx="360" cy="304" r="34" fill="none" stroke="#262A5C" stroke-width="7"/><circle cx="360" cy="304" r="52" fill="none" stroke="#262A5C" stroke-width="4" opacity=".5"/></g>
   ${ring(232)}${ring(488)}${thumb(232, 'th1')}${thumb(488, 'th2')}${thumb(330, 'th3')}
   <g class="xm" transform="translate(470 150)"><circle r="44" fill="#DD352A"/><path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>
   <g class="vm" transform="translate(150 200)"><circle r="44" fill="#262A5C"/><path d="M-20 2 L-6 16 L20 -14" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>`;
}
function eyeSVG(b) {
  const gid = 'gz' + (++GID), GZ = GZ0.replace('id="gz"', `id="${gid}"`);
  return `<svg width="640" height="520" viewBox="0 0 640 520"><defs>${GZ}<clipPath id="ce${b.t | 0}${b.side}"><rect width="640" height="520" rx="36"/></clipPath></defs><g clip-path="url(#ce${b.t | 0}${b.side})">
   <rect width="640" height="520" fill="#fff"/><path d="M150 170 Q320 60 490 170" stroke="#5d3a18" stroke-width="16" fill="none" stroke-linecap="round"/>
   <path d="M110 300 Q320 120 530 300 Q320 470 110 300Z" fill="#f6efe8" stroke="#262A5C" stroke-width="8"/>
   <g class="ir"><circle cx="320" cy="300" r="86" fill="#5a3b22"/><circle cx="320" cy="300" r="40" fill="#111"/><circle cx="346" cy="272" r="16" fill="#fff"/></g>
   <g class="tw"><path d="M640 20 L380 250 L392 262 L650 44Z" fill="#9aa0b5" stroke="#262A5C" stroke-width="5"/><path d="M660 60 L392 262 L404 274 L670 84Z" fill="#b8bdd0" stroke="#262A5C" stroke-width="5"/></g>
   <g class="pad"><ellipse cx="320" cy="300" rx="230" ry="150" fill="url(#${gid})" stroke="#c9c9bd" stroke-width="6"/><rect x="60" y="250" width="140" height="40" rx="8" fill="#f1e2c6" transform="rotate(-18 130 270)"/><rect x="440" y="250" width="140" height="40" rx="8" fill="#f1e2c6" transform="rotate(18 510 270)"/></g>
   <g class="hs" transform="translate(540 90)"><circle r="56" fill="#DD352A"/><path d="M-14 -34 H14 V-14 H34 V14 H14 V34 H-14 V14 H-34 V-14 H-14Z" fill="#fff"/></g>
   <g class="xm" transform="translate(110 100)"><circle r="44" fill="#DD352A"/><path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g></g></svg>`;
}
function phoneSVG(b) {
  return `<svg width="640" height="520" viewBox="0 0 640 520"><g class="wv">${[0, 1, 2].map(k => `<path class="w${k}" d="" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>
   <rect x="200" y="20" width="240" height="480" rx="40" fill="#111530" stroke="#fff" stroke-width="8"/><rect x="220" y="70" width="200" height="350" rx="14" fill="#262A5C"/>
   <rect x="290" y="40" width="60" height="10" rx="5" fill="#444"/>
   <text class="dg" x="320" y="230" text-anchor="middle" font-family="Changa" font-weight="800" font-size="104" fill="#fff" direction="ltr"></text>
   <g class="cb" transform="translate(320 352)"><circle r="44" fill="#DD352A"/><path d="M-20 -6 q0 -16 20 -16 q20 0 20 16 l-10 6 l-4 -8 q-6 -2 -12 0 l-4 8z" fill="#fff" transform="rotate(-135)"/></g></svg>`;
}
let GID = 0;
const ART = { arm: armSVG, eye: eyeSVG, phone: phoneSVG };
function build(H, spec) {
  S = spec;
  rig = H.el('rig');
  for (const side of ['L', 'R']) {
    const p = H.el('pane ' + side, '<div class="bg"></div>', '', rig);
    const imgs = H.beats('pimg').filter(b => b.side === side).map(b => { const im = document.createElement('img'); im.className = 'ph'; im.src = H.img(b.img); p.appendChild(im); return [b, im]; });
    p.insertAdjacentHTML('beforeend', '<div class="tint"></div>');
    const pc = H.el('pc', '', '', p);
    P[side] = { p, pc, imgs, tint: p.querySelector('.tint') };
  }
  for (const b of S.beats) {
    if (!b.side || !P[b.side] || b.k === 'pimg') continue; const pc = P[b.side].pc; let d;
    if (b.k === 'head') d = H.el('hdw', `<div class="hd tx"><i>${ICON[b.mode]()}</i>${b.text}</div>`, '', pc);
    else if (b.k === 'tag') { d = H.el('tw', `<div class="tag ${b.mode} tx"><i>${ICON[b.mode]()}</i><span>${b.text}</span><div class="sh"></div></div>`, `top:${b.y}px`, pc); H.fit(d.firstChild, 640, b.fs || 60, 34); }
    else if (b.k === 'big') d = H.el('bigw', `<div class="big ${b.mode}">${b.mode === 'x' ? IX('#fff') : IV('#262A5C')}</div>`, `top:${b.y || 470}px`, pc);
    else if (b.k === 'art') d = H.el('artw', ART[b.type](b), `top:${b.y || 760}px`, pc);
    else continue;
    items.push([b, d]);
  }
  dv = H.el('dv', `<div class="kn"><svg width="64" height="40" viewBox="0 0 64 40"><path d="M4 20 L18 8 V32Z M60 20 L46 8 V32Z" fill="#262A5C"/><path d="M20 20 H44" stroke="#262A5C" stroke-width="5"/></svg></div>`);
  fl = H.el('fl');
  cw = H.el('cw', '<div class="cp"><div class="ic"></div><div class="ws tx"></div></div>'); cp = cw.firstChild;
  for (const s of H.beats('src')) { const d = H.el('src', `<div class="srcin tx"><u></u>المصدر: <b>${s.text}</b></div>`); srcs.push([s, d]); }
  doorL = H.el('door L'); doorR = H.el('door R'); seam = H.el('seam');
  lgw = H.el('lgw', `<img src="${S.logo}"><svg width="400" height="400" viewBox="0 0 400 400"><defs>${GZ0.replace('id="gz"','id="gzl"')}</defs><circle class="gr" cx="200" cy="200" r="184" fill="none" stroke="url(#gzl)" stroke-width="30"/><circle class="gr2" cx="200" cy="200" r="184" fill="none" stroke="#c9c9bd" stroke-width="3" stroke-dasharray="6 10"/><rect class="tp" x="170" y="2" width="60" height="44" rx="6" fill="#f1e2c6"/></svg>`);
  lgRing = lgw.querySelector('.gr');
  const e = H.one('end');
  for (const [txt, y, fs, k] of [[e.title, 900, 96, 'title_t'], [e.title2, 1080, 70, 'title2_t'], [e.share, 1230, 46, 'share_t']]) {
    const d = H.el('endt tx', txt, `top:${y}px;font-size:${fs}px`); H.fit(d, 960, fs, 28); endts.push([d, e[k]]);
  }
}
function vis(b, t, fi, fo) { if (t < b.t || t >= b.t1) return 0; return cl((t - b.t) / (fi || 0.25)) * (1 - prog(t, b.t1 - (fo || 0.25), fo || 0.25)); }
function renderArm(b, d, t) {
  const sv = d.querySelector('svg'), q = s => sv.querySelector(s);
  const lvl = kf(b.lvl || [[0, 0.15]], t);
  const mf = q('.mf'); mf.setAttribute('height', 300 * lvl); mf.setAttribute('y', 396 - 300 * lvl);
  // splinter: pull (out along its axis) or press (pushed in)
  let off = 0, so = 1;
  if (b.pull) { const qq = E.in(prog(t, b.pull, 0.32)); off = qq * 330; so = 1 - prog(t, b.pull + 0.22, 0.12); }
  if (b.press) off = -26 * E.back(prog(t, b.press, 0.3));
  const ux = -68 / 190, uy = -178 / 190;
  q('.spl').setAttribute('transform', `translate(${(ux * off).toFixed(1)} ${(uy * off).toFixed(1)}) rotate(${b.pull ? 40 * E.in(prog(t, b.pull, 0.32)) : 0} 330 250)`); q('.spl').setAttribute('opacity', so);
  // pool + drips scale with bleeding level
  const big = cl((lvl - 0.2) / 0.8);
  q('.pool').setAttribute('rx', 20 + 90 * big); q('.pool').setAttribute('ry', 6 + 12 * big); q('.pool').setAttribute('opacity', big > 0.02 ? 0.85 : 0);
  q('.drp').querySelectorAll('.dp').forEach((c, i) => { const n = Math.round(big * 10); const per = 0.9, ph = ((t * 1.3 + i * 0.37) % per) / per;
    const x = 360 + (i % 5 - 2) * 34 + (i > 4 ? 12 : 0); c.setAttribute('cx', x); c.setAttribute('cy', 410 + ph * ph * 110); c.setAttribute('opacity', i < n ? 1 - ph * 0.4 : 0); });
  // seal glow
  const g = q('.gl'); if (b.seal) { const on = t >= b.seal && t < (b.seal_end || 1e9); const ph = ((t - b.seal) % 0.8) / 0.8; g.setAttribute('opacity', on ? 1 - ph * 0.6 : 0); g.setAttribute('transform', `translate(360 304) scale(${1 + ph * 0.5}) translate(-360 -304)`); } else g.setAttribute('opacity', 0);
  // pressure rings + thumbs
  sv.querySelectorAll('.rg').forEach((c, i) => { const side = i < 3 ? 0 : 1, k = i % 3; const t0 = b.rings ? b.rings[side] : null;
    if (t0 == null || t < t0 || (b.rings_end && t >= b.rings_end)) { c.setAttribute('opacity', 0); return; } const ph = ((t - t0 + k * 0.3) % 0.9) / 0.9; c.setAttribute('r', 20 + ph * 70); c.setAttribute('opacity', 1 - ph); });
  ['th1', 'th2'].forEach((c, i) => { const t0 = b.rings ? b.rings[i] : null; const el = q('.' + c); if (t0 == null || t < t0 - 0.35) { el.setAttribute('opacity', 0); return; }
    const qq = E.out(prog(t, t0 - 0.35, 0.35)) * (b.rings_end ? 1 - E.in(prog(t, b.rings_end, 0.35)) : 1); const pr = t >= t0 && !(b.rings_end && t >= b.rings_end) ? Math.sin(((t - t0) % 0.9) / 0.9 * Math.PI) * 8 : 0; el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(${i ? 488 : 232} ${-160 + 452 * qq + pr})`); });
  { const el = q('.th3'); if (!b.press || t < b.press - 0.35) el.setAttribute('opacity', 0); else { const qq = E.out(prog(t, b.press - 0.35, 0.35)); el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(300 ${-160 + 330 * qq}) rotate(-20)`); } }
  // ✗ / ✓ marks
  const mk = (sel, t0) => { const el = q(sel); if (!t0 || t < t0 || (sel === '.xm' && b.xmark_end && t >= b.xmark_end)) { el.setAttribute('opacity', 0); return; } const s = E.back(prog(t, t0, 0.3)); const [x, y] = sel === '.xm' ? (b.xpos || [470, 150]) : [150, 200];
    el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(${x} ${y}) scale(${s})`); };
  mk('.xm', b.xmark); mk('.vm', b.vmark);
  // gauze pads, wrap, soak, second layer, peel
  const pop = (sel, t0) => { const el = q(sel); if (!t0 || t < t0) { el.setAttribute('opacity', 0); return; } const s = E.back(prog(t, t0, 0.35)); const bb = el.getBBox(); const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`); };
  const pads = b.pads || []; pop('.p1', pads[0]); pop('.p2', pads[0] != null ? pads[0] + 0.12 : null); pop('.p3', pads[1]); pop('.p4', pads[1] != null ? pads[1] + 0.12 : null);
  for (let i = 0; i < 6; i++) { const el = q('.w' + i); const t0 = b.wrap != null ? b.wrap + i * 0.17 : null; if (t0 == null || t < t0) { el.setAttribute('opacity', 0); continue; }
    const qq = E.out(prog(t, t0, 0.22)); el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(0 ${(1 - qq) * -40})`); }
  q('.sk').setAttribute('opacity', b.soak != null ? E.out(prog(t, b.soak, 1.1)) : 0);
  { const el = q('.l2'); if (b.layer2 == null || t < b.layer2) el.setAttribute('opacity', 0); else { const qq = E.back(prog(t, b.layer2, 0.4)); el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(0 ${(1 - qq) * -160 + qq * 60})`); } }
  if (b.peel != null) { const qq = E.inout(prog(t, b.peel, 0.6)); q('.pd').setAttribute('transform', `translate(${qq * 160} ${-qq * 260}) rotate(${qq * 25} 360 300)`); q('.pd').setAttribute('opacity', 1 - prog(t, b.peel + 0.4, 0.3)); }
}
function renderEye(b, d, t) {
  const sv = d.querySelector('svg'), q = s => sv.querySelector(s);
  q('.ir').setAttribute('transform', `translate(${Math.sin(t * 2.2) * 14} 0)`);
  { const el = q('.tw'); if (b.tweeze == null || t < b.tweeze - 0.5) el.setAttribute('opacity', 0); else { const qq = E.out(prog(t, b.tweeze - 0.5, 0.5)); const back = E.inout(prog(t, b.tweeze + 0.35, 0.4)); el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(${(1 - qq) * 220 + back * 160} ${(1 - qq) * -200 - back * 140})`); } }
  { const el = q('.pad'); if (b.cover == null || t < b.cover) el.setAttribute('opacity', 0); else { const qq = E.back(prog(t, b.cover, 0.45)); el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(0 ${(1 - qq) * -380})`); } }
  const mk = (sel, t0, x, y) => { const el = q(sel); if (t0 == null || t < t0) { el.setAttribute('opacity', 0); return; } el.setAttribute('opacity', 1); el.setAttribute('transform', `translate(${x} ${y}) scale(${E.back(prog(t, t0, 0.3))})`); };
  mk('.xm', b.xmark, 110, 100); mk('.hs', b.hosp, 540, 90);
}
function renderPhone(b, d, t) {
  const sv = d.querySelector('svg'), q = s => sv.querySelector(s);
  const digs = b.digits || '123'; let n = 0; (b.dial || []).forEach((tt, i) => { if (t >= tt) n = i + 1; }); q('.dg').textContent = digs.slice(0, n);
  const call = b.call; q('.cb').setAttribute('transform', `translate(320 352) scale(${call && t >= call ? 1 + 0.12 * Math.sin((t - call) * 9) : 1})`);
  sv.querySelectorAll('.wv path').forEach((p, k) => { if (!call || t < call) { p.setAttribute('opacity', 0); return; } const ph = ((t - call) * 1.2 + k / 3) % 1; const r = 60 + ph * 120;
    p.setAttribute('d', `M${440 + r * 0.2} ${260 - r} A${r} ${r} 0 0 1 ${440 + r * 0.2} ${260 + r} M${200 - r * 0.2} ${260 - r} A${r} ${r} 0 0 0 ${200 - r * 0.2} ${260 + r}`); p.setAttribute('opacity', (1 - ph) * 0.9); });
}
const RA = { arm: renderArm, eye: renderEye, phone: renderPhone };
function render(t, H) {
  const dx = kf(H.one('div').kf, t);
  const geo = { L: [0, dx], R: [dx, 1080] };
  // camera shake on hits
  let sx = 0, sy = 0; for (const b of H.beats('shake')) { const q = prog(t, b.t, b.d || 0.35); if (q > 0 && q < 1) { const a = (b.a || 18) * (1 - q); sx += Math.sin(t * 90) * a; sy += Math.cos(t * 77) * a * 0.6; } }
  rig.style.transform = `translate(${sx}px,${sy}px)`;
  for (const side of ['L', 'R']) {
    const [x0, x1] = geo[side], w = x1 - x0, cx = (x0 + x1) / 2, Pn = P[side];
    Pn.p.style.clipPath = `inset(0 ${1080 - x1}px 0 ${x0}px)`; Pn.p.style.visibility = w < 1 ? 'hidden' : 'visible';
    let any = false;
    Pn.imgs.forEach(([b, im]) => { const on = t >= b.t && t < b.t1; if (!on) { im.style.opacity = 0; return; } any = true;
      const wq = E.inout(prog(t, b.t, b.wipe || 0.4)); const z = lerp(b.z0 || 1.02, b.z1 || 1.1, prog(t, b.t, b.t1 - b.t)) * (b.punch ? 1 + 0.12 * (1 - E.out(prog(t, b.punch, 0.5))) * (t >= b.punch ? 1 : 0) : 1);
      im.style.opacity = 1 - prog(t, b.t1 - 0.2, 0.2); im.style.left = (cx - 753) + 'px'; im.style.transform = `scale(${z})`;
      im.style.clipPath = side === 'R' ? `inset(0 0 0 ${(1 - wq) * 100}%)` : `inset(0 ${(1 - wq) * 100}% 0 0)`; });
    Pn.tint.style.opacity = any ? 1 : 0;
    const s = cl((w - 60) / 680, 0, 1), op = cl((w - 300) / 120);
    Pn.pc.style.left = (cx - 340) + 'px'; Pn.pc.style.transform = `scale(${s})`; Pn.pc.style.opacity = op; Pn.pc.dataset.nochk = op < 0.99 ? '1' : '';
  }
  for (const [b, d] of items) {
    const o = vis(b, t, b.k === 'big' ? 0.12 : 0.25, 0.25); d.style.opacity = o; if (!o) { d.style.visibility = 'hidden'; continue; } d.style.visibility = 'visible';
    const q = prog(t, b.t, 0.45);
    if (b.k === 'tag') { const g = d.firstChild; if (b.mode === 'x') g.style.transform = `scale(${q < 1 ? 1.6 - 0.6 * E.out(q) : 1}) rotate(${(1 - E.out(q)) * -6}deg)`;
      else g.style.transform = `translateY(${(1 - E.out(q)) * 40}px)`; g.style.clipPath = b.mode === 'v' ? `inset(-40px ${100 - 100 * E.out(prog(t, b.t, 0.4))}% -40px 0)` : 'none';
      g.querySelector('.sh').style.left = (lerp(-140, 700, prog(t, b.t + 0.2, 0.6))) + 'px'; d.dataset.nochk = q < 0.6 ? '1' : ''; }
    else if (b.k === 'big') { d.firstChild.style.transform = `scale(${b.mode === 'x' ? (q < 1 ? 2.2 - 1.2 * E.out(cl(q * 1.6)) : 1) : E.back(q)}) rotate(${b.mode === 'x' ? (1 - E.out(q)) * 30 : 0}deg)`; }
    else if (b.k === 'head') d.firstChild.style.transform = `translateY(${(1 - E.back(q)) * -120}px)`;
    else if (b.k === 'art') { d.style.transform = `translateY(${(1 - E.out(q)) * 120}px) scale(${0.9 + 0.1 * E.back(q)})`; RA[b.type](b, d, t); }
  }
  // divider
  dv.style.left = dx + 'px'; dv.style.opacity = dx > 4 && dx < 1076 ? 1 : 0;
  const mv = H.beats('div')[0].kf; let sp = 0; for (let i = 1; i < mv.length; i++) if (t >= mv[i - 1][0] && t < mv[i][0] && mv[i][1] !== mv[i - 1][1]) sp = 1;
  dv.firstChild.style.transform = `scale(${1 + 0.25 * sp}) rotate(${sp ? 180 * prog(t, 0, 1) : 0}deg)`;
  // flash
  let fo = 0; for (const b of H.beats('flash')) fo = Math.max(fo, (t >= b.t ? 1 - prog(t, b.t, b.d || 0.3) : 0) * (b.a || 0.9)); fl.style.opacity = fo;
  // caption label
  const c = H.cap(t); const nocap = S.beats.some(b => b.k === 'nocap' && t >= b.t && t < b.t1);
  const cm = H.cur('cm', t); const mode = cm ? cm.mode : 'i';
  if (c && !nocap) {
    if (cw._id !== c.id) { cw._id = c.id; cw._m = mode; cp.className = 'cp ' + mode; cp.querySelector('.ic').innerHTML = ICON[mode]();
      const ws = cp.querySelector('.ws'); ws.innerHTML = c.c.w.map(w => `<span>${w[0]}</span>`).join(''); H.fit(ws, 860, 64, 38); }
    const col = cw._m === 'x' ? '#DD352A' : cw._m === 'v' ? '#262A5C' : '#5a6090';
    cp.querySelectorAll('.ws span').forEach((s, i) => { const f = i < c.i ? 1 : i === c.i ? E.out(cl(c.q * 1.4)) : 0; const act = i === c.i;
      s.style.backgroundImage = `linear-gradient(${col},${col})`; s.style.backgroundSize = `${(act ? f : 0) * 100}% 100%`; s.style.color = act && f > 0.45 ? '#fff' : ''; s.style.opacity = i <= c.i ? 1 : 0.45; });
    const qi = c.qc; cw.style.opacity = qi * (1 - c.qo); cp.style.transform = `scaleX(${0.7 + 0.3 * E.back(qi)}) translateY(${(1 - E.out(qi)) * 30}px)`;
  } else cw.style.opacity = 0;
  srcs.forEach(([s, d]) => { d.style.opacity = t >= s.t && t < s.t1 ? cl(prog(t, s.t, .3) * 3) * (1 - prog(t, s.t1 - .2, .2)) : 0; d.style.transform = 'translateX(-50%)';
    d.querySelector('u').style.background = (H.cur('cm', t) || {}).mode === 'x' ? '#DD352A' : '#fff'; });
  // ending: two door leaves slam shut, logo locks at the seam, gauze ring wraps it
  const e = H.one('end'); const qd = E.in(prog(t, e.t, e.close - e.t));
  doorL.style.left = (-540 + 540 * qd) + 'px'; doorR.style.left = (1080 - 540 * qd) + 'px'; const shut = t >= e.close;
  doorL.style.opacity = doorR.style.opacity = t >= e.t ? 1 : 0;
  seam.style.opacity = shut ? 1 - prog(t, e.ring, 0.5) : 0; seam.style.transform = `scaleY(${E.out(prog(t, e.close, 0.35))})`;
  const ql = prog(t, e.logo, 0.5); lgw.style.opacity = t >= e.logo ? 1 : 0; lgw.style.transform = `scale(${E.back(ql)}) rotate(${(1 - E.out(ql)) * -90}deg)`;
  const L = 2 * Math.PI * 184, qr = E.inout(prog(t, e.ring, 1.0)); lgRing.style.strokeDasharray = L; lgRing.style.strokeDashoffset = L * (1 - qr);
  lgw.querySelector('.gr2').style.opacity = qr; const tp = lgw.querySelector('.tp'); tp.style.opacity = t >= e.tape ? 1 : 0; tp.style.transform = `scale(${E.back(prog(t, e.tape, 0.25))})`; tp.style.transformOrigin = '200px 24px';
  endts.forEach(([d, t0], i) => { const q = prog(t, t0, 0.45); d.style.opacity = t >= t0 ? cl(q * 3) : 0; d.style.transform = `translateY(${(1 - E.out(q)) * 40}px)`;
    d.style.clipPath = i === 0 ? `inset(-30px ${100 - 100 * E.out(cl(q * 1.5))}% -30px 0)` : 'none'; });
}
return { css, build, render };
})();
