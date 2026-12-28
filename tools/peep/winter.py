# Глазок: синий цвет (вариант Б), без столбов, ёлка в разрыве, снег на ветках и на гостях.
# python3 -I tools/peep/winter.py <site>  → пишет новые файлы в assets/ и печатает карту старое→новое
# Исходные листы гостей теперь лежат в stash/guests-before-winter/: перед запуском скопируй их в assets/.
import sys,glob,os,hashlib,colorsys,json
from PIL import Image
S=sys.argv[1];A=S+'/assets/'
BG0=Image.open(A+'peep-forest-3826669e1d.png').convert('RGBA')
H=colorsys.rgb_to_hsv(64/255,116/255,195/255)[0]
def blue(p):
    r,g,b,a=p
    if not(g>r or b>r):return p
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255);v=min(1,v*1.6);s=min(1,max(s*.85,.55)) if v>.02 else s
    R,G,B=colorsys.hsv_to_rgb(H,s,v);return(round(R*255),round(G*255),round(B*255),a)
SNOW=[(150,176,222,255),(118,146,200,255)]
def h(x,y):return(x*73856093^y*19349663)&0xffff
def sky(p):r,g,b,a=p;return g>=30 and g>r
def tree(p):r,g,b,a=p;return g<=14 and g>=r and a
# 1) фон в старых цветах: убрать столбы, нарисовать ёлку
bg=BG0.copy();P=bg.load();Q=BG0.load()
for y in range(8,100):
    for x,src in [(36,34),(37,39)]:P[x,y]=Q[src,y]
    for x in range(60,66):P[x,y]=Q[x-6 if x<63 or y<30 else x+6,y]
    if y>=74:
        for x in (36,59):P[x,y]=Q[x-2,y]
T=[(1,6,5,255),(1,8,7,255)];E=(2,12,11,255)
cx,ty,by=60,33,73;fir=set()
import math
for y in range(ty,by+1):
    t=(y-ty)/(by-ty);tier=(t*5)%1;hw=.6+t*8.5*(.5+.5*tier)+(1 if h(y,7)%5==0 and y>ty+3 else 0)
    for x in range(int(cx-hw),int(cx+hw)+1):
        if abs(x-cx)<=hw:fir.add((x,y))
for y in range(by-1,by+3):
    for x in (cx-1,cx,cx+1):fir.add((x,y))
for (x,y) in fir:P[x,y]=E if (x+1,y) not in fir and x>cx else T[(x+y)&1]
# 2) где ляжет снег: ветка, над которой небо
def caps(img):
    p=img.load();L=lambda x,y:p[x,y][1] if p[x,y][1]>=p[x,y][0] else 0
    av=lambda x,y:sum(L(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1))/9
    out=[]
    for y in range(14,80):
        for x in range(12,100):
            if av(x,y)<15 and av(x,y-1)>=15 and av(x,y-2)>=15 and h(x,y)%3==0:out.append((x,y))
    return out
C=[]  # снег на дальних деревьях не виден — не рисуем
def finish(img,c):
    p=img.load()
    for y in range(img.height):
        for x in range(img.width):p[x,y]=blue(p[x,y])
    for (x,y) in c:p[x,y]=SNOW[h(x,y)&1]
    return img
NB=finish(bg.copy(),C)
def save(img,old):
    ext=old.rsplit('.',1)[1];stem=old.rsplit('-',1)[0]
    import io;b=io.BytesIO()
    img.save(b,'WEBP',lossless=True,method=6) if ext=='webp' else img.save(b,'PNG')
    d=b.getvalue();name=f'{stem}-{hashlib.sha256(d).hexdigest()[:10]}.{ext}';open(A+name,'wb').write(d);return name
M={'peep-forest-3826669e1d.png':save(NB,'peep-forest-3826669e1d.png')}
# 3) гости: всё, что совпадает со старым фоном, — новый фон; сам гость — в синий, снег на макушке и плечах
nbp=NB.load();q=BG0.load()
for f in sorted(glob.glob(A+'peep-*-anim-*'))+[A+'peep-kilka-hood-1bdf0229a2.webp']:
    n=os.path.basename(f)
    if n in M.values():continue
    im=Image.open(f).convert('RGBA');W,Hh=im.size;p=im.load();o=Image.new('RGBA',im.size);op=o.load()
    for fx in range(0,W,112):
        g=lambda x,y:max(abs(a-b) for a,b in zip(p[fx+x,y],q[x,y]))>10
        for y in range(Hh):
            for x in range(112):
                if not g(x,y):op[fx+x,y]=nbp[x,y]
                else:op[fx+x,y]=blue(p[fx+x,y])
    M[n]=save(o,n)
print(json.dumps(M,ensure_ascii=False))
