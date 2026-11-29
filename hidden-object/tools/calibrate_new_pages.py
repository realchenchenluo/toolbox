"""Register the November answer screenshots to clean source scans; keep QA outside runtime."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
QA = ROOT / 'qa/answers'


def read(path):
    return cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_COLOR)


def run():
    pages = json.loads((ROOT/'tools/new-pages.json').read_text(encoding='utf8'))
    layout = json.loads((ROOT/'qa/isolated-layout.json').read_text(encoding='utf8'))
    report = {}
    sift = cv2.SIFT_create(nfeatures=14000, contrastThreshold=.018)
    font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 19)
    for key, page in pages.items():
        original = read(ROOT/f'source-images/{key}.png')
        answer = read(QA/f'{key}-answer.png')
        cache = QA/f'{key}-transform.npy'
        if cache.exists():
            matrix = np.load(cache)
        else:
            k1,d1 = sift.detectAndCompute(cv2.cvtColor(answer,cv2.COLOR_BGR2GRAY),None)
            k2,d2 = sift.detectAndCompute(cv2.cvtColor(original,cv2.COLOR_BGR2GRAY),None)
            pairs = cv2.BFMatcher().knnMatch(d1,d2,k=2)
            good = [m for m,s in pairs if m.distance < .7*s.distance]
            matrix, inliers = cv2.findHomography(np.float32([k1[m.queryIdx].pt for m in good]), np.float32([k2[m.trainIdx].pt for m in good]), cv2.RANSAC, 3)
            assert matrix is not None and inliers.sum() > 50, key
            np.save(cache,matrix)
        aligned = cv2.warpPerspective(answer,matrix,(original.shape[1],original.shape[0]),borderValue=(255,255,255))
        x0,y0,x1,y1 = page.get('sceneBox',layout[key]['sceneBox'])
        hsv0 = cv2.cvtColor(original,cv2.COLOR_BGR2HSV)
        for yy in range(y0,min(y0+180,y1)):
            if np.mean(hsv0[yy,x0:x1,1] > 90) > .18:
                y0 = yy+3
        x0+=4; x1-=4; y1-=4
        hsv = cv2.cvtColor(aligned,cv2.COLOR_BGR2HSV)
        delta = np.abs(hsv[:,:,0].astype(int)-page['hue'])
        mask = ((hsv[:,:,1]>30)&(hsv[:,:,2]>100)&(np.minimum(delta,180-delta)<12)).astype(np.uint8)*255
        mask[hsv0[:,:,1]>35] = 0  # Printed headings and borders are not answers.
        crop = mask[y0:y1,x0:x1].copy()
        crop[:3]=0; crop[-3:]=0; crop[:,:3]=0; crop[:,-3:]=0
        crop = cv2.morphologyEx(crop,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
        count,labels,stats,_ = cv2.connectedComponentsWithStats(crop,8)
        regions = []
        for ci,(x,y,w,h,area) in enumerate(stats[1:],1):
            if area<65 or w*h<140: continue
            contours,_ = cv2.findContours((labels==ci).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
            poly = cv2.approxPolyDP(max(contours,key=cv2.contourArea),1.5,True).reshape(-1,2).tolist()
            regions.append({'box':[int(x),int(y),int(w),int(h)],'area':int(area),'poly':poly})
        regions.sort(key=lambda r:(r['box'][1]//75,r['box'][0]))
        reviewed = []
        for i,r in enumerate(regions,1):
            if i in page.get('drops',[]): continue
            cuts = page.get('splits',{}).get(str(i))
            if not cuts:
                reviewed.append(r); continue
            component = np.zeros(crop.shape,np.uint8)
            cv2.fillPoly(component,[np.array(r['poly'],np.int32)],255)
            for left,top,right,bottom in cuts:
                part = np.zeros_like(component); part[top:bottom,left:right] = component[top:bottom,left:right]
                contours,_ = cv2.findContours(part,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
                poly = cv2.approxPolyDP(max(contours,key=cv2.contourArea),1.5,True).reshape(-1,2).tolist()
                x,y,w,h = cv2.boundingRect(np.array(poly,np.int32))
                reviewed.append({'box':[x,y,w,h],'poly':poly,'area':int(np.count_nonzero(part))})
        regions = reviewed
        tiles = Image.new('RGB',(1000,160*((len(regions)+5)//6)),'#eee9df');d=ImageDraw.Draw(tiles)
        rgb = cv2.cvtColor(aligned[y0:y1,x0:x1],cv2.COLOR_BGR2RGB)
        for i,r in enumerate(regions):
            x,y,w,h=r['box']; pic=Image.fromarray(rgb[max(0,y-8):y+h+8,max(0,x-8):x+w+8]);pic.thumbnail((156,125))
            tx=i%6*166;ty=i//6*160;tiles.paste(pic,(tx+(166-pic.width)//2,ty+28+(125-pic.height)//2));d.text((tx+6,ty),str(i+1),font=font,fill='#302c25')
        tiles.save(QA/f'{key}-regions.jpg')
        report[key]={'sceneBox':[x0,y0,x1,y1],'regions':regions}
        print(key,page['title'],len(regions),[x0,y0,x1,y1],flush=True)
    (QA/'new-regions.json').write_text(json.dumps(report,separators=(',',':')),encoding='utf8')
    (ROOT/'tools/new-page-regions.json').write_text(json.dumps(report,separators=(',',':')),encoding='utf8')


if __name__=='__main__':run()
