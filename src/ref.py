import os, threading, functools, http.server
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
os.makedirs('/home/claude/out',exist_ok=True)
FB='node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff'
def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        return ImageFont.truetype(f,sz)
# bảng cảnh: lấy khung đã dựng
shots=[(0.9,'1. Phòng HR'),(2.5,'2. Bốn ứng viên'),(4.7,'3. Đường Tăng'),(7.2,'4. Ngộ Không'),(10.9,'5. Bát Giới'),(13.5,'6. Sa Tăng'),(14.3,'7. Rơi xuống trần'),(15.9,'8. Con ngựa')]
W,H,P,L=450,800,24,64
img=Image.new('RGB',(4*W+5*P,2*(H+L)+3*P),(18,20,26))
d=ImageDraw.Draw(img)
for i,(t,name) in enumerate(shots):
    fr=Image.open(f'frames/{min(int(t*30),len(os.listdir("frames"))-1):04d}.jpg').resize((W,H),Image.LANCZOS)
    x=P+(i%4)*(W+P); y=P+(i//4)*(H+L+P)
    d.text((x,y+12),f'{name}  ·  {t:g}s',font=font(30),fill=(255,255,255))
    img.paste(fr,(x,y+L))
img.save('/home/claude/out/Bang canh tham khao.jpg',quality=90)
# bảng nhân vật
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('ref.html','w').write('''<!doctype html><meta charset=utf-8><style>body{margin:0;width:1920px;background:#e9e2d4;font:800 38px sans-serif;color:#1d1b22}
#g{display:grid;grid-template-columns:repeat(3,640px)}figure{margin:0;height:640px;text-align:center}svg{width:520px;height:560px}</style><div id=g></div>
<script type=module>
import {person,horse,wrap} from './chars.js';
const L=[['HR',person({kind:'hr',mood:'flat'}),'Bạn (HR)'],['dt',person({kind:'dt',mood:'calm'}),'Đường Tăng'],['nk',person({kind:'nk',mood:'smug'}),'Ngộ Không'],['bg',person({kind:'bg',mood:'happy'}),'Bát Giới'],['st',person({kind:'st',mood:'worry'}),'Sa Tăng'],['h',horse({walk:0}),'Con ngựa']];
document.getElementById('g').innerHTML=L.map(([k,s,n])=>`<figure>${s.startsWith('<svg')?s:wrap(s,520,560)}<figcaption>${n}</figcaption></figure>`).join('');
window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1920,'height':1280})
    pg.goto('http://127.0.0.1:8766/ref.html'); pg.wait_for_function('window.ok===true',timeout=30000)
    pg.screenshot(path='/home/claude/out/Bang nhan vat.jpg',type='jpeg',quality=90,full_page=True); b.close()
