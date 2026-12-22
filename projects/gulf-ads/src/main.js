import { Stage, W, H, clamp } from './engine.js';
import * as films from './films.js';
import { cover } from './cover.js';
window.cover = async id => { const l = new Image(); l.src = '/assets/logo-mark.svg'; await l.decode(); return cover(id, window.F, window.st, l); };
window.boot = async id => {
  await Promise.all([600, 800, 900].map(async w => { const f = new FontFace('Alex', `url(/assets/Alexandria-${w}.ttf)`, { weight: String(w) }); await f.load(); document.fonts.add(f); }));
  const st = window.st = new Stage(); const F = window.F = await films[id](st); window.dur = F.dur; window.sfx = F.sfx;
  const one = async t => { st.t = t; st.g.setTransform(1, 0, 0, 1, 0, 0); st.g.globalAlpha = 1; st.dry = true; F.draw(t); await st.sync(); st.dry = false; st.boxes = []; st.g.setTransform(1, 0, 0, 1, 0, 0); F.draw(t); };
  // motion blur: average k sub-frames inside the windows a film marks as fast
  window.frame = async (t, q = 0.93, blur = true) => {
    st.boxes = []; const w = blur && (F.blur || []).find(b => t >= b[0] && t < b[1]); let src = st.cv;
    if (w) { const k = w[2] || 4; for (let i = 0; i < k; i++) { await one(Math.max(0, t + (i / k - 0.5) * 0.6 / 30)); st.ag.globalAlpha = 1 / (i + 1); st.ag.drawImage(st.cv, 0, 0); } src = st.acc; } else await one(t);
    return src.toDataURL('image/jpeg', q).slice(23);
  };
  return { dur: F.dur, sfx: F.sfx };
};
