# Гости в глазке: моргание, рот под речь и дыхание, собранные из их же пикселей.
# python3 tools/peep/faces.py <гость> <старый лист> <папка> — кладёт лист кадров и печатает клипы для guests.js
# Новый гость = поза (кадр, глаза, зрачки, рот, подбородок) и список клипов в конце файла
import sys,hashlib,json
import numpy as np
from PIL import Image
WHO,SRC,OUT=sys.argv[1:4]
im=np.array(Image.open(SRC).convert('RGB')).astype(int)
fr=lambda f:im[:,f*112:f*112+112].copy()
TOP,HI,MID,LO,BK=(115,170,255),(65,115,190),(38,70,118),(23,45,78),(3,7,13)
PAL=np.array(sorted({tuple(c) for c in im.reshape(-1,3)}))
near=lambda a:PAL[np.argmin(((a[...,None,:]-PAL)**2).sum(-1),axis=-1)]
yy,xx=np.mgrid[0:112,0:112];LENS=np.hypot(xx-56,yy-54)<=45
# строки камеры лежат на каждой третьей строке: снимаем, рисуем, кладём обратно — тогда движение их не рвёт
def unscan(a):
    a=a.astype(float).copy();a[~LENS]=BK;r=np.zeros((112,112),bool);r[::3]=1;r&=LENS&(a[...,2]<250);a[r]/=.72;return a
def scan(a,rim):
    a=a.copy();r=np.zeros((112,112),bool);r[::3]=1;r&=LENS&(a[...,2]<250);a[r]*=.72
    out=near(np.clip(a,0,255).round().astype(int));out[~LENS]=rim[~LENS];return out
def eyes(a,p,lid,dx,dy):
    if not lid and not dx and not dy:return
    skin,crease,tone=p.get('skin',HI),p.get('crease',MID),p.get('tone',240)
    for x0,x1,y0,y1,(px0,px1,py0,py1) in p['eyes']:
        reg=np.zeros((112,112),bool);reg[y0:y1,x0:x1]=1
        white=reg&(a[...,2]>tone);pup=np.zeros((112,112),bool);pup[py0:py1,px0:px1]=1;pup&=a[...,2]<70;white|=pup
        ys=np.where(white.any(1))[0];keep=[]
        for x in range(x0,x1): # сплошной столбик глаза, без бликов на оправе
            c=np.where(white[:,x])[0]
            if len(c)>=2:keep.append((x,c.min(),c.max()))
        for x,t,b in keep:a[t:b+1,x]=TOP
        a_=a.copy()
        for y,x in zip(*np.where(pup&(not(dx or dy)))):
                X,Y=x+dx,y+dy
                if any(k[0]==X and k[1]<=Y<=k[2] for k in keep):a[Y,X]=BK
        if dx or dy: # сдвинутый зрачок рисуем ровным, со срезанными углами
            for y in range(py0,py1):
                for x in range(px0,px1):
                    if px1-px0>3 and py1-py0>3 and x in(px0,px1-1) and y in(py0,py1-1):continue
                    if any(k[0]==x+dx and k[1]<=y+dy<=k[2] for k in keep):a[y+dy,x+dx]=BK
        if lid:
            lo=max(k[2] for k in keep);hi=min(k[1] for k in keep);xs=[k[0] for k in keep];c=(xs[0]+xs[-1])/2;w=(xs[-1]-xs[0])/2+.5
            for x,t,b in keep:
                edge=round(hi+(lo-hi)*.45+1.2*(1-((x-c)/w)**2)) if lid==1 else b-(1 if abs(x-c)/w<.35 else 1)
                edge=min(edge,b)
                a[t:edge,x]=skin if lid==2 else crease
                if lid==2 and edge-t>3:a[t:t+1,x]=crease
                a[max(t,edge),x]=BK
                if lid==2:a[edge+1:b+1,x]=skin
def mouth(a,p,D,wf=1.,tongue=False):
    if not D:return
    src=a.copy();m0,m1=p['mouth']
    for x in range(112):
        t=(x-p['cx'])/(p['w']*wf)
        t2=(x-p['cx'])/p['w']
        if abs(t2)>=1:continue
        jaw=int(round(D*(1-t2*t2)**.7)) # челюсть опускается вся
        gap=int(round(D*(1-min(1,abs(t))**2)**.6)) if abs(t)<1 else 0
        c=[y for y in range(m0,m1) if src[y,x,2]>p.get('tone',240)]
        if not c or not jaw:continue
        s=max(c)+1
        # кожа под ртом едет вниз и закрывает шею; если губы сомкнуты шире, щёку просто растягиваем
        for y in range(p['chin'],s-1,-1):
            if y+jaw<112:a[y+jaw,x]=src[y,x]
        for y in range(s,s+jaw):a[y,x]=BK if y<s+gap else p.get('crease',MID)
        if gap>=2:a[s+gap-1,x]=p.get('skin',HI)
        if tongue and gap>=5 and abs(t)<.45:a[s+gap-2,x]=LO
