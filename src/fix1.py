s=open('story6.js').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# chữ trên màn hình máy tính: tạo sau khi đã nạp font
rep("const screenOn = textTex(","let _on, _bad;\nconst screenOn = () => (_on ||= textTex(")
rep("[['XIN CHÀO!', 82, '#fff', 120], ['✓', 120, '#9dff8a', 228]]);","[['XIN CHÀO!', 82, '#fff', 120], ['✓', 120, '#9dff8a', 228]]));")
rep("const screenBad = textTex(470, 310, '#07080c', [['KHÔNG LÊN', 62, '#ff5a4a', 158]]);","const screenBad = () => (_bad ||= textTex(470, 310, '#07080c', [['KHÔNG LÊN', 62, '#ff5a4a', 158]]));")
rep("V > smash ? screenBad : null","V > smash ? screenBad() : null"); rep("pcAt(S, screenBad)","pcAt(S, screenBad())",0); rep("V > plugged ? screenOn : null","V > plugged ? screenOn() : null")
# thiệp "8 năm sau" v.v.
rep("hr: c(-1.5, 0.9, {","hr: c(-0.75, 0.15, {")
# phòng sếp
rep("""  boss: c(0.5, -0.2, { mood: 'flat', aL: 40""","""  boss: c(0.55, -0.2, { mood: 'flat', aL: 40""")
rep("hr: c(-0.9, 1.45, {","hr: c(-0.6, 1.6, {")
rep("hr: c(-0.8, 1.2, {","hr: c(-0.8, 1.65, {"); rep("CLOSE(-0.8, 1.45, 1.2, 2.9, -16), CLOSE(-0.8, 1.45, 1.2, 2.5, -10)","CLOSE(-0.8, 1.45, 1.6, 2.9, -16), CLOSE(-0.8, 1.45, 1.6, 2.5, -10)")
# tiệm nhẫn
rep("hr: c(-1.05, 0.6, {","hr: c(-0.8, 0.6, {"); rep("bg: c(0.75, 0.1, { mood: V > wd('c1', 3)","bg: c(0.7, 0.1, { mood: V > wd('c1', 3)")
rep("hr: c(-0.9, 0.5, { mood: 'smug', ...POINT, talk","hr: c(-0.65, 0.5, { mood: 'smug', ...POINT, talk")
rep("[-8, 7.4, 0.9, -0.15, 1.15, 0.2, 48], [4, 6.9, 0.8, -0.15, 1.15, 0.2, 48]","[-8, 9.0, 1.0, -0.12, 1.15, 0.2, 48], [4, 8.4, 0.9, -0.12, 1.15, 0.2, 48]")
rep("for (let i = 0; i < 3; i++) place(S, 'crate' + i, -0.1 + sin(V * 7 + i) * 0.05 * i, 1.75 + lift * 0.55 + i * 0.52","for (let i = 0; i < 2; i++) place(S, 'crate' + i, -0.1 + sin(V * 7 + i) * 0.05 * i, 1.7 + lift * 0.4 + i * 0.5")
rep("[18, 7.8, 1.6, 0, 1.1, 0, 48], [4, 7.0, 1.2, 0, 1.15, 0, 46]","[18, 9.0, 1.7, 0, 1.1, 0, 48], [4, 8.3, 1.3, 0, 1.15, 0, 46]")
rep("[-10, 8.0, 2.2, 0, 1.2, -0.3, 48], [6, 7.2, 1.6, 0, 1.3, -0.3, 46]","[-10, 9.4, 2.3, 0, 1.2, -0.3, 48], [6, 8.7, 1.7, 0, 1.3, -0.3, 46]")
rep("mark('ok', '✓', '#3f9f56', 0, 2.75, 0.2, 0.6)","mark('ok', '✓', '#3f9f56', 0, 2.42, 0.2, 0.55)")
rep("[-22, 7.8, 1.7, 0, 1.2, 0, 48], [2, 7.0, 1.0, 0, 1.3, 0, 46]","[-22, 9.2, 1.8, 0, 1.2, 0, 48], [2, 8.6, 1.1, 0, 1.3, 0, 46]")
# chân dung nâng lên khỏi phụ đề
rep("{ s: 0.98, y: 0.68, noShadow: true }","{ s: 0.98, y: 1.05, noShadow: true }")
rep("place(S, 'portrait', 0, 2.05, -0.9","place(S, 'portrait', 0, 2.42, -0.9"); rep("place(S, 'cross', 0, 2.1, 0.2","place(S, 'cross', 0, 2.45, 0.2")
rep("[8, 5.6, 0.6, 0, 1.7, -0.4, 46], [-4, 5.0, 0.4, 0, 1.75, -0.5, 44]","[8, 5.8, 0.6, 0, 1.85, -0.4, 46], [-4, 5.3, 0.4, 0, 1.9, -0.5, 44]")
# phòng sếp: Sa Tăng vào trong khung
rep("st: c(-1.0, 1.5, { mood: 'happy', aR: 150","st: c(-0.6, 1.5, { mood: 'happy', aR: 150"); rep("boss: c(0.65, -0.1,","boss: c(0.55, -0.1,")
rep("st: c(-0.75, 1.4,","st: c(-0.5, 1.4,")
rep("boss: c(-0.35, 0.25, { mood: V > plop","boss: c(-0.15, 0.25, { mood: V > plop")
rep("hr: c(-0.55, 0.45, { mood: V > wd('i1', 4)","hr: c(-0.35, 0.45, { mood: V > wd('i1', 4)")
rep("CLOSE(0.1, 1.4, 0.6, 3.6, -14), CLOSE(0.2, 1.4, 0.6, 3.2, -8)","CLOSE(0.15, 1.35, 0.6, 4.6, -12), CLOSE(0.2, 1.35, 0.6, 4.2, -6)")
open('story6.js','w').write(s)
m=open('mk_scene6.py').read()
# bỏ lưng ghế đen trong phòng phỏng vấn
m=m.replace("o.s.children.find((x) => x.isGroup).position.z = 0.9;","o.s.children.find((x) => x.isGroup).position.z = 0.9;\\n    o.s.children.forEach((x) => { const q = x.geometry && x.geometry.parameters; if (q && q.width === 1.2 && q.height === 1.7) x.visible = false; });")
open('mk_scene6.py','w').write(m)
