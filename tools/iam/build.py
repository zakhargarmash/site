# Знак I AM: листы кадров для сайта из набора (webp-transparent) — маленькие PNG + тайминги в JSON.
# python3 -I tools/iam/build.py <папка I-AM-Kit> <site>
import sys,os,io,json,hashlib,colorsys
from PIL import Image
KIT,SITE=sys.argv[1],sys.argv[2];A=SITE+'/assets/'
SRC=(244,130,56);DST=(232,131,63)   # оранжевый набора → оранжевый сайта
def recolor(im):
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a and r>g>b and r-b>60:  # оранжевые пиксели и их края
                k=min(1,(r-b)/(SRC[0]-SRC[2]))
                px[x,y]=(round(r+(DST[0]-SRC[0])*k),round(g+(DST[1]-SRC[1])*k),round(b+(DST[2]-SRC[2])*k),a)
    return im
HEAD=(64,34,456,458);OWN=(100,30,412,460)
JOBS=[('quiet','02-quiet',HEAD,92),('dot','04-dot',HEAD,92),('terminal','06-terminal',HEAD,92),('glance','07-glance',HEAD,92),('confession','08-confession',HEAD,92),('heart','09-heart',HEAD,92),
      ('loading','11-loading',OWN,128),('e404','10-404',OWN,232),('done','12-done',OWN,48),('error','15-error',OWN,48)]
COLS=16;out={}
for key,n,box,h in JOBS:
    im=Image.open(f'{KIT}/webp-transparent/{n}.webp');frames=[];uniq={};seq=[]
    for i in range(im.n_frames):
        im.seek(i);f=im.convert('RGBA').crop(box);w=round(f.width*h/f.height);f=recolor(f.resize((w,h),Image.LANCZOS))
        k=hashlib.md5(f.tobytes()).hexdigest()
        if k not in uniq:uniq[k]=len(frames);frames.append(f)
        d=im.info.get('duration',40)
        if seq and seq[-1][0]==uniq[k]:seq[-1][1]+=d
        else:seq.append([uniq[k],d])
    W=frames[0].width;cols=min(COLS,len(frames));rows=-(-len(frames)//cols)
    S=Image.new('RGBA',(W*cols,h*rows))
    for j,f in enumerate(frames):S.paste(f,((j%cols)*W,(j//cols)*h))
    q=S.quantize(colors=96,method=Image.FASTOCTREE,dither=Image.Dither.NONE);b=io.BytesIO();q.save(b,'PNG',optimize=True);d=b.getvalue()
    name=f'iam-{key}-{hashlib.sha256(d).hexdigest()[:10]}.png'
    for old in [x for x in os.listdir(A) if x.startswith(f'iam-{key}-') and x.endswith('.png')]:os.remove(A+old)
    open(A+name,'wb').write(d)
    out[key]={'src':'/assets/'+name,'w':W,'h':h,'cols':cols,'rows':rows,'seq':seq}
    print(key,len(frames),len(d))
j=json.dumps(out,separators=(',',':')).encode();jn=f'iam-{hashlib.sha256(j).hexdigest()[:10]}.json'
for old in [x for x in os.listdir(A) if x.startswith('iam-') and x.endswith('.json')]:os.remove(A+old)
open(A+jn,'wb').write(j);print(jn,len(j))
# статичный знак: свой оранжевый; иконка вкладки — на тёмной плашке
svg=open(f'{KIT}/I-AM.svg',encoding='utf8').read().replace('#F48238','#E8833F').replace('#f48238','#E8833F')
fav=svg.replace('viewBox="-1 -14 116 116">','viewBox="-1 -14 116 116"><rect x="-1" y="-14" width="116" height="116" rx="22" fill="#0A0A0B"/>',1)
assert fav!=svg
for nm,data in [('iam-mark',svg),('iam-fav',fav)]:
    dd=data.encode();fn=f'{nm}-{hashlib.sha256(dd).hexdigest()[:10]}.svg'
    for old in [x for x in os.listdir(A) if x.startswith(nm+'-') and x.endswith('.svg')]:os.remove(A+old)
    open(A+fn,'wb').write(dd);print(fn)
mk=recolor(Image.open(f'{KIT}/I-AM.png').convert('RGBA'));bb=mk.getbbox();mk=mk.crop(bb)
from PIL import ImageDraw
for sz in (32,180):
    t=Image.new('RGBA',(sz,sz),(0,0,0,0));ImageDraw.Draw(t).rounded_rectangle((0,0,sz-1,sz-1),radius=round(sz*.19),fill=(10,10,11,255))
    m=mk.resize((round(mk.width*sz*.8/mk.height),round(sz*.8)),Image.LANCZOS);t.alpha_composite(m,((sz-m.width)//2,(sz-m.height)//2))
    b=io.BytesIO();t.save(b,'PNG');dd=b.getvalue();fn=f'iam-fav-{sz}-{hashlib.sha256(dd).hexdigest()[:10]}.png'
    for old in [x for x in os.listdir(A) if x.startswith(f'iam-fav-{sz}-')]:os.remove(A+old)
    open(A+fn,'wb').write(dd);print(fn)
mk.save('/tmp/iam-mark-big.png')
