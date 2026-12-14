
// =====================================================================
//  C01 · MỞ ĐẦU (shotlist ver 2)
// =====================================================================
const SHT = TL.shots, T0 = (id) => SHT[id][0], T1 = (id) => SHT[id][1];
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const imgs = new Map();
async function charImg(kind, p) {
  const svg = kind === 'horse' ? horse1({ et: 0, ...p }) : person({ kind, et: 0, ...p });
  let im = imgs.get(svg); if (im) return im;
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(svg, REF[kind] || (REF[kind] = refSeeds(person({ kind, mood: 'flat' })))), 1050, 1125));
  await im.decode(); imgs.set(svg, im); return im;
}
const PHOTO = {};
async function loadPhotos() {
  for (const k of ['dt', 'nk', 'bg']) {
    const im = await charImg(k, { mood: 'flat' });
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const gg = cv.getContext('2d');
    gg.fillStyle = '#fff'; gg.fillRect(0, 0, 256, 256); gg.fillStyle = '#bcd8f0'; gg.fillRect(14, 14, 228, 228);
    gg.drawImage(im, 285, 215, 480, 480, 14, 14, 228, 228);
    PHOTO[k] = cv;
  }
}
const lightsOf = (s) => s.children.filter((x) => x.isLight);
const dim = (s, hemiK, dirK) => { for (const l of lightsOf(s)) { if (l.isHemisphereLight) l.intensity *= hemiK; else if (l.isDirectionalLight) l.intensity *= dirK; } };
const chair = (p, x, z, col = '#6a4a8a', ry = 0, h = 0.5) => { const gp = new THREE.Group(); gp.position.set(x, 0, z); gp.rotation.y = ry; p.add(gp); box(gp, 0.8, 0.1, 0.8, M(col), 0, h, 0); box(gp, 0.8, 0.9, 0.1, M(col), 0, h + 0.5, -0.4); for (const a of [-0.34, 0.34]) for (const b of [-0.34, 0.34]) box(gp, 0.07, h, 0.07, M('#2a2833'), a, h / 2, b); return gp; };
const logoWall = (s, x, y, z, w = 3.0) => plane(s, w, w * 0.3, flatTex(900, 270, '#fffdf6', [['VIỄN CHÍ BẢO', 110, '#c9362f', 140]], '#c9a13c'), x, y, z, { cast: false });
const popText = (text, x, y, size, col, a, V, rot = 0, dur = 0.7) => { if (V < a || V > a + dur) return; const q = back(cl((V - a) / 0.16)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(q, q); txt(text, 0, 0, size, col, 'Phudu', 0.2); g.restore(); };

// ---------- S001: bàn hồ sơ trong bóng tối ----------
SETS.desk = () => {
  const S = base({ bg: '#05060b', fog: ['#05060b', 7, 20], hemi: ['#c8d4ff', '#201a28', 1.0], sun: ['#ffe2b0', 0.2, [0, 9, 2]], light: ['rgba(255,226,180,0.85)', 'rgba(255,230,190,0.06)', 'rgba(10,10,40,0.45)'] }), s = S.s;
  dim(s, 0.22, 0.12);
  const spot = new THREE.SpotLight('#ffe2b4', 6.5, 14, 0.52, 0.85, 1.2); spot.position.set(0.2, 5.8, 1.6); spot.target.position.set(0, 0.9, 0.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); s.add(spot, spot.target);
  const wood = M('#fff', { map: planks(['#8d5630', '#9a6138', '#82502c'], '#4b2a16', 3, 2) });
  box(s, 12, 0.3, 8, wood, 0, 0.75, 0);
  plane(s, 40, 40, M('#05060b'), 0, 0.0, 0, { rx: -Math.PI / 2, cast: false });
  // cọng cỏ + 3 bộ hồ sơ
  const cols = { dt: '#f2c230', nk: '#58b7e8', bg: '#f08a62' };
  ['dt', 'nk', 'bg'].forEach((k, i) => {
    const gp = group(S, 'f' + i, 0, 1, 0);
    box(gp, 1.3, 0.09, 1.75, M(cols[k]), 0, 0, 0); box(gp, 1.1, 0.095, 1.5, M('#fbf8f2'), 0.03, 0.004, 0.03); box(gp, 0.5, 0.092, 0.14, M(cols[k]), -0.35, 0, -0.9);
    plane(gp, 0.82, 0.82, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(PHOTO[k]) }), 0, 0.055, -0.28, { rx: -Math.PI / 2, cast: false });
    for (const y of [0.35, 0.5, 0.65, 0.8]) plane(gp, 0.6, 0.035, M('#8a8f9e'), 0, 0.055, y + 0.0, { rx: -Math.PI / 2, cast: false });
    const xm = new THREE.Group(); xm.name = 'xm'; gp.add(xm); xm.visible = false;
    for (const [r, dx, dz] of [[0.7, 0, 0], [-0.7, 0, 0], [0.5, 0.35, 0.45], [-0.6, -0.3, 0.5]]) plane(xm, 1.3, 0.14, M('#e2483b', { emissive: '#5a0a08' }), dx, 0.07, dz, { rx: -Math.PI / 2, rz: r, cast: false });
    for (const [x, z] of [[-0.45, 0.6], [0.4, -0.55], [0.5, 0.2]]) plane(xm, 0.3, 0.3, M('#e2483b', { emissive: '#5a0a08' }), x, 0.075, z, { rx: -Math.PI / 2, cast: false });
  });
  const cl2 = group(S, 'clean', 0, 1, 0); box(cl2, 1.4, 0.09, 1.9, M('#fffdf6', { emissive: '#4a4a40' }), 0, 0, 0); plane(cl2, 0.7, 0.7, flatTex(256, 256, '#fffdf6', [['✓', 210, '#2f8fe0', 128]]), 0, 0.055, -0.25, { rx: -Math.PI / 2, cast: false }); plane(cl2, 1.1, 0.3, flatTex(512, 140, '#fffdf6', [['LÝ LỊCH SẠCH', 70, '#2f4b86', 72]]), 0, 0.055, 0.5, { rx: -Math.PI / 2, cast: false }); S.cleanGlow = glow(cl2, 0, 0.3, 0, 3.4, '#bfe8ff', 0.5);
  const hl = new THREE.PointLight('#bcd4ff', 1.6, 10, 1.6); hl.position.set(0, 2.8, -1.2); s.add(hl);
  const gr = group(S, 'grass', 0, 1, 0); const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' });
  for (const [dx, rz, h] of [[0, 0.1, 0.8], [-0.1, 0.55, 0.6], [0.11, -0.45, 0.55]]) { const b = ball(gr, 0.5, gm, dx, 0, 0); b.scale.set(0.07, h, 0.02); b.rotation.z = rz; }
  // tiền cảnh: cốc bút, chồng giấy
  const cup = group(S, 'cup', 2.6, 0.9, 2.3); cyl(cup, 0.34, 0.3, 0.7, M('#e2483b'), 0, 0.35, 0); for (const [x, z, c2, r] of [[-0.1, 0, '#f2c230', 0.2], [0.12, 0.05, '#2f6fd6', -0.15], [0, -0.1, '#59b04a', 0.05]]) cyl(cup, 0.03, 0.03, 1.1, M(c2), x, 0.85, z, { rz: r });
  const st = group(S, 'stack', -2.9, 0.9, 2.2); for (let i = 0; i < 9; i++) box(st, 1.1, 0.07, 0.8, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3]), (i % 2) * 0.04, 0.04 + i * 0.075, (i % 3) * 0.03, { ry: i * 0.07 });
  // hậu cảnh: cửa chớp mờ xa
  const bl = group(S, 'blinds', 0, 3.2, -6.5); for (let i = 0; i < 12; i++) box(bl, 3.4, 0.12, 0.06, M('#2a3350'), 0, i * 0.32 - 1.7, 0);
  S.dust = []; for (let i = 0; i < 46; i++) { const m = glow(s, 0, 0, 0, 0.09 + rnd() * 0.09, '#ffe6b8', 0.9); m.userData = { x: (rnd() - 0.5) * 3.4, y: 1.0 + rnd() * 3.6, z: (rnd() - 0.5) * 3.0, p: rnd() * 7, v: 0.12 + rnd() * 0.3 }; S.dust.push(m); }
  glow(s, 0.2, 5.2, 1.6, 3, '#ffd89a', 0.55);
  return S;
};
const dustUpd = (S, V) => S.dust && S.dust.forEach((m) => { const d = m.userData; m.position.set(d.x + sin(V * d.v + d.p) * 0.3, d.y + sin(V * d.v * 1.7 + d.p) * 0.22, d.z + cos(V * d.v + d.p) * 0.3); });

