
// =====================================================================
//  PHẦN KỂ CHUYỆN: toàn bộ kịch bản sau đoạn mở đầu
// =====================================================================
const TL = await (await fetch('full/tl.json')).json();
const BT = Object.fromEntries(TL.beats.map((b) => [b.id, b]));
const at = (id) => BT[id].v0, end = (id) => BT[id].v1, said = (id) => BT[id].s1;
const wd = (id, i) => TL.words[id][i][1];
const OPEN_END = at('sach');

for (const k of ['boss', 'client', 'bride', 'groom', 'kid1', 'kid2', 'thien']) REF[k] = refSeeds(person({ kind: k, mood: 'flat' }));
const reseed = (name) => { seed = 97; for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646; seed += 1; };

// ---------- đồ vật ----------
const gold = M('#ffc93c', { emissive: '#4d3200' });
const flatTex = (w, h, bg, lines, border) => new THREE.MeshBasicMaterial({ map: textTex(w, h, bg, lines, border) });
function group(S, name, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.home = [x, y, z]; S.s.add(g); S.p[name] = g; return g; }
function computer(g, broken) {
  box(g, 1.05, 0.74, 0.12, M('#2a2d38'), 0, 0.55, 0);
  const sc = plane(g, 0.94, 0.62, new THREE.MeshBasicMaterial({ color: '#07080c' }), 0, 0.55, 0.062, { cast: false });
  box(g, 0.1, 0.2, 0.1, M('#555a68'), 0, 0.12, -0.02); box(g, 0.5, 0.05, 0.3, M('#555a68'), 0, 0.02, 0);
  if (broken) for (const [x, y, r, w] of [[-0.2, 0.66, 0.7, 0.55], [0.12, 0.5, -0.6, 0.6], [0.02, 0.58, 1.4, 0.4], [-0.1, 0.42, 0.15, 0.45]]) plane(g, w, 0.018, new THREE.MeshBasicMaterial({ color: '#cfe8ff' }), x, y, 0.07, { rz: r, cast: false });
  return sc;
}
let _on, _bad;
const screenOn = () => (_on ||= textTex(470, 310, '#2f8fe0', [['XIN CHÀO!', 82, '#fff', 120], ['✓', 120, '#9dff8a', 228]]));
const screenBad = () => (_bad ||= textTex(470, 310, '#07080c', [['KHÔNG LÊN', 62, '#ff5a4a', 158]]));
function peach(g, r = 0.14) { ball(g, r, M('#ff9c8a', { emissive: '#4a1a10' }), 0, 0, 0); const l = ball(g, r * 0.6, M('#59b04a'), r * 0.35, r * 0.95, 0); l.scale.set(1, 0.35, 0.6); l.rotation.z = 0.5; return g; }
function ringMesh(g, r = 0.3) { add(g, new THREE.TorusGeometry(r, r * 0.17, 14, 40), gold, 0, 0, 0); const d = add(g, new THREE.OctahedronGeometry(r * 0.42), M('#d8f6ff', { emissive: '#4a8aa8', flatShading: true }), 0, r * 1.25, 0); d.scale.y = 0.85; return g; }
function cloudMesh(g, r = 0.36) { const w = M('#ffffff', { emissive: '#3a4466' }); for (const [x, y, z, k] of [[-0.62, 0, 0, 0.8], [-0.2, 0.1, 0.15, 1], [0.28, 0.06, 0.05, 1.05], [0.68, -0.02, 0, 0.75], [0.02, -0.08, 0.3, 0.8]]) ball(g, r * k, w, x, y, z, { cast: false }); return g; }

