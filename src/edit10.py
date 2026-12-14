s=open('chars.js').read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
# HR: sơ mi trắng + logo + dây thẻ xanh
r("const INK = '#1b1a22';","import { LOGO, LOGO_RATIO } from './logo.js';\nconst INK = '#1b1a22';")
r("hr: { head: '#fbf8f2', top: '#2f4b86', top2: '#24396a', legs: INK },","hr: { head: '#fbf8f2', top: '#ffffff', top2: '#dbe3ee', legs: INK },")
r("const sx = 200 + side * 48, sy = 352;","const sx = 200 + side * (k === 'hr' ? 54 : 48), sy = 352;")
a=s.index("  } else {\n    s += P('M158 324 L242 324 L254 442")
b=s.index("    if (k === 'nk') {\n      s += P('M144 428",a)
s=s[:a]+"""  } else if (k === 'hr') {
    // sơ mi trắng, logo hoa Viễn Chí Bảo bên ngực, dây đeo thẻ xanh nước biển
    s += P('M154 324 L246 324 L260 442 Q200 458 140 442 Z', kit.top);
    s += `<path d="M236 328 L246 324 L260 442 Q246 447 232 449 Z" fill="${kit.top2}"/>`;
    s += P('M178 322 L199 346 L181 358 Z', '#ffffff', 5) + P('M220 322 L199 346 L217 358 Z', '#ffffff', 5);
    s += `<image href="${LOGO}" x="208" y="360" width="35" height="${35 * LOGO_RATIO}"/>`;
    s += L('M182 330 L197 400 L212 330', 9, '#0a72c4');
    s += P('M180 396 L214 396 L214 442 L180 442 Z', '#0a72c4', 5) + P('M185 406 L209 406 L209 437 L185 437 Z', '#ffffff', 0, 'none') + C(197, 415, 5, '#9fc9ea', 0, 'none') + L('M190 426 L204 426 M192 433 L202 433', 3, '#0a72c4');
  } else {
    s += P('M158 324 L242 324 L254 442 Q200 458 146 442 Z', kit.top);
    s += `<path d="M232 328 L242 324 L254 442 Q240 447 224 449 Z" fill="${kit.top2}"/>`;
"""+s[b:]
# Sa Tăng: râu quai nón dài trùm kín miệng, mọi biểu cảm đều không lộ miệng
a=s.index("function stBeard("); b=s.index("function headGroup(k, p) {")
s=s[:a]+"""function stBeard(v, dx, talk) {
  const long = v === 2;
  const body = long
    ? 'M74 214 C92 228 112 240 134 244 C160 234 182 238 200 244 C218 238 240 234 266 244 C288 240 308 228 326 214 C346 300 334 372 296 408 C300 430 290 448 274 452 C272 478 250 492 232 482 C228 508 212 522 200 530 C188 522 172 508 168 482 C150 492 128 478 126 452 C110 448 100 430 104 408 C66 372 54 300 74 214 Z'
    : 'M74 214 C92 228 112 240 134 244 C160 234 182 238 200 244 C218 238 240 234 266 244 C288 240 308 228 326 214 C344 296 326 372 280 396 Q272 434 238 424 Q228 458 200 452 Q172 458 162 424 Q128 434 120 396 C74 372 56 296 74 214 Z';
  let s = P(body, '#2b2440');
  const lift = (talk || 0) * 7;   // nói thì ria nhúc nhích, miệng vẫn kín
  s += P(`M${200 + dx} ${246 - lift} C${180 + dx} ${232 - lift} ${146 + dx} 238 ${134 + dx} 266 C${126 + dx} 286 ${112 + dx} 290 ${96 + dx} 280 C${102 + dx} 318 ${146 + dx} 322 ${172 + dx} 300 C${184 + dx} ${290 - lift} ${194 + dx} ${288 - lift} ${200 + dx} ${296 - lift} C${206 + dx} ${288 - lift} ${216 + dx} ${290 - lift} ${228 + dx} 300 C${254 + dx} 322 ${298 + dx} 318 ${304 + dx} 280 C${288 + dx} 290 ${274 + dx} 286 ${266 + dx} 266 C${254 + dx} 238 ${220 + dx} ${232 - lift} ${200 + dx} ${246 - lift} Z`, '#40365f');
  const strands = long ? ['M130 346 Q136 396 156 432', 'M200 340 Q196 420 202 486', 'M270 346 Q264 396 244 432'] : ['M132 340 Q138 376 158 400', 'M200 336 Q196 382 202 420', 'M268 340 Q262 376 242 400'];
  for (const d of strands) s += L(d, 7, '#5b4f82');
  return s;
}

"""+s[b:]
r("  if (k === 'st') s += stBeard(p.beard || 1, dx, kit.head);\n","")
a=s.index("  if (k === 'st' && p.beard === 2) s += P("); b=s.index("\n",a)
s=s[:a]+s[b+1:]
r(" && !(k === 'st' && p.beard > 1)) s += E(122 + dx"," && k !== 'st') s += E(122 + dx")
a=s.index("P('M330 190 C338 120"); b=s.index("\n",a)
s=s[:b+1]+"    s += stBeard(p.beard || 1, dx, p.talk);\n"+s[b+1:]
open('chars.js','w').write(s)
