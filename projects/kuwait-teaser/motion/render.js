// usage: node render.js stills 4.9,6.5  |  node render.js video out.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const [mode, arg] = process.argv.slice(2);
const DUR = 42.0, FPS = 30;
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + path.join(__dirname, 'index.html'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => window.imgsReady || 0);
  await pg.waitForTimeout(800);
  if (mode === 'stills') {
    for (const t of arg.split(',')) {
      await pg.evaluate(t => render(t), +t);
      await pg.screenshot({ path: path.join(process.env.OUT || '.', `still_${t}.jpg`), type: 'jpeg', quality: 80 });
    }
  } else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.round(DUR * FPS);
    for (let f = 0; f < N; f++) {
      await pg.evaluate(t => render(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
