// ---------- các cú máy C02 ----------
const SH3 = {};
const kf = (keys, k) => {
  if (k <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i], q = ease((k - a) / (b - a)); return A.map((v, j) => v + (B[j] - v) * q); }
  return keys[keys.length - 1][1];
};
const addShot = (id, set, keys, cast, o = {}) => { const [a, b] = SHT[id]; const sh = { id, t: a, len: b - a, set, cam: keys[0][1], to: keys[keys.length - 1][1], camf: (k) => kf(keys, k), cast, ...o }; SH3[id] = sh; SHOTS.push(sh); };
const KW = (shot, id, i) => W2(id, i) - SHT[shot][0];
const lerp3 = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);

// S016 — qua vai HR, khay nhẫn trượt về phía Bát Giới
addShot('S016', 'room3', [[0, [172, 6.2, 0.9, 0.2, 1.3, 1.3, 46]], [2.9, [164, 5.4, 0.7, 0.3, 1.35, 1.4, 44]]],
  (k, u, V) => ({
    hr: c(0, -0.35, { sit: true, back: true, mood: 'happy', talk: V < said('r1') ? mouth(V) : 0, aR: 60, eR: 80, aL: 30, eL: -90 }, { y: 0.46, s: 1.15 }),
    bg: c(0.3, 2.0, { mood: V > wd('r1', 3) ? 'smug' : 'happy', aL: 24, aR: 24, et: V, tilt: sin(V * 3) * 3 }, { s: 1.1 }),
  }), { props: (S, k) => { const q = ease(cl((k - 0.5) / 1.1)); const g1 = place(S, 'tray', 0.05, 1.14, 0.15 + q * 0.95, 1.2); g1.rotation.y = 0.2 * q; } });

// S017 — quầy kính, xoay vòng cung quanh Bát Giới nâng nhẫn
addShot('S017', 'shop2', [[0, [24, 5.2, 0.7, 0, 1.45, -1.9, 44]], [1.5, [-16, 4.7, 0.55, 0, 1.45, -1.9, 44]]],
  (k, u, V) => ({
    bg: c(0, -1.9, { mood: 'smug', hold: 'ring', aR: 96, eR: 30, aL: 24, talk: mouth(V), et: V, tilt: sin(V * 4) * 4 }, { s: 1.1 }),
    st: c(-3.4, -3.2, { mood: 'calm', aL: 24, aR: 24 }, { s: 0.75, noShadow: true }),
  }));

// S018 — cận Bát Giới, đẩy chậm, zoom nhấn "em đeo suốt"
{
  const kz = KW('S018', 'r3', 6);
  addShot('S018', 'shop2', [[0, [8, 3.8, 0.3, 0.1, 1.6, -1.9, 38]], [2.9, [-4, 2.6, 0.2, 0.1, 1.62, -1.9, 34]]],
    (k, u, V) => ({
      bg: c(0, -1.9, { mood: k > kz + 0.7 ? 'sparkle' : 'grin', hold: 'ring', aR: 108, eR: 40, aL: 24, talk: V < said('r3') ? mouth(V) : 0, emote: k > kz + 0.3 ? ['sparkle'] : [], et: V }, { s: 1.15 }),
    }), { zoom: [[kz, 7]], tint: ['rgba(255,150,190,', 0.16] });
}

// S019 — cận HR, nhẫn trượt ra xa; Ngộ Không và Sa Tăng hóng
addShot('S019', 'room3', [[0, [0, 3.7, 0.0, 0.2, 1.5, -0.2, 38]], [2.0, [0, 3.5, 0.0, 0.2, 1.5, -0.2, 38]]],
  (k, u, V) => ({
    hr: c(0, -0.3, { mood: V > wd('r4', 2) ? 'worry' : 'calm', talk: V < said('r4') ? mouth(V) : 0, aR: 90, eR: 20, aL: 24, et: V }, { s: 1.15 }),
    nk: c(-1.9, -1.9, { mood: 'happy', lean: 10 + sin(V * 6) * 3, look: 0.6, aL: 24, aR: 24, et: V }, { s: 0.85, noShadow: true }),
    st: c(1.9, -1.9, { mood: 'worry', lean: -10 - sin(V * 5) * 3, look: -0.6, aL: 24, aR: 24, et: V }, { s: 0.85, noShadow: true }),
  }), { props: (S, k) => { const q = ease(cl(k / 1.3)); const p = lerp3([0.05, 1.7, 1.9], [0.45, 1.5, 0.1], q); place(S, 'ring2', p[0], p[1], p[2], 1.0 + (1 - q) * 0.4).rotation.y = k * 2; }, tint: ['rgba(200,225,255,', 0.1] });

