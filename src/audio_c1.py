import json, subprocess, numpy as np, wave
from scipy.signal import butter, sosfilt
SR=48000
TL=json.load(open('c1/tl.json')); DUR=TL['dur']; N=int(DUR*SR)
BT={b['id']:b for b in TL['beats']}
wd=lambda i,k:TL['words'][i][k][1]
SHT=TL['shots']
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
def filt(x,kind,f): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
noise=lambda d: rng.standard_normal(int(d*SR)).astype(np.float32)
# giọng: cắt từ file voice đầy đủ theo mốc, đặt vào thời điểm mới
v=load('full/voice.wav'); voice=np.zeros(N,np.float32)
for c in TL['cuts']:
    seg=v[int(c['src0']*SR):int(c['src1']*SR)].copy(); f=int(0.008*SR)
    seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); add(voice,seg,c['dst'])
voice*=0.9/max(1e-6,np.abs(voice).max())
hz=lambda m:440*2**((m-69)/12)
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
def marimba(m,d=0.5): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*22))*env(t,0.003,0.13)
def pluck(m,d=0.42): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.45*np.sin(4*np.pi*f*t)*np.exp(-t*9)+0.2*np.sin(6*np.pi*f*t)*np.exp(-t*16))*env(t,0.006,0.16)
def bell(m,d=0.9): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*8))*env(t,0.002,0.25)
def pad(ms,d):
    t=T(d); x=sum(np.sin(2*np.pi*hz(m)*t)+0.6*np.sin(2*np.pi*hz(m)*1.004*t+1)+0.15*np.sin(4*np.pi*hz(m)*t) for m in ms)
    return x*np.minimum(1,t/0.35)*np.minimum(1,(d-t)/0.35)/len(ms)
def kick(): t=T(0.22); return np.sin(2*np.pi*(52*t+34*(1-np.exp(-t*38))/38*2.4))*env(t,0.001,0.07)
def shaker(): t=T(0.07); return filt(noise(0.07),'highpass',6500)*env(t,0.008,0.018)
def norm(x,p=0.8): return (x/max(1e-6,np.abs(x).max())*p).astype(np.float32)
S={n:norm(load(f'sfx/{n}.wav')) for n in ['boing','ding','pop','truot-len','wah-wah','vut','xe-giay','tuyt','va','tich-tac','vo-kinh','roi','kaching','splash']}
def whoosh(d=0.32):
    n=noise(d); t=T(d); out=np.zeros_like(n)
    for k,(lo,hi) in enumerate([(300,900),(900,2200),(2200,5000)]): out+=filt(n,'bandpass',[lo,hi])*np.exp(-((t/d-0.3-k*0.2)/0.16)**2)
    return norm(out*np.sin(np.pi*t/d))
def stamp(): t=T(0.3); return norm(np.sin(2*np.pi*(70*t+60*(1-np.exp(-t*30))/30))*env(t,0.001,0.08)+0.6*filt(noise(0.3),'lowpass',2500)*env(t,0.001,0.03))
def scratch(): d=0.22; t=T(d); return norm(filt(noise(d),'bandpass',[2000,5000])*np.sin(np.pi*t/d))
def zip_(d=0.18): t=T(d); return norm(filt(noise(d),'bandpass',[2500,8000])*np.sin(np.pi*t/d)**0.6)
def wind(d): t=T(d); n=filt(noise(d),'bandpass',[250,1400]); return norm(n*np.minimum(1,t/0.4)*np.minimum(1,(d-t)/0.5)*(0.7+0.3*np.sin(2*np.pi*0.9*t)))
S.update(whoosh=whoosh(),stamp=stamp(),scratch=scratch(),zip=zip_())
sfx=np.zeros(N,np.float32); music=np.zeros(N,np.float32)
E=lambda n,t,v=0.5: add(sfx,S[n],t,v)
def pitched(n,semi,t,v):
    x=S[n]; r=2**(semi/12); add(sfx,np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x).astype(np.float32),t,v)
M=lambda x,t,v=1.0: add(music,x.astype(np.float32),t,v)
a=lambda id:SHT[id][0]; b=lambda id:SHT[id][1]

