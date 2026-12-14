import sys, io, base64
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
ink = (a.min(axis=2) < 215)
rows = np.where(ink.any(axis=1))[0]
cut = rows[np.where(np.diff(rows) > 1)[0][0]]          # khoảng trắng giữa bông hoa và chữ
ys, xs = np.where(ink[:cut + 1]); x0, x1, y0, y1 = xs.min()-2, xs.max()+3, ys.min()-2, ys.max()+3
c = a[y0:y1, x0:x1]
gold = np.median(c[c[..., 2] < 90], axis=0)
alpha = np.clip((255 - c[..., 2]) / (255 - gold[2]), 0, 1)
al = Image.fromarray((alpha * 255).astype(np.uint8)).resize(((x1-x0)*8, (y1-y0)*8), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
al = al.point(lambda v: max(0, min(255, int((v - 128) * 4 + 128))))
out = Image.new('RGBA', al.size, tuple(int(v) for v in gold) + (0,)); out.putalpha(al)
out.save('logo_vcb.png'); b = io.BytesIO(); out.save(b, 'PNG')
open('logo.js', 'w').write("export const LOGO = 'data:image/png;base64,%s';\nexport const LOGO_RATIO = %.4f;\n" % (base64.b64encode(b.getvalue()).decode(), out.height / out.width))
print(a.shape, out.size, gold.astype(int))