// ---------- bối cảnh ----------
function base(o) { const s = makeScene(o); s.userData.light = o.light || ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(30,40,110,0.33)']; return { s, p: {} }; }
const windowsWall = (s, wallCol, z, sill = '#efe3cc') => {
  const wall = M(wallCol), fr = M(sill);
  box(s, 2.4, 7, 0.3, wall, -4.8, 3.5, z); box(s, 2.4, 7, 0.3, wall, 4.8, 3.5, z); box(s, 7.2, 1.2, 0.3, wall, 0, 0.6, z); box(s, 7.2, 2.4, 0.3, wall, 0, 5.8, z);
  for (const x of [-3.6, -1.2, 1.2, 3.6]) box(s, 0.12, 3.4, 0.36, fr, x, 2.9, z);
  box(s, 7.3, 0.14, 0.5, fr, 0, 1.22, z + 0.05);
};
const city = (s, z, cols = ['#6c7fb0', '#8a6f9e', '#c07a6a', '#5f8f9c']) => { for (let i = 0; i < 24; i++) { const h = 1.5 + rnd() * 5, x = -15 + i * 1.3 + rnd(); box(s, 1 + rnd(), h, 1, M(cols[i % 4]), x, h / 2 - 1, z - rnd() * 7, { cast: false }); } };
const plant = (s, x, z, k = 1) => { cyl(s, 0.34 * k, 0.26 * k, 0.6 * k, M('#d96c47'), x, 0.3 * k, z); const leaf = M('#3f9a5a'); for (let i = 0; i < 16; i++) { const a = rnd() * 7, r = rnd() * 0.45 * k; const l = ball(s, 0.2 * k, leaf, x + Math.cos(a) * r, (0.8 + rnd() * 1.1) * k, z + Math.sin(a) * r); l.scale.set(0.7, 1.5, 0.5); l.rotation.set(rnd() - 0.5, rnd() * 3, rnd() - 0.5); } };

const SETS = {
  room() {
    const o = office(); o.update(9, 0.8);
    o.s.children.forEach((c) => { if (c.isMesh && c.geometry.parameters.height === 750 * K) c.visible = false; });
    return { s: o.s, p: {} };
  },
  line() { const o = lineup(); return { s: o.s, p: {} }; },
  shop() {
    const S = base({ bg: '#2a1020', fog: ['#4a1c30', 10, 28], hemi: ['#fff0e6', '#5a2a38', 1.55], sun: ['#ffe2c0', 1.75, [-4, 8, 6]] }), s = S.s;
    floor(s, tiles('#f4ead9', '#d9c3a4', 20, 20));
    box(s, 18, 9, 0.3, M('#8f2340'), 0, 4.5, -4.6); box(s, 18, 1.3, 0.34, M('#f4ead9'), 0, 0.65, -4.55);
    const wood = M('#5a2b24'), glass = new THREE.MeshBasicMaterial({ color: '#ffe9c4' });
    for (const x of [-3.2, 0, 3.2]) {
      box(s, 2.5, 3.1, 0.35, wood, x, 2.9, -4.35); plane(s, 2.25, 2.85, M('#f7d9a8', { emissive: '#6a4a20' }), x, 2.9, -4.16);
      for (let r = 0; r < 3; r++) { box(s, 2.25, 0.07, 0.4, gold, x, 1.85 + r * 0.95, -3.98); for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(x - 0.72 + i * 0.72, 2.2 + r * 0.95, -3.95); s.add(g); box(g, 0.34, 0.12, 0.3, M(['#c9362f', '#2f4b86', '#2fa39a'][(i + r) % 3]), 0, -0.26, 0); ringMesh(g, 0.15); } }
      glow(s, x, 3.1, -3.6, 2.8, '#ffd27a', 0.75);
    }
    plane(s, 3.4, 0.9, flatTex(1020, 270, '#2a1020', [['VIỄN CHÍ BẢO', 126, '#ffd86a', 140]], '#ffd86a'), 0, 5.15, -4.2);
    for (const x of [-4.9, 4.9]) { cyl(s, 0.3, 0.34, 9, M('#f4ead9'), x, 4.5, -3.6); plant(s, x * 0.8, -2.8); }
    for (const [x, z] of [[-2.9, 0.4], [2.9, 0.4]]) { box(s, 1.5, 0.85, 0.8, wood, x, 0.43, z - 1.2); box(s, 1.55, 0.06, 0.85, gold, x, 0.88, z - 1.2); for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(x - 0.45 + i * 0.45, 1.03, z - 1.2); s.add(g); ringMesh(g, 0.11); } }
    const big = group(S, 'bigring', 0, 2.9, -1.4); ringMesh(big, 0.5);
    return S;
  },
  work() {
    const S = base({ bg: '#1c2a44', fog: ['#7b92b8', 9, 30], hemi: ['#f4f8ff', '#5f5a68', 1.6], sun: ['#fff0d8', 1.8, [-5, 7, 5]], light: ['rgba(238,246,255,0.92)', 'rgba(255,244,224,0.07)', 'rgba(30,40,110,0.32)'] }), s = S.s;
    floor(s, planks(['#c9a67e', '#bd9871', '#d2b18a'], '#8a6544', 12, 12));
    windowsWall(s, '#5f86a8', -5.2); const out = sky('#3f8fe0', '#a8d6f5', '#ffe8c8'); out.scale.setScalar(0.4); s.add(out); city(s, -13);
    const wood = M('#8a5c38');
    for (const [x, z] of [[-3.3, -3.4], [0, -3.8], [3.3, -3.4]]) {
      box(s, 2.1, 0.1, 0.95, wood, x, 0.92, z); for (const d of [-0.95, 0.95]) box(s, 0.09, 0.9, 0.85, M('#4a4e5c'), x + d, 0.45, z);
      const g = new THREE.Group(); g.position.set(x, 0.97, z); s.add(g); const sc = computer(g); sc.material.color.set('#2f6f9a');
      box(s, 0.7, 1.1, 0.16, M('#2a2833'), x, 0.9, z - 0.9);
    }
    plant(s, -4.6, -1.6); plant(s, 4.6, -2.2);
    for (const x of [-2.4, 2.4]) { cyl(s, 0.012, 0.012, 2, M('#222'), x, 5.6, -1.5, { cast: false }); cyl(s, 0.1, 0.5, 0.35, M('#f2c230'), x, 4.5, -1.5, { cast: false }); glow(s, x, 4.3, -1.4, 2, '#ffd890', 0.8); }
    // bảng giá
    const rows = [['Chỉ việc: 3 quả đào', 330], ['Thái độ tốt: 5 quả', 480], ['Phí xe cộ: +cân đẩu vân', 630]];
    const board = group(S, 'price', 0, 0, 0.75);
    const mats = [-1, 0, 1, 2].map((hl) => flatTex(900, 760, '#fff6dd', [['BẢNG GIÁ', 140, '#c9362f', 105], ['giúp đồng nghiệp', 66, '#2f4b86', 210], ...rows.map(([t, y], i) => [t, i === 2 ? 60 : 76, i === hl ? '#c9362f' : '#1b1a22', y])], '#c9362f'));
    const face0 = plane(board, 1.9, 1.6, mats[0], 0, 1.0, 0.06); box(board, 2.02, 1.72, 0.1, M('#7a4a2c'), 0, 1.0, 0);
    board.userData.face = face0; board.userData.mats = mats;
    const half = [-1, 1].map((d) => { const g = group(S, d < 0 ? 'tearL' : 'tearR', d * 0.48, 1.0, 0.8); const m = mats[0].map.clone(); m.repeat.set(0.5, 1); m.offset.set(d < 0 ? 0 : 0.5, 0); m.needsUpdate = true; plane(g, 0.95, 1.6, new THREE.MeshBasicMaterial({ map: m, side: THREE.DoubleSide }), 0, 0, 0); return g; });
    // đào, dấu sai, dấu đúng
    for (let i = 0; i < 18; i++) peach(group(S, 'peach' + i), 0.12);
    const mark = (name, txt, col, x, y, z, w = 0.8) => { const g = group(S, name, x, y, z); plane(g, w, w, new THREE.MeshBasicMaterial({ map: textTex(256, 256, col, [[txt, 190, '#fff', 138]], '#fff') }), 0, 0, 0, { cast: false }); return g; };
    mark('x0', '✗', '#d9453a', -1.7, 2.65, -0.3, 0.55); mark('x1', '✗', '#d9453a', 0, 2.85, -0.4, 0.55); mark('x2', '✗', '#d9453a', 1.7, 2.65, -0.3, 0.55); mark('ok', '✓', '#3f9f56', 0.62, 2.28, 0.2, 0.5);
    for (let i = 0; i < 36; i++) { const g = group(S, 'paper' + i); box(g, 0.5, 0.045, 0.36, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3]), 0, 0, 0); }
    // bàn trước mặt + ly trà + sách
    const desk = group(S, 'desk', 0.75, 0, 1.0);
    box(desk, 1.5, 0.12, 0.8, M('#7a4a2c'), 0, 0.82, 0); for (const d of [-0.65, 0.65]) box(desk, 0.1, 0.8, 0.7, M('#4a2e1c'), d, 0.4, 0);
    const cup = group(S, 'cup', 0.5, 1.02, 1.12);
    cyl(cup, 0.2, 0.14, 0.3, M('#f5f2ea', { emissive: '#22201c' }), 0, 0, 0); cyl(cup, 0.17, 0.17, 0.02, M('#b9742e', { emissive: '#3a2008' }), 0, 0.15, 0); add(cup, new THREE.TorusGeometry(0.1, 0.028, 8, 20), M('#f5f2ea'), 0.21, 0, 0);
    const book = group(S, 'book', 0.5, 2.0, 1.15); box(book, 0.5, 0.1, 0.36, M('#8fa8b4', { emissive: '#14242c' }), 0, 0, 0); box(book, 0.44, 0.104, 0.1, M('#f0e6c8'), 0, 0, 0.08);
    for (let i = 0; i < 16; i++) ball(group(S, 'drop' + i), 0.035 + (i % 3) * 0.012, M('#8fdcff', { emissive: '#1c5a80' }), 0, 0, 0);
    // máy tính của HR + ổ điện
    const pc = group(S, 'pc', 0.75, 0.88, 0.95); pc.userData.screen = computer(pc);
    const pc2 = group(S, 'pc2', 0.75, 0.88, 0.95); pc2.userData.screen = computer(pc2);
    const old1 = group(S, 'old1', -1.55, 0.02, 1.2); computer(old1, true); const old2 = group(S, 'old2', -1.2, 0.45, 1.3); computer(old2, true);
    const sock = group(S, 'socket', 1.75, 0.5, 0.2); box(sock, 0.4, 0.5, 0.1, M('#f5efe2', { emissive: '#33302a' }), 0, 0, 0); for (const x of [-0.08, 0.08]) box(sock, 0.05, 0.12, 0.05, M('#222'), x, 0.04, 0.05); box(sock, 0.5, 0.9, 0.08, M('#5f86a8'), 0, -0.05, -0.08);
    const plugG = group(S, 'plug', 0, 0, 0); box(plugG, 0.18, 0.16, 0.22, M('#f5efe2'), 0, 0, 0); for (const x of [-0.05, 0.05]) box(plugG, 0.03, 0.03, 0.14, M('#cfd6df'), x, 0, -0.17);
    // lịch + bảng ghi lỗi
    const wb = group(S, 'white', 0, 1.75, -0.9);
    const wbm = [flatTex(960, 620, '#ffffff', [['LỖI: QUÊN CẮM ĐIỆN', 78, '#c9362f', 150], ['', 60, '#222', 300]], '#8a8f9e'), flatTex(960, 620, '#ffffff', [['LỖI: QUÊN CẮM ĐIỆN', 78, '#c9362f', 150], ['CÁCH SỬA:', 74, '#2f4b86', 310], ['xem ổ điện TRƯỚC', 82, '#1b1a22', 450]], '#8a8f9e')];
    wb.userData.face = plane(wb, 2.3, 1.48, wbm[0], 0, 0, 0.05); wb.userData.mats = wbm; box(wb, 2.4, 1.58, 0.08, M('#8a8f9e'), 0, 0, 0);
    return S;
  },
  rain() {
    const S = base({ bg: '#5d6f8c', fog: ['#7587a3', 8, 30], hemi: ['#dfe9ff', '#46506a', 1.6], sun: ['#cfe0ff', 1.3, [-3, 8, 4]], light: ['rgba(214,232,255,0.92)', 'rgba(190,215,255,0.07)', 'rgba(20,30,90,0.36)'] }), s = S.s;
    s.add(sky('#2f3b58', '#6d7f9c', '#aab6c8', true, 0.35));
    floor(s, noise('#6d7a6a', ['#5d6a5a', '#7d8a76', '#4e5a4c'], 2600, 14, 14), 0, 200);
    plane(s, 2.8, 60, M('#9aa3ac'), 0, 0.008, 0, { rx: -Math.PI / 2, cast: false });
    const red = M('#a8352c'), roof = M('#3d4a63');
    for (const x of [-1.9, 1.9]) cyl(s, 0.2, 0.24, 3.4, red, x, 1.7, -5);
    box(s, 5.2, 0.3, 0.7, red, 0, 3.5, -5); box(s, 6.2, 0.25, 1.4, roof, 0, 3.85, -5); box(s, 4.6, 0.25, 1.1, roof, 0, 4.15, -5);
    plane(s, 1.9, 0.62, flatTex(570, 186, '#1f2a44', [['TÂY THIÊN', 92, '#ffd23f', 98]], '#ffd23f'), 0, 2.95, -4.6);
    for (let i = 0; i < 60; i++) { const x = -20 + rnd() * 40, z = -22 + rnd() * 26; if (Math.abs(x) < 3 && z > -9) continue; cyl(s, 0.1, 0.13, 1, M('#4a3a30'), x, 0.5, z); cyl(s, 0, 0.7 + rnd() * 0.4, 1.9, M(['#2f5a4a', '#3a6a52'][i % 2]), x, 1.9, z, { seg: 8 }); }
    const water = new THREE.MeshBasicMaterial({ color: '#c7d6ee', transparent: true, opacity: 0.4 });
    for (let i = 0; i < 12; i++) { const m = plane(s, 0.5 + rnd(), 0.25 + rnd() * 0.4, water, -3 + rnd() * 6, 0.015, -3 + rnd() * 6, { rx: -Math.PI / 2, cast: false }); m.receiveShadow = false; }
    const rm = new THREE.MeshBasicMaterial({ color: '#dbe9ff', transparent: true, opacity: 0.55 });
    S.rain = [];
    for (let i = 0; i < 260; i++) { const m = plane(s, 0.012, 0.28 + rnd() * 0.2, rm, -6 + rnd() * 12, 0, -6 + rnd() * 10, { rz: 0.16, cast: false }); m.userData = { y: rnd() * 7, v: 8 + rnd() * 4 }; S.rain.push(m); }
    return S;
  },
  door() {
    const S = base({ bg: '#8fc8f0', fog: ['#bfe0f8', 14, 45], hemi: ['#ffffff', '#7a8a60', 1.6], sun: ['#fff2d0', 1.8, [5, 8, 6]] }), s = S.s;
    s.add(sky('#3f86d8', '#a8d6f8', '#fff2d8'));
    floor(s, noise('#7cc062', ['#68ac50', '#94d478', '#549a42'], 2600, 14, 14), 0, 200);
    plane(s, 1.8, 9, M('#d9bc94'), 0, 0.01, 2.5, { rx: -Math.PI / 2, cast: false });
    const wall = M('#f6dcb2'), trim = M('#fbf3e4');
    box(s, 3.2, 4.2, 0.4, wall, -2.35, 2.1, -2); box(s, 3.2, 4.2, 0.4, wall, 2.35, 2.1, -2); box(s, 1.5, 1.5, 0.4, wall, 0, 3.45, -2);
    box(s, 1.5, 2.7, 0.1, M('#5a3a2a', { emissive: '#2a1808' }), 0, 1.35, -2.5);
    for (const d of [-1, 1]) box(s, 0.14, 2.75, 0.5, trim, d * 0.8, 1.37, -2); box(s, 1.74, 0.14, 0.5, trim, 0, 2.76, -2);
    for (const x of [-2.4, 2.4]) { box(s, 1.2, 1.2, 0.1, trim, x, 2.0, -1.76); box(s, 1.02, 1.02, 0.1, M('#7fb8e8', { emissive: '#1a3a5a' }), x, 2.0, -1.73); box(s, 0.07, 1.02, 0.1, trim, x, 2.0, -1.7); box(s, 1.02, 0.07, 0.1, trim, x, 2.0, -1.7); box(s, 1.3, 0.22, 0.35, M('#c9362f'), x, 1.28, -1.65); for (let i = 0; i < 6; i++) ball(s, 0.09, M(['#ff8fae', '#ffd23f', '#ff6a5a'][i % 3]), x - 0.5 + i * 0.2, 1.47, -1.62); }
    for (const d of [-1, 1]) box(s, 4.4, 0.25, 2.2, M('#c9553f'), d * 1.9, 4.75, -2, { rz: -d * 0.35 });
    plane(s, 1.5, 0.5, flatTex(450, 150, '#c9362f', [['SONG HỶ', 76, '#ffd86a', 80]], '#ffd86a'), 0, 3.3, -1.74);
    const door = group(S, 'door', -0.72, 0, -1.9); box(door, 1.44, 2.65, 0.12, M('#a8352c'), 0.72, 1.33, 0); ball(door, 0.07, gold, 1.25, 1.3, 0.1);
    for (const [x, z] of [[-3.6, 0.2], [3.6, 0.4], [-4.5, -4], [4.8, -4]]) plant(s, x, z, 1.15);
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (1.3 + rnd() * 3), z = -1 + rnd() * 4; ball(s, 0.1, M(['#ff8fae', '#ffd23f', '#ffffff'][i % 3]), x, 0.1, z); }
    return S;
  },
  lobby() {
    const S = base({ bg: '#2a3550', fog: ['#8c9cc0', 10, 30], hemi: ['#ffffff', '#6a6478', 1.65], sun: ['#fff2da', 1.6, [4, 8, 6]], light: ['rgba(240,244,255,0.92)', 'rgba(255,240,220,0.07)', 'rgba(40,40,110,0.30)'] }), s = S.s;
    floor(s, tiles('#e9e4f0', '#bdb4cc', 18, 18));
    windowsWall(s, '#6a4f8f', -4.6, '#e9e4f0'); const out = sky('#5a7fd8', '#c0c8f0', '#ffe0cc'); out.scale.setScalar(0.4); s.add(out); city(s, -12, ['#8a7fb8', '#b07f9e', '#6f8fb0', '#c0907a']);
    plane(s, 2.8, 0.8, flatTex(840, 240, '#ffffff', [['KHÁCH HÀNG', 112, '#7b4fa8', 126]], '#7b4fa8'), 0, 5.1, -4.4);
    box(s, 1.9, 1.0, 0.7, M('#4a3a66'), -3.2, 0.5, -2.6); box(s, 2.0, 0.1, 0.8, gold, -3.2, 1.03, -2.6);
    plant(s, 3.9, -2.4); plant(s, -4.6, -0.6);
    for (const x of [-3, 3]) glow(s, x, 4.6, -3.6, 3, '#fff0d0', 0.7);
    return S;
  },
  bus() {
    const S = base({ bg: '#f0a878', fog: ['#e8b090', 14, 50], hemi: ['#ffe8d4', '#6a4a52', 1.55], sun: ['#ffd098', 2.1, [-7, 6, 4]], light: ['rgba(255,222,190,0.92)', 'rgba(255,210,175,0.09)', 'rgba(50,30,120,0.36)'] }), s = S.s;
    s.add(sky('#5a4a98', '#e88a90', '#ffd49a', true, 0.35));
    floor(s, noise('#7a7480', ['#6a6470', '#8a8490', '#5a5460'], 2200, 14, 14), 0, 200);
    plane(s, 60, 1.6, M('#c9bfb0'), 0, 0.01, -1.2, { rx: -Math.PI / 2, cast: false });
    for (let i = 0; i < 14; i++) plane(s, 1.1, 0.14, M('#f5efe2'), -13 + i * 2, 0.012, 2.4, { rx: -Math.PI / 2, cast: false });
    city(s, -12, ['#8a5a78', '#b0685a', '#6a5a8a', '#a87a58']);
    cyl(s, 0.06, 0.06, 2.9, M('#444a58'), 1.35, 1.45, -1.2); plane(s, 1.2, 0.72, flatTex(600, 360, '#2f4b86', [['TRẠM', 110, '#fff', 110], ['XE BUÝT', 110, '#ffd23f', 250]], '#fff'), 1.35, 2.85, -1.14);
    const post = M('#59607a'); for (const x of [-2.3, -0.3]) cyl(s, 0.05, 0.05, 2.5, post, x, 1.25, -1.7); box(s, 2.6, 0.12, 1.1, M('#c9553f'), -1.3, 2.55, -1.5); box(s, 2.0, 0.12, 0.45, M('#8a5c38'), -1.3, 0.55, -1.55);
    return S;
  },
  road() {
    const S = base({ bg: '#bfe0ff', fog: ['#cfe6ff', 18, 70], hemi: ['#ffffff', '#7a9a58', 1.65], sun: ['#fff0c8', 1.9, [6, 8, 5]] }), s = S.s;
    s.add(sky('#3f7fd8', '#a8d4ff', '#fff0cc'));
    floor(s, noise('#86c264', ['#72ae52', '#9ed67c', '#5e9a44'], 2600, 14, 14), 0, 200);
    plane(s, 120, 3.2, M('#e0c39a'), 0, 0.01, 0, { rx: -Math.PI / 2, cast: false });
    for (let i = 0; i < 26; i++) { const x = -45 + i * 3.6 + rnd() * 2, h = 4 + rnd() * 9; cyl(s, 0, 3 + rnd() * 3, h, M(['#6f9ac0', '#5f88ac', '#84acc8'][i % 3]), x, h / 2 - 0.5, -22 - rnd() * 14, { seg: 7, cast: false }); }
    for (let i = 0; i < 50; i++) { const x = -30 + rnd() * 60, z = (i % 3 ? -3 - rnd() * 12 : 3 + rnd() * 2); cyl(s, 0.09, 0.12, 0.8, M('#6b4228'), x, 0.4, z); ball(s, 0.55 + rnd() * 0.35, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.15, z); }
    const c = group(S, 'cloud', 0, 0.4, 0.2); cloudMesh(c);
    return S;
  },
  boss() {
    const S = base({ bg: '#241a2c', fog: ['#3a2a40', 10, 28], hemi: ['#fff2e4', '#4a2a30', 1.5], sun: ['#ffdcae', 1.8, [-5, 7, 5]] }), s = S.s;
    floor(s, planks(['#8a4a34', '#7a402c', '#96543c'], '#3a1c12', 12, 12));
    box(s, 16, 9, 0.3, M('#3f3350'), 0, 4.5, -4.2);
    for (const x of [-3.6, 3.6]) { box(s, 2.2, 4, 0.5, M('#5a3422'), x, 2, -3.9); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) box(s, 0.12, 0.5 + rnd() * 0.2, 0.2, M(['#e2483b', '#f2c230', '#2fa39a', '#5a6f96', '#f5efe2'][(i + r) % 5]), x - 0.95 + i * 0.17, 0.62 + r * 0.9, -3.62); }
    plane(s, 2.5, 1.1, flatTex(750, 330, '#f6efdd', [['PHÒNG SẾP', 110, '#c9362f', 172]], '#c9a13c'), 0, 3.55, -4.0);
    box(s, 2.6, 0.16, 1.0, M('#6a3a24'), 0, 0.98, 0.7); box(s, 2.4, 0.9, 0.1, M('#4a2616'), 0, 0.47, 1.12);
    cyl(s, 0.09, 0.07, 0.2, M('#2fa39a'), -0.9, 1.16, 0.65); box(s, 0.5, 0.05, 0.36, M('#f5efe2'), 0.85, 1.09, 0.8, { ry: -0.3 });
    glow(s, 0, 4.6, -2, 6, '#ffcf90', 0.5);
    return S;
  },
  ...Object.fromEntries(Object.entries({
    chan: ['CHÂN', '#0f5c58', '#2fa39a', '#bff2e4'], thien: ['THIỆN', '#1f5c2a', '#57a845', '#e4f8c0'], my: ['MỸ', '#7a1f56', '#d9589a', '#ffd9ee'],
    tri: ['TRÍ', '#17316e', '#3d6fd6', '#cfe2ff'], tin: ['TÍN', '#6e1a18', '#c9362f', '#ffd2b8'], toc: ['TỐC', '#8a3a0a', '#f08a24', '#ffe8b0'],
  }).map(([key, [word, dark, mid, light]]) => [key, () => {
    const S = base({ bg: dark, fog: [dark, 11, 34], hemi: ['#ffffff', mid, 1.55], sun: ['#fff2da', 1.75, [-4, 8, 6]] }), s = S.s;
    const dome = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, dark); gr.addColorStop(0.48, mid); gr.addColorStop(0.6, light); gr.addColorStop(1, dark); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), new THREE.MeshBasicMaterial({ map: dome, side: THREE.BackSide, fog: false, depthWrite: false })));
    floor(s, tex(512, 512, (g) => { g.fillStyle = mid; g.fillRect(0, 0, 512, 512); g.fillStyle = dark; g.globalAlpha = 0.35; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256); }, 22, 22), 0, 90);
    cyl(s, 2.7, 2.9, 0.12, M(light), 0, 0.0, 0.1, { seg: 48 }); cyl(s, 3.15, 3.35, 0.07, M(dark), 0, -0.005, 0.1, { seg: 48 });
    // chữ khổng lồ nhiều lớp phía sau
    const wm = (col, op) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 420; const g = c.getContext('2d'); g.font = `900 ${word.length > 4 ? 270 : 330}px Phudu`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(word, 512, 230); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false }); };
    for (const [z, y, op, col] of [[-7.4, 3.35, 0.28, dark], [-7.0, 3.5, 0.95, light]]) plane(s, 7.2, 2.95, wm(col, op), 0, y, z, { cast: false });
    // cột và hình khối trôi tạo chiều sâu
    for (const x of [-4.6, -3.4, 3.4, 4.6]) { const z = Math.abs(x) > 4 ? -2.5 : -5.5; cyl(s, 0.26, 0.3, 7.5, M(light), x, 3.7, z); cyl(s, 0.42, 0.42, 0.22, M(dark), x, 0.18, z); }
    S.float = [];
    const geos = [() => new THREE.IcosahedronGeometry(0.22), () => new THREE.TorusGeometry(0.22, 0.07, 10, 24), () => new THREE.BoxGeometry(0.3, 0.3, 0.3), () => new THREE.SphereGeometry(0.18, 16, 12)];
    for (let i = 0; i < 28; i++) { const side = i % 2 ? 1 : -1; const m = add(s, geos[i % 4](), M([light, mid, '#ffffff', '#ffd23f'][(i * 7) % 4], { emissive: '#222222', flatShading: true }), side * (1.7 + rnd() * 3.6), 0.6 + rnd() * 5.2, -5.5 + rnd() * 4.5, { cast: false }); m.userData = { y: m.position.y, p: rnd() * 7, v: 0.4 + rnd() }; S.float.push(m); }
    glow(s, 0, 3, -6, 10, light, 0.65); glow(s, -2.8, 1.2, -2, 2.2, '#ffffff', 0.4); glow(s, 2.8, 4.4, -3, 2.4, '#ffffff', 0.4);
    // đạo cụ dùng trong phần giải thích
    for (let i = 0; i < 3; i++) { const g = group(S, 'tick' + i, 0, 0, 0); box(g, 0.5, 0.5, 0.18, M('#ffffff', { emissive: '#333333' }), 0, 0, 0); plane(g, 0.42, 0.42, new THREE.MeshBasicMaterial({ map: textTex(256, 256, '#3f9f56', [['✓', 210, '#fff', 138]]) }), 0, 0, 0.1); }
    const cross = group(S, 'cross', 0, 2.5, 0.4); for (const r of [0.78, -0.78]) box(cross, 1.5, 0.2, 0.14, M('#ff3b30', { emissive: '#6a0a08' }), 0, 0, 0, { rz: r });
    const ring = group(S, 'ring', 0, 2.7, 0); ringMesh(ring, 0.34);
    for (let i = 0; i < 3; i++) { const g = group(S, 'crate' + i, 0, 0, 0); box(g, 0.62, 0.5, 0.5, M(['#d3a268', '#c08e55', '#deb27a'][i]), 0, 0, 0); box(g, 0.14, 0.51, 0.51, M('#f0d9ac'), 0, 0, 0); }
    for (let i = 0; i < 14; i++) peach(group(S, 'peach' + i), 0.13);
    for (let i = 0; i < 4; i++) { const g = group(S, 'step' + i, 0, 0, 0); box(g, 0.8, 0.28 * (i + 1), 0.6, M(['#ffffff', '#ffe8b0', '#ffd23f', '#ff9c4a'][i]), 0, 0.14 * (i + 1), 0); }
    const portrait = group(S, 'portrait', 0, 2.05, -0.9);
    box(portrait, 1.9, 2.3, 0.14, gold, 0, 0, 0); plane(portrait, 1.66, 2.06, M('#cfe4ff', { emissive: '#2a3a55' }), 0, 0, 0.08);
    plane(portrait, 1.9, 0.46, flatTex(760, 184, '#2f4b86', [['SẾP THIỆN', 118, '#fff', 98]], '#ffd23f'), 0, -1.4, 0.09);
    const big = group(S, 'bigplug', 1.35, 0.9, -0.4); box(big, 0.55, 0.5, 0.35, M('#f5efe2'), 0, 0, 0); for (const x of [-0.14, 0.14]) box(big, 0.07, 0.07, 0.3, gold, x, 0, -0.3); const cable = add(big, new THREE.TorusGeometry(0.5, 0.06, 10, 30, Math.PI), M('#2a2833'), 0.5, 0, 0.1, { rx: Math.PI });
    const small = group(S, 'seed', 0, 0, 0.2); box(small, 0.34, 0.34, 0.34, M('#ffd23f', { emissive: '#4a3000' }), 0, 0.17, 0);
    return S;
  }])),
};
const setCache = {};
function getSet(name) {
  if (!setCache[name]) { reseed(name); setCache[name] = SETS[name](); setCache[name].cast = {}; setCache[name].name = name; }
  return setCache[name];
}
function who(S, key) {
  if (!S.cast[key]) {
    const kind = key.split('_')[0];
    const a = actor(S.s, 0, 0, 0, 1); a.kind = kind;
    S.cast[key] = { a, b: blob(S.s, 0, 0, 1), kind };
  }
  return S.cast[key];
}

