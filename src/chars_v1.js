// Nhân vật 2D vẽ bằng SVG: đầu tròn to, mặt tỉnh bơ, tay chân nét mảnh. Gốc: chân ở y=580, giữa x=200.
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
};

function face(p, k) {
  const { mood = 'flat', talk = 0, look = 0, blink = false } = p;
  const dx = look * 34;
  const ey = 212;
  let s = '';
  const xs = [155 + dx, 245 + dx];
  xs.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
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
  if (k !== 'mon' && k !== 'bg' && k !== 'nk') s += E(122 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"') + E(278 + dx, 250, 18, 10, '#ff8f9e', 0, INK, 'opacity="0.35"');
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
    s += P('M70 190 C62 120 98 92 112 110 C98 140 100 165 96 196 Z', '#2b2440') + P('M330 190 C338 120 302 92 288 110 C302 140 300 165 304 196 Z', '#2b2440');
    s += P(`M96 246 C110 240 150 288 ${200 + dx} 292 C250 288 290 240 304 246 C318 330 262 376 232 356 C225 392 176 392 168 356 C138 376 82 330 96 246 Z`, '#2b2440');
    s += L(`M${176 + dx} 318 Q${200 + dx} ${p.talk > 0.05 ? 336 : 322} ${224 + dx} 318`, 7, '#efe2cf');
  }
  if (k === 'mon') s += P(`M${165 + dx} 262 L${180 + dx} 292 L${194 + dx} 264 Z`, '#fff', 5) + P(`M${208 + dx} 264 L${222 + dx} 292 L${236 + dx} 262 Z`, '#fff', 5);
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
    const sx = 200 + side * 48, sy = 352;
    const ex = sx + side * Math.sin(rad(a)) * 72, ey = sy + Math.cos(rad(a)) * 72;
    const hx = ex + side * Math.sin(rad(a + e)) * 68, hy = ey + Math.cos(rad(a + e)) * 68;
    let t = L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, 16);
    t += L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, 36) + L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, 24, kit.top);
    return { t, hx, hy };
  };
  const La = arm(-1, aL, eL), Ra = arm(1, aR, eR);
  if (k === 'nk') behind += L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 24) + L('M232 440 C330 470 372 420 348 372 C336 350 312 364 326 384', 12, '#c98a4b');
  s += La.t;
  // thân
  if (k === 'bg') {
    s += P('M160 326 C96 360 96 462 140 478 C175 492 225 492 260 478 C304 462 304 360 240 326 Z', '#f7a8b4');
    s += P('M160 326 C112 354 106 440 134 466 L174 470 C158 420 160 370 182 330 Z', kit.top) + P('M240 326 C288 354 294 440 266 466 L226 470 C242 420 240 370 218 330 Z', kit.top);
    s += C(200, 436, 6, INK, 0);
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
  } else {
    s += P('M158 324 L242 324 L254 442 Q200 458 146 442 Z', kit.top);
    s += `<path d="M232 328 L242 324 L254 442 Q240 447 224 449 Z" fill="${kit.top2}"/>`;
    if (k === 'hr') {
      s += P('M174 322 L200 392 L226 322 Z', '#fff', 6);
      s += L('M176 326 L200 402 L224 326', 7, '#e2483b') + P('M182 396 L218 396 L218 440 L182 440 Z', '#ffd23f', 5) + L('M190 412 L210 412 M190 424 L204 424', 4);
    }
    if (k === 'nk') {
      s += P('M144 428 Q200 446 256 428 L266 486 L240 472 L222 494 L200 474 L178 494 L160 472 L134 486 Z', '#f2c230', 7);
      s += L('M172 444 L178 468 M200 448 L200 470 M228 444 L222 468', 9, '#7a4a22');
      s += P('M156 320 Q200 350 244 320 L236 346 Q218 356 212 352 L226 404 L196 360 Q172 356 164 346 Z', '#e2483b', 7);
    }
    if (k === 'mon') s += P('M146 430 L254 430 L260 486 L232 466 L214 492 L196 468 L174 490 L160 466 L140 482 Z', '#d8a23a', 7);
  }
  s += Ra.t;
  const hand = (h) => C(h.hx, h.hy, 17, k === 'nk' ? '#f6dcb2' : kit.head, 7);
  let held = '';
  if (p.staff != null) {
    const g = `<g transform="translate(${Ra.hx} ${Ra.hy}) rotate(${p.staff})">` + L('M0 120 L0 -270', 30) + L('M0 120 L0 -270', 18, '#d9453a') + L('M0 -270 L0 -214 M0 64 L0 120', 22, '#ffd23f') + '</g>';
    held += g;
  }
  if (p.cup) held += `<g transform="translate(${Ra.hx} ${Ra.hy - 18})">` + P('M-34 -44 L34 -44 L22 24 L-22 24 Z', '#bff0ff', 7) + L('M-24 -24 L24 -24', 6, '#fff') + '</g>';
  s += held + hand(La) + hand(Ra);
  const head = `<g transform="rotate(${p.tilt || 0} 200 320)">${headGroup(k, p)}</g>`;
  return `<g transform="rotate(${p.lean || 0} 200 570)">${behind}${s}${head}</g>`;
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
  s += `<path d="M362 172 A18 19 0 0 0 398 176 Z" fill="${INK}"/>` + L('M356 170 L406 178', 9) + L('M356 138 L402 144', 12);
  s += L('M444 270 L480 274', 7);
  s += P('M326 128 C268 140 246 210 246 330 C270 316 276 286 280 270 C286 292 296 300 300 300 C296 230 310 180 356 152 C378 164 392 156 396 140 C370 116 346 118 326 128 Z', '#d9cfae', 8);
  return s;
}

export function wrap(inner, W, H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-150 -150 700 750">${inner}</svg>`;
}
