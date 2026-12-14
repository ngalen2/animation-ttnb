
// =====================================================================
//  ĐOẠN THỬ: 6 · TỐC  (shotlist ver 2)
// =====================================================================
const SHT = TL.shots, T0 = (id) => SHT[id][0], T1 = (id) => SHT[id][1];
const OR = '#f08a24';
const plain = (text, x, y, size, fill, max = 800) => { g.font = `900 ${size}px Phudu`; const w = g.measureText(text).width; if (w > max) g.font = `900 ${size * max / w}px Phudu`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(text, x, y); };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ---------- bối cảnh mới ----------
function aerial(day) {
  const S = base({
    bg: day ? '#9ccaf7' : '#f2a77f', fog: day ? ['#cfe4ff', 50, 220] : ['#eba58c', 40, 200],
    hemi: day ? ['#ffffff', '#8fb0d8', 1.7] : ['#ffe3cc', '#6a5a8a', 1.5], sun: day ? ['#fff4d6', 1.9, [8, 12, 6]] : ['#ffb27a', 2.2, [-10, 5, 5]],
    light: day ? ['rgba(240,248,255,0.95)', 'rgba(255,248,230,0.08)', 'rgba(40,70,150,0.26)'] : ['rgba(255,208,160,0.95)', 'rgba(255,186,130,0.12)', 'rgba(60,40,130,0.36)'],
  }), s = S.s;
  s.add(day ? sky('#2e72d8', '#8cc4ff', '#eef6ff', true, 0.85) : sky('#4a3f9a', '#e8846e', '#ffd29a', true, 0.55));
  floor(s, noise(day ? '#7cc468' : '#b08a74', day ? ['#6ab258', '#8cd47a', '#5a9e4c'] : ['#a37e6e', '#bc9680', '#9a8a6a'], day ? 2600 : 900, day ? 24 : 12, day ? 24 : 12), 0, 500);
  // đường ngoằn ngoèo dọc trục z: toà nhà khách ở z=-22, cả đoàn ở z=+22
  const path = [[0, -18], [-2.5, -12], [2.8, -6], [-3.2, 0], [3.4, 7], [-2.6, 13], [1.2, 19], [0, 23]];
  const roadM = M(day ? '#efd9a8' : '#e8c49a');
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i], [x1, z1] = path[i + 1], len = Math.hypot(x1 - x0, z1 - z0);
    box(s, 1.5, 0.05, len + 0.5, roadM, (x0 + x1) / 2, 0.025, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), cast: false });
  }
  box(s, 220, 0.04, 4.4, M(day ? '#5aa8ea' : '#6a8ac0'), 0, 0.018, 2, { ry: 0.12, cast: false });                 // sông
  box(s, 3.2, 0.16, 5.6, M('#c9a56a'), -0.1, 0.1, 2.2, { ry: 0.12 });                                                // cầu
  // núi nhiều lớp
  const mcol = day ? ['#6f9ac0', '#5f88ac', '#84acc8', '#8fb4d0'] : ['#7a5a8a', '#6a4a7a', '#9a6a88', '#8a5a78'];
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (18 + rnd() * 70), z = -70 + rnd() * 130, h = 6 + rnd() * 16; cyl(s, 0, 4 + rnd() * 6, h, M(mcol[i % 4], { flatShading: true }), x, h / 2 - 0.3, z, { seg: 7, cast: false }); }
  for (let i = 0; i < 30; i++) { const x = -110 + i * 7.5 + rnd() * 4, h = 10 + rnd() * 22; cyl(s, 0, 6 + rnd() * 8, h, M(mcol[(i + 1) % 4], { flatShading: true }), x, h / 2, -70 - rnd() * 40, { seg: 7, cast: false }); }
  // làng và cây
  for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (9 + rnd() * 8), z = -2 + rnd() * 30; box(s, 1.1, 0.8, 1.0, M(['#d9a066', '#c97a5a', '#e0b87a'][i % 3]), x, 0.4, z, { cast: false }); cyl(s, 0, 0.95, 0.7, M(day ? '#b5503a' : '#9a4a50'), x, 1.15, z, { seg: 4, cast: false, ry: 0.78 }); }
  for (let i = 0; i < 90; i++) { const x = (i % 2 ? 1 : -1) * (6 + rnd() * 40), z = -26 + rnd() * 60; if (Math.abs(x) < 5) continue; cyl(s, 0.08, 0.1, 0.8, M('#6b4228'), x, 0.4, z, { cast: false }); ball(s, 0.6 + rnd() * 0.4, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.2, z, { cast: false }); }
  // toà nhà khách
  const win = tex(256, 512, (gg, w, h) => { gg.fillStyle = '#d8dcf0'; gg.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { gg.fillStyle = day ? ((r * 3 + c) % 5 === 0 ? '#ffe9a8' : '#6f8fc0') : '#ffd27a'; gg.fillRect(24 + c * 56, 30 + r * 58, 36, 40); } });
  box(s, 10, 16, 8, new THREE.MeshLambertMaterial({ map: win }), 0, 8, -22);
  box(s, 10.8, 0.6, 8.8, M('#7b4fa8'), 0, 16.3, -22); box(s, 2.6, 3.8, 0.3, M('#4a3a66'), 0, 1.9, -17.9);
  plane(s, 7.2, 2.0, flatTex(1080, 300, '#ffffff', [['KHÁCH HÀNG', 150, '#7b4fa8', 160]], '#7b4fa8'), 0, 6.2, -17.85);
  glow(s, 0, 4.4, -17.2, 3.4, '#ffd23f', day ? 0.0 : 1.0);
  // cả đoàn: năm chấm nhỏ ở cuối đường
  [['#e8c25a', -0.9], ['#f0a040', -0.35], ['#6a9ad8', 0.2], ['#8a6a4a', 0.75], ['#f5efe2', 1.3]].forEach(([col, dx], i) => ball(s, 0.5, M(col), dx + 0.0, 0.55, 23.4 + (i % 2) * 0.9, { cast: false }));
  // biển mây
  const wc = M(day ? '#ffffff' : '#ffe6e0', { emissive: day ? '#3a4466' : '#6a4a60' });
  for (let i = 0; i < 80; i++) {
    const x = (rnd() - 0.5) * 150, z = -50 + rnd() * 120, y = 4 + rnd() * 5; if (Math.abs(x) < 9 && z > -30 && z < 30) continue;
    const gp = new THREE.Group(); gp.position.set(x, y, z); s.add(gp); const k = 1.6 + rnd() * 2.4;
    for (const [dx, dy, dz, q] of [[-0.9, 0, 0, 0.8], [-0.3, 0.2, 0.2, 1.05], [0.4, 0.1, 0, 1], [1.0, -0.05, 0.1, 0.75], [0.05, -0.15, 0.5, 0.85]]) ball(gp, k * q * 0.8, wc, dx * k, dy * k * 0.5, dz * k, { cast: false }).scale.y = 0.55;
  }
  for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 260, z = -60 + rnd() * 150; if (Math.abs(x) < 14 && z > -30 && z < 30) continue; const k = 3 + rnd() * 3; ball(s, k, wc, x, 1.0 + rnd(), z, { cast: false }).scale.set(2.2, 0.28, 1.5); }
  glow(s, day ? 70 : -90, day ? 70 : 16, -140, day ? 90 : 110, day ? '#fff6d8' : '#ffb870', day ? 0.8 : 1.0);
  const ck = group(S, 'cloud', 0, 0, 0); cloudMesh(ck);
  const big = group(S, 'fgcloud', 0, 0, 0); for (const [x, y, z, q] of [[-1.5, 0, 0, 1.1], [0, 0.3, 0.2, 1.5], [1.6, 0, 0, 1.2], [0.6, -0.4, 0.3, 1.0]]) ball(big, q * 1.6, wc, x * 1.6, y, z, { cast: false }).scale.y = 0.6;
  return S;
}
SETS.sky = () => aerial(true);
SETS.dusk = () => aerial(false);
SETS.gate = () => {
  const S = base({ bg: '#9ccaf7', fog: ['#cfe4ff', 22, 80], hemi: ['#ffffff', '#8fb0d8', 1.7], sun: ['#fff4d6', 1.9, [6, 9, 6]], light: ['rgba(240,248,255,0.95)', 'rgba(255,248,230,0.08)', 'rgba(40,70,150,0.26)'] }), s = S.s;
  s.add(sky('#2e72d8', '#8cc4ff', '#eef6ff', true, 0.85));
  floor(s, noise('#8ccc72', ['#7cc468', '#9ad884', '#6ab258'], 2200, 14, 14), 0, 200);
  plane(s, 14, 4.4, M('#e6d3a8'), 0, 0.012, 0.2, { rx: -Math.PI / 2, cast: false });
  for (let i = 0; i < 26; i++) { const x = -45 + i * 3.6 + rnd() * 2, h = 4 + rnd() * 9; cyl(s, 0, 3 + rnd() * 3, h, M(['#6f9ac0', '#5f88ac', '#84acc8'][i % 3], { flatShading: true }), x, h / 2 - 0.5, -26 - rnd() * 14, { seg: 7, cast: false }); }
  const win = tex(512, 256, (gg, w, h) => { gg.fillStyle = '#d8dcf0'; gg.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { gg.fillStyle = (r * 5 + c) % 7 === 0 ? '#ffe9a8' : '#6f8fc0'; gg.fillRect(20 + c * 60, 24 + r * 74, 40, 52); } });
  box(s, 14, 9, 1.2, new THREE.MeshLambertMaterial({ map: win }), 0, 4.5, -3.6); box(s, 14.6, 0.5, 1.6, M('#7b4fa8'), 0, 9.1, -3.6);
  box(s, 2.7, 3.7, 0.3, M('#4a3a66'), 0, 1.85, -2.9); box(s, 2.3, 3.3, 0.1, M('#7ab4e0', { emissive: '#2a4a6a' }), 0, 1.85, -2.72);
  plane(s, 5.6, 1.15, flatTex(1120, 230, '#ffffff', [['CÔNG TY KHÁCH HÀNG', 96, '#7b4fa8', 122]], '#7b4fa8'), 0, 4.55, -2.95);
  box(s, 3.4, 0.28, 1.4, M('#d8d2e4'), 0, 0.14, -2.1); box(s, 3.0, 0.28, 1.0, M('#cfc8dc'), 0, 0.42, -2.3);
  box(s, 2.0, 0.5, 1.0, M('#cfc8dc'), -1.6, 0.25, -0.5);
  plant(s, 3.2, -2.2, 1.2); plant(s, -3.6, -2.2, 1.2);
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (6 + rnd() * 14), z = -2 - rnd() * 6; cyl(s, 0.1, 0.14, 1, M('#6b4228'), x, 0.5, z, { cast: false }); ball(s, 0.8 + rnd() * 0.5, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.6, z, { cast: false }); }
  const ck = group(S, 'cloud', 0, 0, 0); cloudMesh(ck);
  const wc = M('#ffffff', { emissive: '#3a4466' }); const big = group(S, 'fgcloud', 0, 0, 0);
  for (const [x, y, z, q] of [[-1.5, 0, 0, 1.1], [0, 0.3, 0.2, 1.5], [1.6, 0, 0, 1.2], [0.6, -0.4, 0.3, 1.0]]) ball(big, q * 1.1, wc, x * 1.1, y, z, { cast: false }).scale.y = 0.6;
  const clock = group(S, 'clock', 0, 0, 0);
  const ct = tex(512, 700, (gg, w, h) => {
    gg.fillStyle = '#c9362f'; gg.beginPath(); gg.arc(256, 250, 220, 0, 7); gg.fill(); gg.fillStyle = '#fffdf6'; gg.beginPath(); gg.arc(256, 250, 190, 0, 7); gg.fill();
    gg.strokeStyle = '#1b1a22'; gg.lineWidth = 14; gg.beginPath(); gg.arc(256, 250, 220, 0, 7); gg.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; gg.lineWidth = i % 3 ? 8 : 16; gg.beginPath(); gg.moveTo(256 + Math.sin(a) * 160, 250 - Math.cos(a) * 160); gg.lineTo(256 + Math.sin(a) * 182, 250 - Math.cos(a) * 182); gg.stroke(); }
    gg.lineCap = 'round'; gg.lineWidth = 18; gg.beginPath(); gg.moveTo(256, 250); gg.lineTo(256 + Math.sin(0.35) * 90, 250 - Math.cos(0.35) * 90); gg.stroke(); gg.lineWidth = 12; gg.beginPath(); gg.moveTo(256, 250); gg.lineTo(256, 250 - 140); gg.stroke();
    gg.fillStyle = '#c9362f'; gg.beginPath(); gg.arc(256, 250, 16, 0, 7); gg.fill();
    gg.fillStyle = '#ffd23f'; gg.strokeStyle = '#1b1a22'; gg.lineWidth = 12; gg.beginPath(); gg.roundRect(20, 520, 472, 150, 30); gg.fill(); gg.stroke();
    gg.fillStyle = '#c9362f'; gg.font = '900 92px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('SỚM 3 TIẾNG', 256, 600, 440);
  });
  ct.repeat.set(1, 1); ct.wrapS = ct.wrapT = THREE.ClampToEdgeWrapping;
  plane(clock, 1.7, 2.32, new THREE.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 1.16, 0, { cast: false });
  return S;
};
SETS.meet = () => {
  const S = base({ bg: '#0b0e1a', fog: ['#0b0e1a', 12, 40], hemi: ['#fff6e6', '#b89a78', 1.75], sun: ['#fff2da', 1.5, [2, 6, 6]], light: ['rgba(255,246,228,0.9)', 'rgba(255,236,200,0.08)', 'rgba(60,40,100,0.22)'] }), s = S.s;
  floor(s, planks(['#c9a070', '#b88e5e', '#d4ae80'], '#8a6540', 8, 8), 0, 40);
  const wall = M('#f2e6cc', { emissive: '#4a4030' }), zb = -4.5;
  box(s, 3.2, 5, 0.3, wall, -4.4, 2.5, zb); box(s, 3.2, 5, 0.3, wall, 4.4, 2.5, zb); box(s, 6, 1.4, 0.3, wall, 0, 4.3, zb); box(s, 6, 0.9, 0.3, wall, 0, 0.45, zb);
  box(s, 0.3, 5, 9, wall, -6, 2.5, 0); box(s, 0.3, 5, 9, wall, 6, 2.5, 0); box(s, 12.3, 0.3, 9, M('#fffaf0', { emissive: '#6a5f48' }), 0, 5, 0);
  const fr = M('#5a4a38'); box(s, 0.12, 2.8, 0.2, fr, 0, 2.25, zb + 0.1); box(s, 6.2, 0.14, 0.24, fr, 0, 3.65, zb + 0.1); box(s, 6.2, 0.14, 0.3, fr, 0, 0.92, zb + 0.12);
  plane(s, 5.6, 0.9, flatTex(1120, 180, '#ffffff', [['CÔNG TY BÊN CẠNH', 84, '#2f4b86', 92]], '#2f4b86'), 0, 4.3, zb + 0.17);
  // bên ngoài kính: tối, đèn phố xa
  box(s, 40, 14, 0.2, M('#0c1024'), 0, 5, -10); for (const [x, y, z, c] of [[-4, 3.6, -8, '#ffcf90'], [5, 4.6, -8.5, '#9cc8ff'], [-7, 2.2, -8, '#ffd8a0'], [8, 2.8, -8, '#ffb0c0'], [1, 5.6, -9, '#fff0c8']]) glow(s, x, y, z, 2.4, c, 0.55);
  plane(s, 6, 2.8, new THREE.MeshBasicMaterial({ color: '#7fa8ff', transparent: true, opacity: 0.07, depthWrite: false }), 0, 2.25, zb + 0.05, { cast: false });
  // bàn họp + bìa xanh
  const tb = M('#8a5c38'); box(s, 4.2, 0.12, 1.5, tb, 0.5, 0.5, -1.7); for (const [x, z] of [[-1.4, -1.2], [2.4, -1.2], [-1.4, -2.2], [2.4, -2.2]]) box(s, 0.12, 0.5, 0.12, tb, x, 0.25, z);
  const fg = group(S, 'folder', 0.55, 0.52, -1.5); fg.rotation.x = 0.75;
  box(fg, 1.1, 0.07, 1.35, M('#2f6fd6'), 0, 0.04, 0); box(fg, 0.16, 0.075, 1.35, M('#1f4fa8'), -0.47, 0.045, 0);
  plane(fg, 0.9, 0.42, flatTex(720, 336, '#fffdf6', [['HỢP ĐỒNG', 112, '#1f4fa8', 190]], '#1f4fa8'), 0.1, 0.082, 0.05, { rx: -Math.PI / 2, cast: false });
  box(s, 0.3, 0.04, 0.4, M('#fffdf6'), -0.6, 0.57, -1.9);
  S.p.folder = fg; fg.visible = true;
  return S;
};
Object.assign(LOOK, { sky: 7, dusk: 8, gate: 7, meet: 9 });
STYLE.push(
  { shade: [0.9, 0.93, 1.1], light: [1.03, 1.0, 0.96], rays: ['rgba(235,244,255,0.6)', 0.1, 70], dust: 0.6, ref: 0, strength: 19, glow: 0.2, fg: [['cloud', -40, 1780, 760, 0, 0.4, 1, 130], ['cloud', 1130, 330, 520, 0, 0.4, -1, -150]] },
  { shade: [0.92, 0.86, 1.1], light: [1.07, 0.98, 0.88], rays: ['rgba(255,214,170,0.6)', 0.18, 40], dust: 0.8, ref: 0, strength: 19, glow: 0.3, fg: [['cloud', 1100, 1800, 760, 0, 0.4, -1, -120]] },
  { shade: [0.93, 0.9, 1.04], light: [1.05, 1.0, 0.93], rays: ['rgba(255,240,210,0.45)', 0.08, 120], dust: 0.8, ref: 0, strength: 20, glow: 0.2, fg: [] },
);
FG.sky = []; FG.dusk = []; FG.gate = []; FG.meet = [];

