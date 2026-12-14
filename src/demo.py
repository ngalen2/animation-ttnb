# python3 demo.py [giong-minh.wav]  -> video 15s; có file giọng thì tự cắt khoảng nghỉ và ghép vào
import sys, os, subprocess, shutil
voice=sys.argv[1] if len(sys.argv)>1 else None
FPS,D=30,15.0
# (mốc video 15s, mốc bản dựng 16.2s)
A=[(0,0),(0.2,0.229),(0.847,0.876),(1.297,1.676),(2.631,3.01),(2.931,3.429),(5.407,5.905),(5.757,6.438),(8.652,9.333),(8.952,9.714),(10.857,11.619),(11.137,11.974),(13.461,14.298),(13.911,14.793),(14.597,15.479),(15.0,16.167)]
def interp(t,P):
    for (a,x),(b,y) in zip(P,P[1:]):
        if t<=b: return x+(t-a)/(b-a)*(y-x)
    return P[-1][1]
shutil.rmtree('frames15',ignore_errors=True); os.makedirs('frames15')
for i in range(int(D*FPS)):
    os.link(f'frames/{min(485,round(interp(i/FPS,A)*FPS)):04d}.jpg',f'frames15/{i:04d}.jpg')
B=[(b,a) for a,b in A]
W=[[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0]]
scene2old=[(s,v) for v,s in W]
S=[('va',.22,.5),('va',.52,.5),('va',.82,.5),('roi',.9,.35),('pop',2.55,.5),('pop',2.7,.5),('pop',2.85,.5),('pop',3.0,.5),
   ('truot-len',4.35,.35),('boing',5.6,.35),('vut',7.8,.5),('va',8.5,.8),('vo-kinh',8.5,.5),('boing',10.42,.45),('vo-kinh',12.22,.6),('roi',12.55,.4),('pop',13.62,.6),('ding',14.1,.45)]
cmd=['ffmpeg','-y','-v','error','-framerate',str(FPS),'-i','frames15/%04d.jpg','-stream_loop','-1','-i','/home/claude/x/hr/nhac/nhac-a.mp3']
fc=[]; labs=[]
for i,(n,t,v) in enumerate(S):
    cmd+=['-i',f'sfx/{n}.wav']
    ms=int(interp(interp(t,scene2old),B)*1000)
    fc.append(f'[{i+2}:a]aresample=48000,adelay={ms}:all=1,volume={v}[s{i}]'); labs.append(f'[s{i}]')
fc.append(f'[1:a]aresample=48000,atrim=0:{D},volume=0.28,afade=t=out:st={D-0.5}:d=0.5[mu]')
if voice:
    cmd+=['-i',voice]; k=2+len(S)
    # 7 câu: cắt từ file gốc, đặt lại theo mốc 15s
    seg=[(1,2),(3,4),(5,6),(7,8),(9,10),(11,12),(13,14)]
    fc.append(f'[{k}:a]aresample=48000,asplit=7'+''.join(f'[x{j}]' for j in range(7)))
    for j,(p,q) in enumerate(seg):
        new0,old0=A[p]; old1=A[q][1]
        fc.append(f'[x{j}]atrim={old0-0.05:.3f}:{old1+0.12:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,adelay={int((new0-0.05)*1000)}:all=1[v{j}]')
    fc.append(''.join(f'[v{j}]' for j in range(7))+f'amix=inputs=7:normalize=0,apad,atrim=0:{D},asplit[vo][key]')
    fc.append('[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[mud]')
    mix=['[vo]','[mud]']+labs
else:
    mix=['[mu]']+labs
fc.append(''.join(mix)+f'amix=inputs={len(mix)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I={-15 if voice else -20}:TP=-1.5:LRA=11,aresample=48000[a]')
out='/home/claude/out/'+('HR phong van 15s.mp4' if voice else 'HR phong van 15s - demo chua co giong.mp4')
cmd+=['-filter_complex',';'.join(fc),'-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(D),'-movflags','+faststart',out]
subprocess.run(cmd,check=True); print(out)
