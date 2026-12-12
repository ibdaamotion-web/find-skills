const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + path.join(__dirname, 'cover.html')); await pg.evaluate(() => document.fonts.ready); await pg.evaluate(() => window.imgsReady); await pg.waitForTimeout(800);
  const errs = await pg.evaluate(() => renderCover()); console.log('collisions:', JSON.stringify(errs));
  await pg.screenshot({ path: path.join(__dirname, '..', 'kuwait_teaser_cover.png') });
  await pg.screenshot({ path: path.join(__dirname, '..', 'kuwait_teaser_cover_4x5_preview.png'), clip: { x: 0, y: 285, width: 1080, height: 1350 } });
  await b.close(); })();
