import json, subprocess, numpy as np, wave
from scipy.signal import butter, sosfilt
SR=48000
TL=json.load(open('toc/tl.json')); DUR=TL['dur']; N=int(DUR*SR)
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
S={n:norm(load(f'sfx/{n}.wav')) for n in ['boing','ding','pop','truot-len','wah-wah','vut','xe-giay','tuyt','va','tich-tac']}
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
# ---- T6: chuông tiêu đề, hạt sáng
M(bell(84,1.6),0.05,0.5); M(bell(91,1.4),0.12,0.3); M(pad([60,64,67],2.4),0.0,0.25); E('whoosh',0.0,0.25)
# ---- S082: nhạc đi đường (marimba vui, nhịp 0.25s)
mel=[72,76,79,76,74,77,81,77]
t=a('S082'); i=0
while t<b('S083A')-0.1:
    notes={'S082':1.0,'S083':1.0,'S083A':0.0}
    sid='S082' if t<b('S082') else 'S083' if t<b('S083') else 'S083A'
    if sid!='S083A': M(marimba(mel[i%8]+(0 if (i//8)%2==0 else 2),0.4),t,0.34); 
    if i%2==0 and sid!='S083A': M(kick(),t,0.12)
    if sid=='S083': M(shaker(),t+0.125,0.08)
    t+=0.25 if sid=='S082' else 0.2; i+=1
E('whoosh',a('S082')+0.05,0.3)
for k in range(5): E('wood' if False else 'pop',a('S082')+0.25+k*0.4,0.0)   # (giữ chỗ, im lặng)
# ---- S083: Ngộ Không phóng mây, phanh két
E('vut',a('S083')+0.05,0.6); M(pad([60,64,67],2.4),a('S083'),0.22)
brake=a('S083')+2.1; E('xe-giay',brake-0.15,0.55); E('boing',brake+0.15,0.35)
# ---- S083A: chia đôi, gió + tiếng chân lạch bạch
W0=wind(b('S083A')-a('S083A')); add(sfx,W0,a('S083A'),0.28)
for j in range(int((b('S083A')-a('S083A'))/0.26)):
    tt0=a('S083A')+0.2+j*0.26; add(sfx,(wood(60+(j%2)*3)).astype(np.float32),tt0,0.5) if False else add(sfx,(np.sin(2*np.pi*(150+40*(j%2))*T(0.07))*env(T(0.07),0.002,0.02)).astype(np.float32),tt0,0.45)
# ---- S084: nhạc chiến thắng rồi khựng
tt=a('S084')
for j,m in enumerate([67,72,76,79,84]): M(marimba(m,0.45),tt+j*0.17,0.4); M(bell(m,0.8),tt+j*0.17,0.12)
M(pad([60,64,67,72],1.0),tt,0.25)
E('scratch',b('S084')-0.12,0.55)
# ---- S085: im lặng, nhạc tắt; chỉ tiếng thở nhẹ
E('boing',a('S085')+0.55,0.0)
# ---- S086: gió trạm xe buýt, zoom giật
add(sfx,wind(b('S086')-a('S086')),a('S086'),0.30); E('stamp',a('S086')+1.1,0.45); E('zip',a('S086')+1.05,0.5)
horn_t=T(0.5); horn=(np.sin(2*np.pi*196*horn_t)+0.6*np.sin(2*np.pi*247*horn_t))*np.minimum(1,horn_t/0.05)*np.minimum(1,(0.5-horn_t)/0.12); add(sfx,filt(horn.astype(np.float32),'lowpass',1400),a('S086')+0.55,0.10)
# ---- S087: bút ký, XOẸT
E('scratch',a('S087')+0.4,0.7); E('whoosh',a('S087')+0.15,0.2)
# ---- S088: kèn thua cuộc
E('stamp',a('S088')+0.95,0.5); E('zip',a('S088')+0.9,0.5); E('wah-wah',a('S088')+1.1,0.55)
# ---- slide Tốc: nhạc nhẹ + pop theo từng thẻ
t=a('S089')
for j,m in enumerate([72,76,79,76]*8):
    tj=t+j*0.25
    if tj>=b('S091'): break
    M(pluck(m,0.3),tj,0.14)
for k in (5,7,9,12): pitched('pop',(k%4)*2,wd('s6',k),0.55)
pitched('pop',0,wd('s7',5),0.5); pitched('pop',7,wd('s7',7),0.55); E('whoosh',wd('s7',7)-0.05,0.25)
E('xe-giay',wd('s8',3)+0.1,0.22); E('stamp',wd('s8',12)+0.05,0.3); E('pop',wd('s8',12),0.3)
# ---- S092: nhạc dâng, ting
t=a('S092')
for j,m in enumerate([60,64,67,72,76,79]): M(marimba(m,0.5),t+j*0.12,0.34)
M(pad([60,64,67,72],b('S092')-t),t,0.35); E('whoosh',t+0.5,0.35)
for j in range(6): pitched('pop',j*2,t+0.5+j*0.08,0.0)
M(bell(88,1.2),b('S092')-0.45,0.5); M(bell(95,1.0),b('S092')-0.4,0.25)
# ---- trộn: hạ nhạc khi có giọng, nhạc tắt ở S085
win=int(0.05*SR); e=np.sqrt(np.convolve(voice**2,np.ones(win)/win,'same'))
gate=(e>0.015).astype(np.float32)
k=int(0.3*SR); g=np.clip(np.convolve(gate,np.ones(k)/k,'same')*2.2,0,1)
mg=0.26-0.14*g
# S085–S088 không có nhạc; S089 nhạc nhẹ nhập lại
tm=np.arange(N)/SR
mg*=np.where((tm>=a('S085'))&(tm<a('S089')-0.02),0.0,1.0)
mg*=np.where((tm>=a('S089')+0.0)&(tm<b('S091')),0.55,1.0)
mg[:int(0.05*SR)]*=np.linspace(0,1,int(0.05*SR)); mg[-int(0.5*SR):]*=np.linspace(1,0,int(0.5*SR))
mix=voice*0.95+music*mg*2.6+sfx*0.5
mix=np.tanh(mix*0.95)/0.95*0.98
def save(p,x):
    with wave.open(p,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
save('toc/mix.wav',mix)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=gate>0.5
mg=mg*2.6; print('dur',DUR,'giọng',round(rms(voice[on]),1),'nhạc dưới giọng',round(rms((music*mg)[on]),1),'mix đỉnh',round(float(np.abs(mix).max()),3))
