// Nhân vật 2D vẽ bằng SVG: đầu tròn to, mặt tỉnh bơ, tay chân nét mảnh. Gốc: chân ở y=580, giữa x=200.
import { LOGO, LOGO_RATIO } from './logo.js';
const INK = '#1b1a22';
const rad = (d) => (d * Math.PI) / 180;
const L = (d, w, c = INK, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const P = (d, fill, w = 8, c = INK) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C = (x, y, r, fill, w = 8, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const E = (x, y, rx, ry, fill, w = 0, c = INK, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${extra}/>`;

const KIT = {
  hr: { head: '#fbf8f2', top: '#2f4b86', top2: '#24396a', legs: INK },
  dt: { head: '#fbf3e4', top: '#f0a22e', top2: '#cf7f17', robe: true },
  nk: { head: '#c98a4b', top: '#f2c230', top2: '#d99a12', face: '#f6dcb2' },
  bg: { head: '#f7a8b4', top: '#2f7f76', top2: '#22615a' },
  st: { head: '#efe2cf', top: '#5a6f96', top2: '#42547a', robe: true },
  mon: { head: '#79b85a', top: '#8a5b34', top2: '#6a4022' },
  boss: { head: '#f6dfc4', top: '#555b6e', top2: '#40465a' },
  client: { head: '#f9e2cb', top: '#7b4fa8', top2: '#613c86' },
  bride: { head: '#fbe7d4', top: '#ffffff', top2: '#dfe3f2', robe: true },
  groom: { head: '#f4d9bb', top: '#2c3040', top2: '#20232f' },
  kid1: { head: '#fbe7d4', top: '#ff8a5c', top2: '#e26a3c' },
  kid2: { head: '#fbe7d4', top: '#52b7d8', top2: '#3a97b8' },
  thien: { head: '#f3d3b5', top: '#ffffff', top2: '#dde2ee' },
};

function face(p, k) {
  const { mood = 'flat', talk = 0, look = 0, blink = false } = p;
  const dx = look * 34;
  const ey = 212;
  let s = '';
  const xs = [155 + dx, 245 + dx];
  const et = p.et || 0;
  const mx0 = 200 + dx * 1.15;
  if (mood === 'scared' || mood === 'cry' || mood === 'rage' || mood === 'grin' || mood === 'sparkle') {
    if (mood === 'rage') s += E(200 + dx, 236, 112, 70, '#ff4638', 0, INK, 'opacity="0.28"');
    xs.forEach((x, i) => {
      const side = i === 0 ? -1 : 1;
      if (mood === 'scared') { const j = Math.sin(et * 60 + i) * 2; s += C(x, ey, 31, '#fff', 6) + C(x + j, ey + 2, 5, INK, 0) + L(`M${x - 26} ${160 - side * 11} L${x + 26} ${160 + side * 11}`, 12); }
      if (mood === 'cry') {
        s += L(`M${x + side * 20} ${ey - 16} L${x - side * 16} ${ey} L${x + side * 20} ${ey + 14}`, 10);
        const w = Math.sin(et * 22 + i * 2) * 7;
        if (k !== 'st') s += P(`M${x + side * 12} ${ey + 12} C${x + side * 60 + w} ${ey + 40} ${x + side * 52 - w} ${ey + 100} ${x + side * 70 + w} ${ey + 150} L${x + side * 36 + w} ${ey + 150} C${x + side * 26 - w} ${ey + 90} ${x + side * 24 + w} ${ey + 50} ${x - side * 2} ${ey + 18} Z`, '#7fd4ff', 5, '#2b7fc4');
        s += L(`M${x - 26} ${168 - side * 12} L${x + 26} ${168 + side * 12}`, 12);
      }
      if (mood === 'rage') s += C(x, ey + 3, 21, '#fff', 6) + C(x - side * 5, ey + 7, 8, INK, 0) + L(`M${x - 30} ${176 + side * 25} L${x + 30} ${176 - side * 25}`, 18);
      if (mood === 'grin') s += L(`M${x - 20} ${ey + 7} Q${x} ${ey - 20} ${x + 20} ${ey + 7}`, 11) + L(`M${x - 24} 166 Q${x} 150 ${x + 24} 166`, 11);
      if (mood === 'sparkle') s += E(x, ey, 22, 28, INK) + C(x + 7, ey - 10, 9, '#fff', 0) + C(x - 8, ey + 10, 5, '#fff', 0) + L(`M${x - 24} 164 Q${x} 154 ${x + 24} 164`, 10);
    });
    if (k === 'st') return s;
    const my = k === 'bg' ? 300 : 266;
    if (k === 'bg') s += E(mx0, 256, 44, 32, '#ee8e9f', 7) + E(mx0 - 15, 256, 7, 11, INK) + E(mx0 + 15, 256, 7, 11, INK);
    if (mood === 'scared') s += L(`M${mx0 - 30} ${my + 6} q10 -16 20 0 q10 16 20 0 q10 -16 20 0`, 8);
    if (mood === 'cry') s += P(`M${mx0 - 24} ${my + 28} Q${mx0} ${my - 34 - Math.sin(et * 20) * 5} ${mx0 + 24} ${my + 28} Q${mx0} ${my + 20} ${mx0 - 24} ${my + 28} Z`, '#3a1d24', 6);
    if (mood === 'rage') s += P(`M${mx0 - 38} ${my - 14} L${mx0 + 38} ${my - 14} L${mx0 + 30} ${my + 24} L${mx0 - 30} ${my + 24} Z`, '#fff', 7) + L(`M${mx0 - 34} ${my + 5} L${mx0 + 34} ${my + 5} M${mx0 - 13} ${my - 12} L${mx0 - 13} ${my + 22} M${mx0 + 13} ${my - 12} L${mx0 + 13} ${my + 22}`, 5);
    if (mood === 'grin' || mood === 'sparkle') s += P(`M${mx0 - 36} ${my - 10} Q${mx0} ${my + 50} ${mx0 + 36} ${my - 10} Z`, '#3a1d24', 7) + P(`M${mx0 - 28} ${my - 7} L${mx0 + 28} ${my - 7} L${mx0 + 22} ${my + 4} L${mx0 - 22} ${my + 4} Z`, '#fff', 0, 'none');
    return s;
  }
  xs.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
    if (mood === 'shock') {
      s += C(x, ey, 25, '#fff', 6) + C(x + look * 4, ey, 8, INK, 0);
    } else if (mood === 'up') {
      s += C(x, ey, 24, '#fff', 6) + C(x + 3, ey - 13, 8, INK, 0);
    } else if (mood === 'calm' || mood === 'yawn' || blink) {
      s += L(`M${x - 18} ${ey} Q${x} ${ey + 13} ${x + 18} ${ey}`, 8);
    } else if (mood === 'happy') {
      s += L(`M${x - 17} ${ey + 5} Q${x} ${ey - 16} ${x + 17} ${ey + 5}`, 9);
    } else {
      // mắt nửa nhắm: nửa dưới tròng + mí ngang
      s += `<path d="M${x - 17} ${ey} A17 18 0 0 0 ${x + 17} ${ey} Z" fill="${INK}"/>` + C(x + 5, ey + 6, 4, '#fff', 0);
      const tilt = mood === 'angry' ? -side * 9 : mood === 'worry' ? side * 7 : 0;
      s += L(`M${x - 23} ${ey - 1 - tilt} L${x + 23} ${ey - 1 + tilt}`, 9);
    }
    // lông mày dày
    let a = 0, y = 174;
    if (mood === 'angry') { a = -side * 17; y = 178; }
    if (mood === 'worry') { a = side * 14; y = 170; }
    if (mood === 'shock') { y = 152; }
    if (mood === 'smug') { y = side > 0 ? 162 : 180; a = side > 0 ? -5 : 0; }
    if (mood !== 'calm') s += L(`M${x - 24} ${y - a} L${x + 24} ${y + a}`, 13, k === 'st' ? '#2b2440' : INK);
  });
  if (k === 'st') return s;
  const mx = 200 + dx * 1.15, my = 268;
  if (k === 'bg') {
    s += E(mx, 256, 44, 32, '#ee8e9f', 7) + E(mx - 15, 256, 7, 11, INK) + E(mx + 15, 256, 7, 11, INK);
    s += talk > 0.05 ? E(mx, 306, 17, 5 + talk * 12, INK) : L(`M${mx - 20} 303 Q${mx} ${mood === 'worry' ? 294 : 312} ${mx + 20} 303`, 7);
    return s;
  }
  if (talk > 0.05) s += E(mx, my, 16, 4 + talk * 15, '#3a1d24', 5);
  else if (mood === 'shock') s += E(mx, my + 4, 14, 20, '#3a1d24', 5);
  else if (mood === 'happy') s += P(`M${mx - 28} ${my - 6} Q${mx} ${my + 34} ${mx + 28} ${my - 6} Z`, '#3a1d24', 6);
  else if (mood === 'smug') s += L(`M${mx - 20} ${my + 4} Q${mx + 4} ${my + 10} ${mx + 26} ${my - 10}`, 8);
  else if (mood === 'angry' || mood === 'worry') s += L(`M${mx - 20} ${my + 8} Q${mx} ${my - 10} ${mx + 20} ${my + 8}`, 8);
  else if (mood === 'calm') s += L(`M${mx - 16} ${my} Q${mx} ${my + 11} ${mx + 16} ${my}`, 7);
  else s += L(`M${mx - 17} ${my} L${mx + 17} ${my}`, 8);
  return s;
}

function stBeard(v, dx, talk) {
  if (v === 4 || v === 5) {
    // râu theo ảnh: tóc mai chạy dọc quai hàm, má để trống, ria dày rủ, râu cằm xồm ngắn
    const C0 = '#2b2440', hi = '#51496e', open = v === 4;
    let t = P('M70 188 C66 238 78 278 108 300 Q112 328 146 326 Q160 348 188 340 Q200 354 212 340 Q240 348 254 326 Q288 328 292 300 C322 278 334 238 330 188 L308 196 C308 236 296 258 272 264 C250 252 226 246 200 252 C174 246 150 252 128 264 C104 258 92 236 92 196 Z', C0);
    for (const d of ['M96 270 q2 16 18 24', 'M140 316 q2 12 18 14', 'M260 316 q-2 12 -18 14', 'M304 270 q-2 16 -18 24']) t += L(d, 7, hi);
    if (open) {
      const o = (talk || 0) * 9;
      t += E(200 + dx, 292, 34, 18 + o * 0.5, '#edd9c2');
      t += P(`M${178 + dx} 290 Q${200 + dx} ${280} ${222 + dx} 290 Q${200 + dx} ${306 + o * 2} ${178 + dx} 290 Z`, '#7c2f36', 5);
      t += P(`M${188 + dx} ${310 + o} Q${200 + dx} ${306 + o} ${212 + dx} ${310 + o} L${200 + dx} ${326 + o} Z`, C0, 4);
    }
    const dy = open ? 0 : 14;
    t += P(`M${200 + dx} 254 C${180 + dx} 240 ${150 + dx} 250 ${140 + dx} ${276 + dy} C${134 + dx} ${296 + dy} ${126 + dx} ${308 + dy} ${112 + dx} ${312 + dy} C${136 + dx} ${326 + dy} ${160 + dx} ${312 + dy} ${170 + dx} ${292 + dy} C${180 + dx} ${276 + dy} ${192 + dx} ${274 + dy} ${200 + dx} ${280 + dy} C${208 + dx} ${274 + dy} ${220 + dx} ${276 + dy} ${230 + dx} ${292 + dy} C${240 + dx} ${312 + dy} ${264 + dx} ${326 + dy} ${288 + dx} ${312 + dy} C${274 + dx} ${308 + dy} ${266 + dx} ${296 + dy} ${260 + dx} ${276 + dy} C${250 + dx} 250 ${220 + dx} 240 ${200 + dx} 254 Z`, '#3a3257');
    return t;
  }
  const long = v === 2;
  const body = long
    ? 'M74 214 C92 228 112 240 134 244 C160 234 182 238 200 244 C218 238 240 234 266 244 C288 240 308 228 326 214 C346 300 334 372 296 408 C300 430 290 448 274 452 C272 478 250 492 232 482 C228 508 212 522 200 530 C188 522 172 508 168 482 C150 492 128 478 126 452 C110 448 100 430 104 408 C66 372 54 300 74 214 Z'
    : 'M74 214 C92 228 112 240 134 244 C160 234 182 238 200 244 C218 238 240 234 266 244 C288 240 308 228 326 214 C344 296 326 372 280 396 Q272 434 238 424 Q228 458 200 452 Q172 458 162 424 Q128 434 120 396 C74 372 56 296 74 214 Z';
  let s = P(body, '#2b2440');
  const lift = (talk || 0) * 7;   // nói thì ria nhúc nhích, miệng vẫn kín
  s += P(`M${200 + dx} ${246 - lift} C${180 + dx} ${232 - lift} ${146 + dx} 238 ${134 + dx} 266 C${126 + dx} 286 ${112 + dx} 290 ${96 + dx} 280 C${102 + dx} 318 ${146 + dx} 322 ${172 + dx} 300 C${184 + dx} ${290 - lift} ${194 + dx} ${288 - lift} ${200 + dx} ${296 - lift} C${206 + dx} ${288 - lift} ${216 + dx} ${290 - lift} ${228 + dx} 300 C${254 + dx} 322 ${298 + dx} 318 ${304 + dx} 280 C${288 + dx} 290 ${274 + dx} 286 ${266 + dx} 266 C${254 + dx} 238 ${220 + dx} ${232 - lift} ${200 + dx} ${246 - lift} Z`, '#40365f');
  const strands = long ? ['M130 346 Q136 396 156 432', 'M200 340 Q196 420 202 486', 'M270 346 Q264 396 244 432'] : ['M132 340 Q138 376 158 400', 'M200 336 Q196 382 202 420', 'M268 340 Q262 376 242 400'];
  for (const d of strands) s += L(d, 7, '#5b4f82');
  return s;
}

function headGroup(k, p) {
  const kit = KIT[k];
  const back = !!p.back;
  const dx = (p.look || 0) * 34;
  let s = '';
  // phía sau đầu
  if (k === 'nk') s += C(70, 200, 40, kit.head) + C(330, 200, 40, kit.head) + C(70, 200, 19, kit.face, 0) + C(330, 200, 19, kit.face, 0);
  if (k === 'bg') s += P('M100 150 C30 70 10 150 52 214 C80 220 108 200 112 176 Z', '#ee8e9f') + P('M300 150 C370 70 390 150 348 214 C320 220 292 200 288 176 Z', '#ee8e9f');
  if (k === 'mon') s += P('M105 120 L70 30 L160 86 Z', '#f3e6c4') + P('M295 120 L330 30 L240 86 Z', '#f3e6c4');
  if (k === 'hr') s += C(200, 62, 46, '#3b2a24');
  if (k === 'client') s += P('M62 190 C40 270 56 322 100 330 L300 330 C344 322 360 270 338 190 Z', '#2b1d1a');
  if (k === 'kid2') s += C(66, 150, 44, '#3b2a24') + C(334, 150, 44, '#3b2a24');
  if (k === 'thien') s += C(60, 214, 30, kit.head, 8) + C(340, 214, 30, kit.head, 8) + E(200, 202, 142, 133, kit.head, 9);
  else s += C(200, 200, 132, kit.head, 9);
  // khối sáng tối mềm một bên đầu
  s += `<path d="M292 106 C345 165 345 250 290 297 C260 322 215 336 180 328 C260 312 305 255 305 200 C305 165 302 135 292 106 Z" fill="#37305a" opacity="0.14"/>`;
  s += `<ellipse cx="142" cy="130" rx="36" ry="22" fill="#fff" opacity="0.4" transform="rotate(-32 142 130)"/>`;
  if (back) {
    if (k === 'hr') s += P('M68 205 C60 40 340 40 332 205 C336 270 310 310 262 316 C230 300 170 300 138 316 C90 310 64 270 68 205 Z', '#3b2a24');
    return s;
  }
  if (k === 'nk') s += `<path d="M${112 + dx} 190 C${105 + dx} 130 ${180 + dx} 130 ${200 + dx} 170 C${220 + dx} 130 ${295 + dx} 130 ${288 + dx} 190 C${310 + dx} 270 ${255 + dx} 318 ${200 + dx} 318 C${145 + dx} 318 ${90 + dx} 270 ${112 + dx} 190 Z" fill="${kit.face}"/>`;
  if (k === 'thien' && p.mood === 'warm') {
    for (const x of [150 + dx, 250 + dx]) { s += E(x, 210, 13, 15, INK) + C(x + 4, 205, 5, '#fff', 0); s += L(`M${x - 22} 200 Q${x} 188 ${x + 22} 200`, 7); s += L(`M${x - 28} 170 Q${x} 156 ${x + 28} 168`, 13); }
    s += L(`M${192 + dx} 232 Q${200 + dx} 244 ${209 + dx} 232`, 6, '#a5705a');
    s += P(`M${152 + dx} 262 Q${200 + dx} 276 ${248 + dx} 262 Q${236 + dx} 312 ${200 + dx} 312 Q${164 + dx} 312 ${152 + dx} 262 Z`, '#6e2630', 7) + P(`M${162 + dx} 267 Q${200 + dx} 278 ${238 + dx} 267 L${232 + dx} 282 Q${200 + dx} 290 ${168 + dx} 282 Z`, '#fff', 0, 'none');
  } else s += face(p, k);
  if (k === 'thien') s += L(`M${158 + dx * 0.6} 321 Q${200 + dx * 0.6} 332 ${242 + dx * 0.6} 321`, 5, '#a5705a');
  if (k !== 'mon' && k !== 'bg' && k !== 'nk' && k !== 'st') s += E(122 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"') + E(278 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"');
  // phụ kiện trên
  if (k === 'hr') {
    s += P('M70 196 C56 52 190 52 232 74 C300 78 346 130 330 200 C300 150 262 136 232 112 C190 150 110 148 70 196 Z', '#3b2a24');
    s += `<g transform="translate(214 178) scale(0.9)">${P('M-58 -112 C-40 -166 44 -172 70 -134 C50 -136 42 -128 38 -118 C58 -106 66 -90 66 -70 C42 -90 24 -92 14 -90 C20 -76 16 -62 8 -52 C-6 -86 -34 -92 -58 -112 Z', '#3b2a24', 8.9)}</g>`;
    s += C(155 + dx, 212, 36, 'none', 7) + C(245 + dx, 212, 36, 'none', 7) + L(`M${191 + dx} 208 L${209 + dx} 208`, 7);
  }
  if (k === 'boss') {
    s += P('M72 178 C60 70 180 52 252 74 C322 88 340 140 328 180 C300 128 250 120 214 118 C190 122 160 112 150 96 C130 124 90 130 72 178 Z', '#2a2523');
    s += P(`M${200 + dx} 250 C${176 + dx} 236 ${150 + dx} 246 ${146 + dx} 262 C${170 + dx} 258 ${186 + dx} 262 ${200 + dx} 256 C${214 + dx} 262 ${230 + dx} 258 ${254 + dx} 262 C${250 + dx} 246 ${224 + dx} 236 ${200 + dx} 250 Z`, '#2a2523', 5);
  }
  if (k === 'thien') {
    s += P('M62 198 C48 140 62 86 108 64 C104 40 138 30 160 44 C172 16 216 18 230 40 C252 18 296 32 296 62 C336 80 352 136 338 198 C330 172 322 150 306 130 C272 126 238 112 220 94 C200 118 160 126 124 110 C96 128 76 158 62 198 Z', '#1d181b');
    s += L('M122 78 Q150 54 188 62 M196 58 Q234 42 272 64 M150 100 Q182 90 202 70', 7, '#524a52');
  }
  if (k === 'groom') s += P('M70 186 C54 70 170 40 250 62 C330 72 350 140 330 190 C312 138 282 126 262 124 C216 100 150 106 128 136 C100 146 82 160 70 186 Z', '#231c1a');
  if (k === 'client') s += P('M70 200 C56 62 190 50 250 72 C330 86 350 150 332 204 C300 140 240 130 205 108 C170 150 110 140 70 200 Z', '#2b1d1a') + C(66, 262, 11, '#ffd23f', 4) + C(334, 262, 11, '#ffd23f', 4);
  if (k === 'bride') {
    s += P('M72 190 C58 72 150 54 205 66 C300 62 348 120 328 192 C298 134 252 120 208 106 C176 144 116 144 72 190 Z', '#4a2e24');
    for (const [x, y] of [[108, 96], [148, 72], [196, 62], [246, 70], [290, 94]]) s += C(x, y, 19, '#ffd7e4', 5) + C(x, y, 6, '#ffcb3d', 0, 'none');
  }
  if (k === 'kid1') s += P('M80 168 C70 70 180 56 240 74 C310 84 340 130 322 176 C280 130 240 126 206 140 C196 120 180 112 160 116 C140 140 104 140 80 168 Z', '#3b2a24') + L('M198 62 Q186 24 220 14', 14, '#3b2a24');
  if (k === 'kid2') {
    s += P('M74 182 C62 64 338 64 326 182 C286 120 230 132 200 108 C170 134 112 122 74 182 Z', '#3b2a24');
    s += C(88, 126, 14, '#ff5c7a', 5) + C(312, 126, 14, '#ff5c7a', 5);
  }
  if (k === 'dt') {
    for (const side of [-1, 1]) {
      const X = (x) => 200 + side * x;
      s += P(`M${X(112)} 130 C${X(132)} 190 ${X(138)} 250 ${X(146)} 314 L${X(114)} 320 C${X(116)} 260 ${X(108)} 200 ${X(94)} 146 Z`, '#c9362f', 7);
      s += P(`M${X(146)} 314 L${X(150)} 346 L${X(132)} 336 L${X(116)} 352 L${X(114)} 320 Z`, '#ffcb3d', 6);
    }
    for (const [x, top, w] of [[102, 40, 34], [298, 40, 34], [147, 14, 38], [253, 14, 38], [200, -10, 44]]) {
      const petal = (k2, dy) => `M${x - w * k2} 130 C${x - w * k2 * 1.12} ${top + 56 + dy} ${x - w * k2 * 0.4} ${top + 30 + dy} ${x} ${top + dy} C${x + w * k2 * 0.4} ${top + 30 + dy} ${x + w * k2 * 1.12} ${top + 56 + dy} ${x + w * k2} 130 Z`;
      s += P(petal(1, 0), '#ffcb3d', 8) + P(petal(0.7, 18), '#c9362f', 5);
      const cy = top + 66;
      s += C(x, cy, 15, '#ffcb3d', 0, 'none') + C(x, cy - 1, 7, '#fbf3e4', 4) + P(`M${x - 14} ${cy + 24} Q${x - 12} ${cy + 6} ${x} ${cy + 7} Q${x + 12} ${cy + 6} ${x + 14} ${cy + 24} Z`, '#ffcb3d', 4);
    }
    s += P('M72 132 C130 100 270 100 328 132 L320 158 C262 128 138 128 80 158 Z', '#ffcb3d', 8);
    s += L('M88 143 C142 118 258 118 312 143', 6, '#c9362f') + C(200, 124, 11, '#2fa39a', 5);
  }
  if (k === 'nk') {
    s += L('M76 142 C140 96 260 96 324 142', 26) + L('M76 142 C140 96 260 96 324 142', 14, '#ffd23f') + C(200, 108, 17, '#e2483b', 6);
    s += L('M186 70 Q178 36 204 18 M208 72 Q226 50 246 52', 10, '#7a4a22');
  }
  if (k === 'st') {
    {
      let h = P('M119 103 C105 83 82 90 80 115 C60 112 49 142 62 162 C44 173 45 209 62 220 C51 243 66 274 85 265 C91 284 112 279 112 256 C101 230 99 194 103 162 C105 135 112 117 119 103 Z', '#2b2440');
      for (const d of ['M85 121 q-12 2 -9 14 q6 8 12 0','M74 180 q-12 4 -7 16 q9 6 12 -5','M85 239 q-11 6 -3 15 q10 4 10 -8']) h += L(d, 6, '#51496e');
      s += h + `<g transform="translate(400 0) scale(-1 1)">${h}</g>`;
    }
    s += stBeard(p.beard || 5, dx, p.talk);
    if (p.mood === 'cry') for (const side of [-1, 1]) { const x = 200 + side * 45 + dx, w = Math.sin((p.et || 0) * 22 + side) * 7; s += P(`M${x + side * 14} 226 C${x + side * 60 + w} 250 ${x + side * 66 - w} 300 ${x + side * 92 + w} 346 L${x + side * 58 + w} 350 C${x + side * 44 - w} 300 ${x + side * 30 + w} 262 ${x - side * 2} 232 Z`, '#7fd4ff', 5, '#2b7fc4'); }
  }
  if (k === 'mon') s += P(`M${165 + dx} 262 L${180 + dx} 292 L${194 + dx} 264 Z`, '#fff', 5) + P(`M${208 + dx} 264 L${222 + dx} 292 L${236 + dx} 262 Z`, '#fff', 5);
  return s;
}

const star = (x, y, r, fill = '#ffe14a') => P(`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`, fill, 5);
function emotes(list, t) {
  let s = '';
  for (const e of list) {
    const pulse = 1 + Math.sin(t * 18) * 0.1;
    if (e === 'sweat') { const y = 96 + ((t * 70) % 46); s += P(`M340 ${y - 46} C352 ${y - 14} 372 ${y} 366 ${y + 18} C360 ${y + 40} 318 ${y + 40} 314 ${y + 16} C312 ${y - 2} 334 ${y - 18} 340 ${y - 46} Z`, '#8fdcff', 7) + E(330, y + 14, 6, 10, '#fff'); }
    if (e === 'vein') s += `<g transform="translate(322 88) scale(${pulse * 1.15})">` + ['M-12 -42 Q-8 -8 -42 -12', 'M12 -42 Q8 -8 42 -12', 'M-12 42 Q-8 8 -42 12', 'M12 42 Q8 8 42 12'].map((d) => L(d, 24) + L(d, 13, '#ff3b30')).join('') + '</g>';
    if (e === '!') s += `<g transform="translate(352 62) rotate(14) scale(${pulse})">` + P('M-24 -92 L24 -92 L12 14 L-12 14 Z', '#ffd23f', 9) + C(0, 50, 19, '#ffd23f', 9) + '</g>';
    if (e === '?') s += `<g transform="translate(352 56) rotate(${10 + Math.sin(t * 9) * 8})">` + L('M-30 -48 C-28 -96 40 -92 34 -48 C30 -22 0 -26 0 8', 30) + L('M-30 -48 C-28 -96 40 -92 34 -48 C30 -22 0 -26 0 8', 15, '#7fd4ff') + C(0, 48, 15, '#7fd4ff', 8) + '</g>';
    if (e === 'sparkle') [[20, 96, 34, 0], [372, 70, 44, 2], [388, 250, 26, 4], [6, 260, 22, 1]].forEach(([x, y, rr, ph]) => (s += star(x, y, rr * (0.65 + 0.45 * Math.abs(Math.sin(t * 7 + ph))))));
    if (e === 'gloom') for (let i = 0; i < 6; i++) s += L(`M${118 + i * 32} 70 L${118 + i * 32} ${132 + (i % 3) * 18}`, 9, '#3b4f9a', 'opacity="0.8"');
    if (e === 'heart') for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i * 0.33) % 1; s += `<g transform="translate(${340 + Math.sin(u * 7 + i) * 24} ${170 - u * 170}) scale(${0.6 + u * 0.6})" opacity="${1 - u * u}">` + P('M0 22 C-40 -4 -34 -38 -14 -34 C-6 -32 0 -24 0 -18 C0 -24 6 -32 14 -34 C34 -38 40 -4 0 22 Z', '#ff5c7a', 6) + '</g>'; }
    if (e === 'crumbs') for (let i = 0; i < 9; i++) { const u = (t * 2.2 + i * 0.113) % 1, d = i % 2 ? 1 : -1; s += C(200 + d * (40 + u * (90 + i * 9)), 300 - Math.sin(u * 3.1) * 70 + u * u * 150, 8 - u * 4, '#f6c36a', 3); }
    if (e === 'lines') for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r0 = 190 + Math.sin(t * 40 + i) * 12; s += L(`M${200 + Math.cos(a) * r0} ${210 + Math.sin(a) * r0} L${200 + Math.cos(a) * (r0 + 60)} ${210 + Math.sin(a) * (r0 + 60)}`, 9, '#fff'); }
    if (e === 'wind') for (let i = 0; i < 6; i++) { const x = [10, 70, 330, 392, 130, 280][i], y = ((t * 900 + i * 131) % 420) - 60; s += L(`M${x} ${y + 130} L${x} ${y}`, 10, '#fff', 'opacity="0.85"'); }
  }
  return s;
}

// p: kind, aL, aR (góc vai so với phương thẳng xuống, dương = giơ ra ngoài), eL, eR, walk, mood, talk, look, tilt, lean, back, staff, cup, sit
export function person(p) {
  const k = p.kind, kit = KIT[k];
  const aL = p.aL ?? 22, aR = p.aR ?? 22, eL = p.eL ?? 14, eR = p.eR ?? 14;
  const w = p.walk;
  let behind = '', s = '';
  // chân
  if (!p.sit) {
    const foot = (side) => {
      if (w == null) return [200 + side * 40, 566];
      const ph = side < 0 ? w : w + Math.PI;
      return [200 + side * 24 + Math.sin(ph) * 54, 566 - Math.max(0, Math.cos(ph)) * 34];
    };
    for (const side of [-1, 1]) {
      const [fx, fy] = foot(side);
      const hip = k === 'thien' ? 46 : 24;
      s += L(`M${200 + side * hip} ${k === 'thien' ? 470 : 436} Q${(200 + side * hip + fx + (k === 'thien' ? side * 14 : 0)) / 2 + side * 6} 515 ${fx + (k === 'thien' ? side * 14 : 0)} ${fy}`, k === 'thien' ? 36 : 17);
      s += E(fx + side * (k === 'thien' ? 26 : 10), fy + 5, k === 'thien' ? 34 : 27, k === 'thien' ? 17 : 14, k === 'bg' ? '#5a3a2c' : '#2a2833', 6);
    }
  }
  const arm = (side, a, e) => {
    const fat = k === 'thien';
    const sx = 200 + side * (fat ? 70 : 48), sy = 352;
    const ex = sx + side * Math.sin(rad(a)) * 72, ey = sy + Math.cos(rad(a)) * 72;
    const hx = ex + side * Math.sin(rad(a + e)) * 68, hy = ey + Math.cos(rad(a + e)) * 68;
    let t = L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, fat ? 28 : 16);
    if (fat) t += L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, 16, kit.head);
    t += L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, fat ? 52 : 36) + L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, fat ? 40 : 24, kit.top);
    return { t, hx, hy };
  };
  const La = arm(-1, aL, eL), Ra = arm(1, aR, eR);
  if (k === 'bride') {
    if (p.veil) behind += P('M200 62 C96 62 44 130 36 240 C30 330 22 420 2 486 Q50 506 96 488 Q130 470 150 430 L250 430 Q270 470 304 488 Q350 506 398 486 C378 420 370 330 364 240 C356 130 304 62 200 62 Z', '#f4f7ff', 7, '#8f96b8');
    behind += P('M96 140 C60 190 78 260 66 310 C54 356 66 396 112 404 C150 408 156 380 138 366 C160 330 150 260 150 220 Z', '#4a2e24') + P('M304 140 C340 190 322 260 334 310 C346 356 334 396 288 404 C250 408 244 380 262 366 C240 330 250 260 250 220 Z', '#4a2e24');
  }
  if (k === 'nk') behind += L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 24) + L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 12, '#c98a4b');
  s += La.t;
  // thân
  if (k === 'bg') {
    s += P('M160 326 C96 360 96 462 140 478 C175 492 225 492 260 478 C304 462 304 360 240 326 Z', '#f7a8b4');
    s += P('M160 326 C112 354 106 440 134 466 L174 470 C158 420 160 370 182 330 Z', kit.top) + P('M240 326 C288 354 294 440 266 466 L226 470 C242 420 240 370 218 330 Z', kit.top);
    s += C(200, 436, 6, INK, 0);
  } else if (k === 'thien') {
    s += P('M158 320 C120 330 100 356 94 384 C70 420 72 478 118 492 Q200 512 282 492 C328 478 330 420 306 384 C300 356 280 330 242 320 Z', '#ffffff', 8);
    s += `<path d="M262 342 C292 366 322 424 306 468 C298 486 280 492 258 496 C296 462 296 398 262 342 Z" fill="#dde2ee"/>`;
    s += P('M104 470 Q200 508 296 470 Q298 488 282 494 Q200 516 118 494 Q102 488 104 470 Z', '#2f3550', 6);
    s += P('M188 488 L212 488 L212 504 L188 504 Z', '#d9b04a', 4);
    s += P('M176 320 L200 368 L224 320 Z', kit.head, 5);
    s += P('M162 318 L178 316 L200 368 L166 352 Z', '#ffffff', 6) + P('M238 318 L222 316 L200 368 L234 352 Z', '#ffffff', 6);
    s += L('M200 370 Q212 430 200 488', 4, '#aab1c4') + C(206, 402, 5, '#aab1c4', 0, 'none') + C(208, 436, 5, '#aab1c4', 0, 'none') + C(204, 468, 5, '#aab1c4', 0, 'none');
    for (const x of [136, 228]) s += P(`M${x} 380 L${x + 36} 380 L${x + 36} 418 L${x} 418 Z`, 'none', 4, '#aab1c4') + P(`M${x} 380 L${x + 36} 380 L${x + 36} 388 L${x + 18} 397 L${x} 388 Z`, '#ffffff', 4, '#8f97ad') + C(x + 18, 389, 5, '#2b9fd0', 2);
  } else if (k === 'bride') {
    const hem = p.sit ? 500 : 548;
    s += P(`M170 416 L230 416 C258 450 298 498 318 ${hem} Q290 ${hem + 20} 261 ${hem + 4} Q231 ${hem + 24} 200 ${hem + 6} Q169 ${hem + 24} 139 ${hem + 4} Q110 ${hem + 20} 82 ${hem} C102 498 142 450 170 416 Z`, '#ffffff', 8);
    s += `<path d="M230 420 C258 452 296 498 314 ${hem - 2} Q296 ${hem + 10} 274 ${hem + 6} C262 500 244 458 220 422 Z" fill="#dfe3f2"/>`;
    s += L(`M182 430 Q168 490 150 ${hem - 6} M200 430 L200 ${hem - 4}`, 5, '#c3c9e0');
    s += P('M162 324 Q182 316 200 336 Q218 316 238 324 L231 420 L169 420 Z', '#ffffff', 8);
    s += P('M168 406 Q200 416 232 406 L232 424 Q200 434 168 424 Z', '#ff9fbd', 5) + C(200, 420, 9, '#ffd7e4', 4);
  } else if (kit.robe) {
    const hem = p.sit ? 480 : 540;
    s += P(`M158 324 L242 324 L288 ${hem} Q200 ${hem + 22} 112 ${hem} Z`, kit.top);
    s += `<path d="M232 330 L242 324 L288 ${hem} Q262 ${hem + 8} 244 ${hem + 9} Z" fill="${kit.top2}" opacity="0.8"/>`;
    if (k === 'dt') {
      s += P('M164 326 L192 324 L264 520 L214 532 Z', '#d9453a', 7);
      s += L('M180 372 L212 362 M196 420 L230 408 M214 470 L248 458', 6, '#ffcb3d');
    }
    if (k === 'st') {
      s += P('M128 462 L272 462 L274 488 L126 488 Z', '#2b2440', 6);
    }
  } else {
    s += P('M158 324 L242 324 L254 442 Q200 458 146 442 Z', kit.top);
    s += `<path d="M232 328 L242 324 L254 442 Q240 447 224 449 Z" fill="${kit.top2}"/>`;
    if (k === 'nk') {
      s += P('M144 428 Q200 446 256 428 L266 486 L240 472 L222 494 L200 474 L178 494 L160 472 L134 486 Z', '#f2c230', 7);
      s += L('M172 444 L178 468 M200 448 L200 470 M228 444 L222 468', 9, '#7a4a22');
      s += P('M156 320 Q200 350 244 320 L236 346 Q218 356 212 352 L226 404 L196 360 Q172 356 164 346 Z', '#e2483b', 7);
    }
    if (k === 'hr' && !p.back) {
      s += P('M174 322 L200 392 L226 322 Z', '#fff', 6);
      s += L('M176 326 L200 402 L224 326', 7, '#e2483b') + P('M182 396 L218 396 L218 440 L182 440 Z', '#ffd23f', 5) + L('M190 412 L210 412 M190 424 L204 424', 4);
    }
    if (k === 'boss') s += P('M170 322 L200 384 L230 322 Z', '#fff', 6) + P('M192 336 L208 336 L214 412 L200 430 L186 412 Z', '#d9453a', 5);
    if (k === 'client') s += P('M174 322 L200 378 L226 322 Z', '#fff', 6) + C(200, 386, 8, '#ffd23f', 4);
    if (k === 'groom') s += P('M170 322 L200 390 L230 322 Z', '#fff', 6) + P('M178 322 L200 336 L222 322 L222 350 L200 336 L178 350 Z', '#c9362f', 5);
    if (k === 'mon') s += P('M146 430 L254 430 L260 486 L232 466 L214 492 L196 468 L174 490 L160 466 L140 482 Z', '#d8a23a', 7);
  }
  if (p.vcb) {
    const hem = kit.robe ? 520 : 446;
    s += P(`M156 322 L244 322 L262 ${hem} Q200 ${hem + 18} 138 ${hem} Z`, '#ffffff', 8);
    s += P('M174 322 L200 352 L226 322 Z', '#e8ecf6', 5);
    s += `<image href="${LOGO}" x="162" y="368" width="76" height="${76 / LOGO_RATIO}"/>`;
  }
  s += Ra.t;
  if (k === 'st') {
      for (const [x, y] of [[152, 344], [162, 374], [180, 396], [204, 404], [228, 394], [244, 372], [252, 344]]) s += C(x, y, 16, '#b9794a', 6);
  }
  const hand = (h) => C(h.hx, h.hy, 17, k === 'nk' ? '#f6dcb2' : kit.head, 7);
  let held = '';
  if (p.staff != null) {
    const g = `<g transform="translate(${Ra.hx} ${Ra.hy}) rotate(${p.staff})">` + L('M0 120 L0 -270', 30) + L('M0 120 L0 -270', 18, '#d9453a') + L('M0 -270 L0 -214 M0 64 L0 120', 22, '#ffd23f') + '</g>';
    held += g;
  }
  if (p.cup) held += `<g transform="translate(${Ra.hx} ${Ra.hy - 18})">` + P('M-34 -44 L34 -44 L22 24 L-22 24 Z', '#bff0ff', 7) + L('M-24 -24 L24 -24', 6, '#fff') + '</g>';
  let front = '';
  const h = p.hold;
  if (h) {
    const mx = (La.hx + Ra.hx) / 2, my = (La.hy + Ra.hy) / 2;
    const at = (x, y, body, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${body}</g>`;
    const ringArt = L('M-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 17) + L('M-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 9, '#ffcb3d') + P('M-17 -30 L-8 -46 L8 -46 L17 -30 L0 -17 Z', '#bff0ff', 5) + star(26, -40, 15);
    const book = (y, col) => P(`M-92 ${y} L92 ${y} L86 ${y - 30} L-86 ${y - 30} Z`, col, 7) + L(`M-70 ${y - 15} L60 ${y - 15}`, 6, '#fff');
    if (h === 'ring') front += at(Ra.hx, Ra.hy - 14, ringArt);
    if (h === 'hammer') front += at(Ra.hx, Ra.hy - 34, L('M0 46 L0 -30', 17) + L('M0 46 L0 -30', 9, '#a8703c') + P('M-40 -64 L40 -64 L40 -26 L-40 -26 Z', '#aab2c4', 7) + L('M-22 -58 L-22 -34', 6, '#fff'), p.swing || 0);
    if (h === 'popring') front += at(Ra.hx, Ra.hy - 12, L('M-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', 16) + L('M-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', 9, '#cfd6df') + P('M-12 -22 Q-20 -52 0 -52 Q20 -52 12 -22 Z', '#cfd6df', 6) + E(0, -37, 5, 8, INK));
    if (h === 'ringbox') front += at(Ra.hx, Ra.hy - 20, P('M-38 -6 L38 -6 L38 34 L-38 34 Z', '#c9362f', 7) + P('M-38 -6 L-30 -50 L30 -50 L38 -6 Z', '#a52a26', 7) + `<g transform="translate(0 -14) scale(0.6)">${ringArt}</g>`);
    if (h === 'peach') front += at(Ra.hx, Ra.hy - 30, P('M0 40 C-50 30 -52 -26 -20 -30 C-8 -32 -2 -24 0 -18 C2 -24 8 -32 20 -30 C52 -26 50 30 0 40 Z', '#ff9c8a', 7) + P('M2 -28 C14 -52 40 -48 44 -40 C34 -28 14 -24 2 -28 Z', '#59b04a', 5));
    if (h === 'book') front += at(Ra.hx, Ra.hy - 6, P(`M-46 -30 L40 -30 L${44 + (p.droop || 0) * 10} ${20 + (p.droop || 0) * 70} Q0 ${28 + (p.droop || 0) * 100} ${-40 - (p.droop || 0) * 10} ${20 + (p.droop || 0) * 60} Z`, p.droop ? '#8fb4c9' : '#e8b44c', 7) + L('M-26 -12 L24 -12 M-26 4 L24 4', 6, '#7a4a22'));
    if (h === 'stack' || h === 'wet') {
      const wet = h === 'wet';
      let b = '';
      ['#e8b44c', '#d9774a', '#e8b44c', '#c9962f', '#e8b44c'].forEach((c, i) => (b += `<g transform="translate(${(i % 2 ? 10 : -8)} ${-i * 30}) rotate(${i % 2 ? 3 : -2})">${book(26, wet ? ['#8a7a58', '#7d6a55', '#8f8262'][i % 3] : c)}</g>`));
      if (wet) {
        b += C(-34, -74, 7, INK, 0) + C(30, -74, 7, INK, 0) + L('M-22 -42 Q0 -60 22 -42', 7) + L('M-52 -94 L-22 -84 M52 -94 L22 -84', 7);
        const t = p.et || 0;
        [-80, -34, 12, 58, 88].forEach((x, i) => { const y = 34 + ((t * 120 + i * 37) % 90); b += P(`M${x} ${y} C${x + 8} ${y + 14} ${x + 13} ${y + 22} ${x} ${y + 28} C${x - 13} ${y + 22} ${x - 8} ${y + 14} ${x} ${y} Z`, '#7fd4ff', 4, '#2b7fc4'); });
      }
      front += at(mx, my - 6, b);
    }
    if (h === 'gift') front += at(mx, my - 30, P('M-80 -50 L80 -50 L80 56 L-80 56 Z', '#d9453a', 8) + P('M-14 -50 L14 -50 L14 56 L-14 56 Z', '#ffd23f', 5) + P('M0 -52 C-60 -100 -70 -46 0 -52 C70 -46 60 -100 0 -52 Z', '#ffd23f', 6));
    if (h === 'box') front += at(mx, my - 20, P('M-84 -60 L84 -60 L84 60 L-84 60 Z', '#d3a268', 8) + P('M-14 -60 L14 -60 L14 -18 L-14 -18 Z', '#f0d9ac', 5));
    if (h === 'magnifier') front += at(Ra.hx + 26, Ra.hy - 54, L('M-14 28 L-34 60', 24) + L('M-14 28 L-34 60', 13, '#8a5b34') + C(8, -10, 52, 'rgba(190,235,255,0.55)', 14) + L('M-18 -32 Q-4 -46 14 -44', 7, '#fff'));
    if (h === 'dryer') front += at(Ra.hx + 20, Ra.hy - 20, P('M-30 -34 C30 -50 72 -30 74 -8 C70 16 30 28 -30 14 Z', '#e2483b', 8) + P('M-4 14 L22 18 L12 70 L-14 66 Z', '#a52a26', 7) + P('M-30 -30 L-58 -26 L-58 8 L-30 12 Z', '#cfd6df', 7) + [-22, 0, 22].map((y, i) => L(`M-76 ${y - 10} q-22 ${i % 2 ? 14 : -14} -46 0 t-46 0`, 8, '#ff9c4a')).join(''));
    if (h === 'paper' || h === 'contract') front += at(mx, my - 28, P('M-62 -84 L62 -84 L62 74 L-62 74 Z', '#fffdf6', 8) + [-52, -28, -4, 20].map((y) => L(`M-40 ${y} L40 ${y}`, 6, '#8a8f9e')).join('') + (h === 'contract' ? P('M-48 36 L48 36 L48 62 L-48 62 Z', '#ffd23f', 5) : L('M-30 48 q14 -20 26 0 t30 -6', 6, '#2f4b86')));
    if (h === 'redfolder' || h === 'bluefolder') { const red = h === 'redfolder', c1 = red ? '#d9382f' : '#2f6fd6', c2 = red ? '#a8231c' : '#1f4fa8'; front += at(mx, my - 26, P('M-74 -96 L74 -96 L74 88 L-74 88 Z', c1, 8) + P('M-74 -96 L-54 -96 L-54 88 L-74 88 Z', c2, 6) + P('M-40 -26 L58 -26 L58 18 L-40 18 Z', '#fffdf6', 5) + (red ? `<text x="9" y="1" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="17" fill="#c9362f">HỢP ĐỒNG</text>` : `<text x="9" y="1" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="15" fill="#1f4fa8">ĐÃ KÝ</text>`)); }
    if (h === 'phone') front += at(Ra.hx, Ra.hy - 24, P('M-24 -46 L24 -46 L24 40 L-24 40 Z', '#24222c', 8) + P('M-15 -34 L15 -34 L15 24 L-15 24 Z', '#7fd4ff', 0, 'none'));
    if (h === 'pen') front += at(Ra.hx, Ra.hy, L('M-6 20 L34 -50', 20) + L('M-6 20 L34 -50', 9, '#e2483b'));
    if (h === 'disk') front += at(Ra.hx, Ra.hy - 34, C(0, 0, 44, '#cfd6df', 8) + C(0, 0, 12, '#fff', 6) + L('M-30 -14 Q-20 -32 2 -34', 7, '#ff9fd0'));
    if (h === 'plug') front += at(Ra.hx, Ra.hy - 10, P('M-24 -20 L24 -20 L24 18 L-24 18 Z', '#f5efe2', 7) + L('M-10 -20 L-10 -44 M10 -20 L10 -44', 9) + L('M0 18 Q10 80 -60 96', 12));
  }
  if (p.lining) front += `<g transform="translate(142 446) rotate(8)">${P('M-24 -10 L24 -10 L26 56 Q0 72 -26 56 Z', '#fffdf6', 6)}${L('M-14 6 L-14 40 M14 6 L14 40', 4, '#c8ccd8')}</g>`;
  if (p.pocket) front += `<g transform="translate(236 438) rotate(14)">${P('M-26 -70 L30 -70 L30 24 L-26 24 Z', '#fffdf6', 6)}${L('M-14 -52 L16 -52 M-14 -34 L16 -34', 5, '#8a8f9e')}${P('M-26 -20 L30 -20 L30 -2 L-26 -2 Z', '#ffd23f', 4)}</g>`;
  if (k === 'thien') {
    const rx = Ra.hx, ry = Ra.hy, ang = Math.atan2(ry - 352, rx - 248);
    const wx = rx - Math.cos(ang) * 24, wy = ry - Math.sin(ang) * 24;
    front += C(wx, wy, 14, '#cfd6df', 6) + C(wx, wy, 7, '#ffffff', 3);
  }
  s += held + hand(La) + hand(Ra) + front;
  const head = `<g transform="translate(0 ${p.bob || 0}) rotate(${p.tilt || 0} 200 320)">${headGroup(k, p)}${p.emote ? emotes(p.emote, p.et || 0) : ''}</g>`;
  const sq = p.sq || 0;
  return `<g transform="translate(200 580) scale(${1 + sq} ${1 - sq}) translate(-200 -580)"><g transform="rotate(${p.lean || 0} 200 570)">${behind}${s}${head}</g></g>`;
}

export function horse(p = {}) {
  const w = p.walk;
  const leg = (x, ph, far) => {
    const o = w == null ? 0 : Math.sin(w + ph) * 46;
    const lift = w == null ? 0 : Math.max(0, Math.cos(w + ph)) * 26;
    return L(`M${x} 420 L${x + o * 0.5} 492 L${x + o} ${560 - lift}`, 42) + L(`M${x} 420 L${x + o * 0.5} 492 L${x + o} ${560 - lift}`, 26, far ? '#d7d3e0' : '#fbf8f2')
      + P(`M${x + o - 24} ${552 - lift} L${x + o + 24} ${552 - lift} L${x + o + 28} ${580 - lift} L${x + o - 28} ${580 - lift} Z`, '#3a3340', 6);
  };
  let s = leg(60, Math.PI, true) + leg(250, 0, true);
  s += P('M12 350 C-86 346 -92 440 -66 500 C-30 478 -34 420 24 404 Z', '#d9cfae');
  s += P('M10 350 C20 285 120 296 170 318 C220 332 280 296 318 322 C350 350 342 430 300 448 C230 478 100 476 48 446 C14 424 4 388 10 350 Z', '#fbf8f2', 9);
  s += `<path d="M48 446 C100 476 230 478 300 448 C322 438 334 420 340 398 C280 446 110 450 30 410 C32 424 38 436 48 446 Z" fill="#37305a" opacity="0.14"/>`;
  s += leg(96, 0, false) + leg(292, Math.PI, false);
  s += P('M250 346 C262 260 282 190 330 150 L414 196 C380 240 352 300 336 380 C310 396 270 380 250 346 Z', '#fbf8f2', 9);
  s += P('M316 150 L318 76 L362 132 Z', '#fbf8f2') + P('M370 138 L408 72 L420 154 Z', '#fbf8f2');
  s += E(398, 196, 100, 76, '#fbf8f2', 9, INK, 'transform="rotate(22 398 196)"');
  s += E(466, 240, 52, 40, '#f3c9c4', 7, INK, 'transform="rotate(22 466 240)"') + E(476, 232, 6, 9, INK);
  const t = p.t || 0;
  const m = p.mood;
  const mane = P('M326 128 C268 140 246 210 246 330 C270 316 276 286 280 270 C286 292 296 300 300 300 C296 230 310 180 356 152 C378 164 392 156 396 140 C370 116 346 118 326 128 Z', '#d9cfae', 8);
  let f = '';
  if (m === 'rage') f += E(404, 206, 82, 58, '#ff4638', 0, INK, 'opacity="0.3"');
  if (m === 'grin') f += L('M360 184 Q380 154 402 184', 11) + L('M352 140 Q378 122 406 142', 12);
  else if (m === 'shock') f += C(384, 174, 23, '#fff', 6) + C(386, 175, 7, INK, 0) + L('M356 130 Q382 112 408 130', 12);
  else if (m === 'scared') f += C(384, 176, 27, '#fff', 6) + C(387, 178, 4.5, INK, 0) + L('M356 146 L408 126', 12);
  else if (m === 'rage') f += C(384, 178, 19, '#fff', 6) + C(390, 181, 8, INK, 0) + L('M352 136 L414 166', 17);
  else if (m === 'cry') f += L('M404 160 L368 176 L404 192', 10) + L('M356 146 L408 126', 12) + P('M382 194 C350 230 356 290 330 344 L368 344 C386 292 392 240 406 196 Z', '#7fd4ff', 5, '#2b7fc4');
  else if (m === 'sparkle') f += E(384, 174, 21, 27, INK) + C(391, 164, 9, '#fff', 0) + C(376, 185, 5, '#fff', 0) + L('M358 134 Q382 122 408 134', 11);
  else if (p.blink) f += L('M360 172 Q380 188 402 174', 9) + L('M356 138 L402 144', 12);
  else f += `<path d="M362 172 A18 19 0 0 0 398 176 Z" fill="${INK}"/>` + L('M356 170 L406 178', 9) + L(m === 'smug' ? 'M354 148 L404 128' : 'M356 138 L402 144', 12);
  if (p.chew != null) { const o = Math.abs(Math.sin(p.chew * 14)) * 9; f += L(`M444 ${268 + o * 0.3} Q464 ${278 + o} 482 ${270}`, 8) + L(`M470 ${276 + o} L540 ${262 + o * 2}`, 11, '#4fae45') + L(`M492 ${272 + o} L520 ${244 + o}`, 8, '#4fae45'); }
  else if (m === 'grin' || m === 'sparkle') f += P('M438 262 Q466 304 492 268 Z', '#fff', 7);
  else if (m === 'shock') f += E(462, 270, 14, 19, '#3a1d24', 5);
  else if (m === 'scared') f += L('M434 272 q10 -14 20 0 q10 14 20 0 q10 -14 20 0', 8);
  else if (m === 'rage') f += P('M434 256 L498 262 L490 292 L440 288 Z', '#fff', 7) + L('M438 273 L492 277 M456 258 L454 288 M476 260 L474 290', 5);
  else if (m === 'cry') f += P('M440 288 Q466 244 494 290 Q466 278 440 288 Z', '#3a1d24', 6);
  else if (m === 'smug') f += L('M442 270 Q464 282 486 262', 8);
  else f += L('M444 270 L480 274', 7);
  s += mane + f;
  if (p.sparkle) s += star(300, 90, 30 + Math.sin(t * 12) * 10) + star(470, 110, 22 + Math.cos(t * 10) * 8);
  if (p.emote) s += `<g transform="translate(150 -20)">${emotes(p.emote, p.et || 0)}</g>`;
  return s;
}

export function wrap(inner, W, H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-150 -150 700 750">${inner}</svg>`;
}
