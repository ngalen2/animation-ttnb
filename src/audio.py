import json, subprocess, numpy as np, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000
TL=json.load(open('full/tl.json')); SHOTS=json.load(open('full/shots.json'))
END=222.0; N=int(END*SR)
BT={b['id']:b for b in TL['beats']}
at=lambda i:BT[i]['v0']; end=lambda i:BT[i]['v1']; said=lambda i:BT[i]['s1']; wd=lambda i,k:TL['words'][i][k][1]
rng=np.random.default_rng(7)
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

# ---------- giọng: cắt theo mốc, chèn khoảng lặng ----------
v=load('full/voice.wav'); voice=np.zeros(N,np.float32)
for a,z,off in TL['segs']:
    seg=v[int(a*SR):int(z*SR)].copy(); f=int(0.008*SR)
    seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); add(voice,seg,a+off)
voice*=0.9/max(1e-6,np.abs(voice).max())

# ---------- nhạc cụ ----------
hz=lambda m:440*2**((m-69)/12)
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
def marimba(m,d=0.5): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*22))*env(t,0.003,0.13)
def pluck(m,d=0.42): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.45*np.sin(4*np.pi*f*t)*np.exp(-t*9)+0.2*np.sin(6*np.pi*f*t)*np.exp(-t*16))*env(t,0.006,0.16)
def bell(m,d=0.9): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*8))*env(t,0.002,0.25)
def pad(ms,d):
    t=T(d); x=sum(np.sin(2*np.pi*hz(m)*t)+0.6*np.sin(2*np.pi*hz(m)*1.004*t+1)+0.15*np.sin(4*np.pi*hz(m)*t) for m in ms)
    return x*np.minimum(1,t/0.35)*np.minimum(1,(d-t)/0.35)/len(ms)
def kick(): t=T(0.22); return np.sin(2*np.pi*(52*t+34*(1-np.exp(-t*38))/38*2.4))*env(t,0.001,0.07)
def clap(): t=T(0.16); return filt(noise(0.16),'bandpass',[900,3200])*env(t,0.001,0.045)
def shaker(): t=T(0.07); return filt(noise(0.07),'highpass',6500)*env(t,0.008,0.018)
def wood(m=84): t=T(0.09); return np.sin(2*np.pi*hz(m)*t)*env(t,0.001,0.018)

music=np.zeros(N,np.float32)
BPM=112; B=60/BPM
CH={'C':[48,52,55],'Am':[45,48,52],'F':[41,45,48],'G':[43,47,50],'Dm':[50,53,57],'Bb':[46,50,53],'Em':[40,43,47],'D':[50,54,57],
    'A7':[45,49,52],'E':[40,44,47],'C#m':[49,52,56],'A':[45,49,52],'B':[47,51,54]}
# mỗi đoạn: (từ giây, hợp âm, nhạc cụ giai điệu, quãng, mật độ trống, bật pad)
SEC=[(0,['C','Am','F','G'],marimba,24,1,False),(at('c1'),['C','G','Am','F'],marimba,24,2,False),(at('t1'),['F','C','Dm','Bb'],pluck,24,2,False),
     (at('m1'),['Am','F','C','G'],bell,24,1,True),(at('i1'),['Dm','G','C','A7'],marimba,12,2,False),(at('n1'),['G','Em','C','D'],bell,24,1,True),
     (at('s1'),['E','C#m','A','B'],marimba,24,3,False),(at('k1'),['C','G','Am','F'],marimba,24,2,True),(said('k14')+1.5,['F','G','C','C'],bell,24,2,True)]