def scream(a,p,up,D): # крик вплотную: голова уходит вверх, челюсть вниз. Шаг кратен трём, чтобы строки камеры не сбились
    s=a.copy();m0,m1=p['mouth'];last=None
    for x in range(112):
        t=(x-p['cx'])/p['w'];c=[y for y in range(m0,m1) if s[y,x,2]>p.get('tone',240)] if abs(t)<1 else []
        if not c:a[0:112-up,x]=s[up:112,x];a[112-up:,x]=BK;continue
        e=max(c)+1;last=e if last is None else max(last-1,min(last+1,e));e=last # край губы без зубцов
        g=int(round(D*max(0,1-t*t)**.6));u=min(up,int(round((1-abs(t))*3*up)))
        a[0:e-up,x]=s[up:e,x];a[e-up:e-u,x]=s[e-1,x] if u<up else 0
        a[e-u:e+g,x]=BK
        if e+g<111:a[e+g,x]=p['skin'];a[e+g+1:,x]=s[e+1:112-g,x]
def shake(a,k):
    if k:a[:]=np.roll(a,k,1)
def bob(a,p,k):
    if k:
        b=a.copy();n=p['neck'];a[k:n+k]=b[:n]
def pose(p,lid=0,m=0,dx=0,dy=0,k=0):
    o=fr(p['f']);a=unscan(o);eyes(a,p,lid,dx,dy)
    mouth(a,p,*[(0,),(2,),(p.get('open',5),1.,True),(4,.5)][m]);bob(a,p,k);return scan(a,o)
def close(p,m=0,k=0):
    o=fr(p['f']);a=unscan(o)
    if m:scream(a,p,*[(0,0),(3,1),(6,6),(3,4)][m])
    shake(a,k);r=scan(a,o);e=np.hypot(xx-56,yy-54)>42.5;r[e]=o[e];return r
