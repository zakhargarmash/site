"""Килька («Заперто»): рисунок прежний, двигаются его же куски. python3 tools/peep/kilka.py <куда> — гифки сцен; --site — лист и номера кадров для zaperto.js.
Анфас (в капюшоне): зрачки, веки, рыльце раскрывается. Профиль: нижняя челюсть ходит на шарнире, глаз смотрит, жабры дышат. Поворот — голова вращается, а не сплющивается."""
import sys,os,math
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from far import put
S=np.array(Image.open(os.path.join(HERE,'src/peep-kilka-hood.webp')).convert('RGB')).astype(int)
fr=lambda i:S[:,i*112:i*112+112].copy()
FRONT,SIDE,THIN=fr(104),fr(56),fr(52)
# подбородок анфас был клином в один пиксель — скругляем
def chin(a):
    a[50,56]=a[50,57]=a[51,57]=a[49,56];a[50,58:61]=a[51,58:60]=a[49,59];a[52:54,55]=a[52:54,54]
chin(FRONT)
TOP,HI,MID,LO,DK,BK=(87,150,245),(48,87,147),(27,53,91),(16,30,51),(6,12,21),(3,7,13)
yy,xx=np.mgrid[0:112,0:112];sm=lambda t:(lambda t:t*t*(3-2*t))(min(max(t,0),1))
env=lambda i,a,b,c,d:sm(min((i-a)/max(b-a,1),(d-i)/max(d-c,1)))
# --- анфас
EY=((49,40),(62,40)) # левый верхний угол глаз 5x4
def front(dx=0,dy=0,lid=0,j=0,mad=0,wide=0,bob=0,hx=0):
    a=FRONT.copy();f=a.copy();SK=(11,21,37)
    for n,(x0,y0) in enumerate(EY):
        f[39:45,x0:x0+5]=np.where((f[39:45,x0:x0+5,2]>200)[...,None],LO,f[39:45,x0:x0+5]) # стираем старый глаз
        h0,h1=(y0-1,y0+5) if wide else (y0,y0+4)
        f[h0:h1,x0:x0+5]=TOP
        for y,x in((h0,x0),(h0,x0+4),(h1-1,x0),(h1-1,x0+4)):f[y,x]=HI
        px,py=x0+2+dx-(1 if n else 0),y0+1+dy # зрачки чуть сведены: смотрит на тебя
        if wide:f[y0+1:y0+3,x0+2:x0+3]=BK
        else:
            for y in(py,py+1):
                for x in(px,px+1):
                    if h0<=y<h1 and x0<=x<x0+5:f[y,x]=BK
        if mad: # веки наискось к рыльцу
            for x in range(5):
                k=(x if n==0 else 4-x);d=1+(k+1)//2 if mad>1 else (k+1)//2;f[h0:h0+min(d,3),x0+x]=SK;f[h0+min(d,3)-1,x0+x]=HI if d else f[h0,x0+x]
        if lid:
            e=2 if lid==1 else 3;f[h0:h0+e,x0:x0+5]=SK;f[h0+e-1,x0:x0+5]=HI
            if lid==2:f[h0+e:h1,x0:x0+5]=SK
    if j>0: # рыльце раскрывается: нижняя половина едет вниз
        J=int(round(j));low=[(y,x) for y in range(47,54) for x in range(54,63) if FRONT[y,x,2]>=90]
        for y,x in low:f[y,x]=BK
        for y,x in low:f[y+J,x]=FRONT[y,x]
        for y in range(47,47+J):
            for x in range(55,62):f[y,x]=(BK if 56<=x<=60 else MID) if J>1 else BK
        if J>2:f[46+J,57:60]=MID
    out=a;d=np.zeros((112,112),bool);d[37:60,46:67]=1
    if bob or hx:
        f2=f.copy();box=f[38:56,47:67].copy();f[38:56,47:67]=np.where((box[...,2]>=90)[...,None],SK,box)
        m=box[...,2]>=88;yq,xq=np.where(m)
        # чёрные зрачки едут вместе с белком
        for n,(x0,y0) in enumerate(EY):
            for y in range(y0-1,y0+5):
                for x in range(x0,x0+5):f2[y,x]=f2[y,x]
        g=f.copy();mm=np.zeros((112,112),bool);mm[38:56,47:67]=m
        for x0,y0 in EY:mm[y0:y0+4,x0:x0+5]=1
        if j>0:mm[47:47+int(round(j)),55:62]=1
        for y,x in zip(*np.where(mm)):g[y+bob,x+hx]=f2[y,x]
        f=g
    out[37:62,44:68]=f[37:62,44:68];return out
