import json,subprocess,sys,numpy as np,wave
from scipy.signal import butter,sosfilt
SR=48000; P=sys.argv[1]
TL=json.load(open(f'rest/{P}.json')); SHT=TL['shots']; DUR=TL['dur']; N=int(DUR*SR)
rng=np.random.default_rng(11)
def load(path):
    r=subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True)
    return np.frombuffer(r.stdout,np.float32).copy()
def add(buf,x,t,v=1.0):
    i=int(round(t*SR))
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*v
T=lambda d: np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
env=lambda t,a,d: np.minimum(1,t/a)*np.exp(-t/d)
def marimba(m,d=0.35): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*22))*env(t,0.003,0.13)
def pluck(m,d=0.4): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.45*np.sin(4*np.pi*f*t)*np.exp(-t*9))*env(t,0.006,0.16)
def bell(m,d=1.4): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*8))*env(t,0.002,0.28)
def kick(): t=T(0.22); return np.sin(2*np.pi*(52*t+34*(1-np.exp(-t*38))/38*2.4))*env(t,0.001,0.07)
def norm(x,p=0.8): return (x/max(1e-6,np.abs(x).max())*p).astype(np.float32)
S={n:norm(load(f'sfx/{n}.wav')) for n in ['ding','pop','vut','boing']}
v=load('full/voice.wav'); voice=np.zeros(N,np.float32)
for c in TL['cuts']:
    seg=v[int(c['src0']*SR):int(c['src1']*SR)].copy(); f=int(0.008*SR)
    seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); add(voice,seg,c['dst'])
voice*=0.9/max(1e-6,np.abs(voice).max())
old=load('full/sfx.wav'); sfx=np.zeros(N,np.float32); music=np.zeros(N,np.float32)
codes=list(SHT)
SL={'S037','S038','S039','S040','S041','S042','S043','S052','S053','S054','S055','S056','S057','S066','S067','S068','S069','S070','S077','S078','S079','S080','S081'}
SC={'S050A','S062A'}
for code in codes:
    a,b=SHT[code]
    if code in TL['maps']:   # hiệu ứng lấy từ đúng đoạn cảnh cũ
        oa,ob=TL['maps'][code][0][1],TL['maps'][code][-1][1]
        seg=old[int(oa*SR):int((oa+min(b-a,ob-oa))*SR)].copy(); f=int(0.03*SR)
        if len(seg)>2*f: seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); add(sfx,seg,a,1.0)
        t=a; i=0; mel=[72,76,79,76,72,79,81,79]
        while t<b-0.05: add(music,marimba(mel[i%8]).astype(np.float32),t,0.22); t+=0.26; i+=1
    elif code.startswith('T'):
        add(music,bell(84).astype(np.float32),a+0.25,0.55); add(music,bell(91).astype(np.float32),a+0.3,0.25); add(sfx,S['vut'],a+0.05,0.35)
    elif code in SC:
        add(music,bell(108).astype(np.float32),a+0.05,0.45); add(sfx,S['ding'],a+0.05,0.35)
    elif code in SL:
        add(sfx,S['pop'],a+0.12,0.4); add(sfx,S['pop'],a+(b-a)*0.45,0.25)
        t=a+0.05; i=0; mel=[72,76,79,76,74,77,81,77]
        while t<b-0.05:
            add(music,pluck(mel[i%8]).astype(np.float32),t,0.26)
            if i%2==0: add(music,kick().astype(np.float32),t,0.08)
            t+=0.3; i+=1
    if code in ('S043','S057','S070','S080'): add(sfx,S['ding'],max(a,b-1.3),0.45)
win=int(0.05*SR); cs=np.cumsum(np.r_[0,voice.astype(np.float64)**2]); e=np.sqrt(np.maximum(0,cs[win:]-cs[:-win])/win); e=np.pad(e,(win//2,N-len(e)-win//2))
k=int(0.3*SR); cg=np.cumsum(np.r_[0,(e>0.015).astype(np.float64)]); g=(cg[k:]-cg[:-k])/k; g=np.pad(g,(k//2,N-len(g)-k//2)); g=np.clip(g*2.2,0,1)
mg=(0.26-0.14*g)*2.6
if P=='b' and 'S109' in SHT: mg[int(SHT['S109'][0]*SR):]*=0.3
mg[-int(0.2*SR):]*=np.linspace(1,0,int(0.2*SR))
mix=voice*0.95+music*mg+sfx*0.5
mix=np.tanh(mix*0.95)/0.95*0.98
with wave.open(f'rest/{P}.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
print(P,DUR,round(float(np.abs(mix).max()),3))
