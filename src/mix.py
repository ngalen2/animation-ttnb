# python3 mix.py minh|huyk [giong.wav]  -> ghép khung hình + nhạc + hiệu ứng (+ giọng nếu có)
import sys, subprocess
who=sys.argv[1]; voice=sys.argv[2] if len(sys.argv)>2 else None
W={'minh':[[0,0],[1.5,2.45],[3.3,4.3],[6.3,6.75],[8.35,8.5],[9.55,9.6],[11.31,10.45],[11.85,11.45],[12.75,12.22],[13.27,12.55],[14.55,13.62],[16.2,15.0]],
   'huyk':[[0,0],[1.08,2.45],[2.5,4.3],[5.05,6.75],[6.9,8.5],[7.84,9.6],[9.33,10.45],[9.8,11.45],[10.7,12.22],[11.16,12.55],[12.6,13.62],[14.4,15.0]]}[who]
n,fr=(486,'frames') if who=='minh' else (432,'frames_huyk')
D=n/30
def inv(t):
    for (a,x),(b,y) in zip(W,W[1:]):
        if t<=y: return a+(t-x)/(y-x)*(b-a)
    return W[-1][0]
S=[('va',.22,.5),('va',.52,.5),('va',.82,.5),('roi',.9,.35),('pop',2.55,.5),('pop',2.7,.5),('pop',2.85,.5),('pop',3.0,.5),
   ('truot-len',4.35,.35),('boing',5.6,.35),('vut',7.8,.5),('va',8.5,.8),('vo-kinh',8.5,.5),('boing',10.42,.45),('vo-kinh',12.22,.6),('roi',12.55,.4),('pop',13.62,.6),('ding',14.1,.45)]
cmd=['ffmpeg','-y','-v','error','-framerate','30','-i',f'{fr}/%04d.jpg','-stream_loop','-1','-i','/home/claude/x/hr/nhac/nhac-a.mp3']
fc=[]; labs=[]
for i,(name,t,v) in enumerate(S):
    cmd+=['-i',f'sfx/{name}.wav']
    ms=int(inv(t)*1000)
    fc.append(f'[{i+2}:a]aresample=48000,adelay={ms}:all=1,volume={v}[s{i}]'); labs.append(f'[s{i}]')
fc.append(f'[1:a]aresample=48000,atrim=0:{D},volume=0.28,afade=t=out:st={D-0.5}:d=0.5[mu]')
if voice:
    cmd+=['-i',voice]; k=2+len(S)
    fc.append(f'[{k}:a]aresample=48000,volume=1.0,apad,atrim=0:{D},asplit[vo][key]')
    fc.append('[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[mud]')
    mix=['[vo]','[mud]']+labs
else:
    mix=['[mu]']+labs
fc.append(''.join(mix)+f'amix=inputs={len(mix)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I={-15 if voice else -22}:TP=-1.5:LRA=11,aresample=48000[a]')
out=f'/home/claude/out/HR phong van - giong {"Huyk" if who=="huyk" else "Minh"}{"" if voice else " - nhap chua co giong"}.mp4'
cmd+=['-filter_complex',';'.join(fc),'-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(D),'-movflags','+faststart',out]
subprocess.run(cmd,check=True); print(out)