// ---------- kiểu dáng ----------
const sin = Math.sin, abs = Math.abs, cos = Math.cos;
const HIPS = { aL: 50, aR: 50, eL: -105, eR: -105 };
const PRAY = { aL: 34, aR: 34, eL: -125, eR: -125 };
const HOLD = { aL: 28, aR: 28, eL: -98, eR: -98 };
const SHOW = { aR: 60, eR: 100, aL: 24, eL: 8 };
const POINT = { aR: 96, eR: 2, aL: 24, eL: 8 };
const UP = (t) => ({ aL: 148 + sin(t * 14) * 14, aR: 148 + cos(t * 14) * 14, eL: 18, eR: 18 });
const TALKING = (t) => ({ aR: 58 + sin(t * 7) * 22, eR: 46 + sin(t * 5) * 26, aL: 30 + sin(t * 4) * 8, eL: 10 });
const mouth = (t) => abs(sin(t * 13)) * 0.9;
const hop = (t, v = 8, h = 0.12) => abs(sin(t * v)) * h;
const pop = (k, d = 0.28) => back(k / d);
const walkIn = (k, d, x0, x1) => ({ x: io(k, 0, d, x0, x1), walk: k < d ? k * 14 : null });
const c = (x, z, p, o = {}) => ({ x, z, p, y: 0, s: 1, ...o });

// ---------- phông máy quay ----------
// [lệch ngang (độ), khoảng cách, cao hơn điểm nhìn, x, y, z, góc ống kính]
const WIDE = (x = 0, d = 7.6) => [0, d, 1.2, x, 1.2, 0, 46];
const MID = (x = 0, d = 5.0, yaw = 0) => [yaw, d, 0.65, x, 1.15, 0, 44];
const CLOSE = (x = 0, y = 1.5, z = 0, d = 3.2, yaw = 0) => [yaw, d, 0.3, x, y, z, 40];

const SHOTS = [];
const shot = (t, set, cam, to, cast, o = {}) => SHOTS.push({ t, set, cam, to, cast, ...o });
const stageProps = (S, k, V) => { S.float.forEach((m) => { m.position.y = m.userData.y + sin(V * m.userData.v + m.userData.p) * 0.28; m.rotation.set(V * m.userData.v * 0.6, V * 0.7 + m.userData.p, 0); }); };
const place = (S, name, x, y, z, s = 1) => { const g = S.p[name]; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(0, 0, 0); return g; };

// ================= LÝ LỊCH SẠCH + SẾP KHÔNG DUYỆT =================
shot(at('sach'), 'line', [-14, 4.6, 0.5, 1.15, 1.2, 0.4, 42], [-6, 3.5, 0.35, 1.0, 1.3, 0.4, 38], (k, u, V) => ({
  horse: c(1.0, 0.4, { mood: V > wd('sach', 7) ? 'grin' : 'smug', sparkle: V > wd('sach', 5), t: V }, { y: V > wd('sach', 7) ? hop(V, 10, 0.1) : 0, s: 1.05 }),
}));
shot(at('sau'), 'room', [8, 7.5, 1.6, -0.4, 1.5, -1, 50], [-6, 6.2, 1.0, -0.3, 1.7, -1.5, 46], (k, u, V) => ({
  hr: c(-0.75, 0.15, { mood: 'happy', talk: mouth(V), ...POINT, aR: 130, look: 0.5 }, { s: 1.0 }),
}), { six: true });
shot(at('nhin'), 'room', [-4, 3.4, 0.25, 0, 1.55, 0, 38], [2, 2.9, 0.2, 0, 1.55, 0, 36], (k, u, V) => ({
  hr: c(0, 0, { mood: V > wd('nhin', 3) ? 'flat' : 'shock', look: sin(k * 7) * 0.8, emote: ['sweat'] }),
}));
shot(at('nhin') + 0.6, 'line', [0, 7.4, 1.0, 0, 1.15, 0, 46], [0, 8.0, 1.1, 0, 1.15, 0, 46], (k, u, V) => ({
  dt: c(-1.35, -0.3, { mood: 'calm', ...PRAY }, { s: 0.92 }), nk: c(-0.45, 0.35, { mood: 'smug', ...HIPS, tilt: -8 }, { s: 0.92 }),
  bg: c(0.5, -0.2, { mood: 'happy', aR: 100 + sin(V * 12) * 25, eR: 40 }, { s: 0.92 }), st: c(1.35, 0.4, { mood: 'worry', emote: ['sweat'], ...HOLD, hold: 'wet', et: V }, { s: 0.92 }),
}));
shot(at('xin'), 'boss', MID(0, 5.4, -12), MID(0, 4.6, -6), (k, u, V) => ({
  boss: c(0.55, -0.2, { mood: 'flat', aL: 40, eL: -100, aR: 40, eR: -100, sit: false }, { s: 1.05 }),
  hr: c(-0.6, 1.6, { mood: 'cry', talk: mouth(V), ...PRAY, look: 0.9, tilt: 6, bob: sin(V * 30) * 3 }, { y: -0.18, s: 0.92 }),
}));
shot(wd('xin', 4), 'boss', CLOSE(-0.8, 1.45, 1.6, 2.9, -16), CLOSE(-0.8, 1.45, 1.6, 2.5, -10), (k, u, V) => ({
  hr: c(-0.8, 1.65, { mood: 'cry', talk: mouth(V), ...PRAY, look: 0.7, tilt: sin(V * 9) * 5, et: V }),
}));
shot(at('khong'), 'boss', CLOSE(0.5, 1.55, -0.2, 3.4, 8), CLOSE(0.5, 1.55, -0.2, 2.7, 0), (k, u, V) => ({
  boss: c(0.5, -0.2, { mood: 'angry', ...HIPS, tilt: sin(k * 22) * (V > said('khong') ? 0 : 6), look: -sin(k * 16) * 0.4 }, { s: 1.05 }),
}), { shake: [[said('khong') - at('khong') + 0.05, 0.14, 0.25]] });

// ================= 1. CHÂN =================
const counter = (S) => {};
shot(at('c1'), 'shop', [24, 7.6, 1.7, 0, 1.4, 0, 52], [6, 5.8, 0.9, 0, 1.35, 0, 46], (k, u, V) => ({
  hr: c(-0.8, 0.6, { mood: 'flat', ...POINT, aR: 80, talk: 0, look: 0.7 }),
  bg: c(0.7, 0.1, { mood: V > wd('c1', 3) ? 'grin' : 'happy', ...SHOW, hold: 'ring', look: -0.4, sq: sin(k * 9) * 0.03 }, { s: 1.08 }),
}));
shot(at('c2'), 'shop', CLOSE(0.75, 1.5, 0.1, 3.6, -14), CLOSE(0.75, 1.5, 0.1, 3.1, -4), (k, u, V) => ({
  bg: c(0.75, 0.1, { mood: 'smug', ...TALKING(V), talk: mouth(V), emote: ['sparkle'], tilt: sin(V * 6) * 7, et: V }, { s: 1.08 }),
}));
shot(at('c3'), 'shop', [14, 3.9, 0.3, 0.75, 1.45, 0.1, 42], [-10, 3.4, 0.2, 0.85, 1.5, 0.1, 40], (k, u, V) => ({
  bg: c(0.75, 0.1, { mood: V > wd('c3', 6) ? 'grin' : 'sparkle', talk: mouth(V), ...SHOW, aR: 60 + sin(V * 8) * 8, hold: 'ring', emote: ['heart'], tilt: sin(V * 5) * 8, et: V }, { s: 1.08 }),
}));
shot(at('c4'), 'shop', MID(0, 5.2, 8), MID(0.1, 4.8, 3), (k, u, V) => ({
  hr: c(-0.65, 0.5, { mood: 'smug', ...POINT, talk: V < said('c4') ? mouth(V) : 0, look: 0.8 }),
  bg: c(0.8, 0.1, { mood: V > wd('c4', 3) ? 'scared' : 'happy', ...SHOW, hold: 'ring', emote: V > wd('c4', 3) ? ['!', 'sweat'] : [], look: -0.5, et: V }, { s: 1.08 }),
}));
const pullT = said('c4') + 0.05;
shot(pullT, 'shop', CLOSE(0.8, 1.45, 0.1, 3.4, 12), CLOSE(0.8, 1.45, 0.1, 2.8, 6), (k, u, V) => ({
  bg: c(0.8, 0.1, { mood: 'rage', aR: 55, eR: 75, aL: 55, eL: 75, hold: 'ring', emote: ['vein', 'sweat'], sq: sin(V * 34) * 0.07, bob: sin(V * 40) * 4, et: V }, { s: 1.08 }),
}), { shake: [[0.02, 0.05, 0.05], [0.35, 0.05, 0]] });
shot(pullT + 0.65, 'shop', [-6, 10.0, 1.1, -0.12, 1.15, 0.2, 48], [3, 9.4, 1.0, -0.12, 1.15, 0.2, 48], (k, u, V) => {
  const heave = sin(k * 8.5), lean = -10 - heave * 9;
  return {
    bg: c(1.35, 0.15, { mood: 'cry', aL: 92, eL: 0, aR: 30, eR: -50, lean: heave * 6, sq: heave * 0.07, et: V, hold: 'ring' }, { s: 1.0 }),
    hr: c(0.35 - heave * 0.08, 0.2, { mood: 'rage', aR: 94, eR: 0, aL: 80, eL: 10, lean, emote: ['sweat'], et: V }, { s: 0.92 }),
    nk: c(-0.6 - heave * 0.12, 0.25, { mood: 'rage', aR: 94, eR: 0, aL: 80, eL: 10, lean, et: V }, { s: 0.92 }),
    horse: c(-1.65 - heave * 0.14, 0.3, { mood: 'grin', walk: heave * 2, t: V }, { s: 0.85 }),
  };
}, { shake: [[0.15, 0.05, 0], [0.9, 0.06, 0], [1.6, 0.06, 0]] });
shot(at('c5'), 'chan', [-10, 5.6, 0.8, 0, 1.4, 0, 48], [0, 4.7, 0.5, 0, 1.4, 0, 44], (k, u, V) => ({
  bg: c(0.15, 0.2, { mood: V > wd('c5', 6) ? 'shock' : 'grin', walk: V * 11, aL: 40, aR: 40, emote: V > wd('c5', 6) ? ['?'] : [], et: V }, { s: 1.05, y: hop(V, 11, 0.08) }),
}), { props: (S, k, V) => { if (V > wd('c5', 4)) { const g = place(S, 'cross', 0.15, 0.65, 0.75, pop(V - wd('c5', 4)) * 0.75); g.rotation.z = sin(V * 6) * 0.05; } } });
shot(at('c6'), 'chan', MID(0, 4.8, 12), MID(0, 4.0, 2), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), ...TALKING(V) }, { s: 1.1 }),
}), { bubble: [[wd('c6', 4), end('c6'), ['Mình làm rồi,', 'mình mới nói.'], 760, 560]] });
shot(at('c7'), 'chan', [16, 4.2, 0.35, 0, 1.55, 0, 42], [-8, 3.5, 0.2, 0.15, 1.6, 0, 40], (k, u, V) => ({
  hr: c(0, 0.1, { mood: V > wd('c7', 7) ? 'sparkle' : 'happy', talk: mouth(V), ...SHOW, hold: 'ring', emote: V > wd('c7', 7) ? ['sparkle'] : [], et: V }, { s: 1.1 }),
}), { props: (S, k, V) => { const g = place(S, 'ring', -1.15, 2.55, -0.5, pop(k - 0.2)); g.rotation.y = V * 2; } });
shot(at('c8'), 'chan', MID(0, 5.4, -10), MID(0, 4.7, 0), (k, u, V) => {
  const lift = abs(sin(k * 2.6));
  return { nk: c(-0.1, 0.2, { mood: 'rage', aL: 80 + lift * 50, aR: 80 + lift * 50, eL: 20, eR: 20, emote: ['sweat'], sq: 0.06 - lift * 0.1, et: V }, { s: 1.08 }) };
}, { props: (S, k, V) => { const lift = abs(sin(k * 2.6)); for (let i = 0; i < 2; i++) place(S, 'crate' + i, -0.1 + sin(V * 7 + i) * 0.05 * i, 2.28 + lift * 0.25 + i * 0.4, 0.1, 0.78); } });
shot(at('c9'), 'chan', MID(0.1, 4.6, 8), CLOSE(0.1, 1.55, 0.1, 3.6, 0), (k, u, V) => ({
  st: c(0.1, 0.1, { mood: V > wd('c9', 7) ? 'happy' : 'worry', aR: V > wd('c9', 7) ? 150 : 60, eR: 20, aL: 30, eL: -90, emote: V > wd('c9', 7) ? ['sparkle'] : ['sweat'], et: V }, { s: 1.1 }),
}), { bubble: [[wd('c9', 4), end('c9'), ['Em chưa thử,', 'nhưng sẽ cố thử!'], 730, 520]] });
shot(at('c10'), 'chan', [-18, 6.4, 1.2, 0, 1.3, 0, 48], [10, 5.4, 0.6, 0, 1.35, 0, 44], (k, u, V) => ({
  hr: c(-0.62, 0.15, { mood: 'happy', aR: 118, eR: 24, aL: 26, look: 0.8, emote: V > wd('c10', 12) ? ['heart'] : [], et: V }),
  bg: c(0.68, 0.15, { mood: 'grin', aL: 118, eL: 24, aR: 26, look: -0.8, tilt: sin(V * 5) * 5, et: V }),
}), { sticker: [[wd('c10', 8), 'BỐP!', 540, 640, 0.1, '#ffd23f']] });

