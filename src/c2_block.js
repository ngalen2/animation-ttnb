// =====================================================================
//  C02 · 1. CHÂN (shotlist ver 2)
// =====================================================================
const SHT = TL.shots, T0 = (id) => SHT[id][0], T1 = (id) => SHT[id][1];
const JD = '#2fa39a';
const W2 = (id, i) => { const a = TL.words[id]; return a[Math.min(i, a.length - 1)][1]; };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const plain = (text, x, y, size, fill, max = 800) => { g.font = `900 ${size}px Phudu`; const w = g.measureText(text).width; if (w > max) g.font = `900 ${size * max / w}px Phudu`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(text, x, y); };
const imgs = new Map();
async function charImg(kind, p) {
  const svg = kind === 'horse' ? horse1({ et: 0, ...p }) : person({ kind, et: 0, ...p });
  let im = imgs.get(svg); if (im) return im;
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(svg, REF[kind] || (REF[kind] = refSeeds(person({ kind, mood: 'flat' })))), 1050, 1125));
  await im.decode(); if (imgs.size > 60) imgs.clear(); imgs.set(svg, im); return im;
}
async function halfChar(kind, p, cx, bottom, sc, cropH = 880) {
  const im = await charImg(kind, p);
  g.save(); g.shadowColor = 'rgba(0,40,40,0.35)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.drawImage(im, 0, 0, 1050, cropH, cx - 525 * sc, bottom - cropH * sc, 1050 * sc, cropH * sc); g.restore();
}
const show = (S, ...names) => names.forEach((n) => { if (S.p[n]) S.p[n].visible = true; });
const lightsOf = (s) => s.children.filter((x) => x.isLight);
const logoWall = (s, x, y, z, w = 3.0) => plane(s, w, w * 0.3, flatTex(900, 270, '#fffdf6', [['VIỄN CHÍ BẢO', 110, '#c9362f', 140]], '#c9a13c'), x, y, z, { cast: false });

// ---------- phòng phỏng vấn có khay nhẫn ----------
SETS.room3 = () => {
  const S = SETS.room(); const s = S.s;
  logoWall(s, 0, 3.55, -4.3, 2.6);
  const tr = group(S, 'tray', 0, 1.14, 0.5);
  box(tr, 1.1, 0.06, 0.6, M('#7a1f2e'), 0, 0, 0); box(tr, 1.0, 0.03, 0.5, M('#b3344a'), 0, 0.04, 0);
  for (const x of [-0.3, 0, 0.3]) { const r = new THREE.Group(); r.position.set(x, 0.12, 0); r.rotation.x = Math.PI / 2; tr.add(r); r.add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 10, 28), gold)); }
  glow(tr, 0, 0.35, 0, 1.4, '#ffe6a0', 0.6);
  const rg = group(S, 'ring2', 0, 1.5, 0); const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 14, 40), gold); rg.add(t); glow(rg, 0, 0, 0, 1.6, '#fff0b0', 0.55);
  return S;
};
// ---------- quầy nhẫn ----------
SETS.shop2 = () => {
  const S = SETS.shop(); const s = S.s;
  const wood = M('#5a2b24');
  box(s, 4.4, 1.0, 1.3, wood, 0, 0.5, -1.0); box(s, 4.5, 0.06, 1.4, gold, 0, 1.03, -1.0);
  for (let i = 0; i < 6; i++) { const g1 = new THREE.Group(); g1.position.set(-1.7 + i * 0.68, 1.1, -1.0); s.add(g1); box(g1, 0.3, 0.1, 0.26, M(['#c9362f', '#2f4b86', '#2fa39a'][i % 3]), 0, 0, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 24), gold); r.position.y = 0.14; g1.add(r); }
  glow(s, 0, 2.6, -0.4, 4.2, '#fff2d0', 0.5);
  const rg = group(S, 'ring2', 0, 1.5, 0); rg.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 14, 40), gold)); glow(rg, 0, 0, 0, 1.6, '#fff0b0', 0.55);
  const rope = group(S, 'rope', 0, 0, 0); S.ropeMesh = cyl(rope, 0.04, 0.04, 1, M('#d8b070'), 0, 0, 0, { cast: false });
  return S;
};
const ropeBetween = (S, a, b) => { const gp = S.p.rope; gp.visible = true; const m = S.ropeMesh; const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); m.scale.set(1, L, 1); gp.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); gp.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };

