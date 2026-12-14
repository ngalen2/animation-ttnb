s=open('chars_full.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60]; s=s.replace(a,b)
# chân to và dang rộng hơn
rep("      s += L(`M${200 + side * 24} 436 Q${(200 + side * 24 + fx) / 2 + side * 6} 505 ${fx} ${fy}`, 17);\n",
    "      const hip = k === 'thien' ? 46 : 24;\n      s += L(`M${200 + side * hip} ${k === 'thien' ? 470 : 436} Q${(200 + side * hip + fx + (k === 'thien' ? side * 14 : 0)) / 2 + side * 6} 515 ${fx + (k === 'thien' ? side * 14 : 0)} ${fy}`, k === 'thien' ? 36 : 17);\n")
rep("      s += E(fx + side * 10, fy + 5, 27, 14,", "      s += E(fx + side * (k === 'thien' ? 26 : 10), fy + 5, k === 'thien' ? 34 : 27, k === 'thien' ? 17 : 14,")
# vai rộng, tay mập
rep("    const sx = 200 + side * 48, sy = 352;\n", "    const fat = k === 'thien';\n    const sx = 200 + side * (fat ? 70 : 48), sy = 352;\n")
rep("    let t = L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, 16);\n", "    let t = L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, fat ? 28 : 16);\n    if (fat) t += L(`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, 16, kit.head);\n")
rep("`, 36) + L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, 24, kit.top);", "`, fat ? 52 : 36) + L(`M${sx} ${sy} L${sx + (ex - sx) * 0.72} ${sy + (ey - sy) * 0.72}`, fat ? 40 : 24, kit.top);")
# thân: bụng tròn to
rep("  } else if (k === 'bride') {\n", """  } else if (k === 'thien') {
    s += P('M158 320 C120 330 100 356 94 384 C70 420 72 478 118 492 Q200 512 282 492 C328 478 330 420 306 384 C300 356 280 330 242 320 Z', '#ffffff', 8);
    s += `<path d="M262 342 C292 366 322 424 306 468 C298 486 280 492 258 496 C296 462 296 398 262 342 Z" fill="#dde2ee"/>`;
    s += P('M104 470 Q200 508 296 470 Q298 488 282 494 Q200 516 118 494 Q102 488 104 470 Z', '#2f3550', 6);
    s += P('M188 488 L212 488 L212 504 L188 504 Z', '#d9b04a', 4);
  } else if (k === 'bride') {
""")
a=s.index("    if (k === 'thien') {\n      s += P('M180 322 L200 366")
b=s.index("  if (p.vcb) {",a)
old=s[a:b]
new="""    if (k === 'mon') s += P('M146 430 L254 430 L260 486 L232 466 L214 492 L196 468 L174 490 L160 466 L140 482 Z', '#d8a23a', 7);
  }
"""
# áo của sếp Thiện: giữ cổ áo, cúc, túi, đặt vào nhánh thân mới
shirt="""    s += P('M176 320 L200 368 L224 320 Z', kit.head, 5);
    s += P('M162 318 L178 316 L200 368 L166 352 Z', '#ffffff', 6) + P('M238 318 L222 316 L200 368 L234 352 Z', '#ffffff', 6);
    s += L('M200 370 Q212 430 200 488', 4, '#aab1c4') + C(206, 402, 5, '#aab1c4', 0, 'none') + C(208, 436, 5, '#aab1c4', 0, 'none') + C(204, 468, 5, '#aab1c4', 0, 'none');
    for (const x of [136, 228]) s += P(`M${x} 380 L${x + 36} 380 L${x + 36} 418 L${x} 418 Z`, 'none', 4, '#aab1c4') + P(`M${x} 380 L${x + 36} 380 L${x + 36} 388 L${x + 18} 397 L${x} 388 Z`, '#ffffff', 4, '#8f97ad') + C(x + 18, 389, 5, '#2b9fd0', 2);
"""
assert "k === 'mon'" in old
s=s[:a]+old[old.index("    if (k === 'mon')"):]+s[b:]
rep("    s += P('M188 488 L212 488 L212 504 L188 504 Z', '#d9b04a', 4);\n", "    s += P('M188 488 L212 488 L212 504 L188 504 Z', '#d9b04a', 4);\n"+shirt)
# cằm đôi
rep("  } else s += face(p, k);\n", "  } else s += face(p, k);\n  if (k === 'thien') s += L(`M${158 + dx * 0.6} 321 Q${200 + dx * 0.6} 332 ${242 + dx * 0.6} 321`, 5, '#a5705a');\n")
open('chars_full.js','w').write(s)
t=open('story6.js').read()
a=t.index("shot(at('t6'), 'thien'"); b=t.index("shot(at('t7'), 'thien'")
q=t[a:b]
for x,y in [("c(-0.44, 0.7, {","c(-0.46, 1.45, {"),("{ s: 0.82 })","{ s: 0.66 })")]:
    assert q.count(x)==1,x; q=q.replace(x,y)
open('story6.js','w').write(t[:a]+q+t[b:])
