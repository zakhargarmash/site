"""Мудрый дуб — рисунок прежний, пиксель в пиксель; двигаются его же куски. python3 tools/oakvik/oak.py <куда> [лента.png]
Крона: каждая шапка едет целиком, с запаздыванием, поэтому листва не мельтешит. Ветки — столбиками. Лицо — сдвигом пикселей, как у Виктора."""
import sys,os,math
import numpy as np
from PIL import Image
sys.argv,ARG=[sys.argv[0],'/tmp/_ov'],sys.argv[1:]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'moves.py')).read().split("if __name__=='__main__':")[0])
W,H=253,248;L0=[OS[:,253*k:253*k+253].copy() for k in range(8)]
# шапки кроны: центр, полуоси; ближние ниже и позже в списке
B=[(105,22,24,21),(133,18,17,18),(163,22,21,18),(72,36,23,20),(192,44,30,26),(148,32,17,19),(115,46,19,25),(80,50,15,17),(42,58,14,17),(144,56,13,19),(170,60,14,18),(188,61,11,16),(62,66,13,19),(90,65,12,18),(222,78,15,21),(204,84,17,20),(42,84,18,18),(62,106,17,16),(42,108,20,19),(192,106,17,17),(216,107,20,20)]
ID=np.full((H,W),-1);alpha=L0[0][...,3]>0
face=(ox>99)&(ox<160)&(oy>70+.0*ox)
near=np.argmin([((ox-a)/c)**2+((oy-b)/d)**2 for a,b,c,d in B],0)
crown=alpha&(oy<126)&~face&~((ox>96)&(ox<166)&(oy>74))
ID[crown]=near[crown]
for i,(a,b,c,d) in enumerate(B):ID[crown&(((ox-a)/c)**2+((oy-b)/d)**2<1)]=i
# ветки: светлая древесина и её тень между стволом и шапками
arml=(ox>60)&(ox<100)&(oy>76)&(oy<108)&~((ox<72)&(oy<80))&~((ox<74)&(oy>100));armr=(ox>158)&(ox<196)&(oy>72)&(oy<112)&~((ox>176)&(oy>96))&~((ox>186)&(oy<86))
ID[alpha&(arml|armr)]=-2;ID[alpha&(ID==-1)&(oy<126)&((ox<88)|(ox>166))]=near[alpha&(ID==-1)&(oy<126)&((ox<88)|(ox>166))]
HASH=np.random.default_rng(11).random((H,W));base=L0[0].copy();er=alpha.copy()
for _ in range(4):er=er&np.roll(er,1,0)&np.roll(er,-1,0)&np.roll(er,1,1)&np.roll(er,-1,1)
under=L0[0].copy();under[...,:3]=(under[...,:3]*.45).astype(np.uint8);under[(ID!=-1)&~er]=0
PARTS=[(i,np.where(ID==i)) for i in range(len(B))]
def tree(j=0,smile=0,bl=0,br=0,ang=0,lid=0,gx=0,gy=0,big=0,turn=0,up=0,wind=lambda i:(0,0),al=0,ar=0,puff=0):
    S=L0[lid].copy()
    if not lid: # взгляд: радужка едет в глазнице, чуть ярче
        for x0,x1,y0,y1 in((111,120,94,99),(137,150,93,98)):
            P=S[y0:y1+1,x0:x1+1].copy();bg=S[y0:y1+1,x0:x1+1];S[y0:y1+1,x0-2:x1+3]=(5,8,11,255);P[...,:3]=np.clip(P[...,:3]*(1.95 if big else 1.55),0,255).astype(np.uint8)
            S[y0+gy:y1+1+gy,x0+gx:x1+1+gx]=P
    fx=ox-129.;af=np.abs(fx)
    g=np.sqrt(np.clip(1-(fx/18.)**2,0,1));w=1-sm((af-17)/13);fall=1-sm((oy-150)/36)
    v=j*w*fall*(g*(oy>138)+(1-g)*sm((oy-126)/17))
    v=v-4.2*smile*np.exp(-((af-16)/6)**2)*np.exp(-((oy-134)/9.)**2)-2.*smile*np.exp(-((af-19)/9)**2)*np.exp(-((oy-110)/8.)**2)
    b=np.where(ox<128,bl,br);inn=1-sm((np.abs(ox-127)-4)/18)
    v=v+sm((oy-66)/13)*(oy<90)*sm((ox-99)/6)*(1-sm((ox-152)/6))*(-b+ang*(.3+inn))
    st=np.abs(np.gradient(v)[0]);st[(oy>86)&(oy<94)]=0;v=v+(HASH-.5)*np.clip(st*9,0,5)*(st>.12)*(oy>112) # растянутое место — зерном, а не полосами
    v=v-up*(1-sm((oy-150)/30))
    inside=sm((ox-98)/10)*(1-sm((ox-151)/8))*sm((oy-70)/10)*(1-sm((oy-148)/26))
    u=turn*inside*(1+.45*np.exp(-(fx/7)**2)*np.exp(-((oy-110)/16.)**2))
    T=S.copy();T[ID>=0]=0;T[ID==-2]=0
    O=np.zeros_like(S);np.copyto(O,under)
    F_=warp(T,u,v)
    lift=np.clip(np.rint(b*sm((ox-99)/6)*(1-sm((ox-152)/6))),0,9);gp=(oy>=90-lift-up)&(oy<90-up)&(lift>0)&(np.abs(ox-127-turn)>5) # под поднятой бровью — тень глазницы
    dk=S[np.clip(91+(HASH*4).astype(int),0,H-1),np.clip(ox-int(round(turn)),0,W-1)].copy();dk[...,:3]=(dk[...,:3]*.7).astype(np.uint8);F_[gp]=dk[gp]
    if j>=1:
        s=int(round(turn));G=np.rint(np.roll(j*g,s,1))-0;y0=138-int(round(up));m=(oy>y0)&(oy<=y0+G)&(F_[...,3]>0);cc=129+s
        F_[m]=(7,8,11,255);F_[m&(oy==y0+1)]=(2,3,5,255)
        if j>=5:
            t=((ox-cc)/10.)**2+((oy-(y0+1+j))/(j*.42))**2;F_[m&(t<1)]=(62,46,50,255);F_[m&(t<1)&(t>.6)&(oy<y0+j*.85)]=(92,70,72,255)
    # дальние шапки, потом ствол с лицом, ветки, ближние шапки
    def part(i,dx,dy):
        y,x=PARTS[i][1];Y=y+dy;X=x+dx;k=(Y>=0)&(Y<H)&(X>=0)&(X<W);O[Y[k],X[k]]=S[y[k],x[k]]
    off=[]
    for i,(a,b_,c,d) in enumerate(B):
        q=wind(i);sx=(a-128)/100.;arm=(al if a<75 and b_>70 else ar if a>185 and b_>70 else (al if a<70 else ar if a>180 else 0)*.5)
        off.append((int(round(q[0]+puff*sx*2)),int(round(q[1]-arm-up-puff*(1.2-b_/110.)))))
    for i in range(7):part(i,*off[i])
    a_=F_[...,3]>0;O[a_]=F_[a_]
    y,x=np.where(ID==-2);k=np.where(x<130,al*np.clip((100-x)/34.,0,1),ar*np.clip((x-160)/34.,0,1));Y=np.clip(np.rint(y-k-up*.5).astype(int),0,H-1);O[Y,x]=S[y,x];Y2=np.clip(Y+1,0,H-1);h=O[Y2,x,3]==0;O[Y2[h]*0+Y[h],x[h]]=S[y[h],x[h]]
    for i in range(7,len(B)):part(i,*off[i])
    return O
