import * as THREE from 'three';
import { person, horse, wrap } from './chars.js';

const W = 1080, H = 1920;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const io = (t, a, b, from = 0, to = 1) => from + (to - from) * ease(cl((t - a) / (b - a)));
const back = (x) => { x = cl(x); const c = 2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 400);

// ---------- texture vẽ bằng canvas ----------
function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}
const speck = (g, w, h, n, cols, r = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * r, 0, 7); g.fill(); } };
const planks = (base, line, rx, ry) => tex(512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = base[i % base.length]; g.fillRect(i * 64, 0, 64, h);
    g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(i * 64, -4, 64, h + 8);
    const y = rnd() * h; g.beginPath(); g.moveTo(i * 64, y); g.lineTo(i * 64 + 64, y); g.stroke();
    g.globalAlpha = 0.18; for (let k = 0; k < 6; k++) { g.beginPath(); const x = i * 64 + rnd() * 60; g.moveTo(x, rnd() * h); g.bezierCurveTo(x + 8, rnd() * h, x - 8, rnd() * h, x, rnd() * h); g.stroke(); } g.globalAlpha = 1;
  }
}, rx, ry);
const tiles = (a, b, rx, ry) => tex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); }, rx, ry);
const noise = (base, cols, n, rx, ry) => tex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speck(g, w, h, n, cols, 5); }, rx, ry);

