import * as THREE from 'three';
import { person, wrap } from './chars_full.js';
import { LOGO, LOGO_RATIO } from './logo.js';
import { handDraw, refSeeds } from './hand.js';
import { horse1 } from './horse_full.js';
import { makePost, makeLayers, camAt } from './fx2.js';

const W = 1080, H = 1920;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const io = (t, a, b, from = 0, to = 1) => from + (to - from) * ease(cl((t - a) / (b - a)));
const back = (x) => { x = cl(x); const c = 2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const V3 = V;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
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
const rimC = document.createElement('canvas'); rimC.width = 700 * SC; rimC.height = 750 * SC;
async function paint(a) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(a.svg, REF[a.kind]), a.c.width, a.c.height));
  await img.decode();
  const g = a.c.getContext('2d'), w = a.c.width, h = a.c.height, [rim, warm, cool] = a.group.userData.light;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(w * 0.2, h * 0.15, w * 0.8, h * 0.85);
  gr.addColorStop(0, warm); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, cool);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const q = rimC.getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.drawImage(img, 0, 0);
  q.globalCompositeOperation = 'destination-out'; q.drawImage(img, -12, 7);
  q.globalCompositeOperation = 'source-in'; q.fillStyle = rim; q.fillRect(0, 0, w, h);
  g.drawImage(rimC, 0, 0);
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.drawImage(img, 0, 0);
  q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgba(16,12,40,0.5)'; q.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-over'; g.drawImage(rimC, 24, 20);
  a.t.needsUpdate = true;
}
async function paintIf(a) { if (a.svg !== a.last) { await paint(a); a.last = a.svg; } }
const glowTex = tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 4, 128, 128, 126); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
function glow(parent, x, y, z, size, color, opacity = 0.7) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), opacity: opacity * 0.42, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.position.set(x, y, z); m.scale.setScalar(size); parent.add(m); return m;
}
const P = (kind, o) => person({ kind, ...o });
const REF = { horse: refSeeds(horse1({})) };
for (const [k, mood] of [['hr', 'flat'], ['dt', 'calm'], ['nk', 'smug'], ['bg', 'happy'], ['st', 'worry'], ['mon', 'grin']]) REF[k] = refSeeds(person({ kind: k, mood }));
const blinkAt = (t, off) => ((t + off) % 2.7) < 0.12;

// ---------- cảnh ----------
const scenes = [];
function makeScene({ bg, fog, hemi = ['#ffffff', '#8a7a6a', 1.6], sun = ['#fff2da', 1.7, [4, 8, 5]] }) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  if (fog) s.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  const white = new THREE.Color('#ffffff');
  s.add(new THREE.HemisphereLight(new THREE.Color(hemi[0]).lerp(white, 0.6), new THREE.Color(hemi[1]).lerp(new THREE.Color('#4a5478'), 0.55), hemi[2] * 0.72));
  const back2 = new THREE.DirectionalLight('#9dbcff', 1.25); back2.position.set(-sun[2][0], 4, -6); s.add(back2);
  const d = new THREE.DirectionalLight(new THREE.Color(sun[0]).lerp(white, 0.6), sun[1] * 1.28); d.position.set(...sun[2]); d.shadow.radius = 3;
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
  const s = makeScene({ bg: '#20324a', fog: ['#6f86ab', 7.5, 30], hemi: ['#fff4e6', '#6d5446', 1.5], sun: ['#ffe3b5', 1.9, [-5, 7, 5]] });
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
  const lamp = new THREE.PointLight('#fff0d4', 3, 8, 1.6); lamp.position.set(0, 4.2, -0.8); s.add(lamp);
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
  const hr = actor(s, 0, 0.46, -0.35, 1.15); hr.kind = 'hr';
  // hồ sơ + cọng cỏ
  const folders = [['#f2c230', -0.95, 0.25], ['#58b7e8', 0.05, -0.18], ['#f08a62', 0.98, 0.12]].map(([c, x, r]) => {
    const g = new THREE.Group(); desk.add(g);
    box(g, 0.78, 0.09, 0.56, M(c), 0, 0, 0); box(g, 0.56, 0.095, 0.34, M('#fbf8f2'), 0, 0.004, 0.02); box(g, 0.28, 0.092, 0.1, M(c), -0.2, 0, -0.32);
    g.userData = { x, r }; return g;
  });
  const grass = new THREE.Group(); desk.add(grass);
  const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' });
  for (const [dx, rz, h] of [[0, 0.1, 0.6], [-0.08, 0.55, 0.45], [0.09, -0.45, 0.4]]) { const b = ball(grass, 0.5, gm, dx, 0, 0); b.scale.set(0.07, h, 0.02); b.rotation.z = rz; }
  glow(s, 0, 4.4, -0.9, 2.6, '#ffc874', 0.8); glow(s, 0, 3.2, -4.2, 8, '#ffdfae', 0.22);
  s.userData.light = ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(30,40,110,0.34)'];
  const hs = actor(s, 6, 0.0, 2.0, 0.9); hs.kind = 'horse';
  const hsShadow = blob(s, 6, 2.0, 1.9);
  return {
    s,
    update(t, T) {
      const outro = t > 5;
      const drops = [0.22, 0.52, 0.82];
      folders.forEach((f, i) => {
        const k = outro ? 9 : t - drops[i];
        f.visible = k > -0.3;
        const fall = k < 0 ? io(k, -0.3, 0, 3.2, 0) : Math.abs(Math.sin(k * 15)) * 0.3 * Math.exp(-k * 7);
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
        const hit = [0.12, 0.29, 0.47].reduce((a, d) => a + (T > d && T < d + 0.2 ? Math.sin(((T - d) / 0.2) * Math.PI) : 0), 0);
        const smug = T >= 0.64;
        const o = {
          sit: true, et: T, sq: hit * 0.07 - (smug ? 0.06 * Math.exp(-(T - 0.64) * 10) : 0),
          mood: smug ? 'smug' : hit > 0.2 ? 'shock' : T > 0.5 ? 'worry' : 'flat',
          look: T < 0.55 ? [-0.55, 0.05, 0.55][Math.min(2, Math.max(0, Math.floor((T - 0.05) / 0.17)))] : 0,
          emote: smug ? ['sparkle'] : T > 0.48 ? ['sweat', 'gloom'] : hit > 0.2 ? ['!'] : [],
          tilt: smug ? -7 : 0, aL: 38 + hit * 60, aR: 38 + hit * 60, eL: -70, eR: -70, blink: blinkAt(T, 1.8) && smug,
        };
        hr.svg = P('hr', o);
      } else {
        const k = t - 13.62;
        hs.mesh.visible = true; hsShadow.visible = true;
        const x = io(k, 0, 0.6, 3.6, 0.15);
        hs.mesh.position.set(x - 0.1, k < 0.6 ? Math.abs(Math.sin(k * 17)) * 0.08 : 0, 2.05); hsShadow.position.set(x, 0.014, 2.05);
        hs.flip = true;
        const grin = T >= 14.5;
        hs.svg = horse1({ walk: k < 0.6 ? k * 17 : null, t: T, mood: grin ? 'grin' : k > 0.6 ? 'smug' : 'flat', sparkle: grin, chew: !grin && k > 0.6 ? T : null, blink: blinkAt(T, 0.4) });
        const surprised = T > 14.0 && T < 14.55;
        hr.svg = P('hr', { sit: true, et: T, mood: surprised ? 'scared' : 'flat', emote: surprised ? ['!', 'lines'] : T >= 14.55 ? ['sweat', 'gloom'] : [], sq: surprised ? -0.1 * Math.exp(-(T - 14.0) * 6) : 0, look: io(k, 0.1, 0.5, 0, 0.7), aL: surprised ? 130 : 38, aR: surprised ? 130 : 38, eL: surprised ? 20 : -70, eR: surprised ? 20 : -70 });
      }
    },
  };
}

