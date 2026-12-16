"""Layer original pixel wool, ears, hooves and a warm muzzle into each complete frame."""
from pathlib import Path
from PIL import Image, ImageDraw
import json

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
# The coat ramps are kept separate from the face so the rare coats never tint the muzzle.
RAMPS = {
    'normal': ['b7a999','d9cebe','f2ebda','fff8e9','fffefb'],
    'gift': ['bd8452','e3ae67','ffd48a','ffe6b8','fff5df'],
    'mint': ['568f84','75bd9d','a3e2b8','cef6d8','f0fff0'],
    'peach': ['c0766f','e69a87','ffbea6','ffdbbf','fff1d6'],
    'wish': ['88639e','ab88c8','d6b4ec','ebd6ff','fff3ff'],
    'skin': ['ae6953','d1886b','e7a882','f6c49e','ffdab5']
}
INK='#4f3b39'
TAN='#85604c'
LEGS='#f0bb87'
CREAM='#ffdfa3'
MOCHA='#714131'
HOOF='#573c33'
def stamp(d,x,y,rows,pal):
    for j,row in enumerate(rows):
        for i,ch in enumerate(row):
            if ch!='.':d.point((x+i,y+j),pal[ch])

def foot(d,x,y,dx,lift,far):
    # The pastern swings about a fixed knee, leaving the fleece still.
    x1=x+dx
    y1=y-lift
    d.line((x,19,x1,y1-1),INK,4)
    d.line((x,19,x1,y1-1),TAN if far else LEGS,2)
    if not far:d.line((x,20,x1,y1-3),CREAM)
    d.rectangle((x1-1,y1-2,x1+2,y1),HOOF)
    d.point((x1+1,y1-2),'#a36d4f')

def fleece(im,young,pose,wool,breed,idx):
    low=pose in ('lie','sleep')
    sit=pose=='sit'
    rest=low or sit
    cx=14 if young else 13
    cy=21 if rest else 18 if young else 16
    rx=(8 if young else 10) - int(sit)-int(not wool)
    ry=(6 if young else 8)-int(low)+int(sit)-int(not wool)
    if rest and idx and not sit: ry+=1;cy-=1
    mask=Image.new('L',(32,32))
    d=ImageDraw.Draw(mask)
    def puff(x,y,w,h):
        d.ellipse((x-w,y-h,x+w,y+h),fill=1)
    puff(cx,cy,rx-2,ry-2)
    if sit:puff(cx+3,cy-4,rx-4,ry-2)
    if wool:
        r=3
        for a,b in [(-.98,0),(-.74,-.77),(-.07,-1),(.63,-.88),(.95,-.2),(.91,.45),(.45,.93),(-.28,.94),(-.85,.68)]:
            puff(cx+round((rx-r)*a),cy+round((ry-r)*b),r,r-1 if low else r)
    else:
        puff(cx,cy,rx,ry)
    puff(cx-rx,cy-1,2,2)
    palette=['#'+v for v in RAMPS[('normal' if breed=='rainbow' else breed) if wool else 'skin']]
    d=ImageDraw.Draw(im)
    for y in range(1,31):
        for x in range(1,31):
            if not mask.getpixel((x,y)):
                if any(mask.getpixel((x+u,y+v)) for u,v in ((1,0),(-1,0),(0,1),(0,-1))):
                    d.point((x,y),INK)
                continue
            shadow=y-cy+(x-cx)*.17
            k=0 if shadow>=ry-.8 else 1 if shadow>=ry-3 else 2 if shadow>=1 else 3
            if not mask.getpixel((x,y-2)) and shadow<0:k=4
            if not mask.getpixel((x,y+1)) and shadow>=0:k=0
            if x<=cx-rx and y<=cy:k=4
            if wool:
                for ax,ay in [(-4,-2),(2,-4),(4,1),(-2,3),(-6,2)]:
                    a,b=x-cx-ax,y-cy-ay
                    if (a,b) in [(-1,-1),(0,-1),(-2,0)] and k>=2:k=4
                    if (a,b) in [(1,1),(0,2),(-1,2)] and k>=2:k-=1
            c=palette[k]
            if wool and breed=='rainbow':
                bands=['ff8892','ffb475','ffe775','87d798','65cde2','9e97ec','dc91d5']
                base=bytes.fromhex(bands[max(0,min(6,int((x-cx+rx+(y-cy)*.38)*7/(2*rx+1))))])
                c=tuple(base) if k in (2,3) else ('#fff2cb' if k==4 else '#bb7b8a')
            d.point((x,y),c)
    if not wool and breed!='normal':
        c='#'+RAMPS.get(breed,RAMPS['wish'])[2]
        d.line((cx-3,cy-1,cx-1,cy-1),c,2)

