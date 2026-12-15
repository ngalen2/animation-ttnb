"""Dựng video C01-C08 từ đầu đến file ghép cuối.
  python build.py              chạy hết (đang dở thì chạy lại sẽ làm tiếp)
  python build.py check        chạy thử nhanh: mốc thời gian, âm thanh, mỗi đoạn 1 khung hình
  python build.py --fresh      xoá khung hình cũ rồi dựng lại (dùng sau khi sửa cảnh hoặc nhân vật)
  python build.py --jobs 1     dựng từng đoạn một (máy yếu)
"""
import os, sys, subprocess, shutil, time, argparse
from concurrent.futures import ThreadPoolExecutor

if os.environ.get('PYTHONUTF8') != '1':      # Windows: đọc/ghi tiếng Việt đúng bảng mã
    os.environ['PYTHONUTF8'] = '1'
    sys.exit(subprocess.call([sys.executable] + sys.argv))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable
# tên đoạn, thư mục khung hình, số khung, lệnh, biến môi trường
PARTS = [
    ('C01',     'frames_c1',   792,  ['render_c1.py', 'f', '0', '792', '1'], {'PORT': '8766'}),
    ('C02',     'frames_c2',   974,  ['render_c2.py', 'f', '0', '974', '1'], {'PORT': '8767'}),
    ('C03-C06', 'frames_a',    3629, ['render_rest.py', 'frames', '3629'],   {'PART': 'a', 'PORT': '8950'}),
    ('C07',     'frames_toc2', 799,  ['render_rest.py', 'frames', '799'],    {'PART': 'toc', 'PAGE': 'index_toc.html', 'OUT': 'toc2', 'PORT': '8951'}),
    ('C08',     'frames_b',    1027, ['render_rest.py', 'frames', '1027'],   {'PART': 'b', 'PORT': '8952'}),
]

def run(cmd, **kw):
    print('>', ' '.join(os.path.basename(c) for c in cmd), flush=True)
    subprocess.run(cmd, check=True, **kw)

def count(d):
    return len([f for f in os.listdir(d) if f.endswith('.jpg')]) if os.path.isdir(d) else 0

def check_tools():
    miss = [t for t in ('node', 'npm', 'ffmpeg', 'ffprobe') if not shutil.which(t)]
    for m in ('numpy', 'scipy', 'playwright'):
        try: __import__(m)
        except ImportError: miss.append('python: ' + m)
    if miss: sys.exit('Thiếu: ' + ', '.join(miss) + '. Xem mục "Cài một lần" trong README.md')

def render(part, quick):
    name, d, n, cmd, env = part
    e = dict(os.environ, **env)
    if quick: e['BUDGET'] = '0'
    stuck = 0
    while count(d) < n:
        before = count(d)
        r = subprocess.run([PY] + cmd, env=e, capture_output=True, text=True, encoding='utf-8', errors='replace')
        now = count(d)
        errs = [l for l in r.stdout.splitlines() if l.startswith(('JS:', 'ERR'))]
        print(f'{name}: {now}/{n} khung', flush=True)
        stuck = stuck + 1 if now == before else 0
        if stuck >= 2 or (quick and now == 0):
            raise SystemExit(f'{name}: không dựng được khung nào.\n' + '\n'.join(errs) + '\n' + r.stderr[-2000:])
        if quick: break

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', nargs='?', default='all', choices=['all', 'check'])
    ap.add_argument('--fresh', action='store_true')
    ap.add_argument('--jobs', type=int, default=2 if (os.cpu_count() or 1) >= 2 else 1)
    a = ap.parse_args(); quick = a.mode == 'check'; t0 = time.time()
    check_tools()
    if a.fresh:
        for p in PARTS: shutil.rmtree(p[1], ignore_errors=True)
    print('== 1. Thư viện')
    if not os.path.isdir('node_modules/three'):
        run([shutil.which('npm'), 'ci', '--ignore-scripts'])
    print('== 2. Giải nén giọng đọc và nền tiếng động')
    for n in ('voice', 'sfx'):
        if not os.path.exists(f'full/{n}.flac'): continue      # giọng đã có sẵn dạng wav
        run(['ffmpeg', '-v', 'error', '-y', '-i', f'full/{n}.flac', f'full/{n}.wav'])
    print('== 3. Mốc thời gian (khớp hình với giọng)')
    for d in ('c1', 'c2', 'toc', 'rest'): os.makedirs(d, exist_ok=True)
    for f in ('mk_c1_tl.py', 'mk_c2_tl.py', 'mk_rest_tl.py'):
        run([PY, f], stdout=subprocess.DEVNULL)
    print('== 4. Âm thanh từng đoạn')
    for c in (['audio_c1.py'], ['audio_c2.py'], ['audio_toc.py'], ['audio_rest.py', 'a'], ['audio_rest.py', 'b']):
        run([PY] + c, stdout=subprocess.DEVNULL)
    print('== 5. Dựng hình (lâu nhất)')
    with ThreadPoolExecutor(max(1, a.jobs)) as ex:
        list(ex.map(lambda p: render(p, quick), PARTS))
    if quick:
        print(f'CHẠY THỬ XONG sau {int(time.time() - t0)} giây. Chạy "python build.py" để dựng cả video.'); return
    print('== 6. Ghép C01-C08')
    run([PY, 'join_full.py'])
    print(f'XONG sau {int((time.time() - t0) / 60)} phút: output/C01-C08.mp4')

if __name__ == '__main__':
    main()
