import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8781),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet17.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1600px;background:#e9e2d4;font:800 40px BVP,sans-serif;color:#1d1b22;text-align:center}
.g{display:grid;grid-template-columns:800px 800px;padding:30px 0}figure{margin:0}svg{display:block;margin:0 auto 10px}</style><div id=o></div>
<script type=module>
import {person} from './chars_next.js';
import {handDraw,refSeeds} from './hand.js';
const svg=(k,m)=>`<svg width="720" height="880" viewBox="-20 -30 440 650">${handDraw(person({kind:k,mood:m}),refSeeds(person({kind:k,mood:m})))}</svg>`;
document.getElementById('o').innerHTML=`<div class=g><figure>${svg('hr','flat')}<div>Bạn (HR)</div></figure><figure>${svg('dt','calm')}<div>Đường Tăng đội mũ Phật</div></figure></div>`;
await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1600,'height':600})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8781/sheet17.html')
    try: pg.wait_for_function('window.ok===true',timeout=30000)
    except Exception: print(errs); raise
    pg.wait_for_timeout(500)
    pg.screenshot(path='/home/claude/out/HR va Duong Tang mu Phat.jpg',type='jpeg',quality=94,full_page=True); b.close()
