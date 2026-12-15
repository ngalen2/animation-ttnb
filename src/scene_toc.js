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
const TL = await (await fetch('toc/tl.json')).json();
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
//  ĐOẠN THỬ: 6 · TỐC  (shotlist ver 2)
// =====================================================================
const SHT = TL.shots, T0 = (id) => SHT[id][0], T1 = (id) => SHT[id][1];
const OR = '#f08a24';
const plain = (text, x, y, size, fill, max = 800) => { g.font = `900 ${size}px Phudu`; const w = g.measureText(text).width; if (w > max) g.font = `900 ${size * max / w}px Phudu`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(text, x, y); };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ---------- bối cảnh mới ----------
function aerial(day) {
  const S = base({
    bg: day ? '#9ccaf7' : '#f2a77f', fog: day ? ['#cfe4ff', 50, 220] : ['#eba58c', 40, 200],
    hemi: day ? ['#ffffff', '#8fb0d8', 1.7] : ['#ffe3cc', '#6a5a8a', 1.5], sun: day ? ['#fff4d6', 1.9, [8, 12, 6]] : ['#ffb27a', 2.2, [-10, 5, 5]],
    light: day ? ['rgba(240,248,255,0.95)', 'rgba(255,248,230,0.08)', 'rgba(40,70,150,0.26)'] : ['rgba(255,208,160,0.95)', 'rgba(255,186,130,0.12)', 'rgba(60,40,130,0.36)'],
  }), s = S.s;
  s.add(day ? sky('#2e72d8', '#8cc4ff', '#eef6ff', true, 0.85) : sky('#4a3f9a', '#e8846e', '#ffd29a', true, 0.55));
  floor(s, noise(day ? '#7cc468' : '#b08a74', day ? ['#6ab258', '#8cd47a', '#5a9e4c'] : ['#a37e6e', '#bc9680', '#9a8a6a'], day ? 2600 : 900, day ? 24 : 12, day ? 24 : 12), 0, 500);
  // đường ngoằn ngoèo dọc trục z: toà nhà khách ở z=-22, cả đoàn ở z=+22
  const path = [[0, -18], [-2.5, -12], [2.8, -6], [-3.2, 0], [3.4, 7], [-2.6, 13], [1.2, 19], [0, 23]];
  const roadM = M(day ? '#efd9a8' : '#e8c49a');
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i], [x1, z1] = path[i + 1], len = Math.hypot(x1 - x0, z1 - z0);
    box(s, 1.5, 0.05, len + 0.5, roadM, (x0 + x1) / 2, 0.025, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), cast: false });
  }
  box(s, 220, 0.04, 4.4, M(day ? '#5aa8ea' : '#6a8ac0'), 0, 0.018, 2, { ry: 0.12, cast: false });                 // sông
  box(s, 3.2, 0.16, 5.6, M('#c9a56a'), -0.1, 0.1, 2.2, { ry: 0.12 });                                                // cầu
  // núi nhiều lớp
  const mcol = day ? ['#6f9ac0', '#5f88ac', '#84acc8', '#8fb4d0'] : ['#7a5a8a', '#6a4a7a', '#9a6a88', '#8a5a78'];
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (18 + rnd() * 70), z = -70 + rnd() * 130, h = 6 + rnd() * 16; cyl(s, 0, 4 + rnd() * 6, h, M(mcol[i % 4], { flatShading: true }), x, h / 2 - 0.3, z, { seg: 7, cast: false }); }
  for (let i = 0; i < 30; i++) { const x = -110 + i * 7.5 + rnd() * 4, h = 10 + rnd() * 22; cyl(s, 0, 6 + rnd() * 8, h, M(mcol[(i + 1) % 4], { flatShading: true }), x, h / 2, -70 - rnd() * 40, { seg: 7, cast: false }); }
  // làng và cây
  for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (9 + rnd() * 8), z = -2 + rnd() * 30; box(s, 1.1, 0.8, 1.0, M(['#d9a066', '#c97a5a', '#e0b87a'][i % 3]), x, 0.4, z, { cast: false }); cyl(s, 0, 0.95, 0.7, M(day ? '#b5503a' : '#9a4a50'), x, 1.15, z, { seg: 4, cast: false, ry: 0.78 }); }
  for (let i = 0; i < 90; i++) { const x = (i % 2 ? 1 : -1) * (6 + rnd() * 40), z = -26 + rnd() * 60; if (Math.abs(x) < 5) continue; cyl(s, 0.08, 0.1, 0.8, M('#6b4228'), x, 0.4, z, { cast: false }); ball(s, 0.6 + rnd() * 0.4, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.2, z, { cast: false }); }
  // toà nhà khách
  const win = tex(256, 512, (gg, w, h) => { gg.fillStyle = '#d8dcf0'; gg.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { gg.fillStyle = day ? ((r * 3 + c) % 5 === 0 ? '#ffe9a8' : '#6f8fc0') : '#ffd27a'; gg.fillRect(24 + c * 56, 30 + r * 58, 36, 40); } });
  box(s, 10, 16, 8, new THREE.MeshLambertMaterial({ map: win }), 0, 8, -22);
  box(s, 10.8, 0.6, 8.8, M('#7b4fa8'), 0, 16.3, -22); box(s, 2.6, 3.8, 0.3, M('#4a3a66'), 0, 1.9, -17.9);
  plane(s, 7.2, 2.0, flatTex(1080, 300, '#ffffff', [['KHÁCH HÀNG', 150, '#7b4fa8', 160]], '#7b4fa8'), 0, 6.2, -17.85);
  glow(s, 0, 4.4, -17.2, 3.4, '#ffd23f', day ? 0.0 : 1.0);
  // cả đoàn: năm chấm nhỏ ở cuối đường
  [['#e8c25a', -0.9], ['#f0a040', -0.35], ['#6a9ad8', 0.2], ['#8a6a4a', 0.75], ['#f5efe2', 1.3]].forEach(([col, dx], i) => ball(s, 0.5, M(col), dx + 0.0, 0.55, 23.4 + (i % 2) * 0.9, { cast: false }));
  // biển mây
  const wc = M(day ? '#ffffff' : '#ffe6e0', { emissive: day ? '#3a4466' : '#6a4a60' });
  for (let i = 0; i < 80; i++) {
    const x = (rnd() - 0.5) * 150, z = -50 + rnd() * 120, y = 4 + rnd() * 5; if (Math.abs(x) < 9 && z > -30 && z < 30) continue;
    const gp = new THREE.Group(); gp.position.set(x, y, z); s.add(gp); const k = 1.6 + rnd() * 2.4;
    for (const [dx, dy, dz, q] of [[-0.9, 0, 0, 0.8], [-0.3, 0.2, 0.2, 1.05], [0.4, 0.1, 0, 1], [1.0, -0.05, 0.1, 0.75], [0.05, -0.15, 0.5, 0.85]]) ball(gp, k * q * 0.8, wc, dx * k, dy * k * 0.5, dz * k, { cast: false }).scale.y = 0.55;
  }
  for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 260, z = -60 + rnd() * 150; if (Math.abs(x) < 14 && z > -30 && z < 30) continue; const k = 3 + rnd() * 3; ball(s, k, wc, x, 1.0 + rnd(), z, { cast: false }).scale.set(2.2, 0.28, 1.5); }
  glow(s, day ? 70 : -90, day ? 70 : 16, -140, day ? 90 : 110, day ? '#fff6d8' : '#ffb870', day ? 0.8 : 1.0);
  const ck = group(S, 'cloud', 0, 0, 0); cloudMesh(ck);
  const big = group(S, 'fgcloud', 0, 0, 0); for (const [x, y, z, q] of [[-1.5, 0, 0, 1.1], [0, 0.3, 0.2, 1.5], [1.6, 0, 0, 1.2], [0.6, -0.4, 0.3, 1.0]]) ball(big, q * 1.6, wc, x * 1.6, y, z, { cast: false }).scale.y = 0.6;
  return S;
}
SETS.sky = () => aerial(true);
SETS.dusk = () => aerial(false);
SETS.gate = () => {
  const S = base({ bg: '#9ccaf7', fog: ['#cfe4ff', 22, 80], hemi: ['#ffffff', '#8fb0d8', 1.7], sun: ['#fff4d6', 1.9, [6, 9, 6]], light: ['rgba(240,248,255,0.95)', 'rgba(255,248,230,0.08)', 'rgba(40,70,150,0.26)'] }), s = S.s;
  s.add(sky('#2e72d8', '#8cc4ff', '#eef6ff', true, 0.85));
  floor(s, noise('#8ccc72', ['#7cc468', '#9ad884', '#6ab258'], 2200, 14, 14), 0, 200);
  plane(s, 14, 4.4, M('#e6d3a8'), 0, 0.012, 0.2, { rx: -Math.PI / 2, cast: false });
  for (let i = 0; i < 26; i++) { const x = -45 + i * 3.6 + rnd() * 2, h = 4 + rnd() * 9; cyl(s, 0, 3 + rnd() * 3, h, M(['#6f9ac0', '#5f88ac', '#84acc8'][i % 3], { flatShading: true }), x, h / 2 - 0.5, -26 - rnd() * 14, { seg: 7, cast: false }); }
  const win = tex(512, 256, (gg, w, h) => { gg.fillStyle = '#d8dcf0'; gg.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { gg.fillStyle = (r * 5 + c) % 7 === 0 ? '#ffe9a8' : '#6f8fc0'; gg.fillRect(20 + c * 60, 24 + r * 74, 40, 52); } });
  box(s, 14, 9, 1.2, new THREE.MeshLambertMaterial({ map: win }), 0, 4.5, -3.6); box(s, 14.6, 0.5, 1.6, M('#7b4fa8'), 0, 9.1, -3.6);
  box(s, 2.7, 3.7, 0.3, M('#4a3a66'), 0, 1.85, -2.9); box(s, 2.3, 3.3, 0.1, M('#7ab4e0', { emissive: '#2a4a6a' }), 0, 1.85, -2.72);
  plane(s, 5.6, 1.15, flatTex(1120, 230, '#ffffff', [['CÔNG TY KHÁCH HÀNG', 96, '#7b4fa8', 122]], '#7b4fa8'), 0, 4.55, -2.95);
  box(s, 3.4, 0.28, 1.4, M('#d8d2e4'), 0, 0.14, -2.1); box(s, 3.0, 0.28, 1.0, M('#cfc8dc'), 0, 0.42, -2.3);
  box(s, 2.0, 0.5, 1.0, M('#cfc8dc'), -1.6, 0.25, -0.5);
  plant(s, 3.2, -2.2, 1.2); plant(s, -3.6, -2.2, 1.2);
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (6 + rnd() * 14), z = -2 - rnd() * 6; cyl(s, 0.1, 0.14, 1, M('#6b4228'), x, 0.5, z, { cast: false }); ball(s, 0.8 + rnd() * 0.5, M(['#4f9f4a', '#68b552', '#3f8a46'][i % 3], { flatShading: true }), x, 1.6, z, { cast: false }); }
  const ck = group(S, 'cloud', 0, 0, 0); cloudMesh(ck);
  const wc = M('#ffffff', { emissive: '#3a4466' }); const big = group(S, 'fgcloud', 0, 0, 0);
  for (const [x, y, z, q] of [[-1.5, 0, 0, 1.1], [0, 0.3, 0.2, 1.5], [1.6, 0, 0, 1.2], [0.6, -0.4, 0.3, 1.0]]) ball(big, q * 1.1, wc, x * 1.1, y, z, { cast: false }).scale.y = 0.6;
  const clock = group(S, 'clock', 0, 0, 0);
  const ct = tex(512, 700, (gg, w, h) => {
    gg.fillStyle = '#c9362f'; gg.beginPath(); gg.arc(256, 250, 220, 0, 7); gg.fill(); gg.fillStyle = '#fffdf6'; gg.beginPath(); gg.arc(256, 250, 190, 0, 7); gg.fill();
    gg.strokeStyle = '#1b1a22'; gg.lineWidth = 14; gg.beginPath(); gg.arc(256, 250, 220, 0, 7); gg.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; gg.lineWidth = i % 3 ? 8 : 16; gg.beginPath(); gg.moveTo(256 + Math.sin(a) * 160, 250 - Math.cos(a) * 160); gg.lineTo(256 + Math.sin(a) * 182, 250 - Math.cos(a) * 182); gg.stroke(); }
    gg.lineCap = 'round'; gg.lineWidth = 18; gg.beginPath(); gg.moveTo(256, 250); gg.lineTo(256 + Math.sin(0.35) * 90, 250 - Math.cos(0.35) * 90); gg.stroke(); gg.lineWidth = 12; gg.beginPath(); gg.moveTo(256, 250); gg.lineTo(256, 250 - 140); gg.stroke();
    gg.fillStyle = '#c9362f'; gg.beginPath(); gg.arc(256, 250, 16, 0, 7); gg.fill();
    gg.fillStyle = '#ffd23f'; gg.strokeStyle = '#1b1a22'; gg.lineWidth = 12; gg.beginPath(); gg.roundRect(20, 520, 472, 150, 30); gg.fill(); gg.stroke();
    gg.fillStyle = '#c9362f'; gg.font = '900 92px Phudu'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('SỚM 3 TIẾNG', 256, 600, 440);
  });
  ct.repeat.set(1, 1); ct.wrapS = ct.wrapT = THREE.ClampToEdgeWrapping;
  plane(clock, 1.7, 2.32, new THREE.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 1.16, 0, { cast: false });
  return S;
};
SETS.meet = () => {
  const S = base({ bg: '#0b0e1a', fog: ['#0b0e1a', 12, 40], hemi: ['#fff6e6', '#b89a78', 1.75], sun: ['#fff2da', 1.5, [2, 6, 6]], light: ['rgba(255,246,228,0.9)', 'rgba(255,236,200,0.08)', 'rgba(60,40,100,0.22)'] }), s = S.s;
  floor(s, planks(['#c9a070', '#b88e5e', '#d4ae80'], '#8a6540', 8, 8), 0, 40);
  const wall = M('#f2e6cc', { emissive: '#4a4030' }), zb = -4.5;
  box(s, 3.2, 5, 0.3, wall, -4.4, 2.5, zb); box(s, 3.2, 5, 0.3, wall, 4.4, 2.5, zb); box(s, 6, 1.4, 0.3, wall, 0, 4.3, zb); box(s, 6, 0.9, 0.3, wall, 0, 0.45, zb);
  box(s, 0.3, 5, 9, wall, -6, 2.5, 0); box(s, 0.3, 5, 9, wall, 6, 2.5, 0); box(s, 12.3, 0.3, 9, M('#fffaf0', { emissive: '#6a5f48' }), 0, 5, 0);
  const fr = M('#5a4a38'); box(s, 0.12, 2.8, 0.2, fr, 0, 2.25, zb + 0.1); box(s, 6.2, 0.14, 0.24, fr, 0, 3.65, zb + 0.1); box(s, 6.2, 0.14, 0.3, fr, 0, 0.92, zb + 0.12);
  plane(s, 5.6, 0.9, flatTex(1120, 180, '#ffffff', [['CÔNG TY BÊN CẠNH', 84, '#2f4b86', 92]], '#2f4b86'), 0, 4.3, zb + 0.17);
  // bên ngoài kính: tối, đèn phố xa
  box(s, 40, 14, 0.2, M('#0c1024'), 0, 5, -10); for (const [x, y, z, c] of [[-4, 3.6, -8, '#ffcf90'], [5, 4.6, -8.5, '#9cc8ff'], [-7, 2.2, -8, '#ffd8a0'], [8, 2.8, -8, '#ffb0c0'], [1, 5.6, -9, '#fff0c8']]) glow(s, x, y, z, 2.4, c, 0.55);
  plane(s, 6, 2.8, new THREE.MeshBasicMaterial({ color: '#7fa8ff', transparent: true, opacity: 0.07, depthWrite: false }), 0, 2.25, zb + 0.05, { cast: false });
  // bàn họp + bìa xanh
  const tb = M('#8a5c38'); box(s, 4.2, 0.12, 1.5, tb, 0.5, 0.5, -1.7); for (const [x, z] of [[-1.4, -1.2], [2.4, -1.2], [-1.4, -2.2], [2.4, -2.2]]) box(s, 0.12, 0.5, 0.12, tb, x, 0.25, z);
  const fg = group(S, 'folder', 0.55, 0.52, -1.5); fg.rotation.x = 0.75;
  box(fg, 1.1, 0.07, 1.35, M('#2f6fd6'), 0, 0.04, 0); box(fg, 0.16, 0.075, 1.35, M('#1f4fa8'), -0.47, 0.045, 0);
  plane(fg, 0.9, 0.42, flatTex(720, 336, '#fffdf6', [['HỢP ĐỒNG', 112, '#1f4fa8', 190]], '#1f4fa8'), 0.1, 0.082, 0.05, { rx: -Math.PI / 2, cast: false });
  box(s, 0.3, 0.04, 0.4, M('#fffdf6'), -0.6, 0.57, -1.9);
  S.p.folder = fg; fg.visible = true;
  return S;
};
Object.assign(LOOK, { sky: 7, dusk: 8, gate: 7, meet: 9 });
STYLE.push(
  { shade: [0.9, 0.93, 1.1], light: [1.03, 1.0, 0.96], rays: ['rgba(235,244,255,0.6)', 0.1, 70], dust: 0.6, ref: 0, strength: 19, glow: 0.2, fg: [['cloud', -40, 1780, 760, 0, 0.4, 1, 130], ['cloud', 1130, 330, 520, 0, 0.4, -1, -150]] },
  { shade: [0.92, 0.86, 1.1], light: [1.07, 0.98, 0.88], rays: ['rgba(255,214,170,0.6)', 0.18, 40], dust: 0.8, ref: 0, strength: 19, glow: 0.3, fg: [['cloud', 1100, 1800, 760, 0, 0.4, -1, -120]] },
  { shade: [0.93, 0.9, 1.04], light: [1.05, 1.0, 0.93], rays: ['rgba(255,240,210,0.45)', 0.08, 120], dust: 0.8, ref: 0, strength: 20, glow: 0.2, fg: [] },
);
FG.sky = []; FG.dusk = []; FG.gate = []; FG.meet = [];

