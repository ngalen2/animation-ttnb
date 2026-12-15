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
  const signB = new THREE.MeshBasicMaterial({ map: textTex(900, 300, '#2f4b86', [['SỬA XE MÁY', 150, '#fff', 158]], '#fff') });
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
const TL = await (await fetch('full/tl.json')).json();
const BT = Object.fromEntries(TL.beats.map((b) => [b.id, b]));
const at = (id) => BT[id].v0, end = (id) => BT[id].v1, said = (id) => BT[id].s1;
const wd = (id, i) => TL.words[id][i][1];
const OPEN_END = at('sach');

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

// ================= LÝ LỊCH SẠCH + SẾP KHÔNG DUYỆT =================
shot(at('sach'), 'line', [-14, 4.6, 0.5, 1.15, 1.2, 0.4, 42], [-6, 3.5, 0.35, 1.0, 1.3, 0.4, 38], (k, u, V) => ({
  horse: c(1.0, 0.4, { mood: V > wd('sach', 7) ? 'grin' : 'smug', sparkle: V > wd('sach', 5), t: V }, { y: V > wd('sach', 7) ? hop(V, 10, 0.1) : 0, s: 1.05 }),
}));
shot(at('sau'), 'room', [8, 7.5, 1.6, -0.4, 1.5, -1, 50], [-6, 6.2, 1.0, -0.3, 1.7, -1.5, 46], (k, u, V) => ({
  hr: c(-0.75, 0.15, { mood: 'happy', talk: mouth(V), ...POINT, aR: 130, look: 0.5 }, { s: 1.0 }),
}), { six: true });
shot(at('nhin'), 'room', [-4, 3.4, 0.25, 0, 1.55, 0, 38], [2, 2.9, 0.2, 0, 1.55, 0, 36], (k, u, V) => ({
  hr: c(0, 0, { mood: V > wd('nhin', 3) ? 'flat' : 'shock', look: sin(k * 7) * 0.8, emote: ['sweat'] }),
}));
shot(at('nhin') + 0.6, 'line', [0, 7.4, 1.0, 0, 1.15, 0, 46], [0, 8.0, 1.1, 0, 1.15, 0, 46], (k, u, V) => ({
  dt: c(-1.35, -0.3, { mood: 'calm', ...PRAY }, { s: 0.92 }), nk: c(-0.45, 0.35, { mood: 'smug', ...HIPS, tilt: -8 }, { s: 0.92 }),
  bg: c(0.5, -0.2, { mood: 'happy', aR: 100 + sin(V * 12) * 25, eR: 40 }, { s: 0.92 }), st: c(1.35, 0.4, { mood: 'worry', emote: ['sweat'], ...HOLD, hold: 'wet', et: V }, { s: 0.92 }),
}));
shot(at('xin'), 'boss', MID(0, 5.4, -12), MID(0, 4.6, -6), (k, u, V) => ({
  boss: c(0.55, -0.2, { mood: 'flat', aL: 40, eL: -100, aR: 40, eR: -100, sit: false }, { s: 1.05 }),
  hr: c(-0.6, 1.6, { mood: 'cry', talk: mouth(V), ...PRAY, look: 0.9, tilt: 6, bob: sin(V * 30) * 3 }, { y: -0.18, s: 0.92 }),
}));
shot(wd('xin', 4), 'boss', CLOSE(-0.8, 1.45, 1.6, 2.9, -16), CLOSE(-0.8, 1.45, 1.6, 2.5, -10), (k, u, V) => ({
  hr: c(-0.8, 1.65, { mood: 'cry', talk: mouth(V), ...PRAY, look: 0.7, tilt: sin(V * 9) * 5, et: V }),
}));
shot(at('khong'), 'boss', CLOSE(0.5, 1.55, -0.2, 3.4, 8), CLOSE(0.5, 1.55, -0.2, 2.7, 0), (k, u, V) => ({
  boss: c(0.5, -0.2, { mood: 'angry', ...HIPS, tilt: sin(k * 22) * (V > said('khong') ? 0 : 6), look: -sin(k * 16) * 0.4 }, { s: 1.05 }),
}), { shake: [[said('khong') - at('khong') + 0.05, 0.14, 0.25]] });

// ================= 1. CHÂN =================
const counter = (S) => {};
shot(at('c1'), 'shop', [24, 7.6, 1.7, 0, 1.4, 0, 52], [6, 5.8, 0.9, 0, 1.35, 0, 46], (k, u, V) => ({
  hr: c(-0.8, 0.6, { mood: 'flat', ...POINT, aR: 80, talk: 0, look: 0.7 }),
  bg: c(0.7, 0.1, { mood: V > wd('c1', 3) ? 'grin' : 'happy', ...SHOW, hold: 'ring', look: -0.4, sq: sin(k * 9) * 0.03 }, { s: 1.08 }),
}));
shot(at('c2'), 'shop', CLOSE(0.75, 1.5, 0.1, 3.6, -14), CLOSE(0.75, 1.5, 0.1, 3.1, -4), (k, u, V) => ({
  bg: c(0.75, 0.1, { mood: 'smug', ...TALKING(V), talk: mouth(V), emote: ['sparkle'], tilt: sin(V * 6) * 7, et: V }, { s: 1.08 }),
}));
shot(at('c3'), 'shop', [14, 3.9, 0.3, 0.75, 1.45, 0.1, 42], [-10, 3.4, 0.2, 0.85, 1.5, 0.1, 40], (k, u, V) => ({
  bg: c(0.75, 0.1, { mood: V > wd('c3', 6) ? 'grin' : 'sparkle', talk: mouth(V), ...SHOW, aR: 60 + sin(V * 8) * 8, hold: 'ring', emote: ['heart'], tilt: sin(V * 5) * 8, et: V }, { s: 1.08 }),
}));
shot(at('c4'), 'shop', MID(0, 5.2, 8), MID(0.1, 4.8, 3), (k, u, V) => ({
  hr: c(-0.65, 0.5, { mood: 'smug', ...POINT, talk: V < said('c4') ? mouth(V) : 0, look: 0.8 }),
  bg: c(0.8, 0.1, { mood: V > wd('c4', 3) ? 'scared' : 'happy', ...SHOW, hold: 'ring', emote: V > wd('c4', 3) ? ['!', 'sweat'] : [], look: -0.5, et: V }, { s: 1.08 }),
}));
const pullT = said('c4') + 0.05;
shot(pullT, 'shop', CLOSE(0.8, 1.45, 0.1, 3.4, 12), CLOSE(0.8, 1.45, 0.1, 2.8, 6), (k, u, V) => ({
  bg: c(0.8, 0.1, { mood: 'rage', aR: 55, eR: 75, aL: 55, eL: 75, hold: 'ring', emote: ['vein', 'sweat'], sq: sin(V * 34) * 0.07, bob: sin(V * 40) * 4, et: V }, { s: 1.08 }),
}), { shake: [[0.02, 0.05, 0.05], [0.35, 0.05, 0]] });
shot(pullT + 0.65, 'shop', [-6, 10.0, 1.1, -0.12, 1.15, 0.2, 48], [3, 9.4, 1.0, -0.12, 1.15, 0.2, 48], (k, u, V) => {
  const heave = sin(k * 8.5), lean = -10 - heave * 9;
  return {
    bg: c(1.35, 0.15, { mood: 'cry', aL: 92, eL: 0, aR: 30, eR: -50, lean: heave * 6, sq: heave * 0.07, et: V, hold: 'ring' }, { s: 1.0 }),
    hr: c(0.35 - heave * 0.08, 0.2, { mood: 'rage', aR: 94, eR: 0, aL: 80, eL: 10, lean, emote: ['sweat'], et: V }, { s: 0.92 }),
    nk: c(-0.6 - heave * 0.12, 0.25, { mood: 'rage', aR: 94, eR: 0, aL: 80, eL: 10, lean, et: V }, { s: 0.92 }),
    horse: c(-1.65 - heave * 0.14, 0.3, { mood: 'grin', walk: heave * 2, t: V }, { s: 0.85 }),
  };
}, { shake: [[0.15, 0.05, 0], [0.9, 0.06, 0], [1.6, 0.06, 0]] });
shot(at('c5'), 'chan', [-10, 5.6, 0.8, 0, 1.4, 0, 48], [0, 4.7, 0.5, 0, 1.4, 0, 44], (k, u, V) => ({
  bg: c(0.15, 0.2, { mood: V > wd('c5', 6) ? 'shock' : 'grin', walk: V * 11, aL: 40, aR: 40, emote: V > wd('c5', 6) ? ['?'] : [], et: V }, { s: 1.05, y: hop(V, 11, 0.08) }),
}), { props: (S, k, V) => { if (V > wd('c5', 4)) { const g = place(S, 'cross', 0.15, 0.65, 0.75, pop(V - wd('c5', 4)) * 0.75); g.rotation.z = sin(V * 6) * 0.05; } } });
shot(at('c6'), 'chan', MID(0, 4.8, 12), MID(0, 4.0, 2), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), ...TALKING(V) }, { s: 1.1 }),
}), { bubble: [[wd('c6', 4), end('c6'), ['Mình làm rồi,', 'mình mới nói.'], 760, 560]] });
shot(at('c7'), 'chan', [16, 4.2, 0.35, 0, 1.55, 0, 42], [-8, 3.5, 0.2, 0.15, 1.6, 0, 40], (k, u, V) => ({
  hr: c(0, 0.1, { mood: V > wd('c7', 7) ? 'sparkle' : 'happy', talk: mouth(V), ...SHOW, hold: 'ring', emote: V > wd('c7', 7) ? ['sparkle'] : [], et: V }, { s: 1.1 }),
}), { props: (S, k, V) => { const g = place(S, 'ring', -1.15, 2.55, -0.5, pop(k - 0.2)); g.rotation.y = V * 2; } });
shot(at('c8'), 'chan', MID(0, 5.4, -10), MID(0, 4.7, 0), (k, u, V) => {
  const lift = abs(sin(k * 2.6));
  return { nk: c(-0.1, 0.2, { mood: 'rage', aL: 80 + lift * 50, aR: 80 + lift * 50, eL: 20, eR: 20, emote: ['sweat'], sq: 0.06 - lift * 0.1, et: V }, { s: 1.08 }) };
}, { props: (S, k, V) => { const lift = abs(sin(k * 2.6)); for (let i = 0; i < 2; i++) place(S, 'crate' + i, -0.1 + sin(V * 7 + i) * 0.05 * i, 2.28 + lift * 0.25 + i * 0.4, 0.1, 0.78); } });
shot(at('c9'), 'chan', MID(0.1, 4.6, 8), CLOSE(0.1, 1.55, 0.1, 3.6, 0), (k, u, V) => ({
  st: c(0.1, 0.1, { mood: V > wd('c9', 7) ? 'happy' : 'worry', aR: V > wd('c9', 7) ? 150 : 60, eR: 20, aL: 30, eL: -90, emote: V > wd('c9', 7) ? ['sparkle'] : ['sweat'], et: V }, { s: 1.1 }),
}), { bubble: [[wd('c9', 4), end('c9'), ['Em chưa thử,', 'nhưng sẽ cố thử!'], 730, 520]] });
shot(at('c10'), 'chan', [-18, 6.4, 1.2, 0, 1.3, 0, 48], [10, 5.4, 0.6, 0, 1.35, 0, 44], (k, u, V) => ({
  hr: c(-0.62, 0.15, { mood: 'happy', aR: 118, eR: 24, aL: 26, look: 0.8, emote: V > wd('c10', 12) ? ['heart'] : [], et: V }),
  bg: c(0.68, 0.15, { mood: 'grin', aL: 118, eL: 24, aR: 26, look: -0.8, tilt: sin(V * 5) * 5, et: V }),
}), { sticker: [[wd('c10', 8), 'BỐP!', 540, 640, 0.1, '#ffd23f']] });

