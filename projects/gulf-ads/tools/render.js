// node tools/render.js <film> stills 1,2.5,4 out.jpg   |   node tools/render.js <film> video out.mp4 [workers]   |   ... sfx out.json
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execSync } = require('child_process');
const root = path.join(__dirname, '..'), [film, mode, a, b] = process.argv.slice(2), FPS = 30;
require(root + '/node_modules/esbuild').buildSync({ entryPoints: [root + '/src/main.js'], bundle: true, outfile: root + `/out/${film}.bundle.js`, format: 'iife', loader: { '.json': 'json' }, logLevel: 'error' });
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(`<script src="/out/${film}.bundle.js"></script>`); } fs.readFile(path.join(root, path.normalize(u)), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } if (u.endsWith('.svg')) r.setHeader('content-type', 'image/svg+xml'); r.setHeader('cache-control', 'max-age=9999'); r.end(d); }); });
const open = async (br, port) => { const p = await br.newPage(); p.on('console', m => m.type() === 'error' && console.error('PAGE', m.text())); p.on('pageerror', e => console.error('ERR', e.stack.slice(0, 900))); await p.goto(`http://localhost:${port}/`); const m = await p.evaluate(f => boot(f), film); return [p, m]; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (mode === 'sfx') { const [, m] = await open(br, port); fs.writeFileSync(a, JSON.stringify(m)); }
  if (mode === 'cover') { const [p] = await open(br, port), c = await p.evaluate(f => cover(f), film), seen = {}; fs.writeFileSync(a, Buffer.from(c.png, 'base64')); collide(c.boxes.filter(b => b.id !== 'tag'), seen); console.log('cover', film, c.boxes.map(b => b.id + ' ' + b.box.map(Math.round)).join(' | '), Object.keys(seen)); }
  if (mode === 'stills') {
    const [p, m] = await open(br, port), ts = a.includes(':') ? (() => { const [s, e, n] = a.split(':').map(Number); return Array.from({ length: n }, (_, i) => s + (e - s) * i / (n - 1)); })() : a.split(',').map(Number); const dir = fs.mkdtempSync('/tmp/st'), t0 = Date.now(); let i = 0;
    const seen = {}; for (const t of ts) { fs.writeFileSync(`${dir}/${String(i++).padStart(3, '0')}.jpg`, Buffer.from(await p.evaluate(([t, c]) => { window.NOCAP = c; return frame(t, 0.9, false); }, [t, !!process.env.NOCAP]), 'base64')); collide(await p.evaluate(() => st.boxes), seen); }
    console.log(film, 'dur', m.dur, 'ms/frame', Math.round((Date.now() - t0) / ts.length)); Object.keys(seen).forEach(k => console.log('TEXT', k));
    if (ts.length === 1) fs.copyFileSync(`${dir}/000.jpg`, b); else execSync(`montage ${ts.map((t, i) => `-label ${t.toFixed(2)} ${dir}/${String(i).padStart(3, '0')}.jpg`).join(' ')} -tile 8x -geometry 240x+3+3 -background white ${b}`);
  }
  if (mode === 'video') {
    const n = +b || 4, pg = await Promise.all(Array.from({ length: n }, () => open(br, port))), N = Math.round(pg[0][1].dur * FPS), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', a], { stdio: ['pipe', 'inherit', 'inherit'] });
    const buf = new Map(); let next = 0, wr = 0; const seen = {}, t0 = Date.now(), wait = ms => new Promise(r => setTimeout(r, ms));
    await Promise.all(pg.map(async ([p]) => { while (next < N) { const i = next++; while (i - wr > 40) await wait(20); const { d, bx } = await p.evaluate(async t => ({ d: await frame(t), bx: st.boxes }), i / FPS); collide(bx, seen); buf.set(i, Buffer.from(d, 'base64')); while (buf.has(wr)) { const x = buf.get(wr); buf.delete(wr); wr++; if (!ff.stdin.write(x)) await new Promise(r => ff.stdin.once('drain', r)); if (wr % 150 === 0) console.log(film, wr, '/', N, ((Date.now() - t0) / 1000 | 0) + 's'); } } }));
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', film, N, 'frames', ((Date.now() - t0) / 1000 | 0) + 's'); Object.keys(seen).forEach(k => console.log('TEXT', k));
  }
  await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
// automated text check: overlaps and safe margins
function collide(bx, seen) { for (let i = 0; i < bx.length; i++) { const [x, y, w, h] = bx[i].box; if (x < 50 || x + w > 1030 || y < 110 || y + h > 1600) seen[`margin «${bx[i].id}» ${[x, y, w, h].map(Math.round)}`] = 1; for (let j = i + 1; j < bx.length; j++) { const [a, b, c, d] = bx[j].box; if (bx[i].id !== bx[j].id && x < a + c && a < x + w && y < b + d && b < y + h) seen[`overlap «${bx[i].id}» × «${bx[j].id}» @${bx[i].t.toFixed(2)}`] = 1; } } }
