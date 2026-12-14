import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8770),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet7.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1800px;background:#e9e2d4;font:800 36px BVP,sans-serif;color:#1d1b22;text-align:center}
.g{display:grid;grid-template-columns:repeat(3,600px)}figure{margin:0;height:660px}
.c{display:grid;grid-template-columns:900px 900px;border-top:4px dashed #bcae90;padding:24px 0}h3{margin:6px 0;font-size:40px}</style><div id=o></div>
<script type=module>
import {person,horse} from './chars.js';
import {handDraw} from './hand.js';
import {horseB} from './horse_new.js';
const L=[[()=>person({kind:'hr',mood:'flat'}),'Bạn (HR)'],[()=>person({kind:'dt',mood:'calm'}),'Đường Tăng'],[()=>person({kind:'nk',mood:'smug'}),'Ngộ Không'],[()=>person({kind:'bg',mood:'happy'}),'Bát Giới'],[()=>person({kind:'st',mood:'worry'}),'Sa Tăng'],[()=>horseB({mood:'smug'}),'Con ngựa (mẫu 2)']];
const svg=(vb,w,h,s)=>`<svg width="${w}" height="${h}" viewBox="${vb}">${s}</svg>`;
const body=(i,s,w,h)=>i===5?svg('-30 -20 460 640',w,h,s):svg('-30 -20 460 640',w,h,s);
let html='<div class=g>'+L.map(([m,n],i)=>`<figure>${body(i,handDraw(m()),560,590)}<div>${n}</div></figure>`).join('')+'</div>';
document.getElementById('o').innerHTML=html; await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1800,'height':900})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8770/sheet7.html')
    try: pg.wait_for_function('window.ok===true',timeout=30000)
    except Exception: print(errs); raise
    pg.screenshot(path='/home/claude/out/Nhan vat co bom.jpg',type='jpeg',quality=93,full_page=True); b.close()