// ================= 2. THIỆN =================
shot(at('t1'), 'work', [-20, 6.6, 1.3, 0, 1.2, 0, 48], [-6, 5.4, 0.8, 0, 1.25, 0, 45], (k, u, V) => ({
  hr: c(-0.95, 0.5, { mood: 'happy', talk: mouth(V), ...POINT, aR: 84, look: 0.8, emote: V > wd('t1', 6) ? ['?'] : [], et: V }),
  nk: c(0.9, 0.2, { mood: 'smug', ...HIPS, look: -0.6, tilt: -6 }, { s: 1.05 }),
}));
const slam = wd('t2', 3);
const boardOn = (S, V, hl = -1) => { const g = place(S, 'price', 0, io(V, slam - 0.25, slam, 3.2, 0), 0.75); g.userData.face.material = g.userData.mats[hl + 1]; };
shot(at('t2'), 'work', [10, 6.2, 1.0, 0, 1.4, 0.4, 48], [0, 5.4, 0.7, 0, 1.4, 0.4, 45], (k, u, V) => ({
  nk: c(0.35, -0.15, { mood: V > slam ? 'grin' : 'smug', aL: 80, eL: 20, aR: 80, eR: 20, emote: V > slam ? ['sparkle'] : [], et: V }, { s: 1.12, y: 0.75 }),
}), { props: (S, k, V) => boardOn(S, V), shake: [[slam - at('t2'), 0.16, 0.2]], sticker: [[slam, 'RẦM!', 780, 520, 0.15, '#ff5a3c']] });
const read = said('t2') + 0.05, rd = (end('t2') - read) / 3;
[0, 1, 2].forEach((i) => shot(read + rd * i, 'work', [i === 1 ? 8 : -8, 4.0 - i * 0.12, 0.25, 0, 1.08 - i * 0.08, 0.8, 40], [i === 1 ? 3 : -3, 3.7 - i * 0.12, 0.2, 0, 1.08 - i * 0.08, 0.8, 39], () => ({}), { props: (S, k, V) => boardOn(S, V + 9, i), noCap: false }));
shot(at('t3'), 'work', [18, 9.0, 1.7, 0, 1.1, 0, 48], [4, 8.3, 1.3, 0, 1.15, 0, 46], (k, u, V) => ({
  bg: c(-1.35, 0.2, { mood: 'cry', aL: 90, eL: -140, aR: 90, eR: -140, emote: ['gloom'], et: V }, { s: 0.95 }),
  st: c(0, 0.45, { mood: 'worry', ...UP(0), aL: 70, aR: 70, eL: 60, eR: 60, emote: ['sweat'], look: sin(V * 3) * 0.5, et: V }, { s: 0.95 }),
  dt: c(1.35, 0.1, { mood: 'calm', ...PRAY, tilt: sin(V * 3) * 6 }, { s: 0.95 }),
}), { props: (S, k) => { const g = place(S, 'peach0', io(k, 0.1, 1.9, -2.4, 2.6), 0.13 + abs(sin(k * 8)) * 0.08 * (1 - cl(k / 1.8)), 1.5, 1.2); g.rotation.z = -k * 9; } });
shot(at('t4'), 'work', [-10, 9.4, 2.3, 0, 1.2, -0.3, 48], [6, 8.7, 1.7, 0, 1.3, -0.3, 46], (k, u, V) => ({
  bg: c(-1.55, -0.2, { mood: 'cry', ...UP(V), et: V }, { s: 0.9 }), st: c(0, -0.1, { mood: 'scared', ...UP(V + 1), et: V }, { s: 0.9 }), dt: c(1.55, -0.2, { mood: 'shock', aL: 130, aR: 130, eL: 30, eR: 30, emote: ['!'], et: V }, { s: 0.9 }),
}), { props: (S, k, V) => ['x0', 'x1', 'x2'].forEach((n, i) => { const q = k - 0.25 - i * 0.25; if (q > 0) { const g = S.p[n]; g.visible = true; g.scale.setScalar(pop(q)); } }), sticker: [[wd('t4', 4), 'SAI!', 540, 520, -0.12, '#ff5a3c']] });
shot(at('t5'), 'work', MID(0, 4.8, 10), MID(0, 4.2, 2), (k, u, V) => ({
  nk: c(0, 0.2, { mood: V > wd('t5', 4) ? 'sparkle' : 'smug', ...HIPS, emote: V > wd('t5', 4) ? ['sparkle'] : [], et: V }, { s: 1.1 }),
}), { props: (S, k, V) => { if (V > wd('t5', 4)) { const g = S.p.ok; g.visible = true; g.scale.setScalar(pop(V - wd('t5', 4))); } } });
const dump = wd('t5', 11);
shot(dump - 0.2, 'work', [-6, 5.6, 0.9, 0, 1.3, 0.1, 46], [6, 4.9, 0.7, 0, 1.15, 0.1, 44], (k, u, V) => {
  const hit = V > dump + 0.25;
  return { nk: c(0, 0.2, { mood: hit ? 'cry' : V > dump ? 'scared' : 'grin', ...(hit ? UP(V) : HIPS), emote: hit ? ['gloom'] : V > dump ? ['!'] : [], sq: hit ? 0.14 * Math.exp(-(V - dump - 0.25) * 3) + 0.04 : 0, et: V }, { s: 1.1 }) };
}, { props: (S, k, V) => { for (let i = 0; i < 36; i++) { const col = i % 3, lvl = Math.floor(i / 3), q = V - dump - i * 0.022; if (q <= 0) continue; const x = [-0.75, 0.75, 0.0][col] + sin(i * 7) * 0.05, rest = 0.05 + lvl * (col === 2 ? 0.018 : 0.075), y = Math.max(rest, 4.6 - 14 * q * q); const g = place(S, 'paper' + i, x, y, col === 2 ? 0.95 : 0.55 + sin(i * 3) * 0.05, 1.15); g.rotation.y = sin(i * 5) * 0.25; } }, shake: [[0.5, 0.12, 0.1]], sticker: [[dump + 0.2, 'RẦM!', 780, 600, 0.14, '#ff5a3c']] });
shot(at('t6'), 'thien', [8, 5.9, 0.7, 0, 1.62, -0.4, 46], [-4, 5.5, 0.5, 0, 1.65, -0.5, 44], (k, u, V) => {
  const no = V > wd('t6', 4) - 0.1, w = no ? sin((V - wd('t6', 4) + 0.1) * 24) : 0;
  return {
    hr: c(-0.5, 1.05, { mood: no ? 'worry' : 'happy', blink: no, talk: mouth(V), ...POINT, aR: 112, look: no ? w * 1.15 : 0.6, tilt: w * 9, et: V }, { s: 0.68 }),
    thien: c(0.33, -0.72, { mood: 'warm', aL: 8, aR: 8 }, { s: 0.95, y: 1.3, noShadow: true }),
  };
}, { props: (S, k) => { place(S, 'portrait', 0.32, 2.42, -0.9, pop(k, 0.3)); } });
shot(at('t7'), 'thien', MID(0, 5.0, -12), MID(0, 4.4, -2), (k, u, V) => ({
  hr: c(-0.65, 0.15, { mood: 'happy', talk: mouth(V), aR: 80, eR: 20, aL: 24, hold: V < wd('t7', 4) ? 'peach' : null, look: 0.7 }),
  dt: c(0.7, 0.15, { mood: V > wd('t7', 4) ? 'sparkle' : 'calm', aL: 80, eL: 20, aR: 24, hold: null, emote: V > wd('t7', 5) ? ['heart'] : [], look: -0.7, et: V }),
}), { props: (S, k, V) => { if (V >= wd('t7', 4)) { const q = cl((V - wd('t7', 4)) / 0.4); place(S, 'peach0', -0.15 + q * 0.35, 1.3 + sin(q * 3.14) * 0.5, 0.45, 1.4); } } });
shot(at('t8'), 'thien', MID(0, 4.8, 14), MID(0, 4.3, 6), (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'happy', ...POINT, talk: mouth(V), look: 0.8, et: V }),
  bg: c(0.7, 0.1, { mood: k > 0.8 ? 'sparkle' : 'worry', ...HOLD, hold: 'paper', emote: k > 0.8 ? ['!'] : ['?'], look: -0.7, et: V }),
}));
shot(at('t9'), 'thien', [-16, 6.0, 0.9, 0, 1.15, 0, 46], [4, 5.2, 0.6, 0, 1.2, 0, 44], (k, u, V) => {
  const w = walkIn(k, 1.0, -2.4, -0.7);
  return {
    nk: c(w.x, 0.2, { mood: 'grin', ...HOLD, hold: 'box', walk: w.walk, look: 0.6 }),
    st: c(0.75, 0.15, { mood: k > 1.0 ? 'sparkle' : 'worry', ...HOLD, hold: 'box', emote: k > 1.0 ? ['heart'] : ['sweat'], et: V }),
  };
});
shot(at('t10'), 'thien', [-22, 9.2, 1.8, 0, 1.2, 0, 48], [2, 8.6, 1.1, 0, 1.3, 0, 46], (k, u, V) => ({
  dt: c(-1.5, -0.2, { mood: 'happy', aR: 100, eR: 20, aL: 20 }, { s: 0.88, y: hop(V, 7) }), nk: c(-0.5, 0.35, { mood: 'grin', ...UP(V), et: V }, { s: 0.88, y: hop(V + 0.2, 7) }),
  bg: c(0.55, -0.1, { mood: 'grin', ...UP(V + 1), et: V }, { s: 0.88, y: hop(V + 0.4, 7) }), st: c(1.5, 0.35, { mood: 'happy', ...UP(V + 2), et: V }, { s: 0.88, y: hop(V + 0.6, 7) }),
}), { props: (S, k, V) => { const from = wd('t10', 14); for (let i = 0; i < 14; i++) { const q = V - from - i * 0.09; if (q > 0) { const g = place(S, 'peach' + i, -2.2 + ((i * 37) % 44) / 10, Math.max(0.13, 4.6 - q * 3.4), -0.4 + ((i * 17) % 18) / 10, 1.1); g.rotation.z = q * 3; } } } });

