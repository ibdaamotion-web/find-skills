import { cam, ground, C, THREE } from './engine.js';
import * as M from './models.js';
export async function test(st) {
  const s = st.scene(), end = new M.EndCard(st, 5); ground(s, -2.3);
  const a = M.text3d('وقّف!', 3, C.orange), b = M.text3d('الرياض', 2, C.teal), c = M.burger(1), d = M.cup(0.9), e = M.perfume(), f = M.box3d(1.4, 1.5, 1.4); 
  a.position.set(0, 3.6, 0); b.position.set(0, 1, 0); c.position.set(-1.8, -2.3, 0); d.position.set(0, -2.3, 0); e.position.set(1.8, -2.3, 0); e.scale.setScalar(0.6); f.position.set(-1.8, -5, 1); const p = M.palm(1.2), r = M.rocket(), m = M.I.mega(); p.position.set(0, -5, 1); r.position.set(1.8, -4, 1); m.position.set(0, -6, 1.2); s.add(a, b, c, d, e, f, p, r, m); window.S = s; window.Q = { a, THREE, st };
  return { dur: 10, sfx: [], draw(t) { if (t >= 5) return end.draw(t); st.bg(C.cream); s.children.forEach(o => { if (o.isGroup || o === a || o === b) o.rotation.y = 0.35; }); cam(s, [0, 1.2, 19], [0, -1.2, 0]); st.draw3d(s); } };
}
