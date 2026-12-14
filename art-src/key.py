"""Хромакей: убирает сплошной зелёный (#00ff00) или пурпурный (#ff00ff) фон, связанный с краем кадра. python3 key.py in.png out.png green|magenta"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, dst, key = sys.argv[1:4]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
k = g - np.maximum(r, b) if key == 'green' else np.minimum(r, b) - g   # «зелёность»/«пурпурность»
LO, HI = 40, 120                  # ниже LO — точно не фон, выше HI — точно фон
cand = k > LO
lab, _ = ndimage.label(cand)
edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]
bg = np.isin(lab, edge)
# полупрозрачная кайма только на границе с фоном
near = ndimage.binary_dilation(bg, iterations=3)
a = np.ones_like(k)
a[bg] = np.clip((HI - k[bg]) / (HI - LO), 0, 1)
a[bg & (k >= HI)] = 0
# внутри (стекло, просветы): сильный цвет ключа — тоже фон, слабый — подавить ореол по всей картинке
inner = (~bg) & (k > 100)
a[inner] = np.clip((150 - k[inner]) / 50, 0, 1)
band = (near & (a > 0)) | (k > 20)
# убрать цветной ореол (despill) в кайме
if key == 'green': g[band] = np.minimum(g[band], np.maximum(r[band], b[band]))
else:  # пурпур: убрать общую часть r и b над g
    sp = np.clip(np.minimum(r[band], b[band]) - g[band], 0, None); r[band] -= sp; b[band] -= sp
a = ndimage.binary_opening(a > 0.02, iterations=2) * a   # убрать соринки
out = np.dstack([r, g, b, a * 255]).clip(0, 255).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(dst)
print('ok')
