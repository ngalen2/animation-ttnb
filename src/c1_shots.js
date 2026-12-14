
// ---------- các cú máy C01 ----------
const SH3 = {};
const kf = (keys, k) => {
  if (k <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i], q = ease((k - a) / (b - a)); return A.map((v, j) => v + (B[j] - v) * q); }
  return keys[keys.length - 1][1];
};
const addShot = (id, set, keys, cast, o = {}) => { const [a, b] = SHT[id]; const sh = { id, t: a, len: b - a, set, cam: keys[0][1], to: keys[keys.length - 1][1], camf: (k) => kf(keys, k), cast, ...o }; SH3[id] = sh; SHOTS.push(sh); };
const proj = (x, y, z) => { const v = V3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const KW = (shot, id, i) => wd(id, i) - SHT[shot][0];
const show = (S, ...names) => names.forEach((n) => { if (S.p[n]) S.p[n].visible = true; });
// camera đứng yên tại P, quay nhìn L
const panCam = (P, L, fov) => { const dx = P[0] - L[0], dz = P[2] - L[2]; return [Math.atan2(dx, dz) * 180 / Math.PI, Math.hypot(dx, dz), P[1] - L[1], L[0], L[1], L[2], fov]; };

// S001 — hook: 3 bộ hồ sơ BỊCH xuống bàn tối, cọng cỏ rơi nhẹ
{
  const D = [0.4, 0.8, 1.2], FX = [-0.25, 0.3, -0.15], FZ = [-1.7, 0.05, 1.8], GR = 1.55;
  addShot('S001', 'desk', [[0, [0, 3.2, 6.2, 0, 0.95, 0.4, 54]], [0.95, [0, 4.8, 4.0, 0, 0.95, 0.4, 52]], [2.2, [0, 6.6, 2.4, 0, 0.95, 0.4, 50]]], () => ({}),
    { props: (S, k, V) => {
      dustUpd(S, V); show(S, 'cup', 'stack', 'blinds');
      D.forEach((d, i) => { const q = k - d, gp = S.p['f' + i]; gp.visible = q > -0.32; const y = q < 0 ? 1.0 + 3.6 * Math.pow(-q / 0.32, 1.6) : 1.0 + Math.abs(Math.sin(q * 16)) * 0.22 * Math.exp(-q * 7); gp.position.set(FX[i], y, FZ[i]); gp.rotation.set(q < 0 ? q * 1.2 : 0, [0.18, -0.12, 0.22][i], 0); });
      const q = k - GR, gr = S.p.grass; gr.visible = q > -0.9; const f = cl((q + 0.9) / 0.9);
      gr.position.set(0.5 + Math.sin(f * 7) * 0.35 * (1 - f), 1.07 + (1 - f) * 3.3, 3.3); gr.rotation.set(-Math.PI / 2 * f, 0, 0.6 + Math.sin(f * 8) * 0.8 * (1 - f));
    },
      shake: D.map((d) => [d, 0.05, 0.1]), zoom: D.map((d) => [d, 4]) });
}

// S002 — bay xuyên 3 lớp từ cửa tới mặt HR, giật zoom ở chữ "HR"
{
  const kHR = () => KW('S002', 'o1', 2);
  addShot('S002', 'room2', [[0, [0, 10.4, 1.0, 0, 1.55, -0.3, 52]], [0.64, [0, 3.2, 0.1, 0, 1.85, -0.3, 40]], [1.5, [0, 2.9, 0.1, 0, 1.85, -0.3, 38]]],
    (k, u, V) => ({ hr: c(0, -0.35, { sit: true, mood: V >= wd('o1', 2) ? 'smug' : 'flat', emote: V >= wd('o1', 2) ? ['sparkle'] : [], aL: V >= wd('o1', 2) - 0.1 ? 130 : 38, aR: 38, eL: -70, eR: -70, blink: V < wd('o1', 2) ? blinkAt(V, 0.4) : false }, { y: 0.46, s: 1.15 }) }),
    { props: (S, k) => { show(S, 'grass'); S.p.grass.visible = false; }, zoom: [[kHR(), 12]],
      over: (V, k) => { popText('HR', 830, 330, 250, '#ffd23f', wd('o1', 2), V, 0.1, 0.8); } });
}

// S003 — lia ngang qua 4 ứng viên, khựng ở từng mặt
{
  const hold = [-2.1, -0.7, 0.7, 2.1], ST = [0.0, 0.5, 0.95, 1.4], END = 0.3;
  const keys = []; hold.forEach((x, i) => { keys.push([ST[i], [0, 4.3, 0.55, x, 1.22, -0.5, 46]]); keys.push([ST[i] + END, [0, 4.3, 0.55, x, 1.22, -0.5, 46]]); });
  const lxAt = (k) => kf(keys, k)[3];
  addShot('S003', 'line2', keys, (k, u, V) => {
    const lx = lxAt(k), who2 = Math.round(cl((k + 0.1) / 0.5, 0, 3));
    return {
      dt: c(-2.1, -0.5, { sit: true, mood: 'calm', ...PRAY, tilt: sin(V * 3) * 4 }, { y: 0.42, s: 0.95 }),
      nk: c(-0.7, -0.5, { sit: true, mood: 'grin', aL: 150, aR: 55 + sin(V * 14) * 22, eL: 20, eR: -105, tilt: sin(V * 6) * 6 }, { y: 0.42, s: 0.95 }),
      bg: c(0.7, -0.5, { sit: true, mood: 'happy', aR: 140 + sin(V * 14) * 20, eR: 30, aL: 30, tilt: sin(V * 5) * 6, emote: ['heart'] }, { y: 0.42, s: 0.95 }),
      st: c(2.1, -0.5, { sit: true, mood: 'worry', emote: ['sweat'], aL: 30, aR: 30, eL: -90, eR: -90, bob: sin(V * 30) * 2 }, { y: 0.42, s: 0.95 }),
      hr: c(lx + 0.95, 2.7, { back: true, et: V, aL: 25, aR: 25 }, { y: -0.6, s: 0.95 }),
      client: c(-6 + ((V * 1.4) % 12), -5.4, { mood: 'flat', walk: V * 8, et: V }, { s: 0.6 }),
    };
  }, { props: (S, k) => { show(S, 'board'); S.p.board.visible = false; S.tiles.forEach((t) => { t.material = t.userData.off; }); S.tileGlow.forEach((q) => (q.material.opacity = 0)); }, zoom: ST.slice(1).map((t) => [t, 4]) });
}

// S004 — hang yêu quái: lao vào sâu tới mặt thầy, zoom bộ đếm ở chữ "đúng giờ"
{
  const kd = () => KW('S004', 'o3', 12);
  addShot('S004', 'cave', [[0, [0, 13.5, 0.8, 0, 1.35, 0, 54]], [1.7, [0, 4.8, 0.25, 0, 1.3, 0, 42]], [kd() - 0.3, [0, 4.8, 0.25, 0, 1.3, 0, 42]], [kd() + 0.45, [10, 4.7, 0.1, 1.95, 2.35, -0.3, 40]], [4.1, [10, 4.4, 0.1, 1.95, 2.35, -0.3, 38]]],
    (k, u, V) => ({
      dt: c(0, 0, { mood: V >= wd('o3', 12) ? 'flat' : 'calm', aL: 8, aR: 8, eL: -4, eR: -4, tilt: sin(V * 2) * 3, emote: V >= wd('o3', 12) ? ['sweat'] : [], sq: sin(V * 5) * 0.015 }),
      mon_a: c(-2.9, -5, { mood: 'grin', walk: V * 6, aL: 90, eL: 30 }, { s: 0.9 }), mon_b: c(3.3, -5.6, { mood: 'grin', t: V }, { s: 0.9 }),
    }), { props: (S, k, V) => { show(S, 'rope', 'torch', 'counter', 'fg'); S.p.counter.scale.setScalar(0.8); drawCounter(S, V, k); S.torchL.intensity = 6.5 + sin(V * 23) * 1.2 + sin(V * 41) * 0.6; S.fl.scale.y = 1.5 + sin(V * 19) * 0.25; } });
}

// S005 — đại náo văn phòng mây: máy xoay vòng cung quanh Ngộ Không
{
  addShot('S005', 'thien', [[0, [-38, 6.2, -0.5, -0.8, 0.9, 0, 50]], [0.75, [-8, 5.6, -0.45, 0.5, 2.0, 0, 48]], [1.4, [10, 5.2, -0.4, 0.9, 2.3, 0, 46]], [2.1, [26, 5.8, -0.4, 0, 1.5, 0, 48]]],
    (k, u, V) => ({
      nk: c(0, 0, { mood: 'rage', emote: ['lines'], staff: 70 * sin(k * 7.5 + 0.6) + 60, aR: 120 + 35 * sin(k * 7.5 + 0.6), eR: 8, aL: 60, eL: -90, lean: sin(k * 6.4) * 8, et: V, sq: sin(k * 12) * 0.03 }, { s: 1.05, y: hop(V, 6, 0.12) }),
    }), { props: (S, k, V) => {
      S.papers.forEach((m, i) => { const d = m.userData; m.position.set(d.x + sin(V * d.v + d.p) * 1.2 + k * 0.6, d.y + sin(V * d.v * 1.3 + d.p) * 0.6, d.z); m.rotation.set(V * d.v, V * d.v * 0.7, V * 0.8); });
      const q = cl((k - 0.55) / 0.7); S.big.visible = q > 0 && q < 1; S.big.position.set(-4.2 + q * 7.4, 1.5 + q * 0.4, 3.0); S.big.scale.setScalar(0.62); S.big.rotation.set(0.2, 0.5, q * 2.4);
      S.run.forEach((g) => { const d = g.userData; g.position.set(d.x + sin(V * 4 + d.p) * 0.4 * d.d, Math.abs(sin(V * 9 + d.p)) * 0.18, d.z); g.rotation.z = sin(V * 9 + d.p) * 0.12; });
      S.fly.forEach((g) => { const d = g.userData, t = Math.max(0, k - d.t0); g.visible = t > 0; g.position.set(d.x + d.vx * t, t > 0 ? Math.max(0, d.vy * t - 4.2 * t * t) : 0, d.z + t * 1.2); g.rotation.set(t * 3.2, t * 0.8, -d.vx * t * 0.5); });
      show(S, 'stick'); const w = cl((k - 1.2) / 0.5), st = S.p.stick; st.visible = w > 0 && w < 1; st.position.set(-3.6 + w * 7.4, 0.5 + w * 2.6, 2.6); st.rotation.set(0.25, 0.3, -0.5 + w * 1.7);
    }, sticker: [[T0('S005') + 0.05, 'VÚT!', 300, 620, -0.16, '#ffd23f', 0.5, 110]] });
}

// S006 — tiệc sếp tổng: đẩy dọc bàn, bàn lật thì giật lùi
{
  const kh = KW('S006', 'o4b', 2);
  addShot('S006', 'party', [[0, [0, 9.4, 1.1, 0, 1.45, 0.4, 50]], [kh - 0.02, [0, 6.0, 0.8, 0, 1.3, 0.6, 44]], [kh + 0.3, [0, 9.8, 1.7, 0, 1.6, 0.6, 52]], [1.8, [0, 10.2, 1.8, 0, 1.7, 0.6, 52]]],
    () => ({}), { props: (S, k) => { const t = 8.5 + (k - kh); S.upd(t, t); }, shake: [[kh, 0.16, 0.95]],
      sticker: [[T0('S006') + kh, 'RẦM!', 760, 520, 0.16, '#ff5a3c', 0.8, 190]] });
}

// S007 — buffet: kéo lùi + nâng lên, zoom nhấn vào chủ quán đang khóc
{
  const kf2 = KW('S007', 'o5', 7);
  addShot('S007', 'buf', [[0, [0, 3.0, 0.1, 0.5, 1.7, 0.4, 42]], [1.2, [0, 5.4, 1.2, 0, 2.1, -0.4, 46]], [kf2 + 0.1, [0, 9.6, 2.4, 0, 3.0, -1.8, 50]], [2.15, [0, 9.0, 2.0, -0.5, 3.4, -1.6, 46]], [2.6, [10, 3.8, 0.2, -2.5, 3.45, -1.3, 32]]],
    (k, u, V) => ({ groom: c(-2.5, -1.3, { mood: k >= kf2 + 0.1 ? 'cry' : 'happy', emote: k >= kf2 + 0.1 ? ['sweat', 'gloom'] : [], aR: 150, eR: 10, aL: 30, eL: -90, et: V, tilt: sin(V * 6) * 3 }, { y: 2.05, s: 0.85 }) }),
    { props: (S, k) => { const t = k + (10.42 - kf2); S.upd(t, t); }, sticker: [[T0('S007') + kf2 + 0.05, 'CẠCH!', 300, 560, -0.14, '#7fe0ff', 0.6, 130]] });
}

// S008 — điện trời: máy xoay quanh cốc lưu ly đang rơi, chậm hình ngay trước XOẢNG
{
  const KI = 1.5;
  const cupY = (k) => k < 0.25 ? 1.55 : k < 1.05 ? 1.55 - 0.86 * Math.pow((k - 0.25) / 0.8, 2) * 1.6 : 0.55 * (1 - Math.pow(cl((k - 1.05) / (KI - 1.05)), 1.6)) + 0.02;
  addShot('S008', 'palace', [[0, [-22, 7.2, 0.4, 0, 1.3, 0.2, 44]], [1.5, [20, 5.4, 0.25, 0.15, 0.6, 0.2, 40]], [1.8, [26, 5.2, 0.25, 0.15, 0.5, 0.2, 40]]],
    (k, u, V) => ({
      st: c(-0.45, -0.2, { mood: k < 0.25 ? 'calm' : 'shock', cup: k < 0.25, emote: k < 0.25 ? [] : ['!'], aR: 95, eR: 20, aL: 22, eL: 10, et: V }, { s: 0.95 }),
      client: c(2.3, -4.0, { mood: 'shock', look: -0.5, aL: 30, aR: 30 }, { s: 0.7 }),
    }), { props: (S, k, V) => {
      const cp = S.p.cup; cp.visible = k >= 0.25 && k < KI; cp.position.set(0.15, cupY(k), 0.15); cp.rotation.set(k * 4, 0, k * 6);
      S.shards.forEach((m) => { m.visible = k >= KI; const d = m.userData, q = k - KI; m.position.set(0.15 + d.v.x * q, Math.max(0.03, 0.1 + d.v.y * q - 5 * q * q), 0.15 + d.v.z * q); m.rotation.set(d.w.x * q, d.w.y * q, d.w.z * q); });
      S.wisp.forEach((m, i) => { m.visible = false; m.lookAt(camera.position); });
      S.curt.forEach((m) => (m.visible = false));
    }, sticker: [[T0('S008') + KI, 'XOẢNG!', 740, 640, 0.14, '#7fe0ff', 0.8, 170]], shake: [[KI, 0.1, 0.8]] });
}

// S009 — rơi xuyên 3 tầng mây xuống mái nhà trần gian
{
  const yAt = (k) => 115 - 111.5 * Math.pow(cl(k / 1.8), 1.0);
  addShot('S009', 'fall', [[0, [14, 6.5, 0.5, 0, 114, 0, 50]], [1.8, [-14, 6.4, 0.9, 0, 4.5, 0, 50]]],
    (k, u, V) => ({ st: c(0, 0, { mood: 'calm', emote: ['wind', 'lines'], aR: 150 + sin(V * 22) * 12, aL: 150 + cos(V * 20) * 12, eR: 10, eL: 10, et: V, tilt: sin(V * 9) * 5 }, { y: yAt(k) - 1.15, s: 1.0, noShadow: true, roll: sin(k * 5) * 0.25 }) }),
    { camf: undefined, props: (S, k, V) => { const y = yAt(k), col = fallCol(y); S.s.background = col; S.s.fog.color.copy(col); if (S.hemi) S.hemi.color.copy(col).lerp(new THREE.Color('#ffffff'), 0.4); } });
  const sh = SH3.S009; sh.camf = (k) => { const y = yAt(k), q = kf([[0, [14, 4.8, 0.5, 0, 0, 0, 46]], [1.8, [-14, 4.8, 0.9, 0, 0, 0, 46]]], k); return [q[0], q[1], q[2], 0, y - 0.5, 0, q[6]]; };
}

// S010 — cận ngựa nhai cỏ, chớp mắt thì zoom nhấn
{
  const kb = 0.95;
  addShot('S010', 'room2', [[0, [14, 3.8, 0.15, 1.3, 2.7, 2.4, 40]], [1.5, [6, 3.2, 0.15, 1.3, 2.7, 2.4, 40]]],
    (k, u, V) => ({
      horse: c(0, 2.4, { mood: 'smug', chew: V, t: V, blink: k > kb && k < kb + 0.16 }, { s: 1.4 }),
      hr: c(0, -0.35, { sit: true, mood: 'shock', emote: ['!'], aL: 38, aR: 38, eL: -70, eR: -70 }, { y: 0.46, s: 1.15 }),
    }), { props: (S, k) => { show(S, 'grass', 'edge'); S.p.grass.position.set(1.1 - k * 0.5, 3.4 - k * 1.8, 4.8); S.p.grass.rotation.set(0, 0.5, 0.9 + k * 3); S.p.edge.position.set(-2.0, 0.7, 5.2); }, zoom: [[kb, 9]] });
}

// S011 — hồ sơ ngựa sạch bong; lia dọc lên mặt ngựa
{
  const ks = KW('S011', 'sach', 10);
  addShot('S011', 'desk', [[0, [0, 2.0, 1.6, 0, 0.95, 0.6, 44]], [1.0, [0, 2.1, 1.5, 0, 0.98, 0.6, 44]], [3.2, [0, 4.8, -0.2, 1.1, 3.0, -2.6, 38]]],
    (k, u, V) => ({ horse: c(0, -2.6, { mood: V > wd('sach', 10) ? 'grin' : 'smug', sparkle: V > wd('sach', 10), chew: V, t: V }, { s: 1.5 }) }),
    { props: (S, k, V) => {
      dustUpd(S, V); show(S, 'clean', 'f0', 'f1', 'f2', 'cup', 'stack');
      S.p.clean.position.set(0, 0.97, 0.55); S.p.clean.rotation.y = 0.12; S.cleanGlow.material.opacity = 0.22 + 0.5 * Math.exp(-Math.abs(k - ks) * 6);
      [[-2.1, 1.7, 0.5], [2.3, 1.4, -0.5], [0.3, 2.6, 0.12]].forEach(([x, z, r], i) => { const gp = S.p['f' + i]; gp.position.set(x, 0.98, z); gp.rotation.set(0, r, 0); gp.getObjectByName('xm').visible = true; });
    }, zoom: [[ks, 10]], shake: [[ks, 0.0, 0.9]], sticker: [[T0('S011') + ks, 'TING!', 780, 520, 0.14, '#ffd23f', 0.7, 150]] });
}

// S012 — sáu giá trị sáng lần lượt trên tường
{
  const ST = 0.55, GAP = 0.3;
  addShot('S012', 'line2', [[0, [0, 3.2, -0.3, 0, 0.9, 1.4, 52]], [1.1, [0, 8.0, 0.0, 0, 2.8, -3.8, 46]], [2.4, [0, 8.6, 0.0, 0, 3.7, -3.9, 42]]],
    (k, u, V) => ({
      dt: c(-2.1, 1.4, { back: true, sit: true, mood: 'calm', ...PRAY }, { y: 0.42, s: 0.95 }), nk: c(-0.7, 1.4, { back: true, sit: true, mood: 'grin', ...HIPS }, { y: 0.42, s: 0.95 }),
      bg: c(0.7, 1.4, { back: true, sit: true, mood: 'happy', aL: 30, aR: 30 }, { y: 0.42, s: 0.95 }), st: c(2.1, 1.4, { back: true, sit: true, mood: 'worry', aL: 30, aR: 30 }, { y: 0.42, s: 0.95 }),
    }), { props: (S, k, V) => { show(S, 'board'); S.tiles.forEach((t, i) => { const on = k >= ST + i * GAP; t.material = on ? t.userData.on : t.userData.off; S.tileGlow[i].material.opacity = on ? 0.55 * (1 - 0.3 * Math.min(1, (k - ST - i * GAP) * 3)) + 0.2 * Math.exp(-(k - ST - i * GAP) * 8) : 0; }); },
      zoom: VCOL.map((_, i) => [ST + i * GAP, 3]) });
}

// S013 — POV HR: liếc từng người
{
  const hold = [-2.1, -0.7, 0.7, 2.1], ST = [0.0, 0.38, 0.76, 1.14]; // thứ tự liếc: Bát Giới, Ngộ Không, Sa Tăng, Đường Tăng
  const keys = []; hold.forEach((x, i) => { const f = panCam([0, 1.55, 4.3], [x, 1.2, -0.5], 44); keys.push([ST[i], f]); keys.push([ST[i] + 0.2, f]); });
  addShot('S013', 'line3', keys, (k, u, V) => ({
    bg: c(-2.1, -0.5, { sit: true, mood: 'yawn', talk: 3.4 + 0.6 * sin(V * 4), aR: 150, eR: 125, aL: 30, tilt: -4 + sin(V * 3) * 3 }, { y: 0.42, s: 0.95 }),
    nk: c(-0.7, -0.5, { sit: true, mood: 'smug', aL: 50, aR: 50, eL: -105, eR: -105, lean: -14 }, { y: 0.55, s: 0.95 }),
    st: c(0.7, -0.5, { sit: true, mood: 'up', aL: 30, aR: 30, eL: -90, eR: -90, tilt: 9, lean: 6 }, { y: 0.42, s: 0.95 }),
    dt: c(2.1, -0.5, { sit: true, mood: 'calm', ...PRAY }, { y: 0.42, s: 0.95 }),
  }), { props: (S, k) => { show(S, 'foot', 'tb', 'leg', 'board'); S.p.board.visible = false; S.tiles.forEach((t) => (t.material = t.userData.off)); S.tileGlow.forEach((q) => (q.material.opacity = 0)); },
    over: (V, k) => { g.save(); g.strokeStyle = 'rgba(70,58,48,0.85)'; g.lineWidth = 7; g.beginPath(); g.ellipse(540, 960, 548, 905, 0, 0, 7); g.stroke(); g.restore(); } });
}

// S014 — bám sau lưng HR dọc hành lang, đẩy vào lá đơn, zoom mắt long lanh
{
  const KT = 1.5, ZS = (k) => 2.5 - 6.5 * ease(cl(k / KT));
  addShot('S014', 'hall', [[0, [0, 4.2, 0.6, 0, 1.4, -2, 48]], [KT, [0, 4.0, 0.5, 0, 1.4, -4, 46]], [2.2, [0, 2.6, 0.1, 0, 1.2, -4, 42]], [2.9, [0, 2.2, 0.15, 0, 1.75, -4, 34]]],
    (k, u, V) => k < KT ? { hr: c(0, ZS(k), { back: true, walk: V * 10, aL: 40, aR: 40, et: V }, { s: 1.0, y: hop(V, 10, 0.05) }) }
      : { hr: c(0, ZS(KT), { mood: 'cry', emote: ['sweat', 'gloom'], ...HOLD, hold: 'paper', look: 0, et: V, tilt: sin(V * 8) * 3 }, { s: 1.0 }) },
    { props: (S) => show(S, 'plant0', 'plant1') });
}

// S015 — con dấu KHÔNG DUYỆT giáng xuống đơn
{
  const kh = KW('S015', 'khong', 1);
  addShot('S015', 'boss2', [[0, [0, 3.4, 1.2, 0.05, 1.25, 0.5, 44]], [kh, [0, 3.0, 0.9, 0.05, 1.25, 0.5, 42]], [1.5, [0, 2.8, 0.8, 0.05, 1.25, 0.5, 40]]],
    (k, u, V) => ({ hr: c(0, -0.9, { mood: k >= kh ? 'cry' : 'flat', emote: k >= kh ? ['sweat', 'gloom'] : [], aL: 30, aR: 30, eL: -90, eR: -90, tilt: k >= kh ? -6 : 0, et: V }, { s: 1.0 }) }),
    { props: (S, k) => {
      show(S, 'paper', 'hand'); const q = cl(k / kh), hd = S.p.hand;
      hd.position.set(0.1, k < kh ? 3.4 - 1.65 * Math.pow(q, 2) : 1.75 - 0.06 * Math.exp(-(k - kh) * 12) + 0.25 * cl((k - kh - 0.45) / 0.4), k < kh ? 2.9 - 2.0 * Math.pow(q, 2) : 0.9); hd.rotation.set(0.15, 0, 0);
      S.p.paper.getObjectByName('seal').visible = k >= kh; }, shake: [[kh, 0.14, 0.8]], zoom: [[kh, 10]], sticker: [[T0('S015') + kh, 'CỘP!', 780, 560, 0.14, '#ff5a3c', 0.7, 190]] });
}

const shotAt = (V) => { let r = 'S001'; for (const id in SHT) if (V >= SHT[id][0]) r = id; return r; };
function captions2(V, y) {
  const cp = TL.caps.find((q) => V >= q.s && V < q.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, y); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}
