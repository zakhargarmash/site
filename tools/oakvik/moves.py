"""Мудрый дуб и Виктор: живая мимика из их же пикселей. python3 tools/oakvik/moves.py <куда>
Рисунок не меняется: пиксели сдвигаются целиком (челюсть, усы, брови, борода, ветки), дорисованы только рот внутри и зрачки."""
import sys,os
import numpy as np
from PIL import Image
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
A=os.path.join(os.path.dirname(__file__),'../../assets/')
im=lambda f:np.array(Image.open(A+f).convert('RGBA'))
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def warp(S,u,v):
    h,w=S.shape[:2];yy,xx=np.mgrid[:h,:w]
    X=np.rint(xx-u).astype(int);Y=np.rint(yy-v).astype(int);ok=(X>=0)&(X<w)&(Y>=0)&(Y<h)
    O=S[np.clip(Y,0,h-1),np.clip(X,0,w-1)].copy();O[~ok]=0;return O
def over(B,T,x,y):
    h,w=T.shape[:2];y0,x0=max(y,0),max(x,0);y1,x1=min(y+h,B.shape[0]),min(x+w,B.shape[1])
    t=T[y0-y:y1-y,x0-x:x1-x];a=t[...,3:]/255.;b=B[y0:y1,x0:x1,:3];B[y0:y1,x0:x1,:3]=b*(1-a)+t[...,:3]*a
# ---------- Виктор
HS=im('../tools/oakvik/src/vk-por-head.webp');BODY=im('vk-por-body-a33f2f4cf1.webp');VBG=im('vk-por-bg-3c1493f903.webp')
cell=lambda m,s,r:HS[r*197:r*197+197,(m*3+s)*144:(m*3+s)*144+144].copy()
hy,hx=np.mgrid[:197,:144];dx=hx-72.
def vhead(j=0,wide=0,smile=0,bl=0,br=0,ang=0,lid=0,gx=0,gy=0,big=0,turn=0,ph=0,sway=1.,happy=0):
    """j — челюсть 0..11, wide — рот шире/уже, smile 0..1, bl/br — брови вверх, ang — к переносице вниз, lid 0..2, gx −2..2, turn −5..5"""
    S=cell(0,0,3*lid if lid else 0)
    if happy: # смеётся: веки закрыты, опущенные углы губы прикрыты бородой
        S=cell(0,0,6);S[103:108,58:67]=S[108:113,58:67];S[103:108,78:87]=S[108:113,78:87]
        S[101,60:64]=S[101,81:85]=(110,74,60,255)
    if not lid and big: # глаза чуть шире: та же радужка, веко на пиксель выше
        for x0,x1 in((50,64),(81,97)):
            P=S[61:63,x0:x1].copy();S[60:62,x0:x1]=P
    elif not lid and not happy and (gx or gy):
        sk=(163,104,74,255);W=(196,199,214,255);G=(120,124,146,255);D=(43,8,8,255)
        for x0,x1 in((52,61),(83,92)):
            c=(x0+x1)//2-1+gx;T=60 if big else 61;S[T-1,x0+2:x1-1]=D;S[T:65,x0-1:x1+2]=sk
            S[T,x0+1:x1]=D;S[T+1:64,x0:x1+1]=W;S[T+1,x0:x1+1]=G;S[T+1:64,x0]=S[T+1:64,x1]=(84,60,62,255)
            S[64,x0+2:x1-1]=W;S[64,x0+1]=S[64,x1-1]=(110,66,52,255)
            y=T+1+(gy>0);S[y:65,c+1:c+3]=(8,5,6,255);S[y+(1 if big else 0):64+(not big),c:c+4]=(8,5,6,255);S[y+1,c+2]=(214,218,236,255)
            if big:S[65,x0+2:x1-1]=(128,74,50,255)
    g=np.sqrt(np.clip(1-(dx/(13.+wide))**2,0,1));w=1-sm((np.abs(dx)-20)/24)
    low=1-.45*sm((hy-100)/92)
    ramp=sm((hy-88)/26)
    gap=j*g # высота щели рта в столбце
    D=j*w*low*(g*(hy>98+gap*.0)+(1-g)*ramp)
    side=np.exp(-((np.abs(dx)-17)/9)**2)*np.exp(-((hy-95)/10.)**2)
    v=D-4*smile*side-1.5*smile*np.exp(-((np.abs(dx)-22)/12)**2)*np.exp(-((hy-74)/8.)**2)
    if happy:v=v-2.6*smile*np.clip(np.abs(dx)/12,0,1.2)**2*(np.abs(dx)<17)*np.exp(-((hy-100)/5.)**2)
    b=np.where(dx<0,bl,br);inn=1-sm((np.abs(dx)-6)/20)
    prof=sm((hy-41)/12)*(1-sm((hy-54)/5))*(np.abs(dx)<33)
    v=v+prof*(-b+ang*(.35+inn))
    u=turn*np.sqrt(np.clip(1-(dx/62)**2,0,1))*(1-.35*sm((hy-110)/80))
    u=u+sway*(2.6*np.sin(ph+hy/21.)*sm((hy-112)/70)+1.6*np.sin(ph*1.+hy/15.+1)*sm((np.abs(dx)-36)/14)*sm((hy-58)/50))
    O=warp(S,u,v)
    if j>=1: # рот изнутри
        c=72+int(round(turn*.95));sc=(hy>98)&(hy<=98+np.rint(np.roll(gap,int(round(turn*.95)),1)))
        if happy:sc&=np.abs(hx-c)<11
        O[sc]=(46,12,14,255)
        O[sc&(hy<=99)]=(24,6,8,255)
        if j>=4 and not happy:O[sc&(hy>=99)&(hy<=100+(j>7))&(np.abs(hx-c)<8)]=(196,184,160,255)
        if j>=5:
            t=((hx-c)/8.)**2+((hy-(98+j))/(j*.42))**2<1;O[sc&t]=(142,58,54,255)
    return O
