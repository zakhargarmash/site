"""Мудрый дуб — рисунок прежний, пиксель в пиксель; двигаются его же куски. python3 tools/oakvik/oak.py <куда> [лента.png]
Он деревянный: ствол, крона и голова стоят. Двигаются зрачки, веки, брови на пару пикселей и нижняя губа цельной плашкой."""
import sys,os,math
import numpy as np
from PIL import Image
sys.argv,ARG=[sys.argv[0],'/tmp/_ov'],sys.argv[1:]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'moves.py')).read().split("if __name__=='__main__':")[0])
W,H=253,248;L0=[OS[:,253*k:253*k+253].copy() for k in range(8)]
HASH=np.random.default_rng(11).random((H,W));alpha=L0[0][...,3]>0
LUM=L0[0][...,:3].sum(2)/3.;LEAF=alpha&(oy<124)&~((ox>98)&(ox<166)&(oy>70))&~((ox>62)&(ox<100)&(oy>78)&(oy<106)&(LUM>70))&(LUM>14)&(LUM<120)
CAPS=[(105,2,20),(133,1,16),(163,5,18),(72,18,18),(192,22,24),(148,14,14),(115,21,16),(61,49,10),(90,47,10),(144,38,10),(170,43,11),(204,65,11),(222,59,12),(42,68,10),(41,91,9),(216,90,11)]
EYES=((115.,96.5,9.5,93.,100.),(143.5,95.5,10.5,91.,99.)) # центр, полуширина, верх и низ глаза
WOOD=L0[0].copy() # светлая древесина лба и щёк — из неё сделаны веки
def patch(row,col): # кусочек его же древесины один в один, со своим зерном
    return WOOD[np.clip(np.rint(row).astype(int),0,H-1),np.clip(np.rint(col).astype(int),0,W-1),:3].astype(float)
