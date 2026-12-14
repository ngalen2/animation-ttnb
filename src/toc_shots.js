
// ---------- các cú máy 3D của đoạn Tốc ----------
const SH3 = {};
// khung hình khoá: [[giây, [yaw, dist, h, lx, ly, lz, fov]], ...] — nội suy mượt giữa các khoá
const kf = (keys, k) => {
  if (k <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i], q = ease((k - a) / (b - a)); return A.map((v, j) => v + (B[j] - v) * q); }
  return keys[keys.length - 1][1];
};
const addShot = (id, set, keys, cast, o = {}) => {
  const [a, b] = o.win || SHT[id]; const sh = { id, t: a, len: b - a, set, cam: keys[0][1], to: keys[keys.length - 1][1], camf: (k) => kf(keys, k), cast, ...o };
  SH3[id] = sh; SHOTS.push(sh);
};
const proj = (x, y, z) => { const v = V3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const FOLD = { hold: 'redfolder', aL: 28, aR: 28, eL: -98, eR: -98 };
const TEAM = (V, x, st, sc = 1) => ({
  nk: c(x - 0.2, -1.3, { mood: 'grin', walk: V * 9, aL: 55 + sin(V * 9) * 25, aR: 55 - sin(V * 9) * 25, et: V }, { s: 0.8 * sc, y: hop(V, 9, 0.04) }),
  horse: c(x - 0.4, 1.35, { mood: 'flat', walk: V * 9, t: V }, { s: 0.78 * sc }),
  dt: c(x - 0.9, 0.0, { mood: 'calm', walk: V * 9, ...PRAY }, { s: 0.78 * sc }),
  bg: c(x - 1.4, -1.2, { mood: 'happy', walk: V * 9, aL: 30, aR: 30 }, { s: 0.78 * sc, y: hop(V, 9, 0.04) }),
  st: c(x + 1.3, 0.1, { mood: 'happy', walk: V * 9, ...st }, { s: 0.95 * sc, y: hop(V, 9, 0.03) }),
});
const stRaise = (k) => { const q = ease(cl((k - 0.9) / 0.7)); return { hold: 'redfolder', aL: 95 - 67 * q, aR: 95 - 67 * q, eL: -60 - 38 * q, eR: -60 - 38 * q }; };

// S082 — đường: trung cảnh, Sa Tăng giơ bìa đỏ rồi ôm vào người; máy đẩy chậm vào bìa
addShot('S082', 'road', [[0, [74, 10.5, 0.7, 0.0, 1.2, 0.3, 48]], [2.4, [70, 7.0, 0.4, 0.5, 1.35, 0.1, 42]]],
  (k, u, V) => TEAM(V, -1.2 + k * 0.5, stRaise(k)));

// S083 — mây bay tới cửa công ty khách, phanh, đồng hồ to SỚM 3 TIẾNG
const nkX = (k) => -7.5 + 6.6 * ease(cl(k / 1.45));
const nkLand = (k) => 0.95 - 0.7 * ease(cl((k - 1.2) / 0.3)) + 0.12 * Math.exp(-Math.max(0, k - 1.5) * 7) * Math.abs(sin((k - 1.5) * 14));
addShot('S083', 'gate', [[0, [-24, 11.5, 0.8, -5.0, 2.0, 0, 50]], [1.4, [-8, 10.8, 0.6, -1.4, 2.1, 0, 49]], [2.6, [4, 10.2, 0.6, 0.2, 2.2, 0, 48]]],
  (k, u, V) => ({ nk: c(nkX(k), 0.4, { mood: k > 1.45 ? 'happy' : 'grin', ...HIPS, lean: k > 1.45 ? 0 : 14, emote: k > 1.45 ? ['sparkle'] : ['wind'], et: V }, { y: nkLand(k), s: 0.95, noShadow: k < 1.4 }) }),
  { props: (S, k, V) => {
      place(S, 'cloud', nkX(k), nkLand(k) + 0.02, 0.4, 1.5);
      const fx = 4.5 - 9 * ease(cl((k - 0.25) / 0.9)); if (k > 0.2 && k < 1.2) place(S, 'fgcloud', fx, 3.2, 5.5, 0.9);
      const q = cl((V - wd('s2', 7)) / 0.3); if (q > 0) { const g2 = place(S, 'clock', 1.25, 0.5 + 0.1 * back(q), 0.3, 0.95 * back(q)); g2.rotation.z = -0.05; } },
    shake: [[1.5, 0.07, 0.1]], zoom: [[1.5, 6]] });

// S083A — chia đôi: trên Ngộ Không ngồi rung chân trước cửa khách, dưới Sa Tăng ôm bìa đỏ còn xa
addShot('S083Aa', 'gate', [[0, [0, 9.2, 0.2, -0.6, 2.1, 0.4, 62]], [2.6, [0, 8.8, 0.2, -0.6, 2.1, 0.4, 62]]],
  (k, u, V) => ({ nk: c(-1.6, 0.5, { mood: 'smug', sit: true, aL: 20, aR: 20, eL: -70, eR: -70, tilt: sin(V * 12) * 3, look: sin(V * 1.3) * 0.5, et: V }, { y: 0.22 + abs(sin(V * 12)) * 0.03, s: 0.95 }) }),
  { win: SHT.S083A });
addShot('S083Ab', 'road', [[0, [72, 8.6, 0.4, 0.3, 1.2, 0.2, 62]], [2.6, [72, 8.2, 0.4, 1.5, 1.2, 0.2, 62]]],
  (k, u, V) => { const x = -1.8 + k * 0.9; return { ...TEAM(V, x, FOLD) }; },
  { win: SHT.S083A });

// S084 — văn phòng khách: Ngộ Không chống nạnh, khách chìa tay, bong bóng nghĩ có bìa đỏ
addShot('S084', 'lobby', [[0, [10, 5.2, -0.1, 0.1, 1.45, 0.15, 52]], [1.7, [8, 5.2, -0.1, 0.1, 1.45, 0.15, 52]]],
  (k, u, V) => ({
    nk: c(-0.65, 0.2, { mood: 'smug', ...HIPS, emote: ['sparkle'], look: 0.7, et: V }),
    client: c(0.8, 0.15, { mood: 'happy', aL: 100, eL: 4, aR: 24, look: -0.5 }),
  }), { over: (V, k) => {
    const q = back(cl((k - 0.55) / 0.3)); if (q <= 0) return; const [px, py] = proj(0.8, 2.55, 0.15), cx = px - 40, cy = py - 190;
    g.save(); g.translate(cx, cy); g.scale(q, q);
    for (const [x, y, r] of [[40, 150, 14], [20, 112, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b1a22'; g.stroke(); }
    g.beginPath(); g.ellipse(0, 0, 185, 135, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.stroke();
    g.translate(0, -6); rr(-62, -88, 124, 156, 12); g.fillStyle = '#d9382f'; g.fill(); g.lineWidth = 7; g.stroke(); rr(-62, -88, 22, 156, 8); g.fillStyle = '#a8231c'; g.fill(); g.stroke();
    rr(-26, -22, 76, 40, 4); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#c9362f'; g.font = '900 15px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HỢP ĐỒNG', 12, -2);
    g.restore(); } });

// S085 — khách hỏi, Ngộ Không lộn túi trống; zoom nhấn vào túi
addShot('S085', 'lobby', [[0, [0, 4.8, 0.5, 0.1, 1.25, 0.15, 44]], [1.5, [-6, 2.5, 0.1, -0.85, 0.62, 0.2, 34]]],
  (k, u, V) => ({
    nk: c(-0.62, 0.2, { mood: 'worry', aL: 36, aR: 70, eL: -10, eR: -60, lining: true, emote: k > 0.4 ? ['sweat'] : [], look: 0.3, et: V }),
    client: c(0.8, 0.15, { mood: 'flat', talk: V < said('s3') ? mouth(V) : 0, aL: 100, eL: 4, aR: 24, emote: k > 0.7 ? ['?'] : [], et: V }),
  }), { tint: ['rgba(60,90,170,', 0.2] });

// S086 — trạm xe buýt: Sa Tăng ngồi, bìa đỏ trên đùi, ngáp dài
addShot('S086', 'bus', [[0, [0, 5.2, 0.35, -1.3, 1.25, -1.5, 44]], [1.8, [0, 5.0, 0.35, -1.3, 1.25, -1.5, 44]]],
  (k, u, V) => ({ st: c(-1.3, -1.45, { mood: 'calm', sit: true, aL: 12, aR: 12, eL: -96, eR: -96, hold: 'redfolder', talk: Math.max(0, sin(V * 3.4 - 1.2)) * 0.95, look: sin(V * 1.4) * 0.3, et: V }, { s: 0.9, y: 0.34 }) }),
  { over: (V, k) => { for (let i = 0; i < 3; i++) { const q = ((k * 0.55 + i * 0.37) % 1), x = -80 + q * 1300, y = 1250 + i * 130 + sin(q * 9 + i) * 60; g.save(); g.translate(x, y); g.rotate(q * 9 + i); g.fillStyle = ['#a8642a', '#c98a3a', '#8a5020'][i]; g.strokeStyle = '#1b1a22'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 26, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } } });

// S088 — phòng họp công ty bên cạnh: lùi máy từ bìa xanh ra, thấy Ngộ Không dán mặt ngoài kính
addShot('S088', 'meet', [[0, [0, 3.4, 0.1, 0.5, 0.95, -1.4, 44]], [1.0, [0, 4.8, 0.5, 0.5, 1.25, -2.0, 44]], [2.1, [0, 10.6, 1.0, 0.3, 1.8, -3.6, 48]]],
  (k, u, V) => ({
    client: c(0.55, -3.0, { mood: 'happy', aR: 82, eR: 2, aL: 20, et: V }, { s: 0.95 }),
    boss: c(1.6, -3.0, { mood: 'smug', aL: 82, eL: 2, aR: 20, et: V }, { s: 0.95 }),
    nk: c(-1.25, -4.85, { mood: 'shock', aL: 40, aR: 40, eL: -80, eR: -80, look: 0.9, tilt: 5, emote: ['gloom'], et: V }, { s: 0.92, noShadow: true }),
  }), { props: (S) => { const f = place(S, 'folder', 0.55, 0.52, -1.5, 0.8); f.rotation.x = 0.75; } });

// ---------- vẽ 2D ----------
const D2 = { S083A: async (V, k) => drawSplit(V, k), T6: async (V, k) => drawT6(V, k), S087: async (V, k) => drawPen(V, k), S089: (V, k) => drawS089(V, k), S090: (V, k) => drawS090(V, k), S091: (V, k) => drawS091(V, k), S092: (V, k) => drawS092(V, k) };
const SLIDES = new Set(['S089', 'S090', 'S091', 'S092']);
const shotAt = (V) => { let r = 'T6'; for (const id in SHT) if (V >= SHT[id][0]) r = id; return r; };
function captions2(V, y) {
  const cp = TL.caps.find((q) => V >= q.s && V < q.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, y); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}

const tmpA = document.createElement('canvas'); tmpA.width = W; tmpA.height = 960; const tmpB = document.createElement('canvas'); tmpB.width = W; tmpB.height = 960;
async function drawSplit(V, k) {
  CUR = SH3.S083Aa; await renderStory(V); tmpA.getContext('2d').drawImage(out, 0, 480, W, 960, 0, 0, W, 960);
  CUR = SH3.S083Ab; await renderStory(V); tmpB.getContext('2d').drawImage(out, 0, 480, W, 960, 0, 0, W, 960);
  g.drawImage(tmpA, 0, 0); g.drawImage(tmpB, 0, 960);
  g.fillStyle = OR; g.fillRect(0, 944, W, 32); g.fillStyle = '#1b1a22'; g.fillRect(0, 938, W, 6); g.fillRect(0, 976, W, 6);
  const q1 = back(cl((k - 0.25) / 0.3)), q2 = back(cl((k - 0.7) / 0.3));
  g.save(); g.translate(540, 880); g.scale(q1, q1); pill(0, 0, 560, 96, '#3f9f56', '#fff', 7); txt('NGỘ KHÔNG · đã tới', 0, 4, 46, '#fff', 'Phudu', 0.1, 520); g.restore();
  g.save(); g.translate(540, 1840); g.scale(q2, q2); pill(0, 0, 640, 96, '#c9362f', '#fff', 7); txt('HỢP ĐỒNG · còn ở xa', 0, 4, 46, '#fff', 'Phudu', 0.1, 600); g.restore();
}
