// node tools/stills.js t1 t2 ... -> out/still_<t>.png + text collision report
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const root = path.resolve(__dirname, '..'); fs.mkdirSync(root + '/out', { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + root + '/index.html'); await p.evaluate(() => document.fonts.ready);
  for (const t of process.argv.slice(2).map(Number)) {
    await p.evaluate(t => render(t), t);
    await p.evaluate(() => Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; }))));
    await p.evaluate(t => render(t), t);
    const hits = await p.evaluate(() => textCheck());
    const f = `${root}/out/still_${t.toFixed(2)}.png`; await p.screenshot({ path: f });
    console.log(t, hits.length ? hits.join(' ; ') : 'text OK');
  }
  await b.close();
})();