// ===== 2: bốn ứng viên =====
function lineup() {
  const s = makeScene({ bg: '#20324a', fog: ['#7186a8', 9.5, 32], hemi: ['#fff4e6', '#6d5446', 1.55], sun: ['#ffe3b5', 1.8, [5, 8, 6]] });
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
  glow(s, 0, 5.6, -4, 9, '#ffe2b0', 0.3);
  for (const x of [-4.2, 0, 4.2]) glow(s, x, 3.6, -5.5, 4.2, '#bfe0ff', 0.35);
  for (const x of [-9.4, 9.4]) for (const z of [-5, -1, 3]) { cyl(s, 0.34, 0.4, 9, M('#7a281f'), x, 4.5, z); glow(s, x * 0.82, 4.2, z, 1.6, '#ffb45a', 0.8); }
  s.userData.light = ['rgba(235,242,255,0.9)', 'rgba(255,240,220,0.07)', 'rgba(40,40,110,0.32)'];
  const spots = [['dt', -1.38, -0.9], ['nk', -0.47, 0.15], ['bg', 0.52, -0.75], ['st', 1.36, 0.2]];
  const cast = spots.map(([k, x, z]) => ({ k, x, z, a: actor(s, x, 0, z, 0.95), b: blob(s, x, z, 0.9) }));
  cast.forEach((c) => (c.a.kind = c.k));
  const hr = actor(s, -1.0, -0.75, 3.3, 1.0); hr.kind = 'hr';
  return {
    s,
    update(t, T) {
      const k = t - 2.45;
      cast.forEach((c, i) => {
        const at = 0.08 + i * 0.2, p = back((k - at) / 0.3), age = k - at;
        c.a.mesh.visible = age > 0; c.b.visible = c.a.mesh.visible;
        const hop = age > 0.3 ? Math.abs(Math.sin((T + i * 0.31) * 7.5)) : 0;
        c.a.mesh.position.y = (age < 0.3 ? Math.sin(cl(age / 0.3) * Math.PI) * 0.5 : hop * (i === 1 || i === 2 ? 0.14 : 0.03));
        c.a.mesh.scale.set(0.95, 0.95 * p, 0.95);
        const late = T > 2.05;
        const act = {
          dt: { mood: 'calm', aL: 34, aR: 34, eL: -120, eR: -120, tilt: Math.sin(T * 3) * 6, emote: late ? ['sparkle'] : [] },
          nk: { mood: late ? 'grin' : 'smug', aL: late ? 150 : 55, aR: 55 + Math.sin(T * 14) * 25, eL: late ? 20 : -105, eR: -105, tilt: Math.sin(T * 6) * 7 },
          bg: { mood: late ? 'grin' : 'happy', aR: 140 + Math.sin(T * 14) * 28, eR: 30, aL: 30, emote: late ? ['heart'] : [], tilt: Math.sin(T * 5) * 8 },
          st: { mood: late ? 'scared' : 'worry', aL: 30, aR: 30, eL: -90, eR: -90, emote: ['sweat'], bob: Math.sin(T * 40) * (late ? 4 : 1) },
        }[c.k];
        c.a.svg = P(c.k, { ...act, et: T + i, sq: age < 0.5 ? Math.sin(age * 22) * 0.16 * Math.exp(-age * 6) : hop * -0.03, blink: act.mood === 'flat' && blinkAt(T, i) });
      });
      hr.svg = P('hr', { back: true, et: T, aL: 25, aR: 25, tilt: Math.sin(T * 3) * 6, emote: T > 2.0 ? ['sweat'] : [], bob: Math.sin(T * 5) * 4 });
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
  glow(s, -14, 7, -34, 26, '#ffb45a', 0.75);
  s.userData.light = ['rgba(255,214,180,0.92)', 'rgba(255,205,170,0.10)', 'rgba(50,25,120,0.38)'];
  const dt = actor(s, 0.7, 0, 0.5, 1.05), mon = actor(s, -0.9, 0, 0.35, 1.2); dt.kind = 'dt'; mon.kind = 'mon';
  const b1 = blob(s, 0.7, 0.5), b2 = blob(s, -0.9, 0.35, 1.2);
  const rope = new THREE.Group(); s.add(rope);
  const rm = M('#e5c17a', { emissive: '#4a3410' });
  const seg = [];
  for (let i = 0; i < 14; i++) seg.push(ball(rope, 0.055, rm, 0, 0, 0));
  const wraps = [0, 1, 2].map(() => add(rope, new THREE.TorusGeometry(0.25, 0.03, 8, 28), rm, 0, 0, 0, { rx: Math.PI / 2 + 0.08 }));
  return {
    s,
    update(t, T) {
      const k = t - 4.3;
      const x = 1.5 - io(k, 0.2, 2.45, 0, 2.7);
      const hop = Math.abs(Math.sin(k * 8)) * 0.1;
      dt.mesh.position.set(x + 0.4, hop, 0.55); b1.position.set(x + 0.4, 0.014, 0.55);
      mon.mesh.position.set(x - 1.0, Math.abs(Math.cos(k * 8)) * 0.16, 0.35); b2.position.set(x - 1.0, 0.014, 0.35);
      const proud = T >= 5.08, tired = T >= 3.4 && !proud;
      dt.svg = P('dt', { et: T, mood: proud ? 'sparkle' : tired ? 'flat' : 'calm', emote: proud ? ['sparkle'] : tired ? ['sweat'] : [], aL: 6, aR: 6, eL: -4, eR: -4, lean: proud ? 0 : -9 + Math.sin(k * 8) * 3, tilt: proud ? Math.sin(T * 12) * 4 : -6, sq: Math.sin(k * 16) * 0.025 });
      mon.svg = P('mon', { et: T, mood: proud ? 'scared' : 'grin', emote: proud ? ['?'] : T > 3.35 ? ['sparkle'] : [], walk: k * 9, aR: 82, eR: 6, aL: 110 + Math.sin(T * 13) * 30, eL: 40, lean: -6, look: proud ? 0.4 : -0.5, sq: Math.cos(k * 16) * 0.05 });
      this.ax = x;
      wraps.forEach((w, i) => w.position.set(x + 0.4 + 0.1 - i * 0.02, 0.45 + i * 0.2 + hop, 0.57));
      seg.forEach((b, i) => { const u = i / 13; b.position.set(x - 0.55 + u * 0.75, 0.95 - u * 0.25 - Math.sin(u * Math.PI) * 0.12 + hop * u, 0.55); });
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
  plane(s, 4.13, 0.84, new THREE.MeshBasicMaterial({ map: textTex(1230, 250, '#c9283a', [['TIỆC THIÊN CUNG', 118, '#ffe9a8', 132]]) }), 0, 4.05, -5.6);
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
  for (const x of [-7, 7]) for (const z of [-4.5, -0.5, 3.5]) { cyl(s, 0.34, 0.4, 9, M('#d9a441'), x, 4.5, z); glow(s, x * 0.86, 3.4, z, 1.8, '#ffb45a', 0.75); }
  for (const [x, z] of [[-6, -2], [6, -3.5], [-5.4, 3.2], [5.6, 4]]) table(x, z);
  for (const g of lanterns) glow(g, 0, -0.9, 0.1, 2.2, '#ff7a3a', 0.65);
  glow(s, 0, 4.05, -5.2, 6, '#ffcf6a', 0.3);
  s.userData.light = ['rgba(255,222,196,0.92)', 'rgba(255,220,190,0.09)', 'rgba(60,20,100,0.36)'];
  const nk = actor(s, 0, 0, 0.2, 1.1); nk.kind = 'nk';
  const shadow = blob(s, 0, 0.2, 1.1);
  return {
    s,
    update(t, T) {
      const hit = 8.5, k = t - hit;
      const up = t < 8.15 ? io(t, 7.2, 8.15, 0, 1.75) : io(t, 8.25, hit, 1.75, 0);
      const x = io(t, 6.75, 8.1, -2.2, 0);
      nk.mesh.position.set(x, up, 0.15); this.ax = x; this.ay = up; shadow.position.set(x, 0.014, 0.15); shadow.scale.setScalar(1 - up * 0.25);
      const staff = t < 8.2 ? io(t, 7.6, 8.15, 20, -35) : io(t, 8.3, hit, -35, 128);
      const aR = t < 8.2 ? io(t, 7.5, 8.1, 55, 165) : io(t, 8.3, hit, 165, 62);
      const rage = T >= 6.65 && k < 0, face = T >= 8.4;
      nk.svg = P('nk', { et: T, mood: face ? 'smug' : k > 0 ? 'grin' : rage ? 'rage' : 'smug', emote: face ? ['sparkle'] : k > 0 ? ['lines'] : rage ? ['vein', 'lines'] : [], staff, aR, eR: 8, aL: t < 8.2 ? io(t, 7.5, 8.1, 40, 140) : k > 0 ? 55 : 110, eL: k > 0 ? -105 : 20, walk: t < 7.2 ? t * 14 : null, lean: t < hit ? 0 : 5 * Math.exp(-k * 4),
        sq: k > 0 ? 0.24 * Math.exp(-k * 9) * Math.cos(k * 26) : up > 0.2 ? -0.1 : rage ? Math.sin(T * 30) * 0.03 : 0, tilt: face ? -9 : rage ? Math.sin(T * 38) * 3 : 0 });
      halves.forEach((h, i) => { const d = i ? 1 : -1; h.rotation.z = k > 0 ? -d * io(k, 0, 0.3, 0, 0.5) : 0; h.position.y = k > 0 ? io(k, 0, 0.3, 0, -0.12) : 0; h.position.x = d * (0.8 + (k > 0 ? io(k, 0, 0.35, 0, 0.35) : 0)); });
      cake.visible = k < 0;
      debris.forEach((m) => {
        const { v, w } = m.userData; m.visible = k > 0;
        if (k > 0) { const y = 1.05 + v.y * k - 6.5 * k * k; m.position.set(v.x * k * 0.8, Math.max(0.06, y), 1.0 + v.z * k * 0.8); const kk = y > 0.06 ? k : 0.5; m.rotation.set(w.x * kk, w.y * kk, w.z * kk); }
      });
      ring.visible = k > 0 && k < 0.4; ring.scale.setScalar(0.3 + k * 9); ring.material.opacity = 1 - k / 0.4;
      lanterns.forEach((g, i) => (g.rotation.z = Math.sin(t * 2.2 + i) * 0.04 + (k > 0 ? Math.sin(k * 14 + i) * 0.18 * Math.exp(-k * 2.5) : 0)));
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
  const signB = new THREE.MeshBasicMaterial({ map: textTex(900, 300, '#2f4b86', [], '#fff') });
  const sign = new THREE.Group(); sign.position.set(0, 4.05, -2.0); s.add(sign);
  plane(sign, 3.3, 1.1, signA, 0, 0, 0.04, { cast: false }); plane(sign, 3.3, 1.1, signB, 0, 0, -0.04, { rx: Math.PI, cast: false });
  box(s, 0.05, 3, 0.05, wood, -1.75, 5.6, -2.0); box(s, 0.05, 3, 0.05, wood, 1.75, 5.6, -2.0);
  for (let i = 0; i < 7; i++) glow(s, -3.9 + i * 1.3, 3.3, -2.7, 1.1, '#ffd27a', 0.8);
  glow(s, 0, 5, -5, 10, '#ffe0a0', 0.25);
  s.userData.light = ['rgba(255,246,222,0.9)', 'rgba(255,240,210,0.08)', 'rgba(40,40,100,0.30)'];
  const bg = actor(s, 0, 0, 0.1, 1.15); bg.kind = 'bg';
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
    update(t, T) {
      const flip = io(t, 10.42, 10.66);
      sign.rotation.x = flip * Math.PI;
      const eating = T < 10.62;
      const bite = Math.abs(Math.sin(T * 15));
      const love = T > 9.45 && T < 10.1;
      bg.mesh.position.y = 0.4 + (eating ? bite * 0.07 : 0);
      bg.svg = P('bg', { sit: true, et: T, mood: eating ? (love ? 'sparkle' : bite > 0.5 ? 'grin' : 'happy') : 'cry', talk: eating && !love && bite <= 0.5 ? bite : 0,
        emote: eating ? (love ? ['heart', 'crumbs'] : ['crumbs']) : ['?'], aR: eating ? 100 + bite * 38 : 150 + Math.sin(T * 20) * 14, eR: eating ? 105 : 15, aL: eating ? 55 + bite * 40 : 150 + Math.cos(T * 22) * 14, eL: eating ? 60 : 15,
        sq: eating ? (bite - 0.5) * 0.09 : -0.14 * Math.exp(-(T - 10.62) * 6), tilt: eating ? Math.sin(T * 7) * 7 : Math.sin(T * 25) * 3 });
      stacks.forEach((g) => { g.visible = t > g.userData.at; g.scale.setScalar(back((t - g.userData.at) / 0.15)); });
      drumstick.visible = eating;
      drumstick.position.set(0.55 - bite * 0.2, 1.62 + bite * 0.28, 0.62); drumstick.rotation.z = 0.7;
    },
  };
}

// ===== 6: thiên đình =====
function heaven() {
  const s = makeScene({ bg: '#9fd6ff', fog: ['#bfe4ff', 18, 70], hemi: ['#ffffff', '#8fa9d8', 1.7], sun: ['#fff3d0', 1.6, [5, 9, 6]] });
  s.add(sky('#2f6fd6', '#9fd2ff', '#fff0d0'));
  const white = M('#f4f7ff', { emissive: '#2c3650' });
  const puff = (x, y, z, r, n = 7, parent = s) => { for (let i = 0; i < n; i++) ball(parent, r * (0.55 + rnd() * 0.5), white, x + (i - n / 2) * r * 0.62, y + (rnd() - 0.5) * r * 0.45, z + (rnd() - 0.5) * r, { cast: false }); };
  const FY = 14;
  const doors = [-1, 1].map((d) => { const g = new THREE.Group(); s.add(g); for (let i = 0; i < 48; i++) puff(d * (0.5 + rnd() * 4.5), FY - 0.55, -4 + rnd() * 6.5, 0.55, 4, g); puff(d * 0.55, FY - 0.45, 0.5, 0.5, 4, g); return g; });
  const gold = M('#ffc93c', { emissive: '#4d3200' }), red = M('#d9453a');
  for (const x of [-2.6, 2.6]) { cyl(s, 0.24, 0.24, 4.2, red, x, FY + 2.1, -2.4); cyl(s, 0.36, 0.36, 0.25, gold, x, FY + 0.1, -2.4); cyl(s, 0.36, 0.36, 0.25, gold, x, FY + 4.1, -2.4); }
  box(s, 6.4, 0.55, 0.7, red, 0, FY + 4.45, -2.4); box(s, 7.2, 0.22, 1.1, gold, 0, FY + 4.85, -2.4); box(s, 5.4, 0.22, 0.9, gold, 0, FY + 5.15, -2.4);
  plane(s, 2.3, 0.72, new THREE.MeshBasicMaterial({ map: textTex(720, 220, '#1f3a63', [['THIÊN ĐÌNH', 105, '#ffd23f', 116]], '#ffd23f') }), 0, FY + 3.85, -2.0);
  for (let i = 0; i < 16; i++) puff(-16 + rnd() * 32, 3 + rnd() * 17, -14 - rnd() * 18, 0.7 + rnd() * 0.7);
  for (let i = 0; i < 8; i++) puff((i % 2 ? 1 : -1) * (1.6 + rnd() * 2), 4 + i * 1.15, -1.5 - rnd() * 2, 0.6, 5);
  // trần gian phía dưới
  floor(s, noise('#6cbf55', ['#58a843', '#8cd468', '#3f8a38'], 2600, 14, 14), 0, 200);
  for (let i = 0; i < 90; i++) { const x = -22 + rnd() * 44, z = -26 + rnd() * 30; if (Math.abs(x) < 1.5 && Math.abs(z) < 2) continue; cyl(s, 0.08, 0.1, 0.6, M('#6b4228'), x, 0.3, z); cyl(s, 0, 0.5 + rnd() * 0.3, 1.3, M(['#2f8a4a', '#3f9f56'][i % 2]), x, 1.2, z, { seg: 8 }); }
  glow(s, 0, FY + 4.2, -3.2, 9, '#fff1c0', 0.4);
  for (const x of [-2.6, 2.6]) glow(s, x, FY + 4.2, -2.0, 1.8, '#ffd86a', 0.55);
  s.userData.light = ['rgba(235,246,255,0.95)', 'rgba(255,248,230,0.07)', 'rgba(40,70,160,0.30)'];
  const st = actor(s, 0, FY, 0.2, 1.05); st.kind = 'st';
  const cup = new THREE.Group(); s.add(cup);
  const glass = M('#bff0ff', { emissive: '#2a5a66' });
  cyl(cup, 0.17, 0.12, 0.34, glass, 0, 0, 0);
  const shards = [];
  for (let i = 0; i < 12; i++) { const m = add(s, new THREE.TetrahedronGeometry(0.09 + rnd() * 0.06), glass, 0, 0, 0); m.userData = { v: V((rnd() - 0.5) * 3.2, 1.2 + rnd() * 2.2, rnd() * 1.6) }; shards.push(m); }
  return {
    s,
    update(t, T) {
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
      st.roll = f > 0 ? Math.sin(f * 7) * 0.3 : 0;
      const falling = f > 0, dropping = !holding && t < land, broke = t >= land && !falling;
      st.svg = P('st', { et: T, cup: holding, mood: falling ? 'cry' : broke ? 'scared' : dropping ? 'shock' : 'calm', emote: falling ? ['wind', 'lines'] : broke ? ['gloom', 'sweat'] : dropping ? ['!', 'lines'] : [],
        aR: falling ? 150 + Math.sin(T * 25) * 20 : holding ? 80 + Math.max(0, Math.sin(T * 6)) * 14 : broke ? 140 : 100, eR: falling ? 10 : holding ? 25 + Math.max(0, Math.sin(T * 6)) * 40 : 15, aL: falling ? 150 + Math.cos(T * 23) * 20 : broke ? 140 : 18, eL: falling ? 10 : broke ? -80 : 14,
        look: dropping ? 0.4 : 0, tilt: holding ? Math.sin(T * 3) * 4 : 0, bob: broke ? Math.sin(T * 55) * 4 : 0, sq: dropping ? -0.1 : 0 });
      this.y = y; this.FY = FY; this.open = open; this.roll = st.roll;
    },
  };
}

// ---------- phụ đề: 1–2 từ mỗi lần ----------
const CAPS = [{"w": "Bạn là", "s": 0.229, "e": 0.648}, {"w": "HR", "s": 0.648, "e": 1.176}, {"w": "Hôm nay", "s": 1.676, "e": 2.057}, {"w": "bạn", "s": 2.057, "e": 2.248}, {"w": "phỏng vấn", "s": 2.248, "e": 2.629}, {"w": "bốn người", "s": 2.629, "e": 3.31}, {"w": "Một người", "s": 3.429, "e": 3.848}, {"w": "bị bắt cóc", "s": 3.848, "e": 4.305}, {"w": "nhiều hơn", "s": 4.305, "e": 4.762}, {"w": "số lần", "s": 4.762, "e": 5.105}, {"w": "bạn đi làm", "s": 5.105, "e": 5.562}, {"w": "đúng giờ", "s": 5.562, "e": 6.205}, {"w": "Một người", "s": 6.438, "e": 6.819}, {"w": "từng đại náo", "s": 6.819, "e": 7.429}, {"w": "công ty cũ", "s": 7.429, "e": 8.148}, {"w": "đập luôn", "s": 8.229, "e": 8.648}, {"w": "tiệc của", "s": 8.648, "e": 9.029}, {"w": "sếp tổng", "s": 9.029, "e": 9.633}, {"w": "Một người", "s": 9.714, "e": 10.095}, {"w": "ăn buffet", "s": 10.095, "e": 10.781}, {"w": "đến khi quán", "s": 10.781, "e": 11.314}, {"w": "đổi nghề", "s": 11.314, "e": 11.919}, {"w": "Một người", "s": 11.974, "e": 12.431}, {"w": "làm vỡ", "s": 12.431, "e": 12.85}, {"w": "cái cốc", "s": 12.85, "e": 13.269}, {"w": "rồi bị đuổi", "s": 13.269, "e": 13.841}, {"w": "xuống", "s": 13.841, "e": 14.069}, {"w": "trần gian", "s": 14.069, "e": 14.598}, {"w": "Và một", "s": 14.793, "e": 15.136}, {"w": "con ngựa", "s": 15.136, "e": 16.3}];
// đổi mốc thời gian video (theo giọng) sang mốc dựng cảnh
const WARP = [[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0],[17,15.8]];
const warp = (T) => { let i = 1; while (i < WARP.length - 1 && T >= WARP[i][0]) i++; const [a, x] = WARP[i - 1], [b, y] = WARP[i]; return x + ((T - a) / (b - a)) * (y - x); };
const HOT = ['HR', 'bị bắt cóc', 'đúng giờ', 'từng đại náo', 'đập luôn', 'sếp tổng', 'ăn buffet', 'đổi nghề', 'cái cốc', 'rồi bị đuổi', 'con ngựa'];
// chữ tiếng động: [giây giọng đọc, chữ, x, y, nghiêng, màu]
const STICKERS = [[8.36, 'RẦM!', 760, 560, 0.16, '#ff5a3c'], [11.34, 'Ơ KÌA?', 300, 760, -0.14, '#7fe0ff'], [12.76, 'XOẢNG!', 740, 640, 0.14, '#7fe0ff'], [15.5, 'HÍ HÍ', 800, 560, 0.14, '#ffd23f']];
// tên nhỏ dưới mỗi nhân vật ở lần đầu xuất hiện
const TAGS = [[3.4, 5.6, 'ĐƯỜNG TĂNG'], [6.45, 8.0, 'NGỘ KHÔNG'], [9.65, 10.9, 'BÁT GIỚI'], [11.95, 13.2, 'SA TĂNG']];

const A = [[0,0],[0.2,0.229],[0.847,0.876],[1.297,1.676],[2.631,3.01],[2.931,3.429],[5.407,5.905],[5.757,6.438],[8.652,9.333],[8.952,9.714],[10.857,11.619],[11.137,11.974],[13.461,14.298],[13.911,14.793],[14.597,15.479],[15.0,16.167],[16,17.2]];
const to16 = (T) => { let i = 1; while (i < A.length - 1 && T >= A[i][0]) i++; const [a, x] = A[i - 1], [b, y] = A[i]; return x + ((T - a) / (b - a)) * (y - x); };
const CUTS = [1.2, 2.84, 5.67, 8.82, 11.04, 13.69];
const F = 14.2;
// mốc máy quay: [giây, vị trí, điểm nhìn, góc ống kính]
const CAMS = [
  [[0, [3.4,4.7,7.6], [-0.3,1.4,0], 56], [0.6, [0.4,2.8,5.6], [0,1.85,-0.2], 46], [0.72, [0.05,2.3,3.8], [0,1.98,-0.35], 38], [1.2, [-0.15,2.2,3.4], [0,1.98,-0.35], 36]],
  [[1.2, [4.4,1.0,8.4], [-0.6,1.2,-0.6], 52], [2.1, [0.4,2.3,8.8], [0,1.1,-0.2], 46], [2.22, [-0.1,2.0,9.6], [0,1.2,-0.3], 41], [2.84, [-0.5,1.8,9.0], [0.02,1.25,-0.3], 41]],
  // tính theo vị trí nhân vật đang đi
  [[2.84, [3.8,0.35,5.6], [-0.6,1.5,0], 56], [4.2, [0.6,1.2,8.6], [-0.35,1.35,0], 48], [5.02, [-0.4,1.9,8.2], [-0.25,1.3,0], 46], [5.14, [0.55,1.5,4.6], [0.35,1.45,0.5], 37], [5.67, [0.4,1.45,4.1], [0.35,1.48,0.5], 36]],
  [[5.67, [-5.2,0.5,6.4], [-1.4,1.8,-0.5], 58], [6.7, [-1.4,0.9,7.4], [-0.3,1.9,0], 48], [7.5, [0.9,0.45,6.0], [0,2.6,0.2], 52], [7.62, [0.9,0.45,6.0], [0,2.2,0.3], 52], [7.74, [1.6,3.0,9.0], [0,1.2,0.6], 52], [8.34, [0.6,2.4,8.0], [0,1.3,0.5], 48], [8.46, [0.1,1.75,4.0], [0,1.62,0.2], 36], [8.82, [-0.1,1.7,3.6], [0,1.62,0.2], 35]],
  [[8.82, [4.2,1.4,6.0], [-0.3,1.9,-0.6], 50], [9.4, [0.9,2.0,5.2], [0,1.85,0], 42], [9.52, [0.2,2.0,3.6], [0,1.88,0.1], 38], [10.45, [-0.5,2.05,3.8], [0,1.9,0.1], 38], [10.58, [-0.6,2.5,7.4], [0,2.8,-1.4], 52], [11.04, [-0.2,2.4,6.6], [0,2.7,-1.4], 48]],
  [[11.04, [-3.4,F+0.35,8.4], [0,F+2.1,-1.2], 54], [11.46, [0.3,F+1.5,5.4], [0.15,F+1.4,0.2], 42], [11.6, [0.7,F+1.3,5.2], [0.35,F+1.15,0.4], 40], [11.9, [1.5,F+0.55,3.0], [0.7,F+0.25,0.65], 34], [12.06, [0.15,F+1.55,4.9], [0,F+1.35,0.2], 38], [12.43, [-0.1,F+1.65,4.5], [0,F+1.5,0.2], 37], [13.69, [0,F+1.6,4.5], [0,F+1.5,0.2], 37]],
  [[13.69, [-3.8,0.8,8.4], [0.8,1.5,1.0], 50], [13.98, [-1.6,1.5,7.8], [0.1,1.45,1.3], 46], [14.1, [0.1,2.3,5.2], [0,2.02,-0.2], 37], [14.46, [0.1,2.3,5.0], [0,2.02,-0.2], 37], [14.58, [-0.5,1.75,7.0], [0,1.45,1.5], 42], [15.2, [-0.15,1.65,6.2], [0,1.5,1.5], 40]],
];
const WARM = { shade: [0.88, 0.92, 1.1], light: [1.02, 1.0, 0.98] };
const STYLE = [
  { ...WARM, rays: ['rgba(235,240,255,0.55)', 0.209, 120], dust: 1, ref: 0.5, strength: 21, glow: 0.248, fg: [['leaves', 40, 1500, 430, 0.2, 1.3], ['papers', 900, 1850, 620, -0.12, 1.1]] },
  { ...WARM, rays: ['rgba(235,240,255,0.55)', 0.152, -60], dust: 0.8, ref: 0, strength: 20, glow: 0.225, fg: [['column', 1135, 960, 280, 0, 0.8], ['column', -55, 960, 250, 0, 0.9, -1], ['leaves', 80, 1800, 400, -0.5, 1.2]] },
  { shade: [0.86, 0.86, 1.14], light: [1.05, 0.99, 0.95], rays: ['rgba(235,240,255,0.55)', 0.16, 200], dust: 3.2, ref: 0, strength: 22, glow: 0.248, fg: [['rock', 170, 1790, 640, 0, 0.5, 1, 90], ['rock', 1180, 1840, 560, 0, 0.5, -1, -260]] },
  { shade: [0.92, 0.86, 1.08], light: [1.04, 0.99, 0.95], rays: ['rgba(235,240,255,0.55)', 0.114, 0], dust: 1.4, ref: 0, strength: 21, glow: 0.293, fg: [['lantern', 30, 250, 300, 0.06, 1.0], ['lantern', 1060, 190, 250, -0.06, 1.3], ['glasses', 90, 1790, 470, 0.05, 1.5], ['glasses', 1030, 1830, 420, -0.08, 1.2, -1]] },
  { ...WARM, rays: ['rgba(235,240,255,0.55)', 0.133, 100], dust: 0.8, ref: 0, strength: 21, glow: 0.27, fg: [['food', 70, 1800, 560, 0.1, 1.4], ['food', 1060, 1840, 500, -0.12, 1.2, -1]] },
  { shade: [0.88, 0.92, 1.12], light: [1.01, 0.98, 0.9], rays: ['rgba(235,240,255,0.55)', 0.076, 80], dust: 0.7, ref: 0, strength: 20, glow: 0.081, fg: [['cloud', -40, 1780, 760, 0, 0.4, 1, 130], ['cloud', 1130, 330, 520, 0, 0.4, -1, -150], ['cloud', 1100, 1900, 700, 0, 0.4, 1, -110]] },
  { shade: [0.86, 0.9, 1.12], light: [1.02, 1.0, 0.97], rays: ['rgba(235,240,255,0.55)', 0.209, 160], dust: 1, ref: -0.5, strength: 19, glow: 0.248, fg: [['leaves', 20, 1620, 400, 0.1, 1.2], ['leaves', 1080, 300, 330, 0.4, 1.0, -1]] },
];
// cú cắt cận xen giữa: [từ giây, đến giây, vị trí, điểm nhìn, góc]  (shot = cảnh đang quay)
const INSERTS = [
  [1.74, 2.04, () => [[-0.95, 1.55, 3.15], [-0.95, 1.2, -0.4], 53]],
  [2.04, 2.34, () => [[1.0, 1.5, 3.9], [0.95, 1.2, -0.3], 44]],
  [3.86, 4.34, (sh) => [[sh.ax + 0.9, 1.35, 4.1], [sh.ax + 0.42, 1.5, 0.55], 36]],
  [6.76, 7.24, (sh) => [[sh.ax + 0.35, 1.45 + sh.ay, 4.1], [sh.ax, 1.7 + sh.ay, 0.15], 42]],
  [9.96, 10.3, () => [[-1.9, 2.1, 3.9], [-0.7, 1.72, 0.8], 36]],
  [11.2, 11.46, () => [[1.2, F + 1.5, 4.3], [0.15, F + 1.3, 0.3], 38]],
  [14.72, 15.01, () => [[-0.95, 1.7, 5.9], [-0.58, 1.36, 2.05], 36]],
];
INSERTS.push(
  [0.92, 1.2, () => [[0.42, 2.05, 3.0], [0.02, 1.98, -0.35], 38]],
  [4.62, 4.98, (sh) => [[sh.ax - 0.5, 1.65, 5.2], [sh.ax - 0.9, 1.38, 0.35], 38]],
  [6.16, 6.48, () => [[0.5, 3.1, 1.6], [0, 3.95, -5.6], 36]],
  [10.84, 11.04, () => [[0.25, 1.95, 3.5], [0, 1.9, 0.1], 36]],
  [13.04, 13.36, (sh) => [[0.35, sh.y + 1.7, 4.4], [0, sh.y + 1.25, 0], 40]],
  [14.1, 14.44, () => [[0.4, 2.15, 2.6], [0.02, 2.02, -0.35], 38]],
);

// =====================================================================
//  PHẦN KỂ CHUYỆN: toàn bộ kịch bản sau đoạn mở đầu
// =====================================================================
const TL = await (await fetch('c1/tl.json')).json();
const BT = Object.fromEntries(TL.beats.map((b) => [b.id, b]));
const at = (id) => (BT[id] ? BT[id].v0 : 1e9), end = (id) => (BT[id] ? BT[id].v1 : 1e9), said = (id) => (BT[id] ? BT[id].s1 : 1e9);
const wd = (id, i) => TL.words[id][i][1];
let CUR = null;


for (const k of ['boss', 'client', 'bride', 'groom', 'kid1', 'kid2', 'thien']) REF[k] = refSeeds(person({ kind: k, mood: 'flat' }));
const reseed = (name) => { seed = 97; for (const c of name) seed = (seed * 31 + c.charCodeAt(0)) % 2147483646; seed += 1; };

// ---------- đồ vật ----------
const gold = M('#ffc93c', { emissive: '#4d3200' });
const flatTex = (w, h, bg, lines, border) => new THREE.MeshBasicMaterial({ map: textTex(w, h, bg, lines, border) });
function group(S, name, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.home = [x, y, z]; S.s.add(g); S.p[name] = g; return g; }
function computer(g, broken) {
  box(g, 1.05, 0.74, 0.12, M('#2a2d38'), 0, 0.55, 0);
  const sc = plane(g, 0.94, 0.62, new THREE.MeshBasicMaterial({ color: '#07080c' }), 0, 0.55, 0.062, { cast: false });
  box(g, 0.1, 0.2, 0.1, M('#555a68'), 0, 0.12, -0.02); box(g, 0.5, 0.05, 0.3, M('#555a68'), 0, 0.02, 0);
  if (broken) for (const [x, y, r, w] of [[-0.2, 0.66, 0.7, 0.55], [0.12, 0.5, -0.6, 0.6], [0.02, 0.58, 1.4, 0.4], [-0.1, 0.42, 0.15, 0.45]]) plane(g, w, 0.018, new THREE.MeshBasicMaterial({ color: '#cfe8ff' }), x, y, 0.07, { rz: r, cast: false });
  return sc;
}
let _on, _bad;
const screenOn = () => (_on ||= textTex(470, 310, '#2f8fe0', [['XIN CHÀO!', 82, '#fff', 120], ['✓', 120, '#9dff8a', 228]]));
const screenBad = () => (_bad ||= textTex(470, 310, '#07080c', [['KHÔNG LÊN', 62, '#ff5a4a', 158]]));
function peach(g, r = 0.14) { ball(g, r, M('#ff9c8a', { emissive: '#4a1a10' }), 0, 0, 0); const l = ball(g, r * 0.6, M('#59b04a'), r * 0.35, r * 0.95, 0); l.scale.set(1, 0.35, 0.6); l.rotation.z = 0.5; return g; }
function ringMesh(g, r = 0.3) { add(g, new THREE.TorusGeometry(r, r * 0.17, 14, 40), gold, 0, 0, 0); const d = add(g, new THREE.OctahedronGeometry(r * 0.42), M('#d8f6ff', { emissive: '#4a8aa8', flatShading: true }), 0, r * 1.25, 0); d.scale.y = 0.85; return g; }
function cloudMesh(g, r = 0.36) { const w = M('#ffffff', { emissive: '#3a4466' }); for (const [x, y, z, k] of [[-0.62, 0, 0, 0.8], [-0.2, 0.1, 0.15, 1], [0.28, 0.06, 0.05, 1.05], [0.68, -0.02, 0, 0.75], [0.02, -0.08, 0.3, 0.8]]) ball(g, r * k, w, x, y, z, { cast: false }); return g; }

// ---------- bối cảnh ----------
function base(o) { const s = makeScene(o); s.userData.light = o.light || ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(30,40,110,0.33)']; return { s, p: {} }; }
const windowsWall = (s, wallCol, z, sill = '#efe3cc') => {
  const wall = M(wallCol), fr = M(sill);
  box(s, 2.4, 7, 0.3, wall, -4.8, 3.5, z); box(s, 2.4, 7, 0.3, wall, 4.8, 3.5, z); box(s, 7.2, 1.2, 0.3, wall, 0, 0.6, z); box(s, 7.2, 2.4, 0.3, wall, 0, 5.8, z);
  for (const x of [-3.6, -1.2, 1.2, 3.6]) box(s, 0.12, 3.4, 0.36, fr, x, 2.9, z);
  box(s, 7.3, 0.14, 0.5, fr, 0, 1.22, z + 0.05);
};
const city = (s, z, cols = ['#6c7fb0', '#8a6f9e', '#c07a6a', '#5f8f9c']) => { for (let i = 0; i < 24; i++) { const h = 1.5 + rnd() * 5, x = -15 + i * 1.3 + rnd(); box(s, 1 + rnd(), h, 1, M(cols[i % 4]), x, h / 2 - 1, z - rnd() * 7, { cast: false }); } };
const plant = (s, x, z, k = 1) => { cyl(s, 0.34 * k, 0.26 * k, 0.6 * k, M('#d96c47'), x, 0.3 * k, z); const leaf = M('#3f9a5a'); for (let i = 0; i < 16; i++) { const a = rnd() * 7, r = rnd() * 0.45 * k; const l = ball(s, 0.2 * k, leaf, x + Math.cos(a) * r, (0.8 + rnd() * 1.1) * k, z + Math.sin(a) * r); l.scale.set(0.7, 1.5, 0.5); l.rotation.set(rnd() - 0.5, rnd() * 3, rnd() - 0.5); } };

const hideCast = (sc) => sc.children.forEach((x) => { if (x.isMesh && (x.geometry.parameters.height === 750 * K || x.material.map === blobTex)) x.visible = false; });
const SETS = {
  room() {
    const o = office(); o.update(9, 0.8);
    hideCast(o.s);
    o.s.children.find((x) => x.isGroup).position.set(0, -0.34, 0.8);
    o.s.children.forEach((x) => { const q = x.geometry && x.geometry.parameters; if (q && q.width === 1.2 && q.height === 1.7) x.visible = false; });
    return { s: o.s, p: {} };
  },
  line() { const o = lineup(); hideCast(o.s); return { s: o.s, p: {} }; },
  shop() {
    const S = base({ bg: '#2a1020', fog: ['#4a1c30', 10, 28], hemi: ['#fff0e6', '#5a2a38', 1.55], sun: ['#ffe2c0', 1.75, [-4, 8, 6]] }), s = S.s;
    floor(s, tiles('#f4ead9', '#d9c3a4', 20, 20));
    box(s, 18, 9, 0.3, M('#8f2340'), 0, 4.5, -4.6); box(s, 18, 1.3, 0.34, M('#f4ead9'), 0, 0.65, -4.55);
    const wood = M('#5a2b24'), glass = new THREE.MeshBasicMaterial({ color: '#ffe9c4' });
    for (const x of [-3.2, 0, 3.2]) {
      box(s, 2.5, 3.1, 0.35, wood, x, 2.9, -4.35); plane(s, 2.25, 2.85, M('#f7d9a8', { emissive: '#6a4a20' }), x, 2.9, -4.16);
      for (let r = 0; r < 3; r++) { box(s, 2.25, 0.07, 0.4, gold, x, 1.85 + r * 0.95, -3.98); for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(x - 0.72 + i * 0.72, 2.2 + r * 0.95, -3.95); s.add(g); box(g, 0.34, 0.12, 0.3, M(['#c9362f', '#2f4b86', '#2fa39a'][(i + r) % 3]), 0, -0.26, 0); ringMesh(g, 0.15); } }
      glow(s, x, 3.1, -3.6, 2.8, '#ffd27a', 0.75);
    }
    plane(s, 3.4, 0.9, flatTex(1020, 270, '#2a1020', [['VIỄN CHÍ BẢO', 126, '#ffd86a', 140]], '#ffd86a'), 0, 5.15, -4.2);
    for (const x of [-4.9, 4.9]) { cyl(s, 0.3, 0.34, 9, M('#f4ead9'), x, 4.5, -3.6); plant(s, x * 0.8, -2.8); }
    for (const [x, z] of [[-2.9, 0.4], [2.9, 0.4]]) { box(s, 1.5, 0.85, 0.8, wood, x, 0.43, z - 1.2); box(s, 1.55, 0.06, 0.85, gold, x, 0.88, z - 1.2); for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(x - 0.45 + i * 0.45, 1.03, z - 1.2); s.add(g); ringMesh(g, 0.11); } }
    const big = group(S, 'bigring', 0, 2.9, -1.4); ringMesh(big, 0.5);
    return S;
  },
  work() {
    const S = base({ bg: '#1c2a44', fog: ['#7b92b8', 9, 30], hemi: ['#f4f8ff', '#5f5a68', 1.6], sun: ['#fff0d8', 1.8, [-5, 7, 5]], light: ['rgba(238,246,255,0.92)', 'rgba(255,244,224,0.07)', 'rgba(30,40,110,0.32)'] }), s = S.s;
    floor(s, planks(['#c9a67e', '#bd9871', '#d2b18a'], '#8a6544', 12, 12));
    windowsWall(s, '#5f86a8', -5.2); const out = sky('#3f8fe0', '#a8d6f5', '#ffe8c8'); out.scale.setScalar(0.4); s.add(out); city(s, -13);
    const wood = M('#8a5c38');
    for (const [x, z] of [[-3.3, -3.4], [0, -3.8], [3.3, -3.4]]) {
      box(s, 2.1, 0.1, 0.95, wood, x, 0.92, z); for (const d of [-0.95, 0.95]) box(s, 0.09, 0.9, 0.85, M('#4a4e5c'), x + d, 0.45, z);
      const g = new THREE.Group(); g.position.set(x, 0.97, z); s.add(g); const sc = computer(g); sc.material.color.set('#2f6f9a');
      box(s, 0.7, 1.1, 0.16, M('#2a2833'), x, 0.9, z - 0.9);
    }
    plant(s, -4.6, -1.6); plant(s, 4.6, -2.2);
    for (const x of [-2.4, 2.4]) { cyl(s, 0.012, 0.012, 2, M('#222'), x, 5.6, -1.5, { cast: false }); cyl(s, 0.1, 0.5, 0.35, M('#f2c230'), x, 4.5, -1.5, { cast: false }); glow(s, x, 4.3, -1.4, 2, '#ffd890', 0.8); }
    // bảng giá
    const rows = [['Chỉ việc: 3 quả đào', 330], ['Thái độ tốt: 5 quả', 480], ['Phí xe cộ: +cân đẩu vân', 630]];
    const board = group(S, 'price', 0, 0, 0.75);
    const mats = [-1, 0, 1, 2].map((hl) => flatTex(900, 760, '#fff6dd', [['BẢNG GIÁ', 140, '#c9362f', 105], ['giúp đồng nghiệp', 66, '#2f4b86', 210], ...rows.map(([t, y], i) => [t, i === 2 ? 60 : 76, i === hl ? '#c9362f' : '#1b1a22', y])], '#c9362f'));
    const face0 = plane(board, 1.9, 1.6, mats[0], 0, 1.0, 0.06); box(board, 2.02, 1.72, 0.1, M('#7a4a2c'), 0, 1.0, 0);
    board.userData.face = face0; board.userData.mats = mats;
    const half = [-1, 1].map((d) => { const g = group(S, d < 0 ? 'tearL' : 'tearR', d * 0.48, 1.0, 0.8); const m = mats[0].map.clone(); m.repeat.set(0.5, 1); m.offset.set(d < 0 ? 0 : 0.5, 0); m.needsUpdate = true; plane(g, 0.95, 1.6, new THREE.MeshBasicMaterial({ map: m, side: THREE.DoubleSide }), 0, 0, 0); return g; });
    // đào, dấu sai, dấu đúng
    for (let i = 0; i < 18; i++) peach(group(S, 'peach' + i), 0.12);
    const mark = (name, txt, col, x, y, z, w = 0.8) => { const g = group(S, name, x, y, z); plane(g, w, w, new THREE.MeshBasicMaterial({ map: textTex(256, 256, col, [[txt, 190, '#fff', 138]], '#fff') }), 0, 0, 0, { cast: false }); return g; };
    mark('x0', '✗', '#d9453a', -1.7, 2.65, -0.3, 0.55); mark('x1', '✗', '#d9453a', 0, 2.85, -0.4, 0.55); mark('x2', '✗', '#d9453a', 1.7, 2.65, -0.3, 0.55); mark('ok', '✓', '#3f9f56', 0.62, 2.28, 0.2, 0.5);
    for (let i = 0; i < 36; i++) { const g = group(S, 'paper' + i); box(g, 0.5, 0.045, 0.36, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3]), 0, 0, 0); }
    // bàn trước mặt + ly trà + sách
    const desk = group(S, 'desk', 0.75, 0, 1.0);
    box(desk, 1.5, 0.12, 0.8, M('#7a4a2c'), 0, 0.82, 0); for (const d of [-0.65, 0.65]) box(desk, 0.1, 0.8, 0.7, M('#4a2e1c'), d, 0.4, 0);
    const cup = group(S, 'cup', 0.5, 1.02, 1.12);
    cyl(cup, 0.2, 0.14, 0.3, M('#f5f2ea', { emissive: '#22201c' }), 0, 0, 0); cyl(cup, 0.17, 0.17, 0.02, M('#b9742e', { emissive: '#3a2008' }), 0, 0.15, 0); add(cup, new THREE.TorusGeometry(0.1, 0.028, 8, 20), M('#f5f2ea'), 0.21, 0, 0);
    const book = group(S, 'book', 0.5, 2.0, 1.15); box(book, 0.5, 0.1, 0.36, M('#8fa8b4', { emissive: '#14242c' }), 0, 0, 0); box(book, 0.44, 0.104, 0.1, M('#f0e6c8'), 0, 0, 0.08);
    for (let i = 0; i < 16; i++) ball(group(S, 'drop' + i), 0.035 + (i % 3) * 0.012, M('#8fdcff', { emissive: '#1c5a80' }), 0, 0, 0);
    // máy tính của HR + ổ điện
    const pc = group(S, 'pc', 0.75, 0.88, 0.95); pc.userData.screen = computer(pc);
    const pc2 = group(S, 'pc2', 0.75, 0.88, 0.95); pc2.userData.screen = computer(pc2);
    const old1 = group(S, 'old1', -1.55, 0.02, 1.2); computer(old1, true); const old2 = group(S, 'old2', -1.2, 0.45, 1.3); computer(old2, true);
    const sock = group(S, 'socket', 1.75, 0.5, 0.2); box(sock, 0.4, 0.5, 0.1, M('#f5efe2', { emissive: '#33302a' }), 0, 0, 0); for (const x of [-0.08, 0.08]) box(sock, 0.05, 0.12, 0.05, M('#222'), x, 0.04, 0.05); box(sock, 0.5, 0.9, 0.08, M('#5f86a8'), 0, -0.05, -0.08);
    const plugG = group(S, 'plug', 0, 0, 0); box(plugG, 0.18, 0.16, 0.22, M('#f5efe2'), 0, 0, 0); for (const x of [-0.05, 0.05]) box(plugG, 0.03, 0.03, 0.14, M('#cfd6df'), x, 0, -0.17);
    // lịch + bảng ghi lỗi
    const wb = group(S, 'white', 0, 1.75, -0.9);
    const wbm = [flatTex(960, 620, '#ffffff', [['LỖI: QUÊN CẮM ĐIỆN', 78, '#c9362f', 150], ['', 60, '#222', 300]], '#8a8f9e'), flatTex(960, 620, '#ffffff', [['LỖI: QUÊN CẮM ĐIỆN', 78, '#c9362f', 150], ['CÁCH SỬA:', 74, '#2f4b86', 310], ['xem ổ điện TRƯỚC', 82, '#1b1a22', 450]], '#8a8f9e')];
    wb.userData.face = plane(wb, 2.3, 1.48, wbm[0], 0, 0, 0.05); wb.userData.mats = wbm; box(wb, 2.4, 1.58, 0.08, M('#8a8f9e'), 0, 0, 0);
    return S;
  },
  rain() {
    const S = base({ bg: '#5d6f8c', fog: ['#7587a3', 8, 30], hemi: ['#dfe9ff', '#46506a', 1.6], sun: ['#cfe0ff', 1.3, [-3, 8, 4]], light: ['rgba(214,232,255,0.92)', 'rgba(190,215,255,0.07)', 'rgba(20,30,90,0.36)'] }), s = S.s;
    s.add(sky('#2f3b58', '#6d7f9c', '#aab6c8', true, 0.35));
    floor(s, noise('#6d7a6a', ['#5d6a5a', '#7d8a76', '#4e5a4c'], 2600, 14, 14), 0, 200);
    plane(s, 2.8, 60, M('#9aa3ac'), 0, 0.008, 0, { rx: -Math.PI / 2, cast: false });
    const red = M('#a8352c'), roof = M('#3d4a63');
    for (const x of [-1.9, 1.9]) cyl(s, 0.2, 0.24, 3.4, red, x, 1.7, -5);
    box(s, 5.2, 0.3, 0.7, red, 0, 3.5, -5); box(s, 6.2, 0.25, 1.4, roof, 0, 3.85, -5); box(s, 4.6, 0.25, 1.1, roof, 0, 4.15, -5);
    plane(s, 1.9, 0.62, flatTex(570, 186, '#1f2a44', [['TÂY THIÊN', 92, '#ffd23f', 98]], '#ffd23f'), 0, 2.95, -4.6);
    for (let i = 0; i < 60; i++) { const x = -20 + rnd() * 40, z = -22 + rnd() * 26; if (Math.abs(x) < 3 && z > -9) continue; cyl(s, 0.1, 0.13, 1, M('#4a3a30'), x, 0.5, z); cyl(s, 0, 0.7 + rnd() * 0.4, 1.9, M(['#2f5a4a', '#3a6a52'][i % 2]), x, 1.9, z, { seg: 8 }); }
    const water = new THREE.MeshBasicMaterial({ color: '#c7d6ee', transparent: true, opacity: 0.4 });
    for (let i = 0; i < 12; i++) { const m = plane(s, 0.5 + rnd(), 0.25 + rnd() * 0.4, water, -3 + rnd() * 6, 0.015, -3 + rnd() * 6, { rx: -Math.PI / 2, cast: false }); m.receiveShadow = false; }
    const rm = new THREE.MeshBasicMaterial({ color: '#dbe9ff', transparent: true, opacity: 0.55 });
    S.rain = [];
    for (let i = 0; i < 260; i++) { const m = plane(s, 0.012, 0.28 + rnd() * 0.2, rm, -6 + rnd() * 12, 0, -6 + rnd() * 10, { rz: 0.16, cast: false }); m.userData = { y: rnd() * 7, v: 8 + rnd() * 4 }; S.rain.push(m); }
    return S;
  },
  door() {
    const S = base({ bg: '#8fc8f0', fog: ['#bfe0f8', 14, 45], hemi: ['#ffffff', '#7a8a60', 1.6], sun: ['#fff2d0', 1.8, [5, 8, 6]] }), s = S.s;
    s.add(sky('#3f86d8', '#a8d6f8', '#fff2d8'));
    floor(s, noise('#7cc062', ['#68ac50', '#94d478', '#549a42'], 2600, 14, 14), 0, 200);
    plane(s, 1.8, 9, M('#d9bc94'), 0, 0.01, 2.5, { rx: -Math.PI / 2, cast: false });
    const wall = M('#f6dcb2'), trim = M('#fbf3e4');
    box(s, 3.2, 4.2, 0.4, wall, -2.35, 2.1, -2); box(s, 3.2, 4.2, 0.4, wall, 2.35, 2.1, -2); box(s, 1.5, 1.5, 0.4, wall, 0, 3.45, -2);
    box(s, 1.5, 2.7, 0.1, M('#5a3a2a', { emissive: '#2a1808' }), 0, 1.35, -2.5);
    for (const d of [-1, 1]) box(s, 0.14, 2.75, 0.5, trim, d * 0.8, 1.37, -2); box(s, 1.74, 0.14, 0.5, trim, 0, 2.76, -2);
    for (const x of [-2.4, 2.4]) { box(s, 1.2, 1.2, 0.1, trim, x, 2.0, -1.76); box(s, 1.02, 1.02, 0.1, M('#7fb8e8', { emissive: '#1a3a5a' }), x, 2.0, -1.73); box(s, 0.07, 1.02, 0.1, trim, x, 2.0, -1.7); box(s, 1.02, 0.07, 0.1, trim, x, 2.0, -1.7); box(s, 1.3, 0.22, 0.35, M('#c9362f'), x, 1.28, -1.65); for (let i = 0; i < 6; i++) ball(s, 0.09, M(['#ff8fae', '#ffd23f', '#ff6a5a'][i % 3]), x - 0.5 + i * 0.2, 1.47, -1.62); }
    for (const d of [-1, 1]) box(s, 4.4, 0.25, 2.2, M('#c9553f'), d * 1.9, 4.75, -2, { rz: -d * 0.35 });
    plane(s, 1.5, 0.5, flatTex(450, 150, '#c9362f', [['SONG HỶ', 76, '#ffd86a', 80]], '#ffd86a'), 0, 3.3, -1.74);
    const door = group(S, 'door', -0.72, 0, -1.9); box(door, 1.44, 2.65, 0.12, M('#a8352c'), 0.72, 1.33, 0); ball(door, 0.07, gold, 1.25, 1.3, 0.1);
    for (const [x, z] of [[-3.6, 0.2], [3.6, 0.4], [-4.5, -4], [4.8, -4]]) plant(s, x, z, 1.15);
    for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (1.3 + rnd() * 3), z = -1 + rnd() * 4; ball(s, 0.1, M(['#ff8fae', '#ffd23f', '#ffffff'][i % 3]), x, 0.1, z); }
    return S;
  },
  lobby() {
    const S = base({ bg: '#2a3550', fog: ['#8c9cc0', 10, 30], hemi: ['#ffffff', '#6a6478', 1.65], sun: ['#fff2da', 1.6, [4, 8, 6]], light: ['rgba(240,244,255,0.92)', 'rgba(255,240,220,0.07)', 'rgba(40,40,110,0.30)'] }), s = S.s;
    floor(s, tiles('#e9e4f0', '#bdb4cc', 18, 18));
    windowsWall(s, '#6a4f8f', -4.6, '#e9e4f0'); const out = sky('#5a7fd8', '#c0c8f0', '#ffe0cc'); out.scale.setScalar(0.4); s.add(out); city(s, -12, ['#8a7fb8', '#b07f9e', '#6f8fb0', '#c0907a']);
    plane(s, 2.8, 0.8, flatTex(840, 240, '#ffffff', [['KHÁCH HÀNG', 112, '#7b4fa8', 126]], '#7b4fa8'), 0, 5.1, -4.4);
    box(s, 1.9, 1.0, 0.7, M('#4a3a66'), -3.2, 0.5, -2.6); box(s, 2.0, 0.1, 0.8, gold, -3.2, 1.03, -2.6);
    plant(s, 3.9, -2.4); plant(s, -4.6, -0.6);
    for (const x of [-3, 3]) glow(s, x, 4.6, -3.6, 3, '#fff0d0', 0.7);
    return S;
  },
  bus() {
    const S = base({ bg: '#f0a878', fog: ['#e8b090', 14, 50], hemi: ['#ffe8d4', '#6a4a52', 1.55], sun: ['#ffd098', 2.1, [-7, 6, 4]], light: ['rgba(255,222,190,0.92)', 'rgba(255,210,175,0.09)', 'rgba(50,30,120,0.36)'] }), s = S.s;
    s.add(sky('#5a4a98', '#e88a90', '#ffd49a', true, 0.35));
    floor(s, noise('#7a7480', ['#6a6470', '#8a8490', '#5a5460'], 2200, 14, 14), 0, 200);
    plane(s, 60, 1.6, M('#c9bfb0'), 0, 0.01, -1.2, { rx: -Math.PI / 2, cast: false });
    for (let i = 0; i < 14; i++) plane(s, 1.1, 0.14, M('#f5efe2'), -13 + i * 2, 0.012, 2.4, { rx: -Math.PI / 2, cast: false });
    city(s, -12, ['#8a5a78', '#b0685a', '#6a5a8a', '#a87a58']);
    cyl(s, 0.06, 0.06, 2.9, M('#444a58'), 1.35, 1.45, -1.2); plane(s, 1.2, 0.72, flatTex(600, 360, '#2f4b86', [['TRẠM', 110, '#fff', 110], ['XE BUÝT', 110, '#ffd23f', 250]], '#fff'), 1.35, 2.85, -1.14);
    const post = M('#59607a'); for (const x of [-2.3, -0.3]) cyl(s, 0.05, 0.05, 2.5, post, x, 1.25, -1.7); box(s, 2.6, 0.12, 1.1, M('#c9553f'), -1.3, 2.55, -1.5); box(s, 2.0, 0.12, 0.45, M('#8a5c38'), -1.3, 0.55, -1.55);
    return S;
  },
  road() {
    const S = base({ bg: '#bfe0ff', fog: ['#cfe6ff', 18, 70], hemi: ['#ffffff', '#7a9a58', 1.65], sun: ['#fff0c8', 1.9, [6, 8, 5]] }), s = S.s;
    s.add(sky('#3f7fd8', '#a8d4ff', '#fff0cc'));
    floor(s, noise('#86c264', ['#72ae52', '#9ed67c', '#5e9a44'], 2600, 14, 14), 0, 200);
    plane(s, 120, 3.2, M('#e0c39a'), 0, 0.01, 0, { rx: -Math.PI / 2, cast: false });
    for (let i = 0; i < 26; i++) { const x = -45 + i * 3.6 + rnd() * 2, h = 4 + rnd() * 9; cyl(s, 0, 3 + rnd() * 3, h, M(['#6f9ac0', '#5f88ac', '#84acc8'][i % 3]), x, h / 2 - 0.5, -22 - rnd() * 14, { seg: 7, cast: false }); }
    for (let i = 0; i < 50; i++) { const x = -30 + rnd() * 60, z = (i % 3 ? -3 - rnd() * 12 : 3 + rnd() * 2); cyl(s, 0.09, 0.12, 0.8, M('#6b4228'), x, 0.4, z); ball(s, 0.55 + rnd() * 0.35, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.15, z); }
    const c = group(S, 'cloud', 0, 0.4, 0.2); cloudMesh(c);
    return S;
  },
  boss() {
    const S = base({ bg: '#241a2c', fog: ['#3a2a40', 10, 28], hemi: ['#fff2e4', '#4a2a30', 1.5], sun: ['#ffdcae', 1.8, [-5, 7, 5]] }), s = S.s;
    floor(s, planks(['#8a4a34', '#7a402c', '#96543c'], '#3a1c12', 12, 12));
    box(s, 16, 9, 0.3, M('#3f3350'), 0, 4.5, -4.2);
    for (const x of [-3.6, 3.6]) { box(s, 2.2, 4, 0.5, M('#5a3422'), x, 2, -3.9); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) box(s, 0.12, 0.5 + rnd() * 0.2, 0.2, M(['#e2483b', '#f2c230', '#2fa39a', '#5a6f96', '#f5efe2'][(i + r) % 5]), x - 0.95 + i * 0.17, 0.62 + r * 0.9, -3.62); }
    plane(s, 2.5, 1.1, flatTex(750, 330, '#f6efdd', [['PHÒNG SẾP', 110, '#c9362f', 172]], '#c9a13c'), 0, 3.55, -4.0);
    box(s, 2.6, 0.16, 1.0, M('#6a3a24'), 0, 0.98, 0.7); box(s, 2.4, 0.9, 0.1, M('#4a2616'), 0, 0.47, 1.12);
    cyl(s, 0.09, 0.07, 0.2, M('#2fa39a'), -0.9, 1.16, 0.65); box(s, 0.5, 0.05, 0.36, M('#f5efe2'), 0.85, 1.09, 0.8, { ry: -0.3 });
    glow(s, 0, 4.6, -2, 6, '#ffcf90', 0.5);
    return S;
  },
  ...Object.fromEntries(Object.entries({
    chan: ['CHÂN', '#0f5c58', '#2fa39a', '#bff2e4'], thien: ['THIỆN', '#1f5c2a', '#57a845', '#e4f8c0'], my: ['MỸ', '#7a1f56', '#d9589a', '#ffd9ee'],
    tri: ['TRÍ', '#17316e', '#3d6fd6', '#cfe2ff'], tin: ['TÍN', '#6e1a18', '#c9362f', '#ffd2b8'], toc: ['TỐC', '#8a3a0a', '#f08a24', '#ffe8b0'],
  }).map(([key, [word, dark, mid, light]]) => [key, () => {
    const S = base({ bg: dark, fog: [dark, 11, 34], hemi: ['#ffffff', mid, 1.55], sun: ['#fff2da', 1.75, [-4, 8, 6]] }), s = S.s;
    const dome = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, dark); gr.addColorStop(0.48, mid); gr.addColorStop(0.6, light); gr.addColorStop(1, dark); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), new THREE.MeshBasicMaterial({ map: dome, side: THREE.BackSide, fog: false, depthWrite: false })));
    floor(s, tex(512, 512, (g) => { g.fillStyle = mid; g.fillRect(0, 0, 512, 512); g.fillStyle = dark; g.globalAlpha = 0.35; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256); }, 22, 22), 0, 90);
    cyl(s, 2.7, 2.9, 0.12, M(light), 0, 0.0, 0.1, { seg: 48 }); cyl(s, 3.15, 3.35, 0.07, M(dark), 0, -0.005, 0.1, { seg: 48 });
    // chữ khổng lồ nhiều lớp phía sau
    const wm = (col, op) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 420; const g = c.getContext('2d'); g.font = `900 ${word.length > 4 ? 270 : 330}px Phudu`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(word, 512, 230); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, fog: false }); };
    for (const [z, y, op, col] of [[-7.4, 3.35, 0.28, dark], [-7.0, 3.5, 0.95, light]]) plane(s, 7.2, 2.95, wm(col, op), 0, y, z, { cast: false });
    // cột và hình khối trôi tạo chiều sâu
    for (const x of [-4.6, -3.4, 3.4, 4.6]) { const z = Math.abs(x) > 4 ? -2.5 : -5.5; cyl(s, 0.26, 0.3, 7.5, M(light), x, 3.7, z); cyl(s, 0.42, 0.42, 0.22, M(dark), x, 0.18, z); }
    S.float = [];
    const geos = [() => new THREE.IcosahedronGeometry(0.22), () => new THREE.TorusGeometry(0.22, 0.07, 10, 24), () => new THREE.BoxGeometry(0.3, 0.3, 0.3), () => new THREE.SphereGeometry(0.18, 16, 12)];
    for (let i = 0; i < 28; i++) { const side = i % 2 ? 1 : -1; const m = add(s, geos[i % 4](), M([light, mid, '#ffffff', '#ffd23f'][(i * 7) % 4], { emissive: '#222222', flatShading: true }), side * (1.7 + rnd() * 3.6), 0.6 + rnd() * 5.2, -5.5 + rnd() * 4.5, { cast: false }); m.userData = { y: m.position.y, p: rnd() * 7, v: 0.4 + rnd() }; S.float.push(m); }
    glow(s, 0, 3, -6, 10, light, 0.65); glow(s, -2.8, 1.2, -2, 2.2, '#ffffff', 0.4); glow(s, 2.8, 4.4, -3, 2.4, '#ffffff', 0.4);
    // đạo cụ dùng trong phần giải thích
    for (let i = 0; i < 3; i++) { const g = group(S, 'tick' + i, 0, 0, 0); box(g, 0.5, 0.5, 0.18, M('#ffffff', { emissive: '#333333' }), 0, 0, 0); plane(g, 0.42, 0.42, new THREE.MeshBasicMaterial({ map: textTex(256, 256, '#3f9f56', [['✓', 210, '#fff', 138]]) }), 0, 0, 0.1); }
    const cross = group(S, 'cross', 0, 2.5, 0.4); for (const r of [0.78, -0.78]) box(cross, 1.5, 0.2, 0.14, M('#ff3b30', { emissive: '#6a0a08' }), 0, 0, 0, { rz: r });
    const ring = group(S, 'ring', 0, 2.7, 0); ringMesh(ring, 0.34);
    for (let i = 0; i < 3; i++) { const g = group(S, 'crate' + i, 0, 0, 0); box(g, 0.62, 0.5, 0.5, M(['#d3a268', '#c08e55', '#deb27a'][i]), 0, 0, 0); box(g, 0.14, 0.51, 0.51, M('#f0d9ac'), 0, 0, 0); }
    for (let i = 0; i < 14; i++) peach(group(S, 'peach' + i), 0.13);
    for (let i = 0; i < 4; i++) { const g = group(S, 'step' + i, 0, 0, 0); box(g, 0.8, 0.28 * (i + 1), 0.6, M(['#ffffff', '#ffe8b0', '#ffd23f', '#ff9c4a'][i]), 0, 0.14 * (i + 1), 0); }
    const portrait = group(S, 'portrait', 0, 2.05, -0.9);
    box(portrait, 1.9, 2.3, 0.14, gold, 0, 0, 0); plane(portrait, 1.66, 2.06, M('#cfe4ff', { emissive: '#2a3a55' }), 0, 0, 0.08);
    plane(portrait, 1.9, 0.46, flatTex(760, 184, '#2f4b86', [['SẾP THIỆN', 118, '#fff', 98]], '#ffd23f'), 0, -1.4, 0.3);
    const big = group(S, 'bigplug', 1.35, 0.9, -0.4); box(big, 0.55, 0.5, 0.35, M('#f5efe2'), 0, 0, 0); for (const x of [-0.14, 0.14]) box(big, 0.07, 0.07, 0.3, gold, x, 0, -0.3); const cable = add(big, new THREE.TorusGeometry(0.5, 0.06, 10, 30, Math.PI), M('#2a2833'), 0.5, 0, 0.1, { rx: Math.PI });
    const small = group(S, 'seed', 0, 0, 0.2); box(small, 0.34, 0.34, 0.34, M('#ffd23f', { emissive: '#4a3000' }), 0, 0.17, 0);
    return S;
  }])),
};
const setCache = {};
function getSet(name) {
  if (!setCache[name]) { reseed(name); setCache[name] = SETS[name](); setCache[name].cast = {}; setCache[name].name = name; }
  return setCache[name];
}
function who(S, key) {
  if (!S.cast[key]) {
    const kind = key.split('_')[0];
    const a = actor(S.s, 0, 0, 0, 1); a.kind = kind;
    S.cast[key] = { a, b: blob(S.s, 0, 0, 1), kind };
  }
  return S.cast[key];
}

