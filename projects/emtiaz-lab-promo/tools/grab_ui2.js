const { chromium } = require('playwright');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ar-EG',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  await page.goto('https://emtiazlab.com/', { waitUntil: 'networkidle', timeout: 60000 });
  for (let y = 0; y < 11500; y += 300) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => { for (const e of document.querySelectorAll('*')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; } });
  const info = await page.evaluate(() => {
    const out = {};
    const card = e => { while (e && e !== document.body) { const s = getComputedStyle(e); if ((parseFloat(s.borderTopLeftRadius) || 0) >= 14 && e.getBoundingClientRect().width < innerWidth - 8 && e.getBoundingClientRect().height > 120) return e; e = e.parentElement; } return null; };
    const a = [...document.querySelectorAll('a,button')].find(x => x.textContent.includes('استكشف الدليل الطبي'));
    const g = a && card(a.parentElement); if (g) { g.setAttribute('data-k', 'guide_card'); out.guide = Math.round(g.getBoundingClientRect().top + scrollY); }
    const imgs = [...document.querySelectorAll('img')].map(i => ({ i, alt: i.alt || '', src: i.currentSrc || i.src, top: i.getBoundingClientRect().top + scrollY, w: i.getBoundingClientRect().width }));
    out.imgs = imgs.map(x => `${x.alt.slice(0, 40)}|${x.src.split('/').pop().slice(0, 40)}|${Math.round(x.top)}|${Math.round(x.w)}`);
    const h = [...document.querySelectorAll('h2,h3')].find(x => x.textContent.includes('الأيتام'));
    if (h) { const sec = h.closest('section') || h.parentElement; const im = sec.querySelector('img'); const c = im ? (card(im) || im) : null; if (c) { c.setAttribute('data-k', 'orphans'); out.orphans = Math.round(c.getBoundingClientRect().top + scrollY); } out.orphSec = Math.round(sec.getBoundingClientRect().top + scrollY); }
    const hero = document.querySelector('h1'); if (hero) out.h1 = Math.round(hero.getBoundingClientRect().top + scrollY);
    return out;
  });
  console.log(JSON.stringify(info));
  for (const k of ['guide_card', 'orphans']) {
    const el = await page.$(`[data-k="${k}"]`); if (!el) { console.log('MISS', k); continue; }
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
    await el.screenshot({ path: `${OUT}/${k}.png` }); const bb = await el.boundingBox(); console.log('ok', k, Math.round(bb.width) + 'x' + Math.round(bb.height));
  }
  await b.close();
})();