# --- профиль: фон без рыбы, рыба отдельно
FX0,FX1,FY0,FY1=20,58,32,58
BG=SIDE.copy();BG[:,20:47]=THIN[:,20:47]
FM=np.zeros((112,112),bool)
for x in range(FX0,FX1):
    c=[y for y in range(FY0,FY1) if SIDE[y,x,2]>=90]
    if c:FM[min(c):max(c)+1,x]=1
FM[33:42,20:22]&=SIDE[33:42,20:22,2]>=90;FM[:,57]=0
for x in range(45,FX1):BG[FY0:FY1,x]=np.where(((yy[FY0:FY1,x]+x)%2==0)[...,None],DK,BK)
BG[FY0:FY1,44:47]=np.where((BG[FY0:FY1,44:47,2]>=90)[...,None],DK,BG[FY0:FY1,44:47])
HX,HY=34.,43.5 # шарнир челюсти
def fish(jaw=0,ex=0,ey=0,gill=0): # рыба в профиль на прозрачном: цвет и маска
    F=SIDE.copy();M=FM.copy()
    if gill: # жабра приоткрылась: крышка отходит на пиксель
        arc=51.5-2.4*((yy-49)/6.)**2;r=(xx>=arc)&(xx<57)&(yy>=43)&(yy<56)&(FM|np.roll(FM,1,1));F[r]=SIDE[yy,np.clip(xx-1,0,111)][r];M[r]=np.roll(FM,1,1)[r];M[:,57:]=0
        e=(np.abs(xx-arc-.5)<=.5)&(yy>=44)&(yy<55)&M;F[e]=HI
    if ex or ey:
        for y in range(36,41):
            for x in range(30,35):
                if (y in(36,40) and x in(30,34)):continue
                F[y,x]=TOP
        for y in(38,39):
            for x in(32,33):F[y+ey,x+ex]=BK
    if jaw>.02: # градусы → радианы; верхняя губа стоит, нижняя челюсть поворачивается целиком
        ang=math.radians(jaw);cut=lambda x:37.6+(x-22)*.62 # линия рта
        old=(xx<HX)&(xx>=20)&(yy>cut(xx))&(FM)&~((xx>=29)&(yy<43));M[old]=0
        # пасть
        t=math.atan2(HY-38.2,HX-22.5)
        for y in range(34,62):
            for x in range(18,int(HX)+2):
                vx,vy=HX-x,HY-y;r=math.hypot(vx,vy);th=math.atan2(vy,vx) # угол вверх от горизонтали влево
                up=t;dn=t-ang
                if r>12.9:continue
                if dn<th<=up+.02 and r<12 and not((x>=29)&(y<42)):
                    F[y,x]=BK if r>5.5 else DK;M[y,x]=1
                th2=th-dn # нижняя челюсть: мягкая губа, круглый подбородок, живот чуть провисает
                al=r*math.cos(th2);off=-r*math.sin(th2);E=11.6
                if al>0 and al<E:
                    q=al/E;tip=math.sqrt(max(0,1-((al-(E-2.4))/2.4)**2)) if al>E-2.4 else 1
                    up_=.9*(1-tip);lo_=up_+(2.6+2.2*(1-q)+.9*math.sin(math.pi*q))*tip
                    if up_<=off<lo_:M[y,x]=1;F[y,x]=HI if off>lo_-1.1 and q>.25 else TOP
    return F,M
