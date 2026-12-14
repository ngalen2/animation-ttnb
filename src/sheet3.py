import threading, functools, http.server
from playwright.sync_api import sync_playwright
H=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8767),functools.partial(H,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
open('sheet3.html','w').write('''<!doctype html><meta charset=utf-8>
<style>@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff2) format('woff2'),url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-800-normal.woff) format('woff')}
@font-face{font-family:BVP;font-weight:800;src:url(node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-800-normal.woff2) format('woff2')}
body{margin:0;width:1800px;font:800 30px BVP,sans-serif;color:#1d1a24;background:#ece3d0}
.row{display:flex;height:760px;border-bottom:4px dashed #bcae90;align-items:center}
.main{width:660px;text-align:center}.ex{width:380px;text-align:center}
h2{margin:0;font-size:46px}p{margin:0 0 4px;font-size:25px;color:#6a5f4c}</style><div id=g></div>
<script type=module>
import {person,horse,face,horseFace,EXPR} from './chars3.js';
const who=new URL(location).searchParams.get('who').split(',');
const T={hr:['Bạn (HR)','Đầu quả lê · kính lệch · nốt ruồi · tóc búi xù',['Soi hồ sơ','Cạn lời','Hoảng']],
dt:['Đường Tăng','Đầu trứng · tai phật dài · mũ lệch · nét mềm',['An nhiên','Rưng rưng','Cười bất lực']],
nk:['Ngộ Không','Má lông tua tủa · băng dán · răng khểnh · nét gắt',['Khinh khỉnh','Nổi điên','Cười đểu']],
bg:['Bát Giới','Đầu củ khoai · tai cụp tai vểnh · hạt cơm · nét dày run',['Sướng','Thèm thuồng','Mếu máo']],
st:['Sa Tăng','Mặt vuông · râu xồm · bọng mắt · nét thô',['Thật thà','Giật mình','Tủi thân']],
h:['Con ngựa','Mặt dài · bờm che trán · đốm mông · nét lười',['Chán đời','Nhai cỏ','Cười khẩy']]};
const svg=(vb,w,h,inner)=>`<svg width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`;
document.getElementById('g').innerHTML=who.map(k=>{
 const main=k==='h'?svg('-140 20 740 600',640,520,horse()):svg('-30 -30 460 630',480,570,person({kind:k}));
 const ex=EXPR[k].map((e,i)=>`<div class=ex>${k==='h'?svg('260 30 330 330',350,350,horseFace(e)):svg('-5 -5 410 410',370,370,face(k,e))}<div>${T[k][2][i]}</div></div>`).join('');
 return `<div class=row><div class=main><h2>${T[k][0]}</h2><p>${T[k][1]}</p>${main}</div>${ex}</div>`}).join('');
await document.fonts.ready; window.ok=true;
</script>''')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1800,'height':900})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    for i,who in enumerate(['hr,dt,nk','bg,st,h']):
        pg.goto(f'http://127.0.0.1:8767/sheet3.html?who={who}')
        try: pg.wait_for_function('window.ok===true',timeout=30000)
        except Exception: print(errs); raise
        pg.screenshot(path=f'/home/claude/out/Nhan vat ve tay {i+1}.jpg',type='jpeg',quality=92,full_page=True); print(i+1,'ok')
    b.close()
