import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8772),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet9.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1800px;background:#e9e2d4;font:800 40px BVP,sans-serif;color:#1d1b22;text-align:center}
.g{display:grid;grid-template-columns:repeat(3,600px);padding:24px 0}figure{margin:0}svg{display:block;margin:auto}small{display:block;font-size:28px;color:#6d6455}
h2{margin:0;padding-top:24px;font-size:46px}.r{border-top:4px dashed #bcae90}</style><div id=o></div>
<script type=module>
import {person} from './chars.js';
import {handDraw,refSeeds} from './hand.js';
import {horse1,horse2,horse3} from './horse2.js';
const svg=(vb,w,h,s)=>`<svg width="${w}" height="${h}" viewBox="${vb}">${s}</svg>`;
const fig=(body,n,d)=>`<figure>${body}<div>${n}<small>${d}</small></div></figure>`;
const ref=refSeeds(person({kind:'st',mood:'worry'}));
const S=[[1,'Sa Tăng A','Râu quai nón ôm cằm'],[2,'Sa Tăng B','Ria vểnh, chòm râu cằm'],[3,'Sa Tăng C','Râu rậm, chừa miệng']];
const N=[[horse1,'Ngựa 1','Nhìn nghiêng, chững chạc'],[horse2,'Ngựa 2','Ngồi ngay ngắn'],[horse3,'Ngựa 3','Đứng, quay đầu nhìn']];
document.getElementById('o').innerHTML='<h2>Sa Tăng</h2><div class=g>'+S.map(([v,n,d])=>fig(svg('-30 20 460 600',560,730,handDraw(person({kind:'st',mood:'worry',beard:v}),ref)),n,d)).join('')+'</div><div class=r></div><h2>Con ngựa</h2><div class=g>'+N.map(([f,n,d])=>fig(svg('-120 -10 690 610',590,522,handDraw(f())),n,d)).join('')+'</div>';
await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1800,'height':600})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8772/sheet9.html')
    try: pg.wait_for_function('window.ok===true',timeout=30000)
    except Exception: print(errs); raise
    pg.screenshot(path='/home/claude/out/Mau goc Sa Tang va ngua.jpg',type='jpeg',quality=93,full_page=True); b.close()