def portrait(d,x,y,young,down,closed,breed):
    # One-pixel catchlight and a pink inner ear remain readable on a phone.
    pal={'x':INK,'h':'#a29589','y':'#f2ebda','w':'#fff8e9','W':'#fffefb',
         'b':'#824a38','a':'#ad6a4b','t':'#cf865d','s':'#f3af79',
         'm':'#ffcf9c','p':'#fa977d','d':'#372834','r':'#ec806b','g':'#ffbf34'}
    if not young:
        stamp(d,x+9,y+2,['..xxx','.xssx','xapax','xbxx.','xx...'],pal)
    else:
        stamp(d,x+10,y+3,['.xxx','xssx','xax.','xx..'],pal)
    face=[
        '....xxxxxx....',
        '...xbttttax...',
        '..xbttssstax..',
        '..xattsttttx..',
        '..xatttttttx..',
        '..xbtttddttx..',
        '..xbattddttax.',
        '...xattddmmmx.',
        '...xbatttmmddx',
        '....xbatmmmmdx',
        '.....xbammmmx.',
        '......xxxxxx..']
    if down:
        face[8:] = ['...xbattmmmmax','....xbatmmmddx','.....xbammmdx.','......xxxxxx..']
    stamp(d,x,y+2,face,pal)
    if closed:
        stamp(d,x+6,y+7,['tttt','tddt','dttd'],pal)
    else:
        stamp(d,x+7,y+7,['Wd','dd','dd'],pal)
    stamp(d,x+4,y+9,['pp'],pal)
    if not down:d.line((x+9,y+12,x+10,y+12),MOCHA)
    if young:
        stamp(d,x-2,y+4,['.xxxxx..','xssttax.','xapppabx','.xaraxx.','..xxx...'],pal)
    else:
        stamp(d,x-2,y+5,['..xxxx..','.xstttxx','xstppabx','xapppbx.','xbabxx..','.xxx....'],pal)
    stamp(d,x+1,y-1,[
        '....xxxx...',
        '..xxWWWWxx.',
        '.xWWWwywWWx',
        'xWWwywWwywx',
        'xwwyywhyyhx',
        '.xhyhhxxhx.',
        '..xxxx..x..'],pal)
    if breed=='gift':stamp(d,x+1,y+2,['rx.r','rrgr','rx.r'],pal)
    if breed=='mint':d.line((x+2,y+2,x,y),'#468963',2)
    if breed=='wish':stamp(d,x+2,y+1,['.g.','gWg','.g.'],pal)

