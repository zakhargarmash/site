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
    if 'seam' in p: # гладкая челюсть: форма едет дробно, зерно и строки стоят
        L=soft(a[...,2]);b0=a.copy();u=(xx-p['cx'])/p['w'];d=D*np.clip(1-(u/1.25)**2,0,1)**.7;sm=np.where(abs(u)<1,p['seam'](np.clip(u,-1,1)),p['seam'](1.))+1
        g=grain(lin(L,np.maximum(sm+1,yy-d),xx.astype(float)));z=(yy>=sm)&(yy<p['chin']+d)&(d>.3);a[z]=g[z]
        gap=np.where(abs(u/wf)<1,D*np.clip(1-(u/wf)**2,0,1)**.6,0);hole=(yy>=sm)&(yy<sm+gap-.4)&(gap>.8);a[hole]=BK
        lip=(yy>=sm+gap-.4)&(yy<sm+gap+.6)&(gap>=2);a[lip]=p['skin']
        if tongue:a[hole&(yy>sm+gap-2.6)&(abs(u)<.4)&(gap>4)]=LO
        return
    src=a.copy();m0,m1=p['mouth']
    for x in range(112):
        t=(x-p['cx'])/(p['w']*wf)
        t2=(x-p['cx'])/p['w']
        if abs(t2)>=1:continue
        jaw=int(round(D*(1-t2*t2)**.7)) # челюсть опускается вся
        gap=int(round(D*(1-min(1,abs(t))**2)**.6)) if abs(t)<1 else 0
        c=[int(round(p['seam'](t2)))] if 'seam' in p else [y for y in range(m0,m1) if src[y,x,2]>p.get('tone',240)]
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
# глаза-овалы: для тех, у кого белок в исходнике рваный. look=(dx,dy,радиус зрачка), lid 0/1/2 — открыт, наполовину, закрыт
def ovals(a,E,look,lid,skin,crease):
    dx,dy,r=look
    for cx,cy,rx,ry in E:
        e=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1;a[e]=TOP;a[e&(np.hypot(xx-cx-dx,(yy-cy-dy)*1.1)<=r)]=BK
        if lid:
            edge=cy+(ry*.1 if lid==1 else ry*.72)-1.2*((xx-cx)/rx)**2;up=e&(yy<edge);a[up]=skin;a[up&(yy<cy-ry+1.6)]=crease;a[e&(yy>=edge)&(yy<edge+1)]=BK
            if lid==2:a[e&(yy>=edge+1)]=skin
def slot(a,p,m): # рот — длинная щель: раскрывается вниз, подбородок плавно уезжает следом
    D,w=[(0,0),(4,4.5),(18,5.5),(10,3.2)][m];y0=p['lip'];S=18.
    t=np.clip(abs(xx-p['cx'])/p['jaw'],0,1);d=D*(1-t*t)**.8;y=(yy-y0).astype(float)
    g=grain(lin(soft(a[...,2]),np.where(y<0,yy,np.where(y<S+d,y0+y*S/(S+d),yy-d)),xx.astype(float)))
    b=np.clip((yy-y0+7)/6,0,1)>BAY[yy%4,xx%4];a[b]=g[b]
    if not m:return
    for x in range(int(p['cx']-w),int(p['cx']+w)+1):
        u=(x-p['cx'])/w
        if abs(u)>=1:continue
        q=int(round(1.5*(1-abs(u))));h=int(round(D*(1-u*u)**.45));a[y0-q:y0+h,x]=BK
        if y0+h<112:a[y0+h,x]=p['skin']
        if h>6 and x%2:a[y0-q:y0-q+2,x]=TOP;a[y0+h-2:y0+h,x]=HI # редкие зубы сверху и снизу
def tall0(p,lid=0,m=0,look=(0,0,1.8),k=0):
    o=fr(p['f']);a=unscan(o);ovals(a,p['E'],look,lid,p['skin'],p['crease']);slot(a,p,m)
    if k:a[k:]=a[:-k].copy()
    q=scan(a,o);e=np.hypot(xx-56,yy-54)>43;q[e]=o[e];return q
# плавная форма: снимаем зерно, двигаем гладкую яркость, а зерно и строки кладём заново — оно стоит на месте, и рваных полос нет
TON=np.array([(3,7,13),(13,25,43),(23,45,78),(38,70,118),(64,114,190),(90,151,245),(115,170,255)],float)
BAY=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])+.5)/16
def blur(L,n=2):
    k=np.array([1,2,3,2,1.])/9
    for _ in range(n):
        for ax in(0,1):L=np.apply_along_axis(lambda v:np.convolve(np.pad(v,2,'edge'),k,'valid'),ax,L)
    return L
def soft(L):
    k=np.array([1,2,1.])/4;return np.apply_along_axis(lambda v:np.convolve(np.pad(v,1,'edge'),k,'valid'),0,L)
def grain(L):
    b=TON[:,2];L=np.clip(L,b[0],b[-1]-.01);i=np.searchsorted(b,L,'right')-1;i=np.clip(i,0,len(b)-2);t=(L-b[i])/(b[i+1]-b[i])
    return TON[i+(t>BAY[yy%4,xx%4]*.8+.1)]
def lin(L,Y,X): # выборка между пикселями
    Y=np.clip(Y,0,110.99);X=np.clip(X,0,110.99);y=Y.astype(int);x=X.astype(int);v=Y-y;u=X-x
    return (L[y,x]*(1-u)+L[y,x+1]*u)*(1-v)+(L[y+1,x]*(1-u)+L[y+1,x+1]*u)*v
def nose(p,lid=0,m=0,look=(0,0,3.4),k=0): # вплотную: рта не видно, при речи вытягивается низ лица
    o=fr(p['f']);a=unscan(o)
    if 1: # и в покое та же гладкая подача, чтобы на первом слове ничего не прыгало
        L=soft(a[...,2]);z=[1,1.08,1.24,1.15][m];z=[1,1.08,1.24,1.15][m];w=np.clip((yy-62)/6,0,1);g=grain(lin(L,np.where(yy>62,62+(yy-62)/z,yy).astype(float),xx.astype(float)))
        a=np.where((w>BAY[yy%4,xx%4])[...,None],g,a)
    ovals(a,p['E'],look,lid,p['skin'],p['crease'])
    q=scan(a,o);e=np.hypot(xx-56,yy-54)>43;q[e]=o[e];return q
MAW={}
def maw(f,l,ph=0.): # пасть в полный рост: l — раскрытие 0..7, ph — фаза глотки
    o=fr(f);a=unscan(o)
    if f not in MAW:
        L=a[...,2].copy()
        for y in range(35,84): # заживляем старую пасть кожей по бокам
            c=int(58.5+3.5*(y-38)/37);A,B=c-14,c+14;va,vb=L[y,A-4:A].mean(),L[y,B+1:B+5].mean();L[y,A:B+1]=np.linspace(va,vb,B-A+1)
        MAW[f]=blur(L,2)
    L=MAW[f];h=.84+.085*l;W=2.6+1.25*l;g=grain(lin(L,np.where(yy>36,36+(yy-36)/h,yy).astype(float),xx.astype(float)))
    t=np.clip((yy-33)/5,0,1);a=np.where((t>BAY[yy%4,xx%4])[...,None],g,a);a[33:36,50:67]=np.where((yy[33:36,50:67]>34)[...,None],g[33:36,50:67],a[33:36,50:67])
    y0,H=38.,37*h;v=(yy-y0)/H;cx=58.5+3.5*v;hw=W*(1-.5*np.clip(v,0,1))*np.sqrt(np.clip(1-np.clip((v-.86)/.14,0,1)**2,0,1))*np.sqrt(np.clip((v+.02)*14,0,1))
    ins=(v>=0)&(v<=1)&(abs(xx-cx)<=hw);rim=(v>=-.03)&(v<=1.03)&(abs(xx-cx)<=hw+1.2)&~ins;a[rim]=TON[2];a[ins]=BK
    for n in(-.5,.05,.55): # глотка
        st=ins&(abs(xx-cx-n*hw-1.2*np.sin(yy*.16+ph+n*5))<.6)&(hw>3);a[st]=TON[1]
    rng=np.random.RandomState(7)
    for n in range(10): # зубы ездят целиком вместе с краем
        vy=y0+H*(.07+.085*n);w=W*(1-.5*(vy-y0)/H);c=58.5+3.5*(vy-y0)/H
        for sd in(-1,1):
            ln=min(w*.8,(2.2+2.6*rng.rand())*(.55+.07*l));yt=int(round(vy+sd*.9))
            for dy,q in((0,1.),(1,.45)):
                X=int(round(c+sd*w));K=int(round(ln*q))
                for z in range(K):
                    xz=X-sd*z
                    if 0<=yt+dy<112:a[yt+dy,xz]=TOP if z<K-1 or K<2 else HI
    q=scan(a,o);e=np.hypot(xx-56,yy-54)>43;q[e]=o[e];return q
def teeth(a,p,up=2,dn=2): # редкие зубы внутри раскрытого рта
    for x in range(int(p['cx']-p['w'])+2,int(p['cx']+p['w'])-1):
        c=[y for y in range(*p['mouth']) if (a[y,x]==BK).all()]
        c=[y for y in c if y-1 in c or y+1 in c]
        if len(c)>=5 and x%3:
            a[c[0]:c[0]+up+(x%2),x]=TOP
            if x%4:a[c[-1]-dn+1:c[-1]+1,x]=HI
def roam(p,m,L,k=0): # зрачки ходят каждый сам по себе
    o=fr(p['f']);a=unscan(o)
    for (x0,x1,y0,y1,(dx0,dx1,dy0,dy1)),(px,py,pr) in zip(p['eyes'],L):
        a[dy0:dy1,dx0:dx1]=TOP;w=np.zeros((112,112),bool);w[y0:y1,x0:x1]=1;w&=a[...,2]>250;a[w&(np.hypot(xx-px,yy-py)<=pr)]=BK
    mouth(a,p,*[(0,),(3,),(p['open'],1.,True),(6,.6)][m])
    if m:teeth(a,p)
    bob(a,p,k);q=scan(a,o);e=np.hypot(xx-56,yy-54)>43;q[e]=o[e];return q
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
if WHO=='long':
    skin=dict(skin=(90,151,245),crease=(38,70,118))
    L0=dict(f=38,cx=57.5,lip=78,jaw=21,E=[(42.5,44.3,5,3.9),(65,40.3,5.6,3.2)],**skin);LC=dict(f=74,E=[(37,55.5,5.6,5),(66.5,51.3,6.6,4.6)],**skin)
    add('intro',old(0,35))
    # стоит и смотрит; взгляд медленно ползёт вбок и возвращается вместе с морганием
    I=[]
    for i in range(32):I.append(tall0(L0,{5:1,6:2,7:1,24:1,25:2,26:1}.get(i,0),0,(2.2 if 15<=i<25 else 1 if i in(14,) else 0,0,1.8),1 if 9<=i<22 else 0))
    add('idle0',I);add('talk0',[tall0(L0,l,m) for l in(0,1,2) for m in(0,1,2,3)])
    add('close',old(63,71))
    # вплотную: не мигает, зрачки сжимаются в точку и снова расползаются
    R=[3.4]*6+[2.6,1.8,1.2]+[1.2]*9+[1.8,2.6,3.4,3.9]+[3.9]*4+[3.4]*6
    add('idleC',[nose(LC,{29:1,30:2,31:1}.get(i,0),0,(0,0,R[i])) for i in range(32)]);add('talkC',[nose(LC,l,m,(0,0,(3.4,2.6,1.4,2.2)[m])) for l in(0,1,2) for m in(0,1,2,3)])
    add('grow',old(95,103))
    # в полный рост видна только пасть: дышит, иногда щёлкает
    add('idleH',[maw(106,0 if i in(15,16) else 2.2+1.3*np.sin(i*2*np.pi/24),i*2*np.pi/24) for i in range(24)])
    add('talkH',[maw(106,l,l*.5) for l in range(8)]) # 8 ступеней раскрытия: движок идёт к нужной плавно
    add('leave',old(127,139));add('leaveC',old(139,152));add('leaveH',old(152,163));add('idleF',old(163,164));add('idleS',old(164,165))
if WHO=='cloak':
    skin=dict(skin=(90,151,245),crease=(64,113,189),tone=250)
    P0=dict(f=44,cx=55.5,w=10.5,chin=75,mouth=(54,72),seam=lambda t:56+6*(1-t*t),eyes=[(38,53,33,42,(44,47,36,39)),(59,74,33,42,(65,68,36,39))],neck=76,**skin)
    P1=dict(f=72,cx=54.5,w=11.5,chin=75,mouth=(57,76),seam=lambda t:59+7*(1-t*t),eyes=[(39,54,32,42,(44,49,34,39)),(57,74,33,44,(62,67,35,40))],neck=76,**skin)
    P2=dict(f=96,cx=53,w=16.5,chin=75,mouth=(50,84),seam=lambda t:51+16*(1-t*t)**.8,open=9,eyes=[(35,57,21,38,(39,46,29,32)),(55,78,27,46,(59,65,33,36))],neck=76,**skin)
    add('intro',old(0,42))
    # оглядывает с головы до ног: глаза вниз, моргнула, глаза на тебя
    add('idle0',[pose(P0,{4:1,5:2,6:1,20:2,21:1}.get(i,0),0,*((0,2) if 11<=i<20 else (0,1) if i==10 else (0,0)),1 if 9<=i<23 else 0) for i in range(32)]);add('talk0',talk(P0))
    add('idle1',[pose(P1,{8:1,9:2,10:2,11:1}.get(i,0),0,*((3,0) if 16<=i<26 else (0,0)),1 if 12<=i<26 else 0) for i in range(32)]);add('talk1',talk(P1))
    # глаза разбегаются в разные стороны и сходятся на тебе
    T=[i*2*np.pi/24 for i in range(24)];G=lambda t:((45+6*np.cos(t),29+3.4*np.sin(t),2.2),(63.5-4.5*np.cos(t*2),35.5+2.6*np.sin(t),2.2))
    add('idle2',[roam(P2,0,G(t)) for t in T]);add('talk2',[roam(P2,m,G(v*1.6+.4)) for v in range(4) for m in range(4)])
    add('leave',old(114,127));add('leave2',old(127,140));add('idleF',old(140,141));add('idleS',old(141,142))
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
# рот едет вниз (d>0) или захлопывается (d<0): всё под губой — одним куском, шея стоит
def jaw(a,lip,cx,w,d,chin=84,tongue=False,sp=1.25):
    if abs(d)<.3:return
    L=soft(a[...,2]);u=np.clip((xx-cx)/w,-sp,sp);y0=lip(np.clip(u,-1,1));D=d*np.clip(1-(u/sp)**2,0,1)**.6
    g=grain(lin(L,np.where((yy-D)>chin,np.maximum(yy,chin+3),yy-D).astype(float),xx.astype(float)))
    z=(yy>=y0)&(abs(u)<sp)&(yy<chin+max(d,0)+1);a[z]=g[z]
    if d>0:
        G=np.where(abs(u)<1,d*np.clip(1-u*u,0,1)**.55,0);h=(yy>=y0)&(yy<y0+G)&(G>.8);a[h]=BK
        if tongue:a[h&(yy>y0+G-3)&(abs(u)<.45)&(G>5)]=LO