def vik(nod=0,by=0,chest=0,hx0=0,shake=0,**k):
    F=VBG[:,:,:3].astype(float).copy()*.62;F=np.dstack([F,np.full(F.shape[:2],255.)])
    B=BODY.copy();yy,xx=np.mgrid[:272,:264];up=chest*sm((190-yy)/70);B=warp(B,0*xx,-up)
    over(F,B,shake,by);over(F,vhead(**k),60+hx0+shake,nod+by);return F[2:212,22:242,:3].astype(np.uint8)
# ---------- дуб
OS=im('../tools/oakvik/src/oak-sheet.webp');SC=Image.open(A+'oak-scene-ccce5fe4e7.webp').convert('RGBA').resize((334,188),Image.BOX);SC=np.array(SC)
oy,ox=np.mgrid[:248,:253];od=ox-129.
def oakf(j=0,smile=0,bl=0,br=0,ang=0,lid=0,gx=0,gy=0,big=0,ph=0,sway=1.,lean=0,droop=0):
    S=OS[:,253*lid:253*lid+253].copy()
    if not lid:
        for x0,x1,y0,y1 in((112,119,95,99),(138,149,94,98)):
            P=S[y0:y1+1,x0:x1+1].copy();S[y0:y1+1,x0-3:x1+4]=(3,5,7,255);S[y0+gy:y1+1+gy,x0+gx:x1+1+gx]=P
            # зрачок ярче, чтобы взгляд читался
            q=S[y0+gy:y1+1+gy,x0+gx:x1+1+gx,:3];S[y0+gy:y1+1+gy,x0+gx:x1+1+gx,:3]=np.clip(q*(1.9 if big else 1.4),0,255)
    g=np.sqrt(np.clip(1-((ox-130)/17.)**2,0,1));w=1-sm((np.abs(ox-130)-16)/14)
    fall=1-sm((oy-150)/38);gap=j*g
    v=j*w*fall*(g*(oy>138)+(1-g)*sm((oy-128)/16))
    v=v-3.5*smile*np.exp(-((np.abs(ox-130)-15)/6)**2)*np.exp(-((oy-134)/9.)**2)-1.5*smile*np.exp(-((np.abs(ox-130)-18)/9)**2)*np.exp(-((oy-110)/7.)**2)
    b=np.where(ox<128,bl,br);inn=1-sm((np.abs(ox-127)-4)/18)
    v=v+sm((oy-66)/15)*(1-sm((oy-86)/5))*sm((ox-100)/6)*(1-sm((ox-151)/5))*(-b+ang*(.3+inn))
    # ветки и крона качаются, ствол и корни стоят
    arm=sm((np.abs(od)-34)/60)*(1-sm((oy-128)/12))
    v=v+arm*(sway*2.2*np.sin(ph+(od<0)*1.1)+droop)
    u=sway*2.4*np.sin(ph*1.+oy/34.)*sm((92-oy)/80)+lean*sm((215-oy)/170)
    O=warp(S,u,v)
    if j>=1:
        s=int(round(lean*sm((215-138)/170)));G=np.rint(np.roll(gap,s,1));m=(oy>138)&(oy<=138+G);O[m]=(4,5,8,255);cc=130+s
        if j>=6:O[m&(((ox-cc)/9.)**2+((oy-(138+j))/(j*.35))**2<1)]=(52,40,44,255)
    return O
