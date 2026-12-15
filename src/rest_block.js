// ===== C03–C06, C08: cảnh 3D lấy từ bản full cũ (đổi mốc giờ) + slide mới =====
const PART = new URLSearchParams(location.search).get('p') || 'a';
const NT = await (await fetch(`rest/${PART}.json`)).json();
const SHT = NT.shots;
const INK = '#1b1a22';
const COLS = ['#2fa39a', '#57a845', '#d9589a', '#3d6fd6', '#7b4bc4', '#f08a24'];
const NAMES = ['CHÂN', 'THIỆN', 'MỸ', 'TRÍ', 'TÍN', 'TỐC'];
const BGS = [null, ['#8fe07a', '#57a845', '#2f6e2b'], ['#ff9cc9', '#d9589a', '#9b2f66'], ['#7ba6ff', '#3d6fd6', '#23459b'], ['#b48cf0', '#7b4bc4', '#4c2a86'], null];
const NB = Object.fromEntries(NT.beats.map((b) => [b.id, b]));
// mốc từ thứ i trong lời thoại của shot
const SW = (() => { const all = Object.values(NT.words).flat().sort((a, b) => a[1] - b[1]); const m = {}; for (const id in SHT) { const [a, b] = SHT[id]; m[id] = all.filter((w) => w[1] >= a - 0.01 && w[1] < b - 0.01); } return m; })();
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
  g.save(); g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.drawImage(im, 0, 0, 1050, cropH, cx - 525 * sc, bottom - cropH * sc, 1050 * sc, cropH * sc); g.restore();
}
function slideBg(v, V) {
  const c = BGS[v]; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(1, c[2]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.font = '900 660px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillText(NAMES[v], 540 + sin(V * 0.4) * 14, 980);
  for (const [x, y, r, sp, a] of [[160, 420, 330, 0.5, 0.18], [930, 760, 420, 0.38, 0.14], [260, 1280, 380, 0.45, 0.12], [900, 1560, 300, 0.6, 0.16]]) {
    const cx = x + sin(V * sp + x) * 36, cy = y + cos(V * sp * 0.8 + y) * 30, rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, `rgba(255,255,255,${a * 1.6})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { const x = (i * 197 + 60) % 1080, y = 1900 - ((V * (14 + (i % 5) * 6) + i * 211) % 1900); g.fillStyle = `rgba(255,255,255,${0.15 + (i % 4) * 0.07})`; g.beginPath(); g.arc(x, y, 3 + (i % 3) * 2.2, 0, 7); g.fill(); }
}
function slideChips(v, k) {
  NAMES.forEach((name, i) => {
    const on = i === v, x = 105 + i * 174, a = back(cl((k - i * 0.05) / 0.3));
    g.save(); g.translate(x, 92); g.scale(on ? 1.12 : 1, on ? 1.12 : 1); g.globalAlpha = cl(a);
    pill(0, 0, 160, 70, on ? '#ffffff' : 'rgba(0,0,0,0.3)', on ? INK : 'rgba(0,0,0,0)', on ? 7 : 0);
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? COLS[v] : 'rgba(255,255,255,0.85)'; g.fillText(name, 0, 3); g.restore();
  });
}
function drawT(v, V, k) {
  slideBg(v, V);
  const s = 0.95 + 0.05 * back(cl(k / 0.45));
  g.save(); g.globalAlpha = cl(k / 0.2); g.translate(540, 940); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 360px Phudu'; const w = g.measureText(NAMES[v]).width; if (w > 940) g.font = `900 ${360 * 940 / w}px Phudu`;
  g.lineWidth = 56; g.strokeStyle = INK; g.strokeText(NAMES[v], 0, 70); g.fillStyle = '#fff'; g.fillText(NAMES[v], 0, 70);
  g.font = '900 250px Phudu'; g.lineWidth = 40; g.strokeText(String(v + 1), 0, -270); g.fillStyle = '#ffe14a'; g.fillText(String(v + 1), 0, -270); g.restore();
  slideChips(v, k);
}
const pp = (t, V, d = 0.3) => (V < t ? 0 : back(cl((V - t) / d)));
const at_ = (x, y, s, f) => { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
const shape = (fill, lw = 9) => { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
const ICON = {
  peach() { g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(70, -110, 130, 20, 0, 90); g.bezierCurveTo(-130, 20, -70, -110, 0, -60); shape('#ff9a7a'); g.beginPath(); g.ellipse(36, -74, 42, 18, -0.5, 0, 7); shape('#57a845', 7); },
  board(tear = 0) { for (const s of [-1, 1]) { g.save(); g.translate(s * tear * 60, tear * 20); g.rotate(s * tear * 0.3); rr(s < 0 ? -130 : 0, -90, 130, 180, 8); shape('#fffaf0'); plain(s < 0 ? 'BẢNG' : 'GIÁ', s * 64, -40, 40, '#c9362f', 110); plain(s < 0 ? '3 QUẢ' : 'ĐÀO', s * 64, 30, 34, INK, 110); g.restore(); } },
  box(open = 0) { rr(-130, -30, 260, 160, 16); shape('#c9362f'); g.fillStyle = '#ffd23f'; g.fillRect(-22, -26, 44, 152); if (open > 0) { for (let i = 0; i < 4; i++) { rr(-110 + i * 58, -30 - 70 * open, 46, 90, 14); shape('#ffe9b0', 7); } rr(-140, -46, 280, 40, 12); shape('#a8231c', 7); } else { rr(-140, -60, 280, 50, 14); shape('#e2483b'); } },
  bulb(on = 1) { g.beginPath(); g.arc(0, -20, 90, 0, 7); shape(on > 0.5 ? '#ffe14a' : '#fff6c8'); rr(-40, 62, 80, 56, 10); shape('#aab2c4'); if (on > 0.5) { g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#ffd23f'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; g.beginPath(); g.moveTo(cos(a) * 116, -20 + sin(a) * 116); g.lineTo(cos(a) * 150, -20 + sin(a) * 150); g.stroke(); } } },
  plug() { g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(0, 140, 110, 90, 130, 150); g.stroke(); rr(-60, -40, 120, 100, 22); shape('#f5efe2'); for (const x of [-30, 14]) { rr(x, -96, 16, 60, 6); shape('#ffc93c', 7); } },
  mag() { g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = INK; g.beginPath(); g.moveTo(52, 52); g.lineTo(118, 118); g.stroke(); g.beginPath(); g.arc(0, 0, 76, 0, 7); g.fillStyle = 'rgba(200,240,255,0.55)'; g.fill(); g.lineWidth = 22; g.stroke(); },
  power() { g.beginPath(); g.arc(0, 0, 80, 0, 7); shape('#2a2833'); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#5dff8a'; g.beginPath(); g.arc(0, 4, 40, -1.0, Math.PI + 1.0); g.stroke(); g.beginPath(); g.moveTo(0, -52); g.lineTo(0, -6); g.stroke(); },
  note(t1 = 'KIỂM TRA', t2 = 'PHÍCH CẮM') { rr(-130, -100, 260, 200, 10); shape('#fff27a'); plain(t1, 0, -26, 48, INK, 220); plain(t2, 0, 40, 48, '#c9362f', 220); },
  frame() { rr(-150, -170, 300, 340, 20); shape('#ffc93c'); rr(-124, -144, 248, 288, 10); shape('#dcecff', 6); },
  tick(on = 1) { g.beginPath(); g.arc(0, 0, 46, 0, 7); shape(on ? '#3fa35a' : '#dfe7e4', 7); if (on) { g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-6, 18); g.lineTo(24, -16); g.stroke(); } },
  cal(a = 'THỨ BẢY', b = '10:00') { rr(-140, -130, 280, 270, 24); shape('#fffdf6'); rr(-136, -126, 272, 74, 18); shape('#c9362f', 5); plain(a, 0, -86, 46, '#fff', 240); plain(b, 0, 44, 92, INK, 240); },
  phone() { rr(-55, -100, 110, 200, 24); shape('#2a2833'); rr(-42, -80, 84, 150, 8); shape('#bff0ff', 5); },
  heart() { g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-90, -20, -40, -80, 0, -32); g.bezierCurveTo(40, -80, 90, -20, 0, 40); shape('#ff5d8f', 7); },
  thumb() { g.beginPath(); g.arc(0, 0, 70, 0, 7); shape('#3fa35a'); rr(-34, -6, 62, 48, 14); shape('#f9d2b0', 6); rr(-32, -46, 26, 56, 12); shape('#f9d2b0', 6); },
};
const arrowR = (x0, x1, y, p) => { if (p <= 0) return; g.save(); g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = INK; const xe = x0 + (x1 - x0) * cl(p); g.beginPath(); g.moveTo(x0, y); g.lineTo(xe, y); g.stroke(); if (p > 0.9) { g.beginPath(); g.moveTo(x1 - 24, y - 20); g.lineTo(x1, y); g.lineTo(x1 - 24, y + 20); g.stroke(); } g.restore(); };
const stepBox = (x, y, w, label, on, col) => { rr(x - w / 2, y - 70, w, 140, 34); shape(on ? col : '#e6efec', on ? 10 : 7); plain(label, x, y, 38, on ? '#fff' : '#6b7a76', w - 26); };
// chữ lớn nhiều dòng, mỗi dòng hiện theo một từ của lời thoại
const lines = (V, list, W_) => list.forEach(([text, wi, y, size, col]) => at_(540, y, pp(wi < 0 ? -1 : W_(wi), V), () => plain(text, 0, 0, size, col || INK, 820)));
const num = (n, V, k) => at_(540, 540, back(cl((k - 0.05) / 0.3)), () => plain(n, 0, 0, 150, '#c9362f'));
const talkP = (V, id, o) => ({ mood: 'happy', et: V, talk: mouth(V) * (SW[id].length && V < SW[id][SW[id].length - 1][1] + 0.35 ? 1 : 0), aL: 24, aR: 24, ...o });
const one = (kind, o = {}, x = 780, sc = 0.8) => (V, id) => halfChar(kind, talkP(V, id, typeof o === 'function' ? o(V) : o), x, 1735, sc);
const SLIDE = {
  // ---- Thiện
  S037: [1, 1, async (V, k, t, id) => { lines(V, [['THIỆN', 0, 470, 110], ['≠ ANH THIỆN', 4, 590, 90, '#c9362f']], t); at_(540, 920, pp(t(6), V), () => { ICON.frame(); }); if (V > t(6)) { await halfChar('thien', { mood: 'warm', et: V, aL: 8, aR: 8 }, 540, 1062, 0.3, 940); plain('SẾP THIỆN', 540, 1140, 46, COLS[1]); } await one('hr', { aR: 100, eR: 10, tilt: sin(V * 16) * 9 }, 260)(V, id); }],
  S038: [1, 2, async (V, k, t, id) => { lines(V, [['THIỆN =', 1, 520, 110], ['CHO ĐI TRƯỚC,', 3, 660, 84, COLS[1]], ['NHẬN LẠI SAU', 6, 780, 84]], t); at_(540 + 170 * io(V, t(3), t(3) + 0.8), 970, pp(t(3), V), () => ICON.peach()); await one('nk', { aR: 96, eR: 20 }, 300)(V, id); }],
  S039: [1, 2, async (V, k, t, id) => { num('①', V, k); lines(V, [['ĐỒNG NGHIỆP CHƯA BIẾT', 0, 730, 70], ['→ TÔI CHỈ', 4, 850, 110, COLS[1]]], t); await one('nk', { aL: 110, eL: 10 })(V, id); }],
  S040: [1, 2, async (V, k, t, id) => { at_(540, 500, back(cl(k / 0.3)), () => plain('② GIÚP ĐƯỢC', 0, 0, 90, INK)); lines(V, [['→ CHỦ ĐỘNG GIÚP', 5, 620, 72, COLS[1]], ['③ KHÔNG RA GIÁ', 10, 770, 90]], t); at_(540, 990, pp(t(3), V), () => ICON.board(io(V, t(11), t(11) + 0.5))); await one('nk', { mood: 'grin', aR: 60, aL: 60 })(V, id); }],
  S041: [1, 3, async (V, k, t, id) => { lines(V, [['CHIA SẺ ĐIỀU MÌNH BIẾT', 4, 540, 76]], t); stepBox(230, 800, 260, 'CHIA SẺ', V > t(4), COLS[1]); at_(640, 800, pp(t(6), V), () => { g.scale(0.7, 0.7); ICON.note('MẸO HAY', 'CHO BẠN'); }); arrowR(375, 530, 800, (V - t(5)) / 0.3); await one('nk', { aR: 100, eR: 0 })(V, id); }],
  S042: [1, 3, async (V, k, t, id) => { stepBox(230, 520, 260, 'CHIA SẺ', true, COLS[1]); arrowR(375, 520, 520, k / 0.3); stepBox(760, 520, 440, 'CẢ ĐỘI GIỎI LÊN', V > t(0), COLS[1]); for (let i = 0; i < 3; i++) { rr(200 + i * 230, 1120 - (i + 1) * 90, 230, (i + 1) * 90, 10); shape(['#dff3d8', '#bfe6b0', '#8fd07c'][i]); } for (const [i, kind] of ['hr', 'bg', 'nk'].entries()) { const up = io(V, t(0) + i * 0.15, t(0) + 0.7 + i * 0.15); await halfChar(kind, { mood: 'happy', et: V, aL: 120 * up, aR: 120 * up }, 315 + i * 230, 1120 - (i + 1) * 90 * up, 0.3); } await one('st', {}, 800, 0.62)(V, id); }],
  S043: [1, 3, async (V, k, t, id) => { stepBox(200, 520, 230, 'CHIA SẺ', true, COLS[1]); stepBox(540, 520, 330, 'CẢ ĐỘI GIỎI', true, COLS[1]); stepBox(875, 520, 210, 'NHẬN LẠI', V > t(3), '#f08a24'); arrowR(320, 370, 520, 1); arrowR(710, 765, 520, (V - t(2)) / 0.3); const q = io(V, t(3), t(3) + 1.2); at_(875 - 260 * q, 760 + 500 * q - 160 * sin(Math.PI * q), pp(t(2), V), () => ICON.peach()); await one('nk', (v) => ({ mood: q > 0.9 ? 'sparkle' : 'happy', aR: 110, emote: q > 0.9 ? ['sparkle'] : [] }), 520, 0.85)(V, id); }],
  // ---- Mỹ
  S052: [2, 1, async (V, k, t, id) => { lines(V, [['MỸ', 3, 490, 130], ['KHÔNG CHỈ LÀ ĐẸP', 4, 630, 90, COLS[2]]], t); at_(540, 920, back(cl(k / 0.35)), () => ICON.frame()); await halfChar('st', { mood: 'happy', et: V, aR: 140, aL: 40 }, 540, 1062, 0.3, 940); await one('hr', { aR: 110, eR: 0 }, 260)(V, id); }],
  S053: [2, 2, async (V, k, t, id) => { lines(V, [['MỸ =', 2, 520, 120], ['LÀM HƠN MỨC', 4, 670, 96, COLS[2]], ['ĐƯỢC GIAO', 7, 790, 96]], t); at_(540, 990, pp(t(4), V), () => ICON.box(0)); await one('st', (v) => ({ aL: 60, aR: 60, eL: -70, eR: -70, tilt: sin(v * 4) * 4 }))(V, id); }],
  S054: [2, 2, async (V, k, t, id) => { num('①', V, k); lines(V, [['ĐÚNG YÊU CẦU', 0, 700, 90], ['MỚI CHỈ LÀ BẮT ĐẦU', 4, 800, 68, COLS[2]]], t); const p = io(V, t(0), t(7) + 0.4); rr(140, 930, 800, 70, 35); shape('#efe3e9'); if (p > 0.03) { rr(146, 936, 788 * p, 58, 29); g.fillStyle = COLS[2]; g.fill(); } g.fillStyle = INK; g.fillRect(535, 905, 12, 120); plain('ĐÚNG YÊU CẦU', 540, 1070, 34, INK); await one('st', { look: 0.6 })(V, id); }],
  S055: [2, 2, async (V, k, t, id) => { num('②', V, k); lines(V, [['TRƯỚC KHI NỘP, TỰ HỎI:', 0, 690, 62], ['ĐẸP HƠN?', 9, 830, 100, COLS[2]], ['KỸ HƠN?', 11, 950, 100]], t); at_(830, 1060, pp(t(5), V), () => { g.translate(sin(V * 5) * 20, 0); g.scale(0.7, 0.7); ICON.mag(); }); await one('st', { mood: 'calm', aR: 100, eR: -60 }, 300)(V, id); }],
  S056: [2, 3, async (V, k, t, id) => { lines(V, [['CHĂM CHÚT', 5, 520, 100], ['TỪ TRONG RA NGOÀI', 7, 650, 76, COLS[2]]], t); at_(540, 920, back(cl(k / 0.35)) * 1.25, () => ICON.box(io(V, t(7), t(7) + 0.6))); await one('st', { aL: 80, aR: 80 }, 780)(V, id); await halfChar('hr', { mood: 'happy', et: V }, 270, 1735, 0.7); }],
  S057: [2, 3, async (V, k, t, id) => { lines(V, [['NGƯỜI NHẬN THẤY', 0, 520, 80], ['ĐƯỢC TÔN TRỌNG', 4, 650, 96, COLS[2]]], t); at_(540, 930, 1, () => ICON.box(1)); for (let i = 0; i < 5; i++) { const q = ((V - t(4)) * 0.7 + i * 0.21) % 1; if (V > t(4)) at_(230 + i * 155, 880 - q * 130, 0.6 * sin(Math.PI * q) + 0.1, () => ICON.heart()); } await one('hr', (v) => ({ mood: v > t(4) ? 'sparkle' : 'happy', aL: 70, aR: 70, eL: -70, eR: -70 }), 540, 0.85)(V, id); }],
  // ---- Trí
  S066: [3, 1, async (V, k, t, id) => { lines(V, [['TRÍ', 3, 500, 140], ['KHÔNG CHỈ LÀ "TRÍ TUỆ"', 4, 650, 76, COLS[3]]], t); at_(540, 900, back(cl(k / 0.3)), () => ICON.bulb(sin(V * 7) > -0.5 ? 1 : 0)); await one('nk', { mood: 'up', look: -0.6 }, 540, 0.85)(V, id); }],
  S067: [3, 2, async (V, k, t, id) => { lines(V, [['HIỂU RÕ GỐC VẤN ĐỀ', 3, 500, 84], ['RỒI MỚI LÀM', 9, 620, 96, COLS[3]]], t); const p = io(V, t(5), t(5) + 0.8); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#8a5c38'; for (const x of [-230, 0, 230]) { g.beginPath(); g.moveTo(540, 720); g.quadraticCurveTo(540, 850, 540 + x * p, 720 + 230 * p); g.stroke(); } at_(540, 1040, pp(t(5) + 0.6, V), () => { g.scale(0.75, 0.75); ICON.plug(); }); at_(300, 1050, pp(t(5) + 0.6, V), () => plain('GỐC', 0, 0, 80, '#c9362f')); await one('nk', { look: 0.3 })(V, id); }],
  S068: [3, 2, async (V, k, t, id) => { num('①', V, k); lines(V, [['NHÌN VÀO BẰNG CHỨNG', 1, 710, 76], ['KHÔNG CHỈ LÀM THEO THÓI QUEN', 6, 810, 52, COLS[3]]], t); at_(540, 990, back(cl(k / 0.3)), () => ICON.power()); at_(590 + sin(V * 3) * 60, 1010, pp(t(3), V), () => ICON.mag()); await one('nk', { mood: 'calm', aR: 100, eR: -40, look: -0.5 })(V, id); }],
  S069: [3, 2, async (V, k, t, id) => { num('②', V, k); lines(V, [['SAI MỘT LẦN', 0, 710, 90], ['→ GHI LẠI → CHIA SẺ', 4, 810, 68, COLS[3]]], t); [[250, t(0), () => plain('✕', 0, 0, 130, '#c9362f')], [540, t(4), () => { g.scale(0.7, 0.7); ICON.note(); }], [830, t(7), () => { g.scale(0.7, 0.7); ICON.peach && ICON.thumb(); }]].forEach(([x, tw, f]) => at_(x, 990, pp(tw, V), f)); arrowR(330, 420, 990, (V - t(3)) / 0.3); arrowR(660, 750, 990, (V - t(6)) / 0.3); await halfChar('hr', { mood: 'happy', et: V, aR: V > t(7) ? 70 : 24 }, 270, 1735, 0.7); await one('nk', { aL: 90, eL: 0 })(V, id); }],
  S070: [3, 3, async (V, k, t, id) => { stepBox(270, 520, 400, 'CÙNG HỌC CÁI MỚI', true, COLS[3]); arrowR(485, 565, 520, (V - t(6)) / 0.3); stepBox(805, 520, 420, 'LÀM TỐT HƠN', V > t(7), '#3fa35a'); const lit = V > t(6); rr(300, 700, 480, 320, 24); shape('#2a2833'); rr(326, 726, 428, 268, 10); shape(lit ? '#bff7d0' : '#111', 5); if (lit) plain('✓', 540, 862, 190, '#2f8a48'); at_(860, 1040, 0.7, () => ICON.plug()); for (const [i, kind] of ['hr', 'nk', 'bg'].entries()) await halfChar(kind, { mood: lit ? 'happy' : 'calm', et: V, aR: lit ? 130 : 24 }, 200 + i * 250, 1735, 0.55); await halfChar('horse', { mood: 'happy', t: V }, 940, 1760 + (lit ? sin(V * 8) * 12 : 0), 0.42, 1000); }],
  // ---- Tín
  S077: [4, 1, async (V, k, t, id) => { lines(V, [['TÍN =', 3, 510, 120], ['ĐÃ HỨA THÌ LÀM ĐÚNG', 5, 650, 76, COLS[4]]], t); at_(540, 900, back(cl(k / 0.3)), () => { rr(-160, -150, 320, 300, 14); shape('#fffdf6'); plain('LỜI HỨA', 0, -90, 56, COLS[4]); for (const y of [-20, 30]) { g.fillStyle = '#c9c4d6'; g.fillRect(-110, y, 220, 12); } const p = cl((V - t(5)) / 0.8); g.lineWidth = 9; g.strokeStyle = '#2f4b86'; g.beginPath(); for (let i = 0; i <= 30 * p; i++) g.lineTo(-80 + i * 5.5, 100 + sin(i * 0.9) * 22); g.stroke(); }); await one('dt', { aR: 90, eR: -40 })(V, id); }],
  S078: [4, 1, async (V, k, t, id) => { plain('TÍN = LÀM ĐÚNG', 540, 440, 56, COLS[4]); ['ĐÚNG VIỆC', 'ĐÚNG HẠN', 'ĐÚNG CHẤT LƯỢNG'].forEach((s, i) => { const tw = t([0, 2, 4][i]), y = 610 + i * 190; at_(230, y, back(cl((k - i * 0.1) / 0.3)), () => ICON.tick(V > tw ? 1 : 0)); at_(600, y, pp(tw, V), () => plain(s, 0, 0, 76, INK, 600)); }); await one('dt', (v) => ({ mood: 'calm', tilt: sin(v * 7) * 5 }))(V, id); }],
  S079: [4, 2, async (V, k, t, id) => { num('①', V, k); lines(V, [['NGHĨ KỸ', 0, 720, 110], ['RỒI MỚI NHẬN VIỆC', 2, 850, 72, COLS[4]]], t); for (let i = 0; i < 3; i++) at_(420 + i * 120, 1010, pp(i * 0.25 + SHT.S079[0] + 0.2, V), () => { g.beginPath(); g.arc(0, 0, 26, 0, 7); shape(COLS[4]); }); await one('dt', { mood: 'calm', aR: 110, eR: -90 })(V, id); }],
  S080: [4, 2, async (V, k, t, id) => { num('②', V, k); lines(V, [['CÓ NGUY CƠ TRỄ', 1, 700, 80], ['BÁO SỚM + ĐƯA CÁCH GIẢI QUYẾT', 6, 800, 50, COLS[4]]], t); at_(200, 990, pp(t(6), V), () => { g.rotate(sin(V * 30) * (V < t(9) ? 0.12 : 0)); ICON.phone(); }); [['PHƯƠNG ÁN A', 450], ['PHƯƠNG ÁN B', 750]].forEach(([s, x], i) => at_(x, 990, pp(t(9) + i * 0.3, V), () => { rr(-135, -60, 270, 120, 24); shape('#f1e8ff'); plain(s, 0, 0, 40, COLS[4], 240); })); await one('dt', { aR: 130, eR: 30 }, 300)(V, id); await halfChar('bride', { mood: 'happy', et: V, aR: V > t(12) ? 140 : 24 }, 800, 1735, 0.7); if (V > t(12)) at_(930, 1250, pp(t(12), V), () => ICON.thumb()); }],
  S081: [4, 2, async (V, k, t, id) => { num('③', V, k); lines(V, [['KHÔNG NÓI "SẮP"', 1, 700, 96], ['KHI CHƯA BIẾT BAO GIỜ', 7, 810, 60, COLS[4]]], t); const q = io(V, t(7), t(7) + 0.5); if (q < 1) { g.save(); g.translate(330, 1020); g.scale(1, 1 - q); plain('"SẮP..."', 0, 0, 90, '#c9362f'); g.restore(); } at_(q < 1 ? 760 : 760 - 220 * io(V, t(10), t(10) + 0.4), 1020, pp(t(7), V) * 0.8, () => ICON.cal()); await one('dt', { mood: 'calm', aL: 90 })(V, id); }],
};
const TVAL = { T2: 1, T3: 2, T4: 3, T5: 4 };
function card(v, y0, y1, k) {
  const a = back(cl(k / 0.35)); g.save(); g.translate(540, (y0 + y1) / 2); g.scale(a, a);
  g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  rr(-450, -(y1 - y0) / 2, 900, y1 - y0, 56); g.fillStyle = '#fdfdff'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  rr(-430, -(y1 - y0) / 2 + 20, 860, 22, 11); g.fillStyle = COLS[v]; g.fill(); g.restore();
}
async function drawSlide(id, V, k) {
  const [v, n, f] = SLIDE[id];
  const first = k < 0.4 && !SLIDE[Object.keys(SHT)[Object.keys(SHT).indexOf(id) - 1]];
  slideBg(v, V); slideChips(v, 1); const a = first ? back(cl(k / 0.3)) : 1;
  at_(540, 232, a, () => txt(`${v + 1} · ${NAMES[v]}`, 0, 0, 120, '#fff', 'Phudu', 0.13));
  card(v, 330, 1180, first ? k : 1);
  plain(`SLIDE ${n}`, 540, 400, 40, COLS[v]);
  const t = (i) => { const a_ = SW[id]; return a_.length ? a_[Math.min(i, a_.length - 1)][1] : SHT[id][0]; };
  await f(V, k, t, id);
}
// ---- siêu cận
async function drawS050A(V, k) {
  const u = cl(k / (SHT.S050A[1] - SHT.S050A[0]));
  g.fillStyle = '#1a1018'; g.fillRect(0, 0, W, H);
  g.save(); g.rotate(-0.12); rr(-200, -100, 1100, 900, 30); g.fillStyle = '#e9d7a8'; g.fill(); g.fillStyle = 'rgba(60,40,30,0.45)'; for (let i = 0; i < 9; i++) g.fillRect(40, 130 + i * 68, 700 - (i % 3) * 90, 18); g.restore();
  const fall = ease(cl((u - 0.6) / 0.4)), R = 130 + 110 * ease(cl(u / 0.6)), cx = 640, cy = 820 + fall * 700;
  g.save(); g.translate(cx, cy);
  g.beginPath(); g.moveTo(0, -R * 1.45); g.bezierCurveTo(R * 0.5, -R * 0.8, R, -R * 0.45, R, 0); g.arc(0, 0, R, 0, Math.PI); g.bezierCurveTo(-R, -R * 0.45, -R * 0.5, -R * 0.8, 0, -R * 1.45);
  g.fillStyle = 'rgba(180,225,255,0.82)'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a5a86'; g.stroke(); g.save(); g.clip();
  g.scale(1, -1); const s = R / 210; g.scale(s, s); rr(-90, -60, 180, 130, 30); shape('#fffaf0', 8); g.beginPath(); g.ellipse(0, -60, 90, 22, 0, 0, 7); shape('#b8641f', 8); g.beginPath(); g.arc(108, 0, 36, -1.4, 1.4); g.lineWidth = 16; g.stroke(); g.restore();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(-R * 0.42, -R * 0.1, R * 0.12, R * 0.3, 0.4, 0, 7); g.fill(); g.restore();
  const vg = g.createRadialGradient(540, 880, 350, 540, 960, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.7)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
async function drawS062A(V, k) {
  const u = cl(k / (SHT.S062A[1] - SHT.S062A[0]));
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#24304f'); bg.addColorStop(1, '#0c0f1c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.translate(540, 900); g.scale(1 + u * 0.1, 1 + u * 0.1);
  rr(60, -400, 560, 800, 60); shape('#f2ede2', 16); for (const y of [-130, 130]) { rr(150, y - 34, 150, 68, 30); shape('#1b1a22', 6); }
  rr(-560, -250, 390, 500, 80); shape('#e8e2d4', 16); for (const y of [-130, 130]) { rr(-175, y - 26, 190, 52, 14); shape('#ffc93c', 12); }
  const gl = 0.5 + 0.5 * sin(V * 9); g.fillStyle = `rgba(255,255,255,${0.35 + 0.55 * gl})`; for (const y of [-130, 130]) { g.beginPath(); g.ellipse(-10, y - 6, 24 + 20 * gl, 10 + 8 * gl, 0, 0, 7); g.fill(); }
  g.restore();
}
const D2 = { T2: null, T3: null, T4: null, T5: null, S050A: drawS050A, S062A: drawS062A };
const isSlide = (id) => id in SLIDE || id in TVAL;
const shotAt = (G) => { let r = Object.keys(SHT)[0]; for (const id in SHT) if (G >= SHT[id][0]) r = id; return r; };
function captions2(V, y) {
  const cp = NT.caps.find((q) => V >= q.s && V < q.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, y); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}
const warpT = (id, G) => { const P = NT.maps[id]; if (G <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (G <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + ((G - a) / (b - a)) * (y - x); } return P[P.length - 1][1]; };
const sticker = (V, k, text, x, y) => at_(x, y, back(cl(k / 0.25)), () => { g.rotate(-0.06); txt(text, 0, 0, 120, '#ffd23f', 'Phudu', 0.2); });
window.ready = init().then(() => document.fonts.load('900 80px Phudu', 'THIỆN MỸ TRÍ TÍN ① ② ③ ≠ → ✓ ✕ SẮP PHƯƠNG ÁN LỜI HỨA GỐC ĐẸP KỸ HƠN 10 PHÚT'));
window.SHOTS = () => Object.entries(SHT);
window.frame = async (G) => { try {
  const id = shotAt(G), k = G - SHT[id][0];
  if (id in TVAL) drawT(TVAL[id], G, k);
  else if (id in SLIDE) { await drawSlide(id, G, k); captions2(G, 1800); }
  else if (D2[id]) await D2[id](G, k);
  else {
    const U = warpT(id, G);
    if (id === 'S109') { await renderStory(U); endCard(U); }
    else { await renderStory(U); captions2(G, 1440); if (id === 'S046') sticker(G, k - 0.3, '10 PHÚT!', 560, 560); }
  }
  return out.toDataURL('image/jpeg', 0.92);
} catch (e) { window.__st = e.stack; throw e; } };
