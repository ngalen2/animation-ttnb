src=open('scene6.js').read().split('\n')
L=lambda a,b:'\n'.join(src[a-1:b])
head=L(1,559)
hdr='''const TL = await (await fetch('c2/tl.json')).json();
const BT = Object.fromEntries(TL.beats.map((b) => [b.id, b]));
const at = (id) => (BT[id] ? BT[id].v0 : 1e9), end = (id) => (BT[id] ? BT[id].v1 : 1e9), said = (id) => (BT[id] ? BT[id].s1 : 1e9);
const wd = (id, i) => TL.words[id][i][1];
let CUR = null;
'''
mid=L(565,815)
txtseg=L(1205,1321).replace("/(Chân|","/(HR|Bát Giới|nhẫn|đeo|thử|Chân|thật|trải|tin|hiểu|")
block=open('c2_block.js').read()+'\n'+open('c2_shots.js').read()
rs=L(1322,1370)
old1="""  let n = 0; while (n < SHOTS.length - 1 && V >= SHOTS[n + 1].t) n++;
  const sh = SHOTS[n], k = V - sh.t, len = (SHOTS[n + 1] ? SHOTS[n + 1].t : TL.dur) - sh.t, u = cl(k / len);"""
new1="  const sh = CUR, n = SHOTS.indexOf(sh), k = V - sh.t, len = sh.len, u = cl(k / len);"
assert old1 in rs; rs=rs.replace(old1,new1)
old2="const e = 0.65 * ease(u) + 0.35 * u, mix = sh.cam.map((v, i) => v + (sh.to[i] - v) * e);"
assert old2 in rs; rs=rs.replace(old2,"const e = 0.65 * ease(u) + 0.35 * u, mix = sh.camf ? sh.camf(k) : sh.cam.map((v, i) => v + (sh.to[i] - v) * e);")
old3="camera.fov = fov + 6 * Math.exp(-k * 11);"
assert old3 in rs; rs=rs.replace(old3,"camera.fov = fov + 6 * Math.exp(-k * 11) - (sh.zoom || []).reduce((s, [t, m]) => s + (k >= t ? m * Math.exp(-(k - t) * 9) : 0), 0);")
old4="const prev = SHOTS[n - 1], next = SHOTS[n + 1];"
assert old4 in rs; rs=rs.replace(old4,"const prev = SHOTS[n - 1] && Math.abs(SHOTS[n - 1].t + SHOTS[n - 1].len - sh.t) < 0.02 ? SHOTS[n - 1] : null, next = SHOTS[n + 1] && Math.abs(sh.t + sh.len - SHOTS[n + 1].t) < 0.02 ? SHOTS[n + 1] : null;")
old5="  overlay(V, sh);\n}"
assert old5 in rs; rs=rs.replace(old5,"  if (sh.tint) { const q = io(k, 0, 0.5); g.fillStyle = sh.tint[0] + (sh.tint[1] * q) + ')'; g.fillRect(0, 0, W, H); }\n  if (sh.over) sh.over(V, k);\n  overlay(V, sh);\n}")
tail='''
async function init() {
  await Promise.all([document.fonts.load('900 80px BVP', 'Bạn đi làm đúng giờ ỜỆỮ'), document.fonts.load('900 80px Phudu', 'CHÂN 1 · SLIDE ≠ = ① ② ③ BẠN TÔI NÓI THẬT TIN NHAU HIỂU ĐÚNG VIỆC CHẲNG KẸT PỤP BỐP THIỆN MỸ TRÍ TÍN TỐC ✓ CẲNG CHÂN')]);
  reseed('c2');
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
'''
open('scene_c2.js','w').write('\n'.join([head,hdr,mid,txtseg,block,rs,tail]))
