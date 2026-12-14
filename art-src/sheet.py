import sys, glob, os
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W,H,C=360,300,5
rows=(len(files)+C-1)//C
s=Image.new('RGB',(W*C,H*rows),(36,22,60))
for i,f in enumerate(files):
    im=Image.open(f).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb) if bb else im; im.thumbnail((W-10,H-24))
    x,y=(i%C)*W,(i//C)*H
    s.paste(im,(x+(W-im.width)//2,y+H-im.height-4),im); ImageDraw.Draw(s).text((x+6,y+4),os.path.basename(f),fill=(255,220,180))
s.save(out,quality=85)
