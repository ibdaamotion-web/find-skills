const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
 await p.goto('file://' + path.resolve(__dirname, 'cover.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
 const hits = await p.evaluate(() => { const els = [...document.querySelectorAll('.txt')]; const rs = els.map(e => { const r = document.createRange(); r.selectNodeContents(e); return { e, r: r.getBoundingClientRect() }; }); const h = [];
  rs.forEach((a, i) => { const r = a.r; if (r.left < 40 || r.right > 1040 || r.top < 40 || r.bottom > 1880) h.push(['out', a.e.textContent, r.left, r.top, r.right, r.bottom]);
   rs.slice(i + 1).forEach(b => { if (a.e.contains(b.e) || b.e.contains(a.e)) return; const ix = Math.min(r.right, b.r.right) - Math.max(r.left, b.r.left), iy = Math.min(r.bottom, b.r.bottom) - Math.max(r.top, b.r.top); if (ix > 0 && iy > 0) h.push(['overlap', a.e.textContent, b.e.textContent]); }); });
  const st = document.querySelector('.cta').getBoundingClientRect(); h.push(['cta bottom', st.bottom]); return h; });
 console.log(JSON.stringify(hits)); await p.screenshot({ path: process.argv[2] }); await b.close(); })();