// ================= 3. MỸ =================
shot(at('m1'), 'boss', [18, 6.4, 1.2, 0, 1.3, 0, 48], [4, 5.2, 0.8, 0, 1.35, 0, 45], (k, u, V) => ({
  boss: c(0.55, -0.1, { mood: 'flat', talk: mouth(V), ...POINT, flipArm: true, aL: 96, eL: 0, aR: 24, look: -0.6 }, { s: 1.05 }),
  st: c(-0.6, 1.5, { mood: 'happy', aR: 150, eR: -120, aL: 14, look: 0.6, sq: k > 1.3 ? -0.06 : 0 }, { s: 0.92 }),
}));
const dash = said('m2') - 0.15;
shot(at('m2'), 'rain', [-24, 6.4, 0.9, 0, 1.1, 0, 52], [6, 6.4, 0.8, 0, 1.1, 0, 52], (k, u, V) => ({
  st: c(V < dash ? io(k, 0, dash - at('m2'), -0.6, 0.2) : 0.2 + (V - dash) * 7, 0.5, { mood: 'rage', walk: V * 24, aL: 70 + sin(V * 24) * 40, aR: 70 - sin(V * 24) * 40, lean: 14, emote: ['wind'], et: V }, { s: 1.05 }),
}), { sticker: [[dash, 'VÚT!', 700, 700, -0.08, '#ffffff']] });
shot(at('m3'), 'rain', [10, 7.4, 1.2, 0, 1.1, 0, 46], [0, 5.6, 0.7, 0, 1.15, 0.2, 44], (k, u, V) => {
  const w = walkIn(k, 1.1, -3.4, 0);
  return { st: c(w.x, 0.4, { mood: k > 1.1 ? 'happy' : 'rage', walk: w.walk != null ? V * 20 : null, ...HOLD, hold: 'wet', emote: [], et: V }, { s: 1.05 }) };
});
shot(said('m3') + 0.25, 'rain', CLOSE(0, 1.35, 0.4, 3.0, -10), CLOSE(0, 1.3, 0.4, 2.3, 0), (k, u, V) => ({
  st: c(0, 0.4, { mood: 'worry', ...HOLD, hold: 'wet', emote: ['gloom'], tilt: -7, et: V }, { s: 1.05 }),
}));
shot(at('m4'), 'boss', CLOSE(-0.3, 1.5, 0.6, 3.8, -8), CLOSE(-0.3, 1.5, 0.6, 3.4, -2), (k, u, V) => ({
  st: c(-0.3, 1.35, { mood: 'happy', ...HOLD, hold: 'wet', tilt: sin(V * 6) * 4, emote: ['sparkle'], et: V }),
}));
shot(at('m5'), 'boss', MID(0, 4.9, 12), MID(0, 4.3, 6), (k, u, V) => ({
  boss: c(0.7, -0.1, { mood: 'shock', ...UP(0), aL: 70, aR: 70, emote: V > said('m5') ? ['!'] : [], look: -0.6, et: V }, { s: 1.05 }),
  st: c(-0.5, 1.4, { mood: 'happy', ...HOLD, hold: 'wet', tilt: V > said('m5') ? 12 : 0, look: 0.5, et: V }, { s: 0.92 }),
}), { sticker: [[said('m5') + 0.1, '...', 540, 620, 0, '#ffffff']] });
const teaSet = (S) => { place(S, 'desk', 0.45, 0, 1.0); place(S, 'cup', 0.55, 1.03, 1.12); };
shot(at('m6'), 'work', [-6, 4.8, 0.8, 0.1, 1.35, 0.5, 44], [4, 4.2, 0.6, 0.15, 1.35, 0.6, 42], (k, u, V) => ({
  boss: c(-0.2, 0.25, { mood: 'flat', aR: 82, eR: 38, aL: 22, look: 0.6 }, { s: 1.05 }),
}), { props: (S, k, V) => { teaSet(S); place(S, 'book', 0.62, io(k, 0.15, 0.7, 1.0, 1.72), 1.14); } });
const plop = wd('m7', 4) + 0.15;
shot(at('m7'), 'work', [4, 3.4, 0.45, 0.45, 1.35, 1.1, 40], [-6, 3.0, 0.35, 0.5, 1.25, 1.1, 40], (k, u, V) => ({
  boss: c(0.02, 0.2, { mood: V > plop ? 'cry' : 'shock', aR: 82, eR: 38, aL: V > plop ? 120 : 22, eL: 20, look: 0.7, emote: V > plop ? ['!'] : ['sweat'], et: V }, { s: 1.05 }),
}), { props: (S, k, V) => {
  teaSet(S);
  const sag = cl((V - at('m7')) / (plop - at('m7') - 0.45)), fall = cl((V - (plop - 0.45)) / 0.45);
  const g = place(S, 'book', 0.62 - sag * 0.07, 1.72 - sag * 0.1 - fall * fall * 0.5, 1.14, 1 - fall * 0.25);
  g.rotation.z = -sag * 0.55 - fall * 1.0;
  if (V >= plop) { g.visible = false; const q = V - plop; for (let i = 0; i < 16; i++) { if (q > 0.65) break; const a = i * 0.8; place(S, 'drop' + i, 0.55 + cos(a) * q * (0.5 + (i % 4) * 0.25), 1.2 + q * (2.2 + (i % 5) * 0.35) - 5.5 * q * q, 1.12 + sin(a) * q * 0.4, 1.2); } }
}, shake: [[plop - at('m7'), 0.07, 0.1]], sticker: [[plop, 'TÕM!', 780, 640, 0.12, '#7fe0ff']] });
shot(plop + 0.55, 'work', CLOSE(-0.35, 1.5, 0.25, 3.0, 6), CLOSE(-0.35, 1.5, 0.25, 2.4, 0), (k, u, V) => ({
  boss: c(-0.35, 0.25, { mood: 'rage', ...HIPS, emote: ['vein'], bob: sin(V * 40) * 3, et: V }, { s: 1.05 }),
}));
shot(at('m8'), 'my', [-14, 5.4, 0.8, 0, 1.4, 0, 46], [0, 4.5, 0.5, 0, 1.45, 0, 43], (k, u, V) => ({
  bg: c(0, 0.15, { mood: V > wd('m8', 4) ? 'sparkle' : 'happy', ...SHOW, hold: 'ring', tilt: sin(V * 5) * 9, emote: ['heart', 'sparkle'], et: V }, { s: 1.1 }),
}));
shot(at('m9'), 'my', MID(0, 4.6, 12), MID(0, 4.1, 0), (k, u, V) => ({
  st: c(0, 0.15, { mood: 'happy', ...HOLD, hold: 'gift', emote: V > wd('m9', 3) ? ['sparkle'] : [], et: V }, { s: 1.1, y: hop(V, 6, 0.06) }),
}), { bubble: [[wd('m9', 3), end('m9'), ['Kinh khô,', 'bọc thêm áo mưa!'], 730, 500]] });
shot(at('m10'), 'my', [-8, 6.2, 1.0, 0.1, 1.2, 0, 46], [8, 5.4, 0.6, 0.2, 1.35, 0, 44], (k, u, V) => {
  const n = Math.min(3, Math.floor(k / 0.42));
  return { st: c(-0.9 + n * 0.6, 0.15, { mood: 'happy', ...HOLD, hold: 'paper', et: V }, { s: 0.8, y: 0.28 * (n + 1) + (k < 1.7 ? abs(sin(k * 7.5)) * 0.25 : 0), noShadow: true }) };
}, { props: (S, k) => { for (let i = 0; i < 4; i++) if (k > i * 0.2) place(S, 'step' + i, -0.9 + i * 0.6, 0.0, 0.0, 0.75 + 0.25 * pop(k - i * 0.2)); } });
shot(at('m11'), 'my', MID(0, 4.4, -12), CLOSE(0, 1.5, 0.15, 3.1, 4), (k, u, V) => ({
  st: c(0, 0.15, { mood: V > wd('m11', 12) ? 'happy' : 'worry', aR: 56, eR: 84, aL: 30, eL: -92, hold: 'magnifier', emote: V < wd('m11', 6) ? [] : ['?'], tilt: sin(V * 3) * 8, et: V }, { s: 1.1 }),
}), { bubble: [[wd('m11', 6), end('m11'), ['Còn đẹp hơn,', 'kỹ hơn được không?'], 700, 480]] });
shot(at('m12'), 'my', [14, 5.4, 0.8, 0, 1.3, 0, 46], [-4, 4.6, 0.55, 0, 1.35, 0, 43], (k, u, V) => ({
  st: c(-0.65, 0.2, { mood: 'happy', aR: 84, eR: 20, aL: 40, eL: -60, look: 0.7 }),
  boss: c(0.7, 0.2, { mood: V > wd('m12', 15) ? 'sparkle' : 'happy', ...HOLD, hold: 'gift', emote: V > wd('m12', 15) ? ['heart', 'sparkle'] : [], look: -0.5, et: V }),
}));

