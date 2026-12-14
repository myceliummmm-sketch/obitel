"""Стикеры и предметы → assets/art/stick-NN.webp (800×600, низ по центру) и obj-NN[-b].webp (600×600, центр)."""
import os, glob, re
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'obitel-app', 'assets', 'art')
def fit(src, W, H, bottom):
    im = Image.open(src).convert('RGBA'); im = im.crop(im.getbbox())
    k = min((W - 16) / im.width, (H - 8) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c.alpha_composite(im, ((W - im.width) // 2, H - im.height if bottom else (H - im.height) // 2)); return c
for f in sorted(glob.glob(os.path.join(HERE, 'stick', 'card*.png'))):
    n = re.search(r'card(\d\d)', f).group(1); fit(f, 800, 600, True).save(os.path.join(OUT, f'stick-{n}.webp'), quality=82, method=6)
for f in sorted(glob.glob(os.path.join(HERE, 'obj', 'obj*.png'))):
    n = re.search(r'obj(\d\d(-b)?)', f).group(1); fit(f, 600, 600, False).save(os.path.join(OUT, f'obj-{n}.webp'), quality=82, method=6)
print('ok')
# корешки книг (книга 1:3 по центру, обрезка по высоте) и лицо пробной карты (720×1080)
for f in sorted(glob.glob(os.path.join(HERE, 'extra', 'books-*.png'))):
    h = re.search(r'books-([a-z]+)', f).group(1); im = Image.open(f).convert('RGB')
    w = im.height // 3; x = (im.width - w) // 2
    im.crop((x, 0, x + w, im.height)).resize((160, 480), Image.LANCZOS).save(os.path.join(OUT, f'book-{h}.webp'), quality=80, method=6)
for f in sorted(glob.glob(os.path.join(HERE, 'extra', 't0-*.png'))):
    h = re.search(r't0-([a-z]+)', f).group(1)
    Image.open(f).convert('RGB').resize((720, 1080), Image.LANCZOS).save(os.path.join(OUT, f't0-{h}.webp'), quality=80, method=6)
# детали предметов: обрезка по содержимому, длинная сторона 640
for f in sorted(glob.glob(os.path.join(HERE, 'parts', '*.png'))):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); bb = im.getbbox()
    if not bb: continue
    im = im.crop(bb); im.thumbnail((640, 640), Image.LANCZOS)
    im.save(os.path.join(OUT, f'part-{k}.webp'), quality=82, method=6)