def oval(a,cx,cy,rx,ry,c=BK):a[((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1]=c
def seal(a,o):
    q=scan(a,o);e=np.hypot(xx-56,yy-54)>43;q[e]=o[e];return q
def shift(a,k):
    if k:a[k:]=a[:-k].copy()
if WHO=='listener':
    SK,CR=(90,151,245),(38,70,118)
    def lis(m=0,look=(0,0,1.9),lid=0,ear=0.,k=0): # ear — насколько раскрылись уши
        o=fr(42);a=unscan(o);ovals(a,[(51.5,30.6,5,3.7),(66.8,30.6,4.6,3.5)],look,lid,SK,CR)
        if ear:
            for cx,cy,rx,ry in((34.2,41,3.4,5.7),(81.5,32.2,3,1.7),(81,49,3.2,2),(35,24,1.8,1.9)):
                oval(a,cx,cy,rx+2.4*ear+.8,ry+2.6*ear+.8,MID);oval(a,cx,cy,rx+2.4*ear,ry+2.6*ear)
        jaw(a,lambda u:50.5+5*(1-u*u)**.8,61.5,14.5,(0,2.5,9,6)[m],76,True);shift(a,k);return seal(a,o)
    def lis2(m=0,look=(0,0,1.),lid=0,ear=0.,k=0):
        o=fr(102);a=unscan(o);ovals(a,[(45.8,27.4,5.4,4.3),(63.6,27,5.6,3.8)],look,lid,SK,CR);E=ear+(0,.3,1.,.7)[m]
        for cx,cy,rx,ry in((24,42.5,3.6,7.4),(87,51.3,4.2,2.6),(87,31,3.4,2.4)):
            if E:oval(a,cx,cy,rx+2.6*E+.8,ry+3*E+.8,MID);oval(a,cx,cy,rx+2.6*E,ry+3*E)
        d=(0,3,11,7)[m];lip=lambda u:50+8*(1-u*u)**.8;jaw(a,lip,57,21,d,86)
        if d>4: # верхние зубы: те же неровные, что снизу
            for x in range(40,75):
                y=int(np.ceil(lip((x-57)/21)));n=(3,5,4,0,6,5,2,4,0)[(x//2)%9];n=min(n,int(d*(1-((x-57)/21)**2)**.55)-3)
                for j in range(max(n,0)):
                    if (a[y+j,x]==BK).all():a[y+j,x]=TOP if x%2 else HI
        shift(a,k);return seal(a,o)
    P=[.15,.4,.8,1,1,.7,.85,1,.9,.6,.3,.1]
    A=(-3,.2,1.9)
    add('intro',old(0,42))
    # прислушивается: глаза в стороне, уши раскрываются
    add('idle0',[lis(0,A if not 17<=i<21 else (-2,-1,1.9),{4:1,5:2,6:1,25:1,26:2,27:1}.get(i,0),P[i-10] if 10<=i<22 else 0,1 if 9<=i<23 else 0) for i in range(32)])
    add('talk0',[lis(m,A,l) for l in(0,1,2) for m in(0,1,2,3)])
    add('turn',[lis(0,(d,.2*-d/3,1.9)) for d in(-3,-1.8,-.7,0)])
    # смотрит на тебя и не мигает: зрачки сжимаются
    R=[1.9]*8+[1.6,1.3,1,1]+[1]*12+[1.3,1.6,1.9,2.2]+[2.2]*2+[1.9]*2
    add('idle1',[lis(0,(0,0,R[i]),{30:1,31:2}.get(i,0),P[i-12] if 12<=i<24 else 0,1 if 12<=i<24 else 0) for i in range(32)])
    add('talk1',[lis(m,(0,0,1.7),l) for l in(0,1,2) for m in(0,1,2,3)])
    # «ты не один»: глаза медленно уходят тебе за плечо
    X=[0]*6+[.6,1.2,1.8,2.4,2.9,3.2]+[3.2]*9+[0]*3
    add('idle2',[lis2(0,(X[i],-X[i]*.35,1.1 if X[i]<3 else 1.5),{21:2}.get(i,0),.5*P[i-9] if 9<=i<21 else 0,1 if 9<=i<21 else 0) for i in range(24)])
    add('talk2',[lis2(m,(0,0,(1.4,1.2,.9,1.)[m]),l) for l in(0,1,2) for m in(0,1,2,3)])
    add('leave',old(126,139));add('idleF',old(139,140));add('idleS',old(140,141))
if WHO=='quartal':
    SK,CR=(90,151,245),(38,70,118);RIM=fr(42)
    def qua(m=0,look=(0,0,1.9),lid=0,k=0):
        o=fr(42);a=unscan(o);ovals(a,[(45.4,33.8,4.8,4.2),(65.3,34,4.8,4.2)],look,lid,SK,CR)
        jaw(a,lambda u:59.5+6*(1-u*u)**.7,56.5,19.5,(0,2.5,8,5)[m],83,True);shift(a,k);return seal(a,o)
    def lau(m=3,look=(0,0,1.7),lid=0,k=0):
        o=fr(104);a=unscan(o);ovals(a,[(45.2,30.8,4.9,3.5),(65.3,31,4.9,3.4)],look,lid,SK,CR)
        jaw(a,lambda u:56.5+2*(1-u*u),56,21,(-10,-5,5,0)[m],83);shift(a,k);return seal(a,o)
    GT=None
    def gap(l,ph=0.,ey=1.,dim=1.): # вместо лица — пасть во весь глазок; l 0..7. В глотке кто-то смотрит
        o=fr(132);a=unscan(o);T=blur(a[...,2]*(yy<39)+(yy>=39)*a[37:39,:,2].mean(0)[None],1);r=np.hypot(xx-56,yy-54)
        up=l*.9;a=grain(np.clip(lin(T,(yy+up-2.).clip(12),xx.astype(float)),0,255))
        cx,t0,b0,W=56,43-up,57+5.6*l,30+1.6*l
        # нижняя челюсть
        sd=abs(xx-cx)-(W+3+.32*(yy-t0));J=grain(np.clip(158-2.6*np.maximum(yy-b0,-6)-70*np.clip((sd+9)/9,0,1),13,190));J[sd>0]=BK;low=yy>t0+3;a[low]=J[low]
        u=(xx-cx)/W;arch=np.clip(1-abs(u)**2.6,0,1)
        top=t0+5*(1-arch);bot=t0+6+(b0-t0-6)*np.sqrt(arch);ins=(abs(u)<1)&(yy>=top)&(yy<=bot)
        rim=(abs(xx-cx)<W+2)&~ins&(yy>=top-1.4)&(yy<=bot+1.6);a[rim]=TON[4];a[ins]=BK
        if ins.sum()>600 and ey>0: # чужая голова в глотке
            fy=t0+(b0-t0)*.5;hd=((xx-cx)/15)**2+((yy-fy-2)/17)**2;s=ins&(hd<1)&((1-hd)*.75*min(1,(l-1)/3)>BAY[yy%4,xx%4]);a[s]=TON[1]
            if l>1.5:
                for sx in(-6.5,6.5):
                    e=ins&(((xx-cx-sx-.6*np.sin(ph))/3.1)**2+((yy-fy)/(2.6*ey+.01))**2<=1);a[e]=TOP;a[e&(np.hypot(xx-cx-sx-.6*np.sin(ph),yy-fy)<1.1)]=BK
        rng=np.random.RandomState(4) # зубы целиком едут с краем
        for side in(0,1):
            for n in range(17):
                tx=cx+W*(-.93+1.86*n/16);uu=(tx-cx)/W;ar=max(0,1-abs(uu)**2.6);y=(t0+5*(1-ar)-.5) if side==0 else (t0+6+(b0-t0-6)*np.sqrt(ar)+.8)
                h=(2+8*rng.rand()**1.6)*(.6+.07*l)*(.75 if side==0 else 1);w=1.1+1.1*rng.rand();tx+=rng.rand()-.5
                h=min(h,(b0-t0)*np.sqrt(ar)*.42+1);
                for j in range(int(h)+1):
                    ww=w*(1-j/(h+1)*.75);yt=int(round(y+(j if side==0 else -j)))
                    for x in range(int(np.ceil(tx-ww)),int(np.floor(tx+ww))+1):
                        if 0<=yt<112 and 0<=x<112:a[yt,x]=TOP if j<h-1 else SK if side else HI
        if dim<1:
            Q=a[...,2]*dim;keep=a[...,2]*0+1;a2=grain(np.clip(Q,13,255))
            if ey>0:
                e=np.zeros((112,112),bool);fy=t0+(b0-t0)*.5
                for sx in(-6.5,6.5):e|=(((xx-cx-sx-.6*np.sin(ph))/3.1)**2+((yy-fy)/2.6)**2<=1)
                a2[e]=a[e]
            a=a2
        return seal(a,RIM)
    add('intro',old(0,42))
    # читает список, поднимает глаза на тебя и снова в список
    rd=lambda i:(-2+((i*3)%8)*.5,2.1,1.9)
    add('idle0',[qua(0,(0,0,1.9) if 14<=i<26 else rd(i),{12:1,13:2,14:1,20:1,26:1,27:2}.get(i,0),1 if 14<=i<26 else 0) for i in range(32)])
    add('talk0',[qua(m,(0,0,1.9),l) for l in(0,1,2) for m in(0,1,2,3)])
    # осматривает избу сверху донизу и останавливается на тебе
    add('look',[qua(0,q,lid) for q,lid in(((-2.4,0,1.9),0),((-2.6,-1.6,1.9),0),((-1,-2,1.9),0),((1.4,-2,1.9),0),((2.8,-1,1.9),0),((2.8,0,1.9),0),((1.4,0,1.9),1),((0,0,1.9),2),((0,0,1.6),1),((0,0,1.2),0))])
    add('idleL',[qua(0,(0,0,1.2)) if i<20 else qua(0,(0,0,1.2),(1,2,2,1)[i-20]) for i in range(24)])
    add('talkL',[qua(m,(0,0,1.2),l) for l in(0,1,2) for m in(0,1,2,3)])
    # смеётся: челюсть хлопает, глаза щурятся, голова трясётся
    H=(3,1,3,1,3,1,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0)
    add('idle1',[lau(H[i],(0,0,1.7) if i<8 else (0,0,1.2),1 if i<7 else 2 if i==18 else 0,(i%2) if i<7 else 0) for i in range(24)])
    add('talk1',[lau(m,(0,0,1.5),l,(0,1,0,1)[m]) for l in(0,1,2) for m in(0,1,2,3)])
    add('idle2',[gap(3.8+1.3*np.sin(i*2*np.pi/24),i*2*np.pi/24,{15:.45,16:.08,17:.45}.get(i,1.)) for i in range(24)])
    add('talk2',[gap(l,0) for l in range(8)])
    add('leave',old(148,161));add('vanish',[gap(5,0,1,q) for q in(.8,.55,.35,.18)]+[gap(5,0,1,.0),gap(5,0,0,.0)]);add('idleF',old(167,168));add('idleS',old(168,169))
if WHO=='tall':
    o0=fr(48);BG=unscan(o0);src=unscan(fr(62));L0=src[...,2].copy()
    # голова отдельно от леса: силуэт, залеченные дырки, глаза и рот рисуем сами
    sil=((((xx-54)/14.6)**2+((yy-58)/23.)**2)<=1)|((abs(xx-55.5)<=5.2)&(yy<42))
    B=L0.copy();B[(yy>38)&(((xx-55.3)/6.6)**2+((yy-47.5)/7.2)**2<=1)]=np.nan;B[((xx-41)/7.5)**2+((yy-54.5)/6.5)**2<=1]=np.nan
    ln=60.5-(xx-47)*.62;B[(abs(yy-ln)<3)&(xx>44)&(xx<64)]=np.nan;B[~sil]=np.nan;B[(yy>40)&(B<150)&(xx<62)]=np.nan
    neck=(yy<34)
    F=np.where(np.isnan(B),0,B);M=(~np.isnan(B)).astype(float)
    n1,d1=F.copy(),M.copy()
    for _ in range(14):
        n1,d1=blur(n1,1),blur(d1,1);n1[M>0]=F[M>0];d1[M>0]=1
    H=blur(n1/np.maximum(d1,1e-3),2)
    H=H*np.clip(1.08-.42*np.clip(((xx-50)/15.)**2+((yy-55)/25.)**2,0,1.2)*(yy>34),.45,1.1) # объём: свет слева
    # кольца шеи бесконечные вверх
    def head(dy=0.,ang=0.,m=0,g=(0,0,1.3),wide=0.,lid=0,zm=1.):
        a=BG.copy();S=3;px,py=55.5,-60.+dy;c,s=np.cos(ang),np.sin(ang)
        U,V0=55+(xx-55)/zm,46+(yy-46)/zm;X=px+(U-px)*c+(V0-py)*s;Y=py-dy-(U-px)*s+(V0-py)*c # откуда берём; zm — наклонился ближе
        ne=(abs(X-55.5)<=5.2)&(Y<36);hd=((X-54)/14.6)**2+((Y-58)/23.)**2<=1
        Dm=(0,2.2,10.,6.)[m];lnn=60.5-(X-47)*.62;t=np.clip((X-54.5)/11.5,-1,1);op=Dm*np.sqrt(1-t*t)
        nx,ny=.53,.85;dist=(Y-lnn)*ny # глубина под трещиной рта
        # нижняя часть уезжает от трещины
        low=dist>0;hd2=(((X-Dm*nx-54)/14.6)**2+((Y-Dm*ny-58)/23.)**2<=1)&low;body=np.where(low,hd2|(hd&(dist<Dm+4)),hd)
        SX,SY=np.where(low,X-Dm*nx*.9,X),np.where(low,Y-Dm*ny*.9,Y);SY2=np.clip(SY,30,81)
        V=lin(H,SY2.astype(float),np.clip(SX,40.5,67).astype(float));gr=grain(np.clip(V,60,255))
        sh=(((X-57.5)/15.5)**2+((Y-Dm*.8-60)/24)**2<=1)&~body;a[sh&(BAY[yy%4,xx%4]<.6)]=TON[1]
        a[body]=gr[body]
        r=(np.floor((Y+200)/6.5).astype(int));fr_=((Y+200)%6.5);nv=np.where(X>59.5,215,np.where(X<51.5,95,132.))*(1-.25*(fr_>4.6));ng=grain(nv);a[ne&~hd]=ng[ne&~hd];a[ne&~hd&(fr_<1)]=TON[1]
        a[(ne&~hd)&(Y>33)]=TON[3]
        # глазницы и огоньки
        for (ex,ey,rx,ry) in((55.3,47.3,4.9+wide,5.7+wide),(43.2,54.2,3.7+wide*.7,4.6+wide)):
            e=(((X-ex)/rx)**2+((Y-ey)/ry)**2<=1)&hd
            rim=(((X-ex)/(rx+1.2))**2+((Y-ey)/(ry+1.2))**2<=1)&hd&~e;a[rim]=TON[3];a[e]=BK
            if not lid:a[e&(np.hypot(X-ex-g[0],Y-ey-g[1])<=g[2])]=TOP
        # рот-трещина
        th=np.maximum(op,.9*np.sqrt(np.clip(1-t*t,0,1)));mo=(dist>-.6)&(dist<th)&(abs(X-54.5)<11.5)&body;a[mo]=BK
        if m:
            for n in range(6): # редкие зубы сверху и снизу
                tx=46.5+3.2*n;tt=(tx-54.5)/11.5;hh=min((3,2,3.6,1.6,3,2)[n],Dm*np.sqrt(max(0,1-tt*tt))*.42)
                for q,sd in((X-tx,dist<hh),(X-tx-1.6,dist>th-hh*.8)):a[mo&(abs(q)<.8)&sd&(Dm>4)]=TOP
        return seal(a,o0)
    UP=-45. # глаз не видно: только рот и подбородок у верхнего края
    nod=lambda i,n,A:A*np.sin(i*2*np.pi/n)
    def chin(dy,m=0,ang=0.):return head(UP+dy,ang,m,lid=1)
    add('intro',[fr(i) if i<14 else chin(-44+44*(1-(1-(i-13)/10)**2)) for i in range(24)])
    add('idleF',[chin(nod(i,24,1.1),0,nod(i,24,.012)) for i in range(24)])
    add('talkF',[chin(0,m) for m in range(4)])
    # опускает голову рывками, как на лебёдке, и качается
    Q=[UP,UP,-41,-36,-36,-30,-24,-24,-15,-8,-8,2,3,1,0]
    add('lower',[head(q,.05*np.sin(i*.9)*(i>4)*(1-i/15),0,(0,0,0),0,1) for i,q in enumerate(Q)]+[head(0,0,0,(0,0,r)) for r in(.7,1.3)])
    # качается; огоньки гаснут и зажигаются, глазницы расширяются
    W=[0]*3+[.3,.7,1.1,1.4,1.6,1.7,1.7,1.7,1.7,1.7,1.6,1.2,.6,.2]+[0]*15
    add('idleU',[head(nod(i,32,.8),nod(i,32,.035),0,(0,0,1.3+W[i]*.75),W[i],1 if i in(22,23) else 0,1+.16*W[i]) for i in range(32)])
    add('talkU',[head(0,0,m,(0,0,(1.3,1.5,2.,1.7)[m]),(0,.1,.6,.3)[m]) for m in range(4)])
    add('leave',[chin(-q) for q in(0,-1,-1,2,9,18,30,44)]+[fr(100)]*4)
    add('leaveU',[head(-q,0,0,(0,0,1.3)) for q in(0,-2,-3,0,10,26,44,62,80,100)]+[fr(110)]*2);add('idleS',[chin(0)])
def heal(L,bad,n=16): # затянуть дырку соседней кожей
    F=np.where(bad,0,L);M=(~bad).astype(float);a,b=F.copy(),M.copy()
    for _ in range(n):a,b=blur(a,1),blur(b,1);a[M>0]=F[M>0];b[M>0]=1
    return np.where(bad,a/np.maximum(b,1e-3),L)
def grin(a,lip,cx,w,d,gapd): # ровные человеческие зубы: gapd — щель между рядами
    for x in range(int(cx-w)+1,int(cx+w)):
        u=(x-cx)/w;G=d*max(0,1-u*u)**.55;y0=lip(u)
        if G<2:continue
        k=int((x-cx+60)//1)%4;h=max(0,(G-gapd*max(0,1-u*u)**.5)/2)
        for y in range(int(np.ceil(y0)),int(y0+G)):
            t=y-y0;up=t<h-.3;dn=t>G-h+.3
            if up or dn:a[y,x]=LO if k==0 else TOP if up else SK2
SK2=(90,151,245)
if WHO=='guide':
    SK,CR=(90,151,245),(38,70,118);R0=np.array(Image.open(SRC.replace('guide.png','cloak.webp')).convert('RGB').crop((0,0,112,112))).astype(int);R0[np.hypot(xx-56,yy-54)<=45]=fr(0)[np.hypot(xx-56,yy-54)<=45]
    def clean(f): # синие засветки на деревянном ободе
        b=np.hypot(xx-56,yy-54)>42.5;f[b]=R0[b];return f
    L42=unscan(fr(42))[...,2]
    def off(f): # насколько он отошёл вбок
        g=unscan(fr(f))[...,2];return min(range(-14,5),key=lambda d:abs(np.roll(L42,d,1)[20:90,34:84]-g[20:90,34:84]).mean())
    def gd(f,ox,m=0,look=(0,0,1.4),lid=0,k=0):
        o=clean(fr(f));a=unscan(o);ovals(a,[(34.8+ox,50.2,3.5,3.4),(69.2+ox,55.6,4,3.4)],look,lid,SK,CR)
        lip=lambda u:75.8+3.7*u-2*u*u;d=(0,2.5,9,6)[m];jaw(a,lip,46.5+ox,15.5,d,98,False,1.9)
        if m>1:grin(a,lip,46.5+ox,15.5,d,(0,0,5,2.6)[m])
        shift(a,k);return seal(a,o)
    o95=clean(fr(95));A95=unscan(o95);bad=np.zeros((112,112),bool)
    bad|=(abs(yy-(68.5+10*np.clip(1-((xx-47)/28.)**2,0,1)**.8))<3.2)&(abs(xx-47)<30);bad|=(xx>28)&(xx<64)&(yy>70)&(yy<86)&(yy>71+(xx-28)*.05)
    Z=.74;H95=soft(heal(A95[...,2],bad))*np.clip((45-np.hypot(xx-56,yy-54))/6,0,1);zx=lambda x:56+(x-56)*Z;zy=lambda y:52+(y-52)*Z
    A95=grain(np.where(np.hypot(xx-56,yy-52)<45*Z,lin(H95,52+(yy-52)/Z,56+(xx-56)/Z),0)) # голова чуть дальше: по краям темнота
    # остальная группа: пары глаз в темноте вокруг головы
    GR=[(80,83,2),(27,33,2),(79,24,1),(27,78,1),(91,52,2),(21,60,1)]
    def gd2(m=0,wide=0.,lid=0,k=0,shut=()):
        a=A95.copy();ovals(a,[(zx(31.2),zy(50.4),3.1+.8*wide,3.4+wide),(zx(70.4),zy(58),3.6+.8*wide,4+wide)],(0,0,1.),lid,SK,CR)
        lip=lambda u:zy(68.5)+7.5*(1-u*u)**.8;d=(4.6,6,11.5,8.5)[m]+(1.2*wide if m==0 else 0);w=20+1.5*wide;jaw(a,lip,zx(47.5),w,d,zy(99),False,1.5);grin(a,lip,zx(47.5),w,d,(.9,2.2,6,3.6)[m])
        shift(a,k)
        for n,(x,y,r) in enumerate(GR): # r — половина глаза в пикселях
            for sx in(-r-1,r+1):
                X=x+sx;oval(a,X,y,r+1.4,r+1.4)
                if n in shut:a[y,X-r:X+r+1]=MID;continue
                for v in range(-r,r+1):
                    for u in range(-r,r+1):
                        if r>1 and abs(u)==r and abs(v)==r:continue
                        a[y+v,X+u]=TOP
                q=1 if x<56 else -1;a[y,X]=BK
                if r>1:a[y,X+q]=BK;a[y+1,X]=BK;a[y+1,X+q]=BK
        return seal(a,o95)
    add('intro',[clean(f) for f in old(0,42)])
    # показывает зал: взгляд туда, сюда, на группу — и на экспонат, то есть на тебя
    def lk(i):return (-1.5,.3,1.4) if 2<=i<8 else (1.7,-.4,1.4) if 10<=i<17 else (0,0,1.4)
    add('idle0',[gd(42,0,0,lk(i),{1:1,8:1,9:2,17:2,18:1}.get(i,0),1 if 19<=i<29 else 0) for i in range(32)])
    add('talk0',[gd(42,0,m,(0,0,1.4),l) for l in(0,1,2) for m in(0,1,2,3)])
    ds=[off(f) for f in range(70,76)]
    add('turnG',[gd(70+i,ds[i],0,(-.4*i,0,1.4),1 if i==2 else 0) for i in range(5)])
    add('idleG',[gd(75,ds[5],0,(-1.5,.2,1.4) if i<14 else (1.2,0,1.),{13:2,14:1}.get(i,0),1 if 6<=i<18 else 0) for i in range(24)])
    add('talkG',[gd(75,ds[5],m,(-1.5,.2,1.4),l) for l in(0,1,2) for m in(0,1,2,3)])
    BL={3:(1,),4:(1,),9:(4,),10:(4,0),11:(0,),16:(3,5),17:(3,5),22:(2,),23:(2,1),24:(1,),29:(5,)}
    add('idle1',[gd2(0,min(1,i/12) if i<26 else (32-i)/7,0,1 if 10<=i<24 else 0,BL.get(i,())) for i in range(32)])
    add('talk1',[gd2(m,(.2,.4,.8,.6)[m],0,0,v) for v in((),(2,),(),(3,4)) for m in(0,1,2,3)])
    add('leave',[clean(f) for f in old(119,132)]);add('leave1',[clean(f) for f in old(132,145)]);add('idleF',[clean(fr(145))]);add('idleS',[clean(fr(146))])
if WHO=='jug':
    o=fr(54);LJ=unscan(o)[...,2].copy();e=np.zeros((112,112),bool)
    for x,y in((35.5,55.5),(79.5,53.5)):e|=((xx-x)/3.6)**2+((yy-y)/3.2)**2<=1
    e|=(abs(yy-72)<2.2)&(abs(xx-46)<18);LJ=soft(heal(LJ,e))
    def pal(m=0,op=.35,look=(0,0),z=1.,sm=0.,lid=0): # op — насколько раскрыты глаза, sm — улыбка
        X,Y=56+(xx-56)/z,54+(yy-54)/z;cx,w=55.,24+5*sm;lip=lambda u:66.5+(6+1.5*sm)*np.clip(1-u*u,0,1)**.8-1.5*sm
        d=(0,2.4,10,6)[m];u=np.clip((X-cx)/w,-1.25,1.25);D=d*np.clip(1-(u/1.25)**2,0,1)**.6;y0=lip(np.clip(u,-1,1))
        V=lin(LJ,np.where(Y>y0,np.maximum(Y-D,np.minimum(y0,Y)),Y),X);a=grain(V)
        G=np.where(abs(u)<1,np.maximum(d*np.clip(1-u*u,0,1)**.55,1.15*np.clip(1-u**4,0,1)),0);h=(Y>=y0-.2)&(Y<y0+G)&(abs(u)<1);a[h]=BK
        s=(Y>=y0+G)&(Y<y0+G+1.2)&(abs(u)<.8)&(d>2);a[s]=TON[5]
        for ex,ey in((35.5,55.3),(79.5,53.3)):
            r=1.6+4.2*op;ry=r*(.95 if not lid else .28 if lid==2 else .55);q=((X-ex)/(r+1.6))**2+((Y-ey)/(ry+1.5))**2<=1;a[q&(BAY[yy%4,xx%4]<.75)]=TON[3]
            q=((X-ex)/r)**2+((Y-ey)/ry)**2<=1;a[q]=BK
            if op>.25 and lid<2:a[q&(np.hypot(X-ex-look[0]*op,Y-ey-look[1]*op)<=.5+.9*op)]=TOP
        q=scan(a,o);e_=np.hypot(xx-56,yy-54)>43.5;q[e_]=o[e_];return q
    add('intro',old(0,54))
    # почти неподвижен: дышит, глаза приоткрываются и шарят у тебя за спиной
    def lj(i):return (0,0) if i<9 or i>25 else (2.6,-.4) if i<17 else (-2.6,-.4)
    add('idleF',[pal(0,(.35 if i<5 or i>28 else .6),lj(i),1+.022*np.sin(i*2*np.pi/32),0,{4:1,5:2,6:1,17:2,28:1}.get(i,0)) for i in range(32)])
    add('talkF',[pal(m,(.5,.5,.62,.56)[m],(0,0),1,0,l) for l in(0,1,2) for m in(0,1,2,3)])
    # молчит и придвигается: глаза всё шире, улыбка всё длиннее
    T=lambda i:min(1,max(0,(i-2)/16)) if i<21 else (24-i)/3.5
    add('idleT',[pal(0,.4+.75*T(i)**1.4,(0,0),1+.2*T(i),T(i)) for i in range(24)])
    add('leave',old(90,104));add('idleS',old(104,105))
if WHO=='qu':
    o=fr(0);B0=unscan(o);a0=unscan(fr(42));LQ=a0[...,2].copy();on=blur(LQ,1)>52
    body=((xx>=48)&(xx<=62)&(yy>=27)&(yy<=72)&(LQ>30))|((yy>=26)&(yy<=30)&(xx>=39)&(xx<=70)&(LQ>150));body&=~((yy>58)&(abs(xx-56.5)>6))
    REG=dict(ul=(on&(xx<49)&(yy<53)&(yy>23),(49,44)),ur=(on&(xx>61)&(yy<53)&(yy>23),(62,43)),ll=(on&(xx<53)&(yy>=52),(50,58)),lr=(on&(xx>60)&(yy>=56),(62,62)))
    LAY={}
    for k,(m_,j) in REG.items():
        m_=m_&~((yy<31)&(xx>=37)&(xx<=72)&(LQ>150))
        if k=='ll':m_=m_&~((xx>=47)&(yy>70))
        if k=='lr':m_=m_&~((xx<66)&(yy>69))&~((yy<62)&(xx>=67))
        LAY[k]=(blur(m_.astype(float),1),soft(heal(np.where(m_,LQ,0.),~m_,5)),j)
    LB=soft(LQ);FACE=[(52.4,51.),(59.2,51.)]
    def quu(z=1.,fl=0.,ti=0.,tap=0.,m=0,look=(0,0),lid=0,bel=0.,dy=0.,lean=0.):
        # fl — взмах крыльев, ti — качание хвоста, tap 0..1 — кончик хвоста у стекла, bel — раскрытие груди
        a=B0.copy();X,Y=56+(xx-56-lean)/z,46+(yy-46-dy)/z
        for k,s in(('ul',1),('ur',-1),('ll',.8),('lr',-.8)):
            M,L,(jx,jy)=LAY[k]
            for g,den in((fl*.55,.42),(fl,1.)): # смаз позади и само крыло
                t=g*s;c,sn=np.cos(t),np.sin(t);u,v=X-jx,Y-jy;SX,SY=jx+u*c+v*sn,jy-u*sn+v*c
                q=(lin(M,SY,SX)>.5)&(BAY[(yy+1)%4,xx%4]<den);a[q]=grain(lin(L,SY,SX)*(1. if den==1 else .6))[q]
        # хвост: цепочка позвонков, на стук разворачивается к стеклу
        px,py,an=57.,68.,1.45;P=[]
        for n in range(30):
            q=n/29;cur=.0 if n<15 else .2+.008*(n-15);an+=(cur*(1-tap)+(-.085 if n<16 else -.02)*tap)+.03*np.sin(ti+n*.25)*(1-tap*.7)
            st=1.5 if n<17 or tap>.3 else 1.15;px+=st*np.cos(an);py+=st*np.sin(an);P.append((px,py,1.7-.9*q+tap*max(0,q-.45)*4.2,n))
        for x,y,r,n in P:
            q=np.hypot(X-x,Y-y)<=r;a[q]=TON[5] if n%3 else TON[3]
            if tap>.8 and n==29:q=np.hypot(X-x,Y-y)<=r*.7;a[q]=TOP
        by,bx=Y,X;q=lin(body.astype(float),by,bx)>.5;a[q]=grain(lin(LB,by,bx)*1.04)[q]
        # дыхальца на шее говорят
        w=(1.,1.7,3.,2.3)[m];hh=(4.,4.5,5.5,4.6)[m]
        for sx in(52.4,60.):q=((X-sx)/w)**2+((Y-35.5)/hh)**2<=1;a[q]=BK
        # глаза на перекладине
        for ex in(38.6,70.8):
            q=np.hypot(X-ex,Y-25.4)<=4.2;a[q]=BK;ry=3.2 if not lid else 1.5 if lid==1 else .5;q=((X-ex)/3.2)**2+((Y-25.4)/ry)**2<=1;a[q]=TOP
            if lid<2:a[q&(np.hypot(X-ex-look[0],Y-25.4-look[1])<=1.15)]=BK
        if bel>0: # грудь раскрывается, внутри человеческое лицо
            r1,r2=5.6*bel**.5,9.5*bel;q=((X-55.8)/(r1+1.1))**2+((Y-54)/(r2+1.1))**2<=1;a[q]=TON[5];q=((X-55.8)/r1)**2+((Y-54)/r2)**2<=1;a[q]=BK
            f=((X-55.8)/4.5)**2+((Y-54.3)/7.2)**2<=1;f&=q;a[f]=grain(np.clip(238-6*abs(X-54.8)**1.3-4*np.abs(Y-53),40,240))[f]
            for ex in(53.7,57.9):
                g=(((X-ex)/1.3)**2+((Y-52)/(1.5 if lid<2 else .5))**2<=1)&q;a[g]=BK
            mh=(.5,1.,2.4,1.7)[m];g=(((X-55.8)/(1.9 if m!=3 else 1.2))**2+((Y-57.6)/mh)**2<=1)&q;a[g]=BK
        r=scan(a,o);e_=np.hypot(xx-56,yy-54)>43.5;r[e_]=o[e_];return r
    FL=lambda i:(.0,.17,.05,-.15)[i%4] # крылья бьют без остановки
    HV=lambda i,n:1.3*np.sin(i*2*np.pi/n)
    tp=lambda i:(0,.35,.7,.9,1,.8,1,.8,1,.8,.9,1,1,.8,.6,.4,.2,.1,0,0,0,0)[i]
    add('intro',old(0,42));add('tap',[quu(1,FL(i),i*2*np.pi/16,tp(i),0,(0,0),0) for i in range(22)])
    add('idle0',[quu(1,FL(i),i*2*np.pi/16,0,0,(1.4,.4) if 9<=i<16 else (-1.4,.4) if 19<=i<25 else (0,0),{8:1,16:2,25:1}.get(i,0),0,HV(i,32)) for i in range(32)])
    add('talk0',[quu(1,FL(v),v*np.pi/2,0,m) for v in range(4) for m in range(4)])
    add('press',[quu(1+.36*q,FL(i),0,0,0,(0,0),0,max(0,q-.5)*2,6.5*q) for i,q in enumerate((.1,.3,.55,.8,.95,1))])
    add('idle1',[quu(1.36,FL(i),i*2*np.pi/12,0,0,(0,0),2 if i in(9,18) else 0,1,6.5+.8*np.sin(i*2*np.pi/24)) for i in range(24)])
    add('talk1',[quu(1.36,FL(v),v*np.pi/2,0,m,(0,0),0,1,6.5) for v in range(4) for m in range(4)])
    add('tap1',[quu(1,FL(i),i*2*np.pi/16,tp(i),0) for i in range(18)])
    add('leave',old(132,146));add('leave1',old(146,160));add('idleF',old(160,161));add('idleS',old(161,162))
RW=np.array(Image.open(SRC.rsplit('/',1)[0]+'/cloak.webp').convert('RGB').crop((0,0,112,112))).astype(int) if WHO in('uriel','coin') else None
def wood(f,dim=1.): # синие засветки на деревянном ободе убираем
    b=(np.hypot(xx-56,yy-54)>43.5)&(f[...,2]>f[...,0]*.7);g=RW*dim;f[b]=near(g.round().astype(int))[b];return f
if WHO=='uriel':
    PAL=np.array(sorted({tuple(c) for c in np.concatenate([PAL,TON,(TON*.72).round()]).astype(int)}))
    o=wood(fr(60));a0=unscan(o);U0=a0[...,2]*1.24;ys=np.arange(112)
    CX=np.interp(ys,[33,41,45,48,60,65,72,78],[57.5,57.5,59,61.5,62,59,60,62])[:,None]
    Mk=(((xx-56)/21.8)**2+((yy-53)/26.5)**2<=1)&(yy>=33)&(U0>40)
    Mk=blur(Mk.astype(float),1)>.45
    hole=(abs(xx-CX)<3.4)&(yy>=34)&(yy<79);E1=[(46,44.6,4.8,2.6),(69,44.2,4.6,2.4)];soc=np.zeros((112,112),bool)
    for x,y,rx,ry in E1:soc|=((xx-x)/(rx+1.2))**2+((yy-y)/(ry+1.2))**2<=1
    HL=soft(heal(np.where(Mk,U0,0),(~Mk)|hole|soc|((yy>69)&(yy<75)&(abs(xx-54)<5)),12));UB=soft(U0)
    halo=(U0>150)&(yy<34)&~((yy>31)&(abs(xx-56)<14))
    EY=[(-.5,47,4.7),(-5.5,54.5,2.6),(4,57.5,2.8),(-1.5,66,3.),(8,42.5,2.4),(-9,42,2.3),(1.5,73.5,1.9),(0,37.5,2.)]
    def uri(w=.9,ph=0.,eyes=0,glow=0.,gl=0,look=(0,0),shut=(),ring=0,wd=1.): # w — раскрытие трещины, eyes — сколько глаз внутри, gl — блеск в глазнице
        X=xx-(1.5*np.sin(ph+yy*.05))*np.clip((36-xx)/18,0,1)*wd;a=a0.copy();wing=(xx<36)&(yy>32)&(yy<78);a[wing]=grain(lin(UB,yy.astype(float),X))[wing]
        th=np.arctan2(yy-46.,xx-56.);sh=.62+.38*np.sin(th*3-ph*2)+glow;h=halo;a[h]=grain(np.clip(150*sh+95,60,255))[h]
        # половины расходятся, как створки: немного вбок и в стороны вокруг подбородка
        t=w*.65/30;SS=[]
        for d in(-1,1):
            u,v=xx-60-d*w*.35,yy-80.;c,n=np.cos(t*d),np.sin(t*d);SS.append((60+u*c+v*n,80-u*n+v*c))
        cx_=lambda Y:np.interp(Y,np.arange(112),CX[:,0]);inM=lambda X,Y:lin(Mk.astype(float),Y,X)>.5
        (lx,ly),(rx_,ry_)=SS;L_=inM(lx,ly)&(lx<cx_(ly));R_=inM(rx_,ry_)&(rx_>cx_(ry_))
        gap=(lx>=cx_(ly))&(rx_<=cx_(ry_))&(ly>33)&(ry_>33)&(yy<80);a[(Mk&~L_&~R_)|gap]=BK
        for (SX,SY),m_,s in((SS[0],L_,1),(SS[1],R_,-1)):
            a[m_]=grain(lin(HL,SY,SX))[m_]
            for x,y,rx,ry in E1:
                e=(((SX-x)/rx)**2+((SY-y)/ry)**2<=1)&m_;a[e]=BK
                if gl:a[e&(np.hypot(SX-x-look[0],SY-y)<=.9)]=TOP
            ed=m_&(abs(SX-cx_(SY))<1.1)&(w>1.5);a[ed]=TOP if s==1 else HI
        for n,(dx,y,r) in enumerate(EY[:eyes]):
            cx=np.round(CX[int(y),0]+dx);y=round(y);R=r*min(1.,w/9+.45);e=(np.hypot(xx-cx,(yy-y)*(1.25 if n not in shut else 6))<=R)&gap
            a[e]=TOP if n not in shut else HI
            if n not in shut:a[e&(np.hypot(xx-cx-look[0]*R*.35,yy-y-look[1]*R*.3)<=max(.75,R*.36))]=BK
        if ring: # кольцо на цепи тоже глаз
            oval(a,60,84.2,3.4,2.7*ring,TOP);oval(a,60+look[0],84.2,1.,1.1*ring)
        return seal(a,o)
    pi2=2*np.pi
    def up(i): # к первой реплике разгорается до яркости следующих кадров
        f=wood(fr(i));k=1+.24*max(0,(i-49)/10)
        if k>1:q=np.hypot(xx-56,yy-54)<=43;f[q]=near(np.clip(f*k,0,255))[q]
        return f
    add('intro',[up(i) if i>=45 else fr(i) for i in range(60)])
    add('idle0',[uri(.9,i*pi2/32,0,0,1 if i in(11,12,13,14) else 0,((-1.2,0),(0,0),(0,0),(1.2,0))[i-11] if 11<=i<15 else (0,0)) for i in range(32)])
    add('talk0',[uri(w,v*pi2/4,0,g) for v in range(4) for w,g in((.9,0),(1.8,.15),(4.,.4),(2.8,.3))])
    add('crack',[uri(w,i*.25,e,.1*i/4) for i,(w,e) in enumerate(((.9,0),(1.6,0),(1.6,0),(2.6,0),(2.6,0),(3.4,1),(3.4,1),(4.2,1),(4.,1),(4.,1)))])
    add('idle1',[uri(4.+.5*np.sin(i*pi2/16),i*pi2/32,4,.2,0,(1,0) if 8<=i<15 else (-1,0) if 18<=i<25 else (0,0),(0,1,2,3) if i in(16,) else (0,) if i in(7,26) else ()) for i in range(32)])
    add('talk1',[uri(w,v*pi2/4,4,g) for v in range(4) for w,g in((4,.2),(5.2,.3),(8.,.5),(6.4,.4))])
    add('open',[uri(w,i*.3,8,.4,0,(0,0),s,r) for i,(w,s,r) in enumerate(((5,range(8),0),(7,range(1,8),0),(9.5,range(2,8),0),(12,range(4,8),.3),(13.5,range(6,8),.7),(13,(),1)))])
    BL={4:(2,),5:(2,5),9:(0,),13:(1,6),14:(6,),18:(3,),22:(4,7),23:(4,),27:(5,)}
    add('idle2',[uri(13+.7*np.sin(i*pi2/16),i*pi2/32,8,.5,0,(.9,0) if 10<=i<15 else (-.9,.2) if 19<=i<24 else (0,0),BL.get(i,()),1) for i in range(32)])
    add('talk2',[uri(w,v*pi2/4,8,g,0,(0,0),s,1) for v,s in enumerate(((),(1,),(),(3,6))) for w,g in((13,.5),(13.8,.6),(16,.9),(14.8,.7))])
    add('leave',old(160,170));add('idleF',old(170,171));add('idleS',old(171,172))
if WHO=='curly':
    o=fr(45);C0=unscan(o);LC_=C0[...,2].copy();bad=((xx-72.4)/7.6)**2+((yy-48.2)/5.2)**2<=1
    MY=lambda u:71.5+1.2*u-1.5*u*u
    def cur(m=0.,look=(0,0,1.6),dent=0.,broken=0,tear=None,trail=0.,k=0,red=0.): # m — раскрытие в пикселях, broken — сколько ниток порвано
        a=C0.copy()
        if dent: # бинт втягивает на вдохе
            q=np.clip(1-((xx-57.5)/13.)**2-((yy-72)/6.5)**2,0,1);L=soft(LC_)-dent*105*q;z=(q*2>BAY[yy%4,xx%4]);a[z]=grain(L)[z]
        jaw(a,MY,57.5,11.5,m,86,False,1.7)
        if m>1.2:
            for n,x in enumerate((49,52,55,58,61,64,67)): # нитки бинта поперёк рта
                u=(x-57.5)/11.5
                if abs(u)>=.95:continue
                G=m*(1-u*u)**.55;y0=MY(u);cut=n in((),(3,),(3,1),(3,1,5),(3,1,5,2),(3,1,5,2,4))[broken]
                for y in range(int(np.ceil(y0)),int(y0+G)+1):
                    t=(y-y0)/max(G,.1)
                    if cut and .28<t<(.8 if n%2 else .7):continue
                    a[y,x+(1 if n%2 and t>.5 else 0)]=TON[4] if not cut else TON[3]
        e=((xx-72.4)/6.5)**2+((yy-48.2)/(4.1+red))**2<=1;a[e]=TOP
        lx,ly,r=look;rr=np.hypot(xx-72.4-lx,yy-48.2-ly);a[e&(rr<=r+1.3)&(rr>r)]=HI if r<2.2 else TOP;a[e&(rr<=r)]=BK
        a[(((xx-72.4)/7.7)**2+((yy-48.2)/(5.3+red))**2<=1)&~e&(yy<48)]=LO
        if trail: # слеза
            for y in range(53,53+int(16*trail)):a[y,int(round(73.4-(y-53)*.14))]=TOP
        if tear is not None:
            y=int(53+tear*17);x=int(round(73.4-(y-53)*.14));a[y:y+2,x-1:x+1]=TOP;a[y+2,x]=HI
        shift(a,k);return seal(a,o)
    TR=[(.5,0),(-.4,.3),(.2,-.5),(-.5,-.2),(.4,.4),(0,-.3),(-.3,.5),(.5,-.2)] # глаз без века: не мигает, дрожит
    tr=lambda i,x=0,y=0,r=1.6:(x+TR[i%8][0]*.8,y+TR[i%8][1]*.7,r)
    add('intro',old(0,45))
    # пытается открыть рот: бинт втягивает, нитки держат, потом лопаются
    add('struggle',[cur(m,tr(i,0,0,r),d,b,None,min(1,max(0,(i-9)/6)),int(i in(5,8,11,14)),e) for i,(m,d,b,r,e) in enumerate(((0,.5,0,1.6,0),(0,1,0,1.4,0),(0,1,0,1.2,.3),(0,.4,0,1.2,.3),(1.6,0,0,1.,.5),(2.6,0,0,1.,.6),(1.4,.6,0,1.1,.5),(0,1,0,1.2,.3),(3.4,0,0,.9,.7),(4.2,0,0,.9,.7),(4.6,0,1,.9,.8),(6.5,0,1,.8,.9),(6,0,2,.9,.8),(3,0,2,1.,.6),(7.5,0,3,.8,.9),(4,0,3,1.1,.5),(2.4,0,3,1.3,.2),(2,0,3,1.5,0)))])
    def bre(i):return max(0,np.sin(i*2*np.pi/16)) # частое дыхание через бинт
    add('idle0',[cur(1.6+1.3*bre(i),tr(i,*((-2.6,.2) if 9<=i<15 else (2.2,.4) if 21<=i<26 else (0,0))),.7*(1-bre(i))*(np.sin(i*2*np.pi/16)<0),3,(i-10)/14 if 10<=i<24 else None,1.,0) for i in range(32)])
    add('talk0',[cur(m,tr(v*2+j,0,0,(1.6,1.5,1.2,1.4)[j]),0,3,None,1.,0,(0,0,.4,.2)[j]) for v in range(4) for j,m in enumerate((1.6,3.4,9,6))])
    # вместо моргания глаз закатывается и возвращается
    add('blink',[cur(2,q,0,3,None,1.) for q in((0,-1,1.6),(0,-2.6,1.6),(0,-4.2,1.6),(.3,-5.6,1.6),(-.3,-5.8,1.6),(.3,-5.6,1.6),(0,-5.8,1.6),(0,-4,1.6),(0,-1.5,1.5),(0,0,1.),(0,0,.9),(0,0,1.2))])
    add('leave',old(98,115));add('idleF',old(115,116));add('idleS',old(116,117))
if WHO=='coin':
    o=wood(fr(36));K0=unscan(o)
    def disc(a,cx,cy,r,ph,big=0): # монета: крутится по-настоящему, на обеих сторонах один и тот же глаз
        c=np.cos(ph);rx=max(.9,r*abs(c));th=r*.16*abs(np.sin(ph));X,Y=xx-cx,yy-cy
        q=((np.clip(abs(X)-th,0,None))/(rx+1.1))**2+(Y/(r+1.1))**2<=1;a[q]=BK
        q=((np.clip(abs(X)-th,0,None))/rx)**2+(Y/r)**2<=1;a[q]=TON[4];f=(X/rx)**2+(Y/r)**2<=1
        if abs(c)<.2:a[q]=TOP;return
        u,v=X/rx,Y/r;rr=np.hypot(u,v);sh=200-55*(u*.6+v*.8)
        a[f]=grain(np.clip(sh,60,255))[f]
        if r>5:
            a[f&(rr>.82)]=TOP;a[f&(rr>.74)&(rr<.82)]=TON[2]
            ey=f&((u/.56)**2+(v/.30)**2<=1);a[f&((u/.66)**2+(v/.40)**2<=1)]=TON[2];a[ey]=TOP;a[ey&(np.hypot(u,v*1.02)<=.2)]=BK
            if big:
                for n in range(24):
                    t=n*np.pi/12
                    if .3<abs(np.sin(t)):a[f&(abs(np.arctan2(v,u)-np.arctan2(np.sin(t),np.cos(t)))<.05)&(rr>.5)&(rr<.68)]=TON[2]
    def mon(m=0,look=(0,0),lid=0,coin=None,k=0):
        a=K0.copy()
        for x,y,rx,ry,w in((45.4,40.2,3.7,2.,(64,114,190)),(64.2,39.3,4.5,2.5,TOP)):
            q=((xx-x)/(rx+.9))**2+((yy-y)/(ry+1.))**2<=1;a[q&(yy<y)]=BK;a[q&(yy>=y)]=TON[2]
            e=((xx-x)/rx)**2+((yy-y)/ry)**2<=1;a[e]=w;a[e&(np.hypot(xx-x-look[0],yy-y-look[1])<=1.75)]=BK
            if lid:
                ed=y+(-.2 if lid==1 else ry);z=e&(yy<ed);a[z]=TON[5] if w is TOP else TON[4];a[e&(yy>=ed-1)&(yy<ed)]=BK
        jaw(a,lambda u:67.6+.4*u*u,55.5,10.5,(0,1.8,5.5,3.6)[m],82,False,1.8);shift(a,k)
        if coin:disc(a,*coin)
        return seal(a,o)
    add('intro',[wood(fr(i)) if i>=30 else fr(i) for i in range(36)])
    # подбрасывает монету не глядя: глаза всё время на тебе
    def hop(i):
        t=(i%16-2)/10
        return (83,96-52*4*t*(1-t)*.62,6,i*1.25) if 0<=t<=1 else None
    add('idleF',[mon(0,(0,0),{12:1,13:2,14:1}.get(i,0),hop(i)) for i in range(32)])
    add('turn',[mon(0)])
    add('idleS',[mon(0,(0,0),{20:1,21:2,22:1}.get(i,0),None,1 if 8<=i<22 else 0) for i in range(32)])
    add('talkS',[mon(m,(0,0),l) for l in(0,1,2) for m in(0,1,2,3)])
    L=[]
    for i in range(18): # бросок: следит за монетой
        t=i/17;y=100-86*4*t*(1-t);L.append(mon(0,(1.9,np.clip((y-42)/16,-1.3,1.2)) if 1<=i<=16 else (0,0),0,(82-4*t,y,8,i*1.15)))
    L+=[mon(0,(0,.8)),mon(0,(0,.8),1),mon(0)] # поймал, глянул
    for i in range(20): # подносит к глазку: обе стороны одинаковые
        t=min(1,i/5);s=1-(1-t)**2;ph=0 if i<8 else (i-7)*np.pi/5 if i<13 else 0;d=max(0,i-16)
        L.append(mon(0,(0,0),0,(56,108-52*s+d*d*7,14+17*s,ph,1)))
    L+=[mon(0),mon(0)]
    add('flip',L)
    add('leave',[wood(fr(i),1 if i<121 else .85) for i in range(117,130)])
if WHO in('mama','krol','judge','beast','dog','krikun','orga','hun','skips','griff','hater'): # общие для последних гостей
    PAL=np.array(sorted({tuple(c) for c in np.concatenate([PAL,TON,(TON*.72).round()]).astype(int)}));pi2=2*np.pi
    RW=np.array(Image.open(SRC.rsplit('/',1)[0]+'/cloak.webp').convert('RGB').crop((0,0,112,112))).astype(int)
    def wood(f):
        b=(np.hypot(xx-56,yy-54)>43.5)&(f[...,2]>f[...,0]*.7);f[b]=RW[b];return f
if WHO=='mama':
    o=wood(fr(32));M0=unscan(o);BL_=M0[...,2].copy();bad=np.zeros((112,112),bool)
    for x in(47.7,64.7):bad|=((xx-x)/6.2)**2+((yy-52)/4.2)**2<=1
    bad|=((xx-56.3)/10.5)**2+((yy-65.3)/5.2)**2<=1;SM=soft(heal(np.where(((xx-56)/17.5)**2+((yy-57)/21)**2<=1,BL_,150),bad));Fm=((xx-56)/18.3)**2+((yy-57)/21.5)**2<=1
    BR=(yy>=42)&(yy<=46)&(BL_<75)&Fm&(((xx>42)&(xx<53))|((xx>59)&(xx<70)))
    HAND=((-5.7,.2),(-1.9,1.6),(1.9,.4),(5.7,6.6)) # от пальцев остались культи разной длины
    def hand(a,hx,hy,s,sd,tw=0.):
        X,Y=(xx-hx)/s*sd,(yy-hy)/s
        arm=(abs(X)<4.6)&(Y>5)&(Y<40);a[arm]=TON[2];a[arm&(abs(X)>3.6)]=TON[1]
        d=np.minimum(1,np.hypot(X/7.8,Y/7.8));m=d<1
        for n,(fx,ln) in enumerate(HAND):
            t=ln+tw*(1 if n%2 else -1);u=np.clip(Y,-6.5-t,-4);m|=np.hypot(X-fx,Y-u)<=1.5
        u=np.clip(X,-8.2,-5);m|=np.hypot(X-u,Y-1.5+(-X-5)*.5)<=1.8 # большой палец
        edge=blur(m.astype(float),1)<.62;V=165+30*(-X*.05-Y*.05);a[m]=grain(np.clip(V,60,200))[m];a[m&edge]=TON[2]
        for gx in(-3.8,0,3.8):a[(abs(X-gx)<.55)&(Y<-3)&(Y>-9.5)&(np.hypot(X,Y)<9.5)]=TON[1] # щели между культями
        for n,(fx,ln) in enumerate(HAND):
            t=ln+tw*(1 if n%2 else -1);q=np.hypot(X-fx,(Y+6.6+t)*1.1)<=.95;a[q]=TON[1] # затянувшийся кончик
    ER=((4.4,2.7,1.5),(4.6,3.4,1.4),(5.6,5.,1.15),(6.7,6.6,1.3))
    def mam(s=0,D=0.,w=8.,look=(0,0),lids=(0,0),k=0,hands=None,big=1.,tooth=0,dx=0):
        a=M0.copy();L=SM;y0=64.
        ch=np.clip(1-((xx-56)/24.)**2,0,1)**.5;d=D*ch;Fq=((xx-56)/18.3)**2+((np.where(yy>y0,np.maximum(y0,yy-d),yy)-57)/21.5)**2<=1
        a[Fq]=grain(lin(L,np.where(yy>y0,np.maximum(y0,yy-d),yy).astype(float),xx.astype(float)))[Fq]
        up=(0,1,2,3)[s];b=np.roll(BR,-up,0);a[b]=LO
        rx,ry,pr=ER[s]
        for n,cx in enumerate((48,65)):
            sg=-1 if n==0 else 1;cx+=sg*(0,0,1,1)[s];q=((xx-cx)/(rx+1.2))**2+((yy-51.7)/(ry+1.2))**2<=1;a[q]=LO
            ovals(a,[(cx,51.7 if s==0 else 52,rx,ry)],(look[0],look[1]+(.3 if s==0 else 0),pr),lids[n],TON[4],LO)
            if s==0 and not lids[n]:z=q&(yy<50.6);a[z]=TON[4];a[q&(yy>=49.6)&(yy<50.7)]=BK # усталые верхние веки
        G=max(1.4,D+1.6) # рот
        cy=y0+G/2-.2;q=((xx-56.3)/(w+2.2))**2+((yy-cy)/(G/2+1.8))**2<=1;a[q]=TON[1] if s else TON[2]
        if s==3:a[(((xx-56.3)/(w+3.6))**2+((yy-cy)/(G/2+3.2))**2<=1)&~q]=TON[2]
        h=((xx-56.3)/w)**2+((yy-cy)/(G/2+.2))**2<=1;a[h]=BK
        for x in range(int(56.3-w)+1,int(56.3+w)+1):
            u=(x-56.3)/w;g=(G/2+.2)*np.sqrt(max(0,1-u*u))
            if tooth==0: # обычные верхние зубы
                n=min(1.6,g*.8);r_=range(int(np.ceil(cy-g)),int(cy-g+n)+1)
                if g>.8:
                    for y in r_:a[y,x]=TON[5] if x%4 else TON[4]
            else: # острые, растут вместе с пастью
                n=min(g*.8,(4.6 if s==3 else 3.2))*(1 if x%2==0 else .3)*(.75+.25*((x*7)%3)/2)
                for j in range(int(n)+1):
                    if x%2==0 or j<1:
                        for y in(int(np.ceil(cy-g))+j,int(cy+g)-j):a[y,x]=TOP
        if hands is not None:
            hy,tw=hands;hand(a,25.5-3*(big-1)*4,hy,big,1,tw);hand(a,86.5+3*(big-1)*4,hy,big,-1,-tw)
        if dx:a[:]=np.roll(a,dx,1)
        shift(a,k);return seal(a,o)
    M0D=(0,1.6,5.2,4.);M0W=(8,8.4,7.6,5.4)
    add('intro',[wood(f) for f in old(0,32)])
    # моргает по очереди: сначала один глаз, потом другой
    def bl(i):return ({4:1,5:2,6:2,7:1,20:1,21:2,22:1}.get(i,0),{6:1,7:2,8:2,9:1,20:1,21:2,22:1}.get(i,0))
    add('idle0',[mam(0,0,8,(1.2,0) if 11<=i<17 else (0,0),bl(i),1 if 12<=i<26 else 0) for i in range(32)])
    add('talk0',[mam(0,M0D[m],M0W[m],(0,0),(l,l)) for l in(0,1,2) for m in range(4)])
    H1=lambda i:(60+1.2*np.sin(i*pi2/32),.9*np.sin(i*pi2/8) if i%16<8 else 0)
    add('idle1',[mam(1,0,8.6,(-3,.8) if 8<=i<13 else (3,.8) if 15<=i<20 else (0,0),{13:(1,1),14:(2,2),20:(2,2),21:(1,1)}.get(i,(0,0)),0,H1(i)) for i in range(32)])
    add('talk1',[mam(1,(0,2,6,4.4)[m],(8.6,9,8.4,6)[m],(0,0),(l,l),0,(60,0)) for l in(0,1,2) for m in range(4)])
    # не мигает, рот медленно растягивается в улыбку с зубами
    add('idle2',[mam(2,1.5+1.5*np.sin(i*pi2/32-1.57)+1.5,9.5+1.6*np.sin(i*pi2/32-1.57)+1.6,(0,0),(0,0),0,(57+.8*np.sin(i*pi2/16),0),1.05,1) for i in range(32)])
    add('talk2',[mam(2,(2,4,9,6.5)[m],(10,11,11,8)[m],(0,0),(0,0),0,(57,0),1.05,1,(0,0,1,0)[v]) for v in range(4) for m in range(4)])
    add('idle3',[mam(3,13+2.*np.sin(i*pi2/12),14.4+.6*np.sin(i*pi2/12),(0,0),(0,0),0,(53+(1 if i%6<2 else 0),0),1.28,1,(0,1,0,-1)[i%4]) for i in range(24)])
    add('talk3',[mam(3,(10,13,20,16)[m],(14,15,16,12.5)[m],((0,0),(.8,0),(-.8,.4),(0,-.6))[v],(0,0),0,(52,0),1.3+.05*(v%2),1,(0,2,-2,1)[v]) for v in range(4) for m in range(4)])
    add('leave',[wood(f) for f in old(144,157)]);add('idleF',[wood(fr(157))]);add('idleS',[wood(fr(158))])
if WHO=='krol':
    # старый Крол пиксель в пиксель: ничего не перекрашиваем и не перерисовываем, двигаем только его же пиксели
    K=fr(56);KD=fr(36);BG0=fr(0);DK_=np.array((11,21,37));LIN=np.hypot(xx-56,yy-54)<=44
    from PIL import ImageDraw
    pm=Image.new('L',(112,112));ImageDraw.Draw(pm).polygon([(16,31),(33,14),(48,24),(52,33),(58,33),(60,24),(70,12),(84,16),(82,36),(75,45),(75,38),(40,38),(38,41)],fill=255);EAR=np.array(pm)>0
    def ear(a,src,sl,sr): # ухо наклоняется целыми пикселями: чем выше ряд, тем дальше
        for lo,hi,s in((14,54,sl),(58,86,sr)):
            if not s:continue
            for y in range(12,36):
                d=int(round(s*((36-y)/22)**1.3))
                if not d:continue
                e=[x for x in range(lo,hi) if EAR[y,x] and LIN[y,x] and src[y,x,2]>30]
                for x in e:a[y,x]=BG0[y,x]
                for x in e:
                    if 0<=x+d<112 and LIN[y,x+d]:a[y,x+d]=src[y,x]
    def rab(m=0,sl=0,sr=0,k=0,chew=0,lid=0,dark=0,glint=1): # m — рот, k — подскок в пикселях, chew — жуёт вбок
        src=KD if dark else K;a=src.copy()
        if m or chew:
            b=src.copy();D=(0,2,7,4)[m];w=(9.5,9.5,9.5,5.5)[m];c0=48
            for x in range(26,74):
                u=(x-c0)/20.;p=max(0,1-u*u)**.8;d=int(round(D*p));h=int(round(chew*p))
                for y in range(76,95):
                    if not LIN[y,x]:continue
                    q=max(0,1-max(0,y-86)/9);sy=int(round(y-d*q)) if d else y;a[y,x]=b[max(sy,76),min(111,max(0,x-int(round(h*q))))] if sy>=76 or not d else b[76,x]
            for x in range(39,58): # сама щель рта и зубы
                u=(x-c0)/w;g=int(round(D*max(0,1-u*u)**.55)) if abs(u)<1 else 0
                a[75,x]=b[75,min(111,x-chew)] if not D else (DK_ if g or 40<=x<=55 else b[75,x])
                for y in range(76,76+g):a[y,x]=(3,7,13)
                if D and g>=2:a[76+g,x]=(28,53,93)
            if m==2:
                for x in(45,46,48,49):a[76:79,x]=(94,158,255)
        ear(a,a.copy(),sl,sr)
        if lid and not dark: # моргает: веко цветом ближайшей шерсти
            if lid==2:a[37:45,64:71]=np.where((abs(xx-67)<=1)[37:45,64:71,None],a[36,67],a[36,65]);a[41,65:70]=DK_
            else:a[37:40,65:70]=a[36,66];a[40,65:70]=DK_
        if dark and not glint:a[40:43,65:70]=KD[37,66]
        if k: # подскок: всё, что внутри стекла, едет вверх
            b=a.copy();s=BG0.copy();rb=np.zeros((112,112),bool);dif=(abs(b-BG0).sum(-1)>0)&LIN
            for x in range(13,100):
                q=41.5**2-(x-56)**2
                if q<=0:continue
                bot=int(54+q**.5) # у кромки стекла тень стоит на месте, едет только Крол
                for y in range(12,bot+1):
                    row=min(y+k,bot)
                    if dif[row,x]:s[y,x]=b[row,x]
                    elif row>75:s[y,x]=b[row,x]
                s[bot+1:,x]=b[bot+1:,x]
            s[~LIN]=b[~LIN];a=s
        return a
    add('intro',old(0,36))
    add('idleF',[rab(dark=1,sr={6:2,7:4,8:4,9:2}.get(i,0),sl={14:-2,15:-3,16:-2}.get(i,0),glint=0 if i in(20,21) else 1) for i in range(32)])
    add('turn',[fr(52),fr(52),fr(53),fr(53),fr(54),fr(55),rab(k=1),rab()])
    # жуёт вбок с остановками, косится, моргает, ведёт ухом
    CH=(0,1,2,2,1,0,-1,-2,-2,-1)
    I=[]
    for i in range(32):
        if 24<=i<27:I.append(fr(71));continue # старый косой взгляд
        I.append(rab(chew=CH[i%10] if i<20 else 0,lid={12:1,13:2,14:1,28:1,29:2,30:1}.get(i,0),sr={20:2,21:4,22:4,23:2}.get(i,0)))
    add('idleS',I)
    add('talkS',[rab(m,(0,-1,-3,-2)[m],(0,1,4,2)[m],(0,0,2,1)[m],0,l) for l in(0,1,2) for m in range(4)])
    add('leave',old(88,100));add('hop',old(100,114))
if WHO=='judge':
    o=wood(fr(22));J0=unscan(o);JL=J0[...,2].copy();bad=np.zeros((112,112),bool)
    for x in(45.4,68.):bad|=((xx-x)/6.4)**2+((yy-43.2)/2.7)**2<=1
    HT=np.arange(112)
    BL_=J0.copy()
    for x in(45.4,68.): # глазницы тёмные, в них только огоньки
        q=((xx-x)/5.8)**2+((yy-43.4)/2.6)**2<=1;BL_[q]=LO;q=((xx-x)/4.8)**2+((yy-43.4)/1.7)**2<=1;BL_[q]=BK
    def jud(m=0,gl=(1,1),look=(0,0),lean=0.,k=0,hat=0,D=None,smile=0.,clench=0): # gl — огоньки, smile — улыбка ползёт к ушам, clench — оскал
        a=BL_.copy();d=(0,2.2,8.5,5.6)[m] if D is None else D;w=16.2;lip=lambda u:57.5+4.6*(1-u*u)**.8
        jaw(a,lip,57,w,d,79,False,1.5)
        if d>=2:
            for x in range(int(57-w)+1,int(57+w)):
                u=(x-57)/w;G=d*max(0,1-u*u)**.55;y=int(np.ceil(lip(u)))
                if G<1.8:continue
                n=max(1,int(G*.5)) if clench else min(int(G*.36)+1,3)
                for j in range(n):
                    a[y+j,x]=TON[4] if x%4 else TON[1]
                    if clench and int(y+G)-j>y+j:a[int(y+G)-j,x]=TON[4] if x%4 else TON[1]
                if clench:a[y+int(G*.5),x]=BK
        if hat:
            b=a.copy();msk=np.zeros((112,112),bool);msk[hat:35+hat]=True;msk&=yy<=30.6+6*((xx-56)/40.)**2+hat;a[msk]=np.roll(b,hat,0)[msk]
        if lean:
            s=a.copy()
            for y in range(112):a[y]=np.roll(s[y],int(round(lean*np.clip((90-y)/60,0,1.3))),0)
        shift(a,k)
        for n,x in enumerate((45.4,67.6)): # огоньки не качаются вместе с головой: смотрят в одну точку
            g=gl[n];X=x+look[0]+lean*.35;Y=43.4+look[1]+k*.6
            if g==1:a[(abs(xx-X)<=.95)&(abs(yy-Y)<=.55)]=TOP
            if g==2:a[(abs(xx-X)<=1.5)&(abs(yy-Y)<=1.05)]=TOP
            if g==3:a[((abs(xx-X)<=3.6)&(abs(yy-Y)<=.55))|((abs(yy-Y)<=2.2)&(abs(xx-X)<=.6))|((abs(xx-X)<=1.6)&(abs(yy-Y)<=1.1))]=TOP
        return seal(a,o)
    add('intro',[wood(f) for f in old(0,22)])
    # почти не шевелится; губы медленно расходятся и показывают зубы, огоньки гаснут и зажигаются
    SM_=lambda i:0 if i<6 else min(1,(i-6)/14) if i<28 else (32-i)/4
    add('idleF',[jud(0,{4:(0,0),5:(0,0),22:(2,2),23:(2,2),24:(2,2),25:(2,2)}.get(i,(1,1)),(0,0),0,0,0,5.5*SM_(i),0,1) for i in range(32)])
    add('talkF',[jud(m,(g,g)) for g in(1,1,0) for m in range(4)])
    # танец: голова ходит, а взгляд приколочен к тебе
    add('dance',[jud(0,(2,2) if i%8 in(1,2,3) else (1,1),(0,0),6*np.sin(i*pi2/16),(0,1,2,1)[i%4],0,(0,3,5,3)[i%4],.5+.5*np.sin(i*pi2/32)**2,1) for i in range(32)])
    add('glint',[jud(0,(g,g),(0,0),0,0,0,d,q,1) for g,d,q in((1,0,0),(0,0,.2),(0,2,.4),(1,4,.7),(2,6,1),(3,6.5,1),(3,6.5,1),(2,6.5,1),(2,5,1),(1,3,.7),(1,1,.4),(1,0,.1))])
    # хохочет во весь рот, а глаза не смеются; потом резко замолкает
    add('laugh',[jud(0,(2,2),(0,0),0,(0,2)[i%2],0,(15,8)[i%2],1) if i<14 else jud(0,(1,1),(0,0),0,0,0,0) for i in range(20)])
    # поклон: шляпа закрывает глаза, а огоньки видно и сквозь тень
    add('nod',[jud(0,(g,g),(0,0),0,q,h,5*z,0,1) for q,h,g,z in((0,0,1,0),(1,3,1,.2),(3,7,1,.4),(5,11,0,.6),(6,13,0,.8),(6,13,0,1),(6,13,2,1),(6,13,2,1),(6,13,2,1),(4,9,1,.7),(2,4,1,.4),(0,1,1,.2),(0,0,1,0))])
    add('leave',[wood(f) for f in old(77,97)])
if WHO in('beast','krikun','orga','hun','skips','griff','hater'):
    # картинку гостя не перерисовываем: двигаем её же пиксели целыми шагами, строки камеры стоят на месте
    from PIL import ImageDraw
    def poly(*pts):
        p_=Image.new('L',(112,112));ImageDraw.Draw(p_).polygon(list(pts),fill=255);return np.array(p_)>0
    def spr(A,M,P,dx=0,dy=0,lean=0.,piv=86,sx=1.,cx=56,sq=0.):
        Y=yy-dy;Y=piv-(piv-Y)/(1+sq) if sq else Y;X=xx-dx-lean*(piv-Y)/60.;X=cx+(X-cx)/sx
        iy,ix=np.floor(Y+.5).astype(int),np.floor(X+.5).astype(int);ok=(iy>=0)&(iy<112)&(ix>=0)&(ix<112);iy,ix=iy.clip(0,111),ix.clip(0,111)
        q=M[iy,ix]&ok;r=P.copy();r[q]=A[iy,ix][q];return r
    ROW=np.zeros((112,112),bool);ROW[::3]=1;ROW&=LENS;_raw={}
    def unscan(a): # снимаем строку камеры только там, где она правда темнее соседей
        a=a.astype(float).copy();a[~LENS]=BK;b=a[...,2];n=(np.roll(b,1,0)+np.roll(b,-1,0))/2;d=ROW&(n>20)&(b<n*.86)&(b>n*.58);a[d]/=.72
        _raw['s']=d.sum()/max(1,(ROW&(n>90)).sum())>.12;return a
    def out(a,o): # что не сдвинулось — старый кадр до пикселя
        a=a.copy();same=(abs(a-U).max(-1)<.01);k=.72 if SCAN else 1.;b=a.copy();b[ROW]*=k;q=near(np.clip(b,0,255).round().astype(int));q[same]=o[same];e=np.hypot(xx-56,yy-54)>44;q[e]=o[e];return q
    lum=lambda A:A[...,2]
if WHO=='beast':
    o=fr(19);U=unscan(o);SCAN=_raw['s'];G0=unscan(fr(0));df=(abs(fr(19)-fr(0)).sum(-1)>0);TRI=poly((54,38),(57,38),(80,79),(79,81),(64,83),(34,83),(33,80),(49,43))
    M=(df&(xx>19)&(xx<85)&(yy>18)&(yy<87)&~((xx>64)&(yy<41)))|TRI;P=np.where((df&~M)[...,None],U,G0);HAT=M&(yy<39)&(xx>43)&(xx<61)
    pu=[(x,y) for y in range(52,64) for x in range(52,59) if U[y,x,2]<75];EYE=poly((49,52),(62,52),(63,58),(60,63),(50,63),(47,58))
    def bea(m=0,look=0,lid=0,void=0.,bow=0,hat=0,stars=0,ph=None,**k):
        A=U.copy();N=M
        for x,y in pu:A[y,x]=U[y,50]
        if void: # зрачок заливает весь глаз
            oval(A,55.3,57.4,2.6+7.2*void,5.2+2.6*void,BK)
            for x,y in((51,55),(58,53),(60,59),(54,60),(56,56),(49,58))[:stars]:A[y,x]=TOP
        elif lid==2:
            for x in range(48,63):A[int(round(59-1.8*(((x-55)/7)**2))),x]=BK
        else:
            w={0:0,1:-1,2:2,3:-3}[m] # говорит глазом: зрачок то щёлка, то шире
            for x,y in pu:
                if w<0 and (x<53-(w<-1)*-1 or x>57+w):continue
                A[y,min(63,max(47,x+look))]=U[y,x]
                if w>0:
                    for e in(-1,1):A[y,x+look+e]=U[y,x]
            if lid==1:
                q=EYE&(yy<57);A[q]=TOP;A[57,49:62]=BK
        if bow:b=A[69:77,47:65].copy();A[69+bow:77+bow,47:65]=b
        if hat: # приподнимает шляпу
            A=A.copy();N=M&~HAT;A2=np.roll(U,-hat,0);H2=np.roll(HAT,-hat,0);A[H2]=A2[H2];N=N|H2
        if ph is not None:
            c=np.cos(ph)
            if c<0: # спина: без глаза и бабочки
                q=TRI&(lum(A)<120)&(yy>45)&(yy<78)
                for y,x in zip(*np.where(q)):A[y,x]=U[y,x-(1 if x>60 else -1)*0] if lum(U)[y,x]>120 else (U[y,45] if U[y,45,2]>120 else (90,151,245))
                A[EYE&TRI]=(90,151,245)
            k['sx']=(1 if c>=0 else -1)*max(.1,abs(c))
        return out(spr(A,N,P,**k),o)
    fl=lambda i,n=32:int(round(2.2*np.sin(i*2*np.pi/n)))
    add('intro',old(0,19))
    # парит, косится, моргает, поправляет шляпу
    add('idleF',[bea(0,{9:1,10:2,11:3,12:3,13:3,14:2,15:0,16:-2,17:-3,18:-3,19:-2,20:-1}.get(i,0),{4:1,5:2,6:1,26:1,27:2,28:1}.get(i,0),hat={22:1,23:3,24:3,25:1}.get(i,0),dy=fl(i)) for i in range(32)])
    add('talkF',[bea(m,0,l,bow=(0,1,-1,0)[m],dy=(0,0,-1,0)[m],hat=1 if m==2 else 0) for l in(0,1,2) for m in range(4)])
    add('blink',[bea(0,0,l) for l in(1,2,2,1,0)])
    add('look',[bea(0,q,dy=fl(i,14)) for i,q in enumerate((0,2,3,3,3,1,-1,-3,-3,-3,-2,0,0,0))])
    V=(.15,.35,.6,.85,1,1,1,1,1,1,1,1,.8,.5,.2,0)
    add('black',[bea(void=v,stars=(0,0,0,0,0,1,2,3,4,6,5,3,0,0,0,0)[i],dy=(1 if i in(6,7,8,9) else 0),sq=.03 if 5<=i<11 else 0) for i,v in enumerate(V)])
    add('wink',[bea(0,0,l,hat=h,lean=n) for l,h,n in((0,0,0),(1,1,1.5),(2,3,3),(2,4,4),(2,4,4),(2,3,3),(1,1,1.5),(0,0,0))])
    add('spin',[bea(ph=2*2*np.pi*(1-(1-i/18)**2),dy=-int(round(5*np.sin(np.pi*i/18)))) for i in range(19)])
    add('leave',old(85,105))
if WHO in('krikun','orga','hun','skips','griff','hater'):
    # лицо собирается только из его же нарисованных кадров: рот из одного, веки из другого, зрачки ездят внутри глаза
    B=22 if WHO=='krikun' else 17;o=fr(B)
    def unscan(a):a=a.astype(float).copy();a[~LENS]=BK;return a # сырые пиксели, ничего не пересчитываем
    U=unscan(o);SCAN=False;IN=np.hypot(xx-56,yy-54)<41;NB={'krikun':(48,62,48,72),'orga':(46,67,38,66),'hun':(44,60,50,72),'skips':(40,72,50,62),'griff':(56,68,46,66),'hater':(54,63,48,66)}[WHO]
    def mv(A,dx,dy): # чего за краем глазка не видно — берём из основного кадра
        L=np.roll(np.roll(LENS,dy,0),dx,1)&LENS;R=np.roll(np.roll(A,dy,0),dx,1);C=U.copy();C[L]=R[L];return C
    def AL(f,_c={}): # кадр f, подвинутый целиком так, чтобы нос совпал с основным кадром
        if f not in _c:
            W=unscan(fr(f));a,b,c,d=NB;_,dy,dx=min((abs(W[a+q:b+q,c+w:d+w]-U[a:b,c:d]).mean(),q,w) for q in range(-6,7) for w in range(-6,7))
            _c[f]=mv(W,-dx,-dy)
        return _c[f].copy()
    def go(A,dx=0,dy=0): # весь целиком, целыми пикселями
        return out(mv(A,dx,dy) if dx or dy else A,o)
    def box(A,f,x0,y0,x1,y1):A[y0:y1,x0:x1]=AL(f)[y0:y1,x0:x1]
    def pup(A,x0,y0,x1,y1,d,fill,lim,dd=0): # зрачок ездит по белку
        if not(d or dd):return
        c=A[y0:y1,x0:x1].copy()
        for y in range(y0,y1):A[y,x0:x1]=A[y,fill]
        for y in range(y0,y1):
            for x in range(x0,x1):
                if lim[0]<=x+d<=lim[1]:A[y+dd,x+d]=c[y-y0,x-x0]
    seq=lambda D,n,z=0:[D.get(i,z) for i in range(n)]
if WHO=='krikun':
    def kri(f=22,eyes=None,g=(0,0),dx=0,dy=0,steam=None): # f — чей рот, eyes — чьи веки, g — куда смотрит каждый глаз
        A=AL(f)
        if eyes is not None:A[:62]=AL(eyes)[:62]
        pup(A,42,51,45,54,g[0],41,(40,46));pup(A,65,51,68,54,g[1],64,(63,69))
        if steam is not None:
            for s0 in(0,.33):
                t=steam-s0
                if 0<t<1:
                    cx,cy,r=62+29*t,80-17*t+1.5*np.sin(t*9),2.2+7.5*t;e=np.hypot((xx-cx)/1.35,yy-cy)/r;v=np.clip((1-e)*2.6,0,1)*(1-t)**.8;q=(e<1)&(v>BAY[yy%4,xx%4])&(A.sum(-1)<150)&(yy<86);A[q]=TON[3]
        return go(A,dx,dy)
    O_=22;WD=(52,53,54,55,56,57,58)
    add('intro',old(0,17))
    # мёрзнет: пар, моргает, косится
    add('idleF',[kri(22,{9:31,10:46,11:31,25:31,26:46,27:31}.get(i),{14:(1,1),15:(2,2),16:(2,2),17:(2,2),18:(1,1)}.get(i,(0,0)),steam=(i%16-2)/12 if i%16>=2 else None) for i in range(32)])
    add('talkF',[kri(f,e) for e in(O_,31,46) for f in(35,42,41,36)])
    add('blink',[kri(22,e) for e in(31,46,46,46,31,O_)])
    # вдохнул, глаза разъехались, орёт и мелко трясётся; talkR — орёт слова, idleR — замер с глазами в разные стороны, calm — глаза возвращаются
    GG=((-2,2),(-2,2),(2,-2),(2,-2),(-2,-2),(2,2))
    add('scream',[kri(22,31,dy=1),kri(22,46,dy=1),kri(22,46,dy=2),kri(22,46,dy=2),kri(36,O_)]+[kri(WD[i%7],O_,GG[(i//2)%6],dx=(1,-1)[i%2],dy=-2) for i in range(11)])
    add('talkR',[kri(f,O_,GG[(0,2,1,3)[v]] if v%2==0 else ((-2,1),(1,-2))[v//2],dx=(1,-1,0,1)[v],dy=-1) for v in range(4) for f in(35,36,54,41)])
    add('idleR',[kri(22,O_,(-2,2)) for i in range(8)])
    add('calm',[kri(22,O_,(-2,2)),kri(22,O_,(-2,2)),kri(22,O_,(0,2)),kri(22,O_,(0,2)),kri(22,O_,(0,0)),kri(22,31,steam=.15),kri(22,46,steam=.3),kri(22,46,steam=.45),kri(22,31,steam=.6),kri(22,O_,steam=.8)])
    add('leave',old(63,79))
if WHO=='orga':
    GL=((48,39,53,48),(62,48,66,57),(40,35,43,42),(69,38,73,45)) # блики четырёх глаз
    PX=[[(x,y) for y in range(b,d) for x in range(a,c) if U[y,x,2]>88] for a,b,c,d in GL]
    EY=[]
    for cx,cy,(a,b,c,d),l in((50,50,(44,36,57,60),0),(60,60,(54,44,69,69),1)): # большие глаза: заливка от центра по тёмному
        q=np.zeros((112,112),bool);q[cy,cx]=1;dk=np.zeros((112,112),bool);dk[b:d,a:c]=U[b:d,a:c,2]<88
        for x,y in PX[l]:dk[y,x]=1
        for _ in range(40):q=(q|np.roll(q,1,0)|np.roll(q,-1,0)|np.roll(q,1,1)|np.roll(q,-1,1))&dk
        e=(q|np.roll(q,1,0)|np.roll(q,-1,0)|np.roll(q,1,1)|np.roll(q,-1,1))&(U[...,2]<150);EY.append(e)
    IE=[e&np.roll(e,1,1)&np.roll(e,-1,1) for e in EY] # блик не прилипает к краю глаза
    SK=[next((U[y,x] for x in(58,57,59,56,60,46,45,54,55) if not(EY[0]|EY[1])[y,x] and U[y,x,2]>125),TON[4]) for y in range(112)]
    def org(m=0,g=(0,0),lids=(0,0),off=(),k=0,dy=0,dx=0): # g — куда смотрят блики, lids — веки больших глаз 0..2, off — потухшие боковые
        A=U.copy()
        for n,P_ in enumerate(PX):
            if g==(0,0) and n not in off:continue
            c=[A[y,x].copy() for x,y in P_]
            for x,y in P_:A[y,x]=(12,21,37)
            if n<2:
                q=IE[n]&(U[...,2]>46)&(xx>=GL[n][0]-1)&(xx<=GL[n][2])&(yy>=GL[n][1]-1)&(yy<=GL[n][3]);A[q]=(12,21,37) # и ореол блика тоже
            if n in off:continue
            ins=lambda x,y:((IE[n][y,x] if n<2 else U[y,x,2]<75) or (x,y) in P_)
            gx,gy=g
            while (gx or gy) and not all(ins(x+gx,y+gy) for x,y in P_):gx-=(gx>0)-(gx<0);gy-=((gy>0)-(gy<0)) if not gx else 0
            for (x,y),v in zip(P_,c):A[y+gy,x+gx]=v # блик едет целиком, пока весь помещается в глазу
        for n,l in enumerate(lids):
            if not l:continue
            q=EY[n];Y_=np.nonzero(q.any(1))[0];mid=int(Y_[0]+(Y_[-1]-Y_[0])*(.45 if l==1 else .62))
            for y in Y_:
                if l==2 or y<mid:
                    X=np.nonzero(q[y])[0]
                    for x in X:A[y,x]=SK[y]
            X=np.nonzero(q[mid])[0];cx=(X[0]+X[-1])/2.
            for x in X:
                e=abs(x-cx)/max(cx-X[0],1);A[mid+(1 if e<.6 else 0),x]=BK
        if m:
            rx,ry=((1.6,.6),(3.1,2.3),(1.6,1.6))[m-1];oval(A,57,72,rx,ry)
        return go(A,dx,dy)
    br=lambda i:1 if i%16>=9 else 0
    add('intro',old(0,17))
    # притворяется пингвином: косится по сторонам, моргает глазами не в такт
    add('idleF',old(17,29)+[org(0,g,l,f) for g,l,f in(((-1,0),(0,0),()),((-5,0),(0,0),()),((-5,0),(0,0),()),((-5,0),(0,0),()),((0,0),(0,0),()),((5,0),(0,0),()),((5,0),(0,0),()),((5,0),(0,0),()),((1,0),(0,0),()),
        ((0,0),(0,0),()),((0,0),(1,0),()),((0,0),(2,0),()),((0,0),(1,1),()),((0,0),(0,2),(2,)),((0,0),(0,1),(3,)),((0,0),(0,0),()))])
    add('talkF',[org(m,(0,0),(l,l),(2,3) if l==2 else ()) for l in(0,1,2) for m in range(4)])
    # «самый обычный пингвин»: глаза бегают, потом виновато подмигивает
    add('glint',[org(0,g,l) for g,l in(((-5,0),(0,0)),((-5,0),(0,0)),((5,0),(0,0)),((5,0),(0,0)),((-5,0),(0,0)),((5,0),(0,0)),((0,-3),(0,0)),((0,-3),(0,0)),((0,0),(0,0)),((0,0),(1,0)),((0,0),(2,0)),((0,0),(2,0)),((0,0),(2,0)),((0,0),(1,0)),((0,0),(0,0)))])
    add('leave',old(45,61))
if WHO=='hun':
    def hu(m=0,lid=0,g=0,w=0,glow=(0,0),dy=0): # w — зрачки шире, glow — какой глаз горит
        A=U.copy()
        if m:box(A,(34,35,36)[m-1],49,57,67,69)
        SL=((47,41,52,51),(67,47,72,57))
        for n,(a,b,c,d) in enumerate(SL):
            if not(g or w):continue
            F=[U[y,(a-1 if n==0 else c)] for y in range(b,d)];P_=[(x,y) for y in range(b,d) for x in range(a,c) if U[y,x,2]<F[y-b][2]*.9];cc=[U[y,x].copy() for x,y in P_]
            for y in range(b,d):A[y,a:c]=F[y-b]
            if w:oval(A,(49.5,69.9)[n]+g,(45.7,51.9)[n],.9+w*.95,4.2)
            else:
                for (x,y),v in zip(P_,cc):A[y,x+g]=v
        X=((38,36,59,55),(59,43,81,60))
        for n,(a,b,c,d) in enumerate(X):
            if glow[n]:box(A,51,a,b,c,d)
            elif lid:box(A,(29,30)[lid-1],a,b,c,d)
        return go(A,0,dy)
    add('intro',old(0,17))
    # вежливо ждёт: косится, моргает, зрачки шире, когда чует душу
    add('idleF',old(17,29)+[hu(0,0,g,w) for g,w in((0,0),(-2,0),(-3,0),(-3,0),(-3,0),(-2,0),(0,0),(0,0))]+[hu(0,l) for l in(1,2,1,0,0)]+[hu(0,0,0,w) for w in(1,1,2,2,2,1,0)])
    add('talkF',[hu(m,l) for l in(0,1,2) for m in range(4)])
    # дочь не звонит: веки опускаются, смотрит из-под них, вздыхает
    add('blink',[hu(0,1),hu(0,2),hu(0,2),hu(0,2),hu(0,1),hu(0,1),hu(0,1),hu(0,1),hu(0,1),hu(0,1),hu(0,2),hu(0,1),hu(0,0)])
    # глаза вспыхивают, левый барахлит, как лампочка
    add('glow',old(47,52)+[hu(glow=q) for q in((1,1),(1,1),(0,1),(1,1),(0,1),(0,1),(0,1),(1,1),(1,1))]+old(53,56))
    add('leave',old(56,72))
if WHO=='skips':
    G0=unscan(fr(79));ED=[]
    BR=(U[...,2]>62)&LENS;YM=np.zeros((112,112),bool)
    for y in range(8,102):
        X=np.nonzero(BR[y])[0];X=[x for x in X if BR[max(y-1,0):y+2,max(x-1,0):x+2].sum()>5]
        if X:YM[y,min(X):max(X)+1]=1
    YM[72:]=LENS[72:];W_=YM.copy()
    for d_ in(1,2):W_|=np.roll(YM,d_,1)|np.roll(YM,-d_,1)|np.roll(YM,-d_,0)
    P0=U.copy();q=W_&(yy<74)&LENS;P0[q]=G0[q]*.45
    def sk(m=0,lid=0,g=0,dy=0): # dy — на сколько подпрыгнул (вверх — минус)
        A=U.copy()
        if m:box(A,(34,35,38)[m-1],46,63,68,74)
        if lid:box(A,43,45,40,68,50)
        else:pup(A,50,43,53,46,g,48,(48,54));pup(A,60,43,63,46,g,64,(58,65))
        if not dy:return out(A,o)
        R=P0.copy()
        for y in range(8,104): # прыгает целыми рядами по 3 пикселя, поэтому строки камеры совпадают
            q=y-dy
            if q>90:q=85+(q-85)%6
            if q<13:q=13+(q-13)%3
            S_=np.nonzero(YM[q])[0]
            for x in range(12,102):
                if LENS[y,x] and (S_[0]<=x<=S_[-1] or q>=72):
                    z=x
                    if q>=72 and np.hypot(x-56,q-54)>40: # у самого края своего пикселя нет — берём ближайший мех
                        while np.hypot(z-56,q-54)>40 or A[q,z,2]<88:z+=1 if x<56 else -1
                    R[y,x]=A[q,min(max(z,S_[0]),S_[-1])]
        return out(R,o)
    add('intro',old(0,17))
    # вечность: почти не двигается, медленно косится
    add('idleF',old(17,29)+[sk(0,0,g) for g in(-1,-2,-2,-2,-2,-1,0,0)]+[sk(0,l) for l in(1,1,0,0)]+[sk(0,0,g) for g in(1,2,2,2,2,2,1,0)])
    add('talkF',[sk(m,l) for l in(0,0,1) for m in range(4)])
    add('blink',[sk(0,l) for l in(1,1,1,1,0,0)])
    # пропускает вечность вприпрыжку с каменным лицом
    HP=(3,-3,-6,-9,-9,-6,-3)
    add('skip',[sk(dy=d) for d in HP+HP+(3,3,-6,-12,-15,-15,-12,-6,3,0)]+[sk(),sk(),sk(0,1),sk(0,1),sk()])
    add('leave',old(64,80))
if WHO=='griff':
    def gr(m=0,lid=(0,0),smile=0,dy=0): # lid — веки левого и правого глаза 0..2, smile — уголки губ
        A=U.copy()
        for n,l in enumerate(lid):
            if l:box(A,(52,43)[l-1],(34,58)[n],42,(57,80)[n],52)
        if m:
            d,x0,x1=((1,53,60),(3,53,60),(2,54,59))[m-1];lip=U[71:74,52:59].copy()
            for y in range(71,74):A[y,52:59]=U[y-1 if y==71 else 74,49]
            for y in range(3):A[71+d+y,52:59]=lip[y]
            for k in range(d):A[70+k,x0+(k==d-1 and d>1):x1-(k==d-1 and d>1)]=TON[0] if k<d-1 or d==1 else TON[1]
        if smile:
            for x,y in((51,68),(61,68)):A[y,x]=TON[1]
            if smile>1:
                for x,y in((50,67),(62,67)):A[y,x]=TON[1]
        return go(A,0,dy)
    add('intro',old(0,17))
    # спокойный до жути: медленно прикрывает глаза, один открывает раньше другого
    add('idleF',old(17,29)+[gr(0,l) for l in((0,0),(0,0),(1,1),(1,1),(2,2),(2,2),(2,2),(1,2),(1,2),(0,2),(0,2),(0,1),(0,0),(0,0),(0,0),(1,1),(1,1),(1,1),(1,1),(0,0))])
    add('talkF',[gr(m,(l,l)) for l in(0,1,2) for m in range(4)])
    add('blink',[gr(0,(l,l),0,d) for l,d in((1,0),(2,0),(2,0),(2,0),(2,0),(2,0),(1,0),(1,0),(0,0))])
    # «ушла на повышение»: щурится и медленно улыбается
    add('narrow',[gr(0,(l,l),q) for l,q in((0,0),(1,0),(1,0),(1,0),(1,1),(1,1),(1,2),(1,2),(1,2),(1,2),(1,2),(1,2),(2,2),(1,2),(1,2),(1,1),(1,0),(0,0))])
    add('leave',old(59,75))
if WHO=='hater':
    JR={} # челюсть по его пикселям: ряд -> края
    for y in range(66,99):
        X=[x for x in range(36,78) if U[y,x,2]>100]
        if len(X)>4:JR[y]=(min(X),max(X))
    def ha(m=0,lid=0,zap=0,dx=0,dy=0,D=None): # D — на сколько опустилась челюсть, zap — молнии ярче
        A=U.copy();D=(0,2,6,4)[m] if D is None else D
        if D:
            C=U.copy()
            for y,(a,b) in JR.items():A[y,a-1:b+2]=BK
            B0,B1=66+D,max(JR)+min(D,2) # подбородок не проваливается за край глазка
            for t in range(B0,B1+1):
                y=66+int(round((t-B0)*(max(JR)-66)/(B1-B0)));a,b=JR[y];A[t,a:b+1]=C[y,a:b+1]
            a,b=JR[66]
            for k in range(D):
                y=66+k;A[y,a+2:b-1]=BK;A[y,a:a+2]=TON[4]*(.8 if k%2 else 1);A[y,b-1:b+1]=TON[4]*(.62 if k%2 else .8)
            if D>3:
                for x in range(a+3,b-2):
                    if (x-a)%4!=2:A[66,x]=TON[5];A[66+D-1,x]=TON[4]
        if zap:
            Z=AL(50)
            for x0,y0,x1,y1 in((8,38,27,60),(72,34,103,62),(39,48,68,60)):A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1],Z[y0:y1,x0:x1])
        if lid:box(A,(42,43)[lid-1],39,47,68,60)
        if dy>0:
            A=go(A,dx,dy);A[:15]=o[:15];return A # кончик шапки остаётся у края глазка
        return go(A,dx,dy)
    add('intro',old(0,17))
    # копит злодейство: молнии искрят, моргает
    add('idleF',old(17,29)+[ha(0,l,z) for l,z in((0,0),(0,1),(0,0),(0,1),(0,1),(0,0),(0,0),(1,0),(2,0),(1,0),(0,0),(0,0),(0,0),(0,1),(0,0),(0,0))])
    add('talkF',[ha(m,l) for l in(0,1,2) for m in range(4)])
    # ой: замолкает, прячет глаза, съёживается
    add('blink',[ha(0,l,dy=d) for l,d in((1,0),(2,0),(2,1),(1,1),(1,2),(1,2),(1,2),(2,2),(1,2),(1,1),(0,0))])
    J=(1,-1,1,-1)
    add('rage',[ha(0,0,1),ha(0,0,0),ha(0,0,1),ha(0,2,0),ha(D=4,zap=1)]+[ha(D=(8,7,8,6)[i%4],zap=i%3!=2,dx=J[i%4],dy=-(i%2)) for i in range(9)])
    add('talkR',[ha(zap=v%2==0,dx=(1,-1,0,1)[v],D=d) for v in range(4) for d in(0,3,8,5)])
    add('idleR',[ha(D=2,zap=i%3==0,dx=(1,0,-1,0)[i%4]) for i in range(12)])
    add('leave',old(57,73))
S=np.concatenate(frames,1).astype('uint8');I=Image.fromarray(S).quantize(256,dither=0)
if abs(np.array(I.convert('RGB')).astype(int)-S).max()>10:I=Image.fromarray(S).quantize(256,method=Image.Quantize.MAXCOVERAGE,kmeans=4,dither=0) # затухающие кадры ухода дают больше 256 цветов
assert abs(np.array(I.convert('RGB')).astype(int)-S).max()<=26 # палитра 256 цветов: сдвиг на глаз не виден
p=f'{OUT}/_s.png';I.save(p);h=hashlib.sha256(open(p,'rb').read()).hexdigest()[:10]
import os;n=f'peep-{WHO}-anim-{h}.png';os.replace(p,f'{OUT}/{n}');print(json.dumps(dict(sheet=n,frames=len(frames),clips=clips)))
