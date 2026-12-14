# python3 demo.py [giong-minh.wav]  -> video 15s; có file giọng thì tự cắt khoảng nghỉ và ghép vào
import sys, os, subprocess, shutil
voice=sys.argv[1] if len(sys.argv)>1 else None
FPS,D=30,10.0
# (mốc video 15s, mốc bản dựng 16.2s)
A=[(0,0),(0.2,0.229),(0.847,0.876),(1.297,1.676),(2.631,3.01),(2.931,3.429),(5.407,5.905),(5.757,6.438),(8.652,9.333),(8.952,9.714),(10.857,11.619),(11.137,11.974),(13.461,14.298),(13.911,14.793),(14.597,15.479),(15.0,16.167)]
def interp(t,P):
    for (a,x),(b,y) in zip(P,P[1:]):
        if t<=b: return x+(t-a)/(b-a)*(y-x)
    return P[-1][1]
B=[(b,a) for a,b in A]
W=[[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0]]
scene2old=[(s,v) for v,s in W]
S=[('va',.22,.55),('va',.52,.5),('va',.82,.5),('roi',.9,.35),('pop',2.55,.5),('pop',2.7,.5),('pop',2.85,.5),('pop',3.0,.5),
   ('truot-len',4.35,.35),('boing',5.6,.35),('vut',7.8,.5),('va',8.5,.8),('vo-kinh',8.5,.5),('boing',10.42,.45),('vo-kinh',12.22,.6),('roi',12.55,.4),('pop',13.62,.6),('ding',14.1,.45),('vut',2.30,.35),('vut',4.15,.35),('vut',6.60,.35),('vut',9.45,.35),('vut',11.30,.35),('vut',13.47,.35)]

M10=[(0,0),(0.8,1.2),(1.8,2.84),(3.7,5.67),(5.9,8.82),(7.4,11.04),(9.05,13.69),(10,15.2)]
inv=[(b,a) for a,b in M10]
ev=[(n,interp(interp(interp(t,scene2old),B),inv),v) for n,t,v in S]
ev+=[('vut' if i%2==0 else 'pop',interp(x,inv),0.35) for i,x in enumerate([1.62,2.04,3.86,6.76,9.96,11.14,14.66])]
cmd=['ffmpeg','-y','-v','error','-framerate','30','-i','frames4/%04d.jpg','-stream_loop','-1','-i','/home/claude/x/hr/nhac/nhac-a.mp3']
fc=[];labs=[]
for i,(n,t,v) in enumerate(ev):
    cmd+=['-i',f'sfx/{n}.wav']; fc.append(f'[{i+2}:a]aresample=48000,adelay={int(t*1000)}:all=1,volume={v}[s{i}]'); labs.append(f'[s{i}]')
fc.append('[1:a]aresample=48000,atrim=0:10,volume=0.3,afade=t=out:st=9.6:d=0.4[mu]')
mix=['[mu]']+labs
fc.append(''.join(mix)+f'amix=inputs={len(mix)}:normalize=0:duration=longest,atrim=0:10,loudnorm=I=-18:TP=-1.5:LRA=11,aresample=48000[a]')
out='/home/claude/out/HR phong van 10s.mp4'
cmd+=['-filter_complex',';'.join(fc),'-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t','10','-movflags','+faststart',out]
subprocess.run(cmd,check=True); print(out)
