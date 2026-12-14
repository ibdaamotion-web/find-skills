// node frame.js <scene> <t> <out.png>  — render a single full-res frame
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'); const [name, t, out] = process.argv.slice(2);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url)), (e, d) => { r.writeHead(e ? 404 : 200); r.end(d); }));
(async () => { await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(`http://localhost:${srv.address().port}/mg/engine.html`); await p.evaluate(() => window.ready);
  const png = await p.evaluate(([n, t]) => { renderFrame(n, +t); return document.getElementById('c').toDataURL('image/png'); }, [name, t]);
  fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64')); await b.close(); srv.close(); })();