// ================= 4. TRÍ =================
const pcAt = (S, mat, name = 'pc', y = 0.88) => { place(S, 'desk', 0.75, 0, 1.0); const g = place(S, name, 0.75, y, 0.95); const m = g.userData.screen.material; m.map = mat; m.color.set(mat ? '#ffffff' : '#07080c'); m.needsUpdate = true; return g; };
shot(at('i1'), 'work', [-16, 5.8, 1.1, 0, 1.25, 0.4, 46], [-4, 4.8, 0.8, 0.1, 1.3, 0.4, 44], (k, u, V) => ({
  hr: c(-0.35, 0.45, { mood: V > wd('i1', 4) ? 'worry' : 'flat', aR: 70, eR: 20, aL: 20, look: 0.7, emote: V > wd('i1', 4) ? ['?', 'sweat'] : [], et: V }),
}), { props: (S) => pcAt(S, null) });
shot(at('i2'), 'work', CLOSE(-0.3, 1.5, 0.3, 3.6, 10), CLOSE(-0.3, 1.5, 0.3, 3.1, 2), (k, u, V) => ({
  nk: c(-0.3, 0.3, { mood: 'smug', talk: mouth(V), ...HIPS, emote: ['sparkle'], tilt: -9, et: V }, { s: 1.08 }),
}));
const g0 = said('i2') + 0.1, gl = end('i2') - g0;           // chuỗi trò đùa: đập - thay đĩa - mua máy - ngựa cắm điện
const smash = g0 + 0.35, disk = g0 + 0.95, buy = g0 + 1.85, horseIn = g0 + 2.65, plugged = g0 + gl - 0.55;
shot(g0, 'work', [6, 5.2, 0.9, 0.15, 1.3, 0.5, 46], [-2, 4.8, 0.8, 0.2, 1.3, 0.5, 45], (k, u, V) => ({
  nk: c(-0.35, 0.5, { mood: 'rage', staff: V < smash ? io(V, g0, smash - 0.1, 10, -40) : io(V, smash - 0.1, smash, -40, 118), aR: V < smash - 0.1 ? 150 : 72, eR: 12, aL: 50, eL: -60, look: 0.6, et: V }, { s: 1.0 }),
}), { props: (S, k, V) => { const g = pcAt(S, V > smash ? screenBad() : null); if (V > smash) g.rotation.z = sin((V - smash) * 40) * 0.12 * Math.exp(-(V - smash) * 6); }, shake: [[smash - g0, 0.16, 0.25]], sticker: [[smash, 'BỐP!', 780, 620, 0.14, '#ff5a3c']] });
shot(disk, 'work', CLOSE(0.28, 1.35, 0.6, 5.2, -12), CLOSE(0.28, 1.35, 0.6, 4.8, -6), (k, u, V) => ({
  nk: c(-0.35, 0.5, { mood: 'flat', aR: 70 + sin(V * 18) * 20, eR: 60, aL: 40, eL: -80, hold: 'disk', look: 0.7, emote: ['sweat'], et: V }, { s: 1.0 }),
}), { props: (S) => pcAt(S, screenBad()), sticker: [[disk + 0.1, 'THAY ĐĨA!', 700, 560, -0.08, '#ffd23f']] });
shot(buy, 'work', [10, 5.6, 1.0, 0, 1.3, 0.5, 46], [2, 5.0, 0.8, 0.1, 1.3, 0.5, 45], (k, u, V) => ({
  nk: c(-0.45, 0.45, { mood: k > 0.4 ? 'cry' : 'grin', ...(k > 0.4 ? UP(V) : { ...POINT, aR: 70 }), emote: k > 0.4 ? ['gloom'] : ['sparkle'], look: 0.4, et: V }, { s: 1.0 }),
}), { props: (S, k, V) => { pcAt(S, null, 'pc2', 0.88 + Math.max(0, 2.6 - k * 11)); place(S, 'old1', -1.5, 0.02, 1.25).rotation.z = 0.12; }, shake: [[0.24, 0.1, 0.1]], sticker: [[buy + 0.24, 'MÁY MỚI!', 700, 540, 0.1, '#9dff8a']] });
shot(horseIn, 'work', [-6, 6.0, 1.0, -0.05, 0.95, 0.9, 46], [4, 5.2, 0.7, 0.0, 0.95, 0.9, 44], (k, u, V) => {
  const q = cl((V - horseIn) / (plugged - horseIn - 0.15));
  return { horse: c(-2.6 + ease(q) * 1.6, 1.45, { mood: V > plugged ? 'grin' : 'flat', walk: q < 1 ? V * 13 : null, t: V, sparkle: V > plugged }, { s: 0.85 }) };
}, { props: (S, k, V) => {
  pcAt(S, V > plugged ? screenOn() : null, 'pc2'); place(S, 'socket', -0.22, 0.55, 1.3);
  const q = cl((V - horseIn) / (plugged - horseIn - 0.15)), x = -2.6 + ease(q) * 1.6;
  const d = io(V, plugged - 0.15, plugged, 0, 1); const g = place(S, 'plug', (x + 0.72) * (1 - d) - 0.22 * d, 0.82 * (1 - d) + 0.58 * d, 1.55 * (1 - d) + 1.47 * d); g.visible = q > 0.02;
}, shake: [[plugged - horseIn, 0.05, 0.18]], sticker: [[plugged, 'TING!', 760, 600, 0.12, '#9dff8a']] });
shot(at('i3'), 'work', [-22, 5.6, 1.4, -0.7, 0.8, 0.9, 44], [-8, 4.6, 1.0, -0.7, 0.8, 0.9, 42], (k, u, V) => ({
  nk: c(0.1, 0.2, { mood: 'worry', aR: 40, eR: -90, aL: 40, eL: -90, emote: ['sweat', 'gloom'], look: -0.6, et: V }),
}), { props: (S) => { place(S, 'old1', -1.45, 0.02, 1.2).rotation.z = 0.12; place(S, 'old2', -1.1, 0.5, 1.15).rotation.z = -0.3; }, bubble: [[wd('i3', 3), end('i3'), ['HAI cái máy tính!'], 560, 480]] });
shot(at('i4'), 'work', [4, 3.9, 0.3, -0.5, 0.95, 1.0, 40], [-4, 3.1, 0.2, -0.42, 0.85, 1.1, 38], (k, u, V) => ({
  nk: c(-0.78, 0.55, { mood: 'calm', aL: 20, aR: 20, look: -0.9, tilt: -10 }, { s: 1.0 }),
}), { props: (S) => { place(S, 'socket', -0.22, 0.55, 1.3); }, stamp: [[wd('i4', 6), end('i4'), ['SỐ LẦN NHÌN Ổ ĐIỆN:', '0'], 540, 620, '#c9362f']] });
shot(at('i5'), 'tri', [-14, 6.0, 0.9, 0.2, 1.3, 0, 46], [4, 5.2, 0.55, 0.3, 1.3, 0, 44], (k, u, V) => ({
  nk: c(-0.55, 0.25, { mood: V > wd('i5', 9) ? 'sparkle' : 'worry', ...POINT, aR: 78, look: 0.7, emote: V > wd('i5', 9) ? ['!'] : ['?'], et: V }),
}), { props: (S, k, V) => { const g = place(S, 'bigplug', 0.85, 1.1, 0.1, pop(k - 0.3) * (V > wd('i5', 9) ? 1.2 : 1)); g.rotation.y = -0.5 + sin(V * 2) * 0.2; } });
shot(at('i6'), 'tri', MID(0, 4.5, 12), CLOSE(0, 1.5, 0.15, 3.3, 2), (k, u, V) => ({
  nk: c(0, 0.15, { mood: 'flat', aR: 56, eR: 84, aL: 24, hold: 'magnifier', talk: mouth(V), tilt: sin(V * 3) * 7 }, { s: 1.1 }),
}));
shot(at('i7'), 'work', [16, 5.4, 0.7, 0, 1.45, -0.4, 46], [2, 4.8, 0.5, 0, 1.55, -0.6, 44], (k, u, V) => ({
  nk: c(-1.2, 0.0, { mood: 'happy', aR: 110 + sin(V * 16) * 8, eR: 20 + cos(V * 16) * 10, aL: 22, hold: 'pen', look: 0.5, talk: mouth(V) }, { s: 0.95 }),
}), { props: (S, k) => { const g = place(S, 'white', 0.25, 1.75, -0.8, pop(k, 0.25)); g.userData.face.material = g.userData.mats[k > 1.5 ? 1 : 0]; } });
shot(at('i8'), 'work', [-14, 7.6, 1.4, 0, 1.3, -0.4, 48], [4, 6.8, 0.9, 0, 1.35, -0.4, 46], (k, u, V) => ({
  nk: c(-1.35, 0.1, { mood: 'happy', ...POINT, aR: 110 }, { s: 0.9 }), bg: c(-0.35, 0.65, { mood: 'happy', back: true, aL: 25, aR: 25, tilt: sin(V * 4) * 6 }, { s: 0.85 }),
  st: c(0.65, 0.7, { mood: 'happy', back: true, aL: 25, aR: 25 }, { s: 0.85 }), dt: c(1.5, 0.2, { mood: 'sparkle', ...PRAY, emote: ['sparkle'], et: V }, { s: 0.9 }),
}), { props: (S) => { const g = place(S, 'white', 0, 1.9, -0.9); g.userData.face.material = g.userData.mats[1]; } });

