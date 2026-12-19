// Deterministic timeline: render(t) sets every element from time t (seconds). No CSS animations.
const DUR = 55.0, FPS = 30;
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  out: p => 1 - Math.pow(1 - p, 3),
  in: p => p * p * p,
  io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => { const c = 1.9, d = c + 1; return 1 + d * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  expo: p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p),
};
const P = (t, a, d, e = E.out) => e(clamp((t - a) / d));          // progress of a tween
const win = (t, a, b, fi = .2, fo = .2) => Math.min(P(t, a, fi, x => x), 1 - P(t, b - fo, fo, x => x)); // scene window
function rnd(seed) { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let r = Math.imul(s ^ s >>> 15, 1 | s); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
function set(el, o, tf) { if (typeof el === 'string') el = $(el); el.style.opacity = o; if (tf !== undefined) el.style.transform = tf; }
function pop(t, a, d = .45) { const p = clamp((t - a) / d); return { o: clamp((t - a) / .12), s: p <= 0 ? .2 : lerp(.2, 1, E.back(p)) }; }

// ---------- Flow footage mapping ----------
const SCENES_FLOW = [
  { a: 0.0,  b: 4.22,  clip: 'F1', ct: t => 1.8 + t * 1.4 },
  { a: 8.9,  b: 13.3,  clip: 'F2', ct: t => 3.6 + (t - 8.9) * .95 },
  { a: 13.3, b: 16.0,  clip: 'F3', ct: t => 2.8 + (t - 13.3) * 1.8 },
  { a: 24.3, b: 31.85, clip: 'F4', ct: t => (t - 24.3) * 1.0 },
  { a: 44.4, b: 48.35, clip: 'F5', ct: t => .6 + (t - 44.4) * 1.0 },
];
function flowAt(t) {
  const s = SCENES_FLOW.find(s => t >= s.a && t < s.b);
  if (!s) return null;
  const ct = clamp(s.ct(t), 0, 7.96);
  return { clip: s.clip, frame: Math.min(192, Math.floor(ct * 24) + 1), scene: s };
}

// ---------- Captions ----------
const W = [ // [wordIndexStart, text, color] using Whisper word starts
];
const T = [0.0,0.9,1.48,2.0,2.62,3.18,3.44,4.18,4.44,4.76,5.06,5.72,6.0,6.54,7.36,7.96,8.16,9.26,9.78,9.94,10.4,10.92,11.64,12.22,12.46,12.58,12.7,13.3,13.6,13.84,14.06,14.66,14.86,15.0,15.14,15.98,16.54,17.06,17.8,18.24,18.62,19.32,19.78,20.08,20.34,20.5,21.4,21.88,22.26,22.68,23.22,23.5,24.34,24.84,25.12,26.0,26.38,26.86,27.44,28.02,28.54,29.06,29.68,29.86,30.32,31.04,31.84,32.58,33.0,33.86,34.34,35.04,35.68,36.22,36.56,37.0,37.38,37.72,38.66,39.14,39.36,39.58,40.34,41.1,41.58,41.7,42.36,42.74,43.16,43.32,44.44,44.76,45.12,45.62,46.58,46.98,47.52,48.34,48.86,49.16,49.54,50.02,50.46,51.02,51.42,52.08,52.7,53.32];
// groups: list of [wordIndex, text, color('', 'r', 'b')]
const G = [
  [[7,'لا'],[8,'تسوّي'],[9,'حساب'],[10,'يديد!','r']],
  [[11,'ولا'],[12,'تتحرك'],[13,'خطوة','r']],
  [[14,'اسمعني'],[15,'زين'],[16,'قبل…']],
  [[17,'تعبان'],[18,'على'],[19,'حسابك'],[20,'سنين']],
  [[21,'وفجأة'],[22,'بضغطة'],[23,'وحدة']],
  [[24,'كل'],[25,'شي'],[26,'راح!','r']],
  [[27,'لا'],[28,'تدري'],[29,'شنو'],[30,'السبب','r']],
  [[31,'ولا'],[32,'من'],[33,'وين'],[34,'تبتدي']],
  [[35,'تيك توك…'],[37,'إنستقرام…']],
  [[38,'واتساب…']],
  [[40,'تقييد،','r'],[41,'حظر','r'],[42,'أو'],[43,'منع','r'],[44,'من'],[45,'اللايف']],
  [[46,'إحنا'],[47,'نعرف','b'],[48,'شلون'],[49,'نتعامل'],[50,'وياها'],[51,'عدل','b']],
  [[52,'نفهم'],[53,'سبب'],[54,'المشكلة','b']],
  [[55,'نراجع'],[56,'حالتك','b'],[57,'واحدة'],[58,'واحدة']],
  [[59,'ونقدّم'],[60,'الطعن','b'],[61,'ونتابع']],
  [[62,'ويا'],[63,'الدعم'],[64,'بالطريقة'],[65,'الصح','b']],
  [[66,'وهذي'],[67,'نتايج'],[68,'حقيقية','b']],
  [[69,'طعون'],[70,'انقبلت','b'],[71,'وحسابات'],[72,'ردّت','b']],
  [[73,'وفي'],[74,'حالات'],[75,'ردّت'],[76,'خلال'],[77,'دقايق!','b']],
  [[78,'واسمع'],[79,'شنو'],[80,'قالوا'],[81,'عملاءنا']],
  [[82,'كفو!','b'],[83,'تسلم'],[84,'يا'],[85,'كبير']],
  [[86,'هذا'],[87,'حسام','b'],[88,'وقت'],[89,'الصعايب']],
  [[90,'كل'],[91,'حالة'],[92,'تختلف']],
  [[93,'والنتيجة'],[94,'ترجع'],[95,'لمراجعة'],[96,'المنصة']],
  [[97,'بس'],[98,'لا'],[99,'تنطر'],[100,'المشكلة'],[101,'تكبر!','r']],
  [[102,'كلّم'],[103,'شركة'],[104,'الحساوي','b']],
  [[105,'واحجز'],[106,'استشارتك'],[107,'الحين!','r']],
];
const capEl = $('cap');
const capDom = G.map(g => g.map(([i, w, c]) => { const s = document.createElement('span'); s.className = 'w' + (c ? ' ' + c : ''); s.textContent = w; return s; }));
let capCur = -1;
function renderCaptions(t) {
  let gi = -1;
  for (let i = 0; i < G.length; i++) {
    const start = T[G[i][0][0]] - .08;
    const next = i + 1 < G.length ? T[G[i + 1][0][0]] - .08 : 54.3;
    const lastW = T[G[i][G[i].length - 1][0]];
    const end = Math.min(next, Math.max(lastW + .9, next - .0));
    if (t >= start && t < end) { gi = i; break; }
  }
  if (gi !== capCur) { capEl.replaceChildren(...(gi >= 0 ? capDom[gi] : [])); capCur = gi; }
  if (gi < 0) return;
  const g = G[gi], gs = T[g[0][0]] - .08;
  const gin = P(t, gs, .18);
  capEl.style.opacity = gin;
  capEl.style.transform = `translateY(${lerp(30, 0, gin)}px)`;
  g.forEach(([i], k) => {
    const ws = T[i], we = k + 1 < g.length ? T[g[k + 1][0]] : ws + .5;
    const el = capDom[gi][k];
    const said = t >= ws - .04;
    const active = t >= ws - .04 && t < we;
    const pp = P(t, ws - .04, .22, E.back);
    el.style.opacity = said ? 1 : .32;
    el.style.transform = said ? `scale(${active ? lerp(.8, 1.06, pp) : 1})` : 'scale(.92)';
  });
}

// ---------- Shards for hook ----------
const shardsEl = $('shards');
const R = rnd(7), SH = [];
for (let i = 0; i < 26; i++) {
  const d = document.createElement('div'); d.className = 'shard';
  const pts = [0, 1, 2].map(() => `${Math.round(R() * 100)}% ${Math.round(R() * 100)}%`).join(',');
  d.style.clipPath = `polygon(${pts})`;
  const col = i % 3 === 0 ? 'rgba(245,246,248,.95)' : i % 3 === 1 ? 'rgba(229,35,47,.95)' : 'rgba(46,139,255,.8)';
  d.style.background = col;
  const sz = 60 + R() * 140; d.style.width = d.style.height = sz + 'px';
  shardsEl.appendChild(d);
  SH.push({ el: d, ang: R() * Math.PI * 2, dist: 500 + R() * 700, rot: (R() - .5) * 900, sz });
}

// ---------- main render ----------
function render(t) {
  // background drift
  $('grid').style.backgroundPosition = `0 ${t * 24}px`;

  // flow
  const f = flowAt(t), fw = $('flowWrap'), img = $('flow');
  if (f) {
    const src = `frames/${f.clip}/${String(f.frame).padStart(4, '0')}.jpg`;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    let o = win(t, f.scene.a, f.scene.b, .12, .12);
    if (f.clip === 'F1') o = 1 - P(t, 4.1, .12, x => x);
    let filt = 'none', sc = 1 + (t - f.scene.a) * .015;
    if (f.clip === 'F4') { filt = 'blur(7px) brightness(.42) saturate(.8)'; }
    if (f.clip === 'F1') { sc = 1 + P(t, 2.6, 1.6, E.io) * .18; }
    img.style.filter = filt; img.style.transform = `scale(${sc})`;
    fw.style.opacity = o;
  } else fw.style.opacity = 0;
  $('flowRed').style.opacity = t < 4.3 ? P(t, 2.3, .9) * .95 : 0;

  // flashes
  const flashAt = [[3.18, .9], [4.2, .7], [8.9, .5], [16.0, .5], [21.4, .45], [31.84, .5], [34.34, .55], [48.3, .6]];
  let fl = 0; flashAt.forEach(([a, m]) => { if (t >= a) fl = Math.max(fl, m * (1 - P(t, a, .3, x => x))); });
  $('flash').style.opacity = fl;
  $('redFlash').style.opacity = t >= 3.18 && t < 4.3 ? .35 * (1 - P(t, 3.18, .5, x => x)) : 0;

  // global shake on impacts
  let shx = 0, shy = 0;
  [[3.18, 26], [34.34, 16], [4.2, 12]].forEach(([a, m]) => { if (t >= a && t < a + .45) { const k = (1 - (t - a) / .45) * m, r = rnd(Math.floor(t * FPS)); shx += (r() - .5) * 2 * k; shy += (r() - .5) * 2 * k; } });
  $('stage').style.transform = `translate(${shx}px,${shy}px)`;

  // ---- S1 hook 0–4.2
  set('s1', t < 4.22 ? 1 : 0);
  if (t < 4.3) {
    const h1 = P(t, 2.62, .35, E.back), h2 = P(t, 3.18, .4, E.back);
    set('hk1', clamp((t - 2.62) / .1), `scale(${lerp(1.5, 1, h1)})`);
    let gx = 0; if (t > 3.18 && t < 3.75) { const r = rnd(Math.floor(t * FPS) + 3); gx = (r() - .5) * 30; }
    set('hk2', clamp((t - 3.18) / .06), `translateX(${gx}px) scale(${lerp(2.4, 1, h2)})`);
    $('hk2').style.textShadow = t > 3.18 && t < 3.75 ? `${-gx * .6}px 0 0 rgba(46,139,255,.9), ${gx * .6}px 0 0 rgba(229,35,47,.9), 0 0 60px rgba(229,35,47,.7)` : '';
    const blink = t > 2.62 ? (Math.floor(t * 6) % 2 ? 1 : .35) : 0;
    set('hkHud', blink, `translateY(${lerp(-20, 0, P(t, 2.62, .3))}px)`);
    SH.forEach(s => {
      const p = P(t, 3.18, 1.1, E.expo);
      const x = Math.cos(s.ang) * s.dist * p - s.sz / 2, y = Math.sin(s.ang) * s.dist * p - s.sz / 2;
      s.el.style.opacity = t < 3.18 ? 0 : 1 - P(t, 3.6, .6, x => x);
      s.el.style.transform = `translate(${x}px,${y}px) rotate(${s.rot * p}deg) scale(${lerp(.3, 1, p)})`;
    });
  }

  // ---- S2 4.2–8.95
  set('s2', win(t, 4.2, 8.95, .05, .2));
  if (t > 4.1 && t < 9.1) {
    const u = pop(t, 4.2, .5);
    const zoomOut = P(t, 8.4, .55, E.in);
    set('s2user', u.o, `scale(${u.s * (1 + zoomOut * 2.5)})`);
    const tx = P(t, 4.44, .4, E.back);
    set('s2t1', clamp((t - 4.44) / .12), `translateY(${lerp(60, 0, tx)}px) scale(${lerp(.85, 1, tx)})`);
    const bIn = P(t, 4.6, .5, E.back), bOut = P(t, 7.3, .4, E.in);
    let bx = 0; if (t > 5.72 && t < 6.6) bx = Math.sin(t * 70) * 14 * (1 - (t - 5.72) / .88);
    set('banner', clamp((t - 4.6) / .15) * (1 - bOut), `translate(${bx}px, ${lerp(260, 0, bIn) + bOut * 500}px)`);
  }

  // ---- S3 cards over F2/F3 8.9–16
  set('s3', win(t, 8.9, 16.0, .1, .15));
  if (t > 8.8 && t < 16.1) {
    const c1 = P(t, 9.9, .5, E.back), c1o = P(t, 13.2, .3, E.in);
    set('fc1', clamp((t - 9.9) / .15) * (1 - c1o), `translate(${lerp(-500, 0, c1) - c1o * 600}px,0) rotate(-6deg)`);
    const c2 = P(t, 13.84, .5, E.back);
    set('fc2', clamp((t - 13.84) / .15), `translate(${lerp(600, 0, c2)}px,0) rotate(5deg)`);
  }

  // ---- S4 platforms 16–24.3
  set('s4', win(t, 15.95, 24.3, .12, .2));
  if (t > 15.8 && t < 24.4) {
    [['p1', 15.98], ['p2', 17.06], ['p3', 17.8]].forEach(([id, a]) => { const q = pop(t, a, .5); set(id, q.o, `translateY(${lerp(80, 0, clamp((t - a) / .4))}px) scale(${q.s})`); });
    const solved = t >= 21.4;
    [['c1', 18.62], ['c2', 19.32], ['c3', 20.08]].forEach(([id, a]) => {
      const q = pop(t, a, .4); set(id, q.o, `scale(${q.s})`);
      const el = $(id); el.style.borderColor = solved ? 'var(--blue)' : 'var(--red)';
      el.style.background = solved ? 'rgba(46,139,255,.16)' : 'rgba(229,35,47,.16)';
      el.style.boxShadow = solved ? '0 0 30px rgba(46,139,255,.45)' : '0 0 30px rgba(229,35,47,.35)';
      el.style.textDecoration = solved ? 'line-through' : 'none';
    });
    const lc = pop(t, 18.62, .5); let lx = 0;
    if (t > 20.6 && t < 21.4) lx = Math.sin(t * 60) * 10;
    set('lockC', t < 21.4 ? lc.o : 1 - P(t, 21.4, .15, x => x), `translateX(${lx}px) scale(${t < 21.4 ? lc.s : lerp(1, .6, P(t, 21.4, .15))})`);
    const lo = pop(t, 21.45, .5); set('lockO', t < 21.4 ? 0 : lo.o, `scale(${lo.s})`);
    const rp = P(t, 21.4, .8, E.out);
    set('s4ring', t < 21.4 ? 0 : 1 - rp); $('s4ring').style.width = $('s4ring').style.height = lerp(10, 900, rp) + 'px';
  }

  // ---- S5 steps 24.3–31.85 (over blurred F4)
  set('s5', win(t, 24.25, 31.85, .15, .2));
  if (t > 24.1 && t < 32) {
    set('s5title', P(t, 24.3, .3), `translateY(${lerp(-40, 0, P(t, 24.3, .4))}px)`);
    [['st1', 24.34], ['st2', 26.0], ['st3', 28.02]].forEach(([id, a], k, arr) => {
      const p = P(t, a, .45, E.back);
      set(id, clamp((t - a) / .15), `translateX(${lerp(260, 0, p)}px)`);
      const nextA = k + 1 < arr.length ? arr[k + 1][1] : 99;
      const act = t >= a && t < nextA;
      $(id).style.borderColor = act ? 'rgba(46,139,255,.9)' : 'rgba(255,255,255,.16)';
      $(id).style.boxShadow = act ? '0 0 50px rgba(46,139,255,.45), 0 30px 80px rgba(0,0,0,.55)' : '0 30px 80px rgba(0,0,0,.55)';
      const ic = $(id).querySelector('img'); const ip = pop(t, a + .1, .5); ic.style.transform = `scale(${ip.s})`;
    });
    const want = t >= 29.68 ? 'assets/icons/support_headset.png' : 'assets/icons/appeal_send.png';
    if ($('st3img').getAttribute('src') !== want) $('st3img').setAttribute('src', want);
    if (t >= 29.68) $('st3img').style.transform = `scale(${pop(t, 29.68, .45).s})`;
  }

  // ---- S6 proof 31.8–38.7
  set('s6', win(t, 31.8, 38.7, .12, .2));
  if (t > 31.7 && t < 38.8) {
    set('s6head', P(t, 31.84, .3), `translateY(${lerp(-40, 0, P(t, 31.84, .4))}px)`);
    const spread = P(t, 35.04, .6, E.io);
    const K = [['k1', 31.95, -330 - spread * 40, -9], ['k2', 32.15, 330 + spread * 40, 9], ['k3', 32.35, 0, 0]];
    K.forEach(([id, a, x, r]) => {
      const p = P(t, a, .55, E.back);
      const el = $(id); el.style.left = '280px'; el.style.top = '480px';
      const sc = id === 'k3' ? 1 : .82;
      set(el, clamp((t - a) / .15), `translate(${x * p}px, ${lerp(500, id === 'k3' ? 0 : 40, p)}px) rotate(${r * p}deg) scale(${sc})`);
    });
    $('k1').style.zIndex = 1; $('k2').style.zIndex = 1; $('k3').style.zIndex = 2;
    const sp = P(t, 32.6, 1.2, E.io);
    $('scan1').style.opacity = t > 32.6 && t < 33.9 ? 1 : 0;
    $('scan1').style.top = lerp(-120, 760, sp) + 'px';
    const hlMove = P(t, 35.04, .45, E.io), hl = $('hl1');
    hl.style.opacity = P(t, 33.86, .2);
    hl.style.left = lerp(22, 14, hlMove) + 'px'; hl.style.top = lerp(146, 455, hlMove) + 'px';
    hl.style.width = lerp(330, 210, hlMove) + 'px'; hl.style.height = lerp(64, 70, hlMove) + 'px';
    const st = P(t, 34.34, .35, E.back);
    set('stamp', clamp((t - 34.34) / .06), `translate(-50%,-50%) rotate(-12deg) scale(${lerp(3, 1, st)})`);
    [['t1', 37.0], ['t2', 37.22], ['t3', 37.44]].forEach(([id, a]) => { const q = pop(t, a, .45); set(id, q.o, `scale(${q.s})`); });
  }

  // ---- S7 testimonials 38.66–44.45
  set('s7', win(t, 38.6, 44.45, .12, .15));
  if (t > 38.5 && t < 44.6) {
    const out = P(t, 42.2, .3, E.in);
    set('s7head', P(t, 38.66, .3) * (1 - out), `translateY(${lerp(-40, 0, P(t, 38.66, .4)) - out * 80}px)`);
    const sw = P(t, 38.9, .9, E.out); $('s7stars').style.clipPath = `inset(0 0 0 ${100 - sw * 100}%)`;
    [['b1', 40.34], ['b2', 40.72], ['b3', 41.1], ['b4', 41.62]].forEach(([id, a], k) => {
      const q = pop(t, a, .45);
      set(id, q.o * (1 - out), `translateY(${-out * (120 + k * 40)}px) scale(${q.s})`);
      $(id).style.transformOrigin = k % 2 ? 'right bottom' : 'left bottom';
    });
    const bq = P(t, 42.36, .45, E.back);
    set('bigQuote', clamp((t - 42.36) / .15), `scale(${lerp(.7, 1, bq)})`);
    const hf = pop(t, 42.6, .5); set('hsFace', hf.o, `scale(${hf.s})`);
    const hs = P(t, 42.74, .35, E.back);
    $('hsWord').style.transform = `scale(${t < 42.74 ? 1 : lerp(1.5, 1.12, hs)})`;
    $('hsWord').style.color = t >= 42.74 ? 'var(--blue)' : 'var(--white)';
  }

  // ---- S8 F5 44.4–48.35
  set('s8', win(t, 44.4, 48.35, .1, .15));
  if (t > 44.3 && t < 48.5) {
    const lp = pop(t, 45.12, .45);
    const beat = 1 + Math.max(0, Math.sin((t - 45.12) * 6)) * .05;
    set('livePill', lp.o, `translateX(-50%) scale(${lp.s * beat})`);
    const ok = pop(t, 45.62, .5); set('liveOk', ok.o, `scale(${ok.s})`);
  }

  // ---- S9 CTA 48.3–55
  set('s9', P(t, 48.3, .2, x => x));
  if (t > 48.2) {
    const hp = P(t, 48.35, .9, E.out);
    set('hero', clamp((t - 48.35) / .3), `translateY(${lerp(140, 0, hp)}px) scale(${lerp(1.08, 1, hp) + (t - 48.35) * .006})`);
    $('hero').style.filter = `blur(${lerp(10, 0, hp)}px) drop-shadow(0 0 2px rgba(150,200,255,.9)) drop-shadow(0 0 40px rgba(46,139,255,.55))`;
    const sw = P(t, 48.9, .9, E.io); $('sweep').style.opacity = t > 48.9 && t < 49.8 ? .9 : 0; $('sweep').style.left = lerp(-300, 1180, sw) + 'px';
    const swap = t >= 52.0;
    const a = P(t, 48.34, .45, E.back), aOut = P(t, 51.9, .2, E.in);
    set('hA', clamp((t - 48.34) / .12) * (1 - aOut), `translateY(${lerp(-60, 0, a) - aOut * 40}px) scale(${lerp(1.3, 1, a)})`);
    const b = P(t, 52.05, .45, E.back);
    set('hB', swap ? clamp((t - 52.05) / .1) : 0, `scale(${lerp(1.5, 1, b)})`);
    const pl = P(t, 49.0, .5, E.back);
    set('plName', clamp((t - 49.0) / .12), `translateX(${lerp(-400, 0, pl)}px)`);
    const pr = P(t, 49.25, .5, E.out);
    set('plRole', clamp((t - 49.25) / .15), `translateX(${lerp(-500, 0, pr)}px)`);
    const co = t >= 51.02 ? 1 : 0; $('plCo').style.color = co ? 'var(--blue)' : '#fff';
    const wa = P(t, 50.46, .5, E.back);
    const beat = t > 52.6 ? 1 + Math.max(0, Math.sin((t - 52.6) * 7)) * .045 : 1;
    set('waBtn', clamp((t - 50.46) / .12), `translateY(${lerp(120, 0, wa)}px) scale(${lerp(.7, 1, wa) * beat})`);
    set('disc', P(t, 52.4, .4, x => x));
  }

  if (t < 42.3 || (t >= 44.4 && t < 48.3)) renderCaptions(t); else capEl.style.opacity = 0;
}

window.render = render; window.flowAt = flowAt; window.DUR = DUR; window.FPS = FPS;
// collision check: visible .txt elements must not overlap each other or leave the safe canvas
window.textCheck = function () {
  const els = [...document.querySelectorAll('.txt, #cap .w')].filter(e => {
    let n = e, o = 1; while (n && n !== document.body) { o *= parseFloat(getComputedStyle(n).opacity); n = n.parentElement; }
    const r = e.getBoundingClientRect(); return o > .05 && r.width > 0;
  });
  const R = els.map(e => ({ e, r: e.getBoundingClientRect() }));
  const hits = [];
  R.forEach(({ e, r }) => { if (r.left < 30 || r.right > 1050 || r.top < 30 || r.bottom > 1890) hits.push('OUT ' + e.textContent.trim().slice(0, 25)); });
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i], b = R[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (ox > 2 && oy > 2) hits.push('OVERLAP ' + a.e.textContent.trim().slice(0, 20) + ' | ' + b.e.textContent.trim().slice(0, 20));
  }
  return hits;
};
