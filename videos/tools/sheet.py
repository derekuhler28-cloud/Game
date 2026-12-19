# contact sheet: python3 tools/sheet.py out.jpg img1 img2 ...
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
tw, th = 360, 640; cols = min(5, len(files)); rows = (len(files)+cols-1)//cols
S = Image.new('RGB', (cols*tw, rows*th), 'black')
for i, f in enumerate(files):
    im = Image.open(f).resize((tw, th)); S.paste(im, ((i%cols)*tw, (i//cols)*th))
S.save(out, quality=88)
