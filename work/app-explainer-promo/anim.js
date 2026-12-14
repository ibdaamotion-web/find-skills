// Deterministic timeline: window.render(t) draws the frame at t seconds.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p = (t, s, d) => cl((t - s) / d);
const oC = x => 1 - Math.pow(1 - x, 3);
const oQ = x => 1 - Math.pow(1 - x, 5);
const oB = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;

function up(el, t, s, dist = 46, d = .5) { const k = oC(p(t, s, d)); el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * dist}px)`; return k; }
function pop(el, t, s, d = .5, extra = '') { const x = p(t, s, d); const k = x === 0 ? 0 : oB(x); el.style.opacity = cl(x * 3); el.style.transform = `scale(${Math.max(0, k)}) ${extra}`; }
function fromR(el, t, s, d = .55) { const k = oQ(p(t, s, d)); el.style.opacity = cl(p(t, s, d) * 2.5); el.style.transform = `translateX(${(1 - k) * -90}px)`; return k; }
function draw(el, t, s, d = .5) { el.style.transformOrigin = 'right'; el.style.transform = `scaleX(${oC(p(t, s, d))})`; }

// word timings from the voice-over
const W = {
  c1: [0.0, 0.66, 1.26, 1.68, 1.94, 2.48, 2.72, 3.22, 3.26],
  c2: [3.56, 4.26, 4.58, 4.64, 5.14, 5.46, 5.7, 5.86, 6.2],
  c3: [6.88, 7.6, 8.08, 8.6],
};
const CARD = { c1: [0, 3.56], c2: [3.56, 6.88], c3: [6.88, 9.14], c4: [9.14, 11.3] };

function logoAnim(root, t, s) {
  const tri = root.querySelector('.tri');
  const k = oQ(p(t, s, .55));
  tri.style.transform = `translateX(${(1 - k) * 260}px)`; tri.style.opacity = cl(p(t, s, .2));
  ['.b1', '.b2', '.b3'].forEach((c, i) => {
    const b = root.querySelector(c); b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'left';
    b.style.transform = `scaleX(${oB(p(t, s + .35 + i * .14, .4))})`;
  });
}

let flyR = null;
window.render = function (t) {
  // ---------- hook layer ----------
  const hook = $('#hook');
  hook.style.backgroundPosition = `${17 - t * 6}px ${17 + t * 4}px`;
  for (const [id, [a, b]] of Object.entries(CARD)) {
    const c = $('#' + id);
    const out = id === 'c4' ? 0 : oC(p(t, b - .05, .35));
    c.style.opacity = t < a - .01 ? 0 : 1 - out;
    c.style.transform = `translateY(${-out * 120}px)`;
  }
  ['c1', 'c2', 'c3'].forEach(id => {
    const spans = $$(`#${id} .ln span`);
    spans.forEach((sp, i) => {
      const s = W[id][Math.min(i, W[id].length - 1)];
      if (sp.classList.contains('o')) pop(sp, t, s, .45); else up(sp, t, s, 50, .4);
    });
  });
  // c1 app tile: opens then snaps shut
  { const tl = $('#tile'); const o = oB(p(t, 0.1, .5)), sh = oC(p(t, 2.72, .3)), op = Math.sin(Math.PI * p(t, 2.48, .3)) * .15;
    tl.style.opacity = cl(p(t, .1, .2)) * (1 - sh * .7); tl.style.transform = `scale(${Math.max(0, o * (1 + op) * (1 - sh * .55))}) rotate(${(1 - o) * -20 + Math.sin(t * 2) * 3}deg)`;
    const shake = t > 3.22 && t < 3.6 ? Math.sin(t * 90) * 8 * (1 - p(t, 3.22, .38)) : 0;
    $('#c1 .o').style.transform += ` translateX(${shake}px)`; }
  $('#u1').style.setProperty('--k', oC(p(t, 6.25, .4)));
  $('#s1').style.setProperty('--k', oC(p(t, 7.9, .3)));
  pop($('#bp'), t, 8.55, .5, 'scaleX(-1)');
  // c4 logo + wordmark
  logoAnim($('#hl'), t, 9.2);
  const hw = $$('#hl .bigword > *'); up(hw[0], t, 10.45, 40, .45); up(hw[1], t, 10.8, 40, .45);
  // hook layer exit: wipe
  const ex = ioC(p(t, 11.05, .55));
  hook.style.clipPath = `inset(0 0 ${ex * 100}% 0)`;
  hook.style.display = ex >= 1 ? 'none' : 'flex';

  // ---------- board ----------
  // header brand appears as hook logo leaves
  const br = $('#brand'); br.style.opacity = cl(p(t, 11.25, .3)); br.style.transform = `translateY(${(1 - oC(p(t, 11.25, .4))) * -30}px)`;
  fromR($('#badge'), t, 11.5);
  const kk = fromR($('#kicker'), t, 11.55);
  [['#w1', 11.75], ['#w2', 12.3], ['#w3', 12.76]].forEach(([s, a]) => up($(s), t, a, 60, .45));
  pop($('#w4'), t, 13.18, .55);
  // phone 3D fly-in + float
  const fk = oQ(p(t, 11.6, 1.3));
  const fl = t > 12.9 ? (t - 12.9) : 0, am = cl(fl / 1.5);
  const ry = lerp(-75, 0, fk) + am * 7 * Math.sin(fl * .9);
  const rx = am * 3 * Math.sin(fl * .7 + 1);
  const ty = lerp(260, 0, fk) + am * 10 * Math.sin(fl * 1.1);
  const sc = lerp(.7, 1, fk) * (1 + .03 * oC(p(t, 17.4, .8)) - .03 * oC(p(t, 22.3, .8)));
  const rig = $('#rig'); rig.style.opacity = cl(p(t, 11.6, .3));
  rig.style.transform = `translateY(${ty}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc})`;
  const fr = $('#frame'); const fk2 = oB(p(t, 12.5, .6));
  fr.style.opacity = cl(p(t, 12.5, .2)); fr.style.transform = `rotate(${lerp(8, -5, fk2) + am * 1.2 * Math.sin(fl * .6)}deg) scale(${lerp(.9, 1, fk2)})`;
  pop($('#chip'), t, 13.7, .5);
  // dividers, copy, features
  draw($('#hr1'), t, 13.8); up($('#desc'), t, 14.0, 30, .5);
  draw($('#hr2'), t, 14.5);
  [14.74, 22.54, 25.02, 31.4].forEach((s, i) => {
    const li = $('#li' + (i + 1)); fromR(li, t, s);
    const ic = li.querySelector('i'); const k = oB(p(t, s + .2, .45));
    ic.style.transform = `scale(${Math.max(0, k)})`;
    // "تفهم · تنزّل · تستخدم" — quick teal pulse across the list
    const pul = Math.sin(Math.PI * p(t, 34.12 + i * .35, .5));
    li.style.boxShadow = `0 6px 18px rgba(22,21,20,.07), 0 0 0 ${pul * 4}px rgba(19,194,181,${pul})`;
  });
  draw($('#hr3'), t, 36.0); up($('#client'), t, 36.2, 24, .45);
  // CTA bar
  const fo = $('#foot'); const fk3 = oQ(p(t, 37.4, .6));
  fo.style.transform = `translateY(${(1 - fk3) * 200}px)`; fo.style.opacity = cl(p(t, 37.4, .2));
  up($('#cta'), t, 37.6, 30, .45);
  const num = '011 30 80 88 48'; const n = Math.round(cl(p(t, 39.42, 1.1)) * num.length);
  $('#num').textContent = num.slice(0, n) + (n < num.length && t > 39.3 && Math.floor(t * 4) % 2 ? '|' : '');

  // phone screen: client video frame
  const fi = cl(Math.floor((t - 12.3) * 30) + 1, 1, 900);
  const src = `frames_app/${String(fi).padStart(4, '0')}.jpg`;
  const scr = $('#scr'); if (!scr.src.endsWith(src)) scr.src = src;

  // ---------- end card ----------
  const ec = $('#endc'); const ek = ioC(p(t, 41.1, .5));
  ec.style.display = ek > 0 ? 'flex' : 'none';
  ec.style.clipPath = `inset(${(1 - ek) * 100}% 0 0 0)`;
  ec.style.backgroundPosition = `${17 - t * 6}px ${17 + t * 4}px`;
  logoAnim(ec, t, 41.35);
  const ew = $$('#endc .bigword > *'); up(ew[0], t, 41.3, 40, .45); up(ew[1], t, 42.1, 40, .45);
  $$('#endc .tag span').forEach((sp, i) => up(sp, t, [42.56, 43.04, 43.5][i], 30, .4));
  pop($('#pill'), t, 43.9, .5);
  return scr.complete ? true : scr.decode().then(() => true).catch(() => true);
};
window.render(0);
