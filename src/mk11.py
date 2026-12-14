s=open('sheet10.py').read()
s=s.replace("sheet10.html","sheet11.html").replace("8773","8774")
a=s.index("const ref=refSeeds"); b=s.index("await document.fonts.ready")
s=s[:a]+'''const ref=refSeeds(old({kind:'st',mood:'worry'}));
const svg=(v)=>`<svg width="640" height="900" viewBox="-20 20 440 600">${handDraw(person({kind:'st',mood:'worry',beard:v}),ref)}</svg>`;
document.getElementById('o').innerHTML=`<div class=g><figure>${svg(1)}<div>Sa Tăng D: râu dài vừa</div></figure><figure>${svg(2)}<div>Sa Tăng E: râu dài chạm đai</div></figure></div>`;
'''+s[b:]
s=s.replace("HR ao trang logo VCB.jpg","Sa Tang rau dai.jpg")
open('sheet11.py','w').write(s)
