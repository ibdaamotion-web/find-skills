// Render the static Reel cover (build/cover.html) and check its text layout.
// node tools/cover.js [outBase=out/emtiaz_lab_cover] [ss=2]
//   -> outBase.png (1080x1920), outBase.jpg (q95, 4:4:4), outBase_qc.json; prints collision hits
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../build');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { rsp.writeHead(403); return rsp.end(); }
      fs.readFile(f, (err, buf) => {
        if (err) { rsp.writeHead(404); return rsp.end(); }
        rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); rsp.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

// text keeps 10px from everything; cards, decor and the phone screen must not overlap each other
function qc(B) {
  const hits = [], allow = new Set(['url|urltext', 'url|pointer', 'screen|phone']);
  const near = (a, b, m) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > -m && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > -m;
  const solid = new Set(['card+card', 'card+phone', 'card+decor', 'decor+decor', 'decor+phone', 'body+decor']);
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j];
    if (allow.has(a.name + '|' + b.name) || allow.has(b.name + '|' + a.name)) continue;
    const m = (a.kind === 'text' || b.kind === 'text') ? 10 : solid.has([a.kind, b.kind].sort().join('+')) ? 4 : null;
    if (m !== null && near(a, b, m)) hits.push(`${a.name} x ${b.name}`);
  }
  for (const b of B) {
    if (['text', 'card', 'phone', 'body'].includes(b.kind) && (b.x0 < 40 || b.x1 > 1040 || b.y0 < 300 || b.y1 > 1620)) hits.push(`${b.name} outside safe area`);
    if (b.x0 < 0 || b.x1 > 1080 || b.y0 < 0 || b.y1 > 1920) hits.push(`${b.name} outside canvas`);
  }
  return hits;
}

(async () => {
  const out = path.resolve(process.argv[2] || path.join(__dirname, '../out/emtiaz_lab_cover')), ss = +(process.argv[3] || 2);
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: ss });
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.error('[page]', m.text().slice(0, 300)); });
    page.on('pageerror', e => console.error('[pageerror]', e.message));
    await page.goto(`http://127.0.0.1:${srv.address().port}/cover.html?ss=${ss}`);
    await page.waitForFunction(() => window.COVER_READY || window.ERR, null, { timeout: 300000, polling: 250 });
    const err = await page.evaluate(() => window.ERR); if (err) throw new Error(err);
    const boxes = (await page.evaluate(() => window.coverBoxes())).map(b => ({ ...b, x0: Math.round(b.x0), y0: Math.round(b.y0), x1: Math.round(b.x1), y1: Math.round(b.y1) }));
    const hits = qc(boxes);
    const big = out + '@2x.png';
    await page.screenshot({ path: big });
    execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS)
im.save(sys.argv[2]); im.save(sys.argv[3], quality=95, subsampling=0)`, big, out + '.png', out + '.jpg']);
    fs.unlinkSync(big);
    fs.writeFileSync(out + '_qc.json', JSON.stringify({ boxes, hits }, null, 1));
    console.log(boxes.map(b => `${b.name}: ${b.x0},${b.y0} - ${b.x1},${b.y1}`).join('\n'));
    console.log(hits.length ? 'QC HITS:\n' + hits.join('\n') : 'QC: no collisions');
  } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
