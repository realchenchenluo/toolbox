"""Extract user-supplied workshop artwork and product portraits for the live UI."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw
import argparse
parser=argparse.ArgumentParser();parser.add_argument('reference',type=Path);args=parser.parse_args()
root=Path(__file__).resolve().parents[1];source=Image.open(args.reference).convert('RGB')
source=source.resize((1672,941),Image.Resampling.LANCZOS)
scene=source.crop((0,0,1672,596))
# Replace the two reference UI overlays with nearby clean sky, preserving the scene.
for rect,sample_x in [((25,8,635,160),650),((1330,22,1654,142),1306)]:
    x0,y0,x1,y1=rect;patch=Image.new('RGB',(x1-x0,y1-y0));d=ImageDraw.Draw(patch)
    for y in range(patch.height):d.line((0,y,patch.width,y),fill=source.getpixel((sample_x,min(y+y0,118))))
    mask=Image.new('L',patch.size,0);ImageDraw.Draw(mask).rectangle((8,8,patch.width-9,patch.height-9),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(4))
    scene.paste(patch,(x0,y0),mask)
scene=scene.crop((0,25,1672,596));scene.resize((1400,478),Image.Resampling.LANCZOS).save(root/'assets/workshop-art.webp',quality=88,method=6)
for name,rect in [('wool',(120,625,280,757)),('meat',(855,625,1014,757))]:
    source.crop(rect).resize((160,132),Image.Resampling.LANCZOS).save(root/f'assets/gift-{name}.webp',quality=92,method=6)
print('Saved supplied-reference workshop art and 2 product portraits.')
