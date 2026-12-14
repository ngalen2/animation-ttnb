import cv2,numpy as np,os,sys
bad=[]
for f in range(5328):
    p=f'frames6/{f:05d}.jpg'
    if f<5328 and os.path.exists(f'frames6_before_tear/{f:05d}.jpg'): p=f'frames6_before_tear/{f:05d}.jpg'
    if len(sys.argv)>1: p=f'frames6/{f:05d}.jpg'
    im=cv2.imread(p,cv2.IMREAD_REDUCED_GRAYSCALE_8)  # 135x240
    if im is None: bad.append((f,'missing')); continue
    side=np.concatenate([im[30:210,:20].ravel(),im[30:210,-20:].ravel()])
    frac=(side<6).mean()
    if frac>0.6: bad.append((f,round(float(frac),2)))
runs=[]
for f,_ in bad:
    if runs and f==runs[-1][1]+1: runs[-1][1]=f
    else: runs.append([f,f])
print(len(bad)); print([(a,b,round(a/24,1),round(b/24,1)) for a,b in runs])