// ---------- phòng phỏng vấn (HR ngồi bàn): thêm logo, thẻ HR ----------
SETS.room2 = () => {
  const S = SETS.room(); const s = S.s;
  logoWall(s, 0, 3.55, -4.3, 2.6);
  plane(s, 0.5, 0.26, flatTex(300, 156, '#ffd23f', [['HR', 96, '#1b1a22', 86]], '#1b1a22'), -0.35, 1.11, 1.22, { rx: -0.2, cast: false });
  // 4 ghế chờ (nhìn từ lưng)
  for (const [x, z] of [[-2.4, 5.2], [-0.9, 5.6], [1.0, 5.4], [2.5, 5.0]]) { const gp = chair(s, x, z, '#4a6a9a', Math.PI, 0.5); gp.userData.fg = 1; }
  // cọng cỏ rơi + mép bàn tiền cảnh (S010)
  const gr = group(S, 'grass', 0, 2, 3); const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' }); for (const [dx, rz, h] of [[0, 0.1, 0.5], [-0.07, 0.5, 0.38]]) { const b = ball(gr, 0.5, gm, dx, 0, 0); b.scale.set(0.06, h, 0.02); b.rotation.z = rz; }
  const edge = group(S, 'edge', 0, 0, 0); box(edge, 3.2, 0.14, 1.0, M('#8d5630'), 0, 0, 0);
  const wh = group(S, 'white', 0, 1.1, 0.7); box(wh, 0.8, 0.08, 1.05, M('#fffdf6'), 0, 0, 0);
  return S;
};