// ================= 5. TÍN =================
shot(at('n1'), 'shop', [-20, 6.0, 1.2, 0, 1.35, 0, 48], [-6, 4.8, 0.7, 0, 1.4, 0, 44], (k, u, V) => ({
  bride: c(-0.55, 0.35, { veil: true, mood: 'sparkle', ...HOLD, aR: 66, eR: 60, hold: 'ring', emote: ['heart'], look: 0.6, et: V }),
  dt: c(0.8, 0.1, { mood: 'calm', ...PRAY, look: -0.6 }),
}));
shot(at('n2'), 'shop', CLOSE(0.8, 1.55, 0.1, 3.4, 10), CLOSE(0.8, 1.55, 0.1, 2.9, 4), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', aR: 150, eR: -140, aL: 34, eL: -120, tilt: -4 }),
}), { sticker: [[at('n2') + 0.3, 'CHẮC NHƯ ĐINH!', 540, 560, -0.07, '#ffd23f', 0.9, 96]] });
shot(at('n3'), 'shop', MID(0.8, 4.4, -6), MID(0.8, 3.8, 2), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', talk: mouth(V), ...PRAY, tilt: sin(V * 4) * 6 }),
}), { stamp: [[wd('n3', 0), said('n3') + 0.1, ['GIAO:', 'THỨ BẢY NÀY'], 330, 520, '#2f4b86']] });
const flipT = said('n3') + 0.1;
shot(flipT, 'shop', CLOSE(0.8, 1.6, 0.1, 4.2, 0), CLOSE(0.8, 1.6, 0.1, 3.6, 0), (k, u, V) => ({
  dt: c(0.8, 0.1, { mood: 'calm', ...PRAY }),
}), { calendar: [flipT, flipT + 1.15] });
shot(flipT + 1.15, 'door', [14, 8.2, 1.4, 0, 1.4, -0.5, 48], [0, 6.2, 0.9, 0, 1.3, -0.5, 45], (k, u, V) => {
  const out = cl((k - 0.35) / 0.3);
  return {
    bride: c(0.05, -1.45, { mood: out >= 1 ? 'flat' : 'happy', aL: 50, aR: 50, eL: -105, eR: -105 }, { s: 0.95, hide: k < 0.15 }),
    kid1: c(-0.85, -1.0, { mood: 'flat', aL: 20, aR: 20 }, { s: 0.55, hide: k < 0.45 }),
    kid2: c(0.95, -0.95, { mood: 'happy', aR: 150 + sin(V * 14) * 20, aL: 20, et: V }, { s: 0.5, hide: k < 0.55 }),
    dt: c(-0.45, 1.6, { mood: k > 0.9 ? 'shock' : 'calm', aR: 70, eR: 20, aL: 24, hold: 'ringbox', look: 0.4, emote: k > 0.9 ? ['sweat', '!'] : [], et: V }, { s: 0.92 }),
  };
}, { props: (S, k) => { S.p.door.rotation.y = -io(k, 0.05, 0.4, 0, 1.75); }, stamp: [[flipT + 1.15, at('n4'), ['8 NĂM SAU'], 540, 430, '#c9362f']] });
shot(at('n4'), 'door', [-12, 6.0, 1.0, 0, 1.2, -0.6, 46], [0, 5.2, 0.7, 0.2, 1.3, -0.6, 44], (k, u, V) => ({
  bride: c(-0.7, -1.2, { mood: 'flat', ...HIPS, look: 0.5 }, { s: 0.95 }), groom: c(0.65, -1.0, { mood: 'cry', ...SHOW, hold: 'popring', look: -0.3, et: V }),
}), { props: (S) => { S.p.door.rotation.y = -1.75; } });
shot(wd('n4', 5), 'door', CLOSE(0.85, 1.3, -1.0, 3.0, -10), CLOSE(0.88, 1.2, -1.0, 2.5, -4), (k, u, V) => ({
  groom: c(0.65, -1.0, { mood: 'cry', ...SHOW, hold: 'popring', emote: [], et: V }),
}), { props: (S) => { S.p.door.rotation.y = -1.75; }, sticker: [[wd('n4', 9), '8 NĂM!', 360, 560, -0.12, '#ff5a3c']] });
shot(at('n5'), 'tin', [-12, 5.8, 0.9, 0, 1.5, 0, 46], [6, 5.0, 0.6, 0, 1.55, 0, 44], (k, u, V) => ({
  dt: c(0, 0.1, { mood: V > wd('n5', 13) ? 'sparkle' : 'calm', ...PRAY, talk: 0, emote: V > wd('n5', 13) ? ['sparkle'] : [], et: V }, { s: 1.02 }),
}), { props: (S, k, V) => [wd('n5', 8), wd('n5', 10), wd('n5', 12)].forEach((t, i) => { if (V > t) place(S, 'tick' + i, (i - 1) * 0.72, 2.6 + (i === 1 ? 0.18 : 0), 0.1, pop(V - t) * 1.1); }),
  labels: [[wd('n5', 8), end('n5'), 'ĐÚNG VIỆC', 210, 470], [wd('n5', 10), end('n5'), 'ĐÚNG HẠN', 540, 395], [wd('n5', 12), end('n5'), 'ĐÚNG CHẤT LƯỢNG', 800, 540]] });
shot(at('n6'), 'tin', CLOSE(0, 1.55, 0.1, 3.4, 14), CLOSE(0, 1.55, 0.1, 2.9, 4), (k, u, V) => ({
  dt: c(0, 0.1, { mood: k > 0.8 ? 'calm' : 'worry', aR: 120, eR: -150, aL: 34, eL: -110, emote: k > 0.8 ? ['!'] : ['?'], bob: k > 0.9 ? abs(sin(k * 12)) * 8 : 0, tilt: k > 0.8 ? 0 : 9, et: V }, { s: 1.02 }),
}));
shot(at('n7'), 'tin', [16, 5.8, 0.9, 0, 1.3, 0, 46], [-2, 4.9, 0.55, 0, 1.35, 0, 43], (k, u, V) => ({
  dt: c(-0.65, 0.2, { mood: 'worry', talk: mouth(V), aR: 66, eR: 96, aL: 24, hold: 'phone', look: 0.6 }),
  hr: c(0.75, 0.15, { mood: V > wd('n7', 9) ? 'happy' : 'flat', aL: 30, aR: 30, eL: -95, eR: -95, look: -0.7, emote: V > wd('n7', 9) ? ['heart'] : [], et: V }),
}), { bubble: [[wd('n7', 6), end('n7'), ['Có thể trễ 1 ngày,', 'em xử lý thế này ạ!'], 420, 520]] });
shot(at('n8'), 'tin', MID(0, 4.6, -10), MID(0, 4.0, 0), (k, u, V) => ({
  dt: c(0, 0.15, { mood: 'calm', aR: 70 + sin(V * 15) * 18, eR: 90, aL: 24, tilt: sin(V * 8) * 6 }, { s: 1.08 }),
}), { stamp: [[wd('n8', 4), end('n8'), ['"SẮP"'], 540, 520, '#c9362f', true]] });