// ---------- vẽ 2D: slide và cảnh chèn ----------
const imgs = new Map();
async function charImg(kind, p) {
  const svg = kind === 'horse' ? horse1({ et: 0, ...p }) : person({ kind, et: 0, ...p });
  let im = imgs.get(svg); if (im) return im;
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(handDraw(svg, REF[kind] || (REF[kind] = refSeeds(person({ kind, mood: 'flat' })))), 1050, 1125));
  await im.decode(); if (imgs.size > 60) imgs.clear(); imgs.set(svg, im); return im;
}
// nhân vật nửa người ở góc dưới (crop theo hàng ảnh)
async function halfChar(kind, p, cx, bottom, sc, cropH = 880) {
  const im = await charImg(kind, p);
  g.save(); g.shadowColor = 'rgba(60,20,0,0.35)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.drawImage(im, 0, 0, 1050, cropH, cx - 525 * sc, bottom - cropH * sc, 1050 * sc, cropH * sc); g.restore();
}
async function fullChar(kind, p, cx, bottom, sc, flip = false) {
  const im = await charImg(kind, p);
  g.save(); g.translate(cx, bottom); if (flip) g.scale(-1, 1); g.drawImage(im, -525 * sc, -1080 * sc, 1050 * sc, 1125 * sc); g.restore();
}
function slideBg(V, k) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffa447'); gr.addColorStop(0.55, '#f58a2a'); gr.addColorStop(1, '#d9601a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.font = '900 760px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillText('TỐC', 540 + sin(V * 0.4) * 14, 980);
  for (const [x, y, r, sp, a] of [[160, 420, 330, 0.5, 0.18], [930, 760, 420, 0.38, 0.14], [260, 1280, 380, 0.45, 0.12], [900, 1560, 300, 0.6, 0.16], [560, 160, 260, 0.33, 0.14]]) {
    const cx = x + sin(V * sp + x) * 36, cy = y + cos(V * sp * 0.8 + y) * 30, rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, `rgba(255,236,190,${a * 2})`); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { const x = (i * 197 + 60) % 1080, y = 1900 - ((V * (14 + (i % 5) * 6) + i * 211) % 1900); g.fillStyle = `rgba(255,248,220,${0.15 + (i % 4) * 0.07})`; g.beginPath(); g.arc(x, y, 3 + (i % 3) * 2.2, 0, 7); g.fill(); }
}
function slideChips(V, k, lit = 5) {
  VAL.forEach(([name], i) => {
    const on = i === lit, x = 105 + i * 174, a = back(cl((k - i * 0.05) / 0.3));
    g.save(); g.translate(x, 92); g.scale(on ? 1.12 : 1, on ? 1.12 : 1); g.globalAlpha = a;
    pill(0, 0, 160, 70, on ? '#ffffff' : 'rgba(110,40,0,0.32)', on ? '#1b1a22' : 'rgba(0,0,0,0)', on ? 7 : 0);
    g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? OR : 'rgba(255,255,255,0.8)'; g.fillText(name, 0, 3); g.restore();
  });
}
function slideTitle(V, k) {
  const a = back(cl(k / 0.3)); g.save(); g.globalAlpha = cl(k / 0.2); g.translate(540, 232); g.scale(a, a); txt('6 · TỐC', 0, 0, 120, '#fff', 'Phudu', 0.13); g.restore();
}
function card(y0, y1, k) {
  const a = back(cl(k / 0.35)); g.save(); g.translate(540, (y0 + y1) / 2); g.scale(a, a);
  g.shadowColor = 'rgba(70,25,0,0.4)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
  rr(-450, -(y1 - y0) / 2, 900, y1 - y0, 56); g.fillStyle = '#fffaf0'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 10; g.strokeStyle = '#1b1a22'; g.stroke();
  rr(-430, -(y1 - y0) / 2 + 20, 860, 22, 11); g.fillStyle = OR; g.fill(); g.restore();
}
const tileIcon = {
  hoc: (s) => { g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -34 * s); g.lineTo(-62 * s, -12 * s); g.lineTo(-62 * s, 40 * s); g.lineTo(0, 62 * s); g.lineTo(62 * s, 40 * s); g.lineTo(62 * s, -12 * s); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -34 * s); g.lineTo(0, 62 * s); g.stroke(); },
  quyet: (s) => { g.lineWidth = 11; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = '#3f9f56'; g.beginPath(); g.arc(0, 4 * s, 56 * s, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(-24 * s, 6 * s); g.lineTo(-6 * s, 28 * s); g.lineTo(28 * s, -16 * s); g.stroke(); },
  lam: (s) => { g.save(); g.rotate(-0.6); g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.fillStyle = '#8a5c38'; rr(-9 * s, -20 * s, 18 * s, 90 * s, 6); g.fill(); g.stroke(); g.fillStyle = '#9aa3b8'; rr(-46 * s, -54 * s, 92 * s, 40 * s, 10); g.fill(); g.stroke(); g.restore(); },
  sua: (s) => { g.lineWidth = 10; g.strokeStyle = '#1b1a22'; g.fillStyle = '#2f8fe0'; g.beginPath(); g.arc(0, 0, 52 * s, 0.5, 5.6); g.stroke(); g.strokeStyle = '#2f8fe0'; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 52 * s, 0.7, 5.4); g.stroke(); g.fillStyle = '#2f8fe0'; g.strokeStyle = '#1b1a22'; g.lineWidth = 9; g.beginPath(); g.moveTo(40 * s, -66 * s); g.lineTo(70 * s, -26 * s); g.lineTo(14 * s, -28 * s); g.closePath(); g.fill(); g.stroke(); },
};
function cloudShape(x, y, s, a = 1, col = '#ffffff') {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.fillStyle = col; g.strokeStyle = '#1b1a22'; g.lineWidth = 9 / s;
  g.beginPath(); for (const [cx, cy, r] of [[-120, 20, 62], [-50, -22, 82], [40, -34, 90], [120, 10, 68], [0, 34, 76]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); }
  g.fill(); g.restore();
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.strokeStyle = '#1b1a22'; g.lineWidth = 9 / s;
  g.beginPath(); g.arc(-120, 20, 62, 2.2, 4.7); g.arc(-50, -22, 82, 3.4, 5.0); g.arc(40, -34, 90, 4.2, 6.0); g.arc(120, 10, 68, 4.7, 7.2); g.stroke(); g.restore();
}