// ---------- 2D: nền xanh ngọc ----------
function slideBg(V, k) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#46d9c1'); gr.addColorStop(0.55, '#2aa89a'); gr.addColorStop(1, '#17776f');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.font = '900 700px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillText('CHÂN', 540 + sin(V * 0.4) * 14, 980);
  for (const [x, y, r, sp, a] of [[160, 420, 330, 0.5, 0.18], [930, 760, 420, 0.38, 0.14], [260, 1280, 380, 0.45, 0.12], [900, 1560, 300, 0.6, 0.16], [560, 160, 260, 0.33, 0.14]]) {
    const cx = x + sin(V * sp + x) * 36, cy = y + cos(V * sp * 0.8 + y) * 30, rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, `rgba(210,255,240,${a * 2})`); rg.addColorStop(1, 'rgba(160,255,230,0)'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { const x = (i * 197 + 60) % 1080, y = 1900 - ((V * (14 + (i % 5) * 6) + i * 211) % 1900); g.fillStyle = `rgba(235,255,248,${0.15 + (i % 4) * 0.07})`; g.beginPath(); g.arc(x, y, 3 + (i % 3) * 2.2, 0, 7); g.fill(); }
}
function slideChips(V, k, lit = 0) {
  VAL.forEach(([name], i) => {
    const on = i === lit, x = 105 + i * 174, a = back(cl((k - i * 0.05) / 0.3));
    g.save(); g.translate(x, 92); g.scale(on ? 1.12 : 1, on ? 1.12 : 1); g.globalAlpha = a;
    pill(0, 0, 160, 70, on ? '#ffffff' : 'rgba(0,70,64,0.32)', on ? '#1b1a22' : 'rgba(0,0,0,0)', on ? 7 : 0);
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? JD : 'rgba(255,255,255,0.8)'; g.fillText(name, 0, 3); g.restore();
  });
}
function slideTitle(V, k) { const a = back(cl(k / 0.3)); g.save(); g.globalAlpha = cl(k / 0.2); g.translate(540, 232); g.scale(a, a); txt('1 · CHÂN', 0, 0, 120, '#fff', 'Phudu', 0.13); g.restore(); }
function card(y0, y1, k) {
  const a = back(cl(k / 0.35)); g.save(); g.translate(540, (y0 + y1) / 2); g.scale(a, a);
  g.shadowColor = 'rgba(0,50,45,0.4)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  rr(-450, -(y1 - y0) / 2, 900, y1 - y0, 56); g.fillStyle = '#f7fffb'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 10; g.strokeStyle = '#1b1a22'; g.stroke();
  rr(-430, -(y1 - y0) / 2 + 20, 860, 22, 11); g.fillStyle = JD; g.fill(); g.restore();
}
const base2 = (V, k, y1 = 1120) => { slideBg(V, k); slideChips(V, 1, 0); slideTitle(V, k); card(330, y1, k); };
function drawT1(V, k) {
  slideBg(V, k);
  const s = 0.95 + 0.05 * back(cl(k / 0.45)), fade = cl(k / 0.2);
  g.save(); g.globalAlpha = fade; g.translate(540, 940); g.scale(s, s); g.font = '900 360px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,50,45,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 20; g.lineWidth = 56; g.strokeStyle = '#1b1a22'; g.strokeText('CHÂN', 0, 70); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillText('CHÂN', 0, 70);
  g.font = '900 250px Phudu'; g.lineWidth = 40; g.strokeText('1', 0, -270); g.fillStyle = '#ffe14a'; g.fillText('1', 0, -270); g.restore();
  slideChips(V, k, 0);
  const sw = (k * 1400) % 2400 - 700; const sg = g.createLinearGradient(sw - 140, 0, sw + 140, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
}
// icon
const INK = '#1b1a22';
function legCard(cx, cy, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s); rr(-200, -170, 400, 340, 36); g.fillStyle = '#d8f3ff'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.lineJoin = 'round'; g.fillStyle = '#f9d2b0'; g.beginPath(); g.moveTo(-40, -150); g.lineTo(60, -150); g.lineTo(52, 40); g.lineTo(86, 70); g.lineTo(70, 130); g.lineTo(-70, 130); g.lineTo(-60, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e2483b'; g.beginPath(); g.moveTo(-70, 100); g.lineTo(70, 100); g.lineTo(80, 150); g.lineTo(-90, 150); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function ringIcon(cx, cy, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = '#f9d2b0'; g.lineWidth = 9; g.strokeStyle = INK; rr(-46, -20, 92, 150, 40); g.fill(); g.stroke();
  g.lineWidth = 26; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, 40, 54, 30, 0, 0, 7); g.stroke(); g.lineWidth = 15; g.strokeStyle = '#ffc93c'; g.stroke();
  g.fillStyle = '#bff0ff'; g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.moveTo(-18, 6); g.lineTo(0, -26); g.lineTo(18, 6); g.lineTo(0, 14); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function hammerIcon(cx, cy, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.rotate(-0.6); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = '#8a5c38'; rr(-12, -30, 24, 150, 8); g.fill(); g.stroke(); g.fillStyle = '#aab2c4'; rr(-66, -78, 132, 56, 12); g.fill(); g.stroke(); g.restore();
}
function bubbleIcon(cx, cy, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = '#fff'; rr(-110, -80, 220, 140, 50); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-50, 58); g.lineTo(-76, 106); g.lineTo(-10, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = JD; for (const x of [-50, 0, 50]) { g.beginPath(); g.arc(x, -10, 12, 0, 7); g.fill(); } g.restore();
}
function personIcon(cx, cy, col, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = col; g.beginPath(); g.arc(0, 60, 80, Math.PI, 0); g.lineTo(80, 120); g.lineTo(-80, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f9d2b0'; g.beginPath(); g.arc(0, -30, 52, 0, 7); g.fill(); g.stroke(); g.restore();
}
const stepBox = (x, y, w, label, on, col) => { g.save(); g.translate(x, y); rr(-w / 2, -80, w, 160, 34); g.fillStyle = on ? col : '#e6efec'; g.fill(); g.lineWidth = on ? 11 : 8; g.strokeStyle = INK; g.stroke(); g.restore(); plain(label, x, y, 36, on ? '#fff' : '#6b7a76', w - 24); };
const arrowR = (x0, x1, y, p) => { g.save(); g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = INK; const xe = x0 + (x1 - x0) * p; g.beginPath(); g.moveTo(x0, y); g.lineTo(xe, y); g.stroke(); if (p > 0.9) { g.beginPath(); g.moveTo(x1 - 24, y - 20); g.lineTo(x1, y); g.lineTo(x1 - 24, y + 20); g.stroke(); } g.restore(); };
const HRP = (V, o = {}) => ({ mood: 'happy', ...o, et: V });

// --- S022
async function drawS022(V, k) {
  base2(V, k); const t = (i) => W2('c1', i);
  plain('SLIDE 1', 540, 420, 48, JD);
  const a = back(cl((V - t(3)) / 0.3)); g.save(); g.translate(540, 520); g.scale(a, a); plain('CHÂN', 0, 0, 110, '#1b1a22'); g.restore();
  const aN = back(cl((V - t(4)) / 0.3)); g.save(); g.translate(540, 760); g.scale(aN, aN); plain('≠', 0, 0, 240, '#c9362f'); g.restore();
  const sw = io(V, t(8) + 0.9, t(8) + 1.4);
  const aL = back(cl((V - t(7)) / 0.3));
  if (aL > 0) { g.save(); g.translate(sw * 520, sw * -30); g.rotate(sw * 0.35); g.globalAlpha = 1 - sw * 0.9; legCard(540, 930, 0.95 * aL); g.restore(); }
  if (sw > 0.2) { const q = back(cl((sw - 0.2) / 0.5)); g.save(); g.translate(780, 900); g.scale(q, q); g.lineWidth = 34; g.lineCap = 'round'; g.strokeStyle = INK; g.beginPath(); g.moveTo(-60, -60); g.lineTo(60, 60); g.moveTo(60, -60); g.lineTo(-60, 60); g.stroke(); g.lineWidth = 20; g.strokeStyle = '#e2483b'; g.stroke(); g.restore(); }
  await halfChar('hr', HRP(V, { talk: V < said('c1') ? mouth(V) : 0, aR: sw > 0 && sw < 1 ? 90 + sin(V * 18) * 24 : 30, eR: 10, aL: 24 }), 300, 1735, 0.8);
}
// --- S023
async function drawS023(V, k) {
  base2(V, k); const t = (i) => W2('c2', i);
  plain('SLIDE 2', 540, 420, 48, JD);
  const lines = [['CHÂN =', 0, 560, 130, '#1b1a22'], ['NÓI ĐIỀU', 2, 700, 100, '#1b1a22'], ['MÌNH ĐÃ', 4, 820, 100, '#1b1a22'], ['THẬT SỰ TRẢI QUA', 6, 960, 84, JD]];
  for (const [s, i, y, sz, col] of lines) { const a = back(cl((V - t(i)) / 0.28)); if (a <= 0) continue; g.save(); g.translate(540, y); g.scale(a, a); plain(s, 0, 0, sz, col, 800); g.restore(); }
  const u = io(V, t(6), t(9) + 0.3); g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = '#ffc93c'; g.beginPath(); g.moveTo(130, 1030); g.lineTo(130 + 820 * u, 1030 + sin(u * 9) * 5); g.stroke();
  await halfChar('bg', HRP(V, { mood: V > t(6) ? 'sparkle' : 'happy', talk: V < said('c2') ? mouth(V) : 0, aR: 100, eR: -110, aL: 24, tilt: sin(V * 5) * 5 }), 780, 1735, 0.8);
}
// --- S024
async function drawS024(V, k) {
  base2(V, k); const t = (i) => W2('c3', i);
  const up = io(k, 0, 0.35); plain('CHÂN = NÓI ĐIỀU MÌNH ĐÃ TRẢI QUA', 540, 420 - up * 0, 34, JD, 780);
  const a = back(cl((k - 0.15) / 0.35)); g.save(); g.translate(540, 580); g.scale(a, a); g.font = '900 150px Phudu'; plain('①', 0, 0, 150, '#c9362f'); g.restore();
  const b = back(cl((k - 0.3) / 0.35)); g.save(); g.translate(540, 760); g.scale(b, b); plain('DÙNG TRƯỚC,', 0, 0, 90, '#1b1a22', 800); plain('RỒI MỚI GIỚI THIỆU', 0, 100, 74, JD, 800); g.restore();
  const r = back(cl((V - t(7)) / 0.3)); if (r > 0) ringIcon(540, 990, 0.9 * r);
  await halfChar('bg', HRP(V, { mood: 'smug', talk: V < said('c3') ? mouth(V) : 0, aR: 104, eR: -40, aL: 24, hold: V > t(7) ? 'ring' : undefined }), 780, 1735, 0.8);
}
// --- S025
async function drawS025(V, k) {
  base2(V, k); const t = (i) => W2('c4', i);
  pill(190, 430, 250, 64, '#d4f3ec', JD, 6); plain('① DÙNG TRƯỚC', 190, 432, 28, JD, 220);
  const a = back(cl((k - 0.1) / 0.35)); g.save(); g.translate(540, 580); g.scale(a, a); plain('②', 0, 0, 150, '#c9362f'); g.restore();
  const b = back(cl((k - 0.25) / 0.35)); g.save(); g.translate(540, 760); g.scale(b, b); plain('TỰ LÀM THỬ,', 0, 0, 90, '#1b1a22', 800); plain('RỒI MỚI NÓI DỄ HAY KHÓ', 0, 100, 60, JD, 820); g.restore();
  const r = back(cl((V - t(8)) / 0.3)); if (r > 0) hammerIcon(540, 990, 1.0 * r);
  const hit = V > t(9) ? sin(V * 20) * 18 : 0;
  await halfChar('bg', HRP(V, { mood: V > t(10) ? 'worry' : 'happy', talk: V < said('c4') ? mouth(V) : 0, aR: 80 + hit, eR: -30, aL: 30, hold: 'hammer', swing: hit, emote: V > t(10) ? ['sweat'] : [] }), 780, 1735, 0.8);
}
// --- S026
async function drawS026(V, k) {
  base2(V, k); const t = (i) => W2('c5', i);
  pill(190, 420, 250, 56, '#d4f3ec', JD, 6); plain('① DÙNG TRƯỚC', 190, 422, 26, JD, 220);
  pill(190, 490, 250, 56, '#d4f3ec', JD, 6); plain('② TỰ LÀM THỬ', 190, 492, 26, JD, 220);
  const a = back(cl((k - 0.1) / 0.35)); g.save(); g.translate(540, 640); g.scale(a, a); plain('③', 0, 0, 150, '#c9362f'); g.restore();
  const b = back(cl((k - 0.25) / 0.35)); g.save(); g.translate(560, 790); g.scale(b, b); plain('CHƯA THỬ THÌ', 0, 0, 80, '#1b1a22', 800); plain('NÓI THẲNG:', 0, 90, 80, '#1b1a22', 800); g.restore();
  const q = back(cl((V - t(5)) / 0.35)); if (q > 0) { g.save(); g.translate(540, 1000); g.scale(q, q); pill(0, 0, 800, 110, '#fff6d6', '#1b1a22', 8); plain('"chưa thử nhưng sẽ cố gắng thử"', 0, 4, 44, JD, 740); g.restore(); }
  await halfChar('bg', HRP(V, { mood: 'happy', talk: V < said('c5') ? mouth(V) : 0, aR: 150 + sin(V * 6) * 6, eR: 10, aL: 24, tilt: sin(V * 4) * 4 }), 780, 1735, 0.8);
}
// --- S027
async function drawS027(V, k) {
  base2(V, k); const t = (i) => W2('c6', i);
  plain('SLIDE 3', 540, 420, 48, JD); plain('CÙNG NÓI THẬT', 540, 530, 92, '#1b1a22', 820);
  const a = back(cl((V - t(1)) / 0.3)), b = back(cl((V - t(3)) / 0.3));
  if (a > 0) { personIcon(280, 800, '#3d6fd6', a); g.save(); g.translate(280, 960); g.scale(a, a); plain('BẠN', 0, 0, 56, '#1b1a22'); g.restore(); }
  if (b > 0) { personIcon(800, 800, '#f08a24', b); g.save(); g.translate(800, 960); g.scale(b, b); plain('TÔI', 0, 0, 56, '#1b1a22'); g.restore(); }
  const p = cl((V - t(4)) / 0.5); if (p > 0) { arrowR(390, 690, 800, p); g.save(); g.translate(540, 730); plain('TRẢI NGHIỆM THẬT', 0, 0, 34, JD, 300); g.restore(); }
  const nod = V > t(8) ? sin(V * 9) * 4 : 0;
  await halfChar('hr', HRP(V, { talk: V < said('c6') ? mouth(V) : 0, aR: 30, aL: 24, tilt: nod }), 230, 1735, 0.7);
  await halfChar('bg', HRP(V, { mood: 'happy', aR: 24, aL: 30, tilt: -nod }), 860, 1735, 0.7);
}
// --- S028
async function drawS028(V, k) {
  base2(V, k, 1200); const t = (i) => W2('c7', i);
  plain('SLIDE 3', 540, 420, 48, JD);
  const xs = [215, 540, 865], labs = ['NÓI THẬT', 'TIN NHAU', 'HIỂU ĐÚNG VIỆC'];
  const on = [V >= SHT.S028[0], V >= t(3), V >= t(6)], cols = ['#3d6fd6', JD, '#3fa35a'];
  xs.forEach((x, i) => { const a = back(cl((k - 0.1 - i * 0.12) / 0.3)); g.save(); g.translate(x, 700); g.scale(a, a); g.translate(-x, -700); stepBox(x, 700, 230, labs[i], on[i], cols[i]); g.restore(); });
  arrowR(335, 420, 700, cl((V - t(1)) / 0.3)); arrowR(660, 745, 700, cl((V - t(5)) / 0.3));
  if (on[2]) { const q = back(cl((V - t(6)) / 0.4)); g.save(); g.translate(865, 560); g.scale(q, q); plain('✓', 0, 0, 100, '#3fa35a'); g.restore(); }
  const hf = cl((V - t(3)) / 0.25), flash = Math.exp(-Math.max(0, V - t(3)) * 7) * (V > t(3) ? 0.8 : 0);
  if (flash > 0.03) { g.save(); g.translate(540, 850); g.fillStyle = `rgba(255,255,255,${flash})`; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 40 : 90, an = i * Math.PI / 5; g.lineTo(cos(an) * r, sin(an) * r); } g.fill(); g.restore(); popText('BỐP!', 540, 930, 80, '#ffd23f', t(3), V, -0.1, 0.6); }
  await halfChar('hr', HRP(V, { talk: V < said('c7') ? mouth(V) : 0, aR: V > t(3) ? 130 : 40, eR: 10, aL: 24 }), 230, 1735, 0.7);
  await halfChar('bg', HRP(V, { mood: 'happy', aL: V > t(3) ? 130 : 40, eL: 10, aR: 24 }), 860, 1735, 0.7);
}
const popText = (text, x, y, size, col, a, V, rot = 0, dur = 0.7) => { if (V < a || V > a + dur) return; const q = back(cl((V - a) / 0.16)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(q, q); txt(text, 0, 0, size, col, 'Phudu', 0.2); g.restore(); };

// --- S019A / S020: 2D siêu cận
function bokeh(V, n, a) { for (let i = 0; i < n; i++) { const x = (i * 173 + 90) % 1080, y = (i * 311 + 140) % 1920, r = 40 + (i % 5) * 26; g.fillStyle = `rgba(255,${200 + (i % 4) * 14},${130 + (i % 3) * 30},${a * (0.5 + 0.5 * sin(V * 1.3 + i))})`; g.beginPath(); g.arc(x + sin(V * 0.7 + i) * 14, y, r, 0, 7); g.fill(); } }
async function drawS019A(V, k) {
  const u = cl(k / (T1('S019A') - T0('S019A')));
  g.fillStyle = '#0a0709'; g.fillRect(0, 0, W, H); g.save(); g.filter = 'blur(26px)'; bokeh(V, 14, 0.22); g.restore();
  const z = 1 + u * 0.14, cx = 540, cy = 860;
  g.save(); g.translate(cx, cy); g.scale(z, z);
  g.lineCap = 'round'; g.lineWidth = 210; g.strokeStyle = '#7a4a00'; g.beginPath(); g.ellipse(0, 0, 360, 360, 0, 0, 7); g.stroke();
  const gr = g.createLinearGradient(-380, -380, 380, 380); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.35, '#ffc93c'); gr.addColorStop(0.7, '#b8801a'); gr.addColorStop(1, '#ffe27a'); g.strokeStyle = gr; g.lineWidth = 190; g.beginPath(); g.ellipse(0, 0, 360, 360, 0, 0, 7); g.stroke();
  const an = u * 9 + 0.5; g.lineWidth = 36; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(0, 0, 450, an, an + 0.5); g.stroke(); g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 268, an + 3, an + 3.4); g.stroke();
  // mặt HR phản chiếu cong
  g.save(); g.translate(-190, -260); g.scale(1.6, 0.5); g.fillStyle = 'rgba(255,240,220,0.5)'; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); g.fillStyle = 'rgba(40,30,30,0.6)'; g.beginPath(); g.arc(-16, -4, 7, 0, 7); g.arc(16, -4, 7, 0, 7); g.fill(); g.restore();
  const fl = Math.max(0, 1 - Math.abs(u - 0.5) * 6); if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl * 0.8})`; g.beginPath(); g.arc(250, -300, 60 + 60 * fl, 0, 7); g.fill(); }
  g.restore();
  g.save(); g.filter = 'blur(18px)'; g.fillStyle = '#f2a0a8'; rr(-100 + 540 - 130 + (1 - u) * 0, 1480 - u * 130, 260, 600, 120); g.fill(); g.restore();
  const vg = g.createRadialGradient(540, 860, 300, 540, 960, 1100); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
async function drawS020(V, k) {
  const len = T1('S020') - T0('S020'), u = cl(k / len);
  if (k < 0.62) {
    g.fillStyle = '#3a2224'; g.fillRect(0, 0, W, H); g.save(); g.filter = 'blur(30px)'; bokeh(V, 8, 0.12); g.restore();
    const z = 1 + k * 0.5; g.save(); g.translate(540, 1000); g.scale(z, z); g.rotate(sin(k * 40) * 0.01);
    g.fillStyle = '#f4a79a'; g.lineWidth = 14; g.strokeStyle = INK; rr(-200, -700, 400, 1000, 190); g.fill(); g.stroke();
    const red = cl(k / 0.4); g.fillStyle = `rgba(220,40,40,${0.2 + 0.55 * red})`; rr(-200, -80, 400, 380, 190); g.fill();
    g.lineWidth = 120 + red * 24; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, -80, 215 + red * 18, 70, 0, 0, 7); g.stroke(); g.lineWidth = 80 + red * 22; g.strokeStyle = '#ffc93c'; g.stroke();
    for (const [x, y] of [[-110, 120], [90, 80], [20, 200]]) { g.fillStyle = `rgba(255,255,255,${0.5 * red})`; g.beginPath(); g.ellipse(x, y, 8, 16, 0, 0, 7); g.fill(); }
    g.restore();
    if (k > 0.2) popText('KẸT!', 760, 560, 130, '#ffd23f', 0.2 + T0('S020'), V, 0.12, 0.6);
  } else {
    const q = k - 0.62, jolt = Math.exp(-q * 14); g.save(); g.translate(sin(V * 70) * 12 * jolt, 0);
    g.fillStyle = '#2a1a24'; g.fillRect(0, 0, W, H);
    const im = await charImg('bg', { mood: 'scared', emote: ['sweat'], talk: 0.6, et: V });
    const z = 1.9 + q * 0.18; g.save(); g.translate(540, 940); g.scale(z, z); g.drawImage(im, 285, 215, 480, 480, -240, -240, 480, 480); g.restore();
    for (const x of [380, 700]) { const r = g.createRadialGradient(x, 1050, 0, x, 1050, 140); r.addColorStop(0, 'rgba(255,60,60,0.55)'); r.addColorStop(1, 'rgba(255,60,60,0)'); g.fillStyle = r; g.fillRect(x - 150, 900, 300, 300); }
    for (let i = 0; i < 5; i++) { const y = ((q * 500 + i * 160) % 800) + 700; g.fillStyle = 'rgba(190,230,255,0.9)'; g.beginPath(); g.ellipse(250 + i * 150, y, 12, 22, 0, 0, 7); g.fill(); }
    g.restore();
  }
  if (k < 0.7 && k > 0.55) { g.save(); g.filter = 'blur(12px)'; g.globalAlpha = 0.4; g.drawImage(out, -30, 0); g.restore(); }
}
Object.assign(LOOK, { room3: 0, shop2: 4 }); FG.room3 = FG.room; FG.shop2 = FG.shop;
