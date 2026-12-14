import re
for fn in ['mk_chars.py','chars_full.js']:
    s=open(fn).read()
    # 1) bỏ khăn + mảng tóc cũ vẽ đè lên người
    old="  if (k === 'bride') s += P('M80 150 C20 220 40 360 24 420 L376 420 C360 360 380 220 320 150 Z', '#ffffff', 7, '#8f96b8') + P('M72 170 C50 260 66 330 96 350 L304 350 C334 330 350 260 328 170 Z', '#4a2e24');\n"
    assert s.count(old)==1,(fn,'veil'); s=s.replace(old,'')
    open(fn,'w').write(s)
s=open('chars_full.js').read()
# 2) tóc dài + khăn voan nằm sau cùng (sau đầu, sau thân)
a="  const La = arm(-1, aL, eL), Ra = arm(1, aR, eR);\n"
assert s.count(a)==1
s=s.replace(a,a+"""  if (k === 'bride') {
    if (p.veil) behind += P('M200 62 C96 62 44 130 36 240 C30 330 22 420 2 486 Q50 506 96 488 Q130 470 150 430 L250 430 Q270 470 304 488 Q350 506 398 486 C378 420 370 330 364 240 C356 130 304 62 200 62 Z', '#f4f7ff', 7, '#8f96b8');
    behind += P('M96 140 C60 190 78 260 66 310 C54 356 66 396 112 404 C150 408 156 380 138 366 C160 330 150 260 150 220 Z', '#4a2e24') + P('M304 140 C340 190 322 260 334 310 C346 356 334 396 288 404 C250 408 244 380 262 366 C240 330 250 260 250 220 Z', '#4a2e24');
  }
""")
# 3) váy cưới xoè riêng cho cô dâu
a="  } else if (kit.robe) {\n"
assert s.count(a)==1
s=s.replace(a,"""  } else if (k === 'bride') {
    const hem = p.sit ? 500 : 548;
    s += P(`M170 416 L230 416 C258 450 298 498 318 ${hem} Q290 ${hem + 20} 261 ${hem + 4} Q231 ${hem + 24} 200 ${hem + 6} Q169 ${hem + 24} 139 ${hem + 4} Q110 ${hem + 20} 82 ${hem} C102 498 142 450 170 416 Z`, '#ffffff', 8);
    s += `<path d="M230 420 C258 452 296 498 314 ${hem - 2} Q296 ${hem + 10} 274 ${hem + 6} C262 500 244 458 220 422 Z" fill="#dfe3f2"/>`;
    s += L(`M182 430 Q168 490 150 ${hem - 6} M200 430 L200 ${hem - 4}`, 5, '#c3c9e0');
    s += P('M162 324 Q182 316 200 336 Q218 316 238 324 L231 420 L169 420 Z', '#ffffff', 8);
    s += P('M168 406 Q200 416 232 406 L232 424 Q200 434 168 424 Z', '#ff9fbd', 5) + C(200, 420, 9, '#ffd7e4', 4);
""" + a)
open('chars_full.js','w').write(s)