// --- T6: slide tiêu đề ---
function drawT6(V, k) {
  slideBg(V, k);
  const s = 0.95 + 0.05 * back(cl(k / 0.45)), fade = cl(k / 0.2);
  g.save(); g.globalAlpha = fade; g.translate(540, 940); g.scale(s, s);
  g.font = '900 360px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(80,30,0,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 20;
  g.lineWidth = 56; g.strokeStyle = '#1b1a22'; g.strokeText('TỐC', 0, 70); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillText('TỐC', 0, 70);
  g.font = '900 250px Phudu'; g.lineWidth = 40; g.strokeText('6', 0, -270); g.fillStyle = '#ffe14a'; g.fillText('6', 0, -270);
  g.restore();
  slideChips(V, k, 5);
  const sw = (k * 1400) % 2400 - 700; const sg = g.createLinearGradient(sw - 140, 0, sw + 140, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
}

// --- S089..S092: slide thuyết trình ---
async function drawS089(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, k); card(330, 1120, k);
  const idx = [5, 7, 9, 12], names = ['HỌC', 'QUYẾT', 'LÀM', 'SỬA'], keys = ['hoc', 'quyet', 'lam', 'sua'], cols = ['#fff3c4', '#d9f5d6', '#ffe0cf', '#d6ebff'];
  names.forEach((nm, i) => {
    const tw = wd('s6', idx[i]), kk = V - tw; if (kk < -0.05) return;
    const a = back(cl((kk + 0.05) / 0.28)), cx = 330 + (i % 2) * 420, cy = 540 + Math.floor(i / 2) * 290, lit = kk < 0.9;
    g.save(); g.translate(cx, cy); g.scale(a, a); rr(-190, -125, 380, 250, 36); g.fillStyle = cols[i]; g.fill(); g.lineWidth = lit ? 12 : 8; g.strokeStyle = lit ? OR : '#1b1a22'; g.stroke();
    g.save(); g.translate(0, -42); tileIcon[keys[i]](1.0); g.restore();
    txt(nm + ' NHANH', 0, 78, 52, '#fff', 'Phudu', 0.16, 340); g.restore();
  });
  // Ngộ Không chỉ từng thẻ
  const n = idx.filter((j) => V >= wd('s6', j)).length;
  const pts = [{ aR: 120, eR: 20, aL: 24 }, { aR: 100, eR: 10, aL: 24 }, { aR: 70, eR: 30, aL: 24 }, { aR: 50, eR: 40, aL: 24 }];
  await halfChar('nk', { mood: n > 0 ? 'happy' : 'smug', talk: V < said('s6') ? mouth(V) : 0, ...(pts[Math.max(0, n - 1)]), et: V }, 740, 1735, 0.8);
}
async function drawS090(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  // bốn thẻ thu lên thành hàng nhỏ
  const sh = io(V, T0('S090'), T0('S090') + 0.4);
  ['HỌC', 'QUYẾT', 'LÀM', 'SỬA'].forEach((nm, i) => { g.save(); g.translate(165 + i * 250, 440 + (1 - sh) * 120); g.globalAlpha = 0.6 + 0.4 * sh; pill(0, 0, 220, 64, '#ffe9b8', OR, 6); g.font = '900 30px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a3a00'; g.fillText(nm + ' NHANH', 0, 3, 200); g.restore(); });
  const tick = wd('s7', 5), grow = wd('s7', 7), small = 0.42, bigS = 1.05;
  const sc = V > grow ? small + (bigS - small) * back(cl((V - grow) / 0.4)) : small;
  const cx = 540, cy = V > grow ? 850 : 880;
  cloudShape(cx, cy + sin(V * 3) * 6, sc);
  if (V > tick) { const a = back(cl((V - tick) / 0.25)); g.save(); g.translate(cx + 150 * (V > grow ? 1.9 : 1), cy - 120 * (V > grow ? 1.9 : 1)); g.scale(a, a); g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fillStyle = '#3f9f56'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1b1a22'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-6, 22); g.lineTo(26, -18); g.stroke(); g.restore(); }
  txt(V > grow ? 'ĐÚNG → LÀM LỚN' : 'THỬ NHỎ TRƯỚC', 540, 1030, 62, V > grow ? '#3fa35a' : '#fff', 'Phudu', 0.18, 760);
  const ph = V < tick ? 'worry' : 'sparkle';
  await halfChar('nk', { mood: V > grow ? 'grin' : 'happy', talk: V < said('s7') ? mouth(V) : 0, aR: V > grow ? 150 + sin(V * 12) * 10 : 60, eR: 20, aL: 24, et: V }, 340, 1735, 0.8);
}
async function drawS091(V, k) {
  const T = T0('S091');
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  plain('TỚI TRƯỚC MỘT MÌNH', 540, 410, 60, '#1b1a22');
  g.lineWidth = 12; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.setLineDash([26, 22]); g.beginPath(); g.moveTo(170, 900); g.lineTo(910, 900); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c9362f'; g.strokeStyle = '#1b1a22'; g.lineWidth = 8; g.beginPath(); g.moveTo(900, 730); g.lineTo(900, 900); g.stroke(); g.beginPath(); g.moveTo(900, 730); g.lineTo(980, 754); g.lineTo(900, 780); g.closePath(); g.fill(); g.stroke();
  const arrive = wd('s8', 3), back0 = wd('s8', 12);
  const run = cl((V - T) / (arrive - T + 0.01)), x = V < back0 ? 360 + 500 * ease(run) : 860 - 500 * io(V, back0, back0 + 0.7);
  const lit = V > wd('s8', 5);
  g.save(); if (!lit) g.globalAlpha = 0.78;
  await fullChar('st', { mood: 'worry', aL: 28, aR: 28, eL: -98, eR: -98, hold: 'redfolder', look: -0.3, et: V }, 230, 892, 0.3);
  g.restore();
  if (lit) txt('HỢP ĐỒNG', 230, 960, 36, '#c9362f', 'Phudu', 0.16, 250);
  const done = V >= arrive;
  cloudShape(x, 880, 0.2);
  await fullChar('nk', { mood: done && V < back0 ? 'worry' : 'grin', aL: 40, aR: done ? 150 : 60, eR: 20, eL: -100, emote: done && V < back0 ? ['sweat'] : [], et: V }, x, 856, 0.27);
  if (V > back0) { const a = back(cl((V - back0) / 0.25)); g.save(); g.translate(540, 790); g.scale(a, a); g.rotate(-0.08); txt('≠', 0, 0, 190, '#c9362f', 'Phudu', 0.2); g.restore(); }
  if (V > wd('s8', 15)) { const a = back(cl((V - wd('s8', 15)) / 0.28)); g.save(); g.translate(540, 1040); g.scale(a, a); pill(0, 0, 440, 110, OR, '#1b1a22', 9); txt('CHƯA PHẢI TỐC', 0, 4, 56, '#fff', 'Phudu', 0.14, 400); g.restore(); }
  await halfChar('nk', { mood: V > back0 ? 'worry' : 'smug', talk: V < said('s8') ? mouth(V) : 0, aR: V > arrive ? 130 + sin(V * 16) * 18 : 30, eR: V > arrive ? 150 : 10, aL: 24, emote: V > back0 ? ['sweat'] : [], et: V }, 740, 1735, 0.8);
}
async function drawS092(V, k) {
  slideBg(V, k); slideChips(V, 1, 5); slideTitle(V, 1); card(330, 1120, 1);
  plain('CẢ ĐỘI CÙNG ĐI', 540, 410, 72, '#1b1a22');
  const go = wd('s9', 3), lift = io(V, go - 0.1, go + 0.3), sx = io(V, go, go + 1.6, 0, 120);
  g.lineWidth = 12; g.strokeStyle = '#1b1a22'; g.lineCap = 'round'; g.setLineDash([26, 22]); g.beginPath(); g.moveTo(130, 960); g.lineTo(950, 960); g.stroke(); g.setLineDash([]);
  cloudShape(540 + sx, 860 - lift * 36 + sin(V * 5) * 6, 1.05);
  const crew = [['dt', 300, { mood: 'happy', aL: 50, aR: 50 }, false], ['nk', 410, { mood: 'grin', aL: 150, aR: 150, eL: 18, eR: 18 }, false], ['bg', 520, { mood: 'happy', aL: 40, aR: 40 }, false], ['st', 630, { mood: 'happy', aL: 30, aR: 30 }, false], ['horse', 780, { mood: 'grin', t: V }, true]];
  for (const [kd, x, p, fl] of crew) await fullChar(kd, { ...p, et: V }, x + sx, 800 - lift * 36 + sin(V * 5) * 6, kd === 'horse' ? 0.33 : 0.36, false);
  if (V > go) slideChips(V, 1, -1) , VAL.forEach(([nm], i) => { const a = back(cl((V - go - i * 0.07) / 0.2)); g.save(); g.translate(105 + i * 174, 92); g.scale(a, a); pill(0, 0, 160, 70, '#ffffff', '#1b1a22', 7); g.font = '900 40px Phudu'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = VAL[i][1]; g.fillText(nm, 0, 3); g.restore(); });
  await halfChar('nk', { mood: 'grin', talk: V < said('s9') ? mouth(V) : 0, aL: 40, aR: 130 + sin(V * 9) * 10, eR: 10, et: V }, 740, 1735, 0.8);
}

// --- S087: cận cảnh bút ký (tay khách, mép giấy, chưa lộ bìa) ---
function drawPen(V, k) {
  const len = T1('S087') - T0('S087'), u = cl(k / len);
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#6a5a8a'); bg.addColorStop(1, '#3a3258'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(46px)'; for (const [x, y, r, c] of [[120, 300, 170, '#ffd58a'], [900, 220, 210, '#cfe2ff'], [860, 1500, 240, '#ffb0c0'], [200, 1400, 200, '#ffe9b0'], [560, 110, 140, '#ffffff'], [990, 880, 160, '#ffd58a']]) { g.fillStyle = c; g.globalAlpha = 0.55; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
  g.save(); g.filter = 'blur(16px)'; g.fillStyle = '#8a5c38'; g.fillRect(0, 1500, W, 420); g.restore();
  const z = 1 + u * 0.14;
  g.save(); g.translate(500, 1000); g.scale(z, z); g.rotate(-0.1);
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 50; g.shadowOffsetY = 26; rr(-330, -470, 1100, 1250, 18); g.fillStyle = '#fffdf6'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 8; g.strokeStyle = '#1b1a22'; g.stroke();
  g.strokeStyle = '#a8adbc'; g.lineWidth = 8; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-250, -380 + i * 52); g.lineTo(i % 3 === 2 ? 300 : 640, -380 + i * 52); g.stroke(); }
  g.strokeStyle = '#1b1a22'; g.lineWidth = 6; g.beginPath(); g.moveTo(-250, 330); g.lineTo(640, 330); g.stroke(); g.font = '900 40px BVP'; g.textAlign = 'left'; g.fillStyle = '#6a6f80'; g.fillText('Khách hàng ký tên', -250, 380);
  const pts = []; for (let i = 0; i <= 60; i++) { const q = i / 60; pts.push([-120 + q * 560 + sin(q * 17) * 34, 290 - Math.abs(sin(q * 9)) * 120 * (1 - q * 0.35) + cos(q * 23) * 12]); }
  const p = cl((u - 0.25) / 0.45), n = Math.floor(p * 60);
  g.strokeStyle = '#1a3fb0'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.slice(0, n + 1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  const [px, py] = pts[Math.min(60, n)];
  // tay khách cầm bút: tay áo tím, bàn tay, ngón
  const ang = -1.2, dx = Math.cos(ang), dy = Math.sin(ang);       // hướng từ đầu bút lên thân bút
  const pt = (d) => [px + dx * d, py + dy * d], ink = '#1b1a22', skin = '#f9e2cb';
  const [hx, hy] = pt(260), [sx, sy] = pt(620);
  g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 150; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 640, hy + 40); g.stroke();
  g.strokeStyle = '#7b4fa8'; g.lineWidth = 128; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 640, hy + 40); g.stroke();
  g.strokeStyle = ink; g.lineWidth = 34; g.beginPath(); g.moveTo(px, py); g.lineTo(...pt(430)); g.stroke(); g.strokeStyle = '#2f3a66'; g.lineWidth = 20; g.beginPath(); g.moveTo(...pt(70)); g.lineTo(...pt(430)); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.beginPath(); g.moveTo(...pt(210)); g.lineTo(...pt(330)); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.moveTo(px, py); g.lineTo(...pt(70)); g.lineTo(px + 8, py - 12); g.fill();
  g.save(); g.translate(hx, hy); g.rotate(ang + 1.57); g.beginPath(); g.ellipse(0, 0, 92, 74, 0, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 10; g.strokeStyle = ink; g.stroke(); g.restore();
  for (const [d, off] of [[190, -34], [150, 6], [120, 40]]) { const [fx, fy] = pt(d); g.strokeStyle = ink; g.lineWidth = 46; g.beginPath(); g.moveTo(hx - dy * off * 0.4, hy + dx * off * 0.4); g.lineTo(fx - dy * off, fy + dx * off); g.stroke(); g.strokeStyle = skin; g.lineWidth = 30; g.stroke(); }
  g.restore();
  g.save(); g.filter = 'blur(22px)'; g.globalAlpha = 0.9; g.fillStyle = '#2f3a66'; g.beginPath(); g.ellipse(70, 1850, 170, 70, -0.5, 0, 7); g.fill(); g.restore();
  const fl = Math.exp(-Math.max(0, k - 0.36) * 10) * (k > 0.36 ? 0.7 : 0); if (fl > 0.01) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, W, H); }
  if (k > 0.36 && k < 1.2) { const a = back((k - 0.36) / 0.18); g.save(); g.translate(790, 560); g.rotate(0.14); g.scale(a, a); txt('XOẸT!', 0, 0, 150, '#ffd23f', 'Phudu', 0.2); g.restore(); }
}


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
      const fx = 4.5 - 9 * ease(cl((k - 0.25) / 0.9)); if (k > 0.2 && k < 1.2) place(S, 'fgcloud', fx, 3.2, 5.5, 0.6);
      const q = cl((V - wd('s2', 7)) / 0.3); if (q > 0) { const g2 = place(S, 'clock', 1.25, 0.5 + 0.1 * back(q), 0.3, 0.95 * back(q)); g2.rotation.z = -0.05; } },
    shake: [[1.5, 0.07, 0.1]], zoom: [[1.5, 6]] });