// ================= 6. TỐC =================
shot(at('s1'), 'road', [24, 8.4, 1.4, 0, 1.1, 0, 50], [-4, 8.0, 0.9, 0, 1.1, 0, 48], (k, u, V) => {
  const x = k * 0.45;
  return {
    horse: c(1.15 + x, 0.2, { mood: 'flat', walk: V * 8, t: V }, { s: 0.9 }), dt: c(-0.05 + x, 0.35, { mood: 'calm', walk: V * 8, ...PRAY }, { s: 0.85 }),
    bg: c(-0.95 + x, 0.1, { mood: 'happy', walk: V * 8, aL: 30, aR: 30 }, { s: 0.85, y: hop(V, 8, 0.05) }), st: c(-1.85 + x, 0.4, { mood: 'worry', walk: V * 8, ...HOLD, hold: 'box' }, { s: 0.85 }),
  };
});
const fly = wd('s2', 2);
shot(at('s2'), 'road', [-18, 7.2, 0.7, 0, 1.6, 0, 54], [6, 6.6, 0.6, 0.3, 1.6, 0, 52], (k, u, V) => {
  const x = io(V, at('s2'), at('s2') + 0.9, -4.6, 0) + Math.max(0, V - said('s2') - 0.5) * 7;
  return { nk: c(x, 0.2, { mood: 'grin', ...HIPS, lean: x < -0.2 ? 12 : 0, emote: ['wind'], et: V }, { y: 0.75 + sin(V * 5) * 0.08, s: 1.0, noShadow: true }) };
}, { props: (S, k, V) => { const x = io(V, at('s2'), at('s2') + 0.9, -4.6, 0) + Math.max(0, V - said('s2') - 0.5) * 7; place(S, 'cloud', x, 0.78 + sin(V * 5) * 0.08, 0.25); }, sticker: [[at('s2') + 0.15, 'VÚT!', 760, 560, -0.1, '#ffffff']] });
shot(said('s2') + 0.45, 'lobby', [10, 5.8, 1.0, 0, 1.2, 0, 46], [2, 5.2, 0.8, 0, 1.25, 0, 45], (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'smug', ...HIPS, emote: ['sparkle'], look: 0.7, et: V }), client: c(0.8, 0.15, { mood: 'happy', aL: 30, aR: 30, eL: -80, eR: -80, look: -0.7 }),
}), { stamp: [[said('s2') + 0.6, at('s3'), ['TỚI SỚM 3 TIẾNG'], 540, 520, '#3f9f56']] });
shot(at('s3'), 'lobby', MID(0.1, 4.6, -10), MID(0.1, 4.2, -4), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'flat', talk: V < said('s3') ? mouth(V) : 0, aL: 86, eL: 4, aR: 24, look: -0.7 }),
  nk: c(-0.65, 0.2, { mood: V > said('s3') ? 'shock' : 'smug', ...(V > said('s3') ? { aL: 40 + sin(V * 22) * 30, aR: 40 - sin(V * 22) * 30, eL: -110, eR: -110 } : HIPS), emote: V > said('s3') ? ['!', 'sweat'] : [], look: 0.5, et: V }),
}));
shot(said('s3') + 0.75, 'bus', [-16, 6.2, 1.1, 0, 1.2, -0.3, 46], [0, 4.8, 0.7, 0.1, 1.25, -0.3, 44], (k, u, V) => ({
  st: c(0.1, -0.35, { mood: 'happy', aR: 10, aL: 10, pocket: true, tilt: sin(V * 5) * 7, look: sin(V * 1.7) * 0.5 }, { s: 1.05 }),
}), { stamp: [[said('s3') + 0.95, at('s4'), ['HỢP ĐỒNG: TRONG TÚI', 'SA TĂNG ĐANG CHỜ XE'], 540, 470, '#2f4b86']] });
shot(at('s4'), 'lobby', MID(0.3, 4.8, 8), MID(0.3, 4.2, 2), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'happy', talk: mouth(V), ...HOLD, hold: 'contract', look: -0.4 }),
  nk: c(-0.65, 0.2, { mood: 'shock', aL: 20, aR: 20, emote: ['!'], look: 0.6, et: V }),
}));
shot(at('s5'), 'lobby', CLOSE(0.8, 1.45, 0.15, 3.4, -8), CLOSE(0.8, 1.45, 0.15, 3.0, -2), (k, u, V) => ({
  client: c(0.8, 0.15, { mood: 'smug', talk: mouth(V), ...HOLD, hold: 'contract' }),
}), { stamp: [[wd('s5', 2), end('s5') - 0.6, ['ĐÃ KÝ:', 'CÔNG TY BÊN CẠNH'], 540, 560, '#c9362f']] });
shot(said('s5') + 0.15, 'lobby', CLOSE(-0.65, 1.5, 0.2, 3.2, 8), CLOSE(-0.65, 1.5, 0.2, 2.4, 0), (k, u, V) => ({
  nk: c(-0.65, 0.2, { mood: 'cry', ...UP(V), emote: ['gloom'], et: V }),
}), { sticker: [[said('s5') + 0.2, 'Ối!!!', 760, 600, 0.15, '#7fe0ff']] });
shot(at('s6'), 'toc', [-14, 5.8, 0.9, 0, 1.4, 0, 48], [10, 5.0, 0.6, 0, 1.45, 0, 45], (k, u, V) => ({
  nk: c(0, 0.15, { mood: 'grin', walk: V * 20, aL: 70 + sin(V * 20) * 40, aR: 70 - sin(V * 20) * 40, lean: 8, emote: ['wind'], et: V }, { s: 1.0, y: hop(V, 14, 0.06) }),
}), { labels: [[wd('s6', 6), end('s6'), 'HỌC NHANH', 260, 480], [wd('s6', 8), end('s6'), 'QUYẾT NHANH', 810, 560], [wd('s6', 10), end('s6'), 'LÀM NHANH', 260, 700], [wd('s6', 13), end('s6'), 'SỬA NHANH', 810, 780]] });
shot(at('s7'), 'toc', [10, 5.2, 0.8, 0, 1.2, 0, 46], [-6, 5.0, 0.7, 0, 1.25, 0, 45], (k, u, V) => ({
  bg: c(-0.8, 0.2, { mood: V > wd('s7', 5) ? 'sparkle' : 'worry', aR: V > wd('s7', 5) ? 140 : 70, eR: 20, aL: 24, look: 0.7, emote: V > wd('s7', 5) ? ['sparkle'] : [], et: V }),
}), { props: (S, k, V) => { const big = V > wd('s7', 6) ? 1 + back(cl((V - wd('s7', 6)) / 0.35)) * 2.2 : 1; const g = place(S, 'seed', 0.45, 0.06, 0.2, big); g.rotation.y = V; }, shake: [[wd('s7', 6) - at('s7') + 0.1, 0.07, 0.08]] });
shot(at('s8'), 'toc', [-6, 7.0, 1.1, 0, 1.2, 0, 46], [4, 6.4, 0.8, 0, 1.2, 0, 45], (k, u, V) => ({
  nk: c(-1.25, 0.2, { mood: V > wd('s8', 14) ? 'cry' : 'smug', ...(V > wd('s8', 14) ? UP(V) : HIPS), look: 0.6, et: V }),
  st: c(1.25, 0.2, { mood: 'worry', aL: 20, aR: 20, pocket: true, hold: null, emote: ['sweat'], look: -0.6, et: V }),
}), { props: (S, k, V) => { if (V > wd('s8', 14)) place(S, 'cross', 0, 1.9, 0.4, pop(V - wd('s8', 14)) * 0.8); } });
shot(at('s9'), 'road', [-20, 8.0, 1.2, 0, 1.2, 0, 52], [6, 7.2, 0.8, 0, 1.2, 0, 50], (k, u, V) => {
  const x = k * 1.3 - 0.8;
  return {
    horse: c(0.9 + x, 0.2, { mood: 'grin', walk: V * 17, t: V }, { s: 0.9 }), dt: c(-0.1 + x, 0.35, { mood: 'happy', walk: V * 17, aL: 50, aR: 50 }, { s: 0.85 }),
    nk: c(1.9 + x, 0.5, { mood: 'grin', walk: V * 17, ...UP(V), et: V }, { s: 0.85 }), bg: c(-1.05 + x, 0.1, { mood: 'grin', walk: V * 17, aL: 60, aR: 60 }, { s: 0.85, y: hop(V, 17, 0.07) }),
    st: c(-1.95 + x, 0.4, { mood: 'happy', walk: V * 17, ...HOLD, hold: 'contract' }, { s: 0.85 }),
  };
});

