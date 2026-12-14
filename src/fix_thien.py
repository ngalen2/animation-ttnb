s=open('chars_full.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
import re
s,n=re.subn(r"thien: \{ head: '#f6dfc4', top: '#2f7fd0', top2: '#2565aa' \}","thien: { head: '#f3d3b5', top: '#ffffff', top2: '#dde2ee' }",s); assert n==1
# đầu tròn đầy, có tai
rep("  s += C(200, 200, 132, kit.head, 9);\n", "  if (k === 'thien') s += C(60, 214, 30, kit.head, 8) + C(340, 214, 30, kit.head, 8) + E(200, 202, 142, 133, kit.head, 9);\n  else s += C(200, 200, 132, kit.head, 9);\n")
# mặt cười mở mắt riêng
rep("  s += face(p, k);\n", """  if (k === 'thien' && p.mood === 'warm') {
    for (const x of [150 + dx, 250 + dx]) { s += E(x, 210, 13, 15, INK) + C(x + 4, 205, 5, '#fff', 0); s += L(`M${x - 22} 200 Q${x} 188 ${x + 22} 200`, 7); s += L(`M${x - 28} 170 Q${x} 156 ${x + 28} 168`, 13); }
    s += L(`M${192 + dx} 232 Q${200 + dx} 244 ${209 + dx} 232`, 6, '#a5705a');
    s += P(`M${152 + dx} 262 Q${200 + dx} 276 ${248 + dx} 262 Q${236 + dx} 312 ${200 + dx} 312 Q${164 + dx} 312 ${152 + dx} 262 Z`, '#6e2630', 7) + P(`M${162 + dx} 267 Q${200 + dx} 278 ${238 + dx} 267 L${232 + dx} 282 Q${200 + dx} 290 ${168 + dx} 282 Z`, '#fff', 0, 'none');
  } else s += face(p, k);
""")
# tóc ngắn bồng, bỏ kính
a=s.index("  if (k === 'thien') {\n    s += P('M74 180 C56 60 160 30 262 52")
b=s.index("  if (k === 'groom') s += P('M70 186",a)
s=s[:a]+"""  if (k === 'thien') {
    s += P('M62 198 C48 140 62 86 108 64 C104 40 138 30 160 44 C172 16 216 18 230 40 C252 18 296 32 296 62 C336 80 352 136 338 198 C330 172 322 150 306 130 C272 126 238 112 220 94 C200 118 160 126 124 110 C96 128 76 158 62 198 Z', '#1d181b');
    s += L('M122 78 Q150 54 188 62 M196 58 Q234 42 272 64 M150 100 Q182 90 202 70', 7, '#524a52');
  }
"""+s[b:]
# áo sơ mi trắng: cổ mở, nẹp cúc, hai túi cúc xanh
rep("    if (k === 'thien') s += P('M178 322 L200 350 L222 322 L214 318 L200 330 L186 318 Z', '#fff', 5);\n",
"""    if (k === 'thien') {
      s += P('M180 322 L200 366 L220 322 Z', kit.head, 5);
      s += P('M168 320 L182 318 L200 366 L170 350 Z', '#ffffff', 6) + P('M232 320 L218 318 L200 366 L230 350 Z', '#ffffff', 6);
      s += L('M200 368 L200 444', 4, '#aab1c4') + C(200, 392, 4, '#aab1c4', 0, 'none') + C(200, 420, 4, '#aab1c4', 0, 'none');
      for (const x of [158, 212]) s += P(`M${x} 384 L${x + 30} 384 L${x + 30} 422 L${x} 422 Z`, 'none', 4, '#aab1c4') + P(`M${x} 384 L${x + 30} 384 L${x + 30} 392 L${x + 15} 400 L${x} 392 Z`, '#ffffff', 4, '#8f97ad') + C(x + 15, 393, 5, '#2b9fd0', 2);
    }
""")
# đồng hồ bên tay trái của anh (bên phải màn hình)
rep("  s += held + hand(La) + hand(Ra) + front;\n", """  if (k === 'thien') {
    const rx = Ra.hx, ry = Ra.hy, ang = Math.atan2(ry - 352, rx - 248);
    const wx = rx - Math.cos(ang) * 24, wy = ry - Math.sin(ang) * 24;
    front += C(wx, wy, 14, '#cfd6df', 6) + C(wx, wy, 7, '#ffffff', 3);
  }
  s += held + hand(La) + hand(Ra) + front;
""")
open('chars_full.js','w').write(s)

t=open('story6.js').read()
a=t.index("shot(at('t6'), 'thien'"); b=t.index("shot(at('t7'), 'thien'")
t=t[:a]+"""shot(at('t6'), 'thien', [8, 5.9, 0.7, 0, 1.62, -0.4, 46], [-4, 5.5, 0.5, 0, 1.65, -0.5, 44], (k, u, V) => {
  const no = V > wd('t6', 4) - 0.1, w = no ? sin((V - wd('t6', 4) + 0.1) * 24) : 0;
  return {
    hr: c(-1.15, 0.5, { mood: no ? 'worry' : 'happy', blink: no, talk: mouth(V), ...POINT, aR: 118, look: no ? w * 1.15 : 0.6, tilt: w * 9, et: V }, { s: 0.92 }),
    thien: c(0.02, -0.72, { mood: 'warm', aL: 8, aR: 8 }, { s: 0.98, y: 1.05, noShadow: true }),
  };
}, { props: (S, k) => { place(S, 'portrait', 0, 2.42, -0.9, pop(k, 0.3)); } });
"""+t[b:]
open('story6.js','w').write(t)

u=open('audio.py').read()
a="E('va',wd('t6',5),.6); "
assert u.count(a)==1
u=u.replace(a,"[E('whoosh',wd('t6',4)+i*0.27,.2) for i in range(4)]; ")
open('audio.py','w').write(u)
