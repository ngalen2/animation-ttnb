import subprocess,wave,numpy as np,os,re,sys
B=os.path.dirname(os.path.abspath(__file__)); OUT=B+'/output'; os.makedirs(OUT,exist_ok=True)
PARTS=[('frames_c1','c1/mix.wav',792),('frames_c2','c2/mix.wav',974),('frames_a','rest/a.wav',3629),('frames_toc2','toc/mix.wav',799),('frames_b','rest/b.wav',1027)]
SR=48000
def lufs(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r.stderr)[-1])
for d,_,n in PARTS:
    miss=[i for i in range(n) if not os.path.exists(f'{B}/{d}/{i:05d}.jpg')]
    if miss: sys.exit(f'thiếu {d}: {len(miss)}')
audio=[]
for d,w,n in PARTS:
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{B}/{w}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32).copy(); N=n*SR//24
    x=np.pad(x[:N],(0,max(0,N-len(x))))
    L=lufs(f'{B}/{w}'); g=10**((-18-L)/20); x=np.clip(x*g,-0.97,0.97)
    f=int(0.01*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    print(d,'giây',round(len(x)/SR,2),'LUFS gốc',L); audio.append(x)
a=np.concatenate(audio)
with wave.open(f'{OUT}/c18.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes())
dst=f'{OUT}/C01-C08.mp4'
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-i',f'{OUT}/c18.wav','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',dst],stdin=subprocess.PIPE)
for d,_,n in PARTS:
    for i in range(n):
        with open(f'{B}/{d}/{i:05d}.jpg','rb') as h: p.stdin.write(h.read())
p.stdin.close(); assert p.wait()==0
info=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size:stream=width,height,nb_frames','-of','compact',dst],capture_output=True,text=True).stdout
print(info); print('LUFS',lufs(dst))
# khung đen + khung đứng hình
raw=subprocess.run(['ffmpeg','-v','error','-i',dst,'-vf','scale=16:16,format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
m=np.frombuffer(raw,np.uint8).reshape(-1,256).mean(1); bl=np.where(m<6)[0]
print('khung',len(m),'khung đen',len(bl),bl[:10])
# bảng ảnh soát: mỗi 3 giây một ảnh
subprocess.run(['ffmpeg','-v','error','-y','-i',dst,'-vf','fps=1/3,scale=180:320,tile=9x5','-q:v','4',f'{OUT}/soat18_%d.jpg'],check=True)
