"""Rebuild the hand-pixelled valley, field tiles and companions, no input art required."""
from pathlib import Path
from random import Random
from math import sin, cos, pi
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parents[1] / 'assets'
names = ['spring', 'summer', 'autumn', 'winter']
def box(x,y,w,h,c):
    d.rectangle((x,y,x+w-1,y+h-1),fill='#'+c)
def poly(c,*points):
    d.polygon(points,fill='#'+c)
def spot(x,y,r,c,h=None):
    h = h or r
    d.ellipse((x-r,y-h,x+r,y+h),fill='#'+c)
def pick(values):
    return values[season]
def foliage(x,y,r,p):
    spot(x,y,r,p[0],r*3//4)
    for j in range(1,4):
        for i in range(10):
            a=rng.random()*pi*2
            dx=int(cos(a)*r*.65)
            dy=int(sin(a)*r*.48)
            if dy + dx//3 > r*(.75-.25*j):continue
            spot(x+dx-j//2,y+dy-j+1,max(1,int(rng.uniform(.28,.48)*r)),p[j])
    for i in range(r):
        box(x+rng.randint(-r+1,r-1),y+rng.randint(-r//2,r//3),2,1,rng.choice(p[1:]))
def tree(x,y,r):
    box(x-2,y-r-2,4,r+3,'71483d')
    box(x-2,y-r,1,r,'ac7951')
    foliage(x,y-r-3,r,pick([
        ['39654a','68973d','96bf49','d4e96c'],['235646','3f874b','75b843','b4d94e'],
        ['8b452f','c75d28','ef9330','ffd05a'],['607796','94b5ce','d3eaef','fffef7']]))
def windmill(x,y):
    poly('79433b',(x-10,y),(x-5,y-25),(x+5,y-25),(x+10,y))
    poly('ffe3ad',(x-8,y),(x-4,y-25),(x+4,y-25),(x+8,y))
    poly('d49b72',(x+3,y-24),(x+4,y-24),(x+8,y),(x+2,y))
    box(x-3,y-8,6,8,'794236')
    box(x-1,y-16,3,4,'47414c')
    poly('ad4130',(x-8,y-23),(x,y-34),(x+8,y-23))
    box(x-8,y-23,16,2,'763634')
    for i in range(4):
        a=i*pi/2+.63
        for j in range(1,24):
            u,v=x+int(j*cos(a)),y-24+int(j*sin(a))
            box(u,v,2,2,'864635')
            if j>6:
                for k in range(1,5):
                    box(u+round(k*sin(a)),v-round(k*cos(a)),2,2,'d58f55' if j%5==2 or k==4 else 'fff7d9')
    spot(x,y-24,3,'814032')
    spot(x-1,y-25,1,'ffb654')
def barn(x,y):
    box(x-25,y-19,54,20,'913b30')
    for i in range(16):box(x-24+i*3,y-19,2,19,'ce5133')
    box(x+9,y-34,5,15,'824032')
    box(x+8,y-35,7,3,'623638')
    for i in range(3):spot(x+11+i*3,y-40-i*4,i+1,'fff9ec')
    poly('733944',(x-29,y-17),(x-17,y-32),(x+18,y-32),(x+32,y-17))
    poly('e97538',(x-18,y-31),(x+17,y-31),(x+29,y-19),(x-11,y-19))
    for i in range(4):box(x-10+i*2,y-30+i*3,27,1,'bf4a2e')
    poly('ffecbc',(x-29,y-17),(x-17,y-33),(x-2,y-17))
    poly('d94e34',(x-25,y-17),(x-17,y-29),(x-6,y-17))
    box(x-19,y-23,5,5,'6b3e35')
    for k in [-25,-6,24]:box(x+k,y-16,2,16,'ffda9d')
    box(x-22,y-12,13,13,'ffe8bd')
    box(x-21,y-11,11,11,'90352a')
    d.line((x-21,y-11,x-11,y-1),'#ffdf9f')
    d.line((x-11,y-11,x-21,y-1),'#ffdf9f')
    for k in [0,13]:
        box(x+k,y-13,8,8,'ffd992')
        box(x+k+1,y-12,6,6,'573742')
        box(x+k+3,y-12,1,6,'fcbe72')
    if season==3:box(x-15,y-32,34,3,'fffff4')
def valley():
    for i,c in enumerate(['62b5ec','74c7f6','8bd6fd','ace5fc','cbf2ff']):box(0,i*11,480,12,c)
    for x,y,h in [(22,21,11),(129,14,6),(195,29,9),(333,14,10),(458,25,14)]:
        for k,c in enumerate(['d5efff','fffdf0']):
            for a,b,r in [(-2,0,1),(-1,-.6,1.35),(.6,-.2,1.15),(1.6,0,.8),(2.5,.3,.48)]:
                spot(x+int(a*h),y+int(b*h)-k*3,int(h*r),c,int(h*r*.78))
            box(x-3*h,y+h//3-k*3,6*h,h//2,c)
        box(x+3*h+3,y+1,6,2,'fffeef')
    for x,h in [(5,33),(60,24),(121,33),(168,41),(231,28),(291,35),(354,24),(381,30),(467,35)]:
        y=57-h
        poly('84b7d5',(x-h*2,58),(x-12,y+8),(x-4,y+6),(x,y),(x+10,y+8),(x+14,y+7),(x+h*2,58))
        poly('6e9fc8',(x,y),(x+9,y+8),(x+14,y+7),(x+h*2,58),(x+13,58))
        poly('eefbff',(x-20,y+14),(x-12,y+8),(x-4,y+6),(x,y),(x+10,y+8),(x+14,y+7),(x+25,y+16),(x+12,y+11),(x+9,y+13),(x+1,y+8),(x-8,y+15),(x-11,y+11))
    for k,c in enumerate(pick([['62a8aa','6ebc88','a2d257'],['48959b','49a36d','86c23e'],['80a5a0','b8b45e','eda947'],['8db5cb','abcddc','daecfa']])):
        for x in range(480):
            h=int(45+k*9+5*sin(x/26+k*2)+4*cos(x/39))
            box(x,h,1,96-h,c)
            if k<2 and rng.random()<.23:spot(x,h,rng.randint(1,4),c)
    box(0,65,480,23,pick(['bbd957','94d34b','f3bd4c','ecf6ff']))
    poly('59bace',(152,62),(257,62),(275,65),(231,70),(262,74),(301,77),(328,92),(200,91),(220,80),(212,72),(232,66),(160,65))
    for _ in range(37):box(rng.randrange(160,244),rng.randrange(63,66),rng.randint(2,9),1,'acf1ea')
    for x in range(6,480,11):
        if x<150 or x>280:tree(x,66,rng.randint(2,6))
    for x in range(5,480,9):
        if x<118 or x>380:tree(x,77,rng.randint(6,11))
    windmill(103,76)
    barn(359,77)
    poly('f6d182',(344,77),(351,77),(370,84),(409,95),(365,95),(362,86))
    for x in range(480):
        y=81+int(2*cos(x/12))
        box(x,y,1,96-y,pick(['70b548','54a747','c98338','c1d8eb']))
        if rng.random()<.15:box(x,y-2,1,4,'997440')
    for x in [20,47,76,147,166,303,319,396,430,462]:
        tree(x,rng.randint(81,87),rng.randint(7,16))
    for x in range(0,480,6):
        p=pick([['376049','50863e','80b93a','bfda56'],['28583e','368251','55a938','a8cd46'],['773b36','ac4d2d','de7123','fda845'],['6781a3','96aec9','bfd9f2','faffff']])
        foliage(x,95,rng.randint(4,11),p)
    for _ in range(140):
        x,y=rng.randint(0,479),rng.randrange(85,96)
        box(x,y,2,2,rng.choice(['ffdc61','fffbd3','ffb0b5'] if season!=3 else ['ffffff']))
    for x in [260,273,283]:
        y=int(18+6*sin(x/5))
        d.line((x,y,x+3,y+2,x+6,y-1),'#4a798c')
def turf():
    g=pick([['a6d973','9ad26c','afdf7e','83c465','d2ed86'],['7eca66','76c461','87d46d','5aaf60','b2e773'],['e4b957','dfaf50','ebbf5f','cc9440','ffdb84'],['e0f2ff','d7ebf8','edf8ff','c1ddf3','ffffff']])
    box(0,0,128,96,g[0])
    for _ in range(45):
        x,y=rng.randint(0,127),rng.randint(0,95)
        c=rng.choice(g[1:3])
        spot(x,y,rng.randint(6,16),c,rng.randint(2,6))
    for i in range(55):
        x,y=rng.randint(0,127),rng.randint(0,95)
        box(x,y,3,1,g[3])
        box(x+1,y-1,1,1,g[3])
        box(x+3,y,1,1,g[4])
    for i in range(11):
        x,y=rng.randint(0,127),rng.randint(0,95)
        if season!=3:
            box(x,y,2,3,'64983e')
            box(x-1,y+1,4,1,'64983e')
            spot(x,y-1,1,rng.choice(['fffde5','ffb8c2','ffec76'] if not season else ['fffde5','fc9841']))
            box(x,y-1,1,1,'e58d36')

for season,name in enumerate(names):
    rng=Random(408)
    for render,w,h in [(valley,480,96),(turf,128,96)]:
        img=Image.new('RGB',(w,h))
        d=ImageDraw.Draw(img)
        render()
        img.save(out/(render.__name__+'-'+name+'.png'),optimize=True)

# Row order: collie, duck, tabby, rabbit. Draw one complete image per pose.
for idx,kind in enumerate(['collie','duck','cat','rabbit']):
    img=Image.new('RGBA',(28,24))
    d=ImageDraw.Draw(img)
    spot(13,21,11,'2b413a55',2)
    ink='42333c'
    back=['a95224','e58b29','4b5069','cc9490'][idx]
    coat=['f79436','ffe452','9696ae','fff1df'][idx]
    cream='fffbea'
    for x in [7,15]:
        box(x,17,4,5,ink)
        box(x+1,18,2,3,cream if idx!=1 else 'ff843c')
    if idx!=3:
        for j in range(5):
            y=[7,10,5][idx]+j
            box(2+j,y,4,5,ink)
            box(3+j,y+1,2,3,cream if j<2 else coat)
    else:spot(5,15,3,ink);spot(5,15,2,cream)
    spot(12,14,9,ink,6)
    spot(12,14,8,back,5)
    spot(12,13,7,coat,4)
    if idx!=1:
        for x in [12,20]:
            y=[3,0,2,0][idx]
            box(x,y,4,9,ink)
            box(x+1,y+1,2,7,'f39a85')
            if idx!=3:box(x-1,y+3,6,6,ink)
    spot(18,11,7,ink,6)
    spot(18,11,6,coat,5)
    if idx==2:
        for x in [15,18,21]:box(x,6,1,2,ink)
    spot(19,14,5,cream if idx!=1 else coat,2)
    if idx==0:box(18,6,2,7,cream)
    for x in [15,21]:box(x,10,2,3,ink);box(x,10,1,1,cream)
    if idx==1:box(21,12,6,3,ink);box(21,12,5,2,'ff8b20')
    else:box(18,13,3,2,'d86b62' if idx==3 else ink)
    box(13,13,2,1,'fa9178')
    img.save(out/('pal-'+kind+'.png'))

for art in ['barn','rock']:
    img=Image.new('RGBA',(32,32))
    d=ImageDraw.Draw(img)
    spot(16,27,15,'3c543375',4)
    if art=='barn':
        box(4,12,24,17,'623633')
        box(5,12,22,15,'ce4930')
        for i in range(5):box(6+5*i,13,1,14,'fc8a40')
        box(9,16,14,12,'fff4c9')
        box(11,18,10,10,'503339')
        poly('693431',(0,14),(7,5),(16,1),(24,5),(31,14))
        poly('dd4327',(4,13),(8,6),(16,3),(23,6),(28,13))
        box(1,13,30,2,'fff2b9')
        box(13,7,6,5,'702d2a')
        box(14,8,4,3,'ffdb50')
    else:
        poly('495353',(2,24),(3,16),(12,7),(21,7),(29,16),(30,23),(25,27),(5,27))
        poly('777780',(4,23),(5,16),(12,9),(20,9),(27,17),(27,22),(23,25),(7,25))
        poly('b3b3a3',(5,19),(6,15),(12,9),(19,9),(21,15),(14,20))
        box(12,9,6,2,'e4ddc2')
        box(18,19,7,3,'565963')
        box(22,24,7,2,'63943c')
    img.save(out/('trail-'+art+'.png'))

for trim in ['flags','flowers','stars']:
    img=Image.new('RGBA',(60,12))
    d=ImageDraw.Draw(img)
    def cord(x):return int(4*sin(pi*x/60))
    for x in range(60):
        box(x,cord(x),1,1,'634335')
    for i,c in enumerate(['ec5535','ffbc38','3b9dd4','f782a2','48b48f']):
        x=6+i*12
        y=cord(x)+1
        if trim=='flags':
            poly('834732',(x-4,y),(x+4,y),(x,y+6))
            poly(c,(x-3,y),(x+3,y),(x,y+5))
        if trim=='flowers':
            box(x-5,y+2,11,2,'447035')
            for a,b in [(2,0),(-2,0),(0,-2),(0,2)]:
                spot(x+a,y+b+2,1,'fff9de' if i%2==0 else 'ff98a0')
            spot(x,y+2,1,'f29225')
        if trim=='stars':
            spot(x,y+2,4,'ffb11f77')
            box(x-3,y+2,7,1,'ffdc4f')
            box(x,y-1,1,7,'ffdc4f')
            spot(x,y+2,1,'fffbd7')
    img.save(out/('trim-'+trim+'.png'))


# Rails run in front of a cool cast shadow. Their petal clusters sit at the posts.
img=Image.new('RGBA',(96,14))
d=ImageDraw.Draw(img)
box(0,6,96,5,'48512e36')
box(0,3,96,5,'784632')
box(0,3,96,1,'f9ce7f')
box(0,4,96,2,'cf8548')
box(0,6,96,1,'ad613a')
for x in [2,27,50,74]:
    spot(x+3,10,6,'3657374a',2)
    box(x,1,6,10,'79432b')
    box(x+1,0,4,10,'ad6538')
    box(x+1,1,3,8,'eca257')
    box(x+1,0,4,2,'ffe099')
    box(x+1,2,1,7,'ffbf6e')
    box(x+3,4,1,1,'885036')
    box(x+3,5,1,1,'ffcc6e')
    for a,b in [(-2,9),(1,10),(5,10),(6,8)]:
        box(x+a,b,2,3,'508748')
        box(x+a,b-1,1,2,'95c34b')
    if x in (2,50):
        for a,b in [(6,7),(9,9),(-2,9)]:
            box(x+a,b-1,1,3,'fff6da')
            box(x+a-1,b,3,1,'fff6da')
            box(x+a,b,1,1,'f58c32')
img.save(out/'paddock-rail.png')
