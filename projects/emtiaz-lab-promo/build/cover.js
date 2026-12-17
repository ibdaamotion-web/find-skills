// Static Reel cover (1080x1920) for the Emtiaz website promo.
// Runs after scene.js and reuses its phone, cards, chips and lights to render one still.
// Rendered by tools/cover.js: cover.html?ss=2 -> 2x supersampled shot -> 1080x1920 PNG/JPG.
const ready = () => new Promise(r => { const f = () => (window.READY || window.ERR) ? r() : setTimeout(f, 40); f(); });
await ready();
if (!window.ERR) build().then(() => { window.COVER_READY = true; }, e => { window.ERR = String((e && e.stack) || e); });

async function build() {
  const S = window.__S, { THREE, camera, cam0, renderer, phone, CARDS, CHIPS, pin, pointer, camRel, ppu } = S;
  const ss = +(new URLSearchParams(location.search).get('ss') || 1);
  const L = {                       // layout knobs, px on the 1080x1920 canvas
    top: 300,                       // label pill top (inside the 3:4 and 4:5 grid crops)
    urlGap: 30, urlW: 800,          // headline -> address card
    phoneGap: 50, phoneH: 660, phoneRX: -0.06, phoneRY: -0.3,
  };
  await Promise.all(['800 40px Cairo', '900 112px Cairo', '800 148px Cairo'].map(f => document.fonts.load(f, 'صحتك emtiazlab.com')));
  const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

  // 1) a calm frame of the film as the base, then hide everything that moves in it
  window.renderAt(S.T.SUBMIT + 0.8);
  for (const c of CARDS) c.mesh.visible = false;
  for (const c of CHIPS) c.g.visible = false;
  for (const o of [pin, S.heart, pointer, S.bursts, S.flare, S.streak, S.drop, S.pipette, S.floor]) o.visible = false;
  for (const el of [...S.ov.children]) el.style.display = 'none';
  renderer.setPixelRatio(ss); renderer.setSize(S.W, S.H, false);
  camera.position.copy(cam0.position); camera.quaternion.copy(cam0.quaternion); camera.updateMatrixWorld();
  const U = S.bgMat.uniforms; U.uT.value = 14; U.uFlash.value = 0; U.uDark.value = 0; U.uPulse.value = 0.2; U.uRed.value = 0;

  // 2) headline: DOM flow column
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls; if (txt) e.textContent = txt; return e; };
  const colEl = mk('div', 'cv'); colEl.style.top = L.top + 'px';
  const tag = mk('div', 'cpill', 'الموقع الرسمي'), h1 = mk('div', 'ch1', 'صحتك بقى ليها'), h2 = mk('div', 'ch2', 'عنوان');
  colEl.append(tag, h1, h2); S.ov.appendChild(colEl);
  const box = el => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; };
  const ink = el => {                // glyph ink box of a one-line text element
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), g = document.createElement('canvas').getContext('2d');
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.direction = 'rtl';
    const m = g.measureText(el.textContent), lh = parseFloat(cs.lineHeight);
    const base = r.top + (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    return { x0: r.left, x1: r.right, y0: base - m.actualBoundingBoxAscent, y1: base + m.actualBoundingBoxDescent };
  };
  const h2i = ink(h2);

  // 3) 3D cards: the site's address card and site sections popping out around the phone
  function cardMesh(cc, order) {
    const tex = new THREE.CanvasTexture(cc.canvas); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = S.MAXANI; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uOpacity: { value: 1 }, uSheen: { value: 0 }, uFlash: { value: 0 }, uRect: { value: new THREE.Vector4(cc.pad / cc.cw, cc.pad / cc.ch, 1 - cc.pad / cc.cw, 1 - cc.pad / cc.ch) } }, vertexShader: S.VS, fragmentShader: S.FS_CARD, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(S.PLANE, mat); mesh.renderOrder = order; mesh.frustumCulled = false; S.scene.add(mesh);
    return { mesh, mat, cw: cc.cw, ch: cc.ch, vw: cc.vw, vh: cc.vh, pad: cc.pad };
  }
  function place(o, px, py, wpx, D, rx = 0, ry = 0, rz = 0, sheen = 0) {
    const f = o.vw / o.cw, ww = wpx / ppu(D);
    camRel(camera, px, py, D, o.mesh.position);
    o.mesh.scale.set(ww / f, ww / f * o.ch / o.cw, 1);
    o.mesh.quaternion.copy(camera.quaternion).multiply(Q(rx, ry, rz));
    o.mat.uniforms.uOpacity.value = 1; o.mat.uniforms.uSheen.value = sheen; o.mat.uniforms.uFlash.value = 0;
    o.mesh.visible = true; o.mesh.updateMatrixWorld(); return o;
  }
  const UCW = 1500, UCH = 250, uc = S.mkCanvas(UCW, UCH), ug = uc.getContext('2d');
  S.rrect(ug, 0, 0, UCW, UCH, UCH / 2); ug.fillStyle = '#ffffff'; ug.fill();
  const shade = ug.createLinearGradient(0, 0, 0, UCH); shade.addColorStop(0.5, 'rgba(21,41,84,0)'); shade.addColorStop(1, 'rgba(21,41,84,0.08)');
  S.rrect(ug, 0, 0, UCW, UCH, UCH / 2); ug.fillStyle = shade; ug.fill();
  ug.font = '800 148px Cairo'; ug.direction = 'ltr'; ug.textAlign = 'left'; ug.textBaseline = 'alphabetic';
  const A = 'emtiazlab', B = '.com', wa = ug.measureText(A).width, wb = ug.measureText(B).width, tm = ug.measureText(A + B);
  const tx = (UCW - wa - wb) / 2 - 60, base = UCH / 2 + (tm.actualBoundingBoxAscent - tm.actualBoundingBoxDescent) / 2;
  ug.fillStyle = '#152954'; ug.fillText(A, tx, base); ug.fillStyle = '#e03a44'; ug.fillText(B, tx + wa, base);
  const urlCard = cardMesh(S.cardCanvas(uc, UCH / 2), 300);
  const urlText = { x0: tx - tm.actualBoundingBoxLeft, x1: tx + tm.actualBoundingBoxRight, y0: base - tm.actualBoundingBoxAscent, y1: base + tm.actualBoundingBoxDescent };
  const urlH = L.urlW * UCH / UCW, urlY = h2i.y1 + L.urlGap + urlH / 2;
  place(urlCard, 540, urlY, L.urlW, 11, -0.1, 0, 0, 0.32);

  // 4) phone on the site's home page
  const phoneY = urlY + urlH / 2 + L.phoneGap + L.phoneH / 2;
  const P = S.mkPose(540, phoneY, L.phoneH, L.phoneRX, L.phoneRY, 1);
  phone.visible = true; phone.position.copy(P.pos); phone.quaternion.setFromEuler(new THREE.Euler(P.rx, P.ry, 0, 'YXZ')); phone.scale.setScalar(1);
  S.screenMat.uniforms.uBright.value = S.urlMat.uniforms.uBright.value = 1;
  S.screenMat.uniforms.uBoot.value = S.urlMat.uniforms.uBoot.value = 1;
  S.bodyMat.emissive.setRGB(0, 0, 0); S.sheenMat.uniforms.uPos.value = 0.42; S.sheenMat.uniforms.uAmt.value = 0.12;
  S.drawScreen({ page: 'home', scroll: 0, dx: 0, page2: null, scroll2: 0, dx2: 0, blank: 0, tap: null }); S.scrTex.needsUpdate = true;
  S.drawURL({ text: 'emtiazlab.com', focus: false, cursor: false, prog: 0 }); S.urlTex.needsUpdate = true;
  S.redL.position.copy(P.pos).add(new THREE.Vector3(-2.6, -2.8, 3)); S.redL.intensity = 22;

  const byK = k => CARDS.find(c => c.k === k);
  async function badge(iconName, title, sub) {             // white info badge in the site's card style
    const k = 3, w = 326 * k, h = 128 * k, c = S.mkCanvas(w, h), g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const ts = 76 * k, tx = w - ts - 16 * k, ty = (h - ts) / 2, right = tx - 18 * k, avail = right - 16 * k;
    S.rrect(g, tx, ty, ts, ts, 24 * k); g.fillStyle = '#e03a44'; g.fill();
    g.drawImage(await S.icon(iconName, '#ffffff', 2.1), tx + ts * 0.21, ty + ts * 0.21, ts * 0.58, ts * 0.58);
    const runs = (list, px, y, font) => {                   // right-to-left runs, shrink to fit
      let size = px; const width = () => list.reduce((a, [t]) => { g.font = `${font} ${size * k}px Cairo`; return a + g.measureText(t).width; }, 0) + (list.length - 1) * 9 * k;
      while (width() > avail && size > 16) size--;
      g.font = `${font} ${size * k}px Cairo`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; let x = right;
      for (const [t, col, dir] of list) { g.direction = dir || 'rtl'; g.fillStyle = col; g.fillText(t, x, y); x -= g.measureText(t).width + 9 * k; }
      return size;
    };
    const ts1 = runs(title, 40, 64 * k, 800), ts2 = runs([[sub, '#5f6b85']], 24, 104 * k, 700);
    return { cc: S.cardCanvas(c, 40 * k), sizes: [ts1, ts2] };
  }
  const bHome = await badge('house', [['سحب العينة', '#152954']], 'من بيتك لحد المعمل');
  const bGuide = await badge('book-open-text', [['+160', '#e03a44', 'ltr'], ['تحليل', '#152954']], 'دليل طبي مبسّط');
  const care = cardMesh(bHome.cc, 210), exp = cardMesh(bGuide.cc, 211);
  window.coverBadgeSizes = [bHome.sizes, bGuide.sizes];
  const placed = [
    ['guide', place(byK('guide'), 206, phoneY - 150, 310, 15, 0.05, 0.34, 0.03, 0.3)],
    ['pk1', place(byK('pk1'), 880, phoneY - 118, 262, 14, 0.05, -0.34, -0.035, 0.36)],
    ['home', place(care, 206, phoneY + 205, 316, 13, -0.05, 0.3, -0.03, 0.28)],
    ['tests', place(exp, 876, phoneY + 215, 316, 13, -0.06, -0.3, 0.03, 0.3)],
  ];

  // 5) decor: chips, the brand-drop pin beside "عنوان", pointer clicking the address
  const chipsUsed = [];
  const chip = (i, px, py, size, D, rx, ry, rz) => { const c = CHIPS[i]; camRel(camera, px, py, D, c.g.position); const s = size / ppu(D); c.g.scale.set(s, s, s); c.g.quaternion.copy(camera.quaternion).multiply(Q(rx, ry, rz)); c.g.visible = true; chipsUsed.push(i); };
  chip(0, 112, 1652, 104, 9.5, 0.25, 0.5, 0.18);     // flask (red)
  chip(1, 968, 1658, 104, 9.5, 0.2, -0.5, -0.15);    // microscope (white)
  const pinH = 150, pinD = 9, pinX = h2i.x0 - 118, pinY = (h2i.y0 + h2i.y1) / 2 + 6;
  pin.visible = true; camRel(camera, pinX, pinY, pinD, pin.position); pin.scale.setScalar(pinH / (0.62 * ppu(pinD)));
  pin.quaternion.copy(camera.quaternion).multiply(Q(0.12, 0.55, 0.2));
  const fx = 540 + L.urlW / 2 - 84, fy = urlY + 16, psz = 112, pa = 0.28;   // fingertip, size, tilt
  const ox = -0.1667 * psz, oy = 0.4167 * psz;                                  // fingertip offset (y up) in the lucide 'pointer' glyph
  const xr = ox * Math.cos(pa) - oy * Math.sin(pa), yr = ox * Math.sin(pa) + oy * Math.cos(pa);
  const cxp = fx - xr, cyp = fy + yr;
  pointer.visible = true; camRel(camera, cxp, cyp, 6, pointer.position); pointer.scale.set(psz / ppu(6), psz / ppu(6), 1);
  pointer.quaternion.copy(camera.quaternion).multiply(Q(0, 0, pa));
  const ripG = new THREE.RingGeometry(0.8, 1.0, 72);
  for (const [r, op] of [[28, 0.75], [48, 0.35]]) {
    const m = new THREE.Mesh(ripG, new THREE.MeshBasicMaterial({ color: 0xe03a44, transparent: true, opacity: op, depthTest: false, depthWrite: false, toneMapped: false }));
    camRel(camera, fx, fy, 6.4, m.position); m.scale.setScalar(r / ppu(6.4)); m.quaternion.copy(camera.quaternion); m.renderOrder = 399; S.scene.add(m);
  }

  // lab logo above the label: seen in the full 9:16 view, outside the grid crops
  const logo = place(cardMesh(S.cardCanvas(S.LOGO2, 110), 220), 540, 158, 156, 12, 0.08, -0.22, 0.03, 0.35);

  // brand ring under the phone: the logo's open red circle (270 deg) + its dotted quadrant, as a glowing base
  const plat = new THREE.Group(), RR = 2.15, red = new THREE.MeshBasicMaterial({ color: 0xff3b48, toneMapped: false });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.034, 12, 220, Math.PI * 1.5), red); arc.rotation.x = -Math.PI / 2; plat.add(arc);
  for (const [i, a] of [288, 306, 324, 342].entries()) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.075 - i * 0.006, 20, 14), red); const t = a * Math.PI / 180; d.position.set(RR * Math.cos(t), 0, -RR * Math.sin(t)); plat.add(d); }
  const pool = new THREE.Mesh(S.PLANE, new THREE.MeshBasicMaterial({ map: S.glowTex([[0, 'rgba(255,70,82,0.55)'], [0.45, 'rgba(200,20,40,0.22)'], [1, 'rgba(120,0,10,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(RR * 2.9, RR * 2.9, 1); pool.position.y = -0.01; plat.add(pool);
  plat.position.set(P.pos.x, P.pos.y - S.PH / 2 - 0.32, P.pos.z); S.scene.add(plat);

  renderer.render(S.scene, camera);

  // 6) boxes for the collision check (tools/cover.js)
  const v = new THREE.Vector3();
  const proj = (obj, pts) => { obj.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { v.set(p[0], p[1], p[2]).applyMatrix4(obj.matrixWorld).project(camera); const X = (v.x + 1) / 2 * S.W, Y = (1 - v.y) / 2 * S.H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return { x0, y0, x1, y1 }; };
  const rectPts = (hx, hy, z = 0) => [[-hx, -hy, z], [hx, -hy, z], [hx, hy, z], [-hx, hy, z]];
  const boxPts = (hx, hy, hz) => [...rectPts(hx, hy, hz), ...rectPts(hx, hy, -hz)];
  const cardRect = o => proj(o.mesh, rectPts(o.vw / o.cw / 2, o.vh / o.ch / 2));
  const up = urlCard.pad, utPts = [[urlText.x0, urlText.y0], [urlText.x1, urlText.y0], [urlText.x1, urlText.y1], [urlText.x0, urlText.y1]].map(([x, y]) => [(x + up) / urlCard.cw - 0.5, 0.5 - (y + up) / urlCard.ch, 0]);
  window.coverBoxes = () => [
    { name: 'tag', kind: 'text', ...box(tag) }, { name: 'h1', kind: 'text', ...ink(h1) }, { name: 'h2', kind: 'text', ...h2i },
    { name: 'url', kind: 'card', ...cardRect(urlCard) }, { name: 'urltext', kind: 'text', ...proj(urlCard.mesh, utPts) },
    ...placed.map(([n, o]) => ({ name: 'card:' + n, kind: 'card', ...cardRect(o) })),
    { name: 'logo', kind: 'brand', ...cardRect(logo) },
    { name: 'screen', kind: 'phone', ...proj(phone, rectPts(S.SW / 2, S.SH / 2, S.PD / 2)) },
    { name: 'phone', kind: 'body', ...proj(phone, boxPts(S.PW / 2, S.PH / 2, S.PD / 2)) },
    ...chipsUsed.map(i => ({ name: 'chip:' + i, kind: 'decor', ...proj(CHIPS[i].g, boxPts(0.5, 0.5, 0.17)) })),
    { name: 'pin', kind: 'decor', ...proj(pin, boxPts(0.26, 0.31, 0.26)) },
    { name: 'pointer', kind: 'decor', ...proj(pointer, rectPts(0.42, 0.46)) },
    { name: 'base', kind: 'bg', ...proj(plat, [[RR, 0, 0], [-RR, 0, 0], [0, 0, RR], [0, 0, -RR]]) },
  ];
}