// ================= KẾT =================
const four = (V, f) => ({ dt: c(-1.35, -0.3, f(0), { s: 0.92 }), nk: c(-0.45, 0.35, f(1), { s: 0.92 }), bg: c(0.5, -0.2, f(2), { s: 0.92 }), st: c(1.35, 0.4, f(3), { s: 0.92 }) });
shot(at('k1'), 'room', [-14, 4.6, 0.8, 0, 1.5, -0.2, 44], [-4, 3.7, 0.5, 0, 1.55, -0.2, 41], (k, u, V) => ({
  hr: c(0, -0.1, { mood: 'flat', aR: 52, eR: -120, aL: 52, eL: -120, hold: 'paper', look: sin(k * 5) * 0.3 }, { s: 1.1 }),
}));
shot(at('k2'), 'line', [8, 7.6, 1.1, 0, 1.1, 0, 46], [0, 7.0, 0.9, 0, 1.1, 0, 46], (k, u, V) => four(V, (i) => ({ mood: i === 0 ? 'calm' : i === 1 ? 'worry' : 'cry', aL: 10, aR: 10, emote: i % 2 ? ['sweat'] : ['gloom'], tilt: (i % 2 ? 8 : -8), et: V + i })));
shot(at('k3'), 'room', CLOSE(0, 1.55, -0.1, 3.5, 10), CLOSE(0, 1.6, -0.1, 3.0, 4), (k, u, V) => ({
  hr: c(0, -0.1, { mood: V > wd('k3', 4) ? 'angry' : 'flat', aR: V > wd('k3', 4) ? io(V, wd('k3', 4), said('k3') + 0.4, 100, 160) : 60, eR: -30, aL: 24, emote: V > said('k3') ? ['?'] : [], look: V > said('k3') + 0.35 ? 0.9 : 0, et: V }, { s: 1.1 }),
}), { stamp: [[wd('k3', 4), end('k3'), ['TRƯỢT ?'], 760, 480, '#c9362f']] });
shot(at('k4'), 'room', MID(0, 4.4, 14), CLOSE(0, 1.55, 0, 3.2, 4), (k, u, V) => ({
  bg: c(0, 0.2, { mood: 'happy', talk: mouth(V), aR: 140, eR: 40, aL: 40, eL: -90, emote: ['sweat'], et: V }, { s: 1.08 }),
}), { bubble: [[wd('k4', 6), end('k4'), ['Nhẫn này...', 'em chưa đeo thử ạ!'], 720, 500]] });
shot(at('k5'), 'work', MID(0, 4.7, -8), MID(0, 4.3, 0), (k, u, V) => ({
  nk: c(0, 0.1, { mood: 'rage', aL: io(k, 0.35, 0.6, 62, 112), aR: io(k, 0.35, 0.6, 62, 112), eL: 4, eR: 4, et: V }, { s: 1.1, y: 0.2 }),
}), { props: (S, k) => { const q = io(k, 0.4, 0.75); const L = place(S, 'tearL', -0.48 - q * 0.75, 1.05 - q * q * 0.2, 0.8); const R = place(S, 'tearR', 0.48 + q * 0.75, 1.05 - q * q * 0.2, 0.8); L.rotation.z = q * 0.5; R.rotation.z = -q * 0.5; }, shake: [[0.42, 0.1, 0.18]], sticker: [[at('k5') + 0.45, 'XOẸT!', 540, 540, -0.1, '#ffd23f']] });
shot(at('k6'), 'room', MID(0, 4.4, 8), CLOSE(0, 1.4, 0.2, 3.4, -4), (k, u, V) => ({
  st: c(-0.2, 0.2, { mood: 'happy', aR: 58, eR: 62, aL: 62, eL: -30, hold: 'dryer', bob: sin(V * 30) * 2, tilt: sin(V * 3) * 5, et: V }, { s: 1.08 }),
}), { sticker: [[at('k6') + 0.4, 'VÙ VÙ', 760, 620, 0.12, '#ffb45a']] });
shot(at('k7'), 'room', [-10, 4.2, 0.6, -0.2, 1.5, 0, 42], [2, 3.7, 0.4, -0.2, 1.5, 0, 40], (k, u, V) => ({
  dt: c(-0.55, 0.2, { mood: 'calm', aR: 104 + sin(V * 18) * 6, eR: 20, aL: 24, hold: 'pen', look: 0.5 }, { s: 1.0 }),
}), { stamp: [[wd('k7', 5), end('k7'), ['LỊCH HẸN', 'THỨ BẢY · 10:00'], 700, 520, '#2f4b86']] });
shot(at('k8'), 'line', [-16, 8.2, 1.4, 0, 1.2, 0, 48], [2, 7.4, 1.0, 0, 1.2, 0, 46], (k, u, V) => four(V, (i) => ({ mood: 'happy', ...(i === 0 ? PRAY : i === 1 ? HIPS : { aL: 30, aR: 30 }), look: 0, tilt: sin(V * 4 + i) * 4 })), { six: true });
const stampA = said('k9') + 0.15, stampB = said('k9') + 1.15;
shot(at('k9'), 'line', [4, 7.2, 0.9, 0, 1.15, 0, 46], [-2, 7.6, 1.0, 0, 1.15, 0, 46], (k, u, V) => four(V, (i) => V > stampA ? { mood: i % 2 ? 'cry' : 'sparkle', ...UP(V + i), emote: ['sparkle'], et: V } : { mood: 'worry', aL: 30, aR: 30, eL: -100, eR: -100, emote: ['sweat'], et: V + i }),
  { stamp: [[stampA, stampB - 0.05, ['THỬ VIỆC', '30 NGÀY'], 540, 560, '#c9362f']], shake: [[stampA - at('k9'), 0.18, 0.3]] });
shot(stampB, 'line', [-10, 4.2, 0.4, 0.2, 1.25, 0.6, 42], [-2, 3.6, 0.3, 0.2, 1.3, 0.6, 40], (k, u, V) => ({
  horse: c(0.1, 0.6, { mood: 'grin', sparkle: true, t: V }, { s: 1.05, y: hop(V, 9, 0.08) }),
}), { stamp: [[stampB + 0.15, at('k10'), ['NHÂN VIÊN', 'CHÍNH THỨC'], 540, 520, '#3f9f56']], shake: [[0.15, 0.12, 0.2]] });
shot(at('k10'), 'line', CLOSE(0.5, 1.55, -0.2, 3.2, 10), CLOSE(0.5, 1.6, -0.2, 2.5, 2), (k, u, V) => ({
  bg: c(0.5, -0.2, { mood: V > said('k10') ? 'sparkle' : 'worry', talk: V < said('k10') ? mouth(V) : 0, aR: 156 + sin(V * 8) * 6, eR: 10, aL: 40, eL: -100, tilt: 8, et: V }, { s: 1.0 }),
}));
shot(at('k11'), 'room', [0, 4.2, 0.45, 0, 1.55, 0, 42], [0, 2.9, 0.2, 0, 1.65, 0, 38], (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'smug', talk: mouth(V), ...POINT, aR: 74, eR: 100, emote: V > wd('k11', 4) ? ['?'] : [], et: V }, { s: 1.1 }),
}));
shot(at('k12'), 'room', MID(0, 4.6, -8), MID(0, 4.1, 4), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), aR: 50 + sin(V * 9) * 20, eR: 90, aL: 40, eL: -100, tilt: sin(V * 6) * 6 }, { s: 1.1 }),
}), { badges: true });
shot(at('k13'), 'room', CLOSE(0, 1.6, 0.1, 3.2, 6), CLOSE(0, 1.65, 0.1, 2.8, 0), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'sparkle', talk: mouth(V), ...UP(V), emote: ['sparkle'], et: V }, { s: 1.1 }),
}), { badges: true });
const dressed = wd('k14', 8);
shot(at('k14'), 'room', MID(0, 4.4, -10), CLOSE(0, 1.55, 0.1, 3.5, -2), (k, u, V) => ({
  hr: c(0, 0.1, { mood: 'happy', talk: mouth(V), aR: 40, eR: -100, aL: 60 + sin(V * 6) * 14, eL: 70 }, { s: 1.1 }),
}));
shot(wd('k14', 4), 'line', [-14, 7.6, 1.2, 0, 1.15, 0, 46], [8, 6.9, 0.8, 0, 1.15, 0, 46], (k, u, V) => {
  const q = V - dressed;
  return {
    ...four(V, (i) => q > i * 0.28 ? { mood: 'grin', vcb: true, ...(i === 0 ? PRAY : UP(V + i)), emote: ['sparkle'], et: V } : { mood: 'worry', aL: 150 + sin(V * 17 + i) * 30, aR: 150 - sin(V * 13 + i) * 30, eL: 40, eR: 40, lean: sin(V * 9 + i) * 12, emote: ['sweat'], et: V }),
  };
});
const tuyt = said('k14') + 1.1;
shot(said('k14') + 0.05, 'line', [0, 7.4, 1.0, 0, 1.15, 0, 46], [0, 6.8, 0.9, 0, 1.15, 0, 46], (k, u, V) => ({
  ...four(V, (i) => ({ mood: i === 1 ? 'grin' : 'happy', vcb: true, ...(i === 0 ? PRAY : i === 1 ? HIPS : { aR: 140 + sin(V * 12 + i) * 20, eR: 20, aL: 25 }), et: V })),
  horse: c(0.05, 1.45, { mood: 'grin', vcb: true, sparkle: true, t: V }, { s: 0.72, y: hop(V, 8, 0.07) }),
}), { sticker: [[tuyt - 0.12, 'TUÝT!', 540, 640, -0.06, '#ffd23f', 0.5, 190]] });
SHOTS.sort((a, b) => a.t - b.t);

