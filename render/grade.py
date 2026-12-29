"""PNG renders -> the web frames. usage: grade.py <renderdir> <public/drink>"""
import glob, os, sys
from PIL import Image, ImageEnhance

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, "*.png"))):
    im = Image.open(f).convert("RGBA")
    rgb = ImageEnhance.Color(im.convert("RGB")).enhance(1.14)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.04)
    rgb.putalpha(im.getchannel("A"))
    rgb.save(os.path.join(dst, os.path.basename(f)[:-4] + ".webp"), quality=80, method=5)
