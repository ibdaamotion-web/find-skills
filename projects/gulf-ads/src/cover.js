// Cover art: a clean film frame + one big title + the agency tag. Everything important sits in y 240-1680 (3:4 grid crop).
import { say, rr, C, W } from './engine.js';
export const COVERS = {
  ksa1: { t: 1.4, y: 1335, size: 150, lines: ['لا *تمرّر*'], plate: C.white },
  ksa2: { t: 5.0, y: 445, size: 140, lines: ['وش داخل', '*العلبة؟*'], halo: C.paper },
  ksa3: { t: 2.3, y: 455, size: 135, lines: ['شارعك', '*يتحرك!*'], plate: C.white },
  uae1: { t: 0.9, y: 385, size: 220, lines: ['شوف *فوق!*'], halo: C.white },
  uae2: { t: 4.45, y: 350, size: 190, lines: ['*فكرة* وحدة بس'], halo: C.paper },
  uae3: { t: 0.9, y: 385, size: 230, lines: ['لا *ترمش!*'], color: C.white, hot: C.ink },
};
export async function cover(id, F, st, logo) {
  const c = COVERS[id]; window.NOCAP = true; await window.frame(c.t, 0.9, false); st.boxes = []; const g = st.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  say(st, 5, { in: 0, out: 10, style: 'pop', maxW: 920, ...c });
  // tag: logo mark + name
  const y = 1590, h = 116, m = 74; g.save(); g.direction = 'rtl'; g.font = '900 54px Alex'; g.textAlign = 'right'; const a = g.measureText('إبداع ').width, w1 = g.measureText('إبداع بيتحرك').width, mw = m * logo.width / logo.height, w = w1 + mw + 120, x = W / 2 + w / 2;
  g.shadowColor = 'rgba(22,21,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 12; rr(g, W / 2 - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = C.white; g.fill(); g.shadowColor = 'transparent';
  g.drawImage(logo, x - 46 - mw, y - m / 2, mw, m); g.fillStyle = C.ink; g.fillText('إبداع ', x - 74 - mw, y + 18); g.fillStyle = C.orange; g.fillText('بيتحرك', x - 74 - mw - a, y + 18); g.restore();
  st.boxes.push({ box: [W / 2 - w / 2, y - h / 2, w, h], id: 'tag', t: 0 }); return { png: st.cv.toDataURL('image/png').slice(22), boxes: st.boxes };
}