// ---------- vẽ 2D: slide và cảnh chèn ----------
const imgs = new Map();
async function charImg(kind, p) {
  const svg = kind === 'horse' ? horse1({ et: 0, ...p }) : person({ kind, et: 0, ...p });
  let im = imgs.get(svg); if (im) return im;
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(svg, REF[kind] || (REF[kind] = refSeeds(person({ kind, mood: 'flat' })))), 1050, 1125));
  await im.decode(); if (imgs.size > 60) imgs.clear(); imgs.set(svg, im); return im;
}
// nhân vật nửa người ở góc dưới (crop theo hàng ảnh)
async function halfChar(kind, p, cx, bottom, sc, cropH = 880) {
  const im = await charImg(kind, p);
  g.save(); g.shadowColor = 'rgba(60,20,0,0.35)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.drawImage(im, 0, 0, 1050, cropH, cx - 525 * sc, bottom - cropH * sc, 1050 * sc, cropH * sc); g.restore();
}
async function fullChar(kind, p, cx, bottom, sc, flip = false) {
  const im = await charImg(kind, p);
  g.save(); g.translate(cx, bottom); if (flip) g.scale(-1, 1); g.drawImage(im, -525 * sc, -1080 * sc, 1050 * sc, 1125 * sc); g.restore();
}
function slideBg(V, k) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffa447'); gr.addColorStop(0.55, '#f58a2a'); gr.addColorStop(1, '#d9601a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.font = '900 760px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillText('TỐC', 540 + sin(V * 0.4) * 14, 980);
  for (const [x, y, r, sp, a] of [[160, 420, 330, 0.5, 0.18], [930, 760, 420, 0.38, 0.14], [260, 1280, 380, 0.45, 0.12], [900, 1560, 300, 0.6, 0.16], [560, 160, 260, 0.33, 0.14]]) {
    const cx = x + sin(V * sp + x) * 36, cy = y + cos(V * sp * 0.8 + y) * 30, rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, `rgba(255,236,190,${a * 2})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { const x = (i * 197 + 60) % 1080, y = 1900 - ((V * (14 + (i % 5) * 6) + i * 211) % 1900); g.fillStyle = `rgba(255,248,220,${0.15 + (i % 4) * 0.07})`; g.beginPath(); g.arc(x, y, 3 + (i % 3) * 2.2, 0, 7); g.fill(); }
}
function slideChips(V, k, lit = 5) {
  VAL.forEach(([name], i) => {
    const on = i === lit, x = 105 + i * 174, a = back(cl((k - i * 0.05) / 0.3));
    g.save(); g.translate(x, 92); g.scale(on ? 1.12 : 1, on ? 1.12 : 1); g.globalAlpha = a;
    pill(0, 0, 160, 70, on ? '#ffffff' : 'rgba(110,40,0,0.32)', on ? '#1b1a22' : 'rgba(0,0,0,0)', on ? 7 : 0);
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? OR : 'rgba(255,255,255,0.8)'; g.fillText(name, 0, 3); g.restore();
  });
}
function slideTitle(V, k) {
  const a = back(cl(k / 0.3)); g.save(); g.globalAlpha = cl(k / 0.2); g.translate(540, 232); g.scale(a, a); txt('6 · TỐC', 0, 0, 120, '#fff', 'Phudu', 0.13); g.restore();
}
function card(y0, y1, k) {
  const a = back(cl(k / 0.35)); g.save(); g.translate(540, (y0 + y1) / 2); g.scale(a, a);
  g.shadowColor = 'rgba(70,25,0,0.4)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  rr(-450, -(y1 - y0) / 2, 900, y1 - y0, 56); g.fillStyle = '#fffaf0'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 10; g.strokeStyle = '#1b1a22'; g.stroke();
  rr(-430, -(y1 - y0) / 2 + 20, 860, 22, 11); g.fillStyle = OR; g.fill(); g.restore();
}
const tileIcon = {
  hoc: (s) => { g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -34 * s); g.lineTo(-62 * s, -12 * s); g.lineTo(-62 * s, 40 * s); g.lineTo(0, 62 * s); g.lineTo(62 * s, 40 * s); g.lineTo(62 * s, -12 * s); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -34 * s); g.lineTo(0, 62 * s); g.stroke(); },
  quyet: (s) => { g.lineWidth = 11; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = '#3f9f56'; g.beginPath(); g.arc(0, 4 * s, 56 * s, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(-24 * s, 6 * s); g.lineTo(-6 * s, 28 * s); g.lineTo(28 * s, -16 * s); g.stroke(); },
  lam: (s) => { g.save(); g.rotate(-0.6); g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.fillStyle = '#8a5c38'; rr(-9 * s, -20 * s, 18 * s, 90 * s, 6); g.fill(); g.stroke(); g.fillStyle = '#9aa3b8'; rr(-46 * s, -54 * s, 92 * s, 40 * s, 10); g.fill(); g.stroke(); g.restore(); },
  sua: (s) => { g.lineWidth = 10; g.strokeStyle = '#1b1a22'; g.fillStyle = '#2f8fe0'; g.beginPath(); g.arc(0, 0, 52 * s, 0.5, 5.6); g.stroke(); g.strokeStyle = '#2f8fe0'; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 52 * s, 0.7, 5.4); g.stroke(); g.fillStyle = '#2f8fe0'; g.strokeStyle = '#1b1a22'; g.lineWidth = 9; g.beginPath(); g.moveTo(40 * s, -66 * s); g.lineTo(70 * s, -26 * s); g.lineTo(14 * s, -28 * s); g.closePath(); g.fill(); g.stroke(); },
};
function cloudShape(x, y, s, a = 1, col = '#ffffff') {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.fillStyle = col; g.strokeStyle = '#1b1a22'; g.lineWidth = 9 / s;
  g.beginPath(); for (const [cx, cy, r] of [[-120, 20, 62], [-50, -22, 82], [40, -34, 90], [120, 10, 68], [0, 34, 76]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); }
  g.fill(); g.restore();
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.strokeStyle = '#1b1a22'; g.lineWidth = 9 / s;
  g.beginPath(); g.arc(-120, 20, 62, 2.2, 4.7); g.arc(-50, -22, 82, 3.4, 5.0); g.arc(40, -34, 90, 4.2, 6.0); g.arc(120, 10, 68, 4.7, 7.2); g.stroke(); g.restore();
}

// --- T6: slide tiêu đề ---
function drawT6(V, k) {
  slideBg(V, k);
  const s = 0.95 + 0.05 * back(cl(k / 0.45)), fade = cl(k / 0.2);
  g.save(); g.globalAlpha = fade; g.translate(540, 940); g.scale(s, s);
  g.font = '900 360px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(80,30,0,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 20;
  g.lineWidth = 56; g.strokeStyle = '#1b1a22'; g.strokeText('TỐC', 0, 70); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillText('TỐC', 0, 70);
  g.font = '900 250px Phudu'; g.lineWidth = 40; g.strokeText('6', 0, -270); g.fillStyle = '#ffe14a'; g.fillText('6', 0, -270);
  g.restore();
  slideChips(V, k, 5);
  const sw = (k * 1400) % 2400 - 700; const sg = g.createLinearGradient(sw - 140, 0, sw + 140, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
}

// --- S089..S092: slide thuyết trình ---
async function drawS089(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, k); card(330, 1120, k);
  const idx = [5, 7, 9, 12], names = ['HỌC', 'QUYẾT', 'LÀM', 'SỬA'], keys = ['hoc', 'quyet', 'lam', 'sua'], cols = ['#fff3c4', '#d9f5d6', '#ffe0cf', '#d6ebff'];
  names.forEach((nm, i) => {
    const tw = wd('s6', idx[i]), kk = V - tw; if (kk < -0.05) return;
    const a = back(cl((kk + 0.05) / 0.28)), cx = 330 + (i % 2) * 420, cy = 540 + Math.floor(i / 2) * 290, lit = kk < 0.9;
    g.save(); g.translate(cx, cy); g.scale(a, a); rr(-190, -125, 380, 250, 36); g.fillStyle = cols[i]; g.fill(); g.lineWidth = lit ? 12 : 8; g.strokeStyle = lit ? OR : '#1b1a22'; g.stroke();
    g.save(); g.translate(0, -42); tileIcon[keys[i]](1.0); g.restore();
    txt(nm + ' NHANH', 0, 78, 52, '#fff', 'Phudu', 0.16, 340); g.restore();
  });
  // Ngộ Không chỉ từng thẻ
  const n = idx.filter((j) => V >= wd('s6', j)).length;
  const pts = [{ aR: 120, eR: 20, aL: 24 }, { aR: 100, eR: 10, aL: 24 }, { aR: 70, eR: 30, aL: 24 }, { aR: 50, eR: 40, aL: 24 }];
  await halfChar('nk', { mood: n > 0 ? 'happy' : 'smug', talk: V < said('s6') ? mouth(V) : 0, ...(pts[Math.max(0, n - 1)]), et: V }, 740, 1735, 0.8);
}
async function drawS090(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  // bốn thẻ thu lên thành hàng nhỏ
  const sh = io(V, T0('S090'), T0('S090') + 0.4);
  ['HỌC', 'QUYẾT', 'LÀM', 'SỬA'].forEach((nm, i) => { g.save(); g.translate(165 + i * 250, 440 + (1 - sh) * 120); g.globalAlpha = 0.6 + 0.4 * sh; pill(0, 0, 220, 64, '#ffe9b8', OR, 6); g.font = '900 30px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a3a00'; g.fillText(nm + ' NHANH', 0, 3, 200); g.restore(); });
  const tick = wd('s7', 5), grow = wd('s7', 7), small = 0.42, bigS = 1.05;
  const sc = V > grow ? small + (bigS - small) * back(cl((V - grow) / 0.4)) : small;
  const cx = 540, cy = V > grow ? 850 : 880;
  cloudShape(cx, cy + sin(V * 3) * 6, sc);
  if (V > tick) { const a = back(cl((V - tick) / 0.25)); g.save(); g.translate(cx + 150 * (V > grow ? 1.9 : 1), cy - 120 * (V > grow ? 1.9 : 1)); g.scale(a, a); g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fillStyle = '#3f9f56'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-6, 22); g.lineTo(26, -18); g.stroke(); g.restore(); }
  txt(V > grow ? 'ĐÚNG → LÀM LỚN' : 'THỬ NHỎ TRƯỚC', 540, 1030, 62, V > grow ? '#3fa35a' : '#fff', 'Phudu', 0.18, 760);
  const ph = V < tick ? 'worry' : 'sparkle';
  await halfChar('nk', { mood: V > grow ? 'grin' : 'happy', talk: V < said('s7') ? mouth(V) : 0, aR: V > grow ? 150 + sin(V * 12) * 10 : 60, eR: 20, aL: 24, et: V }, 340, 1735, 0.8);
}
async function drawS091(V, k) {
  const T = T0('S091');
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  plain('TỚI TRƯỚC MỘT MÌNH', 540, 410, 60, '#1b1a22');
  g.lineWidth = 12; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.setLineDash([26, 22]); g.beginPath(); g.moveTo(170, 900); g.lineTo(910, 900); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c9362f'; g.strokeStyle = '#1b1a22'; g.lineWidth = 8; g.beginPath(); g.moveTo(900, 730); g.lineTo(900, 900); g.stroke(); g.beginPath(); g.moveTo(900, 730); g.lineTo(980, 754); g.lineTo(900, 780); g.closePath(); g.fill(); g.stroke();
  const arrive = wd('s8', 3), back0 = wd('s8', 12);
  const run = cl((V - T) / (arrive - T + 0.01)), x = V < back0 ? 360 + 500 * ease(run) : 860 - 500 * io(V, back0, back0 + 0.7);
  const lit = V > wd('s8', 5);
  g.save(); if (!lit) g.globalAlpha = 0.78;
  await fullChar('st', { mood: 'worry', aL: 28, aR: 28, eL: -98, eR: -98, hold: 'redfolder', look: -0.3, et: V }, 230, 892, 0.3);
  g.restore();
  if (lit) txt('HỢP ĐỒNG', 230, 960, 36, '#c9362f', 'Phudu', 0.16, 250);
  const done = V >= arrive;
  cloudShape(x, 880, 0.2);
  await fullChar('nk', { mood: done && V < back0 ? 'worry' : 'grin', aL: 40, aR: done ? 150 : 60, eR: 20, eL: -100, emote: done && V < back0 ? ['sweat'] : [], et: V }, x, 856, 0.27);
  if (V > back0) { const a = back(cl((V - back0) / 0.25)); g.save(); g.translate(540, 790); g.scale(a, a); g.rotate(-0.08); txt('≠', 0, 0, 190, '#c9362f', 'Phudu', 0.2); g.restore(); }
  if (V > wd('s8', 15)) { const a = back(cl((V - wd('s8', 15)) / 0.28)); g.save(); g.translate(540, 1040); g.scale(a, a); pill(0, 0, 440, 110, OR, '#1b1a22', 9); txt('CHƯA PHẢI TỐC', 0, 4, 56, '#fff', 'Phudu', 0.14, 400); g.restore(); }
  await halfChar('nk', { mood: V > back0 ? 'worry' : 'smug', talk: V < said('s8') ? mouth(V) : 0, aR: V > arrive ? 130 + sin(V * 16) * 18 : 30, eR: V > arrive ? 150 : 10, aL: 24, emote: V > back0 ? ['sweat'] : [], et: V }, 740, 1735, 0.8);
}
async function drawS092(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  plain('CẢ ĐỘI CÙNG ĐI', 540, 410, 72, '#1b1a22');
  const go = wd('s9', 3), lift = io(V, go - 0.1, go + 0.3), sx = io(V, go, go + 1.6, 0, 120);
  g.lineWidth = 12; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.setLineDash([26, 22]); g.beginPath(); g.moveTo(130, 960); g.lineTo(950, 960); g.stroke(); g.setLineDash([]);
  cloudShape(540 + sx, 860 - lift * 36 + sin(V * 5) * 6, 1.05);
  const crew = [['dt', 300, { mood: 'happy', aL: 50, aR: 50 }, false], ['nk', 410, { mood: 'grin', aL: 150, aR: 150, eL: 18, eR: 18 }, false], ['bg', 520, { mood: 'happy', aL: 40, aR: 40 }, false], ['st', 630, { mood: 'happy', aL: 30, aR: 30 }, false], ['horse', 780, { mood: 'grin', t: V }, true]];
  for (const [kd, x, p, fl] of crew) await fullChar(kd, { ...p, et: V }, x + sx, 800 - lift * 36 + sin(V * 5) * 6, kd === 'horse' ? 0.33 : 0.36, false);
  if (V > go) slideChips(V, 1, -1) , VAL.forEach(([nm], i) => { const a = back(cl((V - go - i * 0.07) / 0.2)); g.save(); g.translate(105 + i * 174, 92); g.scale(a, a); pill(0, 0, 160, 70, '#ffffff', '#1b1a22', 7); g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = VAL[i][1]; g.fillText(nm, 0, 3); g.restore(); });
  await halfChar('nk', { mood: 'grin', talk: V < said('s9') ? mouth(V) : 0, aL: 40, aR: 130 + sin(V * 9) * 10, eR: 10, et: V }, 740, 1735, 0.8);
}

// --- S087: cận cảnh bút ký (tay khách, mép giấy, chưa lộ bìa) ---
function drawPen(V, k) {
  const len = T1('S087') - T0('S087'), u = cl(k / len);
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#6a5a8a'); bg.addColorStop(1, '#3a3258'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(46px)'; for (const [x, y, r, c] of [[120, 300, 170, '#ffd58a'], [900, 220, 210, '#cfe2ff'], [860, 1500, 240, '#ffb0c0'], [200, 1400, 200, '#ffe9b0'], [560, 110, 140, '#ffffff'], [990, 880, 160, '#ffd58a']]) { g.fillStyle = c; g.globalAlpha = 0.55; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
  g.save(); g.filter = 'blur(16px)'; g.fillStyle = '#8a5c38'; g.fillRect(0, 1500, W, 420); g.restore();
  const z = 1 + u * 0.14;
  g.save(); g.translate(500, 1000); g.scale(z, z); g.rotate(-0.1);
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 50; g.shadowOffsetY = 26; rr(-330, -470, 1100, 1250, 18); g.fillStyle = '#fffdf6'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 8; g.strokeStyle = '#1b1a22'; g.stroke();
  g.strokeStyle = '#a8adbc'; g.lineWidth = 8; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-250, -380 + i * 52); g.lineTo(i % 3 === 2 ? 300 : 640, -380 + i * 52); g.stroke(); }
  g.strokeStyle = '#1b1a22'; g.lineWidth = 6; g.beginPath(); g.moveTo(-250, 330); g.lineTo(640, 330); g.stroke(); g.font = '900 40px BVP'; g.textAlign = 'left'; g.fillStyle = '#6a6f80'; g.fillText('Khách hàng ký tên', -250, 380);
  const pts = []; for (let i = 0; i <= 60; i++) { const q = i / 60; pts.push([-120 + q * 560 + sin(q * 17) * 34, 290 - Math.abs(sin(q * 9)) * 120 * (1 - q * 0.35) + cos(q * 23) * 12]); }
  const p = cl((u - 0.25) / 0.45), n = Math.floor(p * 60);
  g.strokeStyle = '#1a3fb0'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.slice(0, n + 1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  const [px, py] = pts[Math.min(60, n)];
  // tay khách cầm bút: tay áo tím, bàn tay, ngón
  const ang = -1.2, dx = Math.cos(ang), dy = Math.sin(ang);       // hướng từ đầu bút lên thân bút
  const pt = (d) => [px + dx * d, py + dy * d], ink = '#1b1a22', skin = '#f9e2cb';
  const [hx, hy] = pt(260), [sx, sy] = pt(620);
  g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 150; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 640, hy + 40); g.stroke();
  g.strokeStyle = '#7b4fa8'; g.lineWidth = 128; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 640, hy + 40); g.stroke();
  g.strokeStyle = ink; g.lineWidth = 34; g.beginPath(); g.moveTo(px, py); g.lineTo(...pt(430)); g.stroke(); g.strokeStyle = '#2f3a66'; g.lineWidth = 20; g.beginPath(); g.moveTo(...pt(70)); g.lineTo(...pt(430)); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.beginPath(); g.moveTo(...pt(210)); g.lineTo(...pt(330)); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.moveTo(px, py); g.lineTo(...pt(70)); g.lineTo(px + 8, py - 12); g.fill();
  g.save(); g.translate(hx, hy); g.rotate(ang + 1.57); g.beginPath(); g.ellipse(0, 0, 92, 74, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 10; g.strokeStyle = ink; g.stroke(); g.restore();
  for (const [d, off] of [[190, -34], [150, 6], [120, 40]]) { const [fx, fy] = pt(d); g.strokeStyle = ink; g.lineWidth = 46; g.beginPath(); g.moveTo(hx - dy * off * 0.4, hy + dx * off * 0.4); g.lineTo(fx - dy * off, fy + dx * off); g.stroke(); g.strokeStyle = skin; g.lineWidth = 30; g.stroke(); }
  g.restore();
  g.save(); g.filter = 'blur(22px)'; g.globalAlpha = 0.9; g.fillStyle = '#2f3a66'; g.beginPath(); g.ellipse(70, 1850, 170, 70, -0.5, 0, 7); g.fill(); g.restore();
  const fl = Math.exp(-Math.max(0, k - 0.36) * 10) * (k > 0.36 ? 0.7 : 0); if (fl > 0.01) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, W, H); }
  if (k > 0.36 && k < 1.2) { const a = back((k - 0.36) / 0.18); g.save(); g.translate(790, 560); g.rotate(0.14); g.scale(a, a); txt('XOẸT!', 0, 0, 150, '#ffd23f', 'Phudu', 0.2); g.restore(); }
}
