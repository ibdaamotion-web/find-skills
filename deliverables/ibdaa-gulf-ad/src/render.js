// usage: node render.js stills t1,t2,... outdir   |   node render.js video out.mp4 [workers]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, 'index.html');
const FPS = 30;
async function open() {
  const b = await chromium.launch({ args: ['--disable-web-security', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await p.goto(URL); await p.evaluate(() => window.READY);
  return { b, p };
}
(async () => {
  const mode = process.argv[2];
  if (mode === 'stills') {
    const { b, p } = await open(); const out = process.argv[4]; fs.mkdirSync(out, { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) {
      const hits = await p.evaluate(t => { seek(t); return textCheck(); }, t);
      await p.screenshot({ path: `${out}/t${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 85 });
      if (hits.length) console.log(t, JSON.stringify(hits));
    }
    await b.close(); return;
  }
  if (mode === 'cues') { const { b, p } = await open(); fs.writeFileSync(process.argv[3], JSON.stringify(await p.evaluate(() => CUES))); await b.close(); return; }
  if (mode === 'check') { // text collision sweep
    const { b, p } = await open(); const dur = await p.evaluate(() => DURATION); let n = 0;
    for (let t = 0; t < dur; t += 0.2) { const h = await p.evaluate(t => { seek(t); return textCheck(); }, t); if (h.length) { n++; console.log(t.toFixed(1), JSON.stringify(h)); } }
    console.log('frames with hits:', n); await b.close(); return;
  }
  const out = process.argv[3], W = +(process.argv[4] || 4);
  const dur = 117.0, N = Math.round(dur * FPS), per = Math.ceil(N / W);
  const parts = [];
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const s = w * per, e = Math.min(N, s + per); const part = `${out}.part${w}.mp4`; parts.push(part);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    const { b, p } = await open();
    for (let f = s; f < e; f++) {
      await p.evaluate(t => seek(t), f / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - s) % 150 === 0) console.log(`w${w} ${f - s}/${e - s}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  }));
  parts.sort(); fs.writeFileSync(`${out}.txt`, parts.map(p => `file '${path.resolve(p)}'`).join('\n'));
  console.log('parts done');
})();