// ================= 2. THIỆN =================
shot(at('t1'), 'work', [-20, 6.6, 1.3, 0, 1.2, 0, 48], [-6, 5.4, 0.8, 0, 1.25, 0, 45], (k, u, V) => ({
  hr: c(-0.95, 0.5, { mood: 'happy', talk: mouth(V), ...POINT, aR: 84, look: 0.8, emote: V > wd('t1', 6) ? ['?'] : [], et: V }),
  nk: c(0.9, 0.2, { mood: 'smug', ...HIPS, look: -0.6, tilt: -6 }, { s: 1.05 }),
}));
const slam = wd('t2', 3);
const boardOn = (S, V, hl = -1) => { const g = place(S, 'price', 0, io(V, slam - 0.25, slam, 3.2, 0), 0.75); g.userData.face.material = g.userData.mats[hl + 1]; };
shot(at('t2'), 'work', [10, 6.2, 1.0, 0, 1.4, 0.4, 48], [0, 5.4, 0.7, 0, 1.4, 0.4, 45], (k, u, V) => ({
  nk: c(0.35, -0.15, { mood: V > slam ? 'grin' : 'smug', aL: 80, eL: 20, aR: 80, eR: 20, emote: V > slam ? ['sparkle'] : [], et: V }, { s: 1.12, y: 0.35 }),
}), { props: (S, k, V) => boardOn(S, V), shake: [[slam - at('t2'), 0.16, 0.2]], sticker: [[slam, 'RẦM!', 780, 520, 0.15, '#ff5a3c']] });
const read = said('t2') + 0.05, rd = (end('t2') - read) / 3;
[0, 1, 2].forEach((i) => shot(read + rd * i, 'work', [i === 1 ? 8 : -8, 4.0 - i * 0.12, 0.25, 0, 1.08 - i * 0.08, 0.8, 40], [i === 1 ? 3 : -3, 3.7 - i * 0.12, 0.2, 0, 1.08 - i * 0.08, 0.8, 39], () => ({}), { props: (S, k, V) => boardOn(S, V + 9, i), noCap: false }));
shot(at('t3'), 'work', [18, 9.0, 1.7, 0, 1.1, 0, 48], [4, 8.3, 1.3, 0, 1.15, 0, 46], (k, u, V) => ({
  bg: c(-1.35, 0.2, { mood: 'cry', aL: 90, eL: -140, aR: 90, eR: -140, emote: ['gloom'], et: V }, { s: 0.95 }),
  st: c(0, 0.45, { mood: 'worry', ...UP(0), aL: 70, aR: 70, eL: 60, eR: 60, emote: ['sweat'], look: sin(V * 3) * 0.5, et: V }, { s: 0.95 }),
  dt: c(1.35, 0.1, { mood: 'calm', ...PRAY, tilt: sin(V * 3) * 6 }, { s: 0.95 }),
}), { props: (S, k) => { const g = place(S, 'peach0', io(k, 0.1, 1.9, -2.4, 2.6), 0.13 + abs(sin(k * 8)) * 0.08 * (1 - cl(k / 1.8)), 1.5, 1.2); g.rotation.z = -k * 9; } });
shot(at('t4'), 'work', [-10, 9.4, 2.3, 0, 1.2, -0.3, 48], [6, 8.7, 1.7, 0, 1.3, -0.3, 46], (k, u, V) => ({
  bg: c(-1.55, -0.2, { mood: 'cry', ...UP(V), et: V }, { s: 0.9 }), st: c(0, -0.1, { mood: 'scared', ...UP(V + 1), et: V }, { s: 0.9 }), dt: c(1.55, -0.2, { mood: 'shock', aL: 130, aR: 130, eL: 30, eR: 30, emote: ['!'], et: V }, { s: 0.9 }),
}), { props: (S, k, V) => ['x0', 'x1', 'x2'].forEach((n, i) => { const q = k - 0.25 - i * 0.25; if (q > 0) { const g = S.p[n]; g.visible = true; g.scale.setScalar(pop(q)); } }), sticker: [[wd('t4', 4), 'SAI!', 540, 520, -0.12, '#ff5a3c']] });
shot(at('t5'), 'work', MID(0, 4.8, 10), MID(0, 4.2, 2), (k, u, V) => ({
  nk: c(0, 0.2, { mood: V > wd('t5', 4) ? 'sparkle' : 'smug', ...HIPS, emote: V > wd('t5', 4) ? ['sparkle'] : [], et: V }, { s: 1.1 }),
}), { props: (S, k, V) => { if (V > wd('t5', 4)) { const g = S.p.ok; g.visible = true; g.scale.setScalar(pop(V - wd('t5', 4))); } } });
const dump = wd('t5', 11);
shot(dump - 0.2, 'work', [-6, 5.6, 0.9, 0, 1.3, 0.1, 46], [6, 4.9, 0.7, 0, 1.15, 0.1, 44], (k, u, V) => {
  const hit = V > dump + 0.25;
  return { nk: c(0, 0.2, { mood: hit ? 'cry' : V > dump ? 'scared' : 'grin', ...(hit ? UP(V) : HIPS), emote: hit ? ['gloom'] : V > dump ? ['!'] : [], sq: hit ? 0.14 * Math.exp(-(V - dump - 0.25) * 3) + 0.04 : 0, et: V }, { s: 1.1 }) };
}, { props: (S, k, V) => { for (let i = 0; i < 36; i++) { const col = i % 3, lvl = Math.floor(i / 3), q = V - dump - i * 0.022; if (q <= 0) continue; const x = [-0.75, 0.75, 0.0][col] + sin(i * 7) * 0.05, rest = 0.05 + lvl * (col === 2 ? 0.018 : 0.075), y = Math.max(rest, 4.6 - 14 * q * q); const g = place(S, 'paper' + i, x, y, col === 2 ? 0.95 : 0.55 + sin(i * 3) * 0.05, 1.15); g.rotation.y = sin(i * 5) * 0.25; } }, shake: [[0.5, 0.12, 0.1]], sticker: [[dump + 0.2, 'RẦM!', 780, 600, 0.14, '#ff5a3c']] });
shot(at('t6'), 'thien', [8, 5.9, 0.7, 0, 1.62, -0.4, 46], [-4, 5.5, 0.5, 0, 1.65, -0.5, 44], (k, u, V) => {
  const no = V > wd('t6', 4) - 0.1, w = no ? sin((V - wd('t6', 4) + 0.1) * 24) : 0;
  return {
    hr: c(-0.5, 1.05, { mood: no ? 'worry' : 'happy', blink: no, talk: mouth(V), ...POINT, aR: 112, look: no ? w * 1.15 : 0.6, tilt: w * 9, et: V }, { s: 0.68 }),
    thien: c(0.33, -0.72, { mood: 'warm', aL: 8, aR: 8 }, { s: 0.95, y: 1.3, noShadow: true }),
  };
}, { props: (S, k) => { place(S, 'portrait', 0.32, 2.42, -0.9, pop(k, 0.3)); } });
shot(at('t7'), 'thien', MID(0, 5.0, -12), MID(0, 4.4, -2), (k, u, V) => ({
  hr: c(-0.65, 0.15, { mood: 'happy', talk: mouth(V), aR: 80, eR: 20, aL: 24, hold: V < wd('t7', 4) ? 'peach' : null, look: 0.7 }),
  dt: c(0.7, 0.15, { mood: V > wd('t7', 4) ? 'sparkle' : 'calm', aL: 80, eL: 20, aR: 24, hold: null, emote: V > wd('t7', 5) ? ['heart'] : [], look: -0.7, et: V }),
}), { props: (S, k, V) => { if (V >= wd('t7', 4)) { const q = cl((V - wd('t7', 4)) / 0.4); place(S, 'peach0', -0.15 + q * 0.35, 1.3 + sin(q * 3.14) * 0.5, 0.45, 1.4); } } });
shot(at('t8'), 'thien', MID(0, 4.8, 14), MID(0, 4.3, 6), (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'happy', ...POINT, talk: mouth(V), look: 0.8, et: V }),
  bg: c(0.7, 0.1, { mood: k > 0.8 ? 'sparkle' : 'worry', ...HOLD, hold: 'paper', emote: k > 0.8 ? ['!'] : ['?'], look: -0.7, et: V }),
}));
shot(at('t9'), 'thien', [-16, 6.0, 0.9, 0, 1.15, 0, 46], [4, 5.2, 0.6, 0, 1.2, 0, 44], (k, u, V) => {
  const w = walkIn(k, 1.0, -2.4, -0.7);
  return {
    nk: c(w.x, 0.2, { mood: 'grin', ...HOLD, hold: 'box', walk: w.walk, look: 0.6 }),
    st: c(0.75, 0.15, { mood: k > 1.0 ? 'sparkle' : 'worry', ...HOLD, hold: 'box', emote: k > 1.0 ? ['heart'] : ['sweat'], et: V }),
  };
});
shot(at('t10'), 'thien', [-22, 9.2, 1.8, 0, 1.2, 0, 48], [2, 8.6, 1.1, 0, 1.3, 0, 46], (k, u, V) => ({
  dt: c(-1.5, -0.2, { mood: 'happy', aR: 100, eR: 20, aL: 20 }, { s: 0.88, y: hop(V, 7) }), nk: c(-0.5, 0.35, { mood: 'grin', ...UP(V), et: V }, { s: 0.88, y: hop(V + 0.2, 7) }),
  bg: c(0.55, -0.1, { mood: 'grin', ...UP(V + 1), et: V }, { s: 0.88, y: hop(V + 0.4, 7) }), st: c(1.5, 0.35, { mood: 'happy', ...UP(V + 2), et: V }, { s: 0.88, y: hop(V + 0.6, 7) }),
}), { props: (S, k, V) => { const from = wd('t10', 14); for (let i = 0; i < 14; i++) { const q = V - from - i * 0.09; if (q > 0) { const g = place(S, 'peach' + i, -2.2 + ((i * 37) % 44) / 10, Math.max(0.13, 4.6 - q * 3.4), -0.4 + ((i * 17) % 18) / 10, 1.1); g.rotation.z = q * 3; } } } });

