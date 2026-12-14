import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8782),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet18.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1800px;background:#e9e2d4;font:800 40px BVP,sans-serif;color:#1d1b22;text-align:center}
.g{display:grid;grid-template-columns:600px 600px 600px!important;grid-template-columns:800px 800px;padding:30px 0}figure{margin:0}svg{display:block;margin:0 auto 10px}</style><div id=o></div>
<script type=module>
import {person} from './chars_next.js';
import {horse1} from './horse2.js';
import {handDraw,refSeeds} from './hand.js';
const fig=(inner,ref,name,vb="-70 -30 540 640")=>`<figure><svg width="540" height="600" viewBox="${vb}">${handDraw(inner,refSeeds(ref))}</svg><div>${name}</div></figure>`;
const man=(k,m,n)=>{const a=person({kind:k,mood:m}); return fig(a,a,n)};
const h=horse1({mood:'smug'});
document.getElementById('o').innerHTML=`<div class=g>${man('hr','flat','Bạn (HR)')}${man('dt','calm','Đường Tăng')}${man('mon','flat','Yêu quái (vai phụ)')}</div>`;
document.getElementById('o').innerHTML=`<div class=g>${man('hr','flat','Bạn (HR)')}${man('dt','calm','Đường Tăng')}${man('nk','smug','Ngộ Không')}${man('bg','happy','Bát Giới')}${man('st','worry','Sa Tăng')}${fig(h,h,'Con ngựa',"-140 -60 700 690")}</div>`;
await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1800,'height':600})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8782/sheet18.html')
    try: pg.wait_for_function('window.ok===true',timeout=30000)
    except Exception: print(errs); raise
    pg.wait_for_timeout(500)
    pg.screenshot(path='/home/claude/out/Bo nhan vat chot.jpg',type='jpeg',quality=94,full_page=True); b.close()
