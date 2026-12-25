"""Килька («Заперто»): рисунок прежний, двигаются его же куски. python3 tools/peep/kilka.py <куда> — гифки сцен для макета.
Анфас (в капюшоне): зрачки, веки, рыльце раскрывается. Профиль: нижняя челюсть ходит на шарнире, глаз смотрит, жабры дышат. Поворот — голова вращается, а не сплющивается."""
import sys,os,math
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
S=np.array(Image.open(os.path.join(HERE,'../../assets/peep-kilka-hood-a244c86096.webp')).convert('RGB')).astype(int)
fr=lambda i:S[:,i*112:i*112+112].copy()
FRONT,SIDE,THIN=fr(104),fr(56),fr(52)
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
                th2=th-dn # нижняя челюсть: клин под линией рта
                off=-r*math.sin(th2);al=r*math.cos(th2)
                thick=1.5+ (12.9-al)*.33
                if 0<=off<thick and al>0:
                    M[y,x]=1;F[y,x]=TOP if off<1 or al<8 and off<thick-1 else HI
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
def lips(T,full):
    o=[];v=0
    for c in T.lower():
        t=1. if c in BIG else .6 if c in MID_ else 0 if c in 'мбп .,!?…—«»' else .3
        v=v+(t-v)*.8;o+=[v*full] if c not in ',.!?…' else [v*full,0,0,0,0]
    return o+[0]*8
R=lambda v:int(round(v));bl=lambda i,*at:max([{-1:1,0:2,1:2,2:1}.get(i-a,0) for a in at])
br=lambda i:1 if (i//11)%2 else 0
def turnseq(): # анфас → профиль: зажмурилась, рыльце пошло влево, голова повернулась, глянула на тебя
    o=[front(bob=br(i)) for i in range(8)]+[front(lid=1),front(lid=2),front(lid=2,hx=-1),front(lid=2,hx=-2)]
    for s in(.34,.5,.66,.8,.9,.96):o.append(cloak(side(s=s),min(1,(s-.2)/.7)))
    return o+[side()]*4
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
    yield 'leave','Отворачивается и уходит',90,[side(gill=0)]*8+T[-5:11:-1]+[front(lid=2)]*2+[front(lid=1),front(),front(),front(dy=1),front(dy=1,lid=1)]+[fr(i) for i in range(35,-1,-1)]
def gif(p,F,ms,k=3):
    q=[Image.fromarray(f.astype(np.uint8)).resize((112*k,112*k),0) for f in F];P=Image.fromarray(np.vstack([np.unique(np.vstack([f.reshape(-1,3) for f in F]),axis=0)[None]]).astype(np.uint8)).quantize(255)
    q=[i.quantize(palette=P,dither=0) for i in q];q[0].save(p,save_all=True,append_images=q[1:],duration=ms,loop=0,optimize=False)
if __name__=='__main__':
    D=sys.argv[1];os.makedirs(D,exist_ok=True)
    for n,t,ms,F in scenes():gif(f'{D}/{n}.gif',F,ms);np.save(f'{D}/{n}.npy',np.array(F).astype(np.uint8))