// ---------- kiểu dáng ----------
const sin = Math.sin, abs = Math.abs, cos = Math.cos;
const HIPS = { aL: 50, aR: 50, eL: -105, eR: -105 };
const PRAY = { aL: 34, aR: 34, eL: -125, eR: -125 };
const HOLD = { aL: 28, aR: 28, eL: -98, eR: -98 };
const SHOW = { aR: 60, eR: 100, aL: 24, eL: 8 };
const POINT = { aR: 96, eR: 2, aL: 24, eL: 8 };
const UP = (t) => ({ aL: 148 + sin(t * 14) * 14, aR: 148 + cos(t * 14) * 14, eL: 18, eR: 18 });
const TALKING = (t) => ({ aR: 58 + sin(t * 7) * 22, eR: 46 + sin(t * 5) * 26, aL: 30 + sin(t * 4) * 8, eL: 10 });
const mouth = (t) => abs(sin(t * 13)) * 0.9;
const hop = (t, v = 8, h = 0.12) => abs(sin(t * v)) * h;
const pop = (k, d = 0.28) => back(k / d);
const walkIn = (k, d, x0, x1) => ({ x: io(k, 0, d, x0, x1), walk: k < d ? k * 14 : null });
const c = (x, z, p, o = {}) => ({ x, z, p, y: 0, s: 1, ...o });

