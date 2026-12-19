// Render all frames headless and pipe to ffmpeg -> out/video_noaudio.mp4
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'noise=alls=5:allf=t', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', root + '/out/video_noaudio.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + root + '/index.html'); await p.evaluate(() => document.fonts.ready);
  const total = Math.round(55 * 30); let bad = 0;
  for (let f = 0; f < total; f++) {
    const t = f / 30;
    await p.evaluate(t => render(t), t);
    await p.evaluate(() => Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; }))));
    if (f % 15 === 0) { const h = await p.evaluate(() => textCheck()); if (h.length) { bad++; console.log('TEXT', t.toFixed(2), h.join(' ; ')); } }
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log('frame', f, '/', total);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done, text issues:', bad);
})();