// S021 — kéo co: dây thừng căng, nhẫn PỤP bay vào ống kính
{
  const kp = 1.5;
  const X = [-3.3, -1.5, 0.1, 1.7, 3.3];
  addShot('S021', 'shop2', [[0, [10, 8.6, 0.9, 0.0, 1.4, 1.0, 50]], [kp, [4, 8.0, 0.8, 0.0, 1.4, 1.0, 48]], [2.2, [0, 7.0, 0.6, -0.5, 1.5, 1.0, 50]]],
    (k, u, V) => {
      const pull = k < kp ? 1 : 0, tug = sin(V * 22) * 3 * pull, fall = ease(cl((k - kp) / 0.4));
      return {
        bg: c(X[0], 0.9, { mood: k < kp ? 'scared' : 'shock', lean: -12 * pull - 30 * fall + tug, aL: 70, eL: 10, aR: 24, emote: k < kp ? ['sweat'] : ['!'], et: V }, { s: 1.0 }),
        hr: c(X[1], 1.1, { mood: k < kp ? 'rage' : 'shock', lean: 20 * pull + 28 * fall + tug, aL: 60, aR: 60, eL: -40, eR: -40, et: V }, { s: 1.0, y: fall * 0.1 }),
        nk: c(X[2], 0.9, { mood: k < kp ? 'grin' : 'shock', lean: 20 * pull + 30 * fall - tug, aL: 60, aR: 60, eL: -40, eR: -40, et: V }, { s: 0.9 }),
        st: c(X[3], 1.1, { mood: k < kp ? 'rage' : 'shock', lean: 20 * pull + 30 * fall + tug, aL: 60, aR: 60, eL: -40, eR: -40, et: V }, { s: 1.0 }),
        horse: c(X[4], 0.9, { mood: k < kp ? 'rage' : 'shock', t: V }, { s: 0.85, y: fall * 0.15 }),
      };
    },
    { props: (S, k) => {
      if (k < kp) ropeBetween(S, [X[0] + 0.5, 1.25 + sin(k * 30) * 0.02, 1.0], [X[4] - 0.5, 0.95, 1.0]);
      if (k >= kp - 0.02) { const q = cl((k - kp) / 0.55); const p = lerp3([X[0] + 0.5, 1.3, 1.0], [0.6, 1.6, 7.0], q * q); place(S, 'ring2', p[0], p[1] + sin(q * 3) * 0.6, p[2], 0.6 + q * 2.5).rotation.z = k * 14; }
    }, shake: [[kp, 0.15, 0.25]], over: (V, k) => { const q = k - kp; if (q > 0.35 && q < 0.9) { g.fillStyle = `rgba(255,255,255,${Math.min(1, (q - 0.35) * 6) * (1 - (q - 0.35) / 0.55)})`; g.fillRect(0, 0, W, H); } if (q > 0 && q < 0.7) { const a = back(cl(q / 0.15)); g.save(); g.translate(540, 640); g.rotate(-0.1); g.scale(a, a); txt('PỤP!', 0, 0, 220, '#ffd23f', 'Phudu', 0.2); g.restore(); } } });
}

const D2 = { T1: drawT1, S019A: drawS019A, S020: drawS020, S022: drawS022, S023: drawS023, S024: drawS024, S025: drawS025, S026: drawS026, S027: drawS027, S028: drawS028 };
const SLIDES = new Set(['T1', 'S022', 'S023', 'S024', 'S025', 'S026', 'S027', 'S028']);
const shotAt = (V) => { let r = 'T1'; for (const id in SHT) if (V >= SHT[id][0]) r = id; return r; };
function captions2(V, y) {
  const cp = TL.caps.find((q) => V >= q.s && V < q.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, y); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}