function sky(top, mid, bot, clouds = true, alpha = 0.75) {
  const t = tex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h * 0.62); gr.addColorStop(0, top); gr.addColorStop(0.65, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (clouds) for (let i = 0; i < 60; i++) {
      const x = rnd() * w, y = h * (0.22 + rnd() * 0.26), s = 20 + rnd() * 46;
      for (let k = 0; k < 9; k++) { const rr = s * (0.5 + rnd() * 0.6), cx = x + (k - 4) * s * 0.55, cy = y - rnd() * s * 0.35; const rg = g.createRadialGradient(cx, cy, 0, cx, cy, rr); rg.addColorStop(0, `rgba(255,255,255,${alpha})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); }
    }
  });
  return new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
}
function textTex(w, h, bg, lines, border) {
  return tex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = 22; g.strokeRect(14, 14, w - 28, h - 28); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [text, size, color, y] of lines) { g.font = `900 ${size}px Phudu`; g.fillStyle = color; g.fillText(text, w / 2, y); }
  });
}

// ---------- khối ----------
const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
function add(parent, geo, mat, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  parent.add(m); return m;
}
const box = (p, w, h, d, mat, x, y, z, o) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
const cyl = (p, rt, rb, h, mat, x, y, z, o = {}) => add(p, new THREE.CylinderGeometry(rt, rb, h, o.seg || 24), mat, x, y, z, o);
const ball = (p, r, mat, x, y, z, o) => add(p, new THREE.SphereGeometry(r, 18, 12), mat, x, y, z, o);
const plane = (p, w, h, mat, x, y, z, o) => add(p, new THREE.PlaneGeometry(w, h), mat, x, y, z, o);
const floor = (p, t, y = 0, size = 60) => plane(p, size, size, M('#fff', { map: t }), 0, y, 0, { rx: -Math.PI / 2, cast: false });

// ---------- diễn viên (tấm 2D trong không gian 3D) ----------
const K = 0.0038, SC = 1.5;
const actors = [];
function actor(group, x, y, z, scale = 1) {
  const c = document.createElement('canvas'); c.width = 700 * SC; c.height = 750 * SC;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(700 * K, 750 * K); geo.translate(0, 355 * K, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.45, side: THREE.DoubleSide, toneMapped: false }));
  m.material.alphaToCoverage = true;
  m.position.set(x, y, z); m.scale.setScalar(scale); m.castShadow = true; group.add(m);
  const a = { mesh: m, c, t, group, svg: null, flip: false, spin: 0, roll: 0 };
  actors.push(a); return a;
}
const blobTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(10,5,20,0.55)'); r.addColorStop(1, 'rgba(10,5,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function blob(group, x, z, s = 1, y = 0.012) {
  const m = plane(group, 1.5 * s, 0.7 * s, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }), x, y, z, { rx: -Math.PI / 2, cast: false });
  return m;
}
async function paint(a) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(a.svg, a.c.width, a.c.height));
  await img.decode();
  const g = a.c.getContext('2d'); g.clearRect(0, 0, a.c.width, a.c.height); g.drawImage(img, 0, 0);
  a.t.needsUpdate = true;
}
const P = (kind, o) => person({ kind, ...o });
const blinkAt = (t, off) => ((t + off) % 2.7) < 0.12;

// ---------- cảnh ----------
const scenes = [];
function makeScene({ bg, fog, hemi = ['#ffffff', '#8a7a6a', 1.6], sun = ['#fff2da', 1.7, [4, 8, 5]] }) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  if (fog) s.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  s.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  const d = new THREE.DirectionalLight(sun[0], sun[1]); d.position.set(...sun[2]);
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -0.0004; d.shadow.normalBias = 0.03;
  Object.assign(d.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 });
  s.add(d); return s;
}
const lerpCam = (t, a, b, p0, p1, l0, l1) => {
  const k = ease(cl((t - a) / (b - a)));
  camera.position.lerpVectors(p0, p1, k);
  camera.userData.look = l0.clone().lerp(l1, k);
};

// ===== 1 + 7: phòng phỏng vấn =====
function office() {
  const s = makeScene({ bg: '#20324a', hemi: ['#fff4e6', '#6d5446', 1.5], sun: ['#ffe3b5', 1.9, [-5, 7, 5]] });
  plane(s, 12, 14, M('#fff', { map: planks(['#b97c4c', '#aa6f43', '#c58a57'], '#6b4228', 2.4, 2.8) }), 0, 0, 2.5, { rx: -Math.PI / 2, cast: false });
  plane(s, 60, 30, M('#55657a'), 0, -1.2, -20, { rx: -Math.PI / 2, cast: false });
  const wall = M('#3f7f86');
  // tường sau có cửa sổ lớn nhìn ra phố
  box(s, 3.0, 7, 0.3, wall, -4.2, 3.5, -4.5); box(s, 3.0, 7, 0.3, wall, 4.2, 3.5, -4.5);
  box(s, 5.4, 1.2, 0.3, wall, 0, 0.6, -4.5); box(s, 5.4, 2.4, 0.3, wall, 0, 5.8, -4.5);
  const frame = M('#efe3cc');
  for (const x of [-2.7, -0.9, 0.9, 2.7]) box(s, 0.12, 3.4, 0.36, frame, x, 2.9, -4.5);
  box(s, 5.5, 0.14, 0.5, frame, 0, 1.22, -4.45); box(s, 5.5, 0.14, 0.4, frame, 0, 4.6, -4.5);
  const out = sky('#3f8fe0', '#9fd0f5', '#ffe3bd'); out.scale.setScalar(0.4); s.add(out);
  for (let i = 0; i < 26; i++) {
    const h = 1.5 + rnd() * 5, x = -16 + i * 1.3 + rnd(), z = -13 - rnd() * 8;
    box(s, 1 + rnd(), h, 1, M(['#6c7fb0', '#8a6f9e', '#c07a6a', '#5f8f9c'][i % 4]), x, h / 2 - 1, z, { cast: false });
  }
  box(s, 0.3, 7, 14, M('#356d74'), -5.8, 3.5, 2); box(s, 0.3, 7, 14, M('#356d74'), 5.8, 3.5, 2);
  // kệ sách
  const wood = M('#7a4a2c');
  box(s, 1.7, 3.2, 0.5, wood, -4.2, 1.6, -4.0);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) box(s, 0.13, 0.55 + rnd() * 0.2, 0.2, M(['#e2483b', '#f2c230', '#2fa39a', '#5a6f96', '#f5efe2'][(i + r) % 5]), -4.9 + i * 0.17, 0.75 + r * 0.95, -3.68);
  // áp phích
  plane(s, 1.7, 2.2, new THREE.MeshBasicMaterial({ map: textTex(512, 660, '#f6efdd', [['VIỄN', 150, '#d9453a', 150], ['CHÍ BẢO', 112, '#1b1a22', 300], ['ĐANG', 80, '#2f4b86', 450], ['TUYỂN', 130, '#2f4b86', 555]], '#1b1a22') }), 4.15, 3.1, -4.3);
  // cây
  const pot = M('#d96c47'), leaf = M('#3f9a5a');
  for (const [px, pz] of [[3.9, -2.6], [-3.9, 1.0]]) {
    cyl(s, 0.38, 0.28, 0.7, pot, px, 0.35, pz);
    for (let i = 0; i < 18; i++) { const a = rnd() * 7, r = rnd() * 0.5; const l = ball(s, 0.22, leaf, px + Math.cos(a) * r, 0.9 + rnd() * 1.2, pz + Math.sin(a) * r); l.scale.set(0.7, 1.5, 0.5); l.rotation.set(rnd() - 0.5, rnd() * 3, rnd() - 0.5); }
  }
  // đèn thả
  cyl(s, 0.015, 0.015, 2.2, M('#222'), 0, 5.9, -1); cyl(s, 0.14, 0.62, 0.45, M('#f2c230'), 0, 4.65, -1, { cast: false });
  ball(s, 0.17, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), 0, 4.42, -1, { cast: false });
  const lamp = new THREE.PointLight('#ffd890', 6, 8, 1.6); lamp.position.set(0, 4.2, -0.8); s.add(lamp);
  // bàn
  const deskTop = M('#fff', { map: planks(['#8d5630', '#9a6138', '#82502c'], '#4b2a16', 1.5, 1) });
  const desk = new THREE.Group(); s.add(desk);
  box(desk, 3.5, 0.16, 1.5, deskTop, 0, 1.0, 0.55);
  box(desk, 3.2, 0.8, 0.12, wood, 0, 0.52, 1.16);
  for (const x of [-1.62, 1.62]) box(desk, 0.14, 0.95, 1.3, wood, x, 0.47, 0.55);
  cyl(desk, 0.11, 0.09, 0.24, M('#e2483b'), 1.35, 1.2, 0.3);
  box(desk, 0.7, 0.04, 0.5, M('#f5efe2'), -1.2, 1.1, 0.9, { ry: 0.25 });
  // ghế
  box(s, 1.2, 1.7, 0.18, M('#2a2833'), 0, 1.3, -0.95);
  const hr = actor(s, 0, 0.1, -0.35, 1.15);
  // hồ sơ + cọng cỏ
  const folders = [['#f2c230', -0.95, 0.25], ['#58b7e8', 0.05, -0.18], ['#f08a62', 0.98, 0.12]].map(([c, x, r]) => {
    const g = new THREE.Group(); desk.add(g);
    box(g, 0.78, 0.09, 0.56, M(c), 0, 0, 0); box(g, 0.56, 0.095, 0.34, M('#fbf8f2'), 0, 0.004, 0.02); box(g, 0.28, 0.092, 0.1, M(c), -0.2, 0, -0.32);
    g.userData = { x, r }; return g;
  });
  const grass = new THREE.Group(); desk.add(grass);
  const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' });
  for (const [dx, rz, h] of [[0, 0.1, 0.6], [-0.08, 0.55, 0.45], [0.09, -0.45, 0.4]]) { const b = ball(grass, 0.5, gm, dx, 0, 0); b.scale.set(0.07, h, 0.02); b.rotation.z = rz; }
  const hs = actor(s, 6, 0.0, 2.0, 0.9);
  const hsShadow = blob(s, 6, 2.0, 1.9);
  return {
    s,
    update(t) {
      const outro = t > 5;
      const drops = [0.22, 0.52, 0.82];
      folders.forEach((f, i) => {
        const k = outro ? 9 : t - drops[i];
        f.visible = k > -0.3;
        const fall = k < 0 ? io(k, -0.3, 0, 3.2, 0) : Math.abs(Math.sin(k * 15)) * 0.14 * Math.exp(-k * 8);
        f.position.set(f.userData.x, 1.13 + fall, 0.62); f.rotation.y = f.userData.r;
        f.rotation.z = k < 0 ? k * 1.4 : 0;
      });
      const gk = outro ? 1 : cl((t - 0.9) / 0.85);
      grass.visible = outro || t > 0.9;
      grass.position.set(1.05 + Math.sin(gk * 8) * 0.2 * (1 - gk), 1.17 + (1 - gk) * 2.2, 0.95);
      grass.rotation.set(-Math.PI / 2 * gk, 0, 0.7 + Math.sin(gk * 9) * 0.8 * (1 - gk));
      desk.visible = true;
      if (!outro) {
        hs.mesh.visible = false; hsShadow.visible = false;
        const speak = false;
        hr.svg = P('hr', { sit: true, mood: speak ? 'smug' : t < 1.5 ? 'flat' : 'flat', talk: speak ? 0.35 + 0.65 * Math.abs(Math.sin(t * 21)) : 0, look: t < 1.4 ? [-0.5, 0.1, 0.55][Math.min(2, Math.max(0, Math.floor((t - 0.22) / 0.3)))] : 0, aL: 38, aR: 38, eL: -70, eR: -70, blink: blinkAt(t, 0.9) });
        const sh = drops.reduce((a, d) => a + (t > d && t < d + 0.18 ? Math.sin((t - d) * 90) * 0.03 * (1 - (t - d) / 0.18) : 0), 0);
        if (t < 1.25) lerpCam(t, 0, 1.25, V(1.7, 4.6, 5.0), V(0.9, 3.0, 5.7), V(0, 1.1, 0.6), V(0, 1.4, 0.4));
        else lerpCam(t, 1.25, 2.5, V(0.9, 3.0, 5.7), V(-0.25, 2.15, 4.5), V(0, 1.4, 0.4), V(0, 1.72, -0.1));
        camera.position.y += sh;
      } else {
        const k = t - 13.62;
        hs.mesh.visible = true; hsShadow.visible = true;
        const x = io(k, 0, 0.6, 3.6, 0.15);
        hs.mesh.position.set(x - 0.1, 0.0, 2.05); hsShadow.position.set(x, 0.014, 2.05);
        hs.flip = true;
        hs.svg = horse({ walk: k < 0.6 ? k * 17 : null });
        hr.svg = P('hr', { sit: true, mood: k > 0.6 ? 'shock' : 'flat', look: io(k, 0.1, 0.5, 0, 0.7), aL: 38, aR: 38, eL: -70, eR: -70 });
        lerpCam(t, 13.62, 15.0, V(-2.2, 1.9, 9.4), V(-0.6, 1.7, 8.2), V(0, 1.45, 1.3), V(0.05, 1.45, 1.4));
      }
    },
  };
}

// ===== 2: bốn ứng viên =====
function lineup() {
  const s = makeScene({ bg: '#20324a', hemi: ['#fff4e6', '#6d5446', 1.55], sun: ['#ffe3b5', 1.8, [5, 8, 6]] });
  floor(s, planks(['#b97c4c', '#aa6f43', '#c58a57'], '#6b4228', 12, 12));
  plane(s, 7, 12, M('#b8463c'), 0, 0.006, -1, { rx: -Math.PI / 2, cast: false });
  const wall = M('#e8d3ac');
  box(s, 22, 8, 0.3, wall, 0, 4, -6.2);
  box(s, 22, 1.5, 0.36, M('#7a4a2c'), 0, 0.75, -6.15);
  for (const x of [-4.2, 0, 4.2]) {
    box(s, 2.5, 3.2, 0.2, M('#7a4a2c'), x, 3.6, -6.0);
    const o = tex(256, 340, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4d9be6'); gr.addColorStop(1, '#ffe6c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6f8f78'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 240); g.lineTo(90, 170); g.lineTo(170, 250); g.lineTo(256, 200); g.lineTo(256, h); g.fill(); g.fillStyle = '#e8d3ac'; g.fillRect(122, 0, 12, h); g.fillRect(0, 160, w, 12); });
    plane(s, 2.2, 2.9, new THREE.MeshBasicMaterial({ map: o }), x, 3.6, -5.88);
  }
  for (const x of [-6.2, 6.2]) for (const z of [-4, 0, 4]) { cyl(s, 0.28, 0.32, 8, M('#b8463c'), x, 4, z); cyl(s, 0.4, 0.4, 0.3, M('#f2c230'), x, 0.15, z); }
  const spots = [['dt', -1.38, -0.9], ['nk', -0.47, 0.15], ['bg', 0.52, -0.75], ['st', 1.36, 0.2]];
  const cast = spots.map(([k, x, z]) => ({ k, x, z, a: actor(s, x, 0, z, 0.95), b: blob(s, x, z, 0.9) }));
  const hr = actor(s, -1.0, -0.75, 3.3, 1.0);
  return {
    s,
    update(t) {
      const k = t - 2.45;
      cast.forEach((c, i) => {
        const p = back((k - 0.08 - i * 0.2) / 0.3);
        c.a.mesh.visible = k > 0.08 + i * 0.2; c.b.visible = c.a.mesh.visible;
        c.a.mesh.scale.set(0.95 * (2 - p) * 0.5 + 0.95 * p * 0.5, 0.95 * p, 0.95);
        c.a.svg = P(c.k, {
          mood: c.k === 'dt' ? 'calm' : c.k === 'nk' ? 'smug' : c.k === 'bg' ? 'happy' : 'flat', blink: blinkAt(t, i * 0.7),
          ...(c.k === 'dt' ? { aL: 34, aR: 34, eL: -120, eR: -120 } : c.k === 'nk' ? { aL: 55, aR: 55, eL: -105, eR: -105 } : c.k === 'bg' ? { aR: 140 + Math.sin(t * 12) * 20, eR: 30 } : {}),
          tilt: Math.sin(t * 2 + i) * 2,
        });
      });
      hr.svg = P('hr', { back: true, aL: 25, aR: 25, tilt: Math.sin(t * 3) * 6 });
      lerpCam(t, 2.45, 4.3, V(2.0, 3.1, 9.4), V(-0.45, 2.7, 8.8), V(-0.05, 1.05, -0.2), V(0, 1.1, -0.2));
    },
  };
}

// ===== 3: bị bắt cóc =====
function canyon() {
  const s = makeScene({ bg: '#f2a56b', fog: ['#e99a78', 16, 75], hemi: ['#ffd9b8', '#5a2e44', 1.5], sun: ['#ffc27a', 2.4, [-7, 6, 4]] });
  s.add(sky('#46327e', '#e0708a', '#ffc47a', true, 0.3));
  floor(s, noise('#b8663f', ['#a0532f', '#c97b4e', '#8d482c'], 2600, 14, 14), 0, 200);
  plane(s, 3.4, 120, M('#fff', { map: noise('#d79a66', ['#c2814f', '#e8b383', '#a86a40'], 1800, 1, 24) }), 0, 0.008, 0, { rx: -Math.PI / 2, rz: Math.PI / 2, cast: false });
  const rock = [M('#a8452f', { flatShading: true }), M('#8c3830', { flatShading: true }), M('#bd5a36', { flatShading: true })];
  for (let i = 0; i < 70; i++) {
    const x = -42 + rnd() * 84, z = -7 - rnd() * 40, r = 1 + rnd() * 3.2, h = 2 + rnd() * 9;
    cyl(s, r * 0.55, r, h, rock[i % 3], x, h / 2 - 0.2, z, { seg: 6, ry: rnd() * 3, cast: false });
    cyl(s, r * 0.6, r * 0.62, 0.35, M('#d9774a', { flatShading: true }), x, h - 0.2, z, { seg: 6, cast: false });
  }
  for (let i = 0; i < 60; i++) { const r = 0.1 + rnd() * 0.3; add(s, new THREE.DodecahedronGeometry(r), rock[i % 3], -14 + rnd() * 28, r * 0.5, (i % 2 ? -1.3 - rnd() * 4 : 1.6 + rnd() * 2)); }
  const trunk = M('#4a2a24');
  for (const [x, z] of [[-4.5, -3], [1.8, -4.2], [5.2, -2.2], [-9, -4]]) {
    cyl(s, 0.09, 0.2, 2.6, trunk, x, 1.3, z, { rz: 0.15 }); cyl(s, 0.05, 0.09, 1.2, trunk, x + 0.35, 2.2, z, { rz: -0.8 }); cyl(s, 0.05, 0.09, 1, trunk, x - 0.5, 2.5, z, { rz: 0.9 });
  }
  const dt = actor(s, 0.7, 0, 0.5, 1.05), mon = actor(s, -0.9, 0, 0.35, 1.2);
  const b1 = blob(s, 0.7, 0.5), b2 = blob(s, -0.9, 0.35, 1.2);
  const rope = new THREE.Group(); s.add(rope);
  const rm = M('#e5c17a', { emissive: '#4a3410' });
  const seg = [];
  for (let i = 0; i < 14; i++) seg.push(ball(rope, 0.055, rm, 0, 0, 0));
  const wraps = [0, 1, 2].map(() => add(rope, new THREE.TorusGeometry(0.25, 0.03, 8, 28), rm, 0, 0, 0, { rx: Math.PI / 2 + 0.08 }));
  return {
    s,
    update(t) {
      const k = t - 4.3;
      const x = 1.5 - io(k, 0.2, 2.45, 0, 2.7);
      const hop = Math.abs(Math.sin(k * 8)) * 0.07;
      dt.mesh.position.set(x + 0.4, hop, 0.55); b1.position.set(x + 0.4, 0.014, 0.55);
      mon.mesh.position.set(x - 1.0, Math.abs(Math.cos(k * 8)) * 0.08, 0.35); b2.position.set(x - 1.0, 0.014, 0.35);
      dt.svg = P('dt', { mood: 'calm', aL: 6, aR: 6, eL: -4, eR: -4, lean: -9 + Math.sin(k * 8) * 2, tilt: -4 });
      mon.svg = P('mon', { mood: 'happy', walk: k * 9, aR: 82, eR: 6, aL: 40, eL: 60, lean: -6, look: -0.5 });
      wraps.forEach((w, i) => w.position.set(x + 0.4 + 0.1 - i * 0.02, 0.45 + i * 0.2 + hop, 0.57));
      seg.forEach((b, i) => { const u = i / 13; b.position.set(x - 0.55 + u * 0.75, 0.95 - u * 0.25 - Math.sin(u * Math.PI) * 0.12 + hop * u, 0.55); });
      const ck = ease(cl(k / 2.45)); camera.position.set(x - 0.35 + 1.7 - ck * 2.6, 1.0 + ck * 0.6, 7.6 - ck * 0.8); camera.userData.look = V(x - 0.35, 1.3, 0);
    },
  };
}

// ===== 4: đại náo tiệc =====
function banquet() {
  const s = makeScene({ bg: '#3a0f1e', fog: ['#3a0f1e', 14, 32], hemi: ['#ffe4c9', '#4a1a22', 1.45], sun: ['#ffd9a0', 2.0, [4, 9, 6]] });
  floor(s, tex(256, 256, (g) => { g.fillStyle = '#9c2638'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e0a94c'; g.lineWidth = 6; g.strokeRect(34, 34, 188, 188); g.beginPath(); g.arc(128, 128, 34, 0, 7); g.stroke(); }, 18, 18));
  const curtain = [M('#7d1730'), M('#98203c')];
  for (let i = 0; i < 42; i++) cyl(s, 0.34, 0.34, 9, curtain[i % 2], -12 + i * 0.6, 4.5, -6.2, { cast: false });
  box(s, 4.35, 1.05, 0.15, M('#f2c230'), 0, 4.05, -5.7);
  plane(s, 4.13, 0.84, new THREE.MeshBasicMaterial({ map: textTex(1230, 250, '#c9283a', [['TIỆC SẾP TỔNG', 140, '#ffe9a8', 132]]) }), 0, 4.05, -5.6);
  const lanterns = [];
  for (const [x, z] of [[-3.4, -3], [3.4, -3], [-2.2, -4.6], [2.2, -4.6], [-4, 0], [4, 0]]) {
    const g = new THREE.Group(); g.position.set(x, 5.4, z); s.add(g);
    cyl(g, 0.012, 0.012, 1.6, M('#222'), 0, 0.2, 0, { cast: false });
    const l = ball(g, 0.4, new THREE.MeshBasicMaterial({ color: '#ff6a3d' }), 0, -0.9, 0, { cast: false }); l.scale.y = 0.85;
    cyl(g, 0.2, 0.2, 0.1, M('#f2c230'), 0, -0.55, 0, { cast: false }); cyl(g, 0.2, 0.2, 0.1, M('#f2c230'), 0, -1.25, 0, { cast: false });
    lanterns.push(g);
  }
  const cloth = M('#fbf3e4'), foods = ['#f2a230', '#e2483b', '#79b85a', '#f6dcb2', '#ff9fb2'];
  const table = (x, z) => { cyl(s, 1.05, 1.25, 0.95, cloth, x, 0.48, z); cyl(s, 1.14, 1.14, 0.07, cloth, x, 0.99, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; cyl(s, 0.22, 0.2, 0.05, M('#fff'), x + Math.cos(a) * 0.65, 1.05, z + Math.sin(a) * 0.65); ball(s, 0.14, M(foods[i % 5]), x + Math.cos(a) * 0.65, 1.16, z + Math.sin(a) * 0.65); } };
  table(-3.2, -2.4); table(3.2, -2.4); table(-3.8, 2.0); table(3.9, 1.6);
  // bàn chính vỡ đôi
  const halves = [-1, 1].map((d) => { const g = new THREE.Group(); g.position.set(d * 0.8, 0, 1.0); s.add(g); box(g, 1.55, 0.12, 1.1, cloth, 0, 0.86, 0); box(g, 0.14, 0.82, 0.9, M('#7a4a2c'), d * 0.55, 0.41, 0); return g; });
  const cake = new THREE.Group(); s.add(cake);
  cyl(cake, 0.42, 0.42, 0.26, M('#ff9fb2'), 0, 1.06, 1.0); cyl(cake, 0.3, 0.3, 0.22, cloth, 0, 1.3, 1.0); cyl(cake, 0.19, 0.19, 0.2, M('#ff9fb2'), 0, 1.5, 1.0); ball(cake, 0.1, M('#e2483b'), 0, 1.68, 1.0);
  const debris = [];
  for (let i = 0; i < 34; i++) {
    const m = i % 3 === 0 ? cyl(s, 0.18, 0.18, 0.035, M('#fff'), 0, 0, 0) : i % 3 === 1 ? ball(s, 0.09 + rnd() * 0.08, M(foods[i % 5]), 0, 0, 0) : box(s, 0.14, 0.1, 0.12, M(['#ff9fb2', '#fbf3e4', '#f2c230'][i % 2 + (i % 5 === 0 ? 1 : 0)]), 0, 0, 0);
    m.userData = { v: V((rnd() < 0.5 ? -1 : 1) * (1.2 + rnd() * 3.6), 2.5 + rnd() * 5, -0.8 - rnd() * 3.2), w: V(rnd() * 12 - 6, rnd() * 12 - 6, rnd() * 12 - 6) };
    debris.push(m);
  }
  const ring = add(s, new THREE.TorusGeometry(1, 0.022, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true }), 0, 0.95, 1.0, { rx: Math.PI / 2, cast: false });
  const nk = actor(s, 0, 0, 0.2, 1.1);
  const shadow = blob(s, 0, 0.2, 1.1);
  return {
    s,
    update(t) {
      const hit = 8.5, k = t - hit;
      const up = t < 8.15 ? io(t, 7.2, 8.15, 0, 1.75) : io(t, 8.25, hit, 1.75, 0);
      const x = io(t, 6.75, 8.1, -2.2, 0);
      nk.mesh.position.set(x, up, 0.15); shadow.position.set(x, 0.014, 0.15); shadow.scale.setScalar(1 - up * 0.25);
      const staff = t < 8.2 ? io(t, 7.6, 8.15, 20, -35) : io(t, 8.3, hit, -35, 128);
      const aR = t < 8.2 ? io(t, 7.5, 8.1, 55, 165) : io(t, 8.3, hit, 165, 62);
      nk.svg = P('nk', { mood: k > 0 ? 'smug' : 'angry', staff, aR, eR: 8, aL: t < 8.2 ? io(t, 7.5, 8.1, 40, 140) : k > 0 ? 55 : 110, eL: k > 0 ? -105 : 20, walk: t < 7.2 ? t * 14 : null, talk: 0, lean: t < hit ? 0 : 5 * Math.exp(-k * 4) });
      halves.forEach((h, i) => { const d = i ? 1 : -1; h.rotation.z = k > 0 ? -d * io(k, 0, 0.3, 0, 0.5) : 0; h.position.y = k > 0 ? io(k, 0, 0.3, 0, -0.12) : 0; h.position.x = d * (0.8 + (k > 0 ? io(k, 0, 0.35, 0, 0.35) : 0)); });
      cake.visible = k < 0;
      debris.forEach((m) => {
        const { v, w } = m.userData; m.visible = k > 0;
        if (k > 0) { const y = 1.05 + v.y * k - 6.5 * k * k; m.position.set(v.x * k * 0.8, Math.max(0.06, y), 1.0 + v.z * k * 0.8); const kk = y > 0.06 ? k : 0.5; m.rotation.set(w.x * kk, w.y * kk, w.z * kk); }
      });
      ring.visible = k > 0 && k < 0.4; ring.scale.setScalar(0.3 + k * 9); ring.material.opacity = 1 - k / 0.4;
      lanterns.forEach((g, i) => (g.rotation.z = Math.sin(t * 2.2 + i) * 0.04 + (k > 0 ? Math.sin(k * 14 + i) * 0.18 * Math.exp(-k * 2.5) : 0)));
      lerpCam(t, 6.75, 9.6, V(-2.3, 1.15, 6.4), V(1.5, 1.9, 7.1), V(-0.7, 1.6, 0.2), V(0.1, 1.45, 0.4));
      if (k > 0 && k < 0.45) { const a = 0.17 * (1 - k / 0.45); camera.position.x += Math.sin(k * 85) * a; camera.position.y += Math.cos(k * 97) * a; }
    },
  };
}

// ===== 5: buffet =====
function buffet() {
  const s = makeScene({ bg: '#f2b45c', fog: ['#e8a55c', 14, 34], hemi: ['#fff0d6', '#7a5030', 1.65], sun: ['#fff0c8', 1.7, [-4, 8, 6]] });
  floor(s, tiles('#f6ead0', '#d8794a', 26, 26));
  box(s, 24, 9, 0.3, M('#2f7f76'), 0, 4.5, -6);
  box(s, 24, 1.7, 0.34, M('#fbf3e4'), 0, 0.85, -5.95);
  const wood = M('#7a4a2c'), steel = M('#cfd6df', { emissive: '#20252c' }), foods = ['#f2a230', '#e2483b', '#79b85a', '#f6dcb2', '#8a4a2a', '#ff9fb2'];
  box(s, 9, 1.15, 1.1, wood, 0, 0.58, -2.8); box(s, 9.2, 0.1, 1.25, M('#fbf3e4'), 0, 1.2, -2.8);
  for (let i = 0; i < 7; i++) {
    const x = -3.9 + i * 1.3;
    box(s, 1.0, 0.2, 0.75, steel, x, 1.33, -2.8);
    for (let j = 0; j < 22; j++) ball(s, 0.11 + rnd() * 0.05, M(foods[i % 6]), x - 0.35 + rnd() * 0.7, 1.45 + rnd() * 0.14, -3.05 + rnd() * 0.5);
    cyl(s, 0.012, 0.012, 2, M('#333'), x, 4.6, -2.8, { cast: false }); cyl(s, 0.1, 0.34, 0.3, M('#e2483b'), x, 3.5, -2.8, { cast: false }); ball(s, 0.11, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), x, 3.35, -2.8, { cast: false });
  }
  const signA = new THREE.MeshBasicMaterial({ map: textTex(900, 300, '#ffd23f', [['BUFFET', 190, '#b8272f', 158]], '#b8272f') });
  const signB = new THREE.MeshBasicMaterial({ map: textTex(900, 300, '#2f4b86', [['SỬA XE MÁY', 150, '#fff', 158]], '#fff') });
  const sign = new THREE.Group(); sign.position.set(0, 4.05, -2.0); s.add(sign);
  plane(sign, 3.3, 1.1, signA, 0, 0, 0.04, { cast: false }); plane(sign, 3.3, 1.1, signB, 0, 0, -0.04, { rx: Math.PI, cast: false });
  box(s, 0.05, 3, 0.05, wood, -1.75, 5.6, -2.0); box(s, 0.05, 3, 0.05, wood, 1.75, 5.6, -2.0);
  const bg = actor(s, 0, 0, 0.1, 1.15);
  box(s, 3.4, 0.14, 1.3, wood, 0, 1.02, 0.85); box(s, 3.2, 0.95, 0.1, M('#98582f'), 0, 0.48, 1.4);
  const stacks = [];
  for (const [x, z, n] of [[-1.15, 0.95, 13], [1.2, 0.9, 10], [-0.62, 1.25, 6]]) for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); s.add(g);
    cyl(g, 0.34, 0.26, 0.045, M('#fff'), 0, 0, 0); cyl(g, 0.2, 0.2, 0.05, M(foods[(i * 3) % 6]), 0, 0.004, 0);
    g.position.set(x + (rnd() - 0.5) * 0.05, 1.12 + i * 0.075, z); g.userData = { at: 9.65 + i * (1.35 / n) }; stacks.push(g);
  }
  const drumstick = new THREE.Group(); s.add(drumstick);
  const dm = ball(drumstick, 0.17, M('#b0632f'), 0, 0, 0); dm.scale.y = 1.35; cyl(drumstick, 0.045, 0.045, 0.28, M('#f5efe2'), 0, -0.3, 0); ball(drumstick, 0.07, M('#f5efe2'), 0, -0.45, 0);
  return {
    s,
    update(t) {
      const flip = io(t, 10.42, 10.66);
      sign.rotation.x = flip * Math.PI;
      const eating = t < 10.5;
      const bite = Math.abs(Math.sin(t * 13));
      bg.mesh.position.y = 0.4 + (eating ? bite * 0.04 : 0);
      bg.svg = P('bg', { sit: true, mood: eating ? 'happy' : 'worry', talk: eating ? bite * 0.8 : 0, aR: eating ? 100 + bite * 30 : 40, eR: eating ? 105 : 20, aL: eating ? 55 : 40, eL: eating ? 60 : 20, look: eating ? 0 : io(t, 10.5, 10.75, 0, 0.45) });
      stacks.forEach((g) => { g.visible = t > g.userData.at; g.scale.setScalar(back((t - g.userData.at) / 0.15)); });
      drumstick.visible = eating;
      drumstick.position.set(0.55 - bite * 0.2, 1.62 + bite * 0.28, 0.62); drumstick.rotation.z = 0.7;
      lerpCam(t, 9.6, 11.45, V(1.9, 2.0, 6.9), V(-0.5, 2.55, 6.1), V(0, 1.9, -0.4), V(0, 2.2, -0.8));
    },
  };
}

// ===== 6: thiên đình =====
function heaven() {
  const s = makeScene({ bg: '#9fd6ff', fog: ['#bfe4ff', 18, 70], hemi: ['#ffffff', '#8fa9d8', 1.7], sun: ['#fff3d0', 1.6, [5, 9, 6]] });
  s.add(sky('#2f6fd6', '#9fd2ff', '#fff0d0'));
  const white = M('#ffffff', { emissive: '#4a5570' });
  const puff = (x, y, z, r, n = 7, parent = s) => { for (let i = 0; i < n; i++) ball(parent, r * (0.55 + rnd() * 0.5), white, x + (i - n / 2) * r * 0.62, y + (rnd() - 0.5) * r * 0.45, z + (rnd() - 0.5) * r, { cast: false }); };
  const FY = 14;
  const doors = [-1, 1].map((d) => { const g = new THREE.Group(); s.add(g); for (let i = 0; i < 48; i++) puff(d * (0.5 + rnd() * 4.5), FY - 0.55, -4 + rnd() * 6.5, 0.55, 4, g); puff(d * 0.55, FY - 0.45, 0.5, 0.5, 4, g); return g; });
  const gold = M('#ffc93c', { emissive: '#4d3200' }), red = M('#d9453a');
  for (const x of [-2.6, 2.6]) { cyl(s, 0.24, 0.24, 4.2, red, x, FY + 2.1, -2.4); cyl(s, 0.36, 0.36, 0.25, gold, x, FY + 0.1, -2.4); cyl(s, 0.36, 0.36, 0.25, gold, x, FY + 4.1, -2.4); }
  box(s, 6.4, 0.55, 0.7, red, 0, FY + 4.45, -2.4); box(s, 7.2, 0.22, 1.1, gold, 0, FY + 4.85, -2.4); box(s, 5.4, 0.22, 0.9, gold, 0, FY + 5.15, -2.4);
  plane(s, 2.3, 0.72, new THREE.MeshBasicMaterial({ map: textTex(720, 220, '#1f3a63', [['THIÊN ĐÌNH', 105, '#ffd23f', 116]], '#ffd23f') }), 0, FY + 3.4, -2.0);
  for (let i = 0; i < 16; i++) puff(-16 + rnd() * 32, 3 + rnd() * 17, -14 - rnd() * 18, 0.7 + rnd() * 0.7);
  for (let i = 0; i < 8; i++) puff((i % 2 ? 1 : -1) * (1.6 + rnd() * 2), 4 + i * 1.15, -1.5 - rnd() * 2, 0.6, 5);
  // trần gian phía dưới
  floor(s, noise('#6cbf55', ['#58a843', '#8cd468', '#3f8a38'], 2600, 14, 14), 0, 200);
  for (let i = 0; i < 90; i++) { const x = -22 + rnd() * 44, z = -26 + rnd() * 30; if (Math.abs(x) < 1.5 && Math.abs(z) < 2) continue; cyl(s, 0.08, 0.1, 0.6, M('#6b4228'), x, 0.3, z); cyl(s, 0, 0.5 + rnd() * 0.3, 1.3, M(['#2f8a4a', '#3f9f56'][i % 2]), x, 1.2, z, { seg: 8 }); }
  const st = actor(s, 0, FY, 0.2, 1.05);
  const cup = new THREE.Group(); s.add(cup);
  const glass = M('#bff0ff', { emissive: '#2a5a66' });
  cyl(cup, 0.17, 0.12, 0.34, glass, 0, 0, 0);
  const shards = [];
  for (let i = 0; i < 12; i++) { const m = add(s, new THREE.TetrahedronGeometry(0.09 + rnd() * 0.06), glass, 0, 0, 0); m.userData = { v: V((rnd() - 0.5) * 3.2, 1.2 + rnd() * 2.2, rnd() * 1.6) }; shards.push(m); }
  return {
    s,
    update(t) {
      const drop = 11.88, land = 12.22, open = 12.55;
      const holding = t < drop;
      const cupY = io(t, drop, land, 1.15, 0.17);
      cup.visible = t >= drop && t < land;
      cup.position.set(0.72, FY + (t < land ? cupY : 0.17), 0.65); cup.rotation.z = (t - drop) * 5;
      shards.forEach((m) => { const k = t - land; m.visible = k > 0 && t < open + 0.12; const { v } = m.userData; m.position.set(0.72 + v.x * k, Math.max(FY + 0.05, FY + 0.15 + v.y * k - 6 * k * k), 0.65 + v.z * k); m.rotation.set(k * 7, k * 5, k * 3); });
      const o = io(t, open, open + 0.28);
      doors[0].position.x = -o * 2.4; doors[1].position.x = o * 2.4;
      const f = Math.max(0, t - open - 0.1);
      const y = FY - Math.min(FY - 0.05, 4.2 * f * f + 2.2 * f);
      st.mesh.position.y = y;
      st.roll = f > 0 ? Math.sin(f * 7) * 0.22 : 0;
      const falling = f > 0;
      st.svg = P('st', { cup: holding, mood: falling ? 'shock' : t > land ? 'worry' : 'flat', talk: 0, aR: falling ? 150 + Math.sin(t * 25) * 15 : holding ? 80 : 45, eR: falling ? 10 : holding ? 25 : 15, aL: falling ? 150 + Math.cos(t * 23) * 15 : 18, eL: falling ? 10 : 14, look: !holding && !falling ? 0.35 : 0 });
      if (t < open) lerpCam(t, 11.45, open, V(-1.5, FY + 1.2, 6.8), V(0.4, FY + 1.7, 6.0), V(0.1, FY + 1.55, 0), V(0.15, FY + 1.25, 0));
      else {
        const k = ease(cl((t - open) / 0.9));
        camera.position.set(0.4 + k * 0.3, FY + 1.7 + (y - FY) * 0.92 + k * 1.6, 6.0 + k * 0.8);
        camera.userData.look = V(0.1, y + 1.1, 0);
      }
    },
  };
}

// ---------- phụ đề: 1–2 từ mỗi lần ----------
const CAPS = [{"w": "Bạn là", "s": 0.229, "e": 0.648}, {"w": "HR", "s": 0.648, "e": 1.176}, {"w": "Hôm nay", "s": 1.676, "e": 2.057}, {"w": "bạn", "s": 2.057, "e": 2.248}, {"w": "phỏng vấn", "s": 2.248, "e": 2.629}, {"w": "bốn người", "s": 2.629, "e": 3.31}, {"w": "Một người", "s": 3.429, "e": 3.848}, {"w": "bị bắt cóc", "s": 3.848, "e": 4.305}, {"w": "nhiều hơn", "s": 4.305, "e": 4.762}, {"w": "số lần", "s": 4.762, "e": 5.105}, {"w": "bạn đi làm", "s": 5.105, "e": 5.562}, {"w": "đúng giờ", "s": 5.562, "e": 6.205}, {"w": "Một người", "s": 6.438, "e": 6.819}, {"w": "từng đại náo", "s": 6.819, "e": 7.429}, {"w": "công ty cũ", "s": 7.429, "e": 8.148}, {"w": "đập luôn", "s": 8.229, "e": 8.648}, {"w": "tiệc của", "s": 8.648, "e": 9.029}, {"w": "sếp tổng", "s": 9.029, "e": 9.633}, {"w": "Một người", "s": 9.714, "e": 10.095}, {"w": "ăn buffet", "s": 10.095, "e": 10.781}, {"w": "đến khi quán", "s": 10.781, "e": 11.314}, {"w": "đổi nghề", "s": 11.314, "e": 11.919}, {"w": "Một người", "s": 11.974, "e": 12.431}, {"w": "làm vỡ", "s": 12.431, "e": 12.85}, {"w": "cái cốc", "s": 12.85, "e": 13.269}, {"w": "rồi bị đuổi", "s": 13.269, "e": 13.841}, {"w": "xuống", "s": 13.841, "e": 14.069}, {"w": "trần gian", "s": 14.069, "e": 14.598}, {"w": "Và một", "s": 14.793, "e": 15.136}, {"w": "con ngựa", "s": 15.136, "e": 16.3}];
// đổi mốc thời gian video (theo giọng) sang mốc dựng cảnh
const WARP = [[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0],[17,15.8]];
const warp = (T) => { let i = 1; while (i < WARP.length - 1 && T >= WARP[i][0]) i++; const [a, x] = WARP[i - 1], [b, y] = WARP[i]; return x + ((T - a) / (b - a)) * (y - x); };
// tên nhỏ dưới mỗi nhân vật ở lần đầu xuất hiện
const TAGS = [[3.4, 5.6, 'ĐƯỜNG TĂNG'], [6.45, 8.0, 'NGỘ KHÔNG'], [9.65, 10.9, 'BÁT GIỚI'], [11.95, 13.2, 'SA TĂNG']];

const out = document.getElementById('out');
const g = out.getContext('2d');
let vignette, shots;
function drawOverlay(t) {
  g.drawImage(renderer.domElement, 0, 0, W, H);
  g.fillStyle = vignette; g.fillRect(0, 0, W, H);
  const stroke = (text, x, y, size, fill, font = 'BVP', lw = 0.17) => {
    g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size * lw; g.strokeStyle = '#0d0b12';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.strokeText(text, x, y);
    g.shadowColor = 'transparent'; g.fillStyle = fill; g.fillText(text, x, y);
  };
  for (const [a, b, name] of TAGS) if (t >= a && t < b) {
    const k = back((t - a) / 0.25);
    g.save(); g.translate(W / 2, 145); g.scale(k, k); stroke(name, 0, 0, 74, '#ffd23f', 'Phudu', 0.2); g.restore();
  }
  const c = CAPS.find((c) => t >= c.s && t < c.e);
  if (c) {
    const k = 0.82 + 0.18 * back((t - c.s) / 0.13);
    g.save(); g.translate(W / 2, 1410); g.scale(k, k); stroke(c.w, 0, 0, 104, '#fff'); g.restore();
  }
}

async function renderAt(T) {
  const t = warp(T);
  const idx = t < 2.45 ? 0 : t < 4.3 ? 1 : t < 6.75 ? 2 : t < 9.6 ? 3 : t < 11.45 ? 4 : t < 13.62 ? 5 : 0;
  const sh = shots[idx];
  sh.update(t);
  camera.position.x += Math.sin(t * 1.7) * 0.025; camera.position.y += Math.sin(t * 2.3) * 0.018;
  camera.lookAt(camera.userData.look);
  const live = actors.filter((a) => a.group === sh.s && a.mesh.visible && a.svg);
  await Promise.all(live.map(paint));
  for (const a of live) {
    const m = a.mesh;
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), a.roll);
    if (a.flip) m.scale.x = -Math.abs(m.scale.x);
  }
  renderer.render(sh.s, camera);
  drawOverlay(T);
}

async function init() {
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'TIỆC SẾP TỔNG SỬA XE MÁY ĐÌNH VIỄN CHÍ BẢO ĐƯỜNG NGỘ BÁT')]);
  shots = [office(), lineup(), canyon(), banquet(), buffet(), heaven()];
  vignette = g.createRadialGradient(W / 2, H * 0.47, H * 0.28, W / 2, H * 0.5, H * 0.68);
  vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(8,4,18,0.46)');
}
window.ready = init();
window.frame = async (t) => { await renderAt(t); return out.toDataURL('image/jpeg', 0.93); };
