// node covers3.js -> covers/C11..C20-cover.png (1080x1920). Series anchors kept (badge, hook headline, ✕ strip, logo line,
// all text inside the 1080x1350 centre zone y 285–1635); each cover is dressed in its own video's world.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const FD = 'file://' + __dirname + '/fonts';
const FONTS = fs.readFileSync(__dirname + '/engine3.html', 'utf8').match(/@font-face[^}]+}/g).join('\n').replaceAll('FONTDIR', FD);
const C = [
  { n: 11, th: 'vhs', h: 'ابنك شرب كلور|*وخلّيته يرجّع*؟', s: 'بيحرق زوره مرتين!' },
  { n: 12, th: 'comic', h: 'بتدخّل صباعك|*تطلّعها*؟', s: 'بيزقّها لجوه أكتر!' },
  { n: 13, th: 'gps', h: 'بتشفط *السم*|وتربط رجله؟', s: 'اللي في الأفلام غلط!' },
  { n: 14, th: 'pixel', h: 'الرز البايت|*بتسخّنه تاني*؟', s: 'التسخين مبيشيلش السم!' },
  { n: 15, th: 'calendar', h: 'القطرة المفتوحة|*من شهرين*؟', s: 'ممكن تأذي عينك!' },
  { n: 16, th: 'cinema', h: 'الفحم في|*أوضة مقفولة*؟', s: 'غاز ميتشافش وميتشمّش!' },
  { n: 17, th: 'chem', h: 'الكلور على|*منظف تاني*؟', s: 'بيطلّع غاز سام!' },
  { n: 18, th: 'split', h: 'حاجة دخلت في جسمه|*وشدّيتها*؟', s: 'النزيف بيزيد!' },
  { n: 19, th: 'circuit', h: 'حد بيتكهرب|*وشدّيته بإيدك*؟', s: 'الكهربا هتعدّي فيك!' },
  { n: 20, th: 'casefile', h: 'بلع بطارية|*وبيلعب عادي*؟', s: 'ممكن تحرق المريء في ساعتين!' },
];
const BASE = `${FONTS}
*{margin:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#0f1130}
body{font-family:Cairo;position:relative}
.bg{position:absolute;inset:0;background-size:cover;background-position:center top}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,36,.55) 0%,rgba(10,12,36,.05) 22%,rgba(10,12,36,0) 36%,rgba(10,12,36,.55) 52%,rgba(10,12,36,.95) 76%,#0a0c24 100%)}
.deco{position:absolute;inset:0;pointer-events:none}
.col{position:absolute;left:60px;right:60px;top:300px;bottom:290px;display:flex;flex-direction:column;align-items:center;direction:rtl}
.topr{display:flex;gap:18px;align-items:center}
.ser{background:#DD352A;color:#fff;font-weight:900;font-size:46px;line-height:1.4;padding:6px 38px 12px;border-radius:60px;box-shadow:0 10px 26px rgba(0,0,0,.5);white-space:nowrap}
.num{background:#fff;color:#262A5C;font-weight:900;font-size:46px;line-height:1.4;padding:6px 26px 12px;border-radius:60px;direction:ltr}
.sp{flex:1}
.h{white-space:nowrap;color:#fff;font-weight:900;text-align:center;line-height:1.28;text-shadow:0 6px 0 rgba(0,0,0,.35),0 10px 40px rgba(0,0,0,.7)}
.h b{color:var(--acc)}
.st{margin-top:38px;display:flex;align-items:center;gap:20px;background:#DD352A;color:#fff;font-weight:900;font-size:58px;line-height:1.3;padding:10px 40px 18px 34px;border-radius:18px;transform:rotate(-3deg);box-shadow:0 16px 40px rgba(221,53,42,.45);white-space:nowrap}
.st i{font-style:normal;width:72px;height:72px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.st i svg{width:44px;height:44px}
.lg{margin-top:44px;display:flex;align-items:center;gap:20px}
.lg img{width:108px;height:108px;border-radius:50%;border:5px solid #fff;object-fit:cover}
.lg span{color:#fff;font-weight:700;font-size:40px;line-height:1.3;white-space:nowrap}`;
const X = c => `<svg viewBox="0 0 40 40"><path d="M11 11 L29 29 M29 11 L11 29" stroke="${c}" stroke-width="7" stroke-linecap="round"/></svg>`;
const TH = {
  vhs: { acc: '#ffd23f', css: `.h{font-family:Cairo;text-shadow:-6px 0 0 rgba(255,40,60,.75),6px 0 0 rgba(40,220,255,.75),0 10px 40px rgba(0,0,0,.8)}
    .deco .sl{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 3px,transparent 3px 6px)}
    .deco .osd{position:absolute;left:70px;top:120px;font-family:'DejaVu Sans Mono',monospace;font-weight:700;font-size:54px;color:#fff;text-shadow:3px 3px 0 #000;direction:ltr}
    .deco .tc{position:absolute;right:70px;top:120px;font-family:'DejaVu Sans Mono',monospace;font-weight:700;font-size:44px;color:#fff;text-shadow:3px 3px 0 #000;direction:ltr}
    .deco .tr{position:absolute;left:0;right:0;top:1180px;height:16px;background:rgba(255,255,255,.18);filter:blur(2px)}
    .bg{filter:saturate(1.25) contrast(1.05)}`,
    deco: `<div class="tr"></div><div class="sl"></div><div class="osd">▶ PLAY</div><div class="tc">SP 0:00:07</div>` },
  comic: { acc: '#ffd23f', css: `.h{font-family:Lalezar;font-weight:400;line-height:1.25;text-shadow:8px 8px 0 #111,-3px -3px 0 #111,3px -3px 0 #111,-3px 3px 0 #111}
    .bg{filter:contrast(1.25) saturate(1.3)}
    .deco .ht{position:absolute;left:0;right:0;bottom:0;height:1100px;background-image:radial-gradient(rgba(38,42,92,.55) 30%,transparent 32%);background-size:22px 22px;mask-image:linear-gradient(180deg,transparent,#000 40%)}
    .deco .fr{position:absolute;inset:26px;border:14px solid #111;border-radius:6px;box-shadow:0 0 0 30px #f4efe3}
    .st{background:#fff;color:#111;border:8px solid #111;border-radius:40px;box-shadow:10px 10px 0 #111;transform:rotate(-2deg)}.st i{background:#DD352A}
    .ser{border:5px solid #111;box-shadow:6px 6px 0 #111}.num{border:5px solid #111;box-shadow:6px 6px 0 #111}`,
    deco: `<div class="ht"></div><div class="fr"></div>`, xc: '#fff' },
  gps: { acc: '#5dff8f', css: `.bg{filter:brightness(.95) saturate(1.1)}
    .st{background:#0e6b3a;border:6px solid #fff;border-radius:14px;transform:none;box-shadow:0 14px 30px rgba(0,0,0,.5)}.st i{background:#DD352A}
    .deco .rt{position:absolute;left:0;top:0;width:1080px;height:1920px}
    .deco .sb{position:absolute;left:90px;right:90px;top:150px;height:96px;border-radius:48px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4);display:flex;align-items:center;padding:0 40px;gap:20px;direction:rtl;font-weight:700;font-size:40px;color:#5a6090;white-space:nowrap}
    .deco .sb u{width:30px;height:30px;border-radius:50%;background:#DD352A;flex:none;text-decoration:none}`,
    deco: `<svg class="rt" viewBox="0 0 1080 1920"><path d="M-20 1700 C200 1500 300 1650 520 1460 S900 1300 1120 1380" fill="none" stroke="#5dff8f" stroke-width="16" stroke-dasharray="40 26" opacity=".55"/><g transform="translate(910 760)"><path d="M0 0 C-40 -60 -60 -90 -60 -120 A60 60 0 0 1 60 -120 C60 -90 40 -60 0 0Z" fill="#DD352A" stroke="#fff" stroke-width="8"/><circle cy="-120" r="22" fill="#fff"/></g></svg><div class="sb tx"><u></u>إسعافات لدغة التعبان</div>`, xc: '#DD352A' },
  pixel: { acc: '#ffd23f', css: `.bg{image-rendering:pixelated}
    .h{font-family:Cairo;text-shadow:8px 8px 0 #000,-4px -4px 0 #262A5C}
    .st{border-radius:0;transform:none;box-shadow:8px 8px 0 #000;border:6px solid #fff}.st i{border-radius:0}
    .ser,.num{border-radius:0;box-shadow:6px 6px 0 #000}
    .deco .hud{position:absolute;left:70px;right:70px;top:130px;display:flex;justify-content:space-between;align-items:center;direction:ltr}
    .deco .hp{display:flex;gap:8px}.deco .hp i{width:46px;height:40px;background:#DD352A;box-shadow:4px 4px 0 #000}.deco .hp i.e{background:#3a3f6e}
    .deco .sc{font-family:'DejaVu Sans Mono',monospace;font-weight:700;font-size:46px;color:#ffd23f;text-shadow:4px 4px 0 #000}`,
    deco: `<div class="hud"><div class="hp"><i></i><i class="e"></i><i class="e"></i></div><div class="sc">1UP 000120</div></div>`, pix: true },
  calendar: { acc: '#DD352A', css: `.sh{background:linear-gradient(180deg,rgba(246,244,239,0) 0%,rgba(246,244,239,0) 40%,rgba(246,244,239,.85) 56%,#f3f1ec 70%)}
    .h{font-family:Marhey;font-weight:700;color:#262A5C;text-shadow:none;line-height:1.35}
    .lg span{color:#262A5C}.lg img{border-color:#262A5C}
    .st{background:#fff27a;color:#262A5C;border-radius:4px;box-shadow:0 18px 30px rgba(0,0,0,.25);font-family:Marhey;font-weight:700}.st i{background:#DD352A}
    .deco .cal{position:absolute;left:70px;top:30px;width:240px;height:240px;background:#fff;border-radius:14px;box-shadow:0 20px 40px rgba(38,42,92,.35);overflow:hidden}
    .deco .cal b{display:block;height:64px;background:#DD352A;color:#fff;font-weight:900;font-size:36px;text-align:center;line-height:60px}
    .deco .cal span{display:block;text-align:center;font-weight:900;font-size:120px;line-height:170px;color:#262A5C}`,
    deco: `<div class="cal tx"><b>شهرين</b><span>60</span></div>`, xc: '#fff' },
  cinema: { acc: '#ff8a3c', css: `.bg{filter:brightness(1.5) contrast(1.1) saturate(1.15);transform:translateY(-430px) scale(1.3);transform-origin:50% 100%}
    .sh{background:linear-gradient(180deg,rgba(10,12,36,.2) 0%,rgba(10,12,36,0) 40%,rgba(10,12,36,.5) 56%,rgba(10,12,36,.92) 74%,#0a0c24 100%)}
    .h{font-family:Messiri;font-weight:700;line-height:1.35;text-shadow:0 0 40px rgba(255,120,40,.45),0 8px 30px #000}
    .st{background:transparent;border:4px solid #ff8a3c;color:#fff;transform:none;box-shadow:none;border-radius:6px;font-family:Messiri;font-weight:700}.st i{background:#ff8a3c}
    .deco .lb1,.deco .lb2{position:absolute;left:0;right:0;height:170px;background:#000}.deco .lb1{top:0}.deco .lb2{bottom:0}
    .deco .gr{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,transparent 40%,rgba(0,0,0,.6))}`,
    deco: `<div class="gr"></div><div class="lb1"></div><div class="lb2"></div>`, xc: '#fff' },
  chem: { acc: '#c6ff3d', css: `.sh{background:linear-gradient(180deg,rgba(20,26,58,.3) 0%,rgba(20,26,58,0) 30%,rgba(20,26,58,.7) 50%,#1d2350 70%)}
    .h{font-family:ReemKufi;font-weight:700;line-height:1.4;text-shadow:0 0 2px #fff,0 0 30px rgba(255,255,255,.25)}
    .h b{text-shadow:0 0 30px rgba(198,255,61,.6)}
    .st{background:#1d2350;border:5px dashed #c6ff3d;color:#c6ff3d;transform:rotate(-2deg);box-shadow:none;font-family:ReemKufi}.st i{background:#c6ff3d}
    .deco .tile{position:absolute;width:170px;height:190px;border:6px solid #c6ff3d;background:rgba(29,35,80,.85);color:#c6ff3d;text-align:center;direction:ltr}
    .deco .tile b{display:block;font-family:Cairo;font-weight:900;font-size:96px;line-height:130px}.deco .tile span{font-family:Cairo;font-size:30px;font-weight:700}`,
    deco: `<div class="tile tx" style="left:80px;top:120px;transform:rotate(-6deg)"><b>Cl</b><span>17</span></div><div class="tile tx" style="right:80px;top:150px;transform:rotate(5deg)"><b>NH₃</b><span>gas</span></div>`, xc: '#1d2350' },
  split: { acc: '#ffffff', css: `.deco .hr{position:absolute;left:540px;right:0;top:0;bottom:0;background:linear-gradient(180deg,rgba(221,53,42,.35),rgba(140,20,14,.55))}
    .deco .hl{position:absolute;left:0;right:540px;top:0;bottom:0;background:linear-gradient(180deg,rgba(38,42,92,.35),rgba(20,23,60,.6))}
    .deco .dv{position:absolute;left:533px;top:0;height:1080px;width:14px;background:linear-gradient(180deg,#fff 85%,transparent);box-shadow:0 0 30px rgba(0,0,0,.5)}
    .deco .pill{position:absolute;top:130px;display:flex;align-items:center;gap:12px;background:#fff;border-radius:50px;padding:4px 30px 10px 14px;font-family:Changa;font-weight:800;font-size:48px;white-space:nowrap;direction:rtl}
    .deco .pill i{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center}.deco .pill i svg{width:36px;height:36px}
    .h{font-family:Changa;font-weight:800}.h b{color:#fff;background:#DD352A;padding:0 24px;border-radius:20px;text-shadow:none}
    .st{transform:none;font-family:Changa;font-weight:800}`,
    deco: `<div class="hl"></div><div class="hr"></div><div class="dv"></div><div class="pill tx" style="right:90px;color:#DD352A"><i style="background:#DD352A">${'X'}</i>الغلط</div><div class="pill tx" style="left:90px;color:#262A5C"><i style="background:#262A5C">${'V'}</i>الصح</div>`, xc: '#DD352A' },
  circuit: { acc: '#5ff1ff', css: `.bg{filter:saturate(1.2)}
    .h{font-family:Cairo;font-weight:900;line-height:1.3;text-shadow:0 0 6px #5ff1ff,0 0 20px #5ff1ff,0 0 44px #2a8cff}
    .h b{color:#fff;text-shadow:0 0 6px #ff4b3e,0 0 20px #ff4b3e,0 0 44px #ff4b3e}
    .st{background:rgba(4,6,24,.8);border:4px solid #ff4b3e;box-shadow:0 0 30px rgba(255,75,62,.6),inset 0 0 20px rgba(255,75,62,.3);transform:none;font-family:Cairo;font-weight:900;text-shadow:0 0 14px #ff4b3e}.st i{background:#ff4b3e}
    .deco .gd{position:absolute;inset:0;background-image:linear-gradient(rgba(95,241,255,.08) 2px,transparent 2px),linear-gradient(90deg,rgba(95,241,255,.08) 2px,transparent 2px);background-size:60px 60px}
    .deco svg{position:absolute;left:0;top:0}`,
    deco: `<div class="gd"></div><svg width="1080" height="1920"><g fill="none" stroke="#5ff1ff" stroke-width="8" stroke-linecap="round" style="filter:drop-shadow(0 0 10px #5ff1ff)"><path d="M40 1250 H200 V1660 H880 V1250 H1040"/><path d="M80 120 H360 M720 120 H1000"/></g><path d="M540 60 L500 140 H540 L515 210 L590 120 H548 L575 60Z" fill="#ffd84a" style="filter:drop-shadow(0 0 12px #ffd84a)"/></svg>`, xc: '#fff' },
  casefile: { acc: '#ffd23f', css: `body{background:#8b5d39}
    .bg{left:110px;right:110px;top:130px;bottom:auto;height:820px;border:22px solid #f7f5ef;border-bottom-width:60px;box-shadow:0 30px 60px rgba(0,0,0,.5);transform:rotate(-3deg)}
    .sh{background:radial-gradient(circle at 50% 30%,transparent 40%,rgba(0,0,0,.45));}
    .deco .ck{position:absolute;inset:0;background:#8b5d39;background-image:radial-gradient(rgba(60,34,16,.35) 2px,transparent 3px),radial-gradient(rgba(190,140,90,.35) 2px,transparent 3px);background-size:23px 19px,31px 29px;box-shadow:inset 0 0 0 26px #3d2614,inset 0 0 220px rgba(0,0,0,.5)}
    .deco .pin{position:absolute;left:518px;top:120px;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a80,#DD352A 45%,#7a120c);box-shadow:0 8px 10px rgba(0,0,0,.45)}
    .deco .str{position:absolute;left:0;top:0}
    .h{text-shadow:0 8px 0 rgba(0,0,0,.45),0 10px 40px rgba(0,0,0,.6)}
    .st{background:transparent;color:#ffe3df;border:10px double #ff5a4e;font-family:Cairo;transform:rotate(-4deg);box-shadow:none;background:rgba(60,10,6,.55)}.st i{background:#ff5a4e}`,
    deco: `<div class="ck"></div>`, under: true, post: `<div class="deco"><div class="pin"></div></div>`, xc: '#fff' },
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const bad = {};
  for (const c of C) {
    const T = TH[c.th]; const h = c.h.split('|').map(l => l.replace(/\*(.+?)\*/g, '<b>$1</b>')).join('<br>');
    const deco = T.deco.replace("${'X'}", X('#fff')).replace("<i style=\"background:#262A5C\">V</i>", `<i style="background:#262A5C"><svg viewBox="0 0 40 40"><path d="M8 21 L17 30 L32 11" stroke="#fff" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`).replace('<i style="background:#DD352A">X</i>', `<i style="background:#DD352A">${X('#fff')}</i>`);
    let bg = `file://${ROOT}/html/cbg/${c.n}.png`;
    if (T.pix) { // real pixel look: downscale then nearest-neighbour upscale
      const p = `${ROOT}/html/cbg/${c.n}-px.png`; require('child_process').execSync(`ffmpeg -y -loglevel error -i ${ROOT}/images/${c.n}-00.png -vf "scale=176:-1:flags=area,scale=1508:-1:flags=neighbor" ${p}`); bg = 'file://' + p; }
    const html = `<html><head><style>${BASE}${T.css}</style></head><body style="--acc:${T.acc}">
      ${T.under ? `<div class="deco">${deco}</div>` : ''}<div class="bg" style="background-image:url(${bg})"></div><div class="sh"></div>${T.under ? T.post : `<div class="deco">${deco}</div>`}
      <div class="col"><div class="topr"><div class="ser">غلط بنعمله كلنا</div><div class="num">#${c.n}</div></div><div class="sp"></div>
      <div class="h">${h}</div><div class="st"><i>${X(T.xc || '#DD352A')}</i>${c.s}</div><div class="lg"><img src="file://${ROOT}/logo.jpg"><span>معمل امتياز للتحاليل الطبية</span></div></div></body></html>`;
    fs.writeFileSync(`${ROOT}/html/cover_run.html`, html); await pg.goto(`file://${ROOT}/html/cover_run.html`); await pg.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready; });
    await pg.evaluate(() => { const h = document.querySelector('.h'); let s = 132; h.style.fontSize = s + 'px'; while ((h.scrollWidth > 950 || h.offsetHeight > 500) && s > 60) { s -= 4; h.style.fontSize = s + 'px'; }
      const st = document.querySelector('.st'); let f = 58; while (st.scrollWidth > 940 && f > 34) { f -= 2; st.style.fontSize = f + 'px'; } });
    const r = await pg.evaluate(() => { const o = []; const els = [...document.querySelectorAll('.ser,.num,.h,.st,.lg,.tx')]; const R = els.map(e => e.getBoundingClientRect());
      R.forEach((a, i) => { const core = els[i].closest('.col'); if (core && (a.left < 40 || a.right > 1040 || a.top < 285 || a.bottom > 1635)) o.push('OUT ' + els[i].className); if (!core && (a.left < 24 || a.right > 1056 || a.top < 24 || a.bottom > 1896)) o.push('OUT ' + els[i].className); });
      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { if (els[i].contains(els[j]) || els[j].contains(els[i])) continue; const a = R[i], q = R[j]; if (Math.min(a.right, q.right) - Math.max(a.left, q.left) > 4 && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 4) o.push('HIT ' + els[i].className + '|' + els[j].className); } return o; });
    if (r.length) bad[c.n] = r;
    await pg.screenshot({ path: `${ROOT}/covers/C${c.n}-cover.png` });
  }
  console.log(Object.keys(bad).length ? JSON.stringify(bad) : 'COVERS OK, NO TEXT COLLISIONS'); await b.close();
})();
