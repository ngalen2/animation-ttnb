// Nhân vật 2D vẽ bằng SVG: đầu tròn to, mặt tỉnh bơ, tay chân nét mảnh. Gốc: chân ở y=580, giữa x=200.
import { LOGO, LOGO_RATIO } from './logo.js';
const INK = '#1b1a22';
const rad = (d) => (d * Math.PI) / 180;
const L = (d, w, c = INK, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const P = (d, fill, w = 8, c = INK) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C = (x, y, r, fill, w = 8, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const E = (x, y, rx, ry, fill, w = 0, c = INK, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${extra}/>`;

const KIT = {
  hr: { head: '#fbf8f2', top: '#ffffff', top2: '#dbe3ee', legs: INK },
  dt: { head: '#fbf3e4', top: '#f0a22e', top2: '#cf7f17', robe: true },
  nk: { head: '#c98a4b', top: '#f2c230', top2: '#d99a12', face: '#f6dcb2' },
  bg: { head: '#f7a8b4', top: '#2f7f76', top2: '#22615a' },
  st: { head: '#edd3b2', top: '#4f8250', top2: '#3b6440', robe: true },
  mon: { head: '#79b85a', top: '#8a5b34', top2: '#6a4022' },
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
        s += P(`M${x + side * 12} ${ey + 12} C${x + side * 60 + w} ${ey + 40} ${x + side * 52 - w} ${ey + 100} ${x + side * 70 + w} ${ey + 150} L${x + side * 36 + w} ${ey + 150} C${x + side * 26 - w} ${ey + 90} ${x + side * 24 + w} ${ey + 50} ${x - side * 2} ${ey + 18} Z`, '#7fd4ff', 5, '#2b7fc4');
        s += L(`M${x - 26} ${168 - side * 12} L${x + 26} ${168 + side * 12}`, 12);
      }
      if (mood === 'rage') s += C(x, ey + 3, 21, '#fff', 6) + C(x - side * 5, ey + 7, 8, INK, 0) + L(`M${x - 30} ${176 + side * 25} L${x + 30} ${176 - side * 25}`, 18);
      if (mood === 'grin') s += L(`M${x - 20} ${ey + 7} Q${x} ${ey - 20} ${x + 20} ${ey + 7}`, 11) + L(`M${x - 24} 166 Q${x} 150 ${x + 24} 166`, 11);
      if (mood === 'sparkle') s += E(x, ey, 22, 28, INK) + C(x + 7, ey - 10, 9, '#fff', 0) + C(x - 8, ey + 10, 5, '#fff', 0) + L(`M${x - 24} 164 Q${x} 154 ${x + 24} 164`, 10);
    });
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
    if (k === 'st' && mood === 'flat' && !blink) {
      s += C(x, ey + 2, 21, '#fff', 6) + C(x - side * 3, ey + 4, 9, INK, 0) + C(x - side * 3 + 3, ey, 3, '#fff', 0);
      s += L(`M${x - 28} ${167 + side * 7} Q${x} ${154} ${x + 28} ${167 - side * 7}`, 16, '#231d2a');
      return;
    }
    if (mood === 'shock') {
      s += C(x, ey, 25, '#fff', 6) + C(x + look * 4, ey, 8, INK, 0);
    } else if (mood === 'calm' || blink) {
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
  if (v === 3) {
    const lift3 = (talk || 0) * 7;
    let t = P('M70 196 C86 230 118 246 150 240 C168 230 188 238 200 244 C212 238 232 230 250 240 C282 246 314 230 330 196 C356 236 350 276 328 290 C350 318 328 350 300 348 C310 376 276 398 252 384 C244 410 212 414 200 396 C188 414 156 410 148 384 C124 398 90 376 100 348 C72 350 50 318 72 290 C50 276 44 236 70 196 Z', '#231d2a');
    t += P(`M${200 + dx} ${248 - lift3} C${178 + dx} ${230 - lift3} ${140 + dx} 244 ${128 + dx} 296 C${150 + dx} 312 ${184 + dx} ${306 - lift3} ${200 + dx} ${290 - lift3} C${216 + dx} ${306 - lift3} ${250 + dx} 312 ${272 + dx} 296 C${260 + dx} 244 ${222 + dx} ${230 - lift3} ${200 + dx} ${248 - lift3} Z`, '#37303f');
    for (const d of ['M112 296 q-6 22 14 30', 'M150 332 q-4 26 18 36', 'M200 326 q-10 28 4 50', 'M250 332 q4 26 -18 36', 'M288 296 q6 22 -14 30']) t += L(d, 7, '#52495f');
    return `<g transform="translate(0 240) scale(1 0.8) translate(0 -240)">${t}</g>`;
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
  s += C(200, 200, 132, kit.head, 9);
  // khối sáng tối mềm một bên đầu
  s += `<path d="M292 106 C345 165 345 250 290 297 C260 322 215 336 180 328 C260 312 305 255 305 200 C305 165 302 135 292 106 Z" fill="#37305a" opacity="0.14"/>`;
  s += `<ellipse cx="142" cy="130" rx="36" ry="22" fill="#fff" opacity="0.4" transform="rotate(-32 142 130)"/>`;
  if (back) {
    if (k === 'hr') s += P('M68 205 C60 40 340 40 332 205 C336 270 310 310 262 316 C230 300 170 300 138 316 C90 310 64 270 68 205 Z', '#3b2a24');
    return s;
  }
  if (k === 'nk') s += `<path d="M${112 + dx} 190 C${105 + dx} 130 ${180 + dx} 130 ${200 + dx} 170 C${220 + dx} 130 ${295 + dx} 130 ${288 + dx} 190 C${310 + dx} 270 ${255 + dx} 318 ${200 + dx} 318 C${145 + dx} 318 ${90 + dx} 270 ${112 + dx} 190 Z" fill="${kit.face}"/>`;
  s += face(p, k);
  if (k !== 'mon' && k !== 'bg' && k !== 'nk' && k !== 'st') s += E(122 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"') + E(278 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"');
  // phụ kiện trên
  if (k === 'hr') {
    s += P('M70 196 C56 52 190 52 232 74 C300 78 346 130 330 200 C300 150 262 136 232 112 C190 150 110 148 70 196 Z', '#3b2a24');
    s += C(155 + dx, 212, 36, 'none', 7) + C(245 + dx, 212, 36, 'none', 7) + L(`M${191 + dx} 208 L${209 + dx} 208`, 7);
  }
  if (k === 'dt') {
    s += P('M82 126 L96 46 L140 76 L200 4 L260 76 L304 46 L318 126 C260 100 140 100 82 126 Z', '#ffcb3d');
    s += C(200, 66, 17, '#e2483b', 6) + C(122, 92, 10, '#2fa39a', 5) + C(278, 92, 10, '#2fa39a', 5);
    s += P('M82 126 C140 100 260 100 318 126 L312 146 C250 124 150 124 88 146 Z', '#d9453a', 7);
  }
  if (k === 'nk') {
    s += L('M76 142 C140 96 260 96 324 142', 26) + L('M76 142 C140 96 260 96 324 142', 14, '#ffd23f') + C(200, 108, 17, '#e2483b', 6);
    s += L('M186 70 Q178 36 204 18 M208 72 Q226 50 246 52', 10, '#7a4a22');
  }
  if (k === 'st') {
    for (const side of [-1, 1]) {
      const pts = [[112, 102, 24], [132, 130, 27], [140, 166, 28], [138, 202, 27], [128, 232, 23]];
      for (const [ox, y, rr] of pts) s += C(200 + side * ox, y, rr, '#231d2a', 7);
      for (const [ox, y] of pts) s += L(`M${200 + side * ox - 8} ${y} q8 -12 16 -2 q2 10 -8 9`, 5, '#52495f');
      s += C(200 + side * 138, 262, 14, 'none', 12) + C(200 + side * 138, 262, 14, 'none', 5, '#dfe3e8');
    }
    s += stBeard(p.beard || 3, dx, p.talk);
    s += P('M82 134 C92 92 140 66 200 64 C260 66 308 92 318 134 C280 112 240 108 200 108 C160 108 120 112 82 134 Z', '#231d2a', 7);
    s += P('M74 132 C100 100 140 90 176 84 C146 92 122 70 132 44 C146 14 192 22 198 56 L200 64 L202 56 C208 22 254 14 268 44 C278 70 254 92 224 84 C260 90 300 100 326 132 C286 112 244 108 200 108 C156 108 114 112 74 132 Z', '#e4e8ee', 8);
    s += L('M176 66 C184 40 150 30 142 52 C140 70 164 72 164 58', 7) + L('M224 66 C216 40 250 30 258 52 C260 70 236 72 236 58', 7) + L('M100 118 C140 98 260 98 300 118', 5, '#9aa3b0');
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
      s += L(`M${200 + side * 24} 436 Q${(200 + side * 24 + fx) / 2 + side * 6} 505 ${fx} ${fy}`, 17);
      s += E(fx + side * 10, fy + 5, 27, 14, k === 'bg' ? '#5a3a2c' : '#2a2833', 6);
    }
  }
  const arm = (side, a, e) => {
    const sx = 200 + side * (k === 'hr' ? 54 : 48), sy = 352;
    const ex = sx + side * Math.sin(rad(a)) * 72, ey = sy + Math.cos(rad(a)) * 72;
    const hx = ex + side * Math.sin(rad(a + e)) * 68, hy = ey + Math.cos(rad(a + e)) * 68;
    let t = L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, 16);
    t += L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, 36) + L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, 24, kit.top);
    if (k === 'st') t += P(`M${sx} ${sy - 18} L${ex + side * 18} ${ey - 14} L${ex + side * 14} ${ey + 44} Q${ex - side * 14} ${ey + 34} ${sx + side * 2} ${sy + 34} Z`, kit.top, 7);
    return { t, hx, hy };
  };
  const La = arm(-1, aL, eL), Ra = arm(1, aR, eR);
  if (k === 'nk') behind += L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 24) + L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 12, '#c98a4b');
  if (k === 'st' && p.gear !== false) {
    const pole = 'M-46 306 L452 378';
    behind += L(pole, 22) + L(pole, 11, '#4a3326');
    behind += P('M-104 292 C-62 268 -14 272 26 300 L22 332 C-22 326 -68 318 -104 292 Z', '#d3d9e0', 8) + L('M-80 292 C-44 290 -8 300 18 314', 5, '#9aa3b0');
    behind += C(-18, 342, 13, 'none', 10) + C(-18, 342, 13, 'none', 4, '#d3d9e0') + C(-18, 370, 13, 'none', 10) + C(-18, 370, 13, 'none', 4, '#d3d9e0');
    behind += P('M44 316 C20 350 34 392 24 420 C52 404 58 388 62 412 C80 384 76 346 72 320 Z', '#231d2a', 6) + L('M38 310 L46 338 M52 312 L60 340 M44 340 L34 440 M62 340 L72 428', 9, '#d63a31');
    behind += P('M452 346 C500 346 520 410 470 432 C490 398 482 372 446 364 Z', '#6b5648', 8);
  }
  s += La.t;
  // thân
  if (k === 'bg') {
    s += P('M160 326 C96 360 96 462 140 478 C175 492 225 492 260 478 C304 462 304 360 240 326 Z', '#f7a8b4');
    s += P('M160 326 C112 354 106 440 134 466 L174 470 C158 420 160 370 182 330 Z', kit.top) + P('M240 326 C288 354 294 440 266 466 L226 470 C242 420 240 370 218 330 Z', kit.top);
    s += C(200, 436, 6, INK, 0);
  } else if (k === 'st') {
    // váy vàng nhạt, áo xanh, khoác vai tím, đai nâu, chuỗi hạt đen
    s += P('M150 430 L250 430 L284 538 Q200 560 116 538 Z', '#e3cb94');
    s += L('M178 470 L170 540 M222 470 L230 540', 5, '#b99d66');
    for (const side of [-1, 1]) {
      const X = (x) => 200 + side * x;
      s += P(`M${X(0)} 324 L${X(48)} 324 L${X(60)} 446 L${X(92)} 530 Q${X(66)} 540 ${X(44)} 538 L${X(22)} 446 L${X(0)} 446 Z`, kit.top, 7);
    }
    s += P('M140 436 Q200 450 260 436 L262 462 Q200 478 138 462 Z', '#a5705a', 6);
    s += P('M196 458 L180 508 L198 510 L206 464 Z', '#a5705a', 5) + P('M208 458 L222 504 L238 498 L220 456 Z', '#a5705a', 5);
  } else if (kit.robe) {
    const hem = p.sit ? 480 : 540;
    s += P(`M158 324 L242 324 L288 ${hem} Q200 ${hem + 22} 112 ${hem} Z`, kit.top);
    s += `<path d="M232 330 L242 324 L288 ${hem} Q262 ${hem + 8} 244 ${hem + 9} Z" fill="${kit.top2}" opacity="0.8"/>`;
    if (k === 'dt') {
      s += P('M164 326 L192 324 L264 520 L214 532 Z', '#d9453a', 7);
      s += L('M180 372 L212 362 M196 420 L230 408 M214 470 L248 458', 6, '#ffcb3d');
    }
    if (k === 'st') {
      for (const [x, y] of [[152, 344], [162, 374], [180, 396], [204, 404], [228, 394], [244, 372], [252, 344]]) s += C(x, y, 16, '#b9794a', 6);
      s += P('M128 462 L272 462 L274 488 L126 488 Z', '#2b2440', 6);
    }
  } else if (k === 'hr') {
    // sơ mi trắng, logo hoa Viễn Chí Bảo bên ngực, dây đeo thẻ xanh nước biển
    s += P('M154 324 L246 324 L260 442 Q200 458 140 442 Z', kit.top);
    s += `<path d="M236 328 L246 324 L260 442 Q246 447 232 449 Z" fill="${kit.top2}"/>`;
    if (!p.back) {
    s += P('M178 322 L199 346 L181 358 Z', '#ffffff', 5) + P('M220 322 L199 346 L217 358 Z', '#ffffff', 5);
    s += `<image href="${LOGO}" x="208" y="360" width="35" height="${35 * LOGO_RATIO}"/>`;
    s += L('M182 330 L197 400 L212 330', 9, '#0a72c4');
    s += P('M180 396 L214 396 L214 442 L180 442 Z', '#0a72c4', 5) + P('M185 406 L209 406 L209 437 L185 437 Z', '#ffffff', 0, 'none') + C(197, 415, 5, '#9fc9ea', 0, 'none') + L('M190 426 L204 426 M192 433 L202 433', 3, '#0a72c4');
    }
  } else {
    s += P('M158 324 L242 324 L254 442 Q200 458 146 442 Z', kit.top);
    s += `<path d="M232 328 L242 324 L254 442 Q240 447 224 449 Z" fill="${kit.top2}"/>`;
    if (k === 'nk') {
      s += P('M144 428 Q200 446 256 428 L266 486 L240 472 L222 494 L200 474 L178 494 L160 472 L134 486 Z', '#f2c230', 7);
      s += L('M172 444 L178 468 M200 448 L200 470 M228 444 L222 468', 9, '#7a4a22');
      s += P('M156 320 Q200 350 244 320 L236 346 Q218 356 212 352 L226 404 L196 360 Q172 356 164 346 Z', '#e2483b', 7);
    }
    if (k === 'mon') s += P('M146 430 L254 430 L260 486 L232 466 L214 492 L196 468 L174 490 L160 466 L140 482 Z', '#d8a23a', 7);
  }
  s += Ra.t;
  if (k === 'st') {
    for (const side of [-1, 1]) {
      const X = (x) => 200 + side * x;
      s += P(`M${X(22)} 318 L${X(70)} 322 C${X(112)} 330 ${X(134)} 360 ${X(136)} 404 Q${X(104)} 398 ${X(76)} 408 L${X(68)} 448 L${X(30)} 452 Z`, '#a2429f', 8);
      s += L(`M${X(56)} 340 Q${X(98)} 356 ${X(112)} 388`, 5, '#7c2f7a');
    }
    for (const [x, y] of [[154, 350], [146, 384], [144, 418], [150, 452], [166, 480], [190, 496], [220, 495], [244, 478], [257, 448], [259, 414], [255, 380], [246, 350]]) s += C(x, y, 20, '#1d1a24', 5) + C(x - 6, y - 7, 5, '#c9c5d8', 0);
  }
  const hand = (h) => C(h.hx, h.hy, 17, k === 'nk' ? '#f6dcb2' : kit.head, 7);
  let held = '';
  if (p.staff != null) {
    const g = `<g transform="translate(${Ra.hx} ${Ra.hy}) rotate(${p.staff})">` + L('M0 120 L0 -270', 30) + L('M0 120 L0 -270', 18, '#d9453a') + L('M0 -270 L0 -214 M0 64 L0 120', 22, '#ffd23f') + '</g>';
    held += g;
  }
  if (p.cup) held += `<g transform="translate(${Ra.hx} ${Ra.hy - 18})">` + P('M-34 -44 L34 -44 L22 24 L-22 24 Z', '#bff0ff', 7) + L('M-24 -24 L24 -24', 6, '#fff') + '</g>';
  if (k === 'st' && p.gear !== false) {
    held += P('M370 372 C412 362 456 398 450 442 C442 488 372 492 350 460 C332 428 344 386 370 372 Z', '#f08a26');
    held += P('M356 372 L382 352 L398 372 L420 360 L414 384 Q386 394 366 386 Z', '#f08a26', 6) + L('M366 380 Q388 390 412 378', 9, '#d63a31');
    held += P('M416 370 C446 384 456 420 450 452 C438 430 424 428 420 446 C408 420 404 392 416 370 Z', '#231d2a', 5);
    held += L('M388 384 L372 520 M400 384 L408 512', 7, '#d63a31') + L('M372 410 q24 34 66 22', 5, '#b8601a');
  }
  s += held + hand(La) + hand(Ra);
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
