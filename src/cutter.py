"""Cắt voice sạch: tìm điểm cắt theo năng lượng thật của file giọng, không tin hoàn toàn mốc cuối từ."""
import numpy as np, subprocess, json
SR = 48000
_v = None
def voice():
    global _v
    if _v is None:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'full/voice.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        _v = np.frombuffer(r.stdout, np.float32).copy()
    return _v
def env(win=0.006):
    v = voice(); n = int(win * SR); c = np.concatenate([[0], np.cumsum(v.astype(np.float64) ** 2)])
    e = np.sqrt((c[n:] - c[:-n]) / n); return np.concatenate([e, np.zeros(n)])
_E = None
def E():
    global _E
    if _E is None: _E = env()
    return _E
def quiet_run(t0, t1, thr=0.012, need=0.03):
    """điểm đầu tiên trong [t0,t1] mà đủ `need` giây liên tục dưới ngưỡng; trả về giữa đoạn yên"""
    e = E(); i0, i1 = int(t0 * SR), int(t1 * SR); n = int(need * SR); run = 0
    for i in range(i0, min(i1, len(e))):
        run = run + 1 if e[i] < thr else 0
        if run >= n: return (i - n // 2) / SR
    return None
def onset(s0, prev_end, thr_q=0.012, thr_on=0.03, need=0.025):
    e = E(); n = int(need * SR); lo = int(max(0.05, s0 - 0.12) * SR); hi = int((s0 + 0.06) * SR)
    best = None; run = 0
    for i in range(lo, hi):
        if e[i] >= thr_on and run >= n and (best is None or abs(i / SR - s0) < abs(best - s0 * SR) / SR): best = i; run = 0
        run = run + 1 if e[i] < thr_q else (0 if e[i] >= thr_on else run)
    return None if best is None else best / SR
def edges(s0, e1, prev_end, next_start, lead=0.03, tail=0.02):
    e = E()
    on = onset(s0, prev_end)
    if on is not None: a = on - lead
    else:  # nói liền với từ trước: điểm nhỏ nhất quanh ranh giới
        i0, i1 = int(max(0, s0 - 0.06) * SR), int((s0 + 0.06) * SR); a = (i0 + int(np.argmin(e[i0:i1]))) / SR
    hi = (next_start + 0.05) if next_start is not None else e1 + 0.6
    q = quiet_run(e1 - 0.03, min(hi, e1 + 0.6))
    if q is not None: b = q + tail
    else:
        i0, i1 = int(max(0, e1 - 0.05) * SR), int(min(hi, e1 + 0.3) * SR); b = (i0 + int(np.argmin(e[i0:i1]))) / SR
    return max(0, a), b