// ---------- phông máy quay ----------
// [lệch ngang (độ), khoảng cách, cao hơn điểm nhìn, x, y, z, góc ống kính]
const WIDE = (x = 0, d = 7.6) => [0, d, 1.2, x, 1.2, 0, 46];
const MID = (x = 0, d = 5.0, yaw = 0) => [yaw, d, 0.65, x, 1.15, 0, 44];
const CLOSE = (x = 0, y = 1.5, z = 0, d = 3.2, yaw = 0) => [yaw, d, 0.3, x, y, z, 40];

const SHOTS = [];
const shot = (t, set, cam, to, cast, o = {}) => SHOTS.push({ t, set, cam, to, cast, ...o });
const stageProps = (S, k, V) => { S.float.forEach((m) => { m.position.y = m.userData.y + sin(V * m.userData.v + m.userData.p) * 0.28; m.rotation.set(V * m.userData.v * 0.6, V * 0.7 + m.userData.p, 0); }); };
const place = (S, name, x, y, z, s = 1) => { const g = S.p[name]; g.visible = true; g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(0, 0, 0); return g; };

// ================= LỚP CHỮ =================
const VAL = [['CHÂN', '#2fa39a', 'c1'], ['THIỆN', '#57a845', 't1'], ['MỸ', '#d9589a', 'm1'], ['TRÍ', '#3d6fd6', 'i1'], ['TÍN', '#c9362f', 'n1'], ['TỐC', '#f08a24', 's1']];
const MEAN = ['nói điều mình đã trải qua', 'cho đi trước, nhận lại sau', 'làm hơn mức được giao', 'hiểu gốc vấn đề rồi mới làm', 'đã hứa thì làm đúng', 'học, quyết, làm, sửa đều nhanh'];
const HOTW = /(HR|bắt cóc|đúng giờ|đại náo|tiệc|buffet|đổi nghề|cái cốc|trần gian|ngựa|sạch|sáu giá trị|không duyệt|Chân|Thiện|Mỹ|Trí|Tín|Tốc|đeo|bảng giá|khô|ổ điện|tám năm|bên cạnh|bao cơm|Trượt|thử việc|Ngựa|đào|rớt tõm|Chuyện nhỏ|sạch|không duyệt)/;
function txt(text, x, y, size, fill, font = 'BVP', lw = 0.17, max = 1000) {
  g.font = `900 ${size}px ${font}`;
  const w = g.measureText(text).width; if (w > max) { size *= max / w; g.font = `900 ${size}px ${font}`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * lw; g.strokeStyle = '#0d0b12';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.strokeText(text, x, y);
  g.shadowColor = 'transparent'; g.fillStyle = fill; g.fillText(text, x, y);
}
const pill = (x, y, w, h, fill, line = '#0d0b12', lw = 7) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2.6); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = line; g.stroke(); } };
function chips(V, done) {
  VAL.forEach(([name, col, first], i) => {
    const on = done > i || (done === -1 && V >= at(first) && (i === 5 ? V < at('k1') : V < at(VAL[i + 1][2])));
    const past = V >= at(first);
    const x = 105 + i * 174, s = on && done === -1 ? 1.1 : 1;
    g.save(); g.translate(x, 92); g.scale(s, s);
    pill(0, 0, 160, 70, on ? col : past ? 'rgba(255,255,255,0.82)' : 'rgba(15,12,25,0.55)');
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fff' : past ? col : 'rgba(255,255,255,0.75)'; g.fillText(name, 0, 3); g.restore();
  });
}
function overlay(V, sh) {
  const o = sh || {};
  // thanh sáu giá trị
  if (V >= at('c1') && V < at('k1')) chips(V, -1);
  if (o.badges) { const n = V >= at('k13') ? 6 : [0, 1, 2, 3, 4, 5].filter((i) => V >= wd('k12', i)).length; VAL.forEach(([name, col], i) => { if (i >= n) return; const k = back(cl((V - wd('k12', i)) / 0.22)); g.save(); g.translate(i % 2 ? 840 : 240, 280 + Math.floor(i / 2) * 190); g.rotate((i % 2 ? 1 : -1) * 0.07); g.scale(k, k); pill(0, 0, 340, 150, col, '#fff', 10); txt(name, 0, 4, 92, '#fff', 'Phudu', 0.12); g.restore(); }); }
  if (o.six) VAL.forEach(([name, col], i) => { const k = back(cl((V - o.t - i * 0.12) / 0.25)); if (V - o.t < i * 0.12) return; g.save(); g.translate(i % 2 ? 780 : 300, 250 + Math.floor(i / 2) * 150); g.scale(k, k); pill(0, 0, 330, 118, col, '#fff', 8); txt(name, 0, 4, 76, '#fff', 'Phudu', 0.12); g.restore(); });
  // thẻ mở đầu mỗi giá trị
  VAL.forEach(([name, col, first], i) => {
    const k = V - at(first); if (k < 0 || k > 1.35) return;
    const inK = back(cl(k / 0.3)), out = cl((k - 1.1) / 0.25);
    g.save(); g.translate(W / 2 - out * out * 1100, 340); g.rotate(-0.045); g.scale(inK, inK);
    g.fillStyle = col; g.fillRect(-600, -140, 1200, 280); g.fillStyle = '#fff'; g.fillRect(-600, -140, 1200, 12); g.fillRect(-600, 128, 1200, 12);
    txt(`${i + 1} · ${name}`, 0, -28, 170, '#fff', 'Phudu', 0.14); txt(MEAN[i], 0, 88, 50, '#fff', 'BVP', 0.2); g.restore();
  });
  // lịch lật nhanh
  if (o.calendar && V >= o.calendar[0] && V < o.calendar[1]) {
    const u = (V - o.calendar[0]) / (o.calendar[1] - o.calendar[0]), year = Math.min(8, Math.floor(u * 9));
    for (let i = 3; i >= 0; i--) {
      const ph = (u * 14 + i * 0.25) % 1;
      g.save(); g.translate(330 + i * 6, 640 - i * 6); if (i === 0) { g.translate(ph * 900, -ph * ph * 500); g.rotate(ph * 1.6); }
      g.fillStyle = '#fffdf6'; g.strokeStyle = '#0d0b12'; g.lineWidth = 9; g.beginPath(); g.roundRect(-190, -190, 380, 400, 26); g.fill(); g.stroke();
      g.fillStyle = '#c9362f'; g.fillRect(-186, -186, 372, 100);
      txt(year === 0 ? 'THỨ BẢY' : `NĂM ${year}`, 0, -134, 62, '#fff', 'Phudu', 0.1);
      g.font = '900 190px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b1a22'; g.fillText(String(1 + ((Math.floor(u * 14) * 7 + i * 3) % 28)), 0, 60); g.restore();
    }
  }
  // nhãn chữ nổi
  for (const [a, b, text, x, y] of o.labels || []) if (V >= a && V < b) { const k = back(cl((V - a) / 0.22)); g.save(); g.translate(x, y); g.scale(k, k); g.font = '900 50px Phudu'; const w = g.measureText(text).width + 60; pill(0, 0, w, 96, '#fff'); g.fillStyle = '#1b1a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore(); }
  // bong bóng thoại
  for (const [a, b, lines, x, y] of o.bubble || []) if (V >= a && V < b) {
    const k = back(cl((V - a) / 0.2));
    g.font = '900 52px BVP'; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 80, h = lines.length * 70 + 50;
    const bx = cl(x, w / 2 + 30, 1050 - w / 2);
    g.save(); g.translate(bx, y); g.scale(k, k);
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 46); g.fillStyle = '#fff'; g.strokeStyle = '#0d0b12'; g.lineWidth = 9; g.fill(); g.stroke();
    const tx = cl((540 - bx) * 0.8, -w / 2 + 70, w / 2 - 70);
    g.beginPath(); g.moveTo(tx - 30, h / 2 - 4); g.lineTo(tx + (540 - bx) * 0.15, h / 2 + 66); g.lineTo(tx + 34, h / 2 - 4); g.fill(); g.stroke(); g.fillRect(tx - 33, h / 2 - 13, 70, 11);
    g.fillStyle = '#1b1a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * 70 + 3)); g.restore();
  }
  // con dấu
  for (const [a, b, lines, x, y, col, crossed] of o.stamp || []) if (V >= a && V < b) {
    const q = cl((V - a) / 0.16), k = 1 + (1 - q) * (1 - q) * 2.2;
    g.save(); g.translate(x, y); g.rotate(-0.1); g.scale(k, k); g.globalAlpha = 0.25 + 0.75 * q;
    const size = lines.join('').length < 8 ? 120 : 82; g.font = `900 ${size}px Phudu`;
    const w = Math.min(940, Math.max(...lines.map((l) => g.measureText(l).width)) + 100), h = lines.length * size * 1.12 + 56;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.fillStyle = 'rgba(255,253,246,0.96)'; g.fill(); g.lineWidth = 14; g.strokeStyle = col; g.stroke(); g.beginPath(); g.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 12); g.lineWidth = 5; g.stroke();
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.font = `900 ${size}px Phudu`; g.fillText(l, 0, (i - (lines.length - 1) / 2) * size * 1.12 + 5, w - 60); });
    if (crossed && V > a + 0.35) { g.strokeStyle = '#0d0b12'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2 - 20, h / 2); g.lineTo(-w / 2 - 20 + (w + 40) * cl((V - a - 0.35) / 0.18), h / 2 - h * cl((V - a - 0.35) / 0.18)); g.stroke(); }
    g.restore();
  }
  // chữ tiếng động
  for (const [a, text, x, y, rot, col, dur = 0.6, size = 140] of o.sticker || []) if (V >= a && V < a + dur) {
    const k = back((V - a) / 0.18) * (1 + (V - a) * 0.12);
    g.save(); g.translate(x, y); g.rotate(rot + sin((V - a) * 30) * 0.03); g.scale(k, k); txt(text, 0, 0, size, col, 'Phudu', 0.2); g.restore();
  }
}
function captions(V) {
  const cp = TL.caps.find((c) => V >= c.s && V < c.e);
  if (!cp) return;
  const k = 0.84 + 0.16 * back(cl((V - cp.s) / 0.13));
  g.save(); g.translate(W / 2, 1440); g.scale(k, k); txt(cp.w, 0, 0, 104, HOTW.test(cp.w) ? '#ffd23f' : '#fff', 'BVP', 0.17, 980); g.restore();
}
function endCard(V) {
  const t0 = tuyt + 0.4, k = V - t0;
  if (V >= tuyt + 0.12 && k < 0) { const q = cl((V - tuyt - 0.12) / 0.28); g.fillStyle = '#07060b'; g.fillRect(0, 0, W, H * q * 0.5); g.fillRect(0, H - H * q * 0.5, W, H * q * 0.5); return; }
  if (k < 0) return;
  g.fillStyle = '#0b0912'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(540, 820, 40, 540, 820, 900); gr.addColorStop(0, 'rgba(60,70,150,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const line = (d, f) => { if (k < d) return; const s = back(cl((k - d) / 0.3)); g.save(); f(s); g.restore(); };
  line(0.05, (s) => { g.translate(540, 560); g.scale(s, s); if (logoImg) g.drawImage(logoImg, -170, -170 / LOGO_RATIO, 340, 340 / LOGO_RATIO); });
  line(0.25, (s) => { g.translate(540, 900); g.scale(s, s); txt('VIỄN CHÍ BẢO', 0, 0, 150, '#ffd23f', 'Phudu', 0.1); });
  line(0.4, (s) => { g.translate(540, 1070); g.scale(s, s); txt('ĐANG TUYỂN', 0, 0, 130, '#fff', 'Phudu', 0.1); });
  line(1.0, (s) => { g.translate(540, 1300); g.rotate(-0.04); g.scale(s, s); pill(0, 0, 830, 130, '#c9362f', '#fff', 8); txt('Ngựa ngựa thì càng tốt.', 0, 3, 64, '#fff', 'BVP', 0.12); });
}

// ================= DỰNG KHUNG HÌNH =================
let post, layers, logoImg;
const out = document.getElementById('out');
const g = out.getContext('2d');
let shots;
const LOOK = {
  room: 0, line: 1, shop: 4, work: 0, rain: 5, door: 6, lobby: 1, bus: 2, road: 5, boss: 3,
  chan: 'v', thien: 'v', my: 'v', tri: 'v', tin: 'v', toc: 'v',
};
const FG = {
  room: [['leaves', 20, 1700, 400, 0.15, 1.2], ['papers', 960, 1880, 560, -0.12, 1.1]], line: [['column', 1140, 960, 270, 0, 0.8], ['column', -62, 960, 240, 0, 0.9, -1]],
  shop: [['glasses', 40, 1840, 400, 0.06, 1.3], ['leaves', 1090, 1760, 380, 0.5, 1.2, -1]], work: [['leaves', 0, 1760, 400, -0.1, 1.3], ['papers', 990, 1890, 520, -0.14, 1.1]],
  rain: [['leaves', 0, 330, 360, 0.5, 1.1], ['leaves', 1090, 1800, 420, -0.4, 1.2, -1]], door: [['leaves', 10, 250, 420, 0.7, 1.1], ['leaves', 1080, 1780, 420, -0.3, 1.3, -1]],
  lobby: [['leaves', 1100, 1750, 400, -0.35, 1.2, -1]], bus: [['leaves', 0, 300, 360, 0.5, 1.0], ['rock', 1180, 1860, 480, 0, 0.6, -1]],
  road: [['leaves', 0, 300, 380, 0.6, 1.1], ['leaves', 1080, 1800, 440, -0.4, 1.4, -1]], boss: [['leaves', 0, 1740, 400, -0.2, 1.2], ['papers', 960, 1890, 540, -0.1, 1.2]],
};
const flat = { shade: [0.88, 0.92, 1.1], light: [1.02, 1.0, 0.98], rays: ['rgba(235,240,255,0.55)', 0.12, 100], dust: 1, ref: 0, strength: 19, glow: 0.22 };
const styleFor = (set) => ({ ...(LOOK[set] === 'v' ? { ...flat, dust: 1.6 } : { ...STYLE[LOOK[set]], ref: 0 }), fg: FG[set] || [] });


// =====================================================================
//  C01 · MỞ ĐẦU (shotlist ver 2)
// =====================================================================
const SHT = TL.shots, T0 = (id) => SHT[id][0], T1 = (id) => SHT[id][1];
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const imgs = new Map();
async function charImg(kind, p) {
  const svg = kind === 'horse' ? horse1({ et: 0, ...p }) : person({ kind, et: 0, ...p });
  let im = imgs.get(svg); if (im) return im;
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(svg, REF[kind] || (REF[kind] = refSeeds(person({ kind, mood: 'flat' })))), 1050, 1125));
  await im.decode(); imgs.set(svg, im); return im;
}
const PHOTO = {};
async function loadPhotos() {
  for (const k of ['dt', 'nk', 'bg']) {
    const im = await charImg(k, { mood: 'flat' });
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const gg = cv.getContext('2d');
    gg.fillStyle = '#fff'; gg.fillRect(0, 0, 256, 256); gg.fillStyle = '#bcd8f0'; gg.fillRect(14, 14, 228, 228);
    gg.drawImage(im, 285, 215, 480, 480, 14, 14, 228, 228);
    PHOTO[k] = cv;
  }
}
const lightsOf = (s) => s.children.filter((x) => x.isLight);
const dim = (s, hemiK, dirK) => { for (const l of lightsOf(s)) { if (l.isHemisphereLight) l.intensity *= hemiK; else if (l.isDirectionalLight) l.intensity *= dirK; } };
const chair = (p, x, z, col = '#6a4a8a', ry = 0, h = 0.5) => { const gp = new THREE.Group(); gp.position.set(x, 0, z); gp.rotation.y = ry; p.add(gp); box(gp, 0.8, 0.1, 0.8, M(col), 0, h, 0); box(gp, 0.8, 0.9, 0.1, M(col), 0, h + 0.5, -0.4); for (const a of [-0.34, 0.34]) for (const b of [-0.34, 0.34]) box(gp, 0.07, h, 0.07, M('#2a2833'), a, h / 2, b); return gp; };
const logoWall = (s, x, y, z, w = 3.0) => plane(s, w, w * 0.3, flatTex(900, 270, '#fffdf6', [['VIỄN CHÍ BẢO', 110, '#c9362f', 140]], '#c9a13c'), x, y, z, { cast: false });
const popText = (text, x, y, size, col, a, V, rot = 0, dur = 0.7) => { if (V < a || V > a + dur) return; const q = back(cl((V - a) / 0.16)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(q, q); txt(text, 0, 0, size, col, 'Phudu', 0.2); g.restore(); };

// ---------- S001: bàn hồ sơ trong bóng tối ----------
SETS.desk = () => {
  const S = base({ bg: '#05060b', fog: ['#05060b', 7, 20], hemi: ['#c8d4ff', '#201a28', 1.0], sun: ['#ffe2b0', 0.2, [0, 9, 2]], light: ['rgba(255,226,180,0.85)', 'rgba(255,230,190,0.06)', 'rgba(10,10,40,0.45)'] }), s = S.s;
  dim(s, 0.22, 0.12);
  const spot = new THREE.SpotLight('#ffe2b4', 6.5, 14, 0.52, 0.85, 1.2); spot.position.set(0.2, 5.8, 1.6); spot.target.position.set(0, 0.9, 0.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); s.add(spot, spot.target);
  const wood = M('#fff', { map: planks(['#8d5630', '#9a6138', '#82502c'], '#4b2a16', 3, 2) });
  box(s, 12, 0.3, 8, wood, 0, 0.75, 0);
  plane(s, 40, 40, M('#05060b'), 0, 0.0, 0, { rx: -Math.PI / 2, cast: false });
  // cọng cỏ + 3 bộ hồ sơ
  const cols = { dt: '#f2c230', nk: '#58b7e8', bg: '#f08a62' };
  ['dt', 'nk', 'bg'].forEach((k, i) => {
    const gp = group(S, 'f' + i, 0, 1, 0);
    box(gp, 1.3, 0.09, 1.75, M(cols[k]), 0, 0, 0); box(gp, 1.1, 0.095, 1.5, M('#fbf8f2'), 0.03, 0.004, 0.03); box(gp, 0.5, 0.092, 0.14, M(cols[k]), -0.35, 0, -0.9);
    plane(gp, 0.82, 0.82, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(PHOTO[k]) }), 0, 0.055, -0.28, { rx: -Math.PI / 2, cast: false });
    for (const y of [0.35, 0.5, 0.65, 0.8]) plane(gp, 0.6, 0.035, M('#8a8f9e'), 0, 0.055, y + 0.0, { rx: -Math.PI / 2, cast: false });
    const xm = new THREE.Group(); xm.name = 'xm'; gp.add(xm); xm.visible = false;
    for (const [r, dx, dz] of [[0.7, 0, 0], [-0.7, 0, 0], [0.5, 0.35, 0.45], [-0.6, -0.3, 0.5]]) plane(xm, 1.3, 0.14, M('#e2483b', { emissive: '#5a0a08' }), dx, 0.07, dz, { rx: -Math.PI / 2, rz: r, cast: false });
    for (const [x, z] of [[-0.45, 0.6], [0.4, -0.55], [0.5, 0.2]]) plane(xm, 0.3, 0.3, M('#e2483b', { emissive: '#5a0a08' }), x, 0.075, z, { rx: -Math.PI / 2, cast: false });
  });
  const cl2 = group(S, 'clean', 0, 1, 0); box(cl2, 1.4, 0.09, 1.9, M('#fffdf6', { emissive: '#4a4a40' }), 0, 0, 0); plane(cl2, 0.7, 0.7, flatTex(256, 256, '#fffdf6', [['✓', 210, '#2f8fe0', 128]]), 0, 0.055, -0.25, { rx: -Math.PI / 2, cast: false }); plane(cl2, 1.1, 0.3, flatTex(512, 140, '#fffdf6', [['LÝ LỊCH SẠCH', 70, '#2f4b86', 72]]), 0, 0.055, 0.5, { rx: -Math.PI / 2, cast: false }); S.cleanGlow = glow(cl2, 0, 0.3, 0, 3.4, '#bfe8ff', 0.5);
  const hl = new THREE.PointLight('#bcd4ff', 1.6, 10, 1.6); hl.position.set(0, 2.8, -1.2); s.add(hl);
  const gr = group(S, 'grass', 0, 1, 0); const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' });
  for (const [dx, rz, h] of [[0, 0.1, 0.8], [-0.1, 0.55, 0.6], [0.11, -0.45, 0.55]]) { const b = ball(gr, 0.5, gm, dx, 0, 0); b.scale.set(0.07, h, 0.02); b.rotation.z = rz; }
  // tiền cảnh: cốc bút, chồng giấy
  const cup = group(S, 'cup', 2.6, 0.9, 2.3); cyl(cup, 0.34, 0.3, 0.7, M('#e2483b'), 0, 0.35, 0); for (const [x, z, c2, r] of [[-0.1, 0, '#f2c230', 0.2], [0.12, 0.05, '#2f6fd6', -0.15], [0, -0.1, '#59b04a', 0.05]]) cyl(cup, 0.03, 0.03, 1.1, M(c2), x, 0.85, z, { rz: r });
  const st = group(S, 'stack', -2.9, 0.9, 2.2); for (let i = 0; i < 9; i++) box(st, 1.1, 0.07, 0.8, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3]), (i % 2) * 0.04, 0.04 + i * 0.075, (i % 3) * 0.03, { ry: i * 0.07 });
  // hậu cảnh: cửa chớp mờ xa
  const bl = group(S, 'blinds', 0, 3.2, -6.5); for (let i = 0; i < 12; i++) box(bl, 3.4, 0.12, 0.06, M('#2a3350'), 0, i * 0.32 - 1.7, 0);
  S.dust = []; for (let i = 0; i < 46; i++) { const m = glow(s, 0, 0, 0, 0.09 + rnd() * 0.09, '#ffe6b8', 0.9); m.userData = { x: (rnd() - 0.5) * 3.4, y: 1.0 + rnd() * 3.6, z: (rnd() - 0.5) * 3.0, p: rnd() * 7, v: 0.12 + rnd() * 0.3 }; S.dust.push(m); }
  glow(s, 0.2, 5.2, 1.6, 3, '#ffd89a', 0.55);
  return S;
};
const dustUpd = (S, V) => S.dust && S.dust.forEach((m) => { const d = m.userData; m.position.set(d.x + sin(V * d.v + d.p) * 0.3, d.y + sin(V * d.v * 1.7 + d.p) * 0.22, d.z + cos(V * d.v + d.p) * 0.3); });