# nhịp và câu nhạc (vị trí tính theo phách, bậc của hợp âm)
MOT=[[(0,0),(0.5,2),(1.5,1),(2,2),(3,3),(3.5,2)],[(0,2),(0.75,1),(1.5,0),(2.5,1),(3,2)],[(0,0),(1,1),(1.5,2),(2,3),(2.5,2),(3.5,1)],[(0.5,3),(1,2),(2,0),(3,1),(3.5,0)]]
stops=[(at('khong')-0.05,said('khong')+1.0),(at('t2')-0.1,wd('t2',3)),(wd('m7',2),wd('m7',4)+0.9),(said('i2'),said('i2')+0.9),(at('i4'),said('i4')+0.5),(at('s3'),said('s3')+0.7),(said('k14')+0.9,said('k14')+1.5)]
for si,(start,prog,mel,octv,dens,usepad) in enumerate(SEC):
    stop=SEC[si+1][0] if si+1<len(SEC) else END-0.4
    bar=0; t0=start
    while t0<stop-0.2:
        ch=CH[prog[bar%4]]; tones=[ch[0],ch[1],ch[2],ch[0]+12]
        def put(x,beat,vol):
            tt=t0+beat*B
            if tt<stop-0.05: add(music,x.astype(np.float32),tt,vol)
        for beat,deg in [(0,0),(1,2),(2,0),(3,2)]: put(pluck(ch[deg]-12 if ch[deg]>46 else ch[deg]),beat,0.55)
        for beat in (1,3): 
            for m in ch: put(marimba(m+12,0.2),beat+0.0,0.09)
        for beat,deg in MOT[(si+(bar//2)%2*2+bar%2)%4]: put(mel(tones[deg]+octv),beat,0.26 if mel is not bell else 0.17)
        if dens>=1:
            for b in (0,2): put(kick(),b,0.5)
            for b in (1,3): put(wood(80 if bar%2 else 84),b+0.5,0.12)
        if dens>=2:
            for b in (1,3): put(clap(),b,0.2)
            for i in range(8): put(shaker(),i*0.5,0.16 if i%2 else 0.09)
        if dens>=3:
            for b in (1,3): put(kick(),b,0.3)
            for i in range(16): put(shaker(),i*0.25,0.07)
        if usepad: put(pad([m+12 for m in ch],B*4+0.2),0,0.11)
        t0+=B*4; bar+=1
for a,z in stops:
    i,j=int(a*SR),int(z*SR); f=int(0.06*SR)
    music[i-f:i]*=np.linspace(1,0.05,f); music[i:j]*=0.05; music[j:j+f]*=np.linspace(0.05,1,f)
ir=noise(0.5)*np.exp(-T(0.5)*10); ir=filt(ir,'lowpass',5000); ir/=np.sqrt((ir**2).sum())
music=(music+0.12*fftconvolve(music,ir)[:N]).astype(np.float32)
music/=np.percentile(np.abs(music),99.8)

# ---------- hiệu ứng ----------
def norm(x,p=0.8): return (x/max(1e-6,np.abs(x).max())*p).astype(np.float32)
S={n:norm(load(f'sfx/{n}.wav')) for n in ['boing','ding','go-phim','kaching','pop','roi','splash','tuyt','va','vo-kinh','truot-len','wah-wah']}
def whoosh(d=0.32):
    n=noise(d); t=T(d); out=np.zeros_like(n)
    for k,(lo,hi) in enumerate([(300,900),(900,2200),(2200,5000)]): out+=filt(n,'bandpass',[lo,hi])*np.exp(-((t/d-0.3-k*0.2)/0.16)**2)
    return norm(out*np.sin(np.pi*t/d))
def stamp(): t=T(0.3); return norm(np.sin(2*np.pi*(70*t+60*(1-np.exp(-t*30))/30))*env(t,0.001,0.08)+0.6*filt(noise(0.3),'lowpass',2500)*env(t,0.001,0.03))
def tear(): d=0.45; t=T(d); n=filt(noise(d),'bandpass',[1200,7000]); return norm(n*(0.4+0.6*(np.sin(2*np.pi*(38+30*t)*t)>0))*np.sin(np.pi*t/d)**0.5)
def flip(): d=0.07; t=T(d); return norm(filt(noise(d),'bandpass',[1500,6000])*env(t,0.004,0.018))
def dryer(d): t=T(d); return norm((filt(noise(d),'bandpass',[300,3500])+0.25*np.sin(2*np.pi*190*t))*np.minimum(1,t/0.15)*np.minimum(1,(d-t)/0.15))
def scratch(): d=0.22; t=T(d); return norm(filt(noise(d),'bandpass',[2000,5000])*np.sin(np.pi*t/d))
S.update(whoosh=whoosh(),stamp=stamp(),tear=tear(),flip=flip(),scratch=scratch())
sfx=np.zeros(N,np.float32)
E=lambda n,t,v=0.5: add(sfx,S[n],t,v)
def pitched(n,semi,t,v):
    x=S[n]; r=2**(semi/12); add(sfx,np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x).astype(np.float32),t,v)

# đoạn mở đầu (mốc của bản dựng cũ)
WARP=[[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0],[17,15.8]]
def interp(x,P):
    for (a,b),(c,d) in zip(P,P[1:]):
        if x<=c: return b+(x-a)/(c-a)*(d-b)
    return P[-1][1]
invW=[(s,u) for u,s in WARP]; invP=[(u,vv) for vv,u in TL['pairs']]
V=lambda t: interp(interp(t,invW),invP)
for n,t,vol in [('va',.22,.55),('va',.52,.5),('va',.82,.5),('roi',.9,.3),('pop',2.55,.5),('pop',2.7,.5),('pop',2.85,.5),('pop',3.0,.5),('truot-len',4.35,.35),('boing',5.6,.3),
    ('whoosh',7.8,.45),('va',8.5,.8),('vo-kinh',8.5,.45),('boing',10.42,.4),('vo-kinh',12.22,.55),('roi',12.55,.35),('pop',13.62,.6),('ding',14.1,.4)]+[('whoosh',x,.3) for x in (2.30,4.15,6.60,9.45,11.30,13.47)]:
    E(n,V(t),vol)
# chuyển bối cảnh
for (t,s),(t2,s2) in zip(SHOTS,SHOTS[1:]):
    if s!=s2: E('whoosh',t2-0.14,0.28)
E('ding',wd('sach',5),.4)
for i in range(6): pitched('pop',i*2,at('sau')+i*0.12,.45)
E('boing',at('nhin'),.3); E('stamp',said('khong')+0.05,.8); E('wah-wah',said('khong')+0.2,.4)
for f in ['c1','t1','m1','i1','n1','s1']: E('whoosh',at(f),.55); E('stamp',at(f)+0.22,.5); E('ding',at(f)+0.3,.35)
E('ding',wd('c3',6),.35); E('boing',wd('c4',3),.4)
p=said('c4')+0.05; E('boing',p,.45); E('va',p+0.35,.35)
for d,s in [(0.8,0),(1.55,3),(2.25,6)]:
    if p+d<at('c5'): pitched('boing',s,p+d,.4); E('va',p+d,.3)
E('va',wd('c5',4),.55); E('pop',wd('c6',4),.5); E('pop',wd('c9',4),.5); E('va',wd('c10',8),.6); E('ding',wd('c10',8)+0.1,.3)
sl=wd('t2',3); E('whoosh',sl-0.3,.4); E('va',sl,.9); E('stamp',sl,.7)
rd=(end('t2')-said('t2')-0.05)/3
for i in range(3): pitched('kaching',0,said('t2')+0.05+rd*i,.3)
E('boing',at('t3')+0.15,.25)
for i in range(3): E('pop',at('t4')+0.25+i*0.25,.55)
E('wah-wah',wd('t4',4),.28); E('ding',wd('t5',4),.4)
dump=wd('t5',11); E('roi',dump-0.15,.4); E('va',dump+0.25,.7); E('vo-kinh',dump+0.3,.2)
[E('whoosh',wd('t6',4)+i*0.27,.2) for i in range(4)]; E('pop',wd('t7',4),.5); E('ding',wd('t7',5),.35)
for i in range(10): pitched('pop',i,wd('t10',14)+i*0.12,.3)
E('whoosh',said('m2')-0.2,.7); E('splash',at('m3')+1.1,.3); E('wah-wah',said('m3')+0.3,.3)
E('pop',said('m5')+0.1,.45); plop=wd('m7',4)+0.15; E('roi',plop-0.45,.25); E('splash',plop,.8); E('va',plop+0.55,.35)
E('pop',wd('m9',3),.5); E('ding',wd('m9',3),.25)
for i in range(4): pitched('pop',i*4,at('m10')+i*0.42,.45)
E('pop',wd('m11',6),.5); E('ding',wd('m12',15),.4); E('boing',wd('i1',4),.3)
g0=said('i2')+0.1; gl=end('i2')-g0; smash=g0+0.35; disk=g0+0.95; buy=g0+1.85; horse=g0+2.65; plug=g0+gl-0.55
E('va',smash,.8); E('vo-kinh',smash,.4); E('go-phim',disk,.45); E('roi',buy-0.05,.3); E('stamp',buy+0.24,.6); E('kaching',buy+0.3,.4)
t=horse
while t<plug-0.2: E('pop',t,.3); t+=0.24
E('stamp',plug,.35); E('ding',plug,.55); E('truot-len',plug,.4)
E('pop',wd('i3',3),.5); E('wah-wah',said('i3')+0.05,.25); E('stamp',wd('i4',6),.7); E('ding',wd('i5',9),.4)
E('go-phim',at('i7')+0.2,.35); E('ding',at('i7')+1.5,.3); E('ding',at('n1')+0.5,.3); E('stamp',at('n2')+0.3,.45); E('stamp',wd('n3',0),.6)
fl=said('n3')+0.1
for i in range(14): E('flip',fl+i*0.082,.5)
E('stamp',fl+1.15,.7); E('truot-len',fl+1.2,.35); E('pop',fl+1.15+0.45,.45); pitched('pop',5,fl+1.15+0.55,.45); E('boing',fl+1.15+0.9,.3)
E('wah-wah',wd('n4',5),.25); E('boing',wd('n4',9),.45)
for i,k in enumerate((8,10,12)): pitched('ding',i*3,wd('n5',k),.4)
E('ding',at('n6')+0.8,.3); E('pop',wd('n7',6),.5); E('stamp',wd('n8',4),.65); E('scratch',wd('n8',4)+0.35,.6)
E('whoosh',at('s2')+0.1,.7); E('whoosh',said('s2')+0.4,.5); E('stamp',said('s2')+0.6,.55); E('boing',said('s3'),.45)
E('stamp',said('s3')+0.95,.55); E('stamp',wd('s5',2),.7); E('wah-wah',said('s5')+0.15,.4)
for k in (6,8,10,13): E('pop',wd('s6',k),.5); E('whoosh',wd('s6',k),.2)
E('boing',wd('s7',6),.5); E('kaching',wd('s7',6)+0.1,.3); E('va',wd('s8',14),.55); E('whoosh',at('s9')+0.1,.45)
E('stamp',wd('k3',4),.65); E('pop',wd('k4',6),.5); E('tear',at('k5')+0.4,.75)
add(sfx,dryer(min(1.5,end('k6')-at('k6')-0.2)),at('k6')+0.15,0.14)
E('stamp',wd('k7',5),.6); E('ding',wd('k7',5)+0.1,.3)
for i in range(6): pitched('pop',i*2,at('k8')+i*0.12,.4)
a=said('k9')+0.15; b=said('k9')+1.15
E('stamp',a,.9); E('va',a,.4); E('boing',a+0.3,.3); E('stamp',b+0.15,.9); E('kaching',b+0.2,.45); E('ding',b+0.2,.4)
E('pop',at('k10')+0.1,.4)
for i in range(6): pitched('pop',i*2,wd('k12',i),.5); pitched('ding',i*2,wd('k12',i),.14)
E('ding',at('k13')+0.2,.4)
dr=wd('k14',8)
for i in range(4): E('whoosh',dr+i*0.28-0.1,.3); pitched('pop',i*3,dr+i*0.28,.5)
tu=said('k14')+1.1; E('tuyt',tu-0.12,.9); t0=tu+0.4
E('whoosh',tu+0.1,.35); E('ding',t0+0.05,.45); E('stamp',t0+0.25,.5); E('stamp',t0+0.4,.45); E('pop',t0+1.0,.55)
# tiếng mưa
a,z=at('m2'),said('m3')+1.0; r=filt(noise(z-a),'bandpass',[500,6500]); r*=np.minimum(1,T(z-a)[:len(r)]/0.3)*np.minimum(1,(z-a-T(z-a)[:len(r)])/0.3); add(sfx,norm(r,0.8),a,0.09)

# ---------- trộn: hạ nhạc khi có giọng ----------
win=int(0.05*SR); e=np.sqrt(np.convolve(voice**2,np.ones(win)/win,'same'))
gate=(e>0.015).astype(np.float32)
k=int(0.3*SR); g=np.clip(np.convolve(gate,np.ones(k)/k,'same')*2.2,0,1)
mg=0.23-0.12*g
mg[:int(0.4*SR)]*=np.linspace(0,1,int(0.4*SR)); mg[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))
mix=voice*0.95+music*mg+sfx*0.42
mix=np.tanh(mix*0.95)/0.95*0.98
def save(p,x):
    with wave.open(p,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
save('full/mix.wav',mix); save('full/music.wav',music*0.5); save('full/sfx.wav',sfx*0.5)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=gate>0.5
print('giọng',round(rms(voice[on]),1),'nhạc dưới giọng',round(rms((music*mg)[on]),1),'sfx đỉnh',round(20*np.log10(np.abs(sfx*0.42).max()),1),'mix đỉnh',round(float(np.abs(mix).max()),3))