def oak(by=0,**k):
    F=SC.astype(float).copy();over(F,oakf(**k),42,-12+by);return F[8:176,76:262,:3].astype(np.uint8)
# ---------- запись
STRIP=[]
def save(n,fr,ms,z):
    P=[Image.fromarray(f).resize((f.shape[1]*z,f.shape[0]*z),0) for f in fr]
    pal=Image.fromarray(np.vstack(fr[::max(1,len(fr)//6)])).quantize(255,dither=0)
    Q=[p.quantize(palette=pal,dither=0) for p in P];Q[0].save(f'{OUT}/{n}.gif',save_all=True,append_images=Q[1:],duration=ms,loop=0,disposal=1)
    k=[len(fr)*i//8 for i in range(8)];STRIP.append(np.hstack([fr[i] for i in k]))
import math
TAU=2*math.pi
def env(i,a,b,c,d):return float(np.clip(min((i-a)/max(b-a,1),(d-i)/max(d-c,1)),0,1)) # плавный вход и выход
WIDE='аоэуАОЭУ';MID='еёиыюяЕЁИЫЮЯ'
def lips(t,A):
    r=[];c=0.
    for ch in t:
        T=A if ch in WIDE else A*.55 if ch in MID else 0 if ch in 'мбпМБП ' else A*.22
        if ch in '.,!?—':r+=[0]*4;c=0;continue
        c=c+(T-c)*.8;r.append(c)
    return r
R=lambda v:int(round(v))

if __name__=='__main__':
    # ===== Виктор: было (кадры с сайта)
    def old(m,s_,r,bh=0,bb=0):
        F=VBG[:,:,:3].astype(float).copy()*.62;F=np.dstack([F,np.full(F.shape[:2],255.)]);over(F,BODY,0,-bb);over(F,cell(m,s_,r),60,-bh);return F[2:212,22:242,:3].astype(np.uint8)
    T='Здрав будь, отрок. Садись, коли пришёл: в избе стоять — к сквозняку в голове.'
    save('v0-talk',[old(min(2,R(q/4)),0,0) for q in lips(T,8)],80,3)
    # речь
    q=lips(T,8.5);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU;bw=1.6*env(i,2,6,14,22)+2.2*env(i,38,42,52,58)
        F.append(vik(j=v,bl=bw,br=bw,ang=1.6*env(i,60,64,72,n-4),turn=R(3*math.sin(t)),gx=R(1.3*math.sin(t)),nod=R(2*env(i,18,20,22,26)+2*env(i,34,36,38,42)),chest=1.5*math.sin(2*t),ph=3*t,smile=.35*env(i,24,28,34,40),lid=1 if i in(30,33,58,61) else 2 if i in(31,32,59,60) else 0))
    save('v1-talk',F,80,3)
    # покой: дышит, борода живёт, косится на свечу и в окно, моргает
    F=[];n=96
    for i in range(n):
        t=i/n*TAU;k=-4*env(i,14,20,36,42)+4*env(i,54,60,78,84);b=i in(13,43,53,85) and 1 or i in(12,) and 2 or 0
        F.append(vik(turn=R(k),gx=R(k/2),chest=1.6*math.sin(3*t),nod=R(.7*math.sin(3*t-1)),ph=3*t,sway=1.2,lid=b,bl=2*env(i,62,64,72,76),br=1*env(i,62,64,72,76)))
    save('v2-idle',F,90,3)
    # смеётся: трясутся плечи и борода
    F=[];n=64
    for i in range(n): # добрый смешок: «хо-хо-хо» — глаза дугами, щёки вверх, плечи подпрыгивают не спеша
        t=i/n*TAU;e=float(sm(env(i,4,12,48,60)));h=(.5-.5*math.cos(i*TAU/8))
        F.append(vik(j=e*(2.4+2.6*h),smile=1.1*e,bl=2*e,br=2*e,happy=e>.45,by=-R(1.4*h*e),nod=-R(1.4*e),chest=1.8*h*e,ph=t*2,sway=1,turn=R(1.6*math.sin(t*2)*e)))
    save('v3-laugh',F,80,3)
    # зевает и клюёт носом, потом вздрагивает
    F=[];n=92
    for i in range(n):
        t=i/n*TAU;y=env(i,6,18,28,36);z=env(i,38,58,70,72);w=env(i,72,73,79,86)
        F.append(vik(j=max(11*y,3*w),lid=0 if w>0 else 2 if y>.45 or z>.35 else 1 if y>.15 or z>.05 else 0,bl=3*y+3*w,br=3*y+3*w,big=w>.5,nod=R(-4*y+9*z-2*w),chest=3*y+math.sin(2*t),ph=2*t))
    save('v4-yawn',F,80,3)
    # сердится: брови к переносице, бурчит в усы
    F=[];n=56;q=(lips('Свечу не задувай!',7)+[0]*60)
    for i in range(n):
        t=i/n*TAU;e=env(i,3,8,44,52)
        F.append(vik(ang=3*e,bl=-1*e,br=-1*e,j=q[max(0,i-9)] if i>8 else 0,nod=R(3*e+(i%4<2)*e*(i<36)),turn=R(2*math.sin(t*3)*e),chest=2*e,ph=2*t,sway=1))
    save('v5-angry',F,80,3)
    # удивляется
    F=[];n=48
    for i in range(n):
        t=i/n*TAU;e=env(i,6,9,32,40)
        F.append(vik(big=e>.5,bl=3.5*e,br=3.5*e,j=5*e*(.8+.2*math.sin(i)),wide=-5,nod=-R(3*e),lid=1 if i in(4,5,42) else 0,chest=2*e,ph=2*t,sway=1))
    save('v6-wow',F,80,3)
    # ===== дуб: было
    def oldo(k):
        F=SC.astype(float).copy();over(F,OS[:,253*k:253*k+253],42,-12);return F[8:176,76:262,:3].astype(np.uint8)
    T='Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.'
    save('o0-talk',[oldo(0 if q<1.5 else 3 if q<5 else 4) for q in lips(T,8)],80,3)
    q=lips(T,9);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU
        F.append(oak(j=v,bl=2.2*env(i,3,7,14,20)+2*env(i,36,40,46,50),br=2.8*env(i,3,7,14,20)+2.5*env(i,36,40,46,50),ang=2*env(i,50,54,n-8,n-3),gx=R(2*math.sin(t)),ph=2*t,lean=2.5*math.sin(t),lid=1 if i in(24,27,48) else 2 if i in(25,26) else 0))
    save('o1-talk',F,80,3)
    F=[];n=96
    for i in range(n):
        t=i/n*TAU;k=-3*env(i,14,18,38,42)+3*env(i,54,58,78,82)
        F.append(oak(gx=R(k),ph=3*t,sway=1.3,lean=2*math.sin(t),lid=1 if i in(12,43,53,83) else 2 if i in(13,) else 0,br=2.5*env(i,62,65,74,78)))
    save('o2-idle',F,90,3)
    F=[];n=60
    for i in range(n):
        t=i/n*TAU;e=env(i,4,10,44,54);h=.5+.5*math.sin(i*1.15)
        F.append(oak(j=e*(3.5+5.5*h),smile=e,lid=1 if e>.3 else 0,bl=1.5*e,br=1.5*e,by=-R(1.5*h*e),ph=t*5,sway=1+1.2*e,droop=2*h*e,lean=2*math.sin(3*t)*e))
    save('o3-laugh',F,70,3)
    F=[];n=84
    for i in range(n):
        t=i/n*TAU;y=env(i,8,24,40,50)
        F.append(oak(j=13*y,lid=2 if y>.5 else 1 if y>.15 or 50<i<56 else 0,bl=3*y,br=3*y,droop=-3*y,ph=2*t,sway=1,lean=-3*y))
    save('o4-yawn',F,80,3)
    F=[];n=60;q=lips('Отрок! Не тряси.',9)+[0]*60
    for i in range(n):
        t=i/n*TAU;e=env(i,3,8,46,55)
        F.append(oak(ang=5*e,j=q[max(0,i-9)] if i>8 else 0,lean=R(3*math.sin(i*1.4))*e*(i<34),droop=3*e,ph=3*t,sway=1+e))
    save('o5-angry',F,80,3)
    F=[];n=48
    for i in range(n):
        t=i/n*TAU;e=env(i,6,9,32,40)
        F.append(oak(big=e>.5,bl=3*e,br=3*e,j=6*e*(.8+.2*math.sin(i)),droop=-4*e,ph=2*t,sway=1,lid=1 if i in(4,5,42) else 0,by=-R(1.5*e)))
    save('o6-wow',F,80,3)
    if len(sys.argv)>2:
        w=max(x.shape[1] for x in STRIP);Image.fromarray(np.vstack([np.pad(x,((0,4),(0,w-x.shape[1]),(0,0))) for x in STRIP])).save(sys.argv[2])
