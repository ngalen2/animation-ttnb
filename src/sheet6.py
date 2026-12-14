import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8769),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet6.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1800px;background:#e9e2d4;font:800 40px BVP,sans-serif;color:#1d1b22;text-align:center}
.g{display:grid;grid-template-columns:repeat(3,600px);padding:20px 0}figure{margin:0}small{display:block;font-size:28px;color:#6d6455}
.r{border-top:4px dashed #bcae90}</style><div id=o></div>
<script type=module>
import {person} from './chars.js';
import {handDraw} from './hand.js';
import {horseA,horseB,horseC} from './horse_new.js';
const svg=(vb,w,h,s)=>`<svg width="${w}" height="${h}" viewBox="${vb}">${s}</svg>`;
const V=[[horseA,'Mẫu 1','Bốn chân, mặt nhìn thẳng'],[horseB,'Mẫu 2','Ứng viên cầm hồ sơ sạch'],[horseC,'Mẫu 3','Nhìn nghiêng, mặt dài']];
const row=(p,w,h,names)=>'<div class=g>'+V.map(([f,n,d])=>`<figure>${svg('-110 -10 660 620',w,h,handDraw(f(p)))}${names?`<div>${n}<small>${d}</small></div>`:''}</figure>`).join('')+'</div>';
let html=row({mood:'smug'},590,560,true)+'<div class=r></div>'+row({mood:'grin',sparkle:true,t:0.1},460,430,false);
document.getElementById('o').innerHTML=html; await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1800,'height':600})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8769/sheet6.html')
    try: pg.wait_for_function('window.ok===true',timeout=30000)
    except Exception: print(errs); raise
    pg.screenshot(path='/home/claude/out/Ngua moi 3 mau.jpg',type='jpeg',quality=93,full_page=True); b.close()
