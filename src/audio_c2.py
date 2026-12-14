import json, subprocess, numpy as np, wave
from scipy.signal import butter, sosfilt
SR=48000
TL=json.load(open('c2/tl.json')); DUR=TL['dur']; N=int(DUR*SR)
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

# ---- T1: chuông mở mục, nhạc dịu
M(bell(84,1.6),a('T1')+0.25,0.5); M(pad([60,64,67,72],2.6),a('T1'),0.2); E('whoosh',a('T1')+0.15,0.3)
# ---- S016-S018: nhạc quảng cáo nhẹ
def jingle(t0,t1,mel,step,gn=1.0):
    t=t0; i=0
    while t<t1-0.05:
        M(marimba(mel[i%len(mel)],0.35),t,0.3*gn)
        if i%2==0: M(shaker(),t,0.08)
        t+=step; i+=1
jingle(a('S016'),a('S019'),[72,76,79,76,72,79,81,79],0.24)
E('whoosh',a('S016')+0.05,0.4); E('ding',a('S016')+0.8,0.35); E('truot-len',a('S016')+0.5,0.3)
M(bell(96,0.8),a('S017')+0.0,0.25)
for d_ in [0.0,0.25]: M(bell(100+d_*16,0.7),a('S018')+0.35+d_,0.2)
kz=wd('r3',6); M(bell(103,1.0),kz,0.4); E('pop',kz,0.35)
for j in range(4): E('ding',a('S018')+2.0+j*0.12,0.18)
# ---- S019: nhạc tắt phụt, nhẫn trượt ra
add(sfx,whoosh(0.4),a('S019')+0.1,0.35); E('tuyt',a('S019')+0.1,0.3)
# ---- S019A: tiếng ting kim loại ngân dài
M(bell(108,1.4),a('S019A')+0.05,0.5); M(bell(115,1.2),a('S019A')+0.05,0.18); E('ding',a('S019A')+0.05,0.4)
# ---- S020: kẹt + nhạc căng
M(pad([48,54,59],b('S020')-a('S020')),a('S020'),0.3)
for j in range(5): add(sfx,kick(),a('S020')+j*0.28,0.5)
for j in range(3): add(sfx,click(900,0.1),a('S020')+0.18+j*0.1,0.5)
E('boing',a('S020')+0.62,0.3); add(sfx,thud(150,0.25),a('S020')+0.62,0.5)
# ---- S021: hò dô, ngựa hí, PỤP
for j in range(4): add(sfx,thud(110,0.2),a('S021')+0.1+j*0.34,0.45); add(sfx,noise(0.12)*np.exp(-T(0.12)*30)*0.18,a('S021')+0.1+j*0.34,1.0)
add(sfx,neigh(0.55),a('S021')+0.6,0.45)
kp=a('S021')+1.5; E('pop',kp,0.9); add(sfx,thud(70,0.4),kp,0.6); E('whoosh',kp+0.05,0.5); E('tuyt',kp+0.1,0.4)
# ---- slide: nhạc ấm
SL=[('S022',[72,76,79,76],0.3),('S023',[74,77,81,77],0.3),('S024',[72,76,79,84],0.3),('S025',[72,76,79,76],0.3),('S026',[74,77,81,77],0.3),('S027',[69,72,76,72],0.45),('S028',[72,76,79,84,79,76],0.3)]
for sid,mel,step in SL:
    t=a(sid)+0.05; i=0
    while t<b(sid)-0.05:
        M(pluck(mel[i%len(mel)],0.4),t,0.28); 
        if i%2==0: M(kick(),t,0.08)
        t+=step; i+=1
E('vut',a('S022')+0.05,0.3); E('whoosh',a('S022')+0.8,0.25)
E('ding',a('S023')+0.05,0.3)
for sid in ('S024','S025','S026'): E('pop',a(sid)+0.15,0.45); E('pop',a(sid)+0.45,0.3)
E('pop',a('S026')+1.6,0.25)
M(pad([57,60,64],b('S027')-a('S027')),a('S027'),0.2)
for j,sid in enumerate(['wd']): pass
kb=wd('c7',3); add(sfx,thud(130,0.2),kb,0.7); add(sfx,click(1800,0.08),kb,0.6); E('ding',kb+0.05,0.5); M(bell(100,1.0),kb+0.05,0.3)
E('pop',a('S028')+0.2,0.3); E('pop',wd('c7',1),0.3); E('ding',wd('c7',6),0.35); M(bell(105,1.2),b('S028')-1.4,0.3)
# ---- trộn
win=int(0.05*SR); e=np.sqrt(np.convolve(voice**2,np.ones(win)/win,'same'))
gate=(e>0.015).astype(np.float32)
k=int(0.3*SR); g=np.clip(np.convolve(gate,np.ones(k)/k,'same')*2.2,0,1)
mg=0.26-0.14*g
tm=np.arange(N)/SR
mg*=np.where((tm>=a('S019'))&(tm<a('S019A')),0.0,1.0)
mg*=np.where((tm>=a('S021'))&(tm<a('S022')),0.5,1.0)
mg[:int(0.05*SR)]*=np.linspace(0,1,int(0.05*SR)); mg[-int(0.3*SR):]*=np.linspace(1,0,int(0.3*SR))
mix=voice*0.95+music*mg*2.6+sfx*0.5
mix=np.tanh(mix*0.95)/0.95*0.98
def save(p,x):
    with wave.open(p,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
save('c2/mix.wav',mix)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=gate>0.5; mg=mg*2.6; print('dur',DUR,'giọng',round(rms(voice[on]),1),'nhạc dưới giọng',round(rms((music*mg)[on]),1),'mix đỉnh',round(float(np.abs(mix).max()),3))
