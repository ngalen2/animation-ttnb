s=open('chars_next.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b,n)
rep("  mon: { head: '#79b85a', top: '#8a5b34', top2: '#6a4022' },\n",
"""  mon: { head: '#79b85a', top: '#8a5b34', top2: '#6a4022' },
  boss: { head: '#f6dfc4', top: '#555b6e', top2: '#40465a' },
  client: { head: '#f9e2cb', top: '#7b4fa8', top2: '#613c86' },
  bride: { head: '#fbe7d4', top: '#ffffff', top2: '#dfe3f2', robe: true },
  groom: { head: '#f4d9bb', top: '#2c3040', top2: '#20232f' },
  kid1: { head: '#fbe7d4', top: '#ff8a5c', top2: '#e26a3c' },
  kid2: { head: '#fbe7d4', top: '#52b7d8', top2: '#3a97b8' },
  thien: { head: '#f6dfc4', top: '#2f7fd0', top2: '#2565aa' },
""")
# sau đầu
rep("  if (k === 'hr') s += C(200, 62, 46, '#3b2a24');\n",
"""  if (k === 'hr') s += C(200, 62, 46, '#3b2a24');
  if (k === 'bride') s += P('M80 150 C20 220 40 360 24 420 L376 420 C360 360 380 220 320 150 Z', '#ffffff', 7, '#8f96b8') + P('M72 170 C50 260 66 330 96 350 L304 350 C334 330 350 260 328 170 Z', '#4a2e24');
  if (k === 'client') s += P('M62 190 C40 270 56 322 100 330 L300 330 C344 322 360 270 338 190 Z', '#2b1d1a');
  if (k === 'kid2') s += C(66, 150, 44, '#3b2a24') + C(334, 150, 44, '#3b2a24');
""")
# phụ kiện trên đầu
rep("  if (k === 'dt') {\n    for (const side of [-1, 1]) {",
"""  if (k === 'boss') {
    s += P('M72 178 C60 70 180 52 252 74 C322 88 340 140 328 180 C300 128 250 120 214 118 C190 122 160 112 150 96 C130 124 90 130 72 178 Z', '#2a2523');
    s += P(`M${200 + dx} 250 C${176 + dx} 236 ${150 + dx} 246 ${146 + dx} 262 C${170 + dx} 258 ${186 + dx} 262 ${200 + dx} 256 C${214 + dx} 262 ${230 + dx} 258 ${254 + dx} 262 C${250 + dx} 246 ${224 + dx} 236 ${200 + dx} 250 Z`, '#2a2523', 5);
  }
  if (k === 'thien') {
    s += P('M74 180 C56 60 160 30 262 52 C346 70 352 150 326 190 C308 130 280 118 250 104 C200 140 130 126 74 180 Z', '#1f1a1c');
    s += P(`M${116 + dx} 184 h74 v52 h-74 Z`, 'none', 7) + P(`M${210 + dx} 184 h74 v52 h-74 Z`, 'none', 7) + L(`M${190 + dx} 206 L${210 + dx} 206`, 7);
  }
  if (k === 'groom') s += P('M70 186 C54 70 170 40 250 62 C330 72 350 140 330 190 C312 138 282 126 262 124 C216 100 150 106 128 136 C100 146 82 160 70 186 Z', '#231c1a');
  if (k === 'client') s += P('M70 200 C56 62 190 50 250 72 C330 86 350 150 332 204 C300 140 240 130 205 108 C170 150 110 140 70 200 Z', '#2b1d1a') + C(66, 262, 11, '#ffd23f', 4) + C(334, 262, 11, '#ffd23f', 4);
  if (k === 'bride') {
    s += P('M72 190 C58 72 150 54 205 66 C300 62 348 120 328 192 C298 134 252 120 208 106 C176 144 116 144 72 190 Z', '#4a2e24');
    for (const [x, y] of [[108, 96], [148, 72], [196, 62], [246, 70], [290, 94]]) s += C(x, y, 19, '#ffd7e4', 5) + C(x, y, 6, '#ffcb3d', 0, 'none');
  }
  if (k === 'kid1') s += P('M80 168 C70 70 180 56 240 74 C310 84 340 130 322 176 C280 130 240 126 206 140 C196 120 180 112 160 116 C140 140 104 140 80 168 Z', '#3b2a24') + L('M198 62 Q186 24 220 14', 14, '#3b2a24');
  if (k === 'kid2') {
    s += P('M74 182 C62 64 338 64 326 182 C286 120 230 132 200 108 C170 134 112 122 74 182 Z', '#3b2a24');
    s += C(88, 126, 14, '#ff5c7a', 5) + C(312, 126, 14, '#ff5c7a', 5);
  }
  if (k === 'dt') {
    for (const side of [-1, 1]) {""")
# thân
rep("    if (k === 'mon') s += P('M146 430",
"""    if (k === 'boss') s += P('M170 322 L200 384 L230 322 Z', '#fff', 6) + P('M192 336 L208 336 L214 412 L200 430 L186 412 Z', '#d9453a', 5);
    if (k === 'client') s += P('M174 322 L200 378 L226 322 Z', '#fff', 6) + C(200, 386, 8, '#ffd23f', 4);
    if (k === 'groom') s += P('M170 322 L200 390 L230 322 Z', '#fff', 6) + P('M178 322 L200 336 L222 322 L222 350 L200 336 L178 350 Z', '#c9362f', 5);
    if (k === 'thien') s += P('M178 322 L200 350 L222 322 L214 318 L200 330 L186 318 Z', '#fff', 5);
    if (k === 'mon') s += P('M146 430""")
rep("  s += Ra.t;\n",
"""  if (p.vcb) {
    const hem = kit.robe ? 520 : 446;
    s += P(`M156 322 L244 322 L262 ${hem} Q200 ${hem + 18} 138 ${hem} Z`, '#ffffff', 8);
    s += P('M174 322 L200 352 L226 322 Z', '#e8ecf6', 5);
    s += `<image href="${LOGO}" x="162" y="368" width="76" height="${76 / LOGO_RATIO}"/>`;
  }
  s += Ra.t;
""")
rep("  s += held + hand(La) + hand(Ra);",
"""  let front = '';
  const h = p.hold;
  if (h) {
    const mx = (La.hx + Ra.hx) / 2, my = (La.hy + Ra.hy) / 2;
    const at = (x, y, body, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${body}</g>`;
    const ringArt = L('M-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 17) + L('M-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 9, '#ffcb3d') + P('M-17 -30 L-8 -46 L8 -46 L17 -30 L0 -17 Z', '#bff0ff', 5) + star(26, -40, 15);
    const book = (y, col) => P(`M-92 ${y} L92 ${y} L86 ${y - 30} L-86 ${y - 30} Z`, col, 7) + L(`M-70 ${y - 15} L60 ${y - 15}`, 6, '#fff');
    if (h === 'ring') front += at(Ra.hx, Ra.hy - 14, ringArt);
    if (h === 'popring') front += at(Ra.hx, Ra.hy - 12, L('M-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', 16) + L('M-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', 9, '#cfd6df') + P('M-12 -22 Q-20 -52 0 -52 Q20 -52 12 -22 Z', '#cfd6df', 6) + E(0, -37, 5, 8, INK));
    if (h === 'ringbox') front += at(Ra.hx, Ra.hy - 20, P('M-38 -6 L38 -6 L38 34 L-38 34 Z', '#c9362f', 7) + P('M-38 -6 L-30 -50 L30 -50 L38 -6 Z', '#a52a26', 7) + `<g transform="translate(0 -14) scale(0.6)">${ringArt}</g>`);
    if (h === 'peach') front += at(Ra.hx, Ra.hy - 30, P('M0 40 C-50 30 -52 -26 -20 -30 C-8 -32 -2 -24 0 -18 C2 -24 8 -32 20 -30 C52 -26 50 30 0 40 Z', '#ff9c8a', 7) + P('M2 -28 C14 -52 40 -48 44 -40 C34 -28 14 -24 2 -28 Z', '#59b04a', 5));
    if (h === 'book') front += at(Ra.hx, Ra.hy - 6, P(`M-46 -30 L40 -30 L${44 + (p.droop || 0) * 10} ${20 + (p.droop || 0) * 70} Q0 ${28 + (p.droop || 0) * 100} ${-40 - (p.droop || 0) * 10} ${20 + (p.droop || 0) * 60} Z`, p.droop ? '#8fb4c9' : '#e8b44c', 7) + L('M-26 -12 L24 -12 M-26 4 L24 4', 6, '#7a4a22'));
    if (h === 'stack' || h === 'wet') {
      const wet = h === 'wet';
      let b = '';
      ['#e8b44c', '#d9774a', '#e8b44c', '#c9962f', '#e8b44c'].forEach((c, i) => (b += `<g transform="translate(${(i % 2 ? 10 : -8)} ${-i * 30}) rotate(${i % 2 ? 3 : -2})">${book(26, wet ? ['#8a7a58', '#7d6a55', '#8f8262'][i % 3] : c)}</g>`));
      if (wet) {
        b += C(-34, -74, 7, INK, 0) + C(30, -74, 7, INK, 0) + L('M-22 -42 Q0 -60 22 -42', 7) + L('M-52 -94 L-22 -84 M52 -94 L22 -84', 7);
        const t = p.et || 0;
        [-80, -34, 12, 58, 88].forEach((x, i) => { const y = 34 + ((t * 120 + i * 37) % 90); b += P(`M${x} ${y} C${x + 8} ${y + 14} ${x + 13} ${y + 22} ${x} ${y + 28} C${x - 13} ${y + 22} ${x - 8} ${y + 14} ${x} ${y} Z`, '#7fd4ff', 4, '#2b7fc4'); });
      }
      front += at(mx, my - 6, b);
    }
    if (h === 'gift') front += at(mx, my - 30, P('M-80 -50 L80 -50 L80 56 L-80 56 Z', '#d9453a', 8) + P('M-14 -50 L14 -50 L14 56 L-14 56 Z', '#ffd23f', 5) + P('M0 -52 C-60 -100 -70 -46 0 -52 C70 -46 60 -100 0 -52 Z', '#ffd23f', 6));
    if (h === 'box') front += at(mx, my - 20, P('M-84 -60 L84 -60 L84 60 L-84 60 Z', '#d3a268', 8) + P('M-14 -60 L14 -60 L14 -18 L-14 -18 Z', '#f0d9ac', 5));
    if (h === 'magnifier') front += at(Ra.hx + 26, Ra.hy - 54, L('M-14 28 L-34 60', 24) + L('M-14 28 L-34 60', 13, '#8a5b34') + C(8, -10, 52, 'rgba(190,235,255,0.55)', 14) + L('M-18 -32 Q-4 -46 14 -44', 7, '#fff'));
    if (h === 'dryer') front += at(Ra.hx + 20, Ra.hy - 20, P('M-30 -34 C30 -50 72 -30 74 -8 C70 16 30 28 -30 14 Z', '#e2483b', 8) + P('M-4 14 L22 18 L12 70 L-14 66 Z', '#a52a26', 7) + P('M-30 -30 L-58 -26 L-58 8 L-30 12 Z', '#cfd6df', 7) + [-22, 0, 22].map((y, i) => L(`M-76 ${y - 10} q-22 ${i % 2 ? 14 : -14} -46 0 t-46 0`, 8, '#ff9c4a')).join(''));
    if (h === 'paper' || h === 'contract') front += at(mx, my - 28, P('M-62 -84 L62 -84 L62 74 L-62 74 Z', '#fffdf6', 8) + [-52, -28, -4, 20].map((y) => L(`M-40 ${y} L40 ${y}`, 6, '#8a8f9e')).join('') + (h === 'contract' ? P('M-48 36 L48 36 L48 62 L-48 62 Z', '#ffd23f', 5) : L('M-30 48 q14 -20 26 0 t30 -6', 6, '#2f4b86')));
    if (h === 'phone') front += at(Ra.hx, Ra.hy - 24, P('M-24 -46 L24 -46 L24 40 L-24 40 Z', '#24222c', 8) + P('M-15 -34 L15 -34 L15 24 L-15 24 Z', '#7fd4ff', 0, 'none'));
    if (h === 'pen') front += at(Ra.hx, Ra.hy, L('M-6 20 L34 -50', 20) + L('M-6 20 L34 -50', 9, '#e2483b'));
    if (h === 'disk') front += at(Ra.hx, Ra.hy - 34, C(0, 0, 44, '#cfd6df', 8) + C(0, 0, 12, '#fff', 6) + L('M-30 -14 Q-20 -32 2 -34', 7, '#ff9fd0'));
    if (h === 'plug') front += at(Ra.hx, Ra.hy - 10, P('M-24 -20 L24 -20 L24 18 L-24 18 Z', '#f5efe2', 7) + L('M-10 -20 L-10 -44 M10 -20 L10 -44', 9) + L('M0 18 Q10 80 -60 96', 12));
  }
  if (p.pocket) front += `<g transform="translate(236 438) rotate(14)">${P('M-26 -70 L30 -70 L30 24 L-26 24 Z', '#fffdf6', 6)}${L('M-14 -52 L16 -52 M-14 -34 L16 -34', 5, '#8a8f9e')}${P('M-26 -20 L30 -20 L30 -2 L-26 -2 Z', '#ffd23f', 4)}</g>`;
  s += held + hand(La) + hand(Ra) + front;""")
# ngựa mặc đồng phục không nằm trong file này
open('chars_full.js','w').write(s)
h=open('horse2.js').read()
h=h.replace("  const m = p.mood;\n  const half","""  if (p.vcb) s += P('M96 348 C150 330 210 336 250 346 L262 442 C200 466 140 464 98 444 Z', '#ffffff', 8) + `<image href="${LOGO}" x="128" y="362" width="104" height="${104 / LOGO_RATIO}"/>`;
  const m = p.mood;
  const half""",1)
if "from './logo.js'" not in h: h="import { LOGO, LOGO_RATIO } from './logo.js';\n"+h
open('horse_full.js','w').write(h)
