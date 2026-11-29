// Broast Chicken — Reels 9:16 with voice-over (all motion is a function of timeline time)
(function () {
  const W = 1080, H = 1920;
  const DUR = parseFloat(document.querySelector('#root').dataset.duration);
  const tl = gsap.timeline({ paused: true });
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const R = rng(4321);
  const NI = { immediateRender: false }; const A = (o) => Object.assign(o, NI);
  function flash(t, peak = 0.85, d = 0.32) { tl.set('#flash', { opacity: peak }, t); tl.to('#flash', { opacity: 0, duration: d, ease: 'power2.out' }, t + 0.001); }
  function streak(t, y = 960) { tl.set('#streak', { opacity: 1, scaleX: 0.15, top: y }, t); tl.to('#streak', { scaleX: 1.25, opacity: 0, duration: 0.5, ease: 'power2.out' }, t + 0.001); }
  function shake(t, amp = 18, d = 0.45) {
    const n = 9;
    for (let i = 0; i < n; i++) { const k = 1 - i / n; tl.to('#cam', { x: (R() * 2 - 1) * amp * k, y: (R() * 2 - 1) * amp * k, duration: d / n, ease: 'none' }, t + (i * d) / n); }
    tl.to('#cam', { x: 0, y: 0, duration: d / n, ease: 'none' }, t + d);
  }
  function blurIn(sel, t, from = {}, d = 0.3, ease = 'expo.out') { tl.fromTo(sel, Object.assign({ opacity: 0, scale: 1.25, filter: 'blur(14px)' }, from), A({ opacity: 1, scale: 1, x: 0, y: 0, filter: 'blur(0px)', duration: d, ease }), t); }
  function blurOut(sel, t, to = {}, d = 0.2) { tl.to(sel, Object.assign({ opacity: 0, filter: 'blur(12px)', duration: d, ease: 'power3.in' }, to), t); }
  function tapeIn(sel, t) { tl.fromTo(sel, { opacity: 0, scale: 2.1, rotation: -14 }, A({ opacity: 1, scale: 1, rotation: -3, duration: 0.34, ease: 'back.out(1.7)' }), t); }
  function shine(sel, t, d = 0.7) { tl.fromTo(sel, { backgroundPosition: '150% 0' }, A({ backgroundPosition: '-50% 0', duration: d, ease: 'power2.inOut' }), t); }
  const bursts = []; function sparks(t, x, y, n = 46, p = 900) { bursts.push([t, x, y, n, p, Math.floor(R() * 1e6)]); }
  function fullIn(k, t, dur, how) {
    if (how === 'whip') tl.fromTo('#f' + k, { opacity: 1, x: 1100, filter: 'blur(20px)' }, A({ x: 0, filter: 'blur(0px)', duration: 0.36, ease: 'expo.out' }), t);
    else if (how === 'zoom') tl.fromTo('#f' + k, { opacity: 1, scale: 1.45, filter: 'blur(16px)' }, A({ scale: 1, filter: 'blur(0px)', duration: 0.42, ease: 'expo.out' }), t);
    else tl.fromTo('#f' + k, { opacity: 1, scale: 1.12 }, A({ scale: 1, duration: 0.5, ease: 'expo.out' }), t);
    tl.fromTo('#f' + k, { scale: 1 }, A({ scale: 1.07, duration: dur - 0.9, ease: 'none' }), t + 0.5);
  }
  function fullOut(k, end, how) {
    if (how === 'whip') tl.to('#f' + k, { x: -1100, filter: 'blur(20px)', duration: 0.26, ease: 'power3.in' }, end - 0.26);
    else if (how === 'zoom') tl.to('#f' + k, { scale: 1.5, opacity: 0, filter: 'blur(18px)', duration: 0.26, ease: 'power3.in' }, end - 0.26);
    tl.set('#f' + k, { opacity: 0 }, end);
  }
  function wipe(t, color) { tl.set('#wipe', { backgroundColor: color, x: 1100 }, t - 0.32); tl.to('#wipe', { x: -1600, duration: 0.64, ease: 'power2.inOut' }, t - 0.32); }
  tl.set('#wipe', { x: 1100 }, 0);

  // ===== HOOK
  tl.fromTo('#rays0', { opacity: 0, rotation: 0 }, A({ opacity: 0.9, rotation: 30, duration: 1.9, ease: 'none' }), 0.05);
  tl.fromTo('#logoBig', { opacity: 0, scale: 1.7, filter: 'blur(22px)' }, A({ opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.32, ease: 'expo.out' }), 0.05);
  flash(0.06, 0.7, 0.35); shake(0.06, 12, 0.3); sparks(0.1, 540, 960, 50, 1200);
  tl.to('#leak', { opacity: 0.6, duration: 0.6 }, 0.1);
  shine('#logoBigShine', 0.5, 0.65);
  tl.to('#logoBig', { scale: 1.03, duration: 0.06 }, 0.95); tl.to('#logoBig', { scale: 1, duration: 0.18 }, 1.01);
  tl.set('#cracks', { opacity: 1 }, 0.95); tl.set('.crackring.c0', { opacity: 1 }, 0.95);
  tl.to('.crack.c0', { strokeDashoffset: 0.55, duration: 0.18, ease: 'power3.out', stagger: 0.008 }, 0.95);
  shake(0.95, 8, 0.25); sparks(0.96, 430, 950, 18, 500);
  tl.to('#logoBig', { scale: 1.05, duration: 0.06 }, 1.4); tl.to('#logoBig', { scale: 1, duration: 0.2 }, 1.46);
  tl.set('.crackring.c1', { opacity: 1 }, 1.4);
  tl.to('.crack.c1', { strokeDashoffset: 0.4, duration: 0.18, ease: 'power3.out', stagger: 0.008 }, 1.4);
  tl.to('.crack.c0', { strokeDashoffset: 0, duration: 0.3 }, 1.45);
  shake(1.4, 12, 0.3); sparks(1.41, 650, 950, 22, 600);
  tl.to('.crack.c1', { strokeDashoffset: 0, duration: 0.25 }, 1.65);
  tl.set(['#cracks', '#logoBig', '#logoBigShine'], { opacity: 0 }, 1.9);
  document.querySelectorAll('.lshard').forEach((el) => {
    const cx = parseFloat(el.dataset.cx) / 100 * 900 + 90, cy = parseFloat(el.dataset.cy) / 100 * 1169 + 376;
    const dx = cx - 540, dy = cy - 950, len = Math.hypot(dx, dy) + 1, k = 500 + R() * 900;
    tl.set(el, { opacity: 1 }, 1.9);
    tl.to(el, { x: (dx / len) * k + dx * 0.6, y: (dy / len) * k + dy * 0.6 + 160, rotation: (R() * 2 - 1) * 200, scale: 1.4 + R() * 0.9, opacity: 0, duration: 0.8 + R() * 0.45, ease: 'power2.out' }, 1.901);
  });
  tl.set('#hookm', { opacity: 1 }, 1.9);
  tl.fromTo('#hookm', { scale: 0.8 }, A({ scale: 1.05, duration: 0.5, ease: 'expo.out' }), 1.9);
  flash(1.9, 0.95, 0.42); streak(1.92, 950); shake(1.9, 30, 0.6);
  sparks(1.9, 430, 950, 60, 1400); sparks(1.9, 650, 950, 60, 1400);
  tl.to('#rays0', { opacity: 0.35, rotation: 60, duration: 1.0, ease: 'none' }, 1.95);
  tl.to('#hookm', { y: 520, scale: 0.82, duration: 0.6, ease: 'power3.inOut' }, 2.95);
  tl.to('#rays0', { y: 520, rotation: 110, duration: 2.9, ease: 'none' }, 3.0);
  tl.to('#rays0', { opacity: 0.7, duration: 0.4 }, 3.0);
  blurIn('#tagA', 3.2, { scale: 1.4, filter: 'blur(20px)' }, 0.32); flash(3.2, 0.35, 0.25);
  tapeIn('#tagB', 3.55); sparks(3.58, 540, 700, 30, 700);
  shine('#tagA .shine', 4.3, 0.8);
  blurOut(['#tagA', '#tagB'], 5.93, { y: -200 }, 0.25);
  tl.to('#rays0', { opacity: 0, duration: 0.25 }, 5.93); tl.set('#rays0', { opacity: 0 }, 6.2);
  tl.to('#hookm', { x: 1200, filter: 'blur(16px)', duration: 0.27, ease: 'power3.in' }, 5.93);
  tl.set('#hookm', { opacity: 0 }, 6.2);
  // ===== THROW
  tl.fromTo('#throwm', { opacity: 1, x: -1100, filter: 'blur(16px)' }, A({ x: 0, filter: 'blur(0px)', duration: 0.32, ease: 'expo.out' }), 6.2);
  tl.to('#throwm', { scale: 2.5, filter: 'blur(10px)', duration: 0.27, ease: 'power3.in', transformOrigin: '18% 62%' }, 7.53);
  tl.set('#throwm', { opacity: 0 }, 7.8);
  flash(7.8, 0.95, 0.32);
  // ===== BOX
  fullIn('box1', 7.8, 1.9, 'zoom'); tl.set('#fbox1', { opacity: 0 }, 9.7);
  // ===== 3 ROWS
  tl.set('#tri', { opacity: 1 }, 9.7);
  [['#sh0', 1150, 9.7], ['#sh1', -1150, 9.78], ['#sh2', 1150, 9.86]].forEach(([s, x, t]) => { tl.fromTo(s, { x: 0 }, A({ x, duration: 0.3, ease: 'expo.in' }), t - 0.12); flash(t + 0.18, 0.4, 0.2); });
  tl.fromTo(['#dv0', '#dv1'], { opacity: 0, scaleX: 0 }, A({ opacity: 1, scaleX: 1, duration: 0.3, ease: 'expo.out' }), 9.9);
  shake(9.85, 22, 0.5); streak(10.0, 960); sparks(10.0, 540, 640, 30, 800); sparks(10.0, 540, 1280, 30, 800);
  tl.to('#triw', { scale: 2.8, filter: 'blur(14px)', duration: 0.28, ease: 'power3.in' }, 11.32);
  tl.to(['#dv0', '#dv1'], { opacity: 0, duration: 0.15 }, 11.3);
  tl.set('#tri', { opacity: 0 }, 11.6);
  flash(11.6, 0.9, 0.35);
  // ===== HOUSE
  tl.fromTo('#bghouse', { opacity: 0 }, A({ opacity: 1, duration: 0.3 }), 11.6);
  tl.set('#housew', { opacity: 1 }, 11.6);
  tl.fromTo('#housew', { scale: 1.3 }, A({ scale: 1, duration: 0.6, ease: 'expo.out' }), 11.6);
  tl.to('#housew', { scale: 1.07, duration: 3.6, ease: 'none' }, 12.2);
  tl.fromTo('#topshade', { opacity: 0 }, A({ opacity: 1, duration: 0.3 }), 11.6);
  tl.to('#leak', { opacity: 0.35, duration: 0.6 }, 11.6);
  tl.fromTo('#bugimg', { opacity: 0, scale: 2.2 }, A({ opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }), 11.75);
  blurIn('#t_house .name', 12.05); tapeIn('#t_house .tape', 12.5); sparks(12.54, 540, 560, 30, 700);
  shine('#t_house .name .shine', 13.2);
  blurOut(['#t_house .name', '#t_house .tape'], 15.92);
  tl.to('#housew', { x: -1100, filter: 'blur(18px)', duration: 0.28, ease: 'power3.in' }, 15.92);
  tl.to('#bghouse', { opacity: 0, duration: 0.2 }, 16.0);
  tl.set('#housew', { opacity: 0 }, 16.2);
  // ===== MORPH → LAVA
  fullIn('morph', 16.2, 1.25, 'whip');
  tl.set('#fmorph', { opacity: 0 }, 17.45);
  fullIn('lava', 17.4, 4.4, 'zoom');
  blurIn('#t_house2 .name', 16.35, {}, 0.22); tapeIn('#t_house2 .tape', 16.5);
  flash(17.4, 0.8, 0.38); shake(17.4, 26, 0.55); streak(17.42, 1100); sparks(17.4, 540, 1100, 60, 1400);
  tl.to(['#t_house2 .name', '#t_house2 .tape'], { opacity: 0, scale: 1.3, filter: 'blur(14px)', duration: 0.1 }, 17.4);
  blurIn('#t_lava .name', 17.53, { scale: 1.35 }, 0.32); tapeIn('#t_lava .tape', 17.98); sparks(18.0, 540, 700, 30, 700);
  shine('#t_lava .name .shine', 18.9);
  tl.to('#leak', { opacity: 1, duration: 0.3 }, 17.4); tl.to('#leak', { opacity: 0.5, duration: 1.5 }, 18.2);
  blurOut(['#t_lava .name', '#t_lava .tape'], 21.52);
  tl.to('#flava', { y: 1950, duration: 0.28, ease: 'power3.in' }, 21.52);
  tl.set('#flava', { opacity: 0 }, 21.8);
  // ===== WINK
  tl.fromTo('#winkm', { opacity: 1, x: 900, y: 380, scale: 0.85, rotation: 14 }, A({ x: 0, y: 380, scale: 0.85, rotation: 0, duration: 0.45, ease: 'back.out(1.6)' }), 21.8);
  blurIn('#t_beef .name', 22.4); tapeIn('#t_beef .tape', 22.75); sparks(22.78, 540, 560, 30, 700);
  tl.to('#winkm', { x: 1000, filter: 'blur(16px)', duration: 0.25, ease: 'power3.in' }, 23.75);
  tl.set('#winkm', { opacity: 0 }, 24.0);
  // ===== BLITZ
  const B = [['beef', 24.0, 'whip', 'wipe'], ['cowboy', 27.2, 'wipe', 'zoom'], ['drum2', 30.4, 'zoom', 'wipe'], ['rizo', 33.6, 'wipe', 'whip'], ['crepe', 36.8, 'whip', 'wipe']];
  const wc = { 27.2: '#F28C28', 33.6: '#B71C1C', 40.0: '#F28C28' };
  B.forEach(([k, st, inT, outT]) => {
    fullIn(k, st, 3.2, inT);
    if (inT !== 'wipe') flash(st, 0.45, 0.25);
    if (k !== 'beef') { blurIn('#t_' + k + ' .name', st + 0.22); tapeIn('#t_' + k + ' .tape', st + 0.6); sparks(st + 0.63, 540, 560, 26, 650); }
    const end = st + 3.2;
    if (outT === 'wipe') { wipe(end, wc[end]); fullOut(k, end, 'cut'); if (k !== 'beef') tl.set(['#t_' + k + ' .name', '#t_' + k + ' .tape'], { opacity: 0 }, end); }
    else { fullOut(k, end, outT); blurOut(['#t_' + k + ' .name', '#t_' + k + ' .tape'], end - 0.26); }
  });
  tl.set(['#t_beef .name', '#t_beef .tape'], { opacity: 0 }, 27.2);
  flash(32.4, 0.45, 0.22); shake(32.6, 12, 0.3);
  tl.to('#topshade', { opacity: 0, duration: 0.2 }, 39.9);
  // ===== MEALS
  tl.fromTo('#bgmeals', { opacity: 0 }, A({ opacity: 0.9, duration: 0.3 }), 40.0);
  const off = [[-50, -10, -8], [40, 20, 6], [-30, -25, -4], [50, 10, 7], [-20, 25, -5], [0, 0, 2]];
  blurIn('#mealtitle', 40.1, { y: -60 }, 0.3);
  for (let i = 0; i < 6; i++) {
    const t = 40.2 + 0.55 * i, [ox, oy, r] = off[i];
    tl.fromTo('#cd' + i, { opacity: 0, x: 900, y: -300, rotation: 28, scale: 1.3 }, A({ opacity: 1, x: ox, y: oy, rotation: r, scale: 1, duration: 0.42, ease: 'expo.out' }), t);
    if (i > 0) tl.to('#cn' + (i - 1), { opacity: 0, duration: 0.06 }, t);
    tl.fromTo('#cn' + i, { opacity: 0, scale: 1.7 }, A({ opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(1.8)' }), t + 0.03);
  }
  tapeIn('#mealtape', 40.6);
  flash(42.98, 0.22, 0.2); shake(42.98, 12, 0.35); sparks(43.0, 540, 1250, 60, 1100);
  shine('#mealtape', 43.7);
  blurOut(['#cardstack', '#mealtitle', '#counter', '#mealtape'], 44.72, { scale: 0.85 }, 0.26);
  tl.to('#bgmeals', { opacity: 0, duration: 0.2 }, 44.8);
  flash(45.0, 0.75, 0.3);
  // ===== END A
  tl.fromTo('#ribbonm', { opacity: 1, scale: 1.2, filter: 'blur(14px)' }, A({ scale: 1, filter: 'blur(0px)', duration: 0.42, ease: 'expo.out' }), 45.0);
  tl.to('#leak', { opacity: 0.8, duration: 0.6 }, 45.0);
  flash(46.4, 0.5, 0.3); sparks(46.4, 540, 1150, 60, 1200); shake(46.42, 10, 0.3);
  tl.to('#ribbonm', { scale: 1.25, y: 160, filter: 'blur(12px)', opacity: 0, duration: 0.3, ease: 'power3.in' }, 47.5);
  // ===== END B
  flash(47.8, 0.95, 0.4);
  tl.fromTo('#bgend', { opacity: 0 }, A({ opacity: 1, duration: 0.4 }), 47.8);
  tl.fromTo('#endshade', { opacity: 0 }, A({ opacity: 1, duration: 0.4 }), 47.8);
  tl.fromTo('#bar', { y: 600 }, A({ y: 0, duration: 0.45, ease: 'expo.out' }), 47.85);
  tl.fromTo('#rays2', { opacity: 0, rotation: 0 }, A({ opacity: 0.9, rotation: 12, duration: 0.5, ease: 'power2.out' }), 48.05);
  tl.to('#rays2', { rotation: 85 * (DUR - 48.55) / 5.4, duration: DUR - 48.55, ease: 'none' }, 48.55);
  blurIn('#logoEnd', 48.05, { scale: 2.6, filter: 'blur(22px)' }, 0.34);
  flash(48.05, 0.55, 0.3); shake(48.05, 16, 0.4); sparks(48.08, 540, 520, 50, 1100);
  blurIn('#tagEnd', 48.45, { scale: 1.15, filter: 'blur(12px)' }, 0.24);
  tl.fromTo('#endm', { opacity: 1, y: 700 }, A({ y: 0, duration: 0.5, ease: 'back.out(1.4)' }), 48.6);
  blurIn('#addr', 48.9, { scale: 1.05, filter: 'blur(8px)' }, 0.22);
  tl.fromTo('#phone', { opacity: 0, scale: 1.7 }, A({ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' }), 49.2);
  tl.fromTo('#wa', { opacity: 0, scale: 1.7 }, A({ opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' }), 49.45);
  shine('#logoEndShine', 49.8, 0.75);
  tl.to('#addr', { scale: 1.08, duration: 0.2 }, 49.3); tl.to('#addr', { scale: 1, duration: 0.3 }, 52.3);
  tl.to('#phone', { scale: 1.12, duration: 0.2 }, 53.3); tl.to('#phone', { scale: 1, duration: 0.3 }, 57.3);
  tl.to('#wa', { scale: 1.12, duration: 0.2 }, 57.7); tl.to('#wa', { scale: 1, duration: 0.3 }, 63.4); sparks(57.75, 540, 1610, 40, 800);
  sparks(53.35, 540, 1510, 40, 800); shine('#logoEndShine', 55.5, 0.75); shine('#logoEndShine', 60.0, 0.75); flash(63.8, 0.3, 0.3); shake(63.8, 8, 0.3); shine('#logoEndShine', 64.1, 0.75);
  tl.fromTo('#fade', { opacity: 0 }, A({ opacity: 1, duration: 0.55, ease: 'power2.in' }), DUR - 0.58);

  [[11.6, 16.2], [17.4, 21.8], [24.0, 40.0]].forEach(([a, b]) => {
    tl.fromTo('#heat', { opacity: 0 }, A({ opacity: 0.75, duration: 0.5, ease: 'power2.out' }), a);
    for (let t = a + 0.5; t < b - 0.8; t += 1.6) { tl.to('#heat', { opacity: 0.45, duration: 0.8, ease: 'sine.inOut' }, t); tl.to('#heat', { opacity: 0.8, duration: 0.8, ease: 'sine.inOut' }, t + 0.8); }
    tl.to('#heat', { opacity: 0, duration: 0.3 }, b - 0.3);
  });
  // ===== CANVAS
  const cv = document.querySelector('#pcv'), cx = cv.getContext('2d');
  const ER = rng(99), embers = [];
  for (let i = 0; i < 110; i++) embers.push({ x: ER() * W, v: 160 + ER() * 300, s: 2 + ER() * 5, p: ER(), g: 140 + ER() * 90 });
  const CR = rng(77), conf = [], CC = ['#B71C1C', '#F28C28', '#FFC400', '#ffffff', '#e53935'];
  for (let i = 0; i < 200; i++) conf.push({ x: CR() * W, y: -60 - CR() * 1300, v: 300 + CR() * 420, w: 10 + CR() * 10, h: 20 + CR() * 14, rs: (CR() * 2 - 1) * 9, sw: CR() * 6.28, c: CC[Math.floor(CR() * CC.length)] });
  const emberWin = [[17.4, 21.8], [48.0, DUR - 0.1]];
  const SRg = rng(55), steam = [];
  for (let i = 0; i < 26; i++) steam.push({ x: 140 + SRg() * 800, v: 120 + SRg() * 110, r: 70 + SRg() * 110, p: SRg(), w: SRg() * 6.28 });
  const steamWin = [[11.6, 16.2], [17.4, 21.8], [24.0, 40.0]];
  function draw(t) {
    cx.clearRect(0, 0, W, H);
    for (const [a, b] of emberWin) {
      if (t < a || t >= b) continue;
      const dt = t - a, env = Math.min(1, dt / 0.3, (b - t) / 0.3);
      cx.save(); cx.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        const y = H + 40 - ((dt * e.v + e.p * 2100) % 2100), x = e.x + 40 * Math.sin(t * 1.7 + e.p * 9);
        const al = env * (0.45 + 0.55 * Math.sin(t * 6 + e.p * 20) ** 2);
        cx.fillStyle = `rgba(255,${e.g | 0},40,${al})`; cx.shadowColor = 'rgba(255,120,20,.9)'; cx.shadowBlur = 14;
        cx.beginPath(); cx.arc(x, y, e.s, 0, 6.283); cx.fill();
      }
      cx.restore();
    }
    for (const [a, b] of steamWin) {
      if (t < a || t >= b) continue;
      const dt = t - a, env = Math.min(1, dt / 0.6, (b - t) / 0.4);
      for (const s of steam) {
        const life = 3.2, ph = ((dt + s.p * life) % life) / life;
        const y = 1500 - ph * 900 * (s.v / 170), x = s.x + 60 * Math.sin(ph * 5 + s.w);
        const al = env * 0.16 * Math.sin(Math.PI * ph);
        const g = cx.createRadialGradient(x, y, 0, x, y, s.r * (0.6 + ph));
        g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, s.r * (0.6 + ph), 0, 6.283); cx.fill();
      }
    }
    for (const [t0, bx, by, n, p, seed] of bursts) {
      const dt = t - t0; if (dt < 0 || dt > 0.9) continue;
      const SR = rng(seed), al = 1 - dt / 0.9;
      cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const ang = SR() * 6.283, v = p * (0.35 + SR() * 0.65), vx = Math.cos(ang) * v, vy = Math.sin(ang) * v - 200;
        const x = bx + vx * dt, y = by + vy * dt + 900 * dt * dt, tx = x - vx * 0.035, ty = y - (vy + 1800 * dt) * 0.035;
        cx.strokeStyle = `rgba(255,${190 + (SR() * 60) | 0},110,${al})`; cx.lineWidth = 2 + SR() * 3; cx.shadowColor = 'rgba(255,160,40,1)'; cx.shadowBlur = 12;
        cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(x, y); cx.stroke();
      }
      cx.restore();
    }
    if (t >= 46.55 && t < 50.5) {
      const dt = t - 46.55, env = Math.min(1, (50.5 - t) / 0.8);
      for (const c of conf) {
        const y = c.y + c.v * dt; if (y > H + 40) continue;
        const x = c.x + 50 * Math.sin(dt * 2.2 + c.sw);
        cx.save(); cx.translate(x, y); cx.rotate(c.rs * dt + c.sw); cx.scale(Math.cos(dt * 7 + c.sw), 1);
        cx.globalAlpha = env; cx.fillStyle = c.c; cx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); cx.restore();
      }
    }
  }
  const st = { t: 0 };
  tl.to(st, { t: DUR, duration: DUR, ease: 'none', onUpdate: () => draw(st.t) }, 0);
  window.__timelines = window.__timelines || {};
  window.__timelines['main'] = tl;
})();
