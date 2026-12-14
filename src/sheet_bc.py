import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8797),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet_bc.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:2880px;background:#e9e2d4;font:800 40px BVP,sans-serif;color:#1d1b22;text-align:center}
table{border-collapse:collapse;table-layout:fixed;width:2880px}th{height:90px;font-size:42px}td{height:400px;padding:0;vertical-align:middle}
tr+tr td{border-top:4px dashed #bcae90}.n{font-size:38px}svg{display:block;margin:auto}h2{margin:0;padding:30px 0 0;border-top:4px dashed #bcae90;font-size:48px}.hg{display:grid;grid-template-columns:repeat(4,720px);padding-bottom:30px}figure{margin:0}</style><div id=o></div>
<script type=module>
import {person} from './chars_full.js';
import {horse1 as horse} from './horse_full.js';
import {handDraw,refSeeds} from './hand.js';
const E=[
 ['Tỉnh bơ',{mood:'flat'}],
 ['Vui',{mood:'grin',aL:105,aR:105,eL:35,eR:35,emote:['sparkle'],et:0.12}],
 ['Đểu',{mood:'smug',aL:58,eL:-100,aR:58,eR:-100}],
 ['Sốc',{mood:'shock',aL:80,aR:80,eL:45,eR:45,emote:['!']}],
 ['Sợ',{mood:'scared',aL:6,aR:6,eL:4,eR:4,tilt:-6,emote:['sweat'],et:0.4}],
 ['Giận',{mood:'rage',aL:50,aR:50,eL:95,eR:95,emote:['vein'],et:0.1}],
 ['Khóc',{mood:'cry',aL:12,aR:12,eL:6,eR:6,tilt:5,et:0.2}],
 ['Mê tít',{mood:'sparkle',aL:32,aR:32,eL:-125,eR:-125,emote:['heart'],et:0.55}]];
const C=[['hr','Bạn (HR)','flat'],['dt','Đường Tăng','calm'],['nk','Ngộ Không','smug'],['bg','Bát Giới','happy'],['st','Sa Tăng','worry'],['bride','Cô dâu','happy'],['thien','Sếp Thiện','warm'],['horse','Con ngựa',null]];
const svg=(vb,s)=>`<svg width="330" height="396" viewBox="${vb}">${s}</svg>`;
let h='<table><colgroup><col style="width:240px">'+'<col style="width:330px">'.repeat(8)+'</colgroup><tr><th></th>'+E.map(e=>`<th>${e[0]}</th>`).join('')+'</tr>';
for(const [k,name,base] of C.slice(0,7)){
  const ref=refSeeds(k==='horse'?horse({}):person({kind:k,mood:base}));
  h+=`<tr><td class=n>${name}</td>`+E.map(([label,p])=>{
    const q={kind:k,...p}; if(k==='bg'&&p.mood==='shock') q.talk=0.9;
    return '<td>'+svg('-45 -60 490 660',handDraw(person(q),ref))+'</td>';}).join('')+'</tr>';
}
const href=refSeeds(horse({}));
const HM=[['Tỉnh bơ',{mood:'flat'}],['Vui',{mood:'grin',emote:['sparkle'],et:0.12}],['Đểu',{mood:'smug'}],['Bình thường',{}]];
const hc=HM.map(([label,p])=>`<figure><svg width="720" height="560" viewBox="-140 -60 700 690">${handDraw(horse(p),href)}</svg><figcaption>${label}</figcaption></figure>`).join('');
document.getElementById('o').innerHTML=h+'</table><h2>Con ngựa</h2><div class=hg>'+hc+'</div>'; await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':2880,'height':900})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8797/sheet_bc.html')
    try: pg.wait_for_function('window.ok===true',timeout=60000)
    except Exception: print(errs); raise
    pg.screenshot(path='/home/claude/out/Bieu cam bo chot.jpg',type='jpeg',quality=92,full_page=True); b.close()