// ---------- phòng phỏng vấn (HR ngồi bàn): thêm logo, thẻ HR ----------
SETS.room2 = () => {
  const S = SETS.room(); const s = S.s;
  logoWall(s, 0, 3.55, -4.3, 2.6);
  plane(s, 0.5, 0.26, flatTex(300, 156, '#ffd23f', [['HR', 96, '#1b1a22', 86]], '#1b1a22'), -0.35, 1.11, 1.22, { rx: -0.2, cast: false });
  // 4 ghế chờ (nhìn từ lưng)
  for (const [x, z] of [[-2.4, 5.2], [-0.9, 5.6], [1.0, 5.4], [2.5, 5.0]]) { const gp = chair(s, x, z, '#4a6a9a', Math.PI, 0.5); gp.userData.fg = 1; }
  // cọng cỏ rơi + mép bàn tiền cảnh (S010)
  const gr = group(S, 'grass', 0, 2, 3); const gm = M('#63c552', { side: THREE.DoubleSide, emissive: '#1c4a15' }); for (const [dx, rz, h] of [[0, 0.1, 0.5], [-0.07, 0.5, 0.38]]) { const b = ball(gr, 0.5, gm, dx, 0, 0); b.scale.set(0.06, h, 0.02); b.rotation.z = rz; }
  const edge = group(S, 'edge', 0, 0, 0); box(edge, 3.2, 0.14, 1.0, M('#8d5630'), 0, 0, 0);
  const wh = group(S, 'white', 0, 1.1, 0.7); box(wh, 0.8, 0.08, 1.05, M('#fffdf6'), 0, 0, 0);
  return S;
};

