"""Layered pixel village. Reuse the valley's drawing palette without slicing animal art."""
from pathlib import Path
from random import Random
from PIL import Image,ImageDraw
from math import sin,cos
import runpy
out=Path(__file__).resolve().parents[1]/'assets'
art=runpy.run_path(str(Path(__file__).with_name('draw-valley.py')))
ctx=art['valley'].__globals__
box,spot,poly,tree,barn,mill=[art[n] for n in ('box','spot','poly','tree','barn','windmill')]
def start(width=480,height=96):
    global img,d,rng
    rng=Random(65)
    img=Image.new('RGBA',(width,height))
    d=ImageDraw.Draw(img)
    ctx.update(img=img,d=d,rng=rng,season=0)
def save(name):img.save(out/(name+'.png'),optimize=True)
def hut(x,y,r,roof,wall):
    spot(x,y,r+4,'52672b88',3)
    box(x-r,y-r,2*r,r,'704732')
    box(x-r+2,y-r+2,2*r-4,r-3,wall)
    for j in range(r//4):box(x-r+1,y-3-j*4,2*r-4,1,'9e623e')
    poly('683e32',(x-r-3,y-r+3),(x-r//2,y-r*2),(x+r//2,y-r*2),(x+r+3,y-r+3))
    poly(roof,(x-r-1,y-r),(x-r//2+1,y-r*2+1),(x+r//2-1,y-r*2+1),(x+r+1,y-r))
    box(x-r//2,y-2*r,6,2,'ffc67c')
    box(x-r+4,y-r+3,6,r-3,'63402d')
    box(x+1,y-r+4,7,6,'5c443c')
    box(x+2,y-r+5,5,4,'ffd177')
    box(x+4,y-r+5,1,4,'97714d')
def tower(x,y,w,h,clock=False):
    spot(x,y,w+3,'41492c66',3)
    box(x-w,y-h,2*w,h,'644444')
    box(x-w+2,y-h,2*w-4,h-1,'dfad83' if clock else '9cafc0')
    box(x-w+3,y-h,6,h-1,'ffdfa2' if clock else 'e0e1db')
    for j in range(h//8):box(x-w+1,y-j*8-1,2*w-2,1,'916751' if clock else '70768a')
    poly('653e3d',(x-w-3,y-h+3),(x,y-h-w-3),(x+w+3,y-h+3))
    poly('3f6980' if clock else 'ca4c33',(x-w,y-h+1),(x,y-h-w-2),(x+w,y-h+1))
    box(x,y-h-w-9,1,8,'663934')
    box(x+1,y-h-w-9,7,4,'e5392e')
    if clock:
        spot(x,y-h+11,7,'70462e');spot(x,y-h+11,6,'fff8dc')
        box(x,y-h+7,1,5,'5e4030');box(x,y-h+11,4,1,'5e4030')
        box(x-3,y-9,6,9,'4b3931')
def market(x,y):
    box(x-17,y-17,35,18,'723d2a');box(x-15,y-15,31,9,'5b3c29')
    for i in range(7):
        col=['ff6247','fff5ba'][i%2]
        box(x-20+i*6,y-22,6,8,col);spot(x-17+i*6,y-14,3,col)
    box(x-19,y-7,40,7,'b26c32');box(x-19,y-7,40,1,'ffdf92')
    for i in range(9):spot(x-15+4*i,y-8,2,['ef5144','e58d2b','9ed760'][i%3])
def greenhouse(x,y):
    box(x-23,y-17,46,17,'437269');box(x-22,y-16,44,14,'86d5c6')
    poly('326259',(x-26,y-16),(x-13,y-29),(x+13,y-29),(x+26,y-16))
    poly('7aced0',(x-22,y-17),(x-12,y-27),(x+12,y-27),(x+21,y-17))
    for j in range(6):
        t=x-20+8*j
        d.line((t+4-j*2,y-27,t,y-16,t,y-4),fill='#fff8bd')
        spot(t+2,y-5,3,'519440')
        spot(t+2,y-6,1,'ffbc32')
    box(x-4,y-14,8,14,'28574c');box(x-3,y-13,6,12,'906344')
for season,name in enumerate(art['names']):
    start()
    ctx.update(season=season,rng=Random(408))
    # Buildings move onto a separate progression layer.
    ctx.update(windmill=lambda x,y:None,barn=lambda x,y:None)
    art['valley']()
    save('home-'+name)
for level in range(1,9):
    start()
    if level==1:
        hut(354,80,17,'98714b','d3995a')
        for i in range(4):
            box(316+i*6,73,6,7,'8d6131');box(317+i*6,74,4,5,'f7be40')
        box(329,66,7,7,'ecac30')
    else:
        barn(356,80)
        tower(394,80,8,21)
    if level>=3:mill(106,80)
    if level>=4:tower(315,81,10,30)
    if level>=5:market(180,85)
    if level>=6:greenhouse(265,82)
    if level>=7:tower(138,80,11,41,True)
    if level>=8:
        hut(57,80,16,'477284','f3ce76');hut(424,80,17,'c04939','f7b46e')
        market(220,82)
        for i in range(37):
            x=150+i*4;y=48+int(4*sin(i*.35))
            box(x,y,4,1,'735125')
            if i%2:poly(['da342b','ffc034','4e96c0'][i%3],(x,y),(x+4,y),(x+2,y+5))
    save('town-'+str(level))
for land in range(1,4):
    start()
    for j,c in enumerate([['429fce','82cbe8','cff6ff'],['7084c4','a1c6f0','d5edfb'],['44bcdf','68daf0','acf1ff']][land-1]):
        box(0,j*32,480,32,c)
    spot(295,23,13,'fff0ac')
    for x in range(0,480,73):
        y=rng.randrange(10,32)
        for k in range(7):spot(x+rng.randrange(-14,14),y-rng.randrange(-3,3),rng.randrange(4,11),'fffbe9',4)
    if land<3:
        for k in range(2):
            for x in range(-28,540,61):
                h=rng.randrange(5,29)+k*15
                poly(['687fbc','526ba0'][k],(x-74,85),(x-5,h+7),(x,h),(x+70,85))
                poly(['adcfe3','819fce'][k],(x-74,85),(x,h),(x-10,h+33),(x-6,h+49),(x,85))
                poly('f5fcff',(x-23,h+25),(x,h),(x+17,h+20),(x+4,h+12),(x-3,h+23),(x-6,h+13))
        for x in range(480):
            h=round(69+6*cos(x/43))
            box(x,h,1,100,['83bd58','daebff'][land-1])
            if rng.random()<.14:
                t=rng.randrange(9,27)
                box(x,h-4,2,6,'5f5457')
                for j in range(3):
                    y=h-t+j*5
                    poly('205d52',(x-j-5,y+10),(x,y-2),(x+j+5,y+10))
                    if land==2:poly('ffffff',(x-j-4,y+6),(x,y-3),(x+j+4,y+7))
        hut(280,84,17,'8d4137','f9c06d')
        mill(114,82)
        if land==2:
            box(272,49,18,3,'ffffff')
            for _ in range(90):box(rng.randrange(480),rng.randrange(70),2,2,'ffffff')
    else:
        box(0,45,480,51,'119ec5');box(0,60,480,30,'34c7cf')
        for _ in range(140):box(rng.randrange(480),rng.randrange(46,79),rng.randrange(2,16),1,'89f7e5')
        for x in range(480):
            y=round(78+3*sin(x/31))
            box(x,y-2,1,28,'fffdf0');box(x,y,1,24,'ffd975')
        for x in [21,59,113,346,386,441]:
            y=rng.randrange(28,61)
            d.line((x,85,x+6,y),fill='#985831',width=5)
            for a in range(8):
                t=a*.78
                dx=x+6+int(24*cos(t));dy=y+int(10*sin(t))
                poly(['1b8653','5ab447'][a%2],(x+6,y),(dx,dy-5),(dx+3,dy+6))
            spot(x+6,y+4,3,'955632')
        tower(184,80,10,32)
        poly('fff1ce',(254,56),(268,37),(268,56))
        box(252,57,22,3,'b84e25')
    save('region-'+str(land))
# Painted event stamps and dock icons.
for k in range(11):
    start(32,32)
    if k in [0,1]:
        if k==0:
            for i in range(3):
                x=5+i*8
                box(x+3,8,2,21,'99642d')
                for j in range(3):
                    spot(x+2,12+j*4,3,'eda320');spot(x+6,10+j*4,3,'ffd345')
                spot(x+4,6,2,'ffd55b')
        else:
            for i in [8,15,22]:d.line((i,21,i-4,29),fill='#3c9cd7',width=3)
            for j,c in enumerate(['426784','94bed3','d5f0fe']):
                for x,y,r in [(9,14,6),(15,10,8),(24,14,6)]:spot(x,y-j,r-j,c)
    if k==2:market(16,28)
    if k==3:img=Image.open(out/'sheep/young-normal-wool-idle.png')
    if k==4:
        for i in range(10):box(11+i,14-i,10-i,4,'f49036')
        poly('b65324',(12,9),(16,14),(24,16),(19,21),(20,30),(12,26),(4,29),(6,21),(1,15),(9,14))
        poly('ffde51',(12,11),(15,16),(21,17),(17,21),(18,27),(12,24),(6,27),(8,20),(4,16),(10,16))
    if k==5:hut(16,29,12,'cc4d35','e9b34c')
    if k==6:
        box(7,2,18,18,'8c5124');box(9,3,14,15,'ffc138');box(10,3,4,13,'fff2a2')
        for i in [2,23]:
            box(i,5,7,10,'a96820');box(i+2,7,3,5,'ffee96')
        box(13,18,6,8,'f2a630');box(8,24,16,6,'87522c');box(11,25,10,3,'ffd864')
    if k==7:img=Image.open(out/'pal-collie.png').resize((32,28),Image.Resampling.NEAREST)
    if k==8:
        box(2,6,28,21,'7a462b');box(3,7,26,18,'ffedb5');poly('e5b261',(3,7),(16,19),(28,7));box(13,15,7,6,'c64b34')
    if k==9:
        box(2,5,28,23,'75543a');box(4,6,24,19,'f5dc98');box(7,8,3,16,'ab643e')
        for j in range(3):box(13,10+4*j,12,1,'7f6131')
    if k==10:
        spot(15,16,14,'494634');spot(15,16,12,'b7f5df')
        poly('e85e30',(7,24),(13,14),(23,6),(18,19));spot(15,16,2,'fff9cf')
    save('news-'+str(k))