rng=np.random.default_rng(3)
class Snow: # редкие хлопья и снег, который осыпается с шапок
    def __init__(s,n):s.f=[(rng.random()*200,rng.random()*170,rng.integers(1,3)) for _ in range(46)];s.n=n;s.b=[]
    def drop(s,i,k):
        for _ in range(k):a,b_,c,d=B[rng.integers(len(B))];s.b.append((i,42-70+a+rng.uniform(-c,c)*.8,b_-d*.6-16,rng.uniform(-.25,.25),rng.integers(1,3)))
    def draw(s,F,i):
        h,w=F.shape[:2]
        for x,y,z in s.f:
            Y=(y+i/s.n*170*z)%170;X=(x+2.5*math.sin(i/s.n*TAU+y))%w;F[int(Y)%h,int(X)]=(190,212,240) if z==2 else (120,150,196)
        for t0,x,y,vx,z in s.b:
            t=i-t0
            if t<0 or t>26:continue
            Y=y+.6*t+.11*t*t;X=x+vx*t
            if 0<=Y<h-1 and 0<=X<w-1:F[int(Y):int(Y)+z,int(X):int(X)+z]=(226,238,252)
TAU=2*math.pi
def frame(sn,i,**k):
    F=SC.astype(float).copy();over(F,tree(**k),42,-12);F=F[10:178,70:270,:3];sn.draw(F,i);return F.astype(np.uint8)