// ================= 3. MỸ =================
shot(at('m1'), 'boss', [18, 6.4, 1.2, 0, 1.3, 0, 48], [4, 5.2, 0.8, 0, 1.35, 0, 45], (k, u, V) => ({
  boss: c(0.55, -0.1, { mood: 'flat', talk: mouth(V), ...POINT, flipArm: true, aL: 96, eL: 0, aR: 24, look: -0.6 }, { s: 1.05 }),
  st: c(-0.6, 1.5, { mood: 'happy', aR: 150, eR: -120, aL: 14, look: 0.6, sq: k > 1.3 ? -0.06 : 0 }, { s: 0.92 }),
}));
const dash = said('m2') - 0.15;
shot(at('m2'), 'rain', [-24, 6.4, 0.9, 0, 1.1, 0, 52], [6, 6.4, 0.8, 0, 1.1, 0, 52], (k, u, V) => ({
  st: c(V < dash ? io(k, 0, dash - at('m2'), -0.6, 0.2) : 0.2 + (V - dash) * 7, 0.5, { mood: 'rage', walk: V * 24, aL: 70 + sin(V * 24) * 40, aR: 70 - sin(V * 24) * 40, lean: 14, emote: ['wind'], et: V }, { s: 1.05 }),
}), { sticker: [[dash, 'VÚT!', 700, 700, -0.08, '#ffffff']] });
shot(at('m3'), 'rain', [10, 7.4, 1.2, 0, 1.1, 0, 46], [0, 5.6, 0.7, 0, 1.15, 0.2, 44], (k, u, V) => {
  const w = walkIn(k, 1.1, -3.4, 0);
  return { st: c(w.x, 0.4, { mood: k > 1.1 ? 'happy' : 'rage', walk: w.walk != null ? V * 20 : null, ...HOLD, hold: 'wet', emote: [], et: V }, { s: 1.05 }) };
});
shot(said('m3') + 0.25, 'rain', CLOSE(0, 1.35, 0.4, 3.0, -10), CLOSE(0, 1.3, 0.4, 2.3, 0), (k, u, V) => ({
  st: c(0, 0.4, { mood: 'worry', ...HOLD, hold: 'wet', emote: ['gloom'], tilt: -7, et: V }, { s: 1.05 }),
}));
shot(at('m4'), 'boss', CLOSE(-0.3, 1.5, 0.6, 3.8, -8), CLOSE(-0.3, 1.5, 0.6, 3.4, -2), (k, u, V) => ({
  st: c(-0.3, 1.35, { mood: 'happy', ...HOLD, hold: 'wet', tilt: sin(V * 6) * 4, emote: ['sparkle'], et: V }),
}));
shot(at('m5'), 'boss', MID(0, 4.9, 12), MID(0, 4.3, 6), (k, u, V) => ({
  boss: c(0.7, -0.1, { mood: 'shock', ...UP(0), aL: 70, aR: 70, emote: V > said('m5') ? ['!'] : [], look: -0.6, et: V }, { s: 1.05 }),
  st: c(-0.5, 1.4, { mood: 'happy', ...HOLD, hold: 'wet', tilt: V > said('m5') ? 12 : 0, look: 0.5, et: V }, { s: 0.92 }),
}), { sticker: [[said('m5') + 0.1, '...', 540, 620, 0, '#ffffff']] });
const teaSet = (S) => { place(S, 'desk', 0.45, 0, 1.0); place(S, 'cup', 0.55, 1.03, 1.12); };
shot(at('m6'), 'work', [-6, 4.8, 0.8, 0.1, 1.35, 0.5, 44], [4, 4.2, 0.6, 0.15, 1.35, 0.6, 42], (k, u, V) => ({
  boss: c(-0.2, 0.25, { mood: 'flat', aR: 82, eR: 38, aL: 22, look: 0.6 }, { s: 1.05 }),
}), { props: (S, k, V) => { teaSet(S); place(S, 'book', 0.62, io(k, 0.15, 0.7, 1.0, 1.72), 1.14); } });
const plop = wd('m7', 4) + 0.15;
shot(at('m7'), 'work', [4, 3.4, 0.45, 0.45, 1.35, 1.1, 40], [-6, 3.0, 0.35, 0.5, 1.25, 1.1, 40], (k, u, V) => ({
  boss: c(0.02, 0.2, { mood: V > plop ? 'cry' : 'shock', aR: 82, eR: 38, aL: V > plop ? 120 : 22, eL: 20, look: 0.7, emote: V > plop ? ['!'] : ['sweat'], et: V }, { s: 1.05 }),
}), { props: (S, k, V) => {
  teaSet(S);
  const sag = cl((V - at('m7')) / (plop - at('m7') - 0.45)), fall = cl((V - (plop - 0.45)) / 0.45);
  const g = place(S, 'book', 0.62 - sag * 0.07, 1.72 - sag * 0.1 - fall * fall * 0.5, 1.14, 1 - fall * 0.25);
  g.rotation.z = -sag * 0.55 - fall * 1.0;
  if (V >= plop) { g.visible = false; const q = V - plop; for (let i = 0; i < 16; i++) { if (q > 0.65) break; const a = i * 0.8; place(S, 'drop' + i, 0.55 + cos(a) * q * (0.5 + (i % 4) * 0.25), 1.2 + q * (2.2 + (i % 5) * 0.35) - 5.5 * q * q, 1.12 + sin(a) * q * 0.4, 1.2); } }
}, shake: [[plop - at('m7'), 0.07, 0.1]], sticker: [[plop, 'TÕM!', 780, 640, 0.12, '#7fe0ff']] });
shot(plop + 0.55, 'work', CLOSE(-0.35, 1.5, 0.25, 3.0, 6), CLOSE(-0.35, 1.5, 0.25, 2.4, 0), (k, u, V) => ({
  boss: c(-0.35, 0.25, { mood: 'rage', ...HIPS, emote: ['vein'], bob: sin(V * 40) * 3, et: V }, { s: 1.05 }),
}));
shot(at('m8'), 'my', [-14, 5.4, 0.8, 0, 1.4, 0, 46], [0, 4.5, 0.5, 0, 1.45, 0, 43], (k, u, V) => ({
  bg: c(0, 0.15, { mood: V > wd('m8', 4) ? 'sparkle' : 'happy', ...SHOW, hold: 'ring', tilt: sin(V * 5) * 9, emote: ['heart', 'sparkle'], et: V }, { s: 1.1 }),
}));
shot(at('m9'), 'my', MID(0, 4.6, 12), MID(0, 4.1, 0), (k, u, V) => ({
  st: c(0, 0.15, { mood: 'happy', ...HOLD, hold: 'gift', emote: V > wd('m9', 3) ? ['sparkle'] : [], et: V }, { s: 1.1, y: hop(V, 6, 0.06) }),
}), { bubble: [[wd('m9', 3), end('m9'), ['Kinh khô,', 'bọc thêm áo mưa!'], 730, 500]] });
shot(at('m10'), 'my', [-8, 6.2, 1.0, 0.1, 1.2, 0, 46], [8, 5.4, 0.6, 0.2, 1.35, 0, 44], (k, u, V) => {
  const n = Math.min(3, Math.floor(k / 0.42));
  return { st: c(-0.9 + n * 0.6, 0.15, { mood: 'happy', ...HOLD, hold: 'paper', et: V }, { s: 0.8, y: 0.28 * (n + 1) + (k < 1.7 ? abs(sin(k * 7.5)) * 0.25 : 0), noShadow: true }) };
}, { props: (S, k) => { for (let i = 0; i < 4; i++) if (k > i * 0.2) place(S, 'step' + i, -0.9 + i * 0.6, 0.0, 0.0, 0.75 + 0.25 * pop(k - i * 0.2)); } });
shot(at('m11'), 'my', MID(0, 4.4, -12), CLOSE(0, 1.5, 0.15, 3.1, 4), (k, u, V) => ({
  st: c(0, 0.15, { mood: V > wd('m11', 12) ? 'happy' : 'worry', aR: 56, eR: 84, aL: 30, eL: -92, hold: 'magnifier', emote: V < wd('m11', 6) ? [] : ['?'], tilt: sin(V * 3) * 8, et: V }, { s: 1.1 }),
}), { bubble: [[wd('m11', 6), end('m11'), ['Còn đẹp hơn,', 'kỹ hơn được không?'], 700, 480]] });
shot(at('m12'), 'my', [14, 5.4, 0.8, 0, 1.3, 0, 46], [-4, 4.6, 0.55, 0, 1.35, 0, 43], (k, u, V) => ({
  st: c(-0.65, 0.2, { mood: 'happy', aR: 84, eR: 20, aL: 40, eL: -60, look: 0.7 }),
  boss: c(0.7, 0.2, { mood: V > wd('m12', 15) ? 'sparkle' : 'happy', ...HOLD, hold: 'gift', emote: V > wd('m12', 15) ? ['heart', 'sparkle'] : [], look: -0.5, et: V }),
}));

// ================= 4. TRÍ =================
const pcAt = (S, mat, name = 'pc', y = 0.88) => { place(S, 'desk', 0.75, 0, 1.0); const g = place(S, name, 0.75, y, 0.95); const m = g.userData.screen.material; m.map = mat; m.color.set(mat ? '#ffffff' : '#07080c'); m.needsUpdate = true; return g; };
shot(at('i1'), 'work', [-16, 5.8, 1.1, 0, 1.25, 0.4, 46], [-4, 4.8, 0.8, 0.1, 1.3, 0.4, 44], (k, u, V) => ({
  hr: c(-0.35, 0.45, { mood: V > wd('i1', 4) ? 'worry' : 'flat', aR: 70, eR: 20, aL: 20, look: 0.7, emote: V > wd('i1', 4) ? ['?', 'sweat'] : [], et: V }),
}), { props: (S) => pcAt(S, null) });
shot(at('i2'), 'work', CLOSE(-0.3, 1.5, 0.3, 3.6, 10), CLOSE(-0.3, 1.5, 0.3, 3.1, 2), (k, u, V) => ({
  nk: c(-0.3, 0.3, { mood: 'smug', talk: mouth(V), ...HIPS, emote: ['sparkle'], tilt: -9, et: V }, { s: 1.08 }),
}));
const g0 = said('i2') + 0.1, gl = end('i2') - g0;           // chuỗi trò đùa: đập - thay đĩa - mua máy - ngựa cắm điện
const smash = g0 + 0.35, disk = g0 + 0.95, buy = g0 + 1.85, horseIn = g0 + 2.65, plugged = g0 + gl - 0.55;
shot(g0, 'work', [6, 5.2, 0.9, 0.15, 1.3, 0.5, 46], [-2, 4.8, 0.8, 0.2, 1.3, 0.5, 45], (k, u, V) => ({
  nk: c(-0.35, 0.5, { mood: 'rage', staff: V < smash ? io(V, g0, smash - 0.1, 10, -40) : io(V, smash - 0.1, smash, -40, 118), aR: V < smash - 0.1 ? 150 : 72, eR: 12, aL: 50, eL: -60, look: 0.6, et: V }, { s: 1.0 }),
}), { props: (S, k, V) => { const g = pcAt(S, V > smash ? screenBad() : null); if (V > smash) g.rotation.z = sin((V - smash) * 40) * 0.12 * Math.exp(-(V - smash) * 6); }, shake: [[smash - g0, 0.16, 0.25]], sticker: [[smash, 'BỐP!', 780, 620, 0.14, '#ff5a3c']] });
shot(disk, 'work', CLOSE(0.28, 1.35, 0.6, 5.2, -12), CLOSE(0.28, 1.35, 0.6, 4.8, -6), (k, u, V) => ({
  nk: c(-0.35, 0.5, { mood: 'flat', aR: 70 + sin(V * 18) * 20, eR: 60, aL: 40, eL: -80, hold: 'disk', look: 0.7, emote: ['sweat'], et: V }, { s: 1.0 }),
}), { props: (S) => pcAt(S, screenBad()), sticker: [[disk + 0.1, 'THAY ĐĨA!', 700, 560, -0.08, '#ffd23f']] });
shot(buy, 'work', [10, 5.6, 1.0, 0, 1.3, 0.5, 46], [2, 5.0, 0.8, 0.1, 1.3, 0.5, 45], (k, u, V) => ({
  nk: c(-0.45, 0.45, { mood: k > 0.4 ? 'cry' : 'grin', ...(k > 0.4 ? UP(V) : { ...POINT, aR: 70 }), emote: k > 0.4 ? ['gloom'] : ['sparkle'], look: 0.4, et: V }, { s: 1.0 }),
}), { props: (S, k, V) => { pcAt(S, null, 'pc2', 0.88 + Math.max(0, 2.6 - k * 11)); place(S, 'old1', -1.5, 0.02, 1.25).rotation.z = 0.12; }, shake: [[0.24, 0.1, 0.1]], sticker: [[buy + 0.24, 'MÁY MỚI!', 700, 540, 0.1, '#9dff8a']] });
shot(horseIn, 'work', [-6, 6.0, 1.0, -0.05, 0.95, 0.9, 46], [4, 5.2, 0.7, 0.0, 0.95, 0.9, 44], (k, u, V) => {
  const q = cl((V - horseIn) / (plugged - horseIn - 0.15));
  return { horse: c(-2.6 + ease(q) * 1.6, 1.45, { mood: V > plugged ? 'grin' : 'flat', walk: q < 1 ? V * 13 : null, t: V, sparkle: V > plugged }, { s: 0.85 }) };
}, { props: (S, k, V) => {
  pcAt(S, V > plugged ? screenOn() : null, 'pc2'); place(S, 'socket', -0.22, 0.55, 1.3);
  const q = cl((V - horseIn) / (plugged - horseIn - 0.15)), x = -2.6 + ease(q) * 1.6;
  const d = io(V, plugged - 0.15, plugged, 0, 1); const g = place(S, 'plug', (x + 0.72) * (1 - d) - 0.22 * d, 0.82 * (1 - d) + 0.58 * d, 1.55 * (1 - d) + 1.47 * d); g.visible = q > 0.02;
}, shake: [[plugged - horseIn, 0.05, 0.18]], sticker: [[plugged, 'TING!', 760, 600, 0.12, '#9dff8a']] });
shot(at('i3'), 'work', [-22, 5.6, 1.4, -0.7, 0.8, 0.9, 44], [-8, 4.6, 1.0, -0.7, 0.8, 0.9, 42], (k, u, V) => ({
  nk: c(0.1, 0.2, { mood: 'worry', aR: 40, eR: -90, aL: 40, eL: -90, emote: ['sweat', 'gloom'], look: -0.6, et: V }),
}), { props: (S) => { place(S, 'old1', -1.45, 0.02, 1.2).rotation.z = 0.12; place(S, 'old2', -1.1, 0.5, 1.15).rotation.z = -0.3; }, bubble: [[wd('i3', 3), end('i3'), ['HAI cái máy tính!'], 560, 480]] });
shot(at('i4'), 'work', [4, 3.9, 0.3, -0.5, 0.95, 1.0, 40], [-4, 3.1, 0.2, -0.42, 0.85, 1.1, 38], (k, u, V) => ({
  nk: c(-0.78, 0.55, { mood: 'calm', aL: 20, aR: 20, look: -0.9, tilt: -10 }, { s: 1.0 }),
}), { props: (S) => { place(S, 'socket', -0.22, 0.55, 1.3); }, stamp: [[wd('i4', 6), end('i4'), ['SỐ LẦN NHÌN Ổ ĐIỆN:', '0'], 540, 620, '#c9362f']] });
shot(at('i5'), 'tri', [-14, 6.0, 0.9, 0.2, 1.3, 0, 46], [4, 5.2, 0.55, 0.3, 1.3, 0, 44], (k, u, V) => ({
  nk: c(-0.55, 0.25, { mood: V > wd('i5', 9) ? 'sparkle' : 'worry', ...POINT, aR: 78, look: 0.7, emote: V > wd('i5', 9) ? ['!'] : ['?'], et: V }),
}), { props: (S, k, V) => { const g = place(S, 'bigplug', 0.85, 1.1, 0.1, pop(k - 0.3) * (V > wd('i5', 9) ? 1.2 : 1)); g.rotation.y = -0.5 + sin(V * 2) * 0.2; } });
shot(at('i6'), 'tri', MID(0, 4.5, 12), CLOSE(0, 1.5, 0.15, 3.3, 2), (k, u, V) => ({
  nk: c(0, 0.15, { mood: 'flat', aR: 56, eR: 84, aL: 24, hold: 'magnifier', talk: mouth(V), tilt: sin(V * 3) * 7 }, { s: 1.1 }),
}));
shot(at('i7'), 'work', [16, 5.4, 0.7, 0, 1.45, -0.4, 46], [2, 4.8, 0.5, 0, 1.55, -0.6, 44], (k, u, V) => ({
  nk: c(-1.2, 0.0, { mood: 'happy', aR: 110 + sin(V * 16) * 8, eR: 20 + cos(V * 16) * 10, aL: 22, hold: 'pen', look: 0.5, talk: mouth(V) }, { s: 0.95 }),
}), { props: (S, k) => { const g = place(S, 'white', 0.25, 1.75, -0.8, pop(k, 0.25)); g.userData.face.material = g.userData.mats[k > 1.5 ? 1 : 0]; } });
shot(at('i8'), 'work', [-14, 7.6, 1.4, 0, 1.3, -0.4, 48], [4, 6.8, 0.9, 0, 1.35, -0.4, 46], (k, u, V) => ({
  nk: c(-1.35, 0.1, { mood: 'happy', ...POINT, aR: 110 }, { s: 0.9 }), bg: c(-0.35, 0.65, { mood: 'happy', back: true, aL: 25, aR: 25, tilt: sin(V * 4) * 6 }, { s: 0.85 }),
  st: c(0.65, 0.7, { mood: 'happy', back: true, aL: 25, aR: 25 }, { s: 0.85 }), dt: c(1.5, 0.2, { mood: 'sparkle', ...PRAY, emote: ['sparkle'], et: V }, { s: 0.9 }),
}), { props: (S) => { const g = place(S, 'white', 0, 1.9, -0.9); g.userData.face.material = g.userData.mats[1]; } });