def mad(p,m,v): # крыша поехала: v — четыре вида безумия, m — рот (0 стиснут, 2 во всю глотку)
    o=fr(p['f']);a=unscan(o)
    # зрачки: точки, врозь, во весь глаз, закатились
    eye=[(36.5,33,9,7.5),(72,36,10,7.5)];look=[((0,0,1.6),(0,0,1.6)),((-5,-3,2.6),(5,4,2.6)),((0,0,6.5),(0,0,6.5)),((1,-6,3),(-2,-7,3))][v]
    for (cx,cy,rx,ry),(dx,dy,r) in zip(eye,look):
        e=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1;a[e]=TOP;a[e&(np.hypot(xx-cx-dx,yy-cy-dy)<=r)]=BK
    if m:scream(a,p,*[0,(3,2),(9,9),(6,6)][m])
    if m>1: # нижние зубы, рваные
        for x in range(30,78):
            c=[y for y in range(80,108) if (a[y,x]==BK).all()]
            if len(c)>4:
                h=(3,5,2,4,0,5,3)[(x//2+v)%7];b=max(y for y in c if y<101) if any(y<101 for y in c) else 0
                for y in range(max(min(c)+2,b-h),b+1):a[y,x]=TOP if x%2 or h>3 else HI
    if v==3: # бьётся лбом в глазок
        Y=np.clip(((yy-60)/1.14+58).round().astype(int),0,111);X=np.clip(((xx-54)/1.14+54).round().astype(int),0,111);a=a[Y,X]
    if v==1: # голова набок: ряды едут лесенкой
        for y in range(112):a[y]=np.roll(a[y],int(round((58-y)*.16)),0)
    if v==2: # картинку рвёт
        for y0,y1,d in((18,27,-5),(33,39,7),(48,57,-3),(66,72,9),(81,93,-6)):a[y0:y1]=np.roll(a[y0:y1],d,1)
    shake(a,(3,-2,0,1)[v]);r=scan(a,o);e=np.hypot(xx-56,yy-54)>42.5;r[e]=o[e];return r
def pose2(m=0,dx=0,dy=0,k=0): # зубастый: щёлкает нижней челюстью, не моргает
    o=fr(97);a=unscan(o)
    for x0,x1,y0,y1 in((38,42,33,35),(66,71,33,35)):a[y0:y1,x0:x1]=TOP;a[y0+dy:y1+dy,x0+dx:x1+dx]=BK
    u=[7,4,0,2][m]
    if u:
        s=a.copy()
        for x in range(24,92):
            c=[y for y in range(56,92) if s[y,x,2]>240 and y<74+14*(1-((x-57)/32)**2)]
            e=(max(c)+2) if c else 80
            for y in range(e,103):a[y,x]=s[y+u,x] if y+u<104 else BK
    if k:a[k:]=a[:-k].copy()
    return scan(a,o)
clips,frames={},[]
def add(n,L):clips[n]=[len(frames),len(frames)+len(L)];frames.extend(L)
old=lambda a,b:[fr(f) for f in range(a,b)]
def idle(p,g1,g2,g0=(0,0)):
    L=[]
    for i in range(32):
        k=1 if 9<=i<23 else 0 # один спокойный вдох за четыре секунды
        g=g1 if 13<=i<20 else g2 if 25<=i<30 else g0
        lid={4:1,5:2,6:1,20:2,21:1}.get(i,0) # взгляд возвращается вместе с морганием
        L.append(pose(p,lid,0,*g,k))
    return L
talk=lambda p:[pose(p,l,m) for l in(0,1,2) for m in(0,1,2,3)] # веки × рот: какой кадр взять, решает текст
if WHO=='salesman':
    P0=dict(f=45,cx=55.5,w=14.5,chin=79,mouth=(60,75),eyes=[(38,51,37,45,(43,46,40,43)),(60,72,37,46,(66,68,40,43))],neck=80)
    P1=dict(f=73,cx=57.5,w=20.5,chin=79,mouth=(56,77),eyes=[(37,52,31,42,(42,46,35,38)),(59,73,31,41,(66,70,35,38))],neck=80)
    add('intro',old(0,44));add('idle0',idle(P0,(-2,0),(0,0)));add('talk0',talk(P0))
    add('idle1',idle(P1,(2,1),(-2,0)));add('talk1',talk(P1))
    add('idle2',[pose2(3 if i%8 in(5,6) else 2,*((-1,0) if i>=10 else (0,0)),k=1 if 4<=i<12 else 0) for i in range(16)]);add('talk2',[pose2(m) for m in(0,1,2,3)])
    add('leave',old(112,125));add('leave2',old(125,138));add('idleF',old(138,139));add('idleS',old(139,140))
if WHO=='post':
    skin=dict(skin=(64,114,190),crease=(38,70,118),tone=225)
    P0=dict(f=43,cx=56,w=12.5,chin=79,mouth=(69,75),eyes=[(38,51,37,45,(38,41,39,41)),(59,73,37,45,(59,62,39,41))],neck=80,**skin)
    P1=dict(f=71,cx=54,w=20,chin=83,mouth=(60,79),eyes=[(38,52,29,40,(42,47,36,40)),(61,76,31,42,(65,69,35,40))],neck=84,**skin)
    P2=dict(f=99,cx=53,w=27,chin=104,mouth=(76,97),eyes=[(27,47,25,41,(32,42,30,42)),(61,83,28,44,(66,77,32,44))],neck=104,open=7,**skin)
    # косится вбок, моргнув, переводит взгляд на тебя и снова прячет глаза
    add('intro',old(0,42));add('idle0',idle(P0,(5,0),(0,0)));add('talk0',talk(P0))
    add('idle1',idle(P1,(2,-3),(-2,-2)));add('talk1',talk(P1))
    # последняя доставка: крыша поехала — 4 рта × 4 вида безумия, движок берёт вид наугад каждый шаг
    add('idle2',[mad(P2,0,(0,0,0,1,0,0,2,0,0,0,3,3,0,1,0,2)[i]) for i in range(16)]);add('talk2',[mad(P2,m,v) for v in range(4) for m in range(4)])
    add('leave',old(114,127));add('leaveB',old(127,139));add('idleF',old(139,140));add('idleS',old(140,141))
S=np.concatenate(frames,1).astype('uint8');I=Image.fromarray(S).quantize(256,dither=0)
assert (np.array(I.convert('RGB'))==S).all()
p=f'{OUT}/_s.png';I.save(p);h=hashlib.sha256(open(p,'rb').read()).hexdigest()[:10]
import os;n=f'peep-{WHO}-anim-{h}.png';os.replace(p,f'{OUT}/{n}');print(json.dumps(dict(sheet=n,frames=len(frames),clips=clips)))