def air(i,n,m=2,gust=0): # ветер: волна проходит по кроне слева направо
    def f(q):
        a,b_=B[q][:2];p=i/n*TAU*m-a/46.-b_/90.;return (1.15*math.sin(p)+.5*math.sin(2*p+q)+gust*(1.6+.8*math.sin(3*p))*(1.15-b_/150.),.75*math.sin(p*1.+1.3+q*.6)-(0))
    return f
es=lambda *k:float(sm(env(*k)))
def clips():
    T='Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.';q=lips(T,11);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU;a=es(i,2,6,14,22);b=es(i,38,42,50,57);d=es(i,58,62,n-8,n-2)
        F.append(dict(j=v,bl=2.5*a+3*b,br=3*a+3.5*b,ang=2.4*d,turn=2.6*math.sin(t),gx=R(2.4*math.sin(t)),lid=1 if i in(25,28,54,57) else 2 if i in(26,27,55,56) else 0,al=2*b,ar=2.4*b,wind=air(i,n)))
    yield 'talk',F,80,{}
    n=96;F=[]
    for i in range(n):
        t=i/n*TAU;k=-es(i,12,17,36,41)+es(i,54,59,78,83)
        F.append(dict(gx=R(3*k),turn=3.4*(-es(i,14,21,35,43)+es(i,56,63,77,85)),lid=1 if i in(11,14,42,53,56,84) else 2 if i in(12,13,54,55) else 0,br=3*es(i,62,65,74,78),up=.8+.8*math.sin(3*t),wind=air(i,n,2,1.1*es(i,20,32,44,58)),al=.8*math.sin(2*t),ar=.8*math.sin(2*t+1)))
    yield 'idle',F,90,{30:10}
    n=64;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,3,9,48,60);h=.5-.5*math.cos(i*TAU/8)
        F.append(dict(j=e*(5+6*h),smile=1.05*e,lid=1 if e>.35 else 0,bl=2.2*e,br=2.2*e,up=1.8*h*e,puff=.9*h*e,al=2.6*h*e,ar=2.6*h*e,turn=1.5*math.sin(2*t)*e,wind=air(i,n,2)))
    yield 'laugh',F,75,{12:14,20:14,28:14,36:12,44:8}
    n=90;F=[]
    for i in range(n):
        t=i/n*TAU;y=es(i,6,22,36,48);z=es(i,52,60,72,82)
        F.append(dict(j=15*y,lid=2 if y>.4 or z>.7 else 1 if y>.1 or z>.1 else 0,bl=2*y-1*z,br=2*y-1*z,up=2.4*y-.6*z,puff=1.3*y,al=5*y-2*z,ar=5*y-2*z,turn=-2*y,wind=air(i,n)))
    yield 'yawn',F,80,{40:16}
    n=64;q=lips('Отрок! Не тряси.',11)+[0]*64;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,2,7,48,60);s=math.sin(i*.8)*es(i,8,12,34,42)
        F.append(dict(ang=5*e,j=q[i-10] if i>9 else 0,turn=4*s,gx=R(1.5*s),al=-3*e+1.5*s,ar=-3*e-1.5*s,wind=(lambda f,s:lambda k:(f(k)[0]+2.6*s*(1.1-B[k][1]/140.),f(k)[1]))(air(i,n),s)))
    yield 'angry',F,80,{10:16,16:16,22:14,28:12}
    n=54;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,5,8,34,45);p=es(i,5,7,8,14)
        F.append(dict(big=e>.4,bl=4*e,br=4*e,j=7*e,up=1.6*e+1.2*p,puff=1.2*e+p,al=4*e+2*p,ar=4*e+2*p,lid=1 if i in(3,4,46) else 0,wind=air(i,n,1)))
    yield 'wow',F,80,{7:26}
if __name__=='__main__' or 1:
    if ARG:
        os.makedirs(ARG[0],exist_ok=True);OUT=ARG[0];STRIP.clear()
        for nm,F,ms,dr in clips():
            sn=Snow(len(F));[sn.drop(a,b) for a,b in dr.items()];save(nm,[frame(sn,i,**f) for i,f in enumerate(F)],ms,3)
        if len(ARG)>1:Image.fromarray(np.vstack(STRIP)).save(ARG[1])
