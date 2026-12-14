// Hiệu ứng điện ảnh: xoá phông theo độ sâu, quầng sáng, chỉnh màu, lia nhoè, tiền cảnh, vệt sáng, bụi bay, và máy quay.
import * as THREE from 'three';

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const V = (a) => new THREE.Vector3(...a);

// ---------- hậu kỳ trên GPU ----------
const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function makePost(renderer, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H) });
  const q = () => new THREE.WebGLRenderTarget(W / 4, H / 4, { type: THREE.HalfFloatType });
  const b1 = q(), b2 = q();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const sc = new THREE.Scene(); sc.add(quad);
  const mat = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: 'varying vec2 vUv;\n' + fs, depthTest: false, depthWrite: false });
  const bright = mat({ src: { value: rt.texture }, th: { value: 0.72 } }, `uniform sampler2D src; uniform float th;
    void main(){ vec3 c = texture2D(src, vUv).rgb; float l = dot(c, vec3(.3,.6,.1)); gl_FragColor = vec4(c * smoothstep(th, th + .3, l), 1.); }`);
  const blur = mat({ src: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D src; uniform vec2 d;
    void main(){ vec3 c = texture2D(src, vUv).rgb * .227;
      c += (texture2D(src, vUv + d*1.38).rgb + texture2D(src, vUv - d*1.38).rgb) * .316;
      c += (texture2D(src, vUv + d*3.23).rgb + texture2D(src, vUv - d*3.23).rgb) * .070;
      gl_FragColor = vec4(c, 1.); }`);
  const fin = mat({
    src: { value: rt.texture }, dep: { value: rt.depthTexture }, bloom: { value: b1.texture },
    near: { value: 0.1 }, far: { value: 400 }, focus: { value: 5 }, strength: { value: 26 }, whip: { value: new THREE.Vector2() },
    shade: { value: new THREE.Color(1, 1, 1) }, light: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1.08 }, glow: { value: 0.55 }, flash: { value: 0 },
    px: { value: new THREE.Vector2(1 / W, 1 / H) },
  }, `uniform sampler2D src, dep, bloom; uniform float near, far, focus, strength, sat, glow, flash; uniform vec3 shade, light; uniform vec2 whip, px;
    float lin(vec2 u){ float d = texture2D(dep, u).x; return near*far / (far - d*(far-near)); }
    float coc(float z){ float k = abs(z - focus) / max(z, .1); return clamp((k - .07) * strength * 1.6, 0., strength); }
    void main(){
      float z = lin(vUv), r = coc(z);
      vec3 sum = texture2D(src, vUv).rgb; float w = 1.;
      float wl = length(whip);
      if (wl > 1.) {
        for (int i = 0; i < 20; i++) { float f = float(i)/19. - .5; sum += texture2D(src, vUv + whip*px*f).rgb; w += 1.; }
      } else if (r > .8) {
        for (int i = 1; i < 28; i++) {
          float fi = float(i), a = fi*2.39996, rr = sqrt(fi/27.)*r;
          vec2 u = vUv + vec2(cos(a), sin(a))*rr*px;
          float zs = lin(u), cs = coc(zs);
          float k = zs > z ? 1. : smoothstep(rr - 2., rr + 2., cs);
          sum += texture2D(src, u).rgb * k; w += k;
        }
      }
      vec3 c = sum / w;
      c += texture2D(bloom, vUv).rgb * glow;
      c = pow(max(c, 0.), vec3(1./2.2));
      float l = dot(c, vec3(.3,.6,.1));
      c = mix(vec3(l), c, sat);
      c *= mix(shade, light, smoothstep(.1, .85, l));
      c = clamp(c, 0., 1.);
      c = mix(c, c*c*(3.-2.*c), .22);
      vec2 q = (vUv - vec2(.5,.52)) * vec2(1.05, .8);
      c *= 1. - .55*smoothstep(.22, .72, length(q));
      c += flash;
      gl_FragColor = vec4(c, 1.);
    }`);
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); };
  return {
    render(scene, camera, o) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      pass(bright, b2);
      for (const s of [1, 2]) {
        blur.uniforms.src.value = b2.texture; blur.uniforms.d.value.set((4 * s) / W, 0); pass(blur, b1);
        blur.uniforms.src.value = b1.texture; blur.uniforms.d.value.set(0, (4 * s) / H); pass(blur, b2);
      }
      const u = fin.uniforms;
      u.bloom.value = b2.texture;
      u.near.value = camera.near; u.far.value = camera.far; u.focus.value = o.focus; u.strength.value = o.strength;
      u.whip.value.set(o.whip, 0); u.flash.value = o.flash; u.glow.value = o.glow;
      u.shade.value.setRGB(...o.shade, THREE.LinearSRGBColorSpace); u.light.value.setRGB(...o.light, THREE.LinearSRGBColorSpace);
      pass(fin, null);
    },
  };
}

// ---------- máy quay: các mốc theo giây của video ----------
export function camAt(keys, T) {
  let i = 0; while (i < keys.length - 2 && T >= keys[i + 1][0]) i++;
  const [ta, pa, la, fa] = keys[i], [tb, pb, lb, fb] = keys[i + 1];
  const u = cl((T - ta) / (tb - ta));
  // đoạn rất ngắn = cú zoom giật (vọt nhanh, hãm lại); đoạn dài = lia êm
  const k = tb - ta < 0.2 ? 1 - Math.pow(1 - u, 4) : 0.65 * ease(u) + 0.35 * u;
  return { pos: V(pa).lerp(V(pb), k), look: V(la).lerp(V(lb), k), fov: fa + (fb - fa) * k };
}

// ---------- lớp 2D phủ lên: tiền cảnh mờ, vệt sáng, bụi ----------
const canvas = (w, h, draw, blur = 0) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); if (blur) g.filter = `blur(${blur}px)`; draw(g, w, h); return c;
};
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const leafShape = (g, x, y, len, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0); g.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0); g.fill(); g.restore(); };
const disc = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };

const SPR = {
  leaves: () => canvas(520, 700, (g) => { for (let i = 0; i < 34; i++) leafShape(g, 30 + rnd() * 90, 120 + rnd() * 480, 130 + rnd() * 190, -1.1 + rnd() * 2.2, ['#14392c', '#1f5238', '#2b6b45'][i % 3]); }, 11),
  papers: () => canvas(700, 420, (g) => { for (let i = 0; i < 9; i++) { g.save(); g.translate(300 + rnd() * 80, 340 - i * 24); g.rotate((rnd() - 0.5) * 0.35); g.fillStyle = i % 3 ? '#e9dcc0' : '#c9862f'; g.fillRect(-250, -13, 500, 30); g.restore(); } }, 10),
  column: () => canvas(380, 1980, (g) => { const gr = g.createLinearGradient(60, 0, 300, 0); gr.addColorStop(0, '#3d1410'); gr.addColorStop(0.6, '#7a281f'); gr.addColorStop(1, '#2a0d0b'); g.fillStyle = gr; g.fillRect(60, -20, 240, 2020); g.fillStyle = '#9a6f1c'; g.fillRect(36, 1640, 290, 110); g.fillRect(36, 190, 290, 90); }, 12),
  rock: () => canvas(760, 520, (g) => { g.fillStyle = '#3c1712'; g.beginPath(); g.moveTo(10, 520); g.lineTo(60, 280); g.lineTo(230, 150); g.lineTo(380, 250); g.lineTo(520, 190); g.lineTo(700, 400); g.lineTo(750, 520); g.fill(); g.fillStyle = '#6a2b1c'; g.beginPath(); g.moveTo(230, 150); g.lineTo(380, 250); g.lineTo(300, 420); g.lineTo(130, 330); g.fill(); for (let i = 0; i < 16; i++) leafShape(g, 460 + rnd() * 90, 300, 90 + rnd() * 130, -2.5 + rnd() * 1.8, '#8a5a24'); }, 9),
  lantern: () => canvas(420, 760, (g) => { g.fillStyle = '#1a0508'; g.fillRect(205, 0, 10, 220); disc(g, 210, 400, 160, 170, '#e2491f'); disc(g, 190, 380, 90, 120, '#ff8a3d'); g.fillStyle = '#c9961f'; g.fillRect(130, 205, 160, 52); g.fillRect(130, 550, 160, 52); for (let i = 0; i < 9; i++) { g.fillStyle = '#c9961f'; g.fillRect(150 + i * 15, 600, 7, 120); } }, 13),
  glasses: () => canvas(620, 520, (g) => { for (const [x, h] of [[130, 300], [310, 230], [470, 260]]) { g.fillStyle = 'rgba(255,236,200,0.55)'; g.beginPath(); g.ellipse(x, 520 - h, 66, 78, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x - 7, 520 - h + 60, 14, h - 90); disc(g, x, 505, 60, 14, 'rgba(255,255,255,0.7)'); disc(g, x, 520 - h + 22, 52, 36, '#b8283a'); } }, 10),
  food: () => canvas(760, 480, (g) => { disc(g, 380, 400, 330, 80, '#f4efe4'); disc(g, 380, 388, 250, 55, '#e8d9bd'); const cols = ['#f2a230', '#e2483b', '#79b85a', '#b0632f', '#ffd23f']; for (let i = 0; i < 34; i++) disc(g, 180 + rnd() * 400, 300 + rnd() * 90, 34 + rnd() * 30, 30 + rnd() * 24, cols[i % 5]); }, 10),
  cloud: () => canvas(820, 520, (g) => { for (let i = 0; i < 26; i++) disc(g, 160 + rnd() * 500, 220 + rnd() * 130, 80 + rnd() * 70, 70 + rnd() * 50, `rgba(255,255,255,${0.5 + rnd() * 0.4})`); }, 18),
};
const rays = (col) => canvas(540, 960, (g) => {
  for (let i = 0; i < 6; i++) {
    const x = -60 + i * 105 + rnd() * 50, w = 26 + rnd() * 60;
    const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, -20); g.lineTo(x + w, -20); g.lineTo(x + w - 330, 940); g.lineTo(x - 330 - w, 940); g.fill();
  }
}, 16);
const mote = canvas(40, 40, (g) => { const r = g.createRadialGradient(20, 20, 1, 20, 20, 19); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 40, 40); });

export function makeLayers() {
  const spr = {}; for (const k in SPR) spr[k] = SPR[k]();
  const rayC = {};
  const dust = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), r: 0.25 + rnd() * rnd() * 1.6, v: 0.01 + rnd() * 0.04, p: rnd() * 7 }));
  return {
    // fg: [tên, x, y, rộng, góc, độ trôi theo máy, lật, trôi theo thời gian x, y]
    draw(g, st, T, local, camPos) {
      if (st.rays) {
        const [col, alpha, x] = st.rays;
        rayC[col] = rayC[col] || rays(col);
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = alpha * (0.85 + 0.15 * Math.sin(T * 2.6));
        g.drawImage(rayC[col], x - 420 + Math.sin(T * 0.8) * 40, 0, 1920, 1920); g.restore();
      }
      if (st.dust) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (const d of dust) {
          const x = ((d.x + Math.sin(T * 0.9 + d.p) * 0.03 + local * d.v * 0.5) % 1) * 1080, y = ((d.y - T * d.v * st.dust + 10) % 1) * 1920, s = 26 * d.r;
          g.globalAlpha = 0.22 + 0.2 * Math.sin(T * 3 + d.p); g.drawImage(mote, x - s / 2, y - s / 2, s, s);
        }
        g.restore();
      }
      for (const [name, x, y, w, ang, par = 1, flip = 1, vx = 0, vy = 0] of st.fg || []) {
        const c = spr[name], h = (c.height / c.width) * w;
        g.save();
        g.translate(x - (camPos.x - st.ref) * 70 * par + local * vx, y + local * vy + Math.sin(T * 1.9 + x) * 6);
        g.rotate(ang + Math.sin(T * 1.4 + y) * 0.012); g.scale(flip, 1); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
      }
    },
  };
}
