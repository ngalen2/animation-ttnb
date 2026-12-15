import os, sys, base64, threading, functools, time, json, http.server
from playwright.sync_api import sync_playwright
FPS=24; P=os.environ.get('PART','a'); SC=os.environ.get('PAGE',f'index_rest.html?p={P}'); OUT=os.environ.get('OUT',P)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
# Windows hay trả sai kiểu file .js làm trình duyệt không chạy module
Q.extensions_map={**Q.extensions_map,'.js':'text/javascript','.mjs':'text/javascript'}
PORT=int(os.environ.get('PORT','8950'))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(f'http://127.0.0.1:{PORT}/{SC}')
    try:
        pg.wait_for_function('window.frame!==undefined',timeout=90000); pg.evaluate('window.ready')
        def get(t):
            try: return base64.b64decode(pg.evaluate(f'window.frame({t})').split(',')[1])
            except Exception as ex: print('ERR at',t,str(ex)[:300]); print(pg.evaluate('window.__st||""')); raise
        t0=time.time()
        if sys.argv[1]=='mid':
            d=f'st_{OUT}'; os.makedirs(d,exist_ok=True)
            for i,(k,(a,z)) in enumerate(pg.evaluate('window.SHOTS()')):
                if len(sys.argv)>2 and k not in sys.argv[2:]: continue
                open(f'{d}/{i:03d}_{k}.jpg','wb').write(get(round(a+(z-a)*0.75,3)))
                if time.time()-t0>520: print('stop',k); break
        else:
            d=f'frames_{OUT}'; os.makedirs(d,exist_ok=True); n=0
            for f in range(0,int(sys.argv[2])):
                fn=f'{d}/{f:05d}.jpg'
                if os.path.exists(fn): continue
                x=get(f/FPS); open(fn+'.tmp','wb').write(x); os.replace(fn+'.tmp',fn); n+=1
                if time.time()-t0>float(os.environ.get('BUDGET','500')): break
            print('rendered',n,'in',round(time.time()-t0,1))
    finally:
        for e in errs[:6]: print('JS:',e[:300])
        b.close()