// ---------- phòng xếp hàng 4 ứng viên (ghế ngồi + bảng 6 giá trị) ----------
const VCOL = [['CHÂN', '#2fa39a'], ['THIỆN', '#57a845'], ['MỸ', '#d9589a'], ['TRÍ', '#3d6fd6'], ['TÍN', '#c9362f'], ['TỐC', '#f08a24']];
SETS.line2 = () => {
  const S = SETS.line(); const s = S.s;
  logoWall(s, -2.2, 6.5, -5.85, 3.3);
  for (const x of [-2.1, -0.7, 0.7, 2.1]) chair(s, x, -0.5 - 0.5, '#6a4a8a', 0, 0.5);
  const bd = group(S, 'board', 0, 3.7, -5.6); box(bd, 4.1, 2.0, 0.14, M('#1f2a44'), 0, 0, -0.02);
  S.tiles = VCOL.map(([n, c1], i) => { const m = new THREE.MeshBasicMaterial({ map: tex(256, 256, (gg) => { gg.fillStyle = '#34405e'; gg.fillRect(0, 0, 256, 256); gg.fillStyle = '#5a6684'; gg.font = '900 74px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(n, 128, 128, 220); }) }); const m2 = new THREE.MeshBasicMaterial({ map: tex(256, 256, (gg) => { gg.fillStyle = c1; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = '#fff'; gg.lineWidth = 10; gg.strokeRect(8, 8, 240, 240); gg.fillStyle = '#fff'; gg.font = '900 74px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(n, 128, 128, 220); }) });
    const p = plane(bd, 1.2, 0.85, m, -1.3 + (i % 3) * 1.3, 0.48 - Math.floor(i / 3) * 0.95, 0.06, { cast: false }); p.userData = { off: m, on: m2 }; return p; });
  const lg = group(S, 'leg', -0.7, 1.16, -0.1); { const l1 = cyl(lg, 0.19, 0.17, 0.9, M('#e8a823'), 0, 0, 0.25, { cast: false }); l1.rotation.x = 1.5; }
  const ft = group(S, 'foot', -0.7, 1.18, 0.2); box(ft, 0.42, 0.24, 0.7, M('#8a5a2c'), 0, 0, 0); box(ft, 0.36, 0.1, 0.3, M('#f2c230'), 0, -0.12, 0.28); const tb2 = group(S, 'tb', -0.7, 0.9, 0.4); box(tb2, 1.1, 0.1, 0.8, M('#7a4a2c'), 0, 0, 0);
  S.tileGlow = VCOL.map(([n, c1], i) => glow(bd, -1.3 + (i % 3) * 1.3, 0.48 - Math.floor(i / 3) * 0.95, 0.4, 2.4, c1, 0));
  return S;
};

// ---------- S004: hang yêu quái ----------
SETS.cave = () => {
  const S = base({ bg: '#070d1c', fog: ['#0a1428', 6, 24], hemi: ['#6f8fe0', '#1a1a30', 1.0], sun: ['#7a98ff', 0.5, [-3, 7, 6]], light: ['rgba(120,150,255,0.8)', 'rgba(255,150,70,0.12)', 'rgba(10,10,50,0.5)'] }), s = S.s;
  dim(s, 1.0, 0.9);
  floor(s, noise('#1d2a44', ['#16203a', '#26365a', '#101a30'], 2400, 12, 12), 0, 120);
  const rock = M('#2a3a5c', { flatShading: true }), rock2 = M('#1e2a46', { flatShading: true });
  box(s, 30, 14, 0.4, M('#141d36'), 0, 6, -9);
  for (let i = 0; i < 40; i++) { const x = -13 + i * 0.7 + rnd() * 0.4, h = 3 + rnd() * 6; cyl(s, 0, 0.5 + rnd() * 0.7, h, rock2, x, 7 - h / 2 + 3, -8 + rnd() * 3, { seg: 6, cast: false }); }
  for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, x = side * (3.2 + rnd() * 6), z = -7 + rnd() * 12, h = 1 + rnd() * 3.4; cyl(s, 0, 0.45 + rnd() * 0.5, h, rock, x, h / 2, z, { seg: 6, cast: false }); }
  box(s, 0.5, 9, 22, rock2, -8, 4, -1); box(s, 0.5, 9, 22, rock2, 8, 4, -1);
  for (let i = 0; i < 30; i++) { const x = -7 + rnd() * 14, z = -8 + rnd() * 14, h = 1 + rnd() * 2.4; cyl(s, 0.5 + rnd() * 0.5, 0, h, rock2, x, 7.5 - h / 2 + 0.4, z, { seg: 6, cast: false }); }
  // cột trói + dây
  cyl(s, 0.14, 0.14, 2.4, M('#3a2a1c'), 0, 1.2, -0.45); const rope = M('#b8894a');
  const ropes = group(S, 'rope', 0, 0, 0); for (const [y, r] of [[0.7, 0.58], [1.05, 0.55], [1.4, 0.5]]) { const t = add(ropes, new THREE.TorusGeometry(r, 0.055, 8, 28), rope, 0, y, 0.0, { rx: Math.PI / 2, cast: false }); t.scale.set(1, 0.55, 1); }
  S.p.rope.visible = true;
  // đuốc
  const torch = group(S, 'torch', -2.0, 0, 0.1); cyl(torch, 0.08, 0.1, 1.5, M('#4a2a18'), 0, 0.75, 0); const fl = ball(torch, 0.12, new THREE.MeshBasicMaterial({ color: '#ffb347' }), 0, 1.7, 0); fl.scale.y = 1.5; glow(torch, 0, 1.7, 0.1, 3.2, '#ff9a3a', 1);
  const tl = new THREE.PointLight('#ff9a3a', 10, 13, 1.4); tl.position.set(-1.9, 1.9, 0.9); s.add(tl); S.torchL = tl; S.fl = fl;
  // bảng đếm bắt cóc + lịch đi trễ
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 420; S.cv = cv; S.cvt = new THREE.CanvasTexture(cv); S.cvt.colorSpace = THREE.SRGBColorSpace;
  const bd = group(S, 'counter', 2.1, 2.5, -0.7); box(bd, 2.5, 1.7, 0.12, M('#3a2a1c'), 0, 0, -0.03); plane(bd, 2.36, 1.56, new THREE.MeshBasicMaterial({ map: S.cvt }), 0, 0, 0.05, { cast: false }); S.p.counter.visible = true;
  // song sắt + nhũ đá tiền cảnh
  const fgS = group(S, 'fg', 0, 0, 0);
  for (const x of [-2.6, -2.1, -1.6]) cyl(fgS, 0.05, 0.05, 6, M('#10131c'), x, 3, 3.6, { cast: false });
  for (const [x, h] of [[-2.2, 2.6], [2.9, 3.4], [3.6, 2.2]]) cyl(fgS, 0.5, 0, h, rock2, x, 6.3 - h / 2, 3.4, { seg: 6, cast: false });
  S.p.fg.visible = true;
  return S;
};
function drawCounter(S, V, k) {
  const gg = S.cv.getContext('2d'); gg.fillStyle = '#0d1020'; gg.fillRect(0, 0, 640, 420); gg.strokeStyle = '#ffb347'; gg.lineWidth = 10; gg.strokeRect(8, 8, 624, 404);
  gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = '#ffd23f'; gg.font = '900 46px Phudu'; gg.fillText('BỊ BẮT CÓC', 320, 60);
  gg.fillStyle = '#ff5a3c'; gg.font = '900 150px Phudu'; gg.fillText(String(Math.floor(10 + k * 190 + (k > 2.2 ? 12 : 0)) % 999).padStart(3, '0'), 320, 170);
  gg.fillStyle = '#ffd23f'; gg.font = '900 46px Phudu'; gg.fillText('ĐI LÀM ĐÚNG GIỜ', 320, 275);
  gg.fillStyle = '#7fe0ff'; gg.font = '900 110px Phudu'; gg.fillText(k > 2.5 ? '0' : '0', 320, 350);
  S.cvt.needsUpdate = true;
}

// ---------- S005: văn phòng mây thiên cung ----------
SETS.cloudo = () => {
  const S = base({ bg: '#bfe0ff', fog: ['#d8ecff', 16, 60], hemi: ['#ffffff', '#9fb4e8', 1.7], sun: ['#fff0d0', 1.6, [-6, 6, -4]], light: ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(60,70,170,0.34)'] }), s = S.s;
  s.add(sky('#3a86e0', '#a8d4ff', '#fff2d8'));
  const white = M('#f6f8ff', { emissive: '#3a4672' });
  const puff = (x, y, z, r, n = 6) => { for (let i = 0; i < n; i++) ball(s, r * (0.6 + rnd() * 0.5), white, x + (i - n / 2) * r * 0.6, y + (rnd() - 0.5) * r * 0.4, z + (rnd() - 0.5) * r * 0.7, { cast: false }).scale.y = 0.62; };
  for (let i = 0; i < 60; i++) { const x = -16 + rnd() * 32, z = -12 + rnd() * 20; puff(x, -0.9, z, 0.8 + rnd() * 0.7, 5); }
  box(s, 22, 0.3, 14, M('#fafcff', { emissive: '#4a5680' }), 0, -0.2, 0, { cast: false });
  // toà mây nhiều tầng phía sau
  for (let i = 0; i < 9; i++) { const x = -12 + i * 3 + rnd(), h = 3 + rnd() * 5, w = 2 + rnd() * 1.4; const gp = new THREE.Group(); gp.position.set(x, 0, -7 - rnd() * 3); s.add(gp); for (let j = 0; j < Math.floor(h / 1.3); j++) { box(gp, w - j * 0.12, 1.2, 1.8, white, 0, 0.6 + j * 1.25, 0, { cast: false }); for (const wx of [-0.5, 0.5]) plane(gp, 0.4, 0.5, new THREE.MeshBasicMaterial({ color: '#8fb4ee' }), wx * w * 0.4, 0.7 + j * 1.25, 0.92, { cast: false }); } }
  // bàn làm việc mây
  for (const [x, z] of [[-3.8, -3], [3.9, -3.2], [-4.6, 0.6], [4.8, 0.2]]) { box(s, 1.8, 0.14, 0.9, M('#e9f0ff', { emissive: '#3a4672' }), x, 0.85, z); cyl(s, 0.1, 0.1, 0.8, white, x - 0.7, 0.4, z); cyl(s, 0.1, 0.1, 0.8, white, x + 0.7, 0.4, z); }
  glow(s, -4.5, 5.5, -9, 14, '#fff6d0', 0.9); glow(s, 0, 4, -6, 9, '#ffffff', 0.4);
  // giấy bay
  S.papers = []; for (let i = 0; i < 30; i++) { const m = plane(s, 0.5 + rnd() * 0.3, 0.7, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3], { side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); m.userData = { x: -5 + rnd() * 10, y: 0.5 + rnd() * 4, z: -4 + rnd() * 6, v: 1 + rnd() * 2, p: rnd() * 7 }; S.papers.push(m); }
  { const sk = group(S, 'stick', 0, 0, 0); cyl(sk, 0.11, 0.11, 4.6, M('#d9453a'), 0, 0, 0, { cast: false }); for (const y of [-2.35, 2.35]) cyl(sk, 0.145, 0.145, 0.7, M('#ffd23f'), 0, y, 0, { cast: false }); }
  S.big = plane(s, 1.7, 2.3, new THREE.MeshBasicMaterial({ color: '#fffdf6', side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); for (const y of [-0.7, -0.4, -0.1, 0.2, 0.5]) plane(S.big, 1.3, 0.07, M('#8a8f9e'), 0, y, 0.01, { cast: false });
  return S;
};


// ---------- S005 v2: Thiên Cung cổ trang kiểu Tây Du Ký (Điện Linh Tiêu) ----------
SETS.thien = () => {
  const S = base({ bg: '#9fd0ff', fog: ['#ffe9cf', 20, 75], hemi: ['#ffffff', '#f0c0a0', 1.65], sun: ['#fff0c8', 1.7, [-6, 7, -3]], light: ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(70,60,150,0.30)'] }), s = S.s;
  s.add(sky('#5fa8f0', '#ffe7b8', '#ffd9c0'));
  const gold = M('#ffc83a', { emissive: '#7a5200' }), red = M('#d62f2f', { emissive: '#4a0a0a' }), marble = M('#fff4e4', { emissive: '#6a5a4a' }), dkred = M('#a81f24', { emissive: '#3a0808' });
  const col5 = ['#ffd6e8', '#cfe9ff', '#fff2b8', '#d6f5e0', '#e5d8ff'];
  for (let i = 0; i < 70; i++) { const x = -18 + rnd() * 36, z = -14 + rnd() * 24, r = 0.8 + rnd() * 0.8, m = M(col5[i % 5], { emissive: '#4a3f58' }); for (let j = 0; j < 4; j++) ball(s, r * (0.6 + rnd() * 0.5), m, x + (j - 2) * r * 0.6, -1.0 + (rnd() - 0.5) * 0.4, z + (rnd() - 0.5) * r, { cast: false }).scale.y = 0.6; }
  box(s, 20, 0.25, 12, marble, 0, -0.15, -1, { cast: false });
  box(s, 3.2, 0.03, 12, red, 0, 0.0, -1, { cast: false });
  for (let i = 0; i < 3; i++) box(s, 14 - i * 1.3, 0.35, 2.2, marble, 0, 0.17 + i * 0.35, -5.4 - i * 0.9);
  // thân điện + cột đỏ
  box(s, 10.5, 3.0, 3.6, red, 0, 2.55, -9.6); box(s, 3.0, 2.3, 0.2, M('#5a1414'), 0, 2.2, -7.7); box(s, 3.4, 0.25, 0.3, gold, 0, 3.5, -7.65);
  for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.84; cyl(s, 0.28, 0.28, 3.0, red, x, 2.55, -7.6); cyl(s, 0.36, 0.36, 0.14, gold, x, 1.1, -7.6); cyl(s, 0.36, 0.36, 0.14, gold, x, 3.95, -7.6); }
  // mái vàng 3 tầng, đầu mái cong
  const roof = (r, h, y, z = -9.6) => { add(s, new THREE.ConeGeometry(r, h, 4), gold, 0, y, z, { ry: Math.PI / 4 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const m = ball(s, 0.2, gold, sx * r * 0.72, y - h * 0.42, z + sz * r * 0.72, { cast: false }); m.scale.set(1, 0.7, 1); } };
  roof(8.4, 1.7, 5.2); box(s, 6.6, 1.3, 3.0, red, 0, 6.5, -9.6); roof(6.2, 1.5, 7.9); box(s, 3.4, 1.1, 2.0, red, 0, 9.0, -9.6); roof(4.0, 1.7, 10.2); ball(s, 0.35, gold, 0, 11.3, -9.6, { cast: false });
  // cột rồng ở tiền cảnh
  for (const sx of [-1, 1]) { const x = sx * 5.6, z = 1.2; cyl(s, 0.46, 0.46, 7.2, red, x, 3.6, z); for (let j = 0; j < 9; j++) { const t = add(s, new THREE.TorusGeometry(0.52, 0.09, 8, 18), gold, x, 0.7 + j * 0.78, z, { rx: Math.PI / 2 + 0.35, cast: false }); t.rotation.z = j * 0.7; } ball(s, 0.5, gold, x, 7.4, z, { cast: false }); add(s, new THREE.ConeGeometry(0.2, 0.7, 6), gold, x + sx * 0.35, 7.7, z, { rz: -sx * 0.9, cast: false }); }
  // đèn lồng
  for (const x of [-3.2, 3.2, -6.8, 6.8]) { cyl(s, 0.02, 0.02, 1.4, M('#7a3a1a'), x, 5.0, -5); ball(s, 0.42, red, x, 4.2, -5, { cast: false }).scale.y = 1.2; cyl(s, 0.2, 0.2, 0.1, gold, x, 4.7, -5); }
  glow(s, 0, 6, -12, 20, '#fff2c0', 0.85); glow(s, -4, 3, -3, 9, '#ffffff', 0.35);
  // thiên binh: giáp vàng, mũ có túm đỏ, giáo
  const skin = M('#f0c9a0'), brown = M('#6a4a2a');
  const binh = (sc = 1) => { const g = new THREE.Group(); cyl(g, 0.11, 0.11, 0.5, brown, -0.12, 0.25, 0, { cast: false }); cyl(g, 0.11, 0.11, 0.5, brown, 0.12, 0.25, 0, { cast: false }); cyl(g, 0.26, 0.3, 0.72, gold, 0, 0.88, 0, { cast: false }); cyl(g, 0.34, 0.3, 0.28, red, 0, 0.5, 0, { cast: false }); ball(g, 0.23, skin, 0, 1.45, 0, { cast: false }); const hm = ball(g, 0.27, gold, 0, 1.55, 0, { cast: false }); hm.scale.y = 0.75; add(g, new THREE.ConeGeometry(0.06, 0.28, 6), red, 0, 1.92, 0, { cast: false }); cyl(g, 0.09, 0.09, 0.6, gold, -0.4, 1.05, 0, { cast: false, rz: 0.5 }); cyl(g, 0.09, 0.09, 0.6, gold, 0.4, 1.05, 0, { cast: false, rz: -0.5 }); cyl(g, 0.025, 0.025, 2.3, brown, 0.52, 1.0, 0, { cast: false }); add(g, new THREE.ConeGeometry(0.08, 0.3, 6), gold, 0.52, 2.25, 0, { cast: false }); g.scale.setScalar(sc); s.add(g); return g; };
  S.run = []; for (let i = 0; i < 9; i++) { const g = binh(0.8 + rnd() * 0.2); g.userData = { x: -5 + (i % 5) * 2.6 + rnd(), z: -3.4 - Math.floor(i / 5) * 1.6 - rnd(), p: rnd() * 6, d: i % 2 ? 1 : -1 }; S.run.push(g); }
  S.fly = []; for (const [x, z, vx, vy] of [[-1.5, 0.6, -5.5, 3.2], [1.4, 0.2, 5.0, 3.8], [0.2, -0.8, 2.2, 5.0], [-0.5, 1.6, -3.5, 4.2]]) { const g = binh(1.0); g.userData = { x, z, vx, vy, t0: 0.3 + S.fly.length * 0.18 }; S.fly.push(g); }
  // mảnh bay: mũ giáp vàng + mảnh mây
  S.papers = []; for (let i = 0; i < 18; i++) { let m; if (i % 3 === 0) { m = new THREE.Group(); const h = ball(m, 0.3, gold, 0, 0, 0, { cast: false }); h.scale.y = 0.72; add(m, new THREE.ConeGeometry(0.05, 0.22, 6), red, 0, 0.26, 0, { cast: false }); s.add(m); } else { m = ball(s, 0.16 + rnd() * 0.16, M(col5[i % 5], { emissive: col5[i % 5], emissiveIntensity: 0.6 }), 0, 0, 0, { cast: false }); } m.userData = { x: -5 + rnd() * 10, y: 0.5 + rnd() * 4, z: -4 + rnd() * 6, v: 1 + rnd() * 2, p: rnd() * 7 }; S.papers.push(m); }
  { const sk = group(S, 'stick', 0, 0, 0); cyl(sk, 0.11, 0.11, 4.6, M('#d9453a'), 0, 0, 0, { cast: false }); for (const y of [-2.35, 2.35]) cyl(sk, 0.145, 0.145, 0.7, M('#ffd23f'), 0, y, 0, { cast: false }); }
  S.big = new THREE.Group(); { const h = ball(S.big, 0.9, gold, 0, 0, 0, { cast: false }); h.scale.y = 0.75; add(S.big, new THREE.ConeGeometry(0.14, 0.6, 6), red, 0, 0.75, 0, { cast: false }); const br = cyl(S.big, 0.95, 0.95, 0.12, dkred, 0, -0.5, 0, { cast: false }); } s.add(S.big);
  return S;
};

// ---------- S006: tiệc sếp tổng (dùng sẵn banquet) / S007: buffet ----------
SETS.party = () => { const o = banquet(); const sil = plane(o.s, 3.2, 3.6, new THREE.MeshBasicMaterial({ map: tex(256, 288, (gg, w, h) => { gg.fillStyle = 'rgba(10,0,10,0.85)'; gg.beginPath(); gg.arc(128, 80, 56, 0, 7); gg.fill(); gg.beginPath(); gg.moveTo(30, 288); gg.quadraticCurveTo(40, 150, 128, 140); gg.quadraticCurveTo(216, 150, 226, 288); gg.fill(); gg.fillRect(70, 20, 116, 22); }), transparent: true, opacity: 0.8 }), 0, 6.6, -5.9, { cast: false }); const S = { s: o.s, p: {}, upd: o.update, ob: o }; for (let i = 0; i < 3; i++) { const pl = cyl(o.s, 0.9, 0.6, 0.12, M('#fff'), -3 + i * 3, 0.1, 7, { cast: false }); } return S; };
SETS.buf = () => { const o = buffet(); const S = { s: o.s, p: {}, upd: o.update, ob: o }; const lad = new THREE.Group(); lad.position.set(-2.5, 0, -1.9); o.s.add(lad); for (const x of [-0.35, 0.35]) box(lad, 0.08, 3.4, 0.08, M('#8a5c38'), x, 1.7, 0.2, { rz: -0.1 }); for (let i = 0; i < 7; i++) box(lad, 0.7, 0.06, 0.08, M('#8a5c38'), 0, 0.35 + i * 0.45, 0.2); return S; };

// ---------- S008: điện trời, cốc lưu ly ----------
SETS.palace = () => {
  const S = base({ bg: '#0c1a3a', fog: ['#10224a', 8, 34], hemi: ['#a8d8ff', '#1a2a5a', 1.2], sun: ['#9fd0ff', 1.0, [3, 8, 6]], light: ['rgba(150,220,255,0.85)', 'rgba(120,255,220,0.1)', 'rgba(10,20,80,0.4)'] }), s = S.s;
  dim(s, 0.7, 0.8);
  floor(s, tiles('#8fb8e8', '#6a98d0', 20, 20), 0, 80);
  const jade = M('#3fc9a0', { emissive: '#0d4a3a' }), gold2 = M('#ffc93c', { emissive: '#4d3200' });
  for (let i = 0; i < 9; i++) for (const x of [-4.2, 4.2]) { cyl(s, 0.42, 0.46, 8, jade, x, 4, -i * 3.2 - 0.5); cyl(s, 0.62, 0.62, 0.3, gold2, x, 0.15, -i * 3.2 - 0.5); cyl(s, 0.58, 0.58, 0.3, gold2, x, 7.8, -i * 3.2 - 0.5); }
  box(s, 14, 0.4, 40, M('#1c3a7a'), 0, 8.3, -14);
  for (let i = 0; i < 9; i++) glow(s, 0, 7.6, -i * 3.2, 4, '#9ff0d0', 0.45);
  // tiên nữ ở xa
  S.tien = null;
  S.cup = group(S, 'cup', 0, 3, 0); const glass = new THREE.MeshLambertMaterial({ color: '#8fe8ff', emissive: '#2a8aa8', transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  cyl(S.cup, 0.3, 0.2, 0.5, glass, 0, 0.25, 0, { cast: false }); cyl(S.cup, 0.2, 0.2, 0.04, M('#d8f6ff', { emissive: '#4a8aa8' }), 0, 0.02, 0, { cast: false }); glow(S.cup, 0, 0.25, 0, 0.9, '#bff4ff', 0.7);
  S.shards = []; for (let i = 0; i < 14; i++) { const m = box(s, 0.12, 0.02, 0.1, glass, 0, 0, 0, { cast: false }); m.userData = { v: V3((rnd() - 0.5) * 3, 1.5 + rnd() * 2.2, (rnd() - 0.5) * 2.4), w: V3(rnd() * 14, rnd() * 14, rnd() * 14) }; S.shards.push(m); }
  S.wisp = []; for (let i = 0; i < 4; i++) { const m = plane(s, 4.5, 1.4, new THREE.MeshBasicMaterial({ map: tex(256, 64, (gg, w, h) => { const rg = gg.createRadialGradient(128, 32, 4, 128, 32, 120); rg.addColorStop(0, 'rgba(255,255,255,0.7)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = rg; gg.fillRect(0, 0, 256, 64); }), transparent: true, depthWrite: false }), 0, 0, 0, { cast: false }); S.wisp.push(m); }
  S.curt = [-1, 1].map((d) => plane(s, 1.2, 6, new THREE.MeshBasicMaterial({ color: '#d9453a', transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, 0, 0, { cast: false }));
  return S;
};

// ---------- S009: rơi xuyên mây xuống trần gian ----------
SETS.fall = () => {
  const S = base({ bg: '#bfe0ff', fog: ['#d8ecff', 14, 58], hemi: ['#ffffff', '#8fa9d8', 1.7], sun: ['#fff3d0', 1.6, [4, 100, 6]], light: ['rgba(240,248,255,0.9)', 'rgba(255,240,215,0.07)', 'rgba(40,50,140,0.3)'] }), s = S.s;
  S.hemi = lightsOf(s).find((l) => l.isHemisphereLight);
  const decks = [[104, '#ffffff'], [64, '#ffd9b0'], [30, '#b8c4d8']];
  decks.forEach(([y, col]) => { const wm = M(col, { emissive: '#3a4466' }); for (let i = 0; i < 46; i++) { const x = -14 + rnd() * 28, z = -10 + rnd() * 12, r = 1.6 + rnd() * 2.2; ball(s, r, wm, x, y + (rnd() - 0.5) * 1.4, z, { cast: false }).scale.y = 0.55; } });
  // trần gian
  const gp = new THREE.Group(); s.add(gp); plane(gp, 200, 200, M('#7a8a78'), 0, -0.02, 0, { rx: -Math.PI / 2, cast: false });
  for (let i = 0; i < 90; i++) { const x = -22 + (i % 10) * 4.4 + rnd(), z = -16 + Math.floor(i / 10) * 4 + rnd(), w = 2 + rnd() * 1.5, h = 1.4 + rnd() * 1.4; box(gp, w, h, w, M(['#d9a066', '#c97a5a', '#e0b87a', '#c9b08a'][i % 4]), x, h / 2, z, { cast: false }); cyl(gp, 0, w * 0.85, 1.0, M(['#b5503a', '#9a4a50', '#7a5a8a'][i % 3]), x, h + 0.5, z, { seg: 4, ry: 0.78, cast: false }); }
  plane(gp, 3, 200, M('#5a606c'), 0, 0.01, 0, { rx: -Math.PI / 2, cast: false }); plane(gp, 200, 2.4, M('#5a606c'), 0, 0.011, -2, { rx: -Math.PI / 2, cast: false });
  box(gp, 3.2, 1.6, 3.2, M('#d9a066'), 0, 0.8, -0.5); cyl(gp, 0, 2.6, 1.3, M('#b5503a'), 0, 2.25, -0.5, { seg: 4, ry: 0.78, cast: false });
  return S;
};
const FALLC = [[120, new THREE.Color('#bfe0ff')], [100, new THREE.Color('#bfe0ff')], [68, new THREE.Color('#ffc890')], [50, new THREE.Color('#e8b0a0')], [30, new THREE.Color('#9fb0cc')], [0, new THREE.Color('#8ea0b8')]];
const fallCol = (y) => { for (let i = 1; i < FALLC.length; i++) if (y >= FALLC[i][0]) { const [y0, c0] = FALLC[i - 1], [y1, c1] = FALLC[i], q = (y - y1) / (y0 - y1); return c1.clone().lerp(c0, q); } return FALLC[FALLC.length - 1][1].clone(); };

// ---------- S014: hành lang tới phòng sếp ----------
SETS.hall = () => {
  const S = base({ bg: '#120e18', fog: ['#120e18', 6, 26], hemi: ['#ffe8d0', '#2a2030', 0.9], sun: ['#ffd8a8', 0.3, [0, 6, 4]], light: ['rgba(255,226,190,0.85)', 'rgba(255,210,160,0.1)', 'rgba(30,20,70,0.45)'] }), s = S.s;
  dim(s, 0.5, 0.2);
  const wall = M('#6a5a70'), tr = M('#3a2c40');
  box(s, 0.3, 4, 36, wall, -2.2, 2, -12); box(s, 0.3, 4, 36, wall, 2.2, 2, -12); box(s, 4.8, 0.3, 36, M('#2a2030'), 0, 4, -12);
  floor(s, tiles('#7a2a3a', '#8a3a4a', 40, 40), 0.01, 40);
  for (let i = 0; i < 10; i++) { const z = 3 - i * 3; box(s, 4.3, 0.12, 0.3, M('#fff0c8', { emissive: '#ffd890' }), 0, 3.85, z, { cast: false }); const pl = new THREE.PointLight('#ffd8a0', i % 2 ? 0.9 : 1.6, 8, 1.6); pl.position.set(0, 3.5, z); s.add(pl); box(s, 0.06, 3.0, 0.9, tr, -2.02, 1.7, z - 1.5); box(s, 0.06, 3.0, 0.9, tr, 2.02, 1.7, z - 1.5); }
  box(s, 2.4, 3.4, 0.2, M('#3a2418'), 0, 1.7, -17.8); plane(s, 2.0, 3.0, M('#ffd890', { emissive: '#ffb050' }), 0, 1.6, -17.68, { cast: false });
  plane(s, 1.8, 0.5, flatTex(540, 150, '#f6efdd', [['PHÒNG SẾP', 80, '#c9362f', 80]], '#c9a13c'), 0, 3.5, -17.68, { cast: false });
  glow(s, 0, 1.8, -17.5, 5, '#ffcf80', 0.9);
  for (const [x, z] of [[-1.7, -6], [1.7, -11]]) { const gp = group(S, 'plant' + (x < 0 ? 0 : 1), x, 0, z); gp.visible = true; plant(gp, 0, 0, 1.1); }
  S.p.plant0.visible = S.p.plant1.visible = true;
  return S;
};

// ---------- S015: bàn sếp, con dấu ----------
SETS.boss2 = () => {
  const S = SETS.boss(); const s = S.s;
  const pa = group(S, 'paper', 0.0, 1.07, 0.9); box(pa, 1.0, 0.03, 1.3, M('#fffdf6'), 0, 0, 0); for (const y of [-0.45, -0.3, -0.15, 0, 0.15]) plane(pa, 0.7, 0.03, M('#8a8f9e'), 0, 0.02, y, { rx: -Math.PI / 2, cast: false }); plane(pa, 0.8, 0.1, flatTex(640, 80, '#fffdf6', [['ĐƠN XIN TRỐN PHỎNG VẤN', 40, '#1b1a22', 40]]), 0, 0.02, -0.55, { rx: -Math.PI / 2, cast: false });
  plane(pa, 0.9, 0.34, new THREE.MeshBasicMaterial({ map: tex(512, 192, (gg) => { gg.save(); gg.translate(256, 96); gg.rotate(-0.1); gg.strokeStyle = '#d9382f'; gg.lineWidth = 12; gg.strokeRect(-230, -70, 460, 140); gg.fillStyle = '#d9382f'; gg.font = '900 76px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('KHÔNG DUYỆT', 0, 6, 420); gg.restore(); }), transparent: true }), 0, 0.025, 0.25, { rx: -Math.PI / 2, cast: false }).name = 'seal';
  const hd = group(S, 'hand', 0, 2, 1.2); box(hd, 0.5, 0.5, 1.6, M('#243a6a'), 0, 0.5, 0.9, { rx: -0.35 }); ball(hd, 0.26, M('#f3c9a0'), 0, 0.3, 0.2); cyl(hd, 0.2, 0.25, 0.34, M('#6a3a1c'), 0, -0.05, 0); box(hd, 0.7, 0.12, 0.5, M('#d9382f'), 0, -0.3, 0);
  return S;
};

// ---------- S013: ánh sáng đều ban ngày (không dải sáng, không chia mảng) ----------
STYLE.push({ shade: [1, 1, 1], light: [1.03, 1.0, 0.98], rays: ['rgba(255,255,255,0)', 0, 0], dust: 0.3, ref: 0, strength: 14, glow: 0.12, fg: [] });
SETS.line3 = () => SETS.line2();
// ---------- init ----------
Object.assign(LOOK, { line3: STYLE.length - 1, desk: 2, room2: 0, line2: 1, cave: 2, cloudo: 5, thien: 5, party: 3, buf: 4, palace: 5, fall: 5, hall: 0, boss2: 3 });
for (const k of ['line3', 'desk', 'room2', 'line2', 'cave', 'cloudo', 'thien', 'party', 'buf', 'palace', 'fall', 'hall', 'boss2']) FG[k] = [];
