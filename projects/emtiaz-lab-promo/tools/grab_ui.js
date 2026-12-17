// Crop real emtiazlab.com UI elements (DSF 3) + page tiles + section offsets for the 3D phone.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';
const TARGETS = [
  ['feat_accuracy', 'دقة التحاليل'], ['feat_exp', 'خبرة أكثر من 10 سنوات'], ['feat_sci', 'خبرة علمية'], ['feat_care', 'رعاية واهتمام'],
  ['svc_basic', 'التحاليل الأساسية وكيمياء الدم'], ['svc_hormones', 'الهرمونات والمناعة'], ['svc_micro', 'الميكروبيولوجي والمزارع'], ['svc_family', 'رعاية الأسرة والفحوصات الدورية'],
  ['spc_cyto', 'الأنسجة والخلايا'], ['spc_fluids', 'سوائل الجسم'], ['spc_drugs', 'المخدرات والأدوية'],
  ['doc_b1', 'خبرة أكثر من 10 سنوات', '#director'], ['doc_b2', 'دراسات عليا في الكيمياء الحيوية', '#director'], ['doc_b3', 'دراسات عليا في الميكروبيولوجي', '#director'],
  ['guide_card', 'الدليل الطبي للتحاليل', null, 'استكشف الدليل الطبي'],
  ['pkg_1', 'باقة الفحص الشامل', '#packages'], ['pkg_2', 'باقة فحوصات ما قبل الزواج', '#packages'], ['pkg_3', 'باقة المرأة الحامل', '#packages'],
  ['step_1', 'اتصل بالمعمل أو تواصل عبر WhatsApp'], ['step_2', 'تحديد الموعد المناسب'], ['step_3', 'سحب العينة من المنزل', '#home-collection'], ['step_4', 'نقل العينة للمعمل وفق الإجراءات المناسبة'],
  ['orphans', 'تحاليل الأطفال الأيتام مجانًا'], ['contact_card', 'الهاتف / واتساب'],
];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: UA, locale: 'ar-EG' });
  const page = await ctx.newPage();
  await page.goto('https://emtiazlab.com/', { waitUntil: 'networkidle', timeout: 60000 });
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 300) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(150); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1000);
  const meta = { page: {}, items: {} };
  meta.page.sections = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[id]')].filter(e => e.offsetHeight > 150).map(e => [e.id, Math.round(e.getBoundingClientRect().top + scrollY)])));
  meta.page.height = await page.evaluate(() => document.documentElement.scrollHeight);
  meta.page.headerH = await page.evaluate(() => { const h = document.querySelector('header'); return h ? Math.round(h.getBoundingClientRect().height) : 0; });
  await page.screenshot({ path: `${OUT}/page_home.png`, fullPage: true });
  // hide fixed/sticky things for clean crops
  await page.evaluate(() => { for (const e of document.querySelectorAll('*')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; } });
  for (const [key, text, scope, alt] of TARGETS) {
    const box = await page.evaluate(([text, scope, alt]) => {
      const root = scope ? document.querySelector(scope) : document.body;
      if (!root) return null;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node, hit = null;
      while ((node = walker.nextNode())) { if (node.textContent.trim() === text) { hit = node.parentElement; break; } }
      if (!hit) { walker.currentNode = root; while ((node = walker.nextNode())) { if (node.textContent.includes(text)) { hit = node.parentElement; break; } } }
      if (!hit) return null;
      let el = hit;
      const isCard = e => { const s = getComputedStyle(e); const r = parseFloat(s.borderTopLeftRadius) || 0; const bg = s.backgroundColor; const hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; const w = e.getBoundingClientRect().width; return (hasBg || s.borderTopWidth !== '0px' || s.backgroundImage !== 'none') && r >= 8 && w < innerWidth - 8; };
      while (el && el !== root && !isCard(el)) el = el.parentElement;
      if (!el || el === root) return null;
      if (alt) { const a = [...el.querySelectorAll('*')].some(x => x.textContent.includes(alt)); if (!a && el.parentElement) {} }
      el.setAttribute('data-grab', '1');
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, bg: getComputedStyle(el).backgroundColor };
    }, [text, scope || null, alt || null]);
    if (!box) { console.log('MISS', key); continue; }
    const el = await page.$('[data-grab="1"]');
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
    await el.screenshot({ path: `${OUT}/${key}.png`, animations: 'disabled' });
    await page.evaluate(() => document.querySelector('[data-grab="1"]').removeAttribute('data-grab'));
    meta.items[key] = box; console.log('ok', key, Math.round(box.w) + 'x' + Math.round(box.h), 'r=' + box.radius);
  }
  // hero pieces: logo card + buttons
  for (const [key, sel] of [['hero_logo', 'section#home img'], ['btn_call', 'section#home a[href^="tel"]'], ['btn_whatsapp', 'section#home a[href*="wa.me"]']]) {
    const el = await page.$(sel);
    if (!el) { console.log('MISS', key); continue; }
    let target = el;
    if (key === 'hero_logo') target = await el.evaluateHandle(e => { let p = e; for (let i = 0; i < 4 && p.parentElement; i++) { p = p.parentElement; if (parseFloat(getComputedStyle(p).borderTopLeftRadius) >= 16) return p; } return e; });
    await target.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    await target.screenshot({ path: `${OUT}/${key}.png`, animations: 'disabled' });
    const b = await target.evaluate(e => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, radius: parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0 }; });
    meta.items[key] = b; console.log('ok', key, Math.round(b.w) + 'x' + Math.round(b.h), 'r=' + b.radius);
  }
  // social icons row (footer)
  const soc = await page.$('footer a[href*="facebook"]');
  if (soc) { const row = await soc.evaluateHandle(e => e.parentElement); await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await row.screenshot({ path: `${OUT}/social.png` }); console.log('ok social'); }
  // medical guide page
  await page.goto('https://emtiazlab.com/medical-guide', { waitUntil: 'networkidle', timeout: 60000 });
  for (let y = 0; y < 9000; y += 400) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/page_guide.png`, fullPage: true });
  meta.guideHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1));
  console.log('sections', JSON.stringify(meta.page.sections), 'height', meta.page.height, 'header', meta.page.headerH);
  await browser.close();
})();
