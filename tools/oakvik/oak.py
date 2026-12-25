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
under=L0[0].copy();under[...,:3]=(under[...,:3]*.45).astype(np.uint8);seam=np.zeros((H,W),bool)
for dy in range(-3,4):
    for dx_ in range(-3,4):q=np.roll(ID,(dy,dx_),(0,1));seam|=(q!=ID)&(q!=-1)&(ID!=-1)
under[(ID!=-1)&~er&~seam]=0;under[seam]=L0[0][seam] # между шапками щелей нет: под стыком лежит исходный рисунок
PARTS=[(i,np.where(ID==i)) for i in range(len(B))]
EYES=((115.,96.5,9.5,93.,100.),(143.5,95.5,10.5,91.,99.)) # центр, полуширина, верх и низ глаза
WOOD=L0[0].copy() # светлая древесина лба и щёк — из неё сделаны веки
def patch(row,col): # кусочек его же древесины один в один, со своим зерном
    return WOOD[np.clip(np.rint(row).astype(int),0,H-1),np.clip(np.rint(col).astype(int),0,W-1),:3].astype(float)
def tree(j=0,smile=0,bl=0,br=0,ang=0,lid=0,low=0,gx=0,gy=0,big=0,turn=0,up=0,wind=lambda i:(0,0),al=0,ar=0,puff=0):
    S=L0[0].copy();fx=ox-129.;af=np.abs(fx);C=S[...,:3].astype(float);u=np.zeros((H,W));v=np.zeros((H,W))
    for xc,yc,hw,yt,yb in EYES: # взгляд: радужка плавно едет в глазнице, белок тянется за ней
        d=((ox-xc)/6.5)**2+((oy-yc-.5)/4.)**2;C*=1+(.75 if big else .45)*np.exp(-d**2)[...,None]
        k=np.clip(1-((ox-xc)/(hw+1))**2,0,1)*np.clip(1-((oy-yc-.5)/6.)**2,0,1);u+=gx*1.25*k;v+=gy*k
    S[...,:3]=np.clip(C,0,255)
    # рот: щель идёт по его же линии губ, уголки выше середины
    lip=138.3-3.6*np.clip(np.abs(ox-127.)/21.,0,1.3)**2*(1+.35*smile);g=np.clip(1-(fx/19.5)**2,0,1)**.72;w=1-sm((af-17)/14);fall=1-sm((oy-150)/36)
    v+=j*w*fall*(g*(oy>lip)+(1-g)*sm((oy-124)/20))
    v-=4.2*smile*np.exp(-((af-16)/6)**2)*np.exp(-((oy-134)/9.)**2)+2.2*smile*np.exp(-((af-19)/9)**2)*np.exp(-((oy-109)/8.)**2)
    # брови — дугой: выше всего над глазом, к вискам сходят на нет
    bw=np.zeros((H,W))
    for (xc,*_),bb,sd in zip(EYES,(bl,br),(1,-1)):
        e=np.exp(-((ox-xc)/9.5)**4*.9);bw+=e*bb-ang*np.clip(.55+sd*(ox-xc)/16.,0,1.3)*np.exp(-((ox-xc)/12.)**4)
    v-=bw*sm((oy-64)/14)*(1-sm((oy-(86-np.clip(bw,0,9)*0))/7.))
    st=np.abs(np.gradient(v)[0]);v+=(HASH-.5)*np.clip(st*7,0,4)*(st>.14)*(st<.8)*(oy>108)*(af<29)
    v-=up*(1-sm((oy-150)/30))
    ins=sm((ox-97)/14)*(1-sm((ox-143)/17))*sm((oy-70)/12)*(1-sm((oy-146)/30));u=u+turn*ins*(1+.5*np.exp(-(fx/7)**2)*np.exp(-((oy-110)/16.)**2))
    T=S.copy();T[ID>=0]=0;T[ID==-2]=0;O=np.zeros_like(S);np.copyto(O,under);F_=warp(T,u,v);s=turn;Fc=F_[...,:3].astype(float);U=int(round(up))
    # веки: деревянная кожа сходит сверху, снизу поджимается щека; край века — тёмная дуга ресниц
    for (xc,yc,hw,yt,yb),bb in zip(EYES,(bl,br)):
        X=ox-xc-s;e0=np.clip(1-(X/hw)**2,0,1);k=e0**.75;Y=oy+U;rb=max(bb,0);on=(k>.12)&(np.abs(X)<hw)
        top=yt+2.2-4.6*k-.8*rb*k;op=yt+2.6-2.2*k;bot=yb-3.4+3.6*k;edge=op+(bot-op)*np.clip(lid,0,1)
        if lid>.04 or rb>.8:
            m=on&(Y>=top)&(Y<edge);q=np.clip((Y-top)/np.maximum(edge-top,1.5),0,1)
            sh=(.40+.62*np.sin(np.clip(q,0,1)*2.2)*k)*(.82 if xc<130 else 1);fade=np.clip((Y-top+1.2)/2.4,0,1)*np.clip(k*2.6,0,1)
            Fc[m]=(Fc*(1-fade[...,None])+patch(89-(edge-Y)*.9,131+X*.9)*sh[...,None]*fade[...,None])[m]
        if lid>.04:ln=on&(np.abs(Y-edge)<.75);Fc[ln]=(3,5,8)
        if low>.05: # щека поджимает глаз снизу
            e2=yb+1.6-low*(3.4*k);q=on&(Y>e2)&(Y<yb+4);fd=np.clip((Y-e2)/2.,.25,1)*np.clip(k*2.4,0,1)
            Fc[q]=(Fc*(1-fd[...,None])+patch(109+(Y-e2)*.8,146+X*.6)*.82*fd[...,None])[q]
    if j>=1:
        lp=lip-U;G=np.roll(j*g,int(round(s)),1)+(HASH-.5)*1.1*(af>5);dp=(oy-lp)/np.maximum(G,1);m=(oy>lp)&(oy<=lp+G)&(F_[...,3]>0)&(np.roll(g,int(round(s)),1)>.04)
        tex=WOOD[np.clip(oy+18,0,H-1).astype(int),ox,:3].astype(float) # внутри та же кора, только в глубокой тени
        ins_=tex*(.10+.22*np.clip(dp,0,1))[...,None]+np.array((3,4,6));Fc[m]=ins_[m]
        if j>=4.5: # язык: мягкий холмик без контура
            t=1-((ox-129-s)/(9.5+.15*j))**2-((oy-(lp+j+2.2))/(j*.5))**2;q=m&(t>0);lum=np.clip(.35+.75*np.sqrt(np.clip(t,0,1)),0,1)*(1-.3*np.exp(-((ox-129-s)/1.3)**2));Fc[q]=(np.array((92,70,74))*lum[...,None]*(1+.22*(HASH[...,None]-.5)))[q]
        rim=(oy>lp+G)&(oy<=lp+G+1.6)&(g>.25);Fc[rim]*=1.22
    F_[...,:3]=np.clip(Fc,0,255)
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
    def back(s,F,i): # дальний снег — за дубом
        h,w=F.shape[:2]
        for x,y,z in s.f:
            Y=(y+i/s.n*170*z)%170;X=(x+2.5*math.sin(i/s.n*TAU+y))%w;F[int(Y)%h,int(X),:3]=(176,202,236) if z==2 else (110,142,190)
    def draw(s,F,i):
        h,w=F.shape[:2]
        for t0,x,y,vx,z in s.b:
            t=i-t0
            if t<0 or t>26:continue
            Y=y+.6*t+.11*t*t;X=x+vx*t
            if 0<=Y<h-1 and 0<=X<w-1:F[int(Y):int(Y)+z,int(X):int(X)+z]=(226,238,252)