// ================= 5. TÍN =================
shot(at('n1'), 'shop', [-20, 6.0, 1.2, 0, 1.35, 0, 48], [-6, 4.8, 0.7, 0, 1.4, 0, 44], (k, u, V) => ({
  bride: c(-0.55, 0.35, { veil: true, mood: 'sparkle', ...HOLD, aR: 66, eR: 60, hold: 'ring', emote: ['heart'], look: 0.6, et: V }),
  dt: c(0.8, 0.1, { mood: 'calm', ...PRAY, look: -0.6 }),
}));
shot(at('n2'), 'shop', CLOSE(0.8, 1.55, 0.1, 3.4, 10), CLOSE(0.8, 1.55, 0.1, 2.9, 4), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', aR: 150, eR: -140, aL: 34, eL: -120, tilt: -4 }),
}), { sticker: [[at('n2') + 0.3, 'CHẮC NHƯ ĐINH!', 540, 560, -0.07, '#ffd23f', 0.9, 96]] });
shot(at('n3'), 'shop', MID(0.8, 4.4, -6), MID(0.8, 3.8, 2), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', talk: mouth(V), ...PRAY, tilt: sin(V * 4) * 6 }),
}), { stamp: [[wd('n3', 0), said('n3') + 0.1, ['GIAO:', 'THỨ BẢY NÀY'], 330, 520, '#2f4b86']] });
const flipT = said('n3') + 0.1;
shot(flipT, 'shop', CLOSE(0.8, 1.6, 0.1, 4.2, 0), CLOSE(0.8, 1.6, 0.1, 3.6, 0), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', ...PRAY }),
}), { calendar: [flipT, flipT + 1.15] });
shot(flipT + 1.15, 'door', [14, 8.2, 1.4, 0, 1.4, -0.5, 48], [0, 6.2, 0.9, 0, 1.3, -0.5, 45], (k, u, V) => {
  const out = cl((k - 0.35) / 0.3);
  return {
    bride: c(0.05, -1.45, { mood: out >= 1 ? 'flat' : 'happy', aL: 50, aR: 50, eL: -105, eR: -105 }, { s: 0.95, hide: k < 0.15 }),
    kid1: c(-0.85, -1.0, { mood: 'flat', aL: 20, aR: 20 }, { s: 0.55, hide: k < 0.45 }),
    kid2: c(0.95, -0.95, { mood: 'happy', aR: 150 + sin(V * 14) * 20, aL: 20, et: V }, { s: 0.5, hide: k < 0.55 }),
    dt: c(-0.45, 1.6, { mood: k > 0.9 ? 'shock' : 'calm', aR: 70, eR: 20, aL: 24, hold: 'ringbox', look: 0.4, emote: k > 0.9 ? ['sweat', '!'] : [], et: V }, { s: 0.92 }),
  };
}, { props: (S, k) => { S.p.door.rotation.y = -io(k, 0.05, 0.4, 0, 1.75); }, stamp: [[flipT + 1.15, at('n4'), ['8 NĂM SAU'], 540, 430, '#c9362f']] });
shot(at('n4'), 'door', [-12, 6.0, 1.0, 0, 1.2, -0.6, 46], [0, 5.2, 0.7, 0.2, 1.3, -0.6, 44], (k, u, V) => ({
  bride: c(-0.7, -1.2, { mood: 'flat', ...HIPS, look: 0.5 }, { s: 0.95 }), groom: c(0.65, -1.0, { mood: 'cry', ...SHOW, hold: 'popring', look: -0.3, et: V }),
}), { props: (S) => { S.p.door.rotation.y = -1.75; } });
shot(wd('n4', 5), 'door', CLOSE(0.85, 1.3, -1.0, 3.0, -10), CLOSE(0.88, 1.2, -1.0, 2.5, -4), (k, u, V) => ({
  groom: c(0.65, -1.0, { mood: 'cry', ...SHOW, hold: 'popring', emote: [], et: V }),
}), { props: (S) => { S.p.door.rotation.y = -1.75; }, sticker: [[wd('n4', 9), '8 NĂM!', 360, 560, -0.12, '#ff5a3c']] });
shot(at('n5'), 'tin', [-12, 5.8, 0.9, 0, 1.5, 0, 46], [6, 5.0, 0.6, 0, 1.55, 0, 44], (k, u, V) => ({
  dt: c(0, 0.1, { mood: V > wd('n5', 13) ? 'sparkle' : 'calm', ...PRAY, talk: 0, emote: V > wd('n5', 13) ? ['sparkle'] : [], et: V }, { s: 1.02 }),
}), { props: (S, k, V) => [wd('n5', 8), wd('n5', 10), wd('n5', 12)].forEach((t, i) => { if (V > t) place(S, 'tick' + i, (i - 1) * 0.72, 2.6 + (i === 1 ? 0.18 : 0), 0.1, pop(V - t) * 1.1); }),
  labels: [[wd('n5', 8), end('n5'), 'ĐÚNG VIỆC', 210, 470], [wd('n5', 10), end('n5'), 'ĐÚNG HẠN', 540, 395], [wd('n5', 12), end('n5'), 'ĐÚNG CHẤT LƯỢNG', 800, 540]] });
shot(at('n6'), 'tin', CLOSE(0, 1.55, 0.1, 3.4, 14), CLOSE(0, 1.55, 0.1, 2.9, 4), (k, u, V) => ({
  dt: c(0, 0.1, { mood: k > 0.8 ? 'calm' : 'worry', aR: 120, eR: -150, aL: 34, eL: -110, emote: k > 0.8 ? ['!'] : ['?'], bob: k > 0.9 ? abs(sin(k * 12)) * 8 : 0, tilt: k > 0.8 ? 0 : 9, et: V }, { s: 1.02 }),
}));
shot(at('n7'), 'tin', [16, 5.8, 0.9, 0, 1.3, 0, 46], [-2, 4.9, 0.55, 0, 1.35, 0, 43], (k, u, V) => ({
  dt: c(-0.65, 0.2, { mood: 'worry', talk: mouth(V), aR: 66, eR: 96, aL: 24, hold: 'phone', look: 0.6 }),
  hr: c(0.75, 0.15, { mood: V > wd('n7', 9) ? 'happy' : 'flat', aL: 30, aR: 30, eL: -95, eR: -95, look: -0.7, emote: V > wd('n7', 9) ? ['heart'] : [], et: V }),
}), { bubble: [[wd('n7', 6), end('n7'), ['Có thể trễ 1 ngày,', 'em xử lý thế này ạ!'], 420, 520]] });
shot(at('n8'), 'tin', MID(0, 4.6, -10), MID(0, 4.0, 0), (k, u, V) => ({
  dt: c(0, 0.15, { mood: 'calm', aR: 70 + sin(V * 15) * 18, eR: 90, aL: 24, tilt: sin(V * 8) * 6 }, { s: 1.08 }),
}), { stamp: [[wd('n8', 4), end('n8'), ['"SẮP"'], 540, 520, '#c9362f', true]] });

// ================= 6. TỐC =================
shot(at('s1'), 'road', [24, 8.4, 1.4, 0, 1.1, 0, 50], [-4, 8.0, 0.9, 0, 1.1, 0, 48], (k, u, V) => {
  const x = k * 0.45;
  return {
    horse: c(1.15 + x, 0.2, { mood: 'flat', walk: V * 8, t: V }, { s: 0.9 }), dt: c(-0.05 + x, 0.35, { mood: 'calm', walk: V * 8, ...PRAY }, { s: 0.85 }),
    bg: c(-0.95 + x, 0.1, { mood: 'happy', walk: V * 8, aL: 30, aR: 30 }, { s: 0.85, y: hop(V, 8, 0.05) }), st: c(-1.85 + x, 0.4, { mood: 'worry', walk: V * 8, ...HOLD, hold: 'box' }, { s: 0.85 }),
  };
});
const fly = wd('s2', 2);
shot(at('s2'), 'road', [-18, 7.2, 0.7, 0, 1.6, 0, 54], [6, 6.6, 0.6, 0.3, 1.6, 0, 52], (k, u, V) => {
  const x = io(V, at('s2'), at('s2') + 0.9, -4.6, 0) + Math.max(0, V - said('s2') - 0.5) * 7;
  return { nk: c(x, 0.2, { mood: 'grin', ...HIPS, lean: x < -0.2 ? 12 : 0, emote: ['wind'], et: V }, { y: 0.75 + sin(V * 5) * 0.08, s: 1.0, noShadow: true }) };
}, { props: (S, k, V) => { const x = io(V, at('s2'), at('s2') + 0.9, -4.6, 0) + Math.max(0, V - said('s2') - 0.5) * 7; place(S, 'cloud', x, 0.78 + sin(V * 5) * 0.08, 0.25); }, sticker: [[at('s2') + 0.15, 'VÚT!', 760, 560, -0.1, '#ffffff']] });
shot(said('s2') + 0.45, 'lobby', [10, 5.8, 1.0, 0, 1.2, 0, 46], [2, 5.2, 0.8, 0, 1.25, 0, 45], (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'smug', ...HIPS, emote: ['sparkle'], look: 0.7, et: V }), client: c(0.8, 0.15, { mood: 'happy', aL: 30, aR: 30, eL: -80, eR: -80, look: -0.7 }),
}), { stamp: [[said('s2') + 0.6, at('s3'), ['TỚI SỚM 3 TIẾNG'], 540, 520, '#3f9f56']] });
shot(at('s3'), 'lobby', MID(0.1, 4.6, -10), MID(0.1, 4.2, -4), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'flat', talk: V < said('s3') ? mouth(V) : 0, aL: 86, eL: 4, aR: 24, look: -0.7 }),
  nk: c(-0.65, 0.2, { mood: V > said('s3') ? 'shock' : 'smug', ...(V > said('s3') ? { aL: 40 + sin(V * 22) * 30, aR: 40 - sin(V * 22) * 30, eL: -110, eR: -110 } : HIPS), emote: V > said('s3') ? ['!', 'sweat'] : [], look: 0.5, et: V }),
}));
shot(said('s3') + 0.75, 'bus', [-16, 6.2, 1.1, 0, 1.2, -0.3, 46], [0, 4.8, 0.7, 0.1, 1.25, -0.3, 44], (k, u, V) => ({
  st: c(0.1, -0.35, { mood: 'happy', aR: 10, aL: 10, pocket: true, tilt: sin(V * 5) * 7, look: sin(V * 1.7) * 0.5 }, { s: 1.05 }),
}), { stamp: [[said('s3') + 0.95, at('s4'), ['HỢP ĐỒNG: TRONG TÚI', 'SA TĂNG ĐANG CHỜ XE'], 540, 470, '#2f4b86']] });
shot(at('s4'), 'lobby', MID(0.3, 4.8, 8), MID(0.3, 4.2, 2), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'happy', talk: mouth(V), ...HOLD, hold: 'contract', look: -0.4 }),
  nk: c(-0.65, 0.2, { mood: 'shock', aL: 20, aR: 20, emote: ['!'], look: 0.6, et: V }),
}));
shot(at('s5'), 'lobby', CLOSE(0.8, 1.45, 0.15, 3.4, -8), CLOSE(0.8, 1.45, 0.15, 3.0, -2), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'smug', talk: mouth(V), ...HOLD, hold: 'contract' }),
}), { stamp: [[wd('s5', 2), end('s5') - 0.6, ['ĐÃ KÝ:', 'CÔNG TY BÊN CẠNH'], 540, 560, '#c9362f']] });
shot(said('s5') + 0.15, 'lobby', CLOSE(-0.65, 1.5, 0.2, 3.2, 8), CLOSE(-0.65, 1.5, 0.2, 2.4, 0), (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'cry', ...UP(V), emote: ['gloom'], et: V }),
}), { sticker: [[said('s5') + 0.2, 'Ối!!!', 760, 600, 0.15, '#7fe0ff']] });
shot(at('s6'), 'toc', [-14, 5.8, 0.9, 0, 1.4, 0, 48], [10, 5.0, 0.6, 0, 1.45, 0, 45], (k, u, V) => ({
  nk: c(0, 0.15, { mood: 'grin', walk: V * 20, aL: 70 + sin(V * 20) * 40, aR: 70 - sin(V * 20) * 40, lean: 8, emote: ['wind'], et: V }, { s: 1.0, y: hop(V, 14, 0.06) }),
}), { labels: [[wd('s6', 6), end('s6'), 'HỌC NHANH', 260, 480], [wd('s6', 8), end('s6'), 'QUYẾT NHANH', 810, 560], [wd('s6', 10), end('s6'), 'LÀM NHANH', 260, 700], [wd('s6', 13), end('s6'), 'SỬA NHANH', 810, 780]] });
shot(at('s7'), 'toc', [10, 5.2, 0.8, 0, 1.2, 0, 46], [-6, 5.0, 0.7, 0, 1.25, 0, 45], (k, u, V) => ({
  bg: c(-0.8, 0.2, { mood: V > wd('s7', 5) ? 'sparkle' : 'worry', aR: V > wd('s7', 5) ? 140 : 70, eR: 20, aL: 24, look: 0.7, emote: V > wd('s7', 5) ? ['sparkle'] : [], et: V }),
}), { props: (S, k, V) => { const big = V > wd('s7', 6) ? 1 + back(cl((V - wd('s7', 6)) / 0.35)) * 2.2 : 1; const g = place(S, 'seed', 0.45, 0.06, 0.2, big); g.rotation.y = V; }, shake: [[wd('s7', 6) - at('s7') + 0.1, 0.07, 0.08]] });
shot(at('s8'), 'toc', [-6, 7.0, 1.1, 0, 1.2, 0, 46], [4, 6.4, 0.8, 0, 1.2, 0, 45], (k, u, V) => ({
  nk: c(-1.25, 0.2, { mood: V > wd('s8', 14) ? 'cry' : 'smug', ...(V > wd('s8', 14) ? UP(V) : HIPS), look: 0.6, et: V }),
  st: c(1.25, 0.2, { mood: 'worry', aL: 20, aR: 20, pocket: true, hold: null, emote: ['sweat'], look: -0.6, et: V }),
}), { props: (S, k, V) => { if (V > wd('s8', 14)) place(S, 'cross', 0, 1.9, 0.4, pop(V - wd('s8', 14)) * 0.8); } });
shot(at('s9'), 'road', [-20, 8.0, 1.2, 0, 1.2, 0, 52], [6, 7.2, 0.8, 0, 1.2, 0, 50], (k, u, V) => {
  const x = k * 1.3 - 0.8;
  return {
    horse: c(0.9 + x, 0.2, { mood: 'grin', walk: V * 17, t: V }, { s: 0.9 }), dt: c(-0.1 + x, 0.35, { mood: 'happy', walk: V * 17, aL: 50, aR: 50 }, { s: 0.85 }),
    nk: c(1.9 + x, 0.5, { mood: 'grin', walk: V * 17, ...UP(V), et: V }, { s: 0.85 }), bg: c(-1.05 + x, 0.1, { mood: 'grin', walk: V * 17, aL: 60, aR: 60 }, { s: 0.85, y: hop(V, 17, 0.07) }),
    st: c(-1.95 + x, 0.4, { mood: 'happy', walk: V * 17, ...HOLD, hold: 'contract' }, { s: 0.85 }),
  };
});