def side(jaw=0,ex=0,ey=0,gill=0,nod=0,s=1.):
    F,M=fish(jaw,ex,ey,gill);a=BG.copy()
    if s>=.995:
        if nod:F=np.roll(F,nod,0);M=np.roll(M,nod,0)
        M=M&(xx<58);a[M]=F[M];return a
    # поворот: рыльце на тебя — вблизи крупнее и темнее, глаз рисуем отдельно, чтобы не рассыпался
    P=57.;L=F[...,2].astype(float);ton=[BK,DK,LO,MID,HI,TOP];lv=np.array([c[2] for c in ton])
    for x in range(int(P-37*s)-1,58):
        for y in range(28,64):
            acc=[];hit=0
            for q in(-.33,0,.33):
                sx=P-(P-x+q)/s;k=(P-x)/(37*s);zz=1+.16*(1-s)*k;sy=44+(y-44)/zz
                X,Y=int(round(sx)),int(round(sy))
                if 0<=X<112 and 0<=Y<112 and M[Y,X]:hit+=1;acc.append(L[Y,X])
            if hit>=2:
                v=np.mean(acc)*(.72+.28*s);a[y,x]=ton[int(np.argmin(abs(lv-v)))]
    cx=P-(P-32.)*s;w=max(1.3,2.5*s)
    for y in range(35,42):
        for x in range(int(cx-w-1),int(cx+w+2)):
            e=((x-cx)/(w+1))**2+((y-38)/3.6)**2;i=((x-cx)/w)**2+((y-38)/2.5)**2
            if e<=1:a[y,x]=BK
            if i<=1.05:a[y,x]=TOP
    a[38:40,int(round(cx)):int(round(cx))+(2 if s>.6 else 1)]=BK;return a
def cloak(a,u): # ткань на плече доезжает вместе с головой: u 0 — как анфас, 1 — как в профиль
    if u>=1:return a
    b=a.copy()
    for x in range(58,78):
        d=6*(1-u)*min(1,(78-x)/12);X=int(round(x-d));b[18:75,x]=SIDE[18:75,X] if X>=60 else np.where((yy[18:75,x]<33)[:,None],SIDE[18:75,50+x%8],np.where(((yy[18:75,x]+x)%2==0)[:,None],DK,BK))
    return b
BIG='аоэуя';MID_='еёиыю'
# --- настоящий поворот: голова как объём (сечения — эллипсы), на неё натянут его же рисунок с обеих сторон
AX=57.;U=np.arange(21,58)
_t=np.array([min([y for y in range(FY0,FY1) if FM[y,x]] or [38]) for x in U],float);_b=np.array([max([y for y in range(FY0,FY1) if FM[y,x]] or [39]) for x in U],float)
_k=np.array([1,2,3,2,1.])/9;_t=np.convolve(np.pad(_t,2,'edge'),_k,'valid');_b=np.convolve(np.pad(_b,2,'edge'),_k,'valid')
MT=np.array([min([y for y in range(FY0,FY1) if FM[y,x]] or [38]) for x in range(112)]);MB=np.array([max([y for y in range(FY0,FY1) if FM[y,x]] or [39]) for x in range(112)]);MT[57:]=MT[56];MB[57:]=MB[56];MT[:22]=MT[22];MB[:22]=MB[22]
def head(a,deg,ox=0,oy=0,shade=1.,lid=0): # deg 0 — профиль, 90 — рыльцем на тебя
    F,M=fish();L=F[...,2].astype(float);th=math.radians(deg);cs,sn=math.cos(th),math.sin(th);Z=np.full((112,112),-1e9);O=np.zeros((112,112));ton=[BK,DK,LO,MID,HI,TOP];lv=np.array([c[2] for c in ton],float)
    u=np.linspace(21,57,150);t=np.interp(u,U,_t);b=np.interp(u,U,_b)+.6;yc=(t+b)/2;ry=(b-t)/2;rz=np.minimum(ry*.78,1.5+(u-21)*.36)
    for side_ in(1,-1):
        for v in np.linspace(-1.,1.,90):
            z=rz*math.sqrt(max(0,1-v*v))*side_;y=yc+ry*v;x=u-AX
            X=x*cs+z*sn*-1;D=-x*sn+z*cs # вращение вокруг загривка; D — к зрителю
            g=1+D*.011;px=np.rint(AX+X*g+ox).astype(int);py=np.rint(44+(y-44)*g+oy).astype(int)
            sx=np.clip(np.rint(u),0,111).astype(int);sy=np.clip(np.rint(y),0,111).astype(int);sy=np.clip(sy,MT[sx],MB[sx])
            lum=np.where(M[sy,sx],L[sy,sx],30.) # освещение: сбоку светлее, рыльцем в тень капюшона
            n=(z/np.maximum(rz,.1))*cs*.2+.9-.1*sn-.1*v;lum=lum*np.clip(n,.4,1.05)*shade
            for q in range(len(u)):
                X_,Y_=px[q],py[q]
                if 0<=X_<112 and 0<=Y_<112 and D[q]>Z[Y_,X_]:Z[Y_,X_]=D[q];O[Y_,X_]=lum[q]
    BA=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])+.5)/16-.5;m=Z>-1e8;q=np.abs((O+BA[yy%4,xx%4]*52*sn*(O>70))[...,None]-lv).argmin(2);T=np.array(ton);a[m]=T[q][m]
    # глаза поверх: круг, сплющенный ракурсом, иначе рассыпается
    ue=32.5;ze=float(np.interp(ue,u,rz))*.93
    for side_ in(1,-1):
        fc=cs*side_ # насколько глаз повёрнут к нам
        vis=fc+.55*sn
        if vis<.12:continue
        X=(ue-AX)*cs-ze*side_*sn;D=-(ue-AX)*sn+ze*side_*cs;g=1+D*.011;cx=AX+X*g+ox;cy=44+(38.2-44)*g+oy;w=max(1.2,2.6*min(1,abs(vis)))*g;h=2.6*g
        e=((xx-cx)/(w+.9))**2+((yy-cy)/(h+.9))**2<=1;i=((xx-cx)/w)**2+((yy-cy)/h)**2<=1;a[e]=BK
        a[i]=np.array(TOP) if shade>.8 else np.array(HI)
        if lid:a[i]=MID;a[int(round(cy))+1,int(round(cx-w)):int(round(cx+w))+1]=BK
        else:X_=int(round(cx-.2+(.6 if side_>0 else -.4)*sn));Y_=int(round(cy));a[Y_:Y_+2,X_:X_+(2 if w>1.9 else 1)]=BK
    return a
