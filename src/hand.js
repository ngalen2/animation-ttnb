// Giữ nguyên hình dáng nhân vật, chỉ vẽ lại đường viền cho có nét tay nhẹ: hơi run, đậm nhạt khẽ.
const NS = 'http://www.w3.org/2000/svg';
const f = (n) => n.toFixed(1);
const lengthOf = (p) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const wave = (seed, len, closed) => {
  const c = closed ? Math.max(2, Math.round(len / HAND.freq)) : len / HAND.freq;
  const c3 = closed ? Math.round(c * 2.7) + 1 : c * 2.7;
  return (u) => (Math.sin(u * 6.283 * c + seed * 1.7) + 0.55 * Math.sin(u * 6.283 * (closed ? c + 1 : c * 1.9) + seed * 3.1) + 0.1 * Math.sin(u * 6.283 * c3 + seed * 5.3)) / 1.6;
};

export const HAND = { wobble: 2.1, vary: 0.3, lump: 0.032, freq: 165, tail: 0.045 };

let host;
function samples(el) {
  const tag = el.tagName;
  if (tag === 'circle' || tag === 'ellipse') {
    const cx = +el.getAttribute('cx'), cy = +el.getAttribute('cy');
    const rx = +(el.getAttribute('rx') || el.getAttribute('r')), ry = +(el.getAttribute('ry') || el.getAttribute('r'));
    const n = Math.max(16, Math.ceil((6.283 * Math.max(rx, ry)) / 7));
    return [{ closed: true, r: Math.max(rx, ry), cx, cy, rx, ry, pts: Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.283) * rx, cy + Math.sin((i / n) * 6.283) * ry]) }];
  }
  return el.getAttribute('d').split(/(?=M)/).filter((s) => s.trim()).map((sub) => {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', sub); host.appendChild(p);
    const len = p.getTotalLength(), closed = /z\s*$/i.test(sub.trim());
    const n = Math.max(4, Math.ceil(len / 6));
    const pts = Array.from({ length: closed ? n : n + 1 }, (_, i) => { const q = p.getPointAtLength((i / n) * len); return [q.x, q.y]; });
    p.remove();
    return { closed, pts };
  });
}
function shift(pts, closed, amp, seed) {
  const len = lengthOf(pts), nz = wave(seed, len, closed), n = pts.length;
  amp *= Math.min(1, 0.25 + len / 400);
  return pts.map((q, i) => {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = nz(i / n) * amp;
    return [q[0] - ((b[1] - a[1]) / l) * d, q[1] + ((b[0] - a[0]) / l) * d];
  });
}
const poly = (p, z) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + (z ? 'Z' : '');
function ribbon(p, w, closed, vary, seed) {
  const nz = wave(seed + 11, lengthOf(p), closed), n = p.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const k = (w * (1 + nz(i / n) * vary)) / 2;
    L.push([p[i][0] + nx * k, p[i][1] + ny * k]); R.push([p[i][0] - nx * k, p[i][1] - ny * k]);
  }
  if (closed) return poly(L, true) + poly(R.reverse(), true);
  const cap = (q, r) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}"/>`;
  const half = (i) => Math.hypot(L[i][0] - p[i][0], L[i][1] - p[i][1]);
  const caps = cap(p[0], half(0)) + cap(p[n - 1], half(n - 1));
  return { d: poly(L.concat(R.slice().reverse()), true), caps };
}

// khóa ổn định cho từng chi tiết, để đổi biểu cảm / tư thế mà đầu, tóc, áo không bị méo khác đi
const A = (el, n) => el.getAttribute(n);
const keysOf = (els) => { const seen = {}; return els.map((el) => { const k = (el.tagName === 'path' ? ['p', A(el, 'd').replace(/-?\d*\.?\d+/g, '')] : [el.tagName, A(el, 'r'), A(el, 'rx'), A(el, 'ry')]).concat(A(el, 'fill'), A(el, 'stroke'), A(el, 'stroke-width')).join('|'); seen[k] = (seen[k] || 0) + 1; return k + '#' + seen[k]; }); };
const parse = (inner) => new DOMParser().parseFromString(`<svg xmlns="${NS}">${inner}</svg>`, 'image/svg+xml');
export function refSeeds(inner) { return new Map(keysOf([...parse(inner).querySelectorAll('path, circle, ellipse')]).map((k, i) => [k, i * 7 + 3])); }
const hash = (k) => { let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 97) + 3; };

export function handDraw(inner, ref) {
  if (!host) { host = document.createElementNS(NS, 'svg'); host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(host); }
  const doc = new DOMParser().parseFromString(`<svg xmlns="${NS}">${inner}</svg>`, 'image/svg+xml');
  const els = [...doc.querySelectorAll('path, circle, ellipse')];
  const keys = keysOf(els);
  els.forEach((el, idx) => {
    const stroke = el.getAttribute('stroke'), w = +(el.getAttribute('stroke-width') || 0);
    if (!stroke || stroke === 'none' || !w || w >= 14) return;   // tay chân, gậy, băng đầu: giữ nguyên
    const fill = el.getAttribute('fill'), seed = ref ? ref.get(keys[idx]) ?? hash(keys[idx]) : idx * 7 + 3;
    const keep = ['opacity', 'transform'].filter((a) => el.hasAttribute(a)).map((a) => `${a}="${el.getAttribute(a)}"`).join(' ');
    let out = '';
    for (const s of samples(el)) {
      const amp = Math.min(HAND.wobble, (s.r || 40) * 0.05 + 0.4), vary = HAND.vary;
      let p = shift(s.pts, s.closed, amp, seed);
      if (s.rx && s.r >= 20) p = p.map(([x, y]) => {
        const a = Math.atan2((y - s.cy) / s.ry, (x - s.cx) / s.rx);
        const m = 1 + HAND.lump * (Math.sin(2 * a + seed) + 0.7 * Math.sin(3 * a + seed * 2.3)) / 1.4;
        return [s.cx + (x - s.cx) * m, s.cy + (y - s.cy) * m];
      });
      if (fill && fill !== 'none') out += `<path d="${poly(p, true)}" fill="${fill}"/>`;
      if (s.r >= 90) {
        // đầu: nét vòng một lượt, đuôi chờm nhẹ qua điểm bắt đầu như vẽ tay
        const n = s.pts.length, a0 = Math.floor(n * 0.62), over = Math.ceil(n * 0.09);
        const arc = Array.from({ length: n + over + 1 }, (_, i) => { const j = (a0 + i) % n, k = i > n ? (i - n) / over : 0; return [p[j][0] + (s.cx - p[j][0]) * -HAND.tail * k, p[j][1] + (s.cy - p[j][1]) * -HAND.tail * k]; });
        const r = ribbon(arc, w, false, vary, seed);
        out += `<g fill="${stroke}"><path d="${r.d}"/>${r.caps}</g>`;
      } else if (s.closed) {
        out += `<path d="${ribbon(p, w, true, vary, seed)}" fill="${stroke}" fill-rule="evenodd"/>`;
      } else {
        const r = ribbon(p, w, false, vary, seed);
        out += `<g fill="${stroke}"><path d="${r.d}"/>${r.caps}</g>`;
      }
    }
    const g = new DOMParser().parseFromString(`<svg xmlns="${NS}"><g ${keep}>${out}</g></svg>`, 'image/svg+xml').documentElement.firstChild;
    el.replaceWith(doc.importNode(g, true));
  });
  return [...doc.documentElement.childNodes].map((n) => new XMLSerializer().serializeToString(n)).join('');
}