def thud(f0=95,d=0.32): t=T(d); return norm((np.sin(2*np.pi*(f0*t-60*(1-np.exp(-t*20))/20))*env(t,0.002,0.09)+0.5*filt(noise(d),'lowpass',900)*env(t,0.001,0.04)),0.95)
def crash(d=0.9): t=T(d); return norm(filt(noise(d),'bandpass',[400,6000])*env(t,0.002,0.25)+0.7*np.sin(2*np.pi*(70*t))*env(t,0.002,0.12),0.95)
def click(f=2400,d=0.05): t=T(d); return norm(filt(noise(d),'bandpass',[f*0.7,f*1.4])*env(t,0.001,0.012),0.9)
def munch(): d=0.09; t=T(d); return norm(filt(noise(d),'lowpass',1800)*np.sin(np.pi*t/d)**1.5,0.8)
def neigh(d=0.75):
    t=T(d); f=520+330*np.sin(np.pi*np.minimum(1,t/0.5))*(1-0.4*t/d)+22*np.sin(2*np.pi*28*t)
    ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(h*ph)/h for h in range(1,7))
    return norm(filt(x,'lowpass',3200)*np.minimum(1,t/0.05)*np.minimum(1,(d-t)/0.15),0.9)
def violin(m,d):
    t=T(d); f=hz(m)*(1+0.011*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/0.35)); ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(h*ph)/h for h in range(1,9)); return norm(filt(x,'lowpass',3600)*np.minimum(1,t/0.09)*np.minimum(1,(d-t)/0.12),0.8)
# ---- S001: 3 tiếng BỊCH, cỏ phựt
for d in [0.4,0.8,1.2]: add(sfx,thud(),a('S001')+d-0.02,0.95)
E('tuyt',a('S001')+1.7,0.35)
# ---- nhạc nền vui từ S002 tới S013
plans=[('S002',[72,76,79,76,74,77,81,77],0.25,1.0,'m'),('S003',[72,76,79,76,74,77,81,77],0.25,1.0,'m'),
 ('S004',[57,60,64,60,57,59,62,59],0.32,0.8,'p'),('S005',[72,79,76,79,74,81,77,81],0.2,1.0,'m'),('S006',[72,79,76,79,74,81,77,81],0.2,0.9,'m'),
 ('S007',[72,74,76,74,72,79,76,74],0.25,1.0,'m'),('S008',[76,79,83,79],0.5,0.5,'p'),('S009',[83,79,76,72],0.45,0.5,'p'),
 ('S010',[67,71,74,71,67,69,72,69],0.3,0.9,'p'),('S011',[72,76,79,84],0.3,0.9,'m'),('S012',[72,74,76,79],0.3,0.6,'m'),('S013',[60,64,67,64],0.5,0.8,'p')]
for sid,mel,step,gn,kind in plans:
    t=a(sid); i=0
    while t<b(sid)-0.05:
        n=mel[i%len(mel)]
        if sid=='S010' and t<a(sid)+0.5: t+=step; i+=1; continue
        M(marimba(n,0.4) if kind=='m' else pluck(n,0.4),t,0.34*gn)
        if i%2==0 and sid in ('S002','S003','S005','S006','S007','S011'): M(kick(),t,0.12*gn)
        if i%2==1 and sid in ('S005','S006','S007'): M(shaker(),t,0.1)
        t+=step; i+=1
M(pad([45,52,57],b('S004')-a('S004')),a('S004'),0.22)
M(pad([64,68,71,76],b('S008')-a('S008')),a('S008'),0.2); M(pad([62,66,69,74],b('S009')-a('S009')),a('S009'),0.2)
# ---- S002
E('whoosh',a('S002')+0.0,0.4); E('ding',TL['words']['o1'][2][1],0.3)
# ---- S003: whoosh lia máy
for d in [0.3,0.78,1.22]: E('whoosh',a('S003')+d,0.3)
# ---- S004: tạch tạch bộ đếm
for j in range(int((b('S004')-a('S004')-0.6)/0.075)): add(sfx,click(2600+60*(j%5)),a('S004')+0.5+j*0.075,0.35 if j<35 else 0.2)
# ---- S005: vút + binh khí loảng xoảng
E('vut',a('S005')+0.05,0.5); E('whoosh',a('S005')+0.55,0.35); E('whoosh',a('S005')+1.3,0.3)
for j in range(6):
    add(sfx,click(1100+350*(j%3),0.12),a('S005')+0.25+j*0.27,0.55); M(bell(95+7*(j%3),0.5),a('S005')+0.25+j*0.27,0.16)
