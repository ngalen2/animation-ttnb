import sys,glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('/home/claude/v15/stills_c2b/*.jpg'))
if len(sys.argv)>2: 
    lo,hi=float(sys.argv[1]),float(sys.argv[2]); fs=[f for f in fs if lo<=int(f[-10:-4])/100<=hi]
n=6; ims=[]
for f in fs:
    im=Image.open(f).resize((320,569)); d=ImageDraw.Draw(im); d.text((6,6),str(int(f[-10:-4])/100),fill=(255,255,0)); ims.append(im)
for j in range(0,len(ims),n):
    sh=Image.new('RGB',(320*min(n,len(ims)-j),569))
    for i,im in enumerate(ims[j:j+n]): sh.paste(im,(i*320,0))
    sh.save(f'/home/claude/v15/sheet_c2_{j//n}.jpg',quality=88)
print(len(ims))