TAU=2*math.pi
def frame(sn,i,**k):
    F=SC.astype(float).copy();sn.back(F[8:176,70:270],i);over(F,tree(**k),42,-12);F=F[8:176,70:270,:3];sn.draw(F,i);return F.astype(np.uint8)
def air(i,n,m=2,gust=0): # ветер: волна проходит по кроне слева направо
    def f(q):
        a,b_=B[q][:2];p=i/n*TAU*m-a/46.-b_/90.;return (1.15*math.sin(p)+.5*math.sin(2*p+q)+gust*(1.6+.8*math.sin(3*p))*(1.15-b_/150.),.75*math.sin(p*1.+1.3+q*.6)-(0))
    return f
es=lambda *k:float(sm(env(*k)))
def blink(i,*at):
    return max([{-1:.5,0:1,1:1,2:.45}.get(i-a,0) for a in at])
def clips():
    T='Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.';q=lips(T,11);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU;a=es(i,2,6,14,22);b=es(i,38,42,50,57);d=es(i,58,62,n-8,n-2)
        F.append(dict(j=v,bl=2.5*a+3*b,br=3*a+3.5*b,ang=2.4*d,turn=2.6*math.sin(t),gx=R(2.4*math.sin(t)),lid=blink(i,26,55),al=2*b,ar=2.4*b,wind=air(i,n)))
    yield 'talk',F,80,{}
    n=96;F=[]
    for i in range(n):
        t=i/n*TAU;k=-es(i,12,17,36,41)+es(i,54,59,78,83)
        F.append(dict(gx=R(3*k),turn=2.6*(-es(i,14,21,35,43)+es(i,56,63,77,85)),lid=blink(i,12,43,54,83),br=3*es(i,62,65,74,78),up=.8+.8*math.sin(3*t),wind=air(i,n,2,1.1*es(i,20,32,44,58)),al=.8*math.sin(2*t),ar=.8*math.sin(2*t+1)))
    yield 'idle',F,90,{30:10}
    n=64;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,3,9,48,60);h=.5-.5*math.cos(i*TAU/8)
        F.append(dict(j=e*(5+6*h),smile=1.05*e,lid=min(1,1.5*e),low=.55*e+.35*h*e,bl=2.2*e,br=2.2*e,up=1.8*h*e,puff=.9*h*e,al=2.6*h*e,ar=2.6*h*e,turn=1.5*math.sin(2*t)*e,wind=air(i,n,2)))
    yield 'laugh',F,75,{12:14,20:14,28:14,36:12,44:8}
    n=90;F=[]
    for i in range(n):
        t=i/n*TAU;y=es(i,6,22,36,48);z=es(i,52,60,72,82)
        F.append(dict(j=15*y,lid=max(min(1,1.4*y),.85*z),bl=2.5*y-1*z,br=2.5*y-1*z,up=2.4*y-.6*z,puff=1.3*y,al=5*y-2*z,ar=5*y-2*z,turn=-2*y,wind=air(i,n)))
    yield 'yawn',F,80,{40:16}
    n=64;q=lips('Отрок! Не тряси.',11)+[0]*64;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,2,7,48,60);s=math.sin(i*.8)*es(i,8,12,34,42)
        F.append(dict(ang=4.2*e,j=q[i-10] if i>9 else 0,turn=3*s,gx=R(1.5*s),al=-3*e+1.5*s,ar=-3*e-1.5*s,wind=(lambda f,s:lambda k:(f(k)[0]+2.6*s*(1.1-B[k][1]/140.),f(k)[1]))(air(i,n),s)))
    yield 'angry',F,80,{10:16,16:16,22:14,28:12}
    n=54;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,5,8,34,45);p=es(i,5,7,8,14)
        F.append(dict(big=e>.4,bl=3.2*e,br=3.2*e,j=7*e,up=1.6*e+1.2*p,puff=1.2*e+p,al=4*e+2*p,ar=4*e+2*p,lid=blink(i,3,46),wind=air(i,n,1)))
    yield 'wow',F,80,{7:26}
if __name__=='__main__' or 1:
    if ARG:
        os.makedirs(ARG[0],exist_ok=True);OUT=ARG[0];STRIP.clear()
        for nm,F,ms,dr in clips():
            sn=Snow(len(F));[sn.drop(a,b) for a,b in dr.items()];save(nm,[frame(sn,i,**f) for i,f in enumerate(F)],ms,3)
        if len(ARG)>1:Image.fromarray(np.vstack(STRIP)).save(ARG[1])