// ================= KẾT =================
const four = (V, f) => ({ dt: c(-1.35, -0.3, f(0), { s: 0.92 }), nk: c(-0.45, 0.35, f(1), { s: 0.92 }), bg: c(0.5, -0.2, f(2), { s: 0.92 }), st: c(1.35, 0.4, f(3), { s: 0.92 }) });
shot(at('k1'), 'room', [-14, 4.6, 0.8, 0, 1.5, -0.2, 44], [-4, 3.7, 0.5, 0, 1.55, -0.2, 41], (k, u, V) => ({
  hr: c(0, -0.1, { mood: 'flat', aR: 52, eR: -120, aL: 52, eL: -120, hold: 'paper', look: sin(k * 5) * 0.3 }, { s: 1.1 }),
}));
shot(at('k2'), 'line', [8, 7.6, 1.1, 0, 1.1, 0, 46], [0, 7.0, 0.9, 0, 1.1, 0, 46], (k, u, V) => four(V, (i) => ({ mood: i === 0 ? 'calm' : i === 1 ? 'worry' : 'cry', aL: 10, aR: 10, emote: i % 2 ? ['sweat'] : ['gloom'], tilt: (i % 2 ? 8 : -8), et: V + i })));
shot(at('k3'), 'room', CLOSE(0, 1.55, -0.1, 3.5, 10), CLOSE(0, 1.6, -0.1, 3.0, 4), (k, u, V) => ({
  hr: c(0, -0.1, { mood: V > wd('k3', 4) ? 'angry' : 'flat', aR: V > wd('k3', 4) ? io(V, wd('k3', 4), said('k3') + 0.4, 100, 160) : 60, eR: -30, aL: 24, emote: V > said('k3') ? ['?'] : [], look: V > said('k3') + 0.35 ? 0.9 : 0, et: V }, { s: 1.1 }),
}), { stamp: [[wd('k3', 4), end('k3'), ['TRƯỢT ?'], 760, 480, '#c9362f']] });
shot(at('k4'), 'room', MID(0, 4.4, 14), CLOSE(0, 1.55, 0, 3.2, 4), (k, u, V) => ({
  bg: c(0, 0.2, { mood: 'happy', talk: mouth(V), aR: 140, eR: 40, aL: 40, eL: -90, emote: ['sweat'], et: V }, { s: 1.08 }),
}), { bubble: [[wd('k4', 6), end('k4'), ['Nhẫn này...', 'em chưa đeo thử ạ!'], 720, 500]] });
shot(at('k5'), 'work', MID(0, 4.7, -8), MID(0, 4.3, 0), (k, u, V) => ({
  nk: c(0, 0.1, { mood: 'rage', aL: io(k, 0.35, 0.6, 62, 112), aR: io(k, 0.35, 0.6, 62, 112), eL: 4, eR: 4, et: V }, { s: 1.1, y: 0.2 }),
}), { props: (S, k) => { const q = io(k, 0.4, 0.75); const L = place(S, 'tearL', -0.48 - q * 0.75, 1.05 - q * q * 0.2, 0.8); const R = place(S, 'tearR', 0.48 + q * 0.75, 1.05 - q * q * 0.2, 0.8); L.rotation.z = q * 0.5; R.rotation.z = -q * 0.5; }, shake: [[0.42, 0.1, 0.18]], sticker: [[at('k5') + 0.45, 'XOẸT!', 540, 540, -0.1, '#ffd23f']] });
shot(at('k6'), 'room', MID(0, 4.4, 8), CLOSE(0, 1.4, 0.2, 3.4, -4), (k, u, V) => ({
  st: c(-0.2, 0.2, { mood: 'happy', aR: 58, eR: 62, aL: 62, eL: -30, hold: 'dryer', bob: sin(V * 30) * 2, tilt: sin(V * 3) * 5, et: V }, { s: 1.08 }),
}), { sticker: [[at('k6') + 0.4, 'VÙ VÙ', 760, 620, 0.12, '#ffb45a']] });
shot(at('k7'), 'room', [-10, 4.2, 0.6, -0.2, 1.5, 0, 42], [2, 3.7, 0.4, -0.2, 1.5, 0, 40], (k, u, V) => ({
  dt: c(-0.55, 0.2, { mood: 'calm', aR: 104 + sin(V * 18) * 6, eR: 20, aL: 24, hold: 'pen', look: 0.5 }, { s: 1.0 }),
}), { stamp: [[wd('k7', 5), end('k7'), ['LỊCH HẸN', 'THỨ BẢY · 10:00'], 700, 520, '#2f4b86']] });
shot(at('k8'), 'line', [-16, 8.2, 1.4, 0, 1.2, 0, 48], [2, 7.4, 1.0, 0, 1.2, 0, 46], (k, u, V) => four(V, (i) => ({ mood: 'happy', ...(i === 0 ? PRAY : i === 1 ? HIPS : { aL: 30, aR: 30 }), look: 0, tilt: sin(V * 4 + i) * 4 })), { six: true });
const stampA = said('k9') + 0.15, stampB = said('k9') + 1.15;
shot(at('k9'), 'line', [4, 7.2, 0.9, 0, 1.15, 0, 46], [-2, 7.6, 1.0, 0, 1.15, 0, 46], (k, u, V) => four(V, (i) => V > stampA ? { mood: i % 2 ? 'cry' : 'sparkle', ...UP(V + i), emote: ['sparkle'], et: V } : { mood: 'worry', aL: 30, aR: 30, eL: -100, eR: -100, emote: ['sweat'], et: V + i }),
  { stamp: [[stampA, stampB - 0.05, ['THỬ VIỆC', '30 NGÀY'], 540, 560, '#c9362f']], shake: [[stampA - at('k9'), 0.18, 0.3]] });
shot(stampB, 'line', [-10, 4.2, 0.4, 0.2, 1.25, 0.6, 42], [-2, 3.6, 0.3, 0.2, 1.3, 0.6, 40], (k, u, V) => ({
  horse: c(0.1, 0.6, { mood: 'grin', sparkle: true, t: V }, { s: 1.05, y: hop(V, 9, 0.08) }),
}), { stamp: [[stampB + 0.15, at('k10'), ['NHÂN VIÊN', 'CHÍNH THỨC'], 540, 520, '#3f9f56']], shake: [[0.15, 0.12, 0.2]] });
shot(at('k10'), 'line', CLOSE(0.5, 1.55, -0.2, 3.2, 10), CLOSE(0.5, 1.6, -0.2, 2.5, 2), (k, u, V) => ({
  bg: c(0.5, -0.2, { mood: V > said('k10') ? 'sparkle' : 'worry', talk: V < said('k10') ? mouth(V) : 0, aR: 156 + sin(V * 8) * 6, eR: 10, aL: 40, eL: -100, tilt: 8, et: V }, { s: 1.0 }),
}));
shot(at('k11'), 'room', [0, 4.2, 0.45, 0, 1.55, 0, 42], [0, 2.9, 0.2, 0, 1.65, 0, 38], (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'smug', talk: mouth(V), ...POINT, aR: 74, eR: 100, emote: V > wd('k11', 4) ? ['?'] : [], et: V }, { s: 1.1 }),
}));
shot(at('k12'), 'room', MID(0, 4.6, -8), MID(0, 4.1, 4), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), aR: 50 + sin(V * 9) * 20, eR: 90, aL: 40, eL: -100, tilt: sin(V * 6) * 6 }, { s: 1.1 }),
}), { badges: true });
shot(at('k13'), 'room', CLOSE(0, 1.6, 0.1, 3.2, 6), CLOSE(0, 1.65, 0.1, 2.8, 0), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'sparkle', talk: mouth(V), ...UP(V), emote: ['sparkle'], et: V }, { s: 1.1 }),
}), { badges: true });
const dressed = wd('k14', 8);
shot(at('k14'), 'room', MID(0, 4.4, -10), CLOSE(0, 1.55, 0.1, 3.5, -2), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), aR: 40, eR: -100, aL: 60 + sin(V * 6) * 14, eL: 70 }, { s: 1.1 }),
}));
shot(wd('k14', 4), 'line', [-14, 7.6, 1.2, 0, 1.15, 0, 46], [8, 6.9, 0.8, 0, 1.15, 0, 46], (k, u, V) => {
  const q = V - dressed;
  return {
    ...four(V, (i) => q > i * 0.28 ? { mood: 'grin', vcb: true, ...(i === 0 ? PRAY : UP(V + i)), emote: ['sparkle'], et: V } : { mood: 'worry', aL: 150 + sin(V * 17 + i) * 30, aR: 150 - sin(V * 13 + i) * 30, eL: 40, eR: 40, lean: sin(V * 9 + i) * 12, emote: ['sweat'], et: V }),
  };
});
const tuyt = said('k14') + 1.1;
shot(said('k14') + 0.05, 'line', [0, 7.4, 1.0, 0, 1.15, 0, 46], [0, 6.8, 0.9, 0, 1.15, 0, 46], (k, u, V) => ({
  ...four(V, (i) => ({ mood: i === 1 ? 'grin' : 'happy', vcb: true, ...(i === 0 ? PRAY : i === 1 ? HIPS : { aR: 140 + sin(V * 12 + i) * 20, eR: 20, aL: 25 }), et: V })),
  horse: c(0.05, 1.45, { mood: 'grin', vcb: true, sparkle: true, t: V }, { s: 0.72, y: hop(V, 8, 0.07) }),
}), { sticker: [[tuyt - 0.12, 'TUÝT!', 540, 640, -0.06, '#ffd23f', 0.5, 190]] });
SHOTS.sort((a, b) => a.t - b.t);

