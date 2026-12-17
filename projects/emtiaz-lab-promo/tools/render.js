// Deterministic frame renderer for build/index.html (window.renderAt(t)).
// node tools/render.js stills <outdir> 0.8,3.9,...      -> JPEG stills
// node tools/render.js qc <out.json> [fps=6]            -> layout boxes + overlap report
// node tools/render.js sfx <out.json>                   -> SFX cue sheet + timing table
// node tools/render.js video <out.mp4> <f0> <f1>        -> frames [f0,f1) to H.264
// node tools/render.js full <out.mp4> [workers=3]       -> whole film, parallel segments
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../build');
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'timeline.json'), 'utf8'));
const FPS = TL.fps, NF = Math.round(TL.dur * FPS);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };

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
async function open() {
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.error('[page]', m.text().slice(0, 300)); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await page.waitForFunction(() => window.READY || window.ERR, null, { timeout: 300000, polling: 250 });
  const err = await page.evaluate(() => window.ERR);
  if (err) throw new Error('scene: ' + err);
  return { srv, browser, page, close: async () => { await browser.close(); srv.close(); } };
}
async function shot(page, t, q = 93) { await page.evaluate(t => window.renderAt(t), t); return page.screenshot({ type: 'jpeg', quality: q }); }
function ffmpegOut(out) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-g', String(FPS * 2), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  return { ff, done };
}
const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) > 0 && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 3 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 3;

(async () => {
  const [mode, out, a3, a4] = process.argv.slice(2);
  if (mode === 'full') {
    const N = +(a3 || 3), segs = [], dir = path.dirname(path.resolve(out)), t0 = Date.now();
    const jobs = Array.from({ length: N }, (_, i) => { const f0 = Math.round(i * NF / N), f1 = Math.round((i + 1) * NF / N), seg = path.join(dir, `seg_${i}.mp4`); segs.push(seg);
      return new Promise((res, rej) => { const p = spawn(process.execPath, [__filename, 'video', seg, String(f0), String(f1)], { stdio: 'inherit' }); p.on('close', c => c === 0 ? res() : rej(new Error('worker ' + i))); }); });
    await Promise.all(jobs);
    const list = path.join(dir, 'segs.txt'); fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => c === 0 ? res() : rej(new Error('concat'))));
    segs.forEach(s => fs.unlinkSync(s)); fs.unlinkSync(list);
    console.log(`full: ${NF} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`); return;
  }
  const R = await open();
  try {
    if (mode === 'stills') {
      fs.mkdirSync(out, { recursive: true });
      for (const t of a3.split(',').map(Number)) { const t0 = Date.now(); fs.writeFileSync(path.join(out, `f_${t.toFixed(2)}.jpg`), await shot(R.page, t, 92)); console.log(`t=${t} ${Date.now() - t0}ms`); }
    } else if (mode === 'sfx') {
      fs.writeFileSync(out, JSON.stringify(await R.page.evaluate(() => ({ T: window.T, SFX: window.SFX })), null, 1)); console.log('sfx cues written');
    } else if (mode === 'qc') {
      const step = 1 / +(a3 || 6), hits = [], frames = [];
      for (let t = 0; t < TL.dur; t += step) {
        const boxes = await R.page.evaluate(t => { window.renderAt(t); return window.layoutBoxes(); }, t);
        frames.push({ t: +t.toFixed(3), boxes });
        const S = boxes.filter(b => b.settled);
        for (const b of S) if (b.kind === 'text' && (b.y0 < 250 || b.y1 > 1670 || b.x0 < 40 || b.x1 > 1040)) hits.push({ t: +t.toFixed(2), type: 'safe', a: b.id, box: [b.x0, b.y0, b.x1, b.y1].map(Math.round) });
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
          const A = S[i], B = S[j]; if (A.kind === 'decor' && B.kind === 'decor') continue; if (A.kind === 'phone' && B.kind === 'phone') continue;
          if (ov(A, B)) hits.push({ t: +t.toFixed(2), type: 'overlap', a: A.id, b: B.id });
        }
      }
      const groups = {};
      for (const h of hits) { const k = h.type + '|' + h.a + '|' + (h.b || ''); (groups[k] = groups[k] || []).push(h.t); }
      const rep = Object.entries(groups).map(([k, ts]) => `${k}  t=${ts[0]}..${ts[ts.length - 1]} (${ts.length})`);
      fs.writeFileSync(out, JSON.stringify({ hits, frames }, null, 0));
      console.log(rep.length ? rep.join('\n') : 'QC: no collisions'); console.log(`frames checked: ${frames.length}`);
    } else if (mode === 'video') {
      const f0 = +a3, f1 = +a4, { ff, done } = ffmpegOut(out), t0 = Date.now();
      for (let f = f0; f < f1; f++) {
        const buf = await shot(R.page, f / FPS, 94);
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if ((f - f0) % 60 === 0) console.log(`[${path.basename(out)}] ${f - f0}/${f1 - f0} ${((Date.now() - t0) / Math.max(1, f - f0)).toFixed(0)}ms/f`);
      }
      ff.stdin.end(); await done;
    } else throw new Error('mode?');
  } finally { await R.close(); }
})().catch(e => { console.error(e.stack || e); process.exit(1); });