def tree(j=0,bl=0,br=0,ang=0,lid=0,low=0,gx=0,gy=0,big=0,wind=0,ph=0,scowl=0):
    """Дерево стоит. Живут только глаза, веки, брови (до 2 пикселей) и нижняя губа; крона не сдвигается ни на пиксель — листва лишь переливается на ветру."""
    S=L0[0].copy();C=S[...,:3].astype(float);u=np.zeros((H,W));v=np.zeros((H,W))
    if wind:
        w=np.sin(ph-ox/19.-oy/31.)+.5*np.sin(ph*2.-ox/11.+HASH*4);C=np.where(LEAF[...,None],C*(1+wind*np.clip(w,-1,1.3)*(HASH*1.3))[...,None],C)
    for xc,yc,hw,yt,yb in EYES:
        d=((ox-xc)/6.5)**2+((oy-yc-.5)/4.)**2;C*=1+(.75 if big else .45)*np.exp(-d**2)[...,None]
        k=np.clip(1-((ox-xc)/(hw+1))**2,0,1)*np.clip(1-((oy-yc-.5)/6.)**2,0,1);u+=gx*1.25*k;v+=gy*k
    S[...,:3]=np.clip(C,0,255);bw=np.zeros((H,W))
    for (xc,*_),bb,sd in zip(EYES,(bl,br),(1,-1)):
        e=np.exp(-((ox-xc)/9.5)**4*.9);bw+=e*bb-ang*np.clip(.55+sd*(ox-xc)/16.,0,1.3)*np.exp(-((ox-xc)/12.)**4)
    v-=bw*sm((oy-64)/14)*(1-sm((oy-86)/7.));F_=warp(S,u,v);Fc=F_[...,:3].astype(float)
    for (xc,yc,hw,yt,yb),bb in zip(EYES,(bl,br)): # веки из его же древесины
        X=ox-xc;e0=np.clip(1-(X/hw)**2,0,1);k=e0**.75;Y=oy;rb=max(bb,0);on=(k>.12)&(np.abs(X)<hw)
        top=yt+2.2-4.6*k-.8*rb*k;op=yt+2.6-2.2*k;bot=yb-3.4+3.6*k;edge=op+(bot-op)*np.clip(lid,0,1)
        if lid>.04 or rb>.8:
            m=on&(Y>=top)&(Y<edge);q=np.clip((Y-top)/np.maximum(edge-top,1.5),0,1)
            sh=(.40+.62*np.sin(np.clip(q,0,1)*2.2)*k)*(.82 if xc<130 else 1);fade=np.clip((Y-top+1.2)/2.4,0,1)*np.clip(k*2.6,0,1)
            Fc[m]=(Fc*(1-fade[...,None])+patch(89-(edge-Y)*.9,131+X*.9)*sh[...,None]*fade[...,None])[m]
        if lid>.04:ln=on&(np.abs(Y-edge)<.75);Fc[ln]=(3,5,8)
        if low>.05:
            e2=yb+1.6-low*(3.4*k);q=on&(Y>e2)&(Y<yb+4);fd=np.clip((Y-e2)/2.,.25,1)*np.clip(k*2.4,0,1)
            Fc[q]=(Fc*(1-fd[...,None])+patch(109+(Y-e2)*.8,146+X*.6)*.82*fd[...,None])[q]
    J=int(round(j))
    if J>=1: # рот: нижняя губа — цельная деревянная плашка, опускается поверх бороды; ничего не растягивается
        lip=138.3-3.6*np.clip(np.abs(ox-127.)/21.,0,1.3)**2;fx=ox-128.;g=np.clip(1-(fx/21.)**2,0,1)**.45;G=np.rint(J*g)
        x=np.arange(W);src=S[...,:3].astype(float);n=0
        inside=(oy>lp0(lip))&(oy<=lip+G)&(G>0);tex=WOOD[np.clip(oy+18,0,H-1),ox,:3].astype(float);dp=(oy-lip)/np.maximum(G,1)
        Fc[inside]=(tex*(.10+.20*np.clip(dp,0,1))[...,None]+np.array((3,4,6)))[inside]
        if J>=4:
            t=1-(fx/10.)**2-((oy-(lip+J+2.))/(J*.5))**2;q=inside&(t>0);lum=np.clip(.35+.7*np.sqrt(np.clip(t,0,1)),0,1);Fc[q]=(np.array((84,66,70))*lum[...,None]*(1+.22*(HASH[...,None]-.5)))[q]
        ys=np.clip(np.rint(oy-G).astype(int),0,H-1);sy=ys-lip;low_=(sy>0)&(sy<9.5*np.clip(1-(fx/23.)**2,0,1)**.5)&(G>0)&(oy>lip+G);Fc[low_]=src[ys,ox][low_]
        sh=(~low_)&(np.roll(low_,1,0)|np.roll(low_,2,0))&(oy>lip+G)&(G>0);Fc[sh]*=.55 # тень губы на бороде
    if scowl:Fc=frown(Fc,S,scowl)
    F_[...,:3]=np.clip(Fc,0,255);return F_
lp0=lambda l:l
def frown(Fc,S,a): # злится: брови тяжёлым козырьком к переносице, рот сжат и углы вниз
    src=S[...,:3].astype(float);O=Fc.copy()
    # рот: губы (от носа до бороды) — та же древесина, только дуга перевёрнута; сдвиг по столбцам, без растяжения верха
    d=np.abs(ox-127.)/21.;dn=np.rint(a*7.6*np.clip(d,0,1.15)**2*(1-sm((np.abs(ox-127.)-25)/7)));top=129;bot=147
    m=(oy>=top)&(oy<bot+6)&(np.abs(ox-127)<32)&(dn>0);Y=oy-dn;q=m&(Y>=top);O[q]=src[np.clip(Y,0,H-1).astype(int),ox][q]
    g=m&(Y<top);O[g]=(src[np.clip(top-1-(top-Y).astype(int)%4,0,H-1),ox]*.75)[g] # освободившееся место — тень щеки
    # козырёк бровей: полоска лба опускается наискось, под ней чёрная тень
    for (xc,yc,hw,yt,yb),sd in zip(EYES,(1,-1)):
        X=(ox-xc)*sd;k=np.clip(1-(X/(hw+4))**2,0,1)**.4;e=yt+.3+a*(1.6+.30*X);on=(k>.2)&(np.abs(X)<hw+3.5)
        b=on&(oy>=e-7)&(oy<e);sh=np.clip(.62+.5*np.sin(np.clip((oy-e+7)/7.,0,1)*2.4),0,1.1)*np.clip(k*1.3,0,1);w=np.clip((oy-e+7)/2.5,0,1)[...,None]*a
        P=patch(88-(e-oy)*.95,131+X*sd*.9)*sh[...,None];O[b]=(O*(1-w)+P*w)[b];t=on&(oy>=e)&(oy<e+1.7);O[t]=(O*(1-a)+np.array((2,3,5))*a)[t]
    # складка между бровями
    for x0 in(125,131):
        c=(np.abs(ox-x0-(oy-86)*.12*(1 if x0<128 else -1))<.8)&(oy>79)&(oy<93);O[c]*=1-.55*a
    return O