# ---- S006: RẦM
kh6=TL['words']['o4b'][2][1]; add(sfx,crash(),kh6-0.02,0.95); add(sfx,thud(60,0.4),kh6-0.02,0.9); E('va',kh6+0.05,0.4)
# ---- S007: nhóp nhép + cạch
kf7=TL['words']['o5'][7][1]
for j in range(int((kf7-a('S007'))/0.17)): add(sfx,munch(),a('S007')+0.1+j*0.17,0.55)
add(sfx,click(1500,0.09),kf7-0.02,0.7); E('boing',kf7+0.02,0.25)
# ---- S008: ting thuỷ tinh + XOẢNG
M(bell(100,0.7),a('S008')+0.25,0.3); E('vo-kinh',a('S008')+1.5,0.9); add(sfx,crash(0.5),a('S008')+1.5,0.3)
# ---- S009: rơi vút xuống + gió
E('roi',a('S009')+0.0,0.7); W0=wind(b('S009')-a('S009')); add(sfx,W0,a('S009'),0.3)
# ---- S010: hí, nhạc khựng
add(sfx,neigh(),a('S010')+0.12,0.7)
# ---- S011: Ting!
E('ding',TL['words']['sach'][10][1]-0.02,0.7); M(bell(96,1.2),TL['words']['sach'][10][1]-0.02,0.4); E('whoosh',a('S011')+1.0,0.3)
# ---- S012: 6 tiếng ting tăng dần
for i,m_ in enumerate([72,74,76,79,81,84]): M(bell(m_+12,1.0),a('S012')+0.55+i*0.3,0.5); E('pop',a('S012')+0.55+i*0.3,0.3)
# ---- S014: violin nài nỉ
t=a('S014')+0.05
for m_,d_ in [(69,0.55),(72,0.55),(74,0.7),(72,0.45),(76,1.0),(74,0.55)]:
    if t+d_>b('S014')+0.05: break
    M(violin(m_,d_+0.1),t,0.55); t+=d_
# ---- S015: CỘP rồi im
kh15=TL['words']['khong'][1][1]; add(sfx,thud(80,0.5),kh15-0.02,1.0); add(sfx,stamp(),kh15-0.02,0.8); E('wah-wah',kh15+0.4,0.28)
# ---- trộn
win=int(0.05*SR); e=np.sqrt(np.convolve(voice**2,np.ones(win)/win,'same'))
gate=(e>0.015).astype(np.float32)
k=int(0.3*SR); g=np.clip(np.convolve(gate,np.ones(k)/k,'same')*2.2,0,1)
mg=0.26-0.14*g
tm=np.arange(N)/SR
mg*=np.where((tm>=a('S013')),0.5,1.0)
mg*=np.where((tm>=a('S010'))&(tm<a('S010')+0.45),0.0,1.0)
mg*=np.where((tm>=kh15-0.01),0.0,1.0)
mg[:int(0.05*SR)]*=np.linspace(0,1,int(0.05*SR)); mg[-int(0.3*SR):]*=np.linspace(1,0,int(0.3*SR))
mix=voice*0.95+music*mg*2.6+sfx*0.5
mix=np.tanh(mix*0.95)/0.95*0.98
def save(p,x):
    with wave.open(p,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
save('c1/mix.wav',mix)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=gate>0.5; mg=mg*2.6; print('dur',DUR,'giọng',round(rms(voice[on]),1),'nhạc dưới giọng',round(rms((music*mg)[on]),1),'mix đỉnh',round(float(np.abs(mix).max()),3))