// ================= LỚP CHỮ =================
const VAL = [['CHÂN', '#2fa39a', 'c1'], ['THIỆN', '#57a845', 't1'], ['MỸ', '#d9589a', 'm1'], ['TRÍ', '#3d6fd6', 'i1'], ['TÍN', '#c9362f', 'n1'], ['TỐC', '#f08a24', 's1']];
const MEAN = ['nói điều mình đã trải qua', 'cho đi trước, nhận lại sau', 'làm hơn mức được giao', 'hiểu gốc vấn đề rồi mới làm', 'đã hứa thì làm đúng', 'học, quyết, làm, sửa đều nhanh'];
const HOTW = /(Chân|Thiện|Mỹ|Trí|Tín|Tốc|đeo|bảng giá|khô|ổ điện|tám năm|bên cạnh|bao cơm|Trượt|thử việc|Ngựa|đào|rớt tõm|Chuyện nhỏ|sạch|không duyệt)/;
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
  
  if (o.badges) { const n = V >= at('k13') ? 6 : [0, 1, 2, 3, 4, 5].filter((i) => V >= wd('k12', i)).length; VAL.forEach(([name, col], i) => { if (i >= n) return; const k = back(cl((V - wd('k12', i)) / 0.22)); g.save(); g.translate(i % 2 ? 840 : 240, 280 + Math.floor(i / 2) * 190); g.rotate((i % 2 ? 1 : -1) * 0.07); g.scale(k, k); pill(0, 0, 340, 150, col, '#fff', 10); txt(name, 0, 4, 92, '#fff', 'Phudu', 0.12); g.restore(); }); }
  if (o.six) VAL.forEach(([name, col], i) => { const k = back(cl((V - o.t - i * 0.12) / 0.25)); if (V - o.t < i * 0.12) return; g.save(); g.translate(i % 2 ? 780 : 300, 250 + Math.floor(i / 2) * 150); g.scale(k, k); pill(0, 0, 330, 118, col, '#fff', 8); txt(name, 0, 4, 76, '#fff', 'Phudu', 0.12); g.restore(); });
  // thẻ mở đầu mỗi giá trị
  VAL.forEach(([name, col, first], i) => {
    return; const k = 0;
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

async function renderStory(V) {
  let n = 0; while (n < SHOTS.length - 1 && V >= SHOTS[n + 1].t) n++;
  const sh = SHOTS[n], k = V - sh.t, len = (SHOTS[n + 1] ? SHOTS[n + 1].t : TL.dur) - sh.t, u = cl(k / len);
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
  const e = 0.65 * ease(u) + 0.35 * u, mix = sh.cam.map((v, i) => v + (sh.to[i] - v) * e);
  const [yaw, dist, h, lx, ly, lz, fov] = mix, a = (yaw * Math.PI) / 180;
  const look = V3(lx, ly, lz);
  let shake = 0, flash = 0;
  for (const [t, amp, fl] of sh.shake || []) { const q = k - t; if (q >= 0 && q < 0.4) { shake += amp * (1 - q / 0.4); flash = Math.max(flash, fl * Math.exp(-q * 14)); } }
  camera.position.set(lx + Math.sin(a) * dist + sin(V * 1.7) * 0.035 + sin(V * 83) * shake, ly + h + sin(V * 2.3) * 0.025 + cos(V * 97) * shake, lz + Math.cos(a) * dist);
  camera.fov = fov + 6 * Math.exp(-k * 11); camera.updateProjectionMatrix(); camera.lookAt(look);
  const live = actors.filter((x) => x.group === S.s && x.mesh.visible && x.svg);
  for (const x of live) await paintIf(x);
  for (const x of live) {
    const m = x.mesh;
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), x.roll);
    if (x.flip) m.scale.x = -Math.abs(m.scale.x);
  }
  // lia nhoè khi đổi bối cảnh
  let whip = 0;
  const prev = SHOTS[n - 1], next = SHOTS[n + 1];
  if (prev && prev.set !== sh.set && k < 0.11) whip = 170 * Math.pow(1 - k / 0.11, 2);
  if (next && next.set !== sh.set && next.t - V < 0.11) whip = 170 * Math.pow(1 - (next.t - V) / 0.11, 2);
  const st = styleFor(sh.set);
  post.render(S.s, camera, { focus: camera.position.distanceTo(look), strength: st.strength, whip, flash, glow: st.glow, shade: st.shade, light: st.light });
  g.drawImage(renderer.domElement, 0, 0, W, H);
  layers.draw(g, st, V, k, camera.position);
  overlay(V, sh);
}

async function init() {
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'TIỆC SẾP TỔNG SỬA XE MÁY ĐÌNH VIỄN CHÍ BẢO ĐƯỜNG NGỘ BÁT CHÂN THIỆN MỸ TRÍ TÍN TỐC TRƯỢT')]);
  logoImg = new Image(); logoImg.src = LOGO; await logoImg.decode();
  reseed('opening');
  shots = [office(), lineup(), canyon(), banquet(), buffet(), heaven()];
  post = makePost(renderer, W, H); layers = makeLayers();
}
const from16 = (U) => { let i = 1; while (i < A.length - 1 && U >= A[i][1]) i++; const [a, x] = A[i - 1], [b, y] = A[i]; return a + ((U - x) / (y - x)) * (b - a); };
async function renderOpening(U) {
  const T = from16(U), t = warp(U);
  const n = CUTS.filter((c) => T >= c).length;              // 0..6
  const sh = shots[n === 6 ? 0 : n], st = STYLE[n];
  sh.update(t, T);
  const c = camAt(CAMS[n], T);
  if (n > 0) c.fov += 6 * Math.exp(-Math.max(0, T - CUTS[n - 1]) * 11);   // nảy máy khi sang cảnh
  if (n === 2) { c.pos.x += sh.ax; c.look.x += sh.ax; }
  if (n === 5) {
    c.pos.y += sh.FY - F; c.look.y += sh.FY - F;
    if (t > sh.open + 0.1) {                                // bám theo Sa Tăng đang rơi
      const k = ease(cl((t - sh.open - 0.1) / 0.8));
      c.pos.set(0.4 * k, c.pos.y + (sh.y - sh.FY) * 0.93 + k * 1.9, c.pos.z + k * 3.4);
      c.look.set(0.1 - sh.roll * 1.6, sh.y + 1.2, 0); c.fov = 35 + k * 20;
    }
  }
  const ins = INSERTS.find(([a, b]) => T >= a && T < b);
  if (ins) {
    const [p0, l0, fov] = ins[2](sh), u = (T - ins[0]) / (ins[1] - ins[0]);
    c.look.set(...l0); c.pos.set(...p0).lerp(c.look, 0.09 * (1 - Math.pow(1 - u, 3))); c.fov = fov;
  }
  // rung máy ở các cú nhấn
  let shake = 0, flash = 0;
  for (const [at, amp, fl] of [[0.12, 0.04, 0], [0.29, 0.04, 0], [0.47, 0.05, 0], [0.64, 0.03, 0.08], [5.1, 0.04, 0.1], [7.67, 0.2, 0.4], [8.42, 0.04, 0.06], [10.58, 0.07, 0.1], [11.91, 0.08, 0.18], [14.04, 0.05, 0.08]]) {
    const k = T - at; if (k >= 0 && k < 0.4) { shake += amp * (1 - k / 0.4); flash = Math.max(flash, fl * Math.exp(-k * 14)); }
  }
  camera.position.copy(c.pos);
  camera.position.x += Math.sin(T * 1.7) * 0.035 + Math.sin(T * 83) * shake;
  camera.position.y += Math.sin(T * 2.3) * 0.025 + Math.cos(T * 97) * shake;
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.lookAt(c.look);
  const live = actors.filter((a) => a.group === sh.s && a.mesh.visible && a.svg);
  for (const a of live) await paintIf(a);
  for (const a of live) {
    const m = a.mesh;
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), a.roll);
    if (a.flip) m.scale.x = -Math.abs(m.scale.x);
  }
  const whip = CUTS.reduce((w, cut) => Math.max(w, 170 * Math.pow(Math.max(0, 1 - Math.abs(T - cut) / 0.11), 2)), 0);
  post.render(sh.s, camera, { focus: camera.position.distanceTo(c.look), strength: st.strength, whip, flash, glow: st.glow, shade: st.shade, light: st.light });
  g.drawImage(renderer.domElement, 0, 0, W, H);
  layers.draw(g, st, T, T - (CUTS[n - 1] || 0), camera.position);
  openingOverlay(U);
}


function openingOverlay(t) {
  for (const [a, b, name] of TAGS) if (t >= a && t < b) { const k = back((t - a) / 0.25); g.save(); g.translate(W / 2, 145); g.scale(k, k); txt(name, 0, 0, 74, '#ffd23f', 'Phudu', 0.2); g.restore(); }
  for (const [at0, text, x, y, rot, col] of STICKERS) if (t >= at0 && t < at0 + 0.55) { const k = back((t - at0) / 0.18) * (1 + (t - at0) * 0.15); g.save(); g.translate(x, y); g.rotate(rot + Math.sin((t - at0) * 30) * 0.03); g.scale(k, k); txt(text, 0, 0, 150, col, 'Phudu', 0.2); g.restore(); }
}
const interpU = (V) => { const P = TL.pairs; let i = 1; while (i < P.length - 1 && V >= P[i][0]) i++; const [a, x] = P[i - 1], [b, y] = P[i]; return x + ((V - a) / (b - a)) * (y - x); };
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