rng=np.random.default_rng(3)
class Snow: # редкие хлопья и снег, который осыпается с шапок
    def __init__(s,n):s.f=[(rng.random()*200,rng.random()*170,rng.integers(1,3)) for _ in range(46)];s.n=n;s.b=[]
    def drop(s,i,k):
        for _ in range(k):a,b_,c=CAPS[rng.integers(len(CAPS))];s.b.append((i,42-70+a+rng.uniform(-c,c)*.8,b_+6-20,rng.uniform(-.25,.25),rng.integers(1,3)))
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
es=lambda *k:float(sm(env(*k)))
def blink(i,*at):
    return max([{-1:.5,0:1,1:1,2:.45}.get(i-a,0) for a in at])
def clips():
    T='Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.';q=lips(T,7.5);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU;a=es(i,3,6,16,20);b=es(i,38,41,50,54);d=es(i,58,62,n-8,n-2)
        F.append(dict(j=v,bl=1.6*a+1*b,br=1.8*a+2*b,ang=1.6*d,gx=R(1.6*math.sin(t)),lid=blink(i,26,55),wind=.22,ph=2*t))
    yield 'talk',F,80,{}
    n=110;F=[]
    for i in range(n):
        t=i/n*TAU;k=-es(i,16,19,40,43)+es(i,60,63,86,89)
        F.append(dict(gx=R(2.6*k),lid=blink(i,14,45,58,59,96),br=2*es(i,68,70,80,83),wind=.2+.35*es(i,24,36,56,74),ph=3*t))
    yield 'idle',F,90,{34:6,40:5}
    n=64;F=[]
    for i in range(n): # смеётся скупо: веки закрыты, губа постукивает
        t=i/n*TAU;e=es(i,3,8,50,60);h=.5-.5*math.cos(i*TAU/8)
        F.append(dict(j=e*(1.5+4.5*h),lid=min(1,1.5*e),low=.5*e,bl=1.5*e,br=1.5*e,wind=.22+.3*e,ph=3*t))
    yield 'laugh',F,75,{12:9,20:9,28:9,36:8,44:6}
    n=90;F=[]
    for i in range(n):
        t=i/n*TAU;y=es(i,8,24,38,50);z=es(i,54,62,74,84)
        F.append(dict(j=9*y,lid=max(min(1,1.4*y),.85*z),bl=2*y,br=2*y,wind=.2+.25*y,ph=2*t))
    yield 'yawn',F,85,{42:10}
    n=66;F=[]
    for i in range(n): # насупился разом, посмотрел в упор, потом в сторону; рта не открывает
        t=i/n*TAU;e=es(i,3,6,54,61)
        F.append(dict(scowl=round(e*3)/3,gx=R(-2.4*es(i,34,36,46,48)),lid=blink(i,26) if 24<i<29 else 0,wind=.2+.3*e,ph=3*t))
    yield 'angry',F,80,{5:16}
    n=54;F=[]
    for i in range(n):
        t=i/n*TAU;e=es(i,5,7,36,45)
        F.append(dict(big=e>.4,bl=2.2*e,br=2.2*e,j=4.5*e,lid=blink(i,3,47),wind=.2+.4*e,ph=2*t))
    yield 'wow',F,80,{7:22}
if __name__=='__main__' or 1:
    if ARG:
        os.makedirs(ARG[0],exist_ok=True);OUT=ARG[0];STRIP.clear()
        for nm,F,ms,dr in clips():
            sn=Snow(len(F));[sn.drop(a,b) for a,b in dr.items()];save(nm,[frame(sn,i,**f) for i,f in enumerate(F)],ms,3)
        if len(ARG)>1:Image.fromarray(np.vstack(STRIP)).save(ARG[1])