// ================= LỚP CHỮ =================
const VAL = [['CHÂN', '#2fa39a', 'c1'], ['THIỆN', '#57a845', 't1'], ['MỸ', '#d9589a', 'm1'], ['TRÍ', '#3d6fd6', 'i1'], ['TÍN', '#c9362f', 'n1'], ['TỐC', '#f08a24', 's1']];
const MEAN = ['nói điều mình đã trải qua', 'cho đi trước, nhận lại sau', 'làm hơn mức được giao', 'hiểu gốc vấn đề rồi mới làm', 'đã hứa thì làm đúng', 'học, quyết, làm, sửa đều nhanh'];
const HOTW = /(Chân|Thiện|Mỹ|Trí|Tín|Tốc|đeo|bảng giá|khô|ổ điện|tám năm|bên cạnh|bao cơm|Trượt|thử việc|Ngựa|đào|rớt tõm|Chuyện nhỏ|sạch|không duyệt)/;
function txt(text, x, y, size, fill, font = 'BVP', lw = 0.17, max = 1000) {
  g.font = `900 ${size}px ${font}`;
  const w = g.measureText(text).width; if (w > max) { size *= max / w; g.font = `900 ${size}px ${font}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * lw; g.strokeStyle = '#0d0b12';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.strokeText(text, x, y);
  g.shadowColor = 'transparent'; g.fillStyle = fill; g.fillText(text, x, y);
}
const pill = (x, y, w, h, fill, line = '#0d0b12', lw = 7) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2.6); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); } };
function chips(V, done) {
  VAL.forEach(([name, col, first], i) => {
    const on = done > i || (done === -1 && V >= at(first) && (i === 5 ? V < at('k1') : V < at(VAL[i + 1][2])));
    const past = V >= at(first);
    const x = 105 + i * 174, s = on && done === -1 ? 1.1 : 1;
    g.save(); g.translate(x, 92); g.scale(s, s);
    pill(0, 0, 160, 70, on ? col : past ? 'rgba(255,255,255,0.82)' : 'rgba(15,12,25,0.55)');
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fff' : past ? col : 'rgba(255,255,255,0.75)'; g.fillText(name, 0, 3); g.restore();
  });
}
function overlay(V, sh) {
  const o = sh || {};
  // thanh sáu giá trị
  if (V >= at('c1') && V < at('k1')) chips(V, -1);
  if (o.badges) { const n = V >= at('k13') ? 6 : [0, 1, 2, 3, 4, 5].filter((i) => V >= wd('k12', i)).length; VAL.forEach(([name, col], i) => { if (i >= n) return; const k = back(cl((V - wd('k12', i)) / 0.22)); g.save(); g.translate(i % 2 ? 840 : 240, 280 + Math.floor(i / 2) * 190); g.rotate((i % 2 ? 1 : -1) * 0.07); g.scale(k, k); pill(0, 0, 340, 150, col, '#fff', 10); txt(name, 0, 4, 92, '#fff', 'Phudu', 0.12); g.restore(); }); }
  if (o.six) VAL.forEach(([name, col], i) => { const k = back(cl((V - o.t - i * 0.12) / 0.25)); if (V - o.t < i * 0.12) return; g.save(); g.translate(i % 2 ? 780 : 300, 250 + Math.floor(i / 2) * 150); g.scale(k, k); pill(0, 0, 330, 118, col, '#fff', 8); txt(name, 0, 4, 76, '#fff', 'Phudu', 0.12); g.restore(); });
  // thẻ mở đầu mỗi giá trị
  VAL.forEach(([name, col, first], i) => {
    const k = V - at(first); if (k < 0 || k > 1.35) return;
    const inK = back(cl(k / 0.3)), out = cl((k - 1.1) / 0.25);
    g.save(); g.translate(W / 2 - out * out * 1100, 340); g.rotate(-0.045); g.scale(inK, inK);
    g.fillStyle = col; g.fillRect(-600, -140, 1200, 280); g.fillStyle = '#fff'; g.fillRect(-600, -140, 1200, 12); g.fillRect(-600, 128, 1200, 12);
    txt(`${i + 1} · ${name}`, 0, -28, 170, '#fff', 'Phudu', 0.14); txt(MEAN[i], 0, 88, 50, '#fff', 'BVP', 0.2); g.restore();
  });
  // lịch lật nhanh
  if (o.calendar && V >= o.calendar[0] && V < o.calendar[1]) {
    const u = (V - o.calendar[0]) / (o.calendar[1] - o.calendar[0]), year = Math.min(8, Math.floor(u * 9));
    for (let i = 3; i >= 0; i--) {
      const ph = (u * 14 + i * 0.25) % 1;
      g.save(); g.translate(330 + i * 6, 640 - i * 6); if (i === 0) { g.translate(ph * 900, -ph * ph * 500); g.rotate(ph * 1.6); }
      g.fillStyle = '#fffdf6'; g.strokeStyle = '#0d0b12'; g.lineWidth = 9; g.beginPath(); g.roundRect(-190, -190, 380, 400, 26); g.fill(); g.stroke();
      g.fillStyle = '#c9362f'; g.fillRect(-186, -186, 372, 100);
      txt(year === 0 ? 'THỨ BẢY' : `NĂM ${year}`, 0, -134, 62, '#fff', 'Phudu', 0.1);
      g.font = '900 190px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b1a22'; g.fillText(String(1 + ((Math.floor(u * 14) * 7 + i * 3) % 28)), 0, 60); g.restore();
    }
  }
  // nhãn chữ nổi
  for (const [a, b, text, x, y] of o.labels || []) if (V >= a && V < b) { const k = back(cl((V - a) / 0.22)); g.save(); g.translate(x, y); g.scale(k, k); g.font = '900 50px Phudu'; const w = g.measureText(text).width + 60; pill(0, 0, w, 96, '#fff'); g.fillStyle = '#1b1a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore(); }
  // bong bóng thoại
  for (const [a, b, lines, x, y] of o.bubble || []) if (V >= a && V < b) {
    const k = back(cl((V - a) / 0.2));
    g.font = '900 52px BVP'; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 80, h = lines.length * 70 + 50;
    const bx = cl(x, w / 2 + 30, 1050 - w / 2);
    g.save(); g.translate(bx, y); g.scale(k, k);
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 46); g.fillStyle = '#fff'; g.strokeStyle = '#0d0b12'; g.lineWidth = 9; g.fill(); g.stroke();
    const tx = cl((540 - bx) * 0.8, -w / 2 + 70, w / 2 - 70);
    g.beginPath(); g.moveTo(tx - 30, h / 2 - 4); g.lineTo(tx + (540 - bx) * 0.15, h / 2 + 66); g.lineTo(tx + 34, h / 2 - 4); g.fill(); g.stroke(); g.fillRect(tx - 33, h / 2 - 13, 70, 11);
    g.fillStyle = '#1b1a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * 70 + 3)); g.restore();
  }
  // con dấu
  for (const [a, b, lines, x, y, col, crossed] of o.stamp || []) if (V >= a && V < b) {
    const q = cl((V - a) / 0.16), k = 1 + (1 - q) * (1 - q) * 2.2;
    g.save(); g.translate(x, y); g.rotate(-0.1); g.scale(k, k); g.globalAlpha = 0.25 + 0.75 * q;
    const size = lines.join('').length < 8 ? 120 : 82; g.font = `900 ${size}px Phudu`;
    const w = Math.min(940, Math.max(...lines.map((l) => g.measureText(l).width)) + 100), h = lines.length * size * 1.12 + 56;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.fillStyle = 'rgba(255,253,246,0.96)'; g.fill(); g.lineWidth = 14; g.strokeStyle = col; g.stroke(); g.beginPath(); g.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 12); g.lineWidth = 5; g.stroke();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.font = `900 ${size}px Phudu`; g.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.12 + 5, w - 60); });
    if (crossed && V > a + 0.35) { g.strokeStyle = '#0d0b12'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2 - 20, h / 2); g.lineTo(-w / 2 - 20 + (w + 40) * cl((V - a - 0.35) / 0.18), h / 2 - h * cl((V - a - 0.35) / 0.18)); g.stroke(); }
    g.restore();
  }
  // chữ tiếng động
  for (const [a, text, x, y, rot, col, dur = 0.6, size = 140] of o.sticker || []) if (V >= a && V < a + dur) {
    const k = back((V - a) / 0.18) * (1 + (V - a) * 0.12);
    g.save(); g.translate(x, y); g.rotate(rot + sin((V - a) * 30) * 0.03); g.scale(k, k); txt(text, 0, 0, size, col, 'Phudu', 0.2); g.restore();
  }
}
function captions(V) {
  const cp = TL.caps.find((c) => V >= c.s && V < c.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, 1440); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}
function endCard(V) {
  const t0 = tuyt + 0.4, k = V - t0;
  if (V >= tuyt + 0.12 && k < 0) { const q = cl((V - tuyt - 0.12) / 0.28); g.fillStyle = '#07060b'; g.fillRect(0, 0, W, H * q * 0.5); g.fillRect(0, H - H * q * 0.5, W, H * q * 0.5); return; }
  if (k < 0) return;
  g.fillStyle = '#0b0912'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(540, 820, 40, 540, 820, 900); gr.addColorStop(0, 'rgba(60,70,150,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const line = (d, f) => { if (k < d) return; const s = back(cl((k - d) / 0.3)); g.save(); f(s); g.restore(); };
  line(0.05, (s) => { g.translate(540, 560); g.scale(s, s); if (logoImg) g.drawImage(logoImg, -170, -170 / LOGO_RATIO, 340, 340 / LOGO_RATIO); });
  line(0.25, (s) => { g.translate(540, 900); g.scale(s, s); txt('VIỄN CHÍ BẢO', 0, 0, 150, '#ffd23f', 'Phudu', 0.1); });
  line(0.4, (s) => { g.translate(540, 1070); g.scale(s, s); txt('ĐANG TUYỂN', 0, 0, 130, '#fff', 'Phudu', 0.1); });
  line(1.0, (s) => { g.translate(540, 1300); g.rotate(-0.04); g.scale(s, s); pill(0, 0, 830, 130, '#c9362f', '#fff', 8); txt('Ngựa ngựa thì càng tốt.', 0, 3, 64, '#fff', 'BVP', 0.12); });
}

// ================= DỰNG KHUNG HÌNH =================
let post, layers, logoImg;
const out = document.getElementById('out');
const g = out.getContext('2d');
let shots;
const LOOK = {
  room: 0, line: 1, shop: 4, work: 0, rain: 5, door: 6, lobby: 1, bus: 2, road: 5, boss: 3,
  chan: 'v', thien: 'v', my: 'v', tri: 'v', tin: 'v', toc: 'v',
};
const FG = {
  room: [['leaves', 20, 1700, 400, 0.15, 1.2], ['papers', 960, 1880, 560, -0.12, 1.1]], line: [['column', 1140, 960, 270, 0, 0.8], ['column', -62, 960, 240, 0, 0.9, -1]],
  shop: [['glasses', 40, 1840, 400, 0.06, 1.3], ['leaves', 1090, 1760, 380, 0.5, 1.2, -1]], work: [['leaves', 0, 1760, 400, -0.1, 1.3], ['papers', 990, 1890, 520, -0.14, 1.1]],
  rain: [['leaves', 0, 330, 360, 0.5, 1.1], ['leaves', 1090, 1800, 420, -0.4, 1.2, -1]], door: [['leaves', 10, 250, 420, 0.7, 1.1], ['leaves', 1080, 1780, 420, -0.3, 1.3, -1]],
  lobby: [['leaves', 1100, 1750, 400, -0.35, 1.2, -1]], bus: [['leaves', 0, 300, 360, 0.5, 1.0], ['rock', 1180, 1860, 480, 0, 0.6, -1]],
  road: [['leaves', 0, 300, 380, 0.6, 1.1], ['leaves', 1080, 1800, 440, -0.4, 1.4, -1]], boss: [['leaves', 0, 1740, 400, -0.2, 1.2], ['papers', 960, 1890, 540, -0.1, 1.2]],
};
const flat = { shade: [0.88, 0.92, 1.1], light: [1.02, 1.0, 0.98], rays: ['rgba(235,240,255,0.55)', 0.12, 100], dust: 1, ref: 0, strength: 19, glow: 0.22 };
const styleFor = (set) => ({ ...(LOOK[set] === 'v' ? { ...flat, dust: 1.6 } : { ...STYLE[LOOK[set]], ref: 0 }), fg: FG[set] || [] });

async function renderStory(V) {
  let n = 0; while (n < SHOTS.length - 1 && V >= SHOTS[n + 1].t) n++;
  const sh = SHOTS[n], k = V - sh.t, len = (SHOTS[n + 1] ? SHOTS[n + 1].t : TL.dur) - sh.t, u = cl(k / len);
  const S = getSet(sh.set);
  for (const key in S.cast) { S.cast[key].a.mesh.visible = false; S.cast[key].b.visible = false; }
  for (const key in S.p) { const p = S.p[key]; p.visible = false; p.rotation.set(0, 0, 0); }
  if (S.p.bigring) S.p.bigring.visible = false;
  if (S.p.door) { S.p.door.visible = true; }
  if (S.float) stageProps(S, k, V);
  if (S.rain) S.rain.forEach((m) => { m.position.y = ((m.userData.y - V * m.userData.v) % 7 + 7) % 7; });
  const cast = sh.cast(k, u, V);
  for (const key in cast) {
    const d = cast[key]; if (d.hide) continue;
    const { a, b, kind } = who(S, key);
    a.mesh.visible = true; b.visible = !d.noShadow;
    a.mesh.position.set(d.x, d.y || 0, d.z); a.mesh.scale.setScalar(d.s); a.flip = !!d.flip; a.roll = d.roll || 0;
    b.position.set(d.x, 0.075, d.z); b.scale.setScalar(d.s * (kind === 'horse' ? 1.7 : 1) * (1 - cl((d.y || 0) * 0.4)));
    const p = { et: V, ...d.p };
    p.blink = p.blink ?? (p.mood === 'flat' || p.mood === 'smug' ? blinkAt(V, d.x + d.z) : false);
    a.svg = kind === 'horse' ? horse1(p) : person({ kind, ...p });
  }
  if (sh.props) sh.props(S, k, V);
  // máy quay
  const e = 0.65 * ease(u) + 0.35 * u, mix = sh.cam.map((v, i) => v + (sh.to[i] - v) * e);
  const [yaw, dist, h, lx, ly, lz, fov] = mix, a = (yaw * Math.PI) / 180;
  const look = V3(lx, ly, lz);
  let shake = 0, flash = 0;
  for (const [t, amp, fl] of sh.shake || []) { const q = k - t; if (q >= 0 && q < 0.4) { shake += amp * (1 - q / 0.4); flash = Math.max(flash, fl * Math.exp(-q * 14)); } }
  camera.position.set(lx + Math.sin(a) * dist + sin(V * 1.7) * 0.035 + sin(V * 83) * shake, ly + h + sin(V * 2.3) * 0.025 + cos(V * 97) * shake, lz + Math.cos(a) * dist);
  camera.fov = fov + 6 * Math.exp(-k * 11); camera.updateProjectionMatrix(); camera.lookAt(look);
  const live = actors.filter((x) => x.group === S.s && x.mesh.visible && x.svg);
  for (const x of live) await paintIf(x);
  for (const x of live) {
    const m = x.mesh;
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), x.roll);
    if (x.flip) m.scale.x = -Math.abs(m.scale.x);
  }
  // lia nhoè khi đổi bối cảnh
  let whip = 0;
  const prev = SHOTS[n - 1], next = SHOTS[n + 1];
  if (prev && prev.set !== sh.set && k < 0.11) whip = 170 * Math.pow(1 - k / 0.11, 2);
  if (next && next.set !== sh.set && next.t - V < 0.11) whip = 170 * Math.pow(1 - (next.t - V) / 0.11, 2);
  const st = styleFor(sh.set);
  post.render(S.s, camera, { focus: camera.position.distanceTo(look), strength: st.strength, whip, flash, glow: st.glow, shade: st.shade, light: st.light });
  g.drawImage(renderer.domElement, 0, 0, W, H);
  layers.draw(g, st, V, k, camera.position);
  overlay(V, sh);
}

async function init() {
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'TIỆC SẾP TỔNG SỬA XE MÁY ĐÌNH VIỄN CHÍ BẢO ĐƯỜNG NGỘ BÁT CHÂN THIỆN MỸ TRÍ TÍN TỐC TRƯỢT')]);
  logoImg = new Image(); logoImg.src = LOGO; await logoImg.decode();
  reseed('opening');
  shots = [office(), lineup(), canyon(), banquet(), buffet(), heaven()];
  post = makePost(renderer, W, H); layers = makeLayers();
}
window.ready = init();
window.SHOTS = () => SHOTS.map((s) => [Math.round(s.t * 100) / 100, s.set]);
window.frame = async (V) => {
  if (V < OPEN_END) { await renderOpening(interpU(V)); captions(V); }
  else { await renderStory(V); captions(V < tuyt ? V : -1); endCard(V); }
  return out.toDataURL('image/jpeg', 0.92);
};
