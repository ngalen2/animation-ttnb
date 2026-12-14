import sys,glob,os,json
from PIL import Image, ImageDraw
fs=sorted(glob.glob('stills/*.jpg'))
if len(sys.argv)>1: fs=[f'stills/{int(float(t)*100):06d}.jpg' for t in sys.argv[1:]]
for p in range(0,len(fs),18):
    grp=fs[p:p+18]; W,H=300,533
    im=Image.new('RGB',(W*6,H*3),'black'); d=ImageDraw.Draw(im)
    for i,f in enumerate(grp):
        x,y=(i%6)*W,(i//6)*H
        im.paste(Image.open(f).resize((W,H)),(x,y))
        d.rectangle([x,y,x+70,y+18],fill='black'); d.text((x+4,y+3),f'{int(os.path.basename(f)[:-4])/100:.2f}',fill='white')
    im.save(f'cs_{p//18}.jpg',quality=88)
print(len(fs))
