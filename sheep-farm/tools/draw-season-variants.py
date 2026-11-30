"""Derive seasonal colors from the project's existing landscape and tree artwork."""
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1];assets=root/'assets';svg=(assets/'meadow-ui.svg').read_text(encoding='utf-8')
old=['#d7eef0','#edf6de','#c2dfa1','#e1edcd','#9ec17e','#c3dc9e','#b7d58e','#f7f9dd']
palettes={'summer':['#a3cbe7','#e1ebc4','#9ecf77','#cde2ae','#80a561','#a6cf7c','#93bc66','#f6efc8'],'autumn':['#b7d1df','#efe8ce','#d3c08b','#e6dbc0','#b7a176','#c5b57e','#bca26b','#f1e8cb'],'winter':['#b8cddf','#eff3ef','#dce8e5','#eef3ed','#b9cec8','#d6e4e3','#c3d8d5','#fffef6']}
for season,colors in palettes.items():
 s=svg
 for a,b in zip(old,colors):s=s.replace(a,b)
 (assets/f'meadow-{season}.svg').write_text(s,encoding='utf-8')
tree=Image.open(assets/'shade-tree.png').convert('RGBA')
for season in ['spring','autumn','winter']:
 im=tree.copy()
 for y in range(33):
  for x in range(im.width):
   r,g,b,a=im.getpixel((x,y))
   if a and g>r and g>b:
    shade=(r+g+b)/3
    if season=='autumn':rgb=(int(min(235,shade*1.65)),int(min(190,shade*1.1)),int(shade*.55))
    elif season=='winter':rgb=(int(min(248,shade*.7+130)),int(min(250,shade*.65+140)),int(min(246,shade*.6+145)))
    else:continue
    im.putpixel((x,y),(*rgb,a))
 d=ImageDraw.Draw(im)
 if season=='spring':
  for x,y in [(10,13),(17,8),(28,16),(13,25),(25,23)]:d.rectangle((x,y,x+2,y+1),fill='#f0c6cf');d.point((x+1,y),fill='#fff0c9')
 if season=='winter':
  for box in [(10,7,17,8),(17,3,25,5),(26,10,32,11),(6,16,12,17)]:d.rectangle(box,fill='#fffdf1')
 im.save(assets/f'tree-{season}.png')
print('Saved 3 seasonal landscapes and 3 tree variants.')