// ---------- phòng xếp hàng 4 ứng viên (ghế ngồi + bảng 6 giá trị) ----------
const VCOL = [['CHÂN', '#2fa39a'], ['THIỆN', '#57a845'], ['MỸ', '#d9589a'], ['TRÍ', '#3d6fd6'], ['TÍN', '#c9362f'], ['TỐC', '#f08a24']];
SETS.line2 = () => {
  const S = SETS.line(); const s = S.s;
  logoWall(s, -2.2, 6.5, -5.85, 3.3);
  for (const x of [-2.1, -0.7, 0.7, 2.1]) chair(s, x, -0.5 - 0.5, '#6a4a8a', 0, 0.5);
  const bd = group(S, 'board', 0, 3.7, -5.6); box(bd, 4.1, 2.0, 0.14, M('#1f2a44'), 0, 0, -0.02);
  S.tiles = VCOL.map(([n, c1], i) => { const m = new THREE.MeshBasicMaterial({ map: tex(256, 256, (gg) => { gg.fillStyle = '#34405e'; gg.fillRect(0, 0, 256, 256); gg.fillStyle = '#5a6684'; gg.font = '900 74px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(n, 128, 128, 220); }) }); const m2 = new THREE.MeshBasicMaterial({ map: tex(256, 256, (gg) => { gg.fillStyle = c1; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = '#fff'; gg.lineWidth = 10; gg.strokeRect(8, 8, 240, 240); gg.fillStyle = '#fff'; gg.font = '900 74px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(n, 128, 128, 220); }) });
    const p = plane(bd, 1.2, 0.85, m, -1.3 + (i % 3) * 1.3, 0.48 - Math.floor(i / 3) * 0.95, 0.06, { cast: false }); p.userData = { off: m, on: m2 }; return p; });
  const lg = group(S, 'leg', -0.7, 1.16, -0.1); { const l1 = cyl(lg, 0.19, 0.17, 0.9, M('#e8a823'), 0, 0, 0.25, { cast: false }); l1.rotation.x = 1.5; }
  const ft = group(S, 'foot', -0.7, 1.18, 0.2); box(ft, 0.42, 0.24, 0.7, M('#8a5a2c'), 0, 0, 0); box(ft, 0.36, 0.1, 0.3, M('#f2c230'), 0, -0.12, 0.28); const tb2 = group(S, 'tb', -0.7, 0.9, 0.4); box(tb2, 1.1, 0.1, 0.8, M('#7a4a2c'), 0, 0, 0);
  S.tileGlow = VCOL.map(([n, c1], i) => glow(bd, -1.3 + (i % 3) * 1.3, 0.48 - Math.floor(i / 3) * 0.95, 0.4, 2.4, c1, 0));
  return S;
};

// ---------- S004: hang yêu quái ----------
SETS.cave = () => {
  const S = base({ bg: '#070d1c', fog: ['#0a1428', 6, 24], hemi: ['#6f8fe0', '#1a1a30', 1.0], sun: ['#7a98ff', 0.5, [-3, 7, 6]], light: ['rgba(120,150,255,0.8)', 'rgba(255,150,70,0.12)', 'rgba(10,10,50,0.5)'] }), s = S.s;
  dim(s, 1.0, 0.9);
  floor(s, noise('#1d2a44', ['#16203a', '#26365a', '#101a30'], 2400, 12, 12), 0, 120);
  const rock = M('#2a3a5c', { flatShading: true }), rock2 = M('#1e2a46', { flatShading: true });
  box(s, 30, 14, 0.4, M('#141d36'), 0, 6, -9);
  for (let i = 0; i < 40; i++) { const x = -13 + i * 0.7 + rnd() * 0.4, h = 3 + rnd() * 6; cyl(s, 0, 0.5 + rnd() * 0.7, h, rock2, x, 7 - h / 2 + 3, -8 + rnd() * 3, { seg: 6, cast: false }); }
  for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, x = side * (3.2 + rnd() * 6), z = -7 + rnd() * 12, h = 1 + rnd() * 3.4; cyl(s, 0, 0.45 + rnd() * 0.5, h, rock, x, h / 2, z, { seg: 6, cast: false }); }
  box(s, 0.5, 9, 22, rock2, -8, 4, -1); box(s, 0.5, 9, 22, rock2, 8, 4, -1);
  for (let i = 0; i < 30; i++) { const x = -7 + rnd() * 14, z = -8 + rnd() * 14, h = 1 + rnd() * 2.4; cyl(s, 0.5 + rnd() * 0.5, 0, h, rock2, x, 7.5 - h / 2 + 0.4, z, { seg: 6, cast: false }); }
  // cột trói + dây
  cyl(s, 0.14, 0.14, 2.4, M('#3a2a1c'), 0, 1.2, -0.45); const rope = M('#b8894a');
  const ropes = group(S, 'rope', 0, 0, 0); for (const [y, r] of [[0.7, 0.58], [1.05, 0.55], [1.4, 0.5]]) { const t = add(ropes, new THREE.TorusGeometry(r, 0.055, 8, 28), rope, 0, y, 0.0, { rx: Math.PI / 2, cast: false }); t.scale.set(1, 0.55, 1); }
  S.p.rope.visible = true;
  // đuốc
  const torch = group(S, 'torch', -2.0, 0, 0.1); cyl(torch, 0.08, 0.1, 1.5, M('#4a2a18'), 0, 0.75, 0); const fl = ball(torch, 0.12, new THREE.MeshBasicMaterial({ color: '#ffb347' }), 0, 1.7, 0); fl.scale.y = 1.5; glow(torch, 0, 1.7, 0.1, 3.2, '#ff9a3a', 1);
  const tl = new THREE.PointLight('#ff9a3a', 10, 13, 1.4); tl.position.set(-1.9, 1.9, 0.9); s.add(tl); S.torchL = tl; S.fl = fl;
  // bảng đếm bắt cóc + lịch đi trễ
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 420; S.cv = cv; S.cvt = new THREE.CanvasTexture(cv); S.cvt.colorSpace = THREE.SRGBColorSpace;
  const bd = group(S, 'counter', 2.1, 2.5, -0.7); box(bd, 2.5, 1.7, 0.12, M('#3a2a1c'), 0, 0, -0.03); plane(bd, 2.36, 1.56, new THREE.MeshBasicMaterial({ map: S.cvt }), 0, 0, 0.05, { cast: false }); S.p.counter.visible = true;
  // song sắt + nhũ đá tiền cảnh
  const fgS = group(S, 'fg', 0, 0, 0);
  for (const x of [-2.6, -2.1, -1.6]) cyl(fgS, 0.05, 0.05, 6, M('#10131c'), x, 3, 3.6, { cast: false });
  for (const [x, h] of [[-2.2, 2.6], [2.9, 3.4], [3.6, 2.2]]) cyl(fgS, 0.5, 0, h, rock2, x, 6.3 - h / 2, 3.4, { seg: 6, cast: false });
  S.p.fg.visible = true;
  return S;
};
function drawCounter(S, V, k) {
  const gg = S.cv.getContext('2d'); gg.fillStyle = '#0d1020'; gg.fillRect(0, 0, 640, 420); gg.strokeStyle = '#ffb347'; gg.lineWidth = 10; gg.strokeRect(8, 8, 624, 404);
  gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = '#ffd23f'; gg.font = '900 46px Phudu'; gg.fillText('BỊ BẮT CÓC', 320, 60);
  gg.fillStyle = '#ff5a3c'; gg.font = '900 150px Phudu'; gg.fillText(String(Math.floor(10 + k * 190 + (k > 2.2 ? 12 : 0)) % 999).padStart(3, '0'), 320, 170);
  gg.fillStyle = '#ffd23f'; gg.font = '900 46px Phudu'; gg.fillText('ĐI LÀM ĐÚNG GIỜ', 320, 275);
  gg.fillStyle = '#7fe0ff'; gg.font = '900 110px Phudu'; gg.fillText(k > 2.5 ? '0' : '0', 320, 350);
  S.cvt.needsUpdate = true;
}

// ---------- S005: văn phòng mây thiên cung ----------
SETS.cloudo = () => {
  const S = base({ bg: '#bfe0ff', fog: ['#d8ecff', 16, 60], hemi: ['#ffffff', '#9fb4e8', 1.7], sun: ['#fff0d0', 1.6, [-6, 6, -4]], light: ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(60,70,170,0.34)'] }), s = S.s;
  s.add(sky('#3a86e0', '#a8d4ff', '#fff2d8'));
  const white = M('#f6f8ff', { emissive: '#3a4672' });
  const puff = (x, y, z, r, n = 6) => { for (let i = 0; i < n; i++) ball(s, r * (0.6 + rnd() * 0.5), white, x + (i - n / 2) * r * 0.6, y + (rnd() - 0.5) * r * 0.4, z + (rnd() - 0.5) * r * 0.7, { cast: false }).scale.y = 0.62; };
  for (let i = 0; i < 60; i++) { const x = -16 + rnd() * 32, z = -12 + rnd() * 20; puff(x, -0.9, z, 0.8 + rnd() * 0.7, 5); }
  box(s, 22, 0.3, 14, M('#fafcff', { emissive: '#4a5680' }), 0, -0.2, 0, { cast: false });
  // toà mây nhiều tầng phía sau
  for (let i = 0; i < 9; i++) { const x = -12 + i * 3 + rnd(), h = 3 + rnd() * 5, w = 2 + rnd() * 1.4; const gp = new THREE.Group(); gp.position.set(x, 0, -7 - rnd() * 3); s.add(gp); for (let j = 0; j < Math.floor(h / 1.3); j++) { box(gp, w - j * 0.12, 1.2, 1.8, white, 0, 0.6 + j * 1.25, 0, { cast: false }); for (const wx of [-0.5, 0.5]) plane(gp, 0.4, 0.5, new THREE.MeshBasicMaterial({ color: '#8fb4ee' }), wx * w * 0.4, 0.7 + j * 1.25, 0.92, { cast: false }); } }
  // bàn làm việc mây
  for (const [x, z] of [[-3.8, -3], [3.9, -3.2], [-4.6, 0.6], [4.8, 0.2]]) { box(s, 1.8, 0.14, 0.9, M('#e9f0ff', { emissive: '#3a4672' }), x, 0.85, z); cyl(s, 0.1, 0.1, 0.8, white, x - 0.7, 0.4, z); cyl(s, 0.1, 0.1, 0.8, white, x + 0.7, 0.4, z); }
  glow(s, -4.5, 5.5, -9, 14, '#fff6d0', 0.9); glow(s, 0, 4, -6, 9, '#ffffff', 0.4);
  // giấy bay
  S.papers = []; for (let i = 0; i < 30; i++) { const m = plane(s, 0.5 + rnd() * 0.3, 0.7, M(['#fffdf6', '#f0e9d8', '#e4efff'][i % 3], { side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); m.userData = { x: -5 + rnd() * 10, y: 0.5 + rnd() * 4, z: -4 + rnd() * 6, v: 1 + rnd() * 2, p: rnd() * 7 }; S.papers.push(m); }
  { const sk = group(S, 'stick', 0, 0, 0); cyl(sk, 0.11, 0.11, 4.6, M('#d9453a'), 0, 0, 0, { cast: false }); for (const y of [-2.35, 2.35]) cyl(sk, 0.145, 0.145, 0.7, M('#ffd23f'), 0, y, 0, { cast: false }); }
  S.big = plane(s, 1.7, 2.3, new THREE.MeshBasicMaterial({ color: '#fffdf6', side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); for (const y of [-0.7, -0.4, -0.1, 0.2, 0.5]) plane(S.big, 1.3, 0.07, M('#8a8f9e'), 0, y, 0.01, { cast: false });
  return S;
};


// ---------- S005 v2: Thiên Cung cổ trang kiểu Tây Du Ký (Điện Linh Tiêu) ----------
SETS.thien = () => {
  const S = base({ bg: '#9fd0ff', fog: ['#ffe9cf', 20, 75], hemi: ['#ffffff', '#f0c0a0', 1.65], sun: ['#fff0c8', 1.7, [-6, 7, -3]], light: ['rgba(255,244,226,0.9)', 'rgba(255,240,215,0.08)', 'rgba(70,60,150,0.30)'] }), s = S.s;
  s.add(sky('#5fa8f0', '#ffe7b8', '#ffd9c0'));
  const gold = M('#ffc83a', { emissive: '#7a5200' }), red = M('#d62f2f', { emissive: '#4a0a0a' }), marble = M('#fff4e4', { emissive: '#6a5a4a' }), dkred = M('#a81f24', { emissive: '#3a0808' });
  const col5 = ['#ffd6e8', '#cfe9ff', '#fff2b8', '#d6f5e0', '#e5d8ff'];
  for (let i = 0; i < 70; i++) { const x = -18 + rnd() * 36, z = -14 + rnd() * 24, r = 0.8 + rnd() * 0.8, m = M(col5[i % 5], { emissive: '#4a3f58' }); for (let j = 0; j < 4; j++) ball(s, r * (0.6 + rnd() * 0.5), m, x + (j - 2) * r * 0.6, -1.0 + (rnd() - 0.5) * 0.4, z + (rnd() - 0.5) * r, { cast: false }).scale.y = 0.6; }
  box(s, 20, 0.25, 12, marble, 0, -0.15, -1, { cast: false });
  box(s, 3.2, 0.03, 12, red, 0, 0.0, -1, { cast: false });
  for (let i = 0; i < 3; i++) box(s, 14 - i * 1.3, 0.35, 2.2, marble, 0, 0.17 + i * 0.35, -5.4 - i * 0.9);
  // thân điện + cột đỏ
  box(s, 10.5, 3.0, 3.6, red, 0, 2.55, -9.6); box(s, 3.0, 2.3, 0.2, M('#5a1414'), 0, 2.2, -7.7); box(s, 3.4, 0.25, 0.3, gold, 0, 3.5, -7.65);
  for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.84; cyl(s, 0.28, 0.28, 3.0, red, x, 2.55, -7.6); cyl(s, 0.36, 0.36, 0.14, gold, x, 1.1, -7.6); cyl(s, 0.36, 0.36, 0.14, gold, x, 3.95, -7.6); }
  // mái vàng 3 tầng, đầu mái cong
  const roof = (r, h, y, z = -9.6) => { add(s, new THREE.ConeGeometry(r, h, 4), gold, 0, y, z, { ry: Math.PI / 4 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const m = ball(s, 0.2, gold, sx * r * 0.72, y - h * 0.42, z + sz * r * 0.72, { cast: false }); m.scale.set(1, 0.7, 1); } };
  roof(8.4, 1.7, 5.2); box(s, 6.6, 1.3, 3.0, red, 0, 6.5, -9.6); roof(6.2, 1.5, 7.9); box(s, 3.4, 1.1, 2.0, red, 0, 9.0, -9.6); roof(4.0, 1.7, 10.2); ball(s, 0.35, gold, 0, 11.3, -9.6, { cast: false });
  // cột rồng ở tiền cảnh
  for (const sx of [-1, 1]) { const x = sx * 5.6, z = 1.2; cyl(s, 0.46, 0.46, 7.2, red, x, 3.6, z); for (let j = 0; j < 9; j++) { const t = add(s, new THREE.TorusGeometry(0.52, 0.09, 8, 18), gold, x, 0.7 + j * 0.78, z, { rx: Math.PI / 2 + 0.35, cast: false }); t.rotation.z = j * 0.7; } ball(s, 0.5, gold, x, 7.4, z, { cast: false }); add(s, new THREE.ConeGeometry(0.2, 0.7, 6), gold, x + sx * 0.35, 7.7, z, { rz: -sx * 0.9, cast: false }); }
  // đèn lồng
  for (const x of [-3.2, 3.2, -6.8, 6.8]) { cyl(s, 0.02, 0.02, 1.4, M('#7a3a1a'), x, 5.0, -5); ball(s, 0.42, red, x, 4.2, -5, { cast: false }).scale.y = 1.2; cyl(s, 0.2, 0.2, 0.1, gold, x, 4.7, -5); }
  glow(s, 0, 6, -12, 20, '#fff2c0', 0.85); glow(s, -4, 3, -3, 9, '#ffffff', 0.35);
  // thiên binh: giáp vàng, mũ có túm đỏ, giáo
  const skin = M('#f0c9a0'), brown = M('#6a4a2a');
  const binh = (sc = 1) => { const g = new THREE.Group(); cyl(g, 0.11, 0.11, 0.5, brown, -0.12, 0.25, 0, { cast: false }); cyl(g, 0.11, 0.11, 0.5, brown, 0.12, 0.25, 0, { cast: false }); cyl(g, 0.26, 0.3, 0.72, gold, 0, 0.88, 0, { cast: false }); cyl(g, 0.34, 0.3, 0.28, red, 0, 0.5, 0, { cast: false }); ball(g, 0.23, skin, 0, 1.45, 0, { cast: false }); const hm = ball(g, 0.27, gold, 0, 1.55, 0, { cast: false }); hm.scale.y = 0.75; add(g, new THREE.ConeGeometry(0.06, 0.28, 6), red, 0, 1.92, 0, { cast: false }); cyl(g, 0.09, 0.09, 0.6, gold, -0.4, 1.05, 0, { cast: false, rz: 0.5 }); cyl(g, 0.09, 0.09, 0.6, gold, 0.4, 1.05, 0, { cast: false, rz: -0.5 }); cyl(g, 0.025, 0.025, 2.3, brown, 0.52, 1.0, 0, { cast: false }); add(g, new THREE.ConeGeometry(0.08, 0.3, 6), gold, 0.52, 2.25, 0, { cast: false }); g.scale.setScalar(sc); s.add(g); return g; };
  S.run = []; for (let i = 0; i < 9; i++) { const g = binh(0.8 + rnd() * 0.2); g.userData = { x: -5 + (i % 5) * 2.6 + rnd(), z: -3.4 - Math.floor(i / 5) * 1.6 - rnd(), p: rnd() * 6, d: i % 2 ? 1 : -1 }; S.run.push(g); }
  S.fly = []; for (const [x, z, vx, vy] of [[-1.5, 0.6, -5.5, 3.2], [1.4, 0.2, 5.0, 3.8], [0.2, -0.8, 2.2, 5.0], [-0.5, 1.6, -3.5, 4.2]]) { const g = binh(1.0); g.userData = { x, z, vx, vy, t0: 0.3 + S.fly.length * 0.18 }; S.fly.push(g); }
  // mảnh bay: mũ giáp vàng + mảnh mây
  S.papers = []; for (let i = 0; i < 18; i++) { let m; if (i % 3 === 0) { m = new THREE.Group(); const h = ball(m, 0.3, gold, 0, 0, 0, { cast: false }); h.scale.y = 0.72; add(m, new THREE.ConeGeometry(0.05, 0.22, 6), red, 0, 0.26, 0, { cast: false }); s.add(m); } else { m = ball(s, 0.16 + rnd() * 0.16, M(col5[i % 5], { emissive: col5[i % 5], emissiveIntensity: 0.6 }), 0, 0, 0, { cast: false }); } m.userData = { x: -5 + rnd() * 10, y: 0.5 + rnd() * 4, z: -4 + rnd() * 6, v: 1 + rnd() * 2, p: rnd() * 7 }; S.papers.push(m); }
  { const sk = group(S, 'stick', 0, 0, 0); cyl(sk, 0.11, 0.11, 4.6, M('#d9453a'), 0, 0, 0, { cast: false }); for (const y of [-2.35, 2.35]) cyl(sk, 0.145, 0.145, 0.7, M('#ffd23f'), 0, y, 0, { cast: false }); }
  S.big = new THREE.Group(); { const h = ball(S.big, 0.9, gold, 0, 0, 0, { cast: false }); h.scale.y = 0.75; add(S.big, new THREE.ConeGeometry(0.14, 0.6, 6), red, 0, 0.75, 0, { cast: false }); const br = cyl(S.big, 0.95, 0.95, 0.12, dkred, 0, -0.5, 0, { cast: false }); } s.add(S.big);
  return S;
};

// ---------- S006: tiệc sếp tổng (dùng sẵn banquet) / S007: buffet ----------
SETS.party = () => { const o = banquet(); const sil = plane(o.s, 3.2, 3.6, new THREE.MeshBasicMaterial({ map: tex(256, 288, (gg, w, h) => { gg.fillStyle = 'rgba(10,0,10,0.85)'; gg.beginPath(); gg.arc(128, 80, 56, 0, 7); gg.fill(); gg.beginPath(); gg.moveTo(30, 288); gg.quadraticCurveTo(40, 150, 128, 140); gg.quadraticCurveTo(216, 150, 226, 288); gg.fill(); gg.fillRect(70, 20, 116, 22); }), transparent: true, opacity: 0.8 }), 0, 6.6, -5.9, { cast: false }); const S = { s: o.s, p: {}, upd: o.update, ob: o }; for (let i = 0; i < 3; i++) { const pl = cyl(o.s, 0.9, 0.6, 0.12, M('#fff'), -3 + i * 3, 0.1, 7, { cast: false }); } return S; };
SETS.buf = () => { const o = buffet(); const S = { s: o.s, p: {}, upd: o.update, ob: o }; const lad = new THREE.Group(); lad.position.set(-2.5, 0, -1.9); o.s.add(lad); for (const x of [-0.35, 0.35]) box(lad, 0.08, 3.4, 0.08, M('#8a5c38'), x, 1.7, 0.2, { rz: -0.1 }); for (let i = 0; i < 7; i++) box(lad, 0.7, 0.06, 0.08, M('#8a5c38'), 0, 0.35 + i * 0.45, 0.2); return S; };

// ---------- S008: điện trời, cốc lưu ly ----------
SETS.palace = () => {
  const S = base({ bg: '#0c1a3a', fog: ['#10224a', 8, 34], hemi: ['#a8d8ff', '#1a2a5a', 1.2], sun: ['#9fd0ff', 1.0, [3, 8, 6]], light: ['rgba(150,220,255,0.85)', 'rgba(120,255,220,0.1)', 'rgba(10,20,80,0.4)'] }), s = S.s;
  dim(s, 0.7, 0.8);
  floor(s, tiles('#8fb8e8', '#6a98d0', 20, 20), 0, 80);
  const jade = M('#3fc9a0', { emissive: '#0d4a3a' }), gold2 = M('#ffc93c', { emissive: '#4d3200' });
  for (let i = 0; i < 9; i++) for (const x of [-4.2, 4.2]) { cyl(s, 0.42, 0.46, 8, jade, x, 4, -i * 3.2 - 0.5); cyl(s, 0.62, 0.62, 0.3, gold2, x, 0.15, -i * 3.2 - 0.5); cyl(s, 0.58, 0.58, 0.3, gold2, x, 7.8, -i * 3.2 - 0.5); }
  box(s, 14, 0.4, 40, M('#1c3a7a'), 0, 8.3, -14);
  for (let i = 0; i < 9; i++) glow(s, 0, 7.6, -i * 3.2, 4, '#9ff0d0', 0.45);
  // tiên nữ ở xa
  S.tien = null;
  S.cup = group(S, 'cup', 0, 3, 0); const glass = new THREE.MeshLambertMaterial({ color: '#8fe8ff', emissive: '#2a8aa8', transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  cyl(S.cup, 0.3, 0.2, 0.5, glass, 0, 0.25, 0, { cast: false }); cyl(S.cup, 0.2, 0.2, 0.04, M('#d8f6ff', { emissive: '#4a8aa8' }), 0, 0.02, 0, { cast: false }); glow(S.cup, 0, 0.25, 0, 0.9, '#bff4ff', 0.7);
  S.shards = []; for (let i = 0; i < 14; i++) { const m = box(s, 0.12, 0.02, 0.1, glass, 0, 0, 0, { cast: false }); m.userData = { v: V3((rnd() - 0.5) * 3, 1.5 + rnd() * 2.2, (rnd() - 0.5) * 2.4), w: V3(rnd() * 14, rnd() * 14, rnd() * 14) }; S.shards.push(m); }
  S.wisp = []; for (let i = 0; i < 4; i++) { const m = plane(s, 4.5, 1.4, new THREE.MeshBasicMaterial({ map: tex(256, 64, (gg, w, h) => { const rg = gg.createRadialGradient(128, 32, 4, 128, 32, 120); rg.addColorStop(0, 'rgba(255,255,255,0.7)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = rg; gg.fillRect(0, 0, 256, 64); }), transparent: true, depthWrite: false }), 0, 0, 0, { cast: false }); S.wisp.push(m); }
  S.curt = [-1, 1].map((d) => plane(s, 1.2, 6, new THREE.MeshBasicMaterial({ color: '#d9453a', transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, 0, 0, { cast: false }));
  return S;
};

// ---------- S009: rơi xuyên mây xuống trần gian ----------
SETS.fall = () => {
  const S = base({ bg: '#bfe0ff', fog: ['#d8ecff', 14, 58], hemi: ['#ffffff', '#8fa9d8', 1.7], sun: ['#fff3d0', 1.6, [4, 100, 6]], light: ['rgba(240,248,255,0.9)', 'rgba(255,240,215,0.07)', 'rgba(40,50,140,0.3)'] }), s = S.s;
  S.hemi = lightsOf(s).find((l) => l.isHemisphereLight);
  const decks = [[104, '#ffffff'], [64, '#ffd9b0'], [30, '#b8c4d8']];
  decks.forEach(([y, col]) => { const wm = M(col, { emissive: '#3a4466' }); for (let i = 0; i < 46; i++) { const x = -14 + rnd() * 28, z = -10 + rnd() * 12, r = 1.6 + rnd() * 2.2; ball(s, r, wm, x, y + (rnd() - 0.5) * 1.4, z, { cast: false }).scale.y = 0.55; } });
  // trần gian
  const gp = new THREE.Group(); s.add(gp); plane(gp, 200, 200, M('#7a8a78'), 0, -0.02, 0, { rx: -Math.PI / 2, cast: false });
  for (let i = 0; i < 90; i++) { const x = -22 + (i % 10) * 4.4 + rnd(), z = -16 + Math.floor(i / 10) * 4 + rnd(), w = 2 + rnd() * 1.5, h = 1.4 + rnd() * 1.4; box(gp, w, h, w, M(['#d9a066', '#c97a5a', '#e0b87a', '#c9b08a'][i % 4]), x, h / 2, z, { cast: false }); cyl(gp, 0, w * 0.85, 1.0, M(['#b5503a', '#9a4a50', '#7a5a8a'][i % 3]), x, h + 0.5, z, { seg: 4, ry: 0.78, cast: false }); }
  plane(gp, 3, 200, M('#5a606c'), 0, 0.01, 0, { rx: -Math.PI / 2, cast: false }); plane(gp, 200, 2.4, M('#5a606c'), 0, 0.011, -2, { rx: -Math.PI / 2, cast: false });
  box(gp, 3.2, 1.6, 3.2, M('#d9a066'), 0, 0.8, -0.5); cyl(gp, 0, 2.6, 1.3, M('#b5503a'), 0, 2.25, -0.5, { seg: 4, ry: 0.78, cast: false });
  return S;
};
const FALLC = [[120, new THREE.Color('#bfe0ff')], [100, new THREE.Color('#bfe0ff')], [68, new THREE.Color('#ffc890')], [50, new THREE.Color('#e8b0a0')], [30, new THREE.Color('#9fb0cc')], [0, new THREE.Color('#8ea0b8')]];
const fallCol = (y) => { for (let i = 1; i < FALLC.length; i++) if (y >= FALLC[i][0]) { const [y0, c0] = FALLC[i - 1], [y1, c1] = FALLC[i], q = (y - y1) / (y0 - y1); return c1.clone().lerp(c0, q); } return FALLC[FALLC.length - 1][1].clone(); };

// ---------- S014: hành lang tới phòng sếp ----------
SETS.hall = () => {
  const S = base({ bg: '#120e18', fog: ['#120e18', 6, 26], hemi: ['#ffe8d0', '#2a2030', 0.9], sun: ['#ffd8a8', 0.3, [0, 6, 4]], light: ['rgba(255,226,190,0.85)', 'rgba(255,210,160,0.1)', 'rgba(30,20,70,0.45)'] }), s = S.s;
  dim(s, 0.5, 0.2);
  const wall = M('#6a5a70'), tr = M('#3a2c40');
  box(s, 0.3, 4, 36, wall, -2.2, 2, -12); box(s, 0.3, 4, 36, wall, 2.2, 2, -12); box(s, 4.8, 0.3, 36, M('#2a2030'), 0, 4, -12);
  floor(s, tiles('#7a2a3a', '#8a3a4a', 40, 40), 0.01, 40);
  for (let i = 0; i < 10; i++) { const z = 3 - i * 3; box(s, 4.3, 0.12, 0.3, M('#fff0c8', { emissive: '#ffd890' }), 0, 3.85, z, { cast: false }); const pl = new THREE.PointLight('#ffd8a0', i % 2 ? 0.9 : 1.6, 8, 1.6); pl.position.set(0, 3.5, z); s.add(pl); box(s, 0.06, 3.0, 0.9, tr, -2.02, 1.7, z - 1.5); box(s, 0.06, 3.0, 0.9, tr, 2.02, 1.7, z - 1.5); }
  box(s, 2.4, 3.4, 0.2, M('#3a2418'), 0, 1.7, -17.8); plane(s, 2.0, 3.0, M('#ffd890', { emissive: '#ffb050' }), 0, 1.6, -17.68, { cast: false });
  plane(s, 1.8, 0.5, flatTex(540, 150, '#f6efdd', [['PHÒNG SẾP', 80, '#c9362f', 80]], '#c9a13c'), 0, 3.5, -17.68, { cast: false });
  glow(s, 0, 1.8, -17.5, 5, '#ffcf80', 0.9);
  for (const [x, z] of [[-1.7, -6], [1.7, -11]]) { const gp = group(S, 'plant' + (x < 0 ? 0 : 1), x, 0, z); gp.visible = true; plant(gp, 0, 0, 1.1); }
  S.p.plant0.visible = S.p.plant1.visible = true;
  return S;
};

// ---------- S015: bàn sếp, con dấu ----------
SETS.boss2 = () => {
  const S = SETS.boss(); const s = S.s;
  const pa = group(S, 'paper', 0.0, 1.07, 0.9); box(pa, 1.0, 0.03, 1.3, M('#fffdf6'), 0, 0, 0); for (const y of [-0.45, -0.3, -0.15, 0, 0.15]) plane(pa, 0.7, 0.03, M('#8a8f9e'), 0, 0.02, y, { rx: -Math.PI / 2, cast: false }); plane(pa, 0.8, 0.1, flatTex(640, 80, '#fffdf6', [['ĐƠN XIN TRỐN PHỎNG VẤN', 40, '#1b1a22', 40]]), 0, 0.02, -0.55, { rx: -Math.PI / 2, cast: false });
  plane(pa, 0.9, 0.34, new THREE.MeshBasicMaterial({ map: tex(512, 192, (gg) => { gg.save(); gg.translate(256, 96); gg.rotate(-0.1); gg.strokeStyle = '#d9382f'; gg.lineWidth = 12; gg.strokeRect(-230, -70, 460, 140); gg.fillStyle = '#d9382f'; gg.font = '900 76px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('KHÔNG DUYỆT', 0, 6, 420); gg.restore(); }), transparent: true }), 0, 0.025, 0.25, { rx: -Math.PI / 2, cast: false }).name = 'seal';
  const hd = group(S, 'hand', 0, 2, 1.2); box(hd, 0.5, 0.5, 1.6, M('#243a6a'), 0, 0.5, 0.9, { rx: -0.35 }); ball(hd, 0.26, M('#f3c9a0'), 0, 0.3, 0.2); cyl(hd, 0.2, 0.25, 0.34, M('#6a3a1c'), 0, -0.05, 0); box(hd, 0.7, 0.12, 0.5, M('#d9382f'), 0, -0.3, 0);
  return S;
};

// ---------- S013: ánh sáng đều ban ngày (không dải sáng, không chia mảng) ----------
STYLE.push({ shade: [1, 1, 1], light: [1.03, 1.0, 0.98], rays: ['rgba(255,255,255,0)', 0, 0], dust: 0.3, ref: 0, strength: 14, glow: 0.12, fg: [] });
SETS.line3 = () => SETS.line2();
// ---------- init ----------
Object.assign(LOOK, { line3: STYLE.length - 1, desk: 2, room2: 0, line2: 1, cave: 2, cloudo: 5, thien: 5, party: 3, buf: 4, palace: 5, fall: 5, hall: 0, boss2: 3 });
for (const k of ['line3', 'desk', 'room2', 'line2', 'cave', 'cloudo', 'thien', 'party', 'buf', 'palace', 'fall', 'hall', 'boss2']) FG[k] = [];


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

async function renderStory(V) {
  const sh = CUR, n = SHOTS.indexOf(sh), k = V - sh.t, len = sh.len, u = cl(k / len);
  const S = getSet(sh.set);
  for (const key in S.cast) { S.cast[key].a.mesh.visible = false; S.cast[key].b.visible = false; }
  for (const key in S.p) { const p = S.p[key]; p.visible = false; p.rotation.set(0, 0, 0); }
  if (S.p.bigring) S.p.bigring.visible = false;
  if (S.p.door) { S.p.door.visible = true; }
  if (S.float) stageProps(S, k, V);
  if (S.rain) S.rain.forEach((m) => { m.position.y = ((m.userData.y - V * m.userData.v) % 7 + 7) % 7; });
  const cast = sh.cast(k, u, V);
  for (const key in cast) {
    const d = cast[key]; if (d.hide) continue;
    const { a, b, kind } = who(S, key);
    a.mesh.visible = true; b.visible = !d.noShadow;
    a.mesh.position.set(d.x, d.y || 0, d.z); a.mesh.scale.setScalar(d.s); a.flip = !!d.flip; a.roll = d.roll || 0;
    b.position.set(d.x, 0.075, d.z); b.scale.setScalar(d.s * (kind === 'horse' ? 1.7 : 1) * (1 - cl((d.y || 0) * 0.4)));
    const p = { et: V, ...d.p };
    p.blink = p.blink ?? (p.mood === 'flat' || p.mood === 'smug' ? blinkAt(V, d.x + d.z) : false);
    a.svg = kind === 'horse' ? horse1(p) : person({ kind, ...p });
  }
  if (sh.props) sh.props(S, k, V);
  // máy quay
  const e = 0.65 * ease(u) + 0.35 * u, mix = sh.camf ? sh.camf(k) : sh.cam.map((v, i) => v + (sh.to[i] - v) * e);
  const [yaw, dist, h, lx, ly, lz, fov] = mix, a = (yaw * Math.PI) / 180;
  const look = V3(lx, ly, lz);
  let shake = 0, flash = 0;
  for (const [t, amp, fl] of sh.shake || []) { const q = k - t; if (q >= 0 && q < 0.4) { shake += amp * (1 - q / 0.4); flash = Math.max(flash, fl * Math.exp(-q * 14)); } }
  camera.position.set(lx + Math.sin(a) * dist + sin(V * 1.7) * 0.035 + sin(V * 83) * shake, ly + h + sin(V * 2.3) * 0.025 + cos(V * 97) * shake, lz + Math.cos(a) * dist);
  camera.fov = fov + 6 * Math.exp(-k * 11) - (sh.zoom || []).reduce((s, [t, m]) => s + (k >= t ? m * Math.exp(-(k - t) * 9) : 0), 0); camera.updateProjectionMatrix(); camera.lookAt(look);
  const live = actors.filter((x) => x.group === S.s && x.mesh.visible && x.svg);
  for (const x of live) await paintIf(x);
  for (const x of live) {
    const m = x.mesh;
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), x.roll);
    if (x.flip) m.scale.x = -Math.abs(m.scale.x);
  }
  // lia nhoè khi đổi bối cảnh
  let whip = 0;
  const prev = SHOTS[n - 1] && Math.abs(SHOTS[n - 1].t + SHOTS[n - 1].len - sh.t) < 0.02 ? SHOTS[n - 1] : null, next = SHOTS[n + 1] && Math.abs(sh.t + sh.len - SHOTS[n + 1].t) < 0.02 ? SHOTS[n + 1] : null;
  if (prev && prev.set !== sh.set && k < 0.11) whip = 170 * Math.pow(1 - k / 0.11, 2);
  if (next && next.set !== sh.set && next.t - V < 0.11) whip = 170 * Math.pow(1 - (next.t - V) / 0.11, 2);
  const st = styleFor(sh.set);
  post.render(S.s, camera, { focus: camera.position.distanceTo(look), strength: st.strength, whip, flash, glow: st.glow, shade: st.shade, light: st.light });
  g.drawImage(renderer.domElement, 0, 0, W, H);
  layers.draw(g, st, V, k, camera.position);
  if (sh.tint) { const q = io(k, 0, 0.5); g.fillStyle = sh.tint[0] + (sh.tint[1] * q) + ')'; g.fillRect(0, 0, W, H); }
  if (sh.over) sh.over(V, k);
  overlay(V, sh);
}


async function init() {
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'HR RẦM XOẢNG CỘP VÚT TING CẠCH CÔNG TY BÊN CẠNH KHÁCH HÀNG BỊ BẮT CÓC ĐI LÀM ĐÚNG GIỜ CHÂN THIỆN MỸ TRÍ TÍN TỐC LÝ LỊCH SẠCH KHÔNG DUYỆT PHÒNG SẾP ĐƠN XIN TRỐN PHỎNG VẤN TIỆM SỬA XE VIỄN CHÍ BẢO')]);
  await loadPhotos();
  reseed('c1');
  post = makePost(renderer, W, H); layers = makeLayers();
}
window.ready = init();
window.frame = async (V) => {
  const id = shotAt(V); CUR = SH3[id];
  await renderStory(V); captions2(V, 1440);
  return out.toDataURL('image/jpeg', 0.92);
};
window.SHOTS = () => Object.entries(SHT);