HOOD=(FRONT.sum(2)<BG.sum(2)-6)&(xx>=36)&(xx<61)&(yy>16)&(yy<76)
def hooded(u): # фон с капюшоном: u 1 — накинут, 0 — съехал за спину
    a=BG.copy();a=cloak(a,1-u)
    if u>0:
        d=int(round((1-u)*16));m=np.roll(HOOD,d,1)&(xx<62);g=np.where(((yy+xx)%2==0)[...,None],DK,BK);a[m]=g[m]
    return a
def rot(deg,lid=0,oy=0,sh=1.):
    u=min(1,max(0,(deg-20)/60));return head(hooded(u),deg,ox=-3*math.sin(math.radians(deg)),oy=oy+2*math.sin(math.radians(deg)),shade=sh,lid=lid)
def lips(T,full):
    o=[];v=0
    for c in T.lower():
        t=1. if c in BIG else .6 if c in MID_ else 0 if c in 'мбп .,!?…—«»' else .3
        v=v+(t-v)*.8;o+=[v*full] if c not in ',.!?…' else [v*full,0,0,0,0]
    return o+[0]*8
R=lambda v:int(round(v));bl=lambda i,*at:max([{-1:1,0:2,1:2,2:1}.get(i-a,0) for a in at])
br=lambda i:1 if (i//11)%2 else 0
def turnseq(): # косится туда, куда повернётся; зажмурилась; медленно вывела рыльце на свет, проскочила чуть дальше, осела, глянула на тебя
    o=[front(bob=br(i)) for i in range(6)]+[front(dx=-1)]*5+[front(dx=-1,lid=1),front(lid=2),front(lid=2,bob=1),front(lid=2,bob=1)]
    for d,l,q in((84,1,.62),(78,1,.7),(70,1,.78),(61,0,.84),(51,0,.89),(41,0,.93),(31,0,.96),(21,0,1),(12,0,1),(5,0,1)):o.append(rot(d,l,1 if d>60 else 0,q))
    return o+[side(nod=1),side(nod=1),side(),side()]
def leaveseq(): # вздохнула, отвернулась в капюшон, ссутулилась — и побрела в лес спиной; у ёлок обернулась
    o=[side()]*4+[side(ex=1)]*5+[side(jaw=v,gill=1) for v in(7,13,14,10,5,0)]+[side(ey=1)]*3
    for d,l,q in((8,0,1),(18,0,1),(30,0,.96),(43,0,.92),(56,1,.86),(68,1,.76),(79,1,.62),(86,1,.42)):o.append(rot(d,l,0,q))
    B0=fr(0);n=30
    E=hooded(1) # лицо ушло в капюшон — видна только спина
    N=put(B0,'kilka',150,139,68,0,scan=False,far=2)
    D_=lambda a,k:(a*k).round().astype(np.uint8);o+=[E]*2+[D_(E,.6),D_(E,.3),D_(N,.3),D_(N,.65)] # спиной загородила глазок
    for i in range(n):
        t=1-i/(n-1);h=30*(150/30)**(t**1.15);fe=85+(h-30)*.45;o.append(put(B0,'kilka',h,fe,60+8*t,i*.95,scan=False,far=2))
    h,fe=30,85;o+=[put(B0,'kilka',h,fe,60,0,scan=False,far=2)]*4+[put(B0,'kilka',h,fe,60,0,scan=False)]*9+[put(B0,'kilka',h,fe,60,0,scan=False,far=2)]*2
    for k in(.75,.5,.25,0):
        a=o[-1].astype(float) if k==.75 else a0;a0=a if k==.75 else a0;o.append((B0*(1-k)+a0*k).round().astype(np.uint8))
    return o+[B0]*4
def introseq(): # подходит из леса своим силуэтом, дальше прежние кадры: лицо поднимается к глазку
    B0=fr(0);o=[B0]*5+[put(B0,'kilka',30,85,60,0,scan=False)]*7
    for i in range(18):
        t=i/17;h=30*(150/30)**(t**1.25);o.append(put(B0,'kilka',h,85+(h-30)*.45,60+8*t,i*1.0,scan=False))
    return o+[fr(i) for i in range(24,36)]+[front()]*6
def scenes():
    yield 'f-talk','Анфас: говорит',80,[front(j=v*1.,lid=bl(i,14),dx=0,bob=0) for i,v in enumerate(lips('Давно здесь не было новых лиц. Ты кто?',4))]
    yield 'f-idle','Анфас: ждёт',100,[front(dx=R(-env(i,22,24,36,38)+env(i,42,44,54,56)),lid=bl(i,12,39,40+30),bob=br(i)) for i in range(88)]
    yield 'f-floor','Смотрит в пол',100,[front(dy=1 if 6<i<44 else 0,lid=max(1 if 8<i<42 else 0,bl(i,6,44)),bob=1 if 8<i<42 else 0) for i in range(56)]
    yield 'f-roll','Закатывает глаза',90,[front(dx=[-1,-1,0,0,1,1][min(5,max(0,(i-10)//3))] if 9<i<30 else 0,dy=-1 if 9<i<30 else 0,lid=bl(i,32),j=0) for i in range(46)]
    yield 'f-mad','Злится',90,[front(mad=0 if not 4<i<44 else 1 if i in(5,43) else 2,dx=R(-env(i,18,19,24,25)+env(i,27,28,33,34)),j=1.2*env(i,8,9,11,12)) for i in range(54)]
    yield 'f-wow','Удивилась',80,[front(wide=5<i<34,j=3*env(i,5,7,20,30),bob=0 if not 5<i<9 else -1,lid=bl(i,35,39)) for i in range(50)]
    T=turnseq();yield 'turn','Поворачивается',90,T+[side(ex=[0,-1][i>8 and i<26],gill=(i//7)%2) for i in range(34)]
    yield 's-talk','В профиль: говорит',80,[side(jaw=v,gill=(i//9)%2,ex=-1 if 30<i<48 else 0,nod=1 if v>20 else 0) for i,v in enumerate(lips('Потому что я тоже когда-то выбралась на берег.',30))]
    yield 's-idle','В профиль: ждёт',100,[side(gill=(i//8)%2,ex=R(-env(i,16,18,30,32)+env(i,60,62,72,74)),jaw=16*(env(i,38,41,42,45)+env(i,47,50,51,54))) for i in range(90)]
    yield 'leave','Отворачивается и уходит',100,leaveseq()
    yield 'intro','Приходит',110,introseq()
def gif(p,F,ms,k=3):
    q=[Image.fromarray(f.astype(np.uint8)).resize((112*k,112*k),0) for f in F];P=Image.fromarray(np.vstack([np.unique(np.vstack([f.reshape(-1,3) for f in F]),axis=0)[None]]).astype(np.uint8)).quantize(255)
    q=[i.quantize(palette=P,dither=0) for i in q];q[0].save(p,save_all=True,append_images=q[1:],duration=ms,loop=0,optimize=False)
def site(): # лист для сайта: разные кадры сеткой по 16, сцены — номера кадров; строка KS вписывается в zaperto.js
    import hashlib,json,re,glob
    pool=[];ix={}
    def f(a):
        a=np.asarray(a).astype(np.uint8);k=a.tobytes()
        if k not in ix:ix[k]=len(pool);pool.append(a)
        return ix[k]
    L=lambda F:[f(a) for a in F];T=turnseq();G=leaveseq();e=next(i for i,a in enumerate(G) if (a==hooded(1)).all())
    face={'':{},'mad':dict(mad=2),'wide':dict(wide=1),'half':dict(lid=1),'down':dict(dy=1,lid=1,bob=1)}
    KS={'intro':L(introseq()[:-6]),'idle':L([front(bob=br(i)) for i in range(22)]),'blink':L([front(lid=1),front(lid=2),front(lid=1)]),
     'sway':L([front(dx=-1)]*11+[front(lid=1),front(lid=2),front(lid=1,dx=1)]+[front(dx=1)]*10+[front(lid=1)]),
     'roll':L([front(lid=1)]+[front(dx=d,dy=-1) for d in(-1,-1,-1,0,0,0,1,1,1,1,1,1)]+[front(lid=1),front(lid=2),front(lid=1)]),
     'mad':L([front(mad=1)]+[front(mad=2)]*3+[front(mad=2,j=1)]+[front(mad=2)]*4+[front(mad=2,dx=-1)]*5+[front(mad=2,dx=1)]*5),
     'wide':L([front(wide=1,j=j,bob=b) for j,b in((3,-1),(3,-1),(3,0),(2,0),(2,0),(1,0),(1,0))]),
     'down':L([front(lid=1),front(lid=2),front(dy=1,lid=1),front(dy=1,lid=1,bob=1)]),'up':L([front(dy=1,lid=1),front(lid=2),front(lid=1)]),
     'talk':{k:L([front(j=j,**v) for j in range(5)]) for k,v in face.items()},'talkS':L([side(jaw=a) for a in(0,7,14,22,30)]),
     'idleS':L(next(F for n,_,_,F in scenes() if n=='s-idle')),'turn':L(T[6:]),'leave':L(G),'leaveF':L([front(dy=1)]*4+[front(dy=1,lid=1),front(lid=2),front(lid=2),front(lid=2,bob=1)]+G[e:])}
    c=16;S_=np.zeros((-(-len(pool)//c)*112,c*112,3),np.uint8)
    for i,a in enumerate(pool):S_[i//c*112:i//c*112+112,i%c*112:i%c*112+112]=a
    q=os.path.join(HERE,'../../assets/');[os.remove(p) for p in glob.glob(q+'peep-kilka-anim-*')]
    Image.fromarray(S_).save('/tmp/ks.webp',lossless=True,quality=100,method=6);b=open('/tmp/ks.webp','rb').read();n='peep-kilka-anim-'+hashlib.sha256(b).hexdigest()[:10]+'.webp';open(q+n,'wb').write(b)
    KS['src']='/assets/'+n;p=os.path.join(HERE,'../../zaperto.js');t=open(p).read();line='const KS='+json.dumps(KS,separators=(',',':'),ensure_ascii=False)+';';t=re.sub(r'const KS=.*;',lambda m:line,t);open(p,'w').write(t);print(len(pool),len(b),n)
if __name__=='__main__':
    if sys.argv[1]=='--site':site();sys.exit()
    D=sys.argv[1];os.makedirs(D,exist_ok=True)
    for n,t,ms,F in scenes():gif(f'{D}/{n}.gif',F,ms);np.save(f'{D}/{n}.npy',np.array(F).astype(np.uint8))
