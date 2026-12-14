// Render motion-graphics scenes from engine.html to video.
// usage: node render.js [--stills] [sceneName ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(__dirname, 'out'), FPS = 30;
const args = process.argv.slice(2), STILLS = args.includes('--stills'), only = args.filter(a => !a.startsWith('--'));
const MIME = { '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.js': 'text/javascript' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });

(async () => {
  await new Promise(r => server.listen(0, r)); const port = server.address().port;
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(`http://localhost:${port}/mg/engine.html`); await page.evaluate(() => window.ready);
  const scenes = await page.evaluate(() => window.SCENES);
  const names = only.length ? only : Object.keys(scenes);
  const report = {};
  for (const name of names) {
    const { dur, alpha } = scenes[name], N = Math.round(dur * FPS), issues = new Set();
    if (STILLS) { // 6 key frames -> one contact strip
      const ts = [.15, .3, .45, .6, .75, .95].map(k => k * dur), files = [];
      for (const [i, t] of ts.entries()) { await page.evaluate(([n, t]) => renderFrame(n, t), [name, t]); (await page.evaluate(() => checkBoxes())).forEach(x => issues.add(x));
        const f = path.join(OUT, 'stills', `${name}_${i}.png`); fs.writeFileSync(f, Buffer.from((await page.evaluate(() => document.getElementById('c').toDataURL('image/png'))).split(',')[1], 'base64')); files.push(f); }
      await run('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=360:640,format=rgba,pad=360:640:0:0:#303030[a${i}];[a${i}]format=rgb24[b${i}]`).join(';') + ';' + files.map((_, i) => `[b${i}]`).join('') + `hstack=${files.length}`, path.join(OUT, 'stills', `${name}_strip.jpg`)]);
      files.forEach(f => fs.unlinkSync(f));
    } else {
      const outFile = path.join(OUT, name + (alpha ? '.mov' : '.mp4'));
      const enc = alpha ? ['-c:v', 'png', '-pix_fmt', 'rgba'] : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', ...enc, '-r', String(FPS), outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = 0; f < N; f++) {
        const png = await page.evaluate(([n, t]) => { renderFrame(n, t); return document.getElementById('c').toDataURL('image/png'); }, [name, f / FPS]);
        if (f % 5 === 0) (await page.evaluate(() => checkBoxes())).forEach(x => issues.add(x));
        if (!ff.stdin.write(Buffer.from(png.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
      if (alpha) await run('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', path.join(ROOT, 'assets/poster_story.jpg'), '-i', outFile, '-filter_complex', '[0]scale=1080:1920,boxblur=18,eq=brightness=-0.15[bg];[bg][1]overlay=shortest=1,format=yuv420p', '-r', String(FPS), '-c:v', 'libx264', '-crf', '20', path.join(OUT, 'preview', name + '_preview.mp4')].map(String));
    }
    report[name] = [...issues]; console.log(name, issues.size ? `TEXT ISSUES: ${[...issues].join(' | ')}` : 'text check OK');
  }
  fs.writeFileSync(path.join(OUT, STILLS ? 'stills/text-check.json' : 'text-check.json'), JSON.stringify(report, null, 1));
  await browser.close(); server.close();
})();
function run(cmd, a) { return new Promise((res, rej) => { const p = spawn(cmd, a, { stdio: 'inherit' }); p.on('close', c => c ? rej(new Error(cmd + ' failed')) : res()); }); }
