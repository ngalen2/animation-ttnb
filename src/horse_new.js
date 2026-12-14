// Ba mẫu ngựa mới cùng kiểu với các nhân vật: đầu to, viền đậm, chân ở y=580, giữa x=200.
const INK = '#1b1a22', COAT = '#fbf8f2', MANE = '#e3c98f', PINK = '#f6c9c6', HOOF = '#4a4152';
const L = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const P = (d, fill, w = 8, c = INK) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C = (x, y, r, fill, w = 8, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const E = (x, y, rx, ry, fill, w = 0, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${w ? INK : 'none'}" stroke-width="${w}" ${extra}/>`;
const shade = (d) => `<path d="${d}" fill="#37305a" opacity="0.13"/>`;
const star = (x, y, r) => P(`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`, '#ffe14a', 5);

function eye(x, y, side, p) {
  if (p.mood === 'grin') return L(`M${x - 18} ${y + 6} Q${x} ${y - 18} ${x + 18} ${y + 6}`, 9);
  if (p.blink) return L(`M${x - 18} ${y} Q${x} ${y + 13} ${x + 18} ${y}`, 8);
  let s = `<path d="M${x - 18} ${y} A18 19 0 0 0 ${x + 18} ${y} Z" fill="${INK}"/>` + C(x + 6, y + 7, 4.5, '#fff', 0);
  s += L(`M${x - 24} ${y - 1} L${x + 24} ${y - 1}`, 9);
  const raise = p.mood === 'smug' && side > 0;
  s += L(`M${x - 22} ${y - (raise ? 40 : 30)} L${x + 22} ${y - (raise ? 52 : 30)}`, 12);
  return s;
}
function mouth(x, y, p) {
  if (p.chew != null) { const o = Math.abs(Math.sin(p.chew * 14)) * 8; return L(`M${x - 22} ${y} Q${x} ${y + 10 + o} ${x + 22} ${y - 2}`, 7) + L(`M${x + 10} ${y + 4 + o} L${x + 80} ${y - 14 + o * 2}`, 10, '#4fae45') + L(`M${x + 40} ${y - 2 + o} L${x + 62} ${y - 28 + o}`, 7, '#4fae45'); }
  if (p.mood === 'grin') return P(`M${x - 34} ${y - 10} Q${x} ${y + 38} ${x + 34} ${y - 10} Z`, '#fff', 7);
  if (p.mood === 'smug') return L(`M${x - 22} ${y + 3} Q${x + 4} ${y + 10} ${x + 28} ${y - 10}`, 8);
  return L(`M${x - 18} ${y} L${x + 18} ${y}`, 8);
}
// đầu nhìn thẳng, tâm (x, y)
function frontHead(x, y, p) {
  const at = (a, b) => `${x + a} ${y + b}`;
  let s = '';
  // bờm phía sau
  s += P(`M${at(-70, -112)} C${at(-168, -92)} ${at(-150, -12)} ${at(-160, 30)} C${at(-164, 62)} ${at(-188, 76)} ${at(-196, 84)} C${at(-156, 100)} ${at(-122, 82)} ${at(-112, 62)} C${at(-112, 92)} ${at(-124, 112)} ${at(-134, 122)} C${at(-84, 122)} ${at(-62, 70)} ${at(-66, 30)} Z`, MANE);
  // tai
  s += P(`M${at(-98, -72)} Q${at(-112, -160)} ${at(-72, -190)} Q${at(-34, -154)} ${at(-34, -106)} Z`, COAT) + P(`M${at(-82, -102)} Q${at(-90, -146)} ${at(-70, -164)} Q${at(-52, -142)} ${at(-52, -112)} Z`, PINK, 0, 'none');
  s += P(`M${at(98, -72)} Q${at(112, -160)} ${at(72, -190)} Q${at(34, -154)} ${at(34, -106)} Z`, COAT) + P(`M${at(82, -102)} Q${at(90, -146)} ${at(70, -164)} Q${at(52, -142)} ${at(52, -112)} Z`, PINK, 0, 'none');
  // mặt
  s += P(`M${at(0, -128)} C${at(86, -128)} ${at(124, -68)} ${at(116, 6)} C${at(112, 52)} ${at(100, 70)} ${at(100, 86)} C${at(100, 142)} ${at(58, 164)} ${at(0, 164)} C${at(-58, 164)} ${at(-100, 142)} ${at(-100, 86)} C${at(-100, 70)} ${at(-112, 52)} ${at(-116, 6)} C${at(-124, -68)} ${at(-86, -128)} ${at(0, -128)} Z`, COAT, 9);
  s += shade(`M${at(78, -98)} C${at(122, -44)} ${at(106, 36)} ${at(94, 76)} C${at(96, 132)} ${at(48, 158)} ${at(4, 158)} C${at(66, 140)} ${at(84, 110)} ${at(80, 78)} C${at(90, 34)} ${at(102, -36)} ${at(78, -98)} Z`);
  // mõm
  s += E(x, y + 100, 86, 56, PINK, 8) + E(x - 32, y + 84, 9, 14, INK, 0, `transform="rotate(18 ${x - 32} ${y + 84})"`) + E(x + 32, y + 84, 9, 14, INK, 0, `transform="rotate(-18 ${x + 32} ${y + 84})"`);
  s += mouth(x, y + 124, p);
  s += eye(x - 50, y - 2, -1, p) + eye(x + 50, y - 2, 1, p);
  // mái
  s += P(`M${at(-58, -112)} C${at(-40, -166)} ${at(44, -172)} ${at(70, -134)} C${at(50, -136)} ${at(42, -128)} ${at(38, -118)} C${at(58, -106)} ${at(66, -90)} ${at(66, -70)} C${at(42, -90)} ${at(24, -92)} ${at(14, -90)} C${at(20, -76)} ${at(16, -62)} ${at(8, -52)} C${at(-6, -86)} ${at(-34, -92)} ${at(-58, -112)} Z`, MANE);
  return s;
}
const leg = (x, top, o, lift, fill) => P(`M${x - 19} ${top} L${x + 19} ${top} L${x + 17 + o} ${556 - lift} L${x - 17 + o} ${556 - lift} Z`, fill) + P(`M${x - 19 + o} ${550 - lift} L${x + 19 + o} ${550 - lift} L${x + 25 + o} ${580 - lift} L${x - 25 + o} ${580 - lift} Z`, HOOF, 7);
function legs(xs, top, p, far) {
  return xs.map(([x, ph]) => { const w = p.walk; return leg(x, top, w == null ? 0 : Math.sin(w + ph) * 36, w == null ? 0 : Math.max(0, Math.cos(w + ph)) * 24, far ? '#dcd8e4' : COAT); }).join('');
}
const sparkles = (p, a) => (p.sparkle ? a.map(([x, y, r], i) => star(x, y, r + Math.sin((p.t || 0) * 11 + i * 2) * 7)).join('') : '');

// A: đứng bốn chân, đầu to quay ra nhìn thẳng
export function horseA(p = {}) {
  let s = P('M20 380 C-64 360 -96 430 -76 520 C-56 500 -44 498 -34 506 C-32 470 -14 448 36 430 Z', MANE);
  s += legs([[62, 3.14], [222, 0]], 430, p, true);
  s += P('M14 404 C14 352 70 340 132 354 C200 368 262 340 308 372 C350 404 346 484 290 502 C220 524 100 522 52 496 C20 478 14 440 14 404 Z', COAT, 9);
  s += shade('M52 496 C100 522 220 524 290 502 C320 492 336 470 340 446 C300 500 120 510 40 466 C42 478 46 488 52 496 Z');
  s += legs([[104, 0], [272, 3.14]], 466, p, false);
  s += frontHead(266, 262, p);
  return s + sparkles(p, [[70, 150, 32], [440, 120, 24]]);
}

// B: đứng hai chân như ứng viên đi phỏng vấn, thắt cà vạt, cầm hồ sơ sạch
export function horseB(p = {}) {
  let s = P('M246 420 C330 404 372 460 346 536 C332 514 318 510 304 514 C308 482 288 466 244 456 Z', MANE);
  for (const side of [-1, 1]) {
    const w = p.walk, ph = side < 0 ? 0 : 3.14;
    const fx = 200 + side * 42 + (w == null ? 0 : Math.sin(w + ph) * 44), fy = 562 - (w == null ? 0 : Math.max(0, Math.cos(w + ph)) * 28);
    s += L(`M${200 + side * 28} 450 Q${(200 + side * 28 + fx) / 2 + side * 6} 508 ${fx} ${fy}`, 20);
    s += P(`M${fx - 18} ${fy - 8} L${fx + 18} ${fy - 8} L${fx + 26} ${fy + 20} L${fx - 26} ${fy + 20} Z`, HOOF, 7);
  }
  s += L('M154 360 L112 422 L116 468', 18) + P('M98 458 L132 456 L138 486 L96 488 Z', HOOF, 7);
  s += P('M150 336 C126 380 124 440 140 464 C180 482 220 482 260 464 C276 440 274 380 250 336 Z', COAT, 9);
  s += P('M164 338 L200 366 L236 338 L226 326 L174 326 Z', '#dbe7ff', 6) + P('M188 366 L212 366 L224 430 L200 454 L176 430 Z', '#d9453a', 6);
  s += frontHead(200, 196, p);
  s += L('M246 360 L292 408 L276 444', 18);
  s += `<g transform="rotate(8 322 420)">` + P('M276 368 L368 368 L368 486 L276 486 Z', '#fff7da', 7) + L('M292 392 L352 392 M292 412 L340 412', 6) + L('M296 448 L314 466 L350 428', 13, '#2fa34f') + '</g>';
  s += P('M262 434 L292 432 L296 462 L260 464 Z', HOOF, 7);
  return s + sparkles(p, [[30, 100, 32], [380, 150, 24]]);
}

// C: nhìn nghiêng, mặt dài, liếc đểu
export function horseC(p = {}) {
  let s = P('M26 386 C-60 356 -100 436 -70 522 C-52 500 -40 496 -28 504 C-26 466 -10 446 40 434 Z', MANE);
  s += legs([[66, 3.14], [216, 0]], 440, p, true);
  s += P('M18 412 C18 362 72 350 130 362 C186 372 216 360 238 336 L318 398 C336 448 320 492 276 504 C214 522 102 520 56 496 C26 478 18 446 18 412 Z', COAT, 9);
  s += legs([[108, 0], [266, 3.14]], 470, p, false);
  s += P('M214 372 C220 296 236 232 270 190 L352 268 C330 306 326 352 330 408 C296 428 244 412 214 372 Z', COAT, 9);
  s += `<path d="M224 366 C250 380 296 392 322 388 L318 424 C290 436 240 424 212 392 Z" fill="${COAT}"/>`;
  s += P('M262 138 Q250 70 288 38 Q322 72 316 128 Z', COAT) + P('M318 130 Q332 62 378 46 Q392 92 362 150 Z', COAT);
  s += P('M268 130 C312 100 372 122 396 166 C420 200 466 220 500 246 C536 276 524 338 478 346 C440 352 408 330 380 312 C344 300 296 308 264 276 C226 236 228 164 268 130 Z', COAT, 9);
  s += P('M444 232 C500 230 536 272 522 314 C510 350 458 352 432 330 C406 306 406 252 444 232 Z', PINK, 8) + E(492, 272, 8, 13, INK, 0, 'transform="rotate(-28 492 272)"');
  s += mouth(466, 320, p);
  s += eye(346, 208, 1, p);
  s += P('M280 124 C214 126 188 200 192 276 C180 296 168 306 156 310 C180 330 206 328 222 316 C222 342 214 360 204 372 C248 372 270 330 266 288 C238 240 240 184 280 152 C304 164 334 164 348 150 C334 128 308 122 280 124 Z', MANE);
  return s + sparkles(p, [[140, 150, 32], [470, 130, 24]]);
}
