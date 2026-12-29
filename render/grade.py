import sys
from PIL import Image, ImageEnhance
for src,dst in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(src).convert('RGBA'); a=im.getchannel('A'); r=ImageEnhance.Color(im.convert('RGB')).enhance(1.22)
    r=ImageEnhance.Contrast(r).enhance(1.05); R,G,B=r.split()
    r=Image.merge('RGB',(R.point(lambda v:min(255,int(v*1.045))),G.point(lambda v:min(255,int(v*1.01))),B.point(lambda v:int(v*.95))))
    r.putalpha(a); r.save(dst,'WEBP',quality=84,method=5)
