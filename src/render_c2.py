import os, sys, base64, threading, functools, time, json, http.server
from playwright.sync_api import sync_playwright
FPS=24
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
# Windows hay trả sai kiểu file .js làm trình duyệt không chạy module
Q.extensions_map={**Q.extensions_map,'.js':'text/javascript','.mjs':'text/javascript'}
PORT=int(os.environ.get('PORT','8766'))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    errs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{PORT}/index_c2.html')
    try:
        pg.wait_for_function('window.frame!==undefined',timeout=90000); pg.evaluate('window.ready')
        def get(t):
            try: return base64.b64decode(pg.evaluate(f'window.frame({t})').split(',')[1])
            except Exception as ex:
                print('ERR at',t,str(ex)[:600]); print(pg.evaluate('window.__st||""')); raise
        t0=time.time()
        if sys.argv[1]=='shots':
            S=pg.evaluate('window.SHOTS()'); json.dump(S,open('full/shots.json','w')); print(len(S))
        elif sys.argv[1]=='stills':
            os.makedirs('stills_c2b',exist_ok=True)
            budget=float(os.environ.get('BUDGET','540'))
            for t in sys.argv[2:]:
                fn=f'stills_c2b/{int(float(t)*100):06d}.jpg'
                if os.path.exists(fn) and not os.environ.get('FORCE'): continue
                open(fn,'wb').write(get(float(t)))
                if time.time()-t0>budget: print('stop at',t); break
            print('done',round(time.time()-t0,1))
        else:
            a,z,step=int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
            os.makedirs('frames_c2',exist_ok=True); budget=float(os.environ.get('BUDGET','560')); n=0; time.sleep(0)
            for f in range(a,z,step):
                fn=f'frames_c2/{f:05d}.jpg'
                if os.path.exists(fn): continue
                d=get(f/FPS); open(fn+'.tmp','wb').write(d); os.replace(fn+'.tmp',fn); n+=1
                if time.time()-t0>budget: break
            print('rendered',n,'in',round(time.time()-t0,1))
    finally:
        for e in errs[:8]: print('JS:',e[:400])
        b.close()
