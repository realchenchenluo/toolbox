"""Append reviewed answer regions without changing existing level or target IDs."""
from pathlib import Path
import json, math
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
QA = ROOT/'qa/answers'


def build():
    book_path = ROOT/'assets/levels.js'
    book = json.loads(book_path.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
    pages = json.loads((ROOT/'tools/new-pages.json').read_text(encoding='utf8'))
    regions = json.loads((ROOT/'tools/new-page-regions.json').read_text(encoding='utf8'))
    folder = ROOT/'assets/calibrated'
    for key, page in pages.items():
        data = regions[key]; raw = data['regions']; names = page['labels']
        assert len(raw) == len(names), (key,len(raw),len(names))
        source = Image.open(ROOT/f'source-images/{key}.png').convert('L').crop(data['sceneBox'])
        mono = np.clip((np.array(source).astype(float)-95)*255/115,0,255).astype('uint8')
        scene = Image.fromarray(mono).quantize(colors=4,dither=Image.Dither.NONE).convert('RGB')
        scene.save(folder/f'{key}-scene.webp','WEBP',lossless=True,method=6)
        thumb = scene.copy();thumb.thumbnail((210,240));thumb.save(folder/f'{key}-thumb.webp','WEBP',quality=65,method=6)
        grouped = {a:g for g in page.get('merges',[]) for a in g};used=set();items=[];cards=[]
        for i,r in enumerate(raw,1):
            if i in used:continue
            ids=grouped.get(i,[i]);used.update(ids);polys=[raw[j-1]['poly'] for j in ids]
            mask=np.zeros(mono.shape,np.uint8);cv2.fillPoly(mask,[np.array(p,np.int32) for p in polys],255)
            dist=cv2.distanceTransform(mask,cv2.DIST_L2,5);ay,ax=np.unravel_index(np.argmax(dist),dist.shape)
            ys,xs=np.where(mask>0);l,t,rr,b=int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)
            isolated=np.where(cv2.dilate(mask,np.ones((7,7),np.uint8))>0,mono,255).astype('uint8')
            pic=Image.fromarray(isolated).crop((max(0,l-4),max(0,t-4),min(scene.width,rr+4),min(scene.height,b+4))).convert('RGB');pic.thumbnail((132,94),Image.Resampling.LANCZOS)
            card=Image.new('RGB',(144,106),'white');card.paste(pic,((144-pic.width)//2,(106-pic.height)//2));cards.append(card)
            j=len(items);items.append({'id':key+'-'+str(i),'label':names[i-1],'x':j%5*144,'y':j//5*106,'w':144,'h':106,'polygons':polys,'anchor':[int(ax),int(ay)],'bounds':[l,t,rr,b]})
        atlas=Image.new('RGB',(720,math.ceil(len(items)/5)*106),'white')
        for it,card in zip(items,cards):atlas.paste(card,(it['x'],it['y']))
        atlas.quantize(colors=4,dither=Image.Dither.NONE).save(folder/f'{key}-targets.webp','WEBP',lossless=True,method=6)
        level=next(l for l in book if l['id']==key)
        level.update(title=page['title'],scene=f'assets/calibrated/{key}-scene.webp',sprite=f'assets/calibrated/{key}-targets.webp',thumb=f'assets/calibrated/{key}-thumb.webp',items=items,calibrated=True,width=scene.width,height=scene.height)
        level.pop('expectedTargetCount',None)
        overlay=scene.copy();d=ImageDraw.Draw(overlay);font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',18)
        for j,it in enumerate(items):
            for poly in it['polygons']:d.line([tuple(p) for p in poly]+[tuple(poly[0])],fill='#b56e20',width=2)
            ax,ay=it['anchor'];d.rectangle((ax,ay,ax+40,ay+23),fill='#35543f');d.text((ax,ay-2),str(j+1),font=font,fill='white')
        overlay.thumbnail((850,1100));overlay.save(QA/f'{key}-final.jpg')
        print(key,page['title'],len(items),flush=True)
    book_path.write_text('window.HIDDEN_BOOK='+json.dumps(book,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    playable=[l for l in book if l.get('calibrated')]
    print('Playable:',len(playable),'targets:',sum(len(l['items']) for l in playable))


if __name__=='__main__':build()