// S083A — chia đôi: trên Ngộ Không ngồi rung chân trước cửa khách, dưới Sa Tăng ôm bìa đỏ còn xa
addShot('S083Aa', 'gate', [[0, [0, 9.2, 0.2, -0.6, 2.1, 0.4, 62]], [2.6, [0, 8.8, 0.2, -0.6, 2.1, 0.4, 62]]],
  (k, u, V) => ({ nk: c(-1.6, 0.5, { mood: 'smug', sit: true, aL: 20, aR: 20, eL: -70, eR: -70, tilt: sin(V * 12) * 3, look: sin(V * 1.3) * 0.5, et: V }, { y: 0.22 + abs(sin(V * 12)) * 0.03, s: 0.95 }) }),
  { win: SHT.S083A });
addShot('S083Ab', 'road', [[0, [72, 6.6, 0.4, -0.4, 1.2, 0.2, 58]], [2.6, [72, 6.3, 0.4, 0.8, 1.2, 0.2, 58]]],
  (k, u, V) => { const x = -1.8 + k * 0.9; const t = { ...TEAM(V, x, FOLD) }; delete t.nk; return t; },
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
  }), { props: (S) => { const f = place(S, 'folder', 0.55, 0.45, -1.5, 0.6); f.rotation.x = 0.75; } });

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
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'TỐC 6 · HỌC QUYẾT LÀM SỬA NHANH KHÁCH HÀNG ĐƯỜNG ĐUA CHƯA PHẢI ĐÚNG LÀM LỚN THỬ NHỎ TRƯỚC CẢ ĐỘI CÙNG ĐI HỢP ĐỒNG XOẸT CHÂN THIỆN MỸ TRÍ TÍN')]);
  reseed('toc');
  post = makePost(renderer, W, H); layers = makeLayers();
}
window.ready = init();
window.frame = async (V) => {
  const id = shotAt(V), k = V - SHT[id][0];
  if (D2[id]) { await D2[id](V, k); captions2(V, SLIDES.has(id) ? 1800 : 1440); }
  else { CUR = SH3[id]; await renderStory(V); captions2(V, 1440); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.SHOTS = () => Object.entries(SHT);
