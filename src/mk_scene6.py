s=open('scene5.js').read()
head,tail=s.split("let post, layers;",1)
def rep(src,a,b):
    assert a in src,a; return src.replace(a,b,1)
head=rep(head,"from './chars_next.js';","from './chars_full.js';\nimport { LOGO, LOGO_RATIO } from './logo.js';")
head=rep(head,"from './horse2.js';","from './horse_full.js';")
head=rep(head,"const V = (x, y, z) => new THREE.Vector3(x, y, z);","const V = (x, y, z) => new THREE.Vector3(x, y, z);\nconst V3 = V;")
head=rep(head,"const glowTex","async function paintIf(a) { if (a.svg !== a.last) { await paint(a); a.last = a.svg; } }\nconst glowTex")
# đoạn mở đầu: giữ nguyên cách dựng, phụ đề lấy theo giọng mới
body=tail[tail.index("const from16"):tail.index("async function init()")]
body=rep(body,"async function renderAt(U) {","async function renderOpening(U) {")
body=rep(body,"for (const a of live) await paint(a);","for (const a of live) await paintIf(a);")
body=rep(body,"drawOverlay(U);","openingOverlay(U);")
extra='''
function openingOverlay(t) {
  for (const [a, b, name] of TAGS) if (t >= a && t < b) { const k = back((t - a) / 0.25); g.save(); g.translate(W / 2, 145); g.scale(k, k); txt(name, 0, 0, 74, '#ffd23f', 'Phudu', 0.2); g.restore(); }
  for (const [at0, text, x, y, rot, col] of STICKERS) if (t >= at0 && t < at0 + 0.55) { const k = back((t - at0) / 0.18) * (1 + (t - at0) * 0.15); g.save(); g.translate(x, y); g.rotate(rot + Math.sin((t - at0) * 30) * 0.03); g.scale(k, k); txt(text, 0, 0, 150, col, 'Phudu', 0.2); g.restore(); }
}
const interpU = (V) => { const P = TL.pairs; let i = 1; while (i < P.length - 1 && V >= P[i][0]) i++; const [a, x] = P[i - 1], [b, y] = P[i]; return x + ((V - a) / (b - a)) * (y - x); };
'''
story=open('story6.js').read()
story=story.replace("window.ready = init();", body+extra+"window.ready = init();")
# phòng phỏng vấn / sảnh xếp hàng dùng lại: giấu diễn viên có sẵn, đẩy bàn ra trước
story=story.replace("""    o.s.children.forEach((c) => { if (c.isMesh && c.geometry.parameters.height === 750 * K) c.visible = false; });
    return { s: o.s, p: {} };""","""    hideCast(o.s);
    o.s.children.find((x) => x.isGroup).position.set(0, -0.34, 0.8);\n    o.s.children.forEach((x) => { const q = x.geometry && x.geometry.parameters; if (q && q.width === 1.2 && q.height === 1.7) x.visible = false; });
    return { s: o.s, p: {} };""")
story=story.replace("line() { const o = lineup(); return { s: o.s, p: {} }; },","line() { const o = lineup(); hideCast(o.s); return { s: o.s, p: {} }; },")
story=story.replace("const SETS = {","const hideCast = (sc) => sc.children.forEach((x) => { if (x.isMesh && (x.geometry.parameters.height === 750 * K || x.material.map === blobTex)) x.visible = false; });\nconst SETS = {")
story=story.replace("hr: c(-1.5, 0.9, {","hr: c(-1.5, 0.15, {")
story=story.replace("}, { s: 1.12, y: 0.35 }),","}, { s: 1.12, y: 0.75 }),")
story=story.replace("0, -1.4, 0.09);","0, -1.4, 0.3);")
open('scene6.js','w').write(head+story)