def sprite(stage,breed,wool,pose,idx):
    im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
    young=stage=='young'
    down=pose in ('eat','drink')
    low=pose in ('lie','sleep')
    sit=pose=='sit'
    blink=pose=='sleep' or (pose in ('idle','sit') and idx==1)
    if not (low or sit):
        phases=[(0,0),(0,0),(0,0),(0,0)]
        if pose=='walk':phases=[(2,0),(0,2),(-2,0),(0,0)]
        for i,x in enumerate([12,20,9,17] if young else [11,21,6,16]):
            far=i<2
            shift,lift=phases[(idx+[2,0,0,2][i])%4]
            foot(d,x,28 if far else 29,shift,lift,far)
    else:
        foot(d,20,29,0 if sit else 3,0,True)
        d.rounded_rectangle((6,25,16,29),2,fill=LEGS,outline=INK)
        d.rectangle((14,27,17,29),INK)
    fleece(im,young,pose,wool,breed,idx)
    if sit:foot(d,18,29,0,0,False)
    elif low:
        d.line((15,27,22,27),INK,4)
        d.line((15,27,21,27),LEGS,2)
        d.rectangle((21,26,24,28),HOOF)
    x=14 if young else 17
    y=(11 if young else 12) if down else (14 if pose=='sleep' else 12) if low else 8 if young else 6
    if sit:y+=1
    if not young and not down and not low:
        d.line((18,y+11,21,y+15),'#a6392b',2)
        d.rectangle((19,y+14,22,y+17),INK)
        d.rectangle((20,y+14,21,y+16),'#feb63e')
        d.point((20,y+14),'#fff4a4')
    portrait(d,x,y,young,down,blink,breed)
    if down:
        mx,my=x+12,y+11
        if pose=='drink':
            d.point((mx,my),'#58312c' if idx!=1 else '#ef9c83')
            if idx:d.line((mx-idx,my+2,mx+1,my+2),'#a9eeff')
            if idx==2:d.point((mx-2,my+1),'#5ac2e8')
        else:
            d.line((mx-4+idx,my+2,mx-1,my+1),'#608737',2)
            d.point((mx-3+idx,my+2),'#dbed82')
    return im

out = ASSETS / 'sheep'
out.mkdir(exist_ok=True)
sequences = [('idle', 2, 700), ('walk', 4, 130), ('sit', 2, 800),
             ('eat', 3, 280), ('drink', 3, 320), ('lie', 2, 900), ('sleep', 2, 1000)]
manifest = {'schema': 2, 'frameSize': [32, 32], 'columns': 4,
            'runtime': 'Complete PNG frames; switch img.src discretely and mirror the whole image.',
            'sequences': [{'name': name, 'row': row, 'frames': count, 'frameMs': ms}
                          for row, (name, count, ms) in enumerate(sequences)], 'variants': []}
asset_manifest = {'schema': 2, 'direction': 'Original pixel sheep, warm tan face, drooping ears, complete-frame animation', 'assets': []}
for stage in ('adult', 'young'):
    for breed in ('normal', 'gift', 'mint', 'peach', 'wish', 'rainbow'):
        for woolly in (True, False):
            prefix = f"{stage}-{breed}-{'wool' if woolly else 'shorn'}"
            atlas = Image.new('RGBA', (128, 32 * len(sequences)))
            frames = []
            for row, (pose, count, ms) in enumerate(sequences):
                for index in range(count):
                    frame = sprite(stage,breed,woolly,pose,index)
                    filename = f"{prefix}-{pose}-{index}.png"
                    frame.save(out / filename)
                    if index == 0 and pose != 'walk': frame.save(out / f"{prefix}-{pose}.png")
                    atlas.alpha_composite(frame, (index * 32, row * 32))
                    frames.append({'pose': pose, 'frame': index, 'x': index * 32, 'y': row * 32, 'path': filename})
                    asset_manifest['assets'].append({'path': 'assets/sheep/' + filename, 'size': [32, 32], 'source': {'kind': 'project-authored', 'tool': 'tools/draw-sheep-sprite.py'}, 'license': 'Original project artwork', 'approval_status': 'user-review'})
            atlas.save(out / f'{prefix}-sequence.png')
            manifest['variants'].append({'name': prefix, 'sheet': prefix + '-sequence.png', 'frames': frames})
(out / 'sequences.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
(ASSETS.parent / 'tools' / 'sheep-asset-manifest.json').write_text(json.dumps(asset_manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print('Saved 432 complete animation frames and 24 sequence sheets; runtime never crops an atlas.')
