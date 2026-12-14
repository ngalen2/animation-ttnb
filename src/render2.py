import os, sys, base64, subprocess, threading, functools, time, http.server
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(Q,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    errs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8765/'+os.environ.get('PAGE','index.html')); 
    try:
        pg.wait_for_function('window.frame!==undefined',timeout=60000); pg.evaluate('window.ready')
        get=lambda t: base64.b64decode(pg.evaluate(f'window.frame({t})').split(',')[1])
        t0=time.time()
        if sys.argv[1]=='stills':
            for i,t in enumerate(sys.argv[2:]):
                open(f'st_{i:02d}.jpg','wb').write(get(float(t))); print(t, round(time.time()-t0,1),flush=True)
        else:
            a,z=int(sys.argv[2]),int(sys.argv[3])
            os.makedirs(os.environ.get('OUT','frames'),exist_ok=True)
            for f in range(a,z):
                open(os.environ.get('OUT','frames')+f'/{f:04d}.jpg','wb').write(get(f/30))
                if f%60==0: print(f, round(time.time()-t0,1),flush=True)
            print('done',time.time()-t0)
    finally:
        for e in errs[:8]: print('JS:',e[:300])
        b.close()
