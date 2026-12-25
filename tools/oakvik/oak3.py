"""Мудрый дуб с нуля: вылеплен рельефом (ствол, кора, лицо, борода, крона) и освещён — тёплый свет из окна избы, луна сзади справа.
Мимика двигает сам рельеф, поэтому кора нигде не рвётся. python3 oak3.py <куда>"""
import numpy as np,os,math
from PIL import Image
W,H=236,214;yy,xx=np.mgrid[:H,:W].astype(float);CX=118.
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/')
rng=np.random.default_rng(7)
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def noise(cx,cy,s=0,n=256): # гладкий шум по решётке, период n
    G=np.random.default_rng(s).random((n,n))
    def f(x,y):
        x=x/cx;y=y/cy;i=np.floor(x).astype(int);j=np.floor(y).astype(int);a=sm(x-i);b=sm(y-j);g=lambda p,q:G[q%n,p%n]
        return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
    return f
N1,N2,N3,N4,N5=noise(5,26,1),noise(2.2,13,2),noise(9,9,3),noise(1.7,1.7,4),noise(3.2,3.2,5)
NB=noise(1.6,16,8);NC=noise(3.4,22,9)
def blur(a,r):
    for _ in range(2):
        for ax in(0,1):
            p=np.pad(a,[(r+1,r) if k==ax else (0,0) for k in(0,1)],'edge');c=np.cumsum(p,ax);n=2*r+1
            a=(c[n:]-c[:-n] if ax==0 else c[:,n:]-c[:,:-n])/n
    return a
def cap(x,y,x0,y0,x1,y1,r0,r1): # купол вдоль отрезка
    dx,dy=x1-x0,y1-y0;t=np.clip(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy+1e-6),0,1);r=r0+(r1-r0)*t
    return np.sqrt(np.clip(1-((x-x0-dx*t)**2+(y-y0-dy*t)**2)/r**2,0,1))
gs=lambda x,y,a,b:np.exp(-(x/a)**2-(y/b)**2)
SC=Image.open(A+'oak-scene-ccce5fe4e7.webp').convert('RGB').crop((40,40,1632,936)).resize((380,214),Image.BOX);BG=np.array(SC).astype(float)[:,78:78+W]
CLUMPS=[(118,2,46,26),(64,6,40,26),(174,4,42,26),(22,20,38,27),(216,18,40,28),(88,26,34,21),(150,24,34,21),(4,50,28,22),(234,48,30,24),(46,34,28,16),(194,34,29,16),(112,44,17,11),(132,40,19,13),(98,38,17,12),(120,34,30,15),(143,46,12,8),(94,50,12,8),(80,60,15,10),(158,61,16,10),(103,55,9,6),(135,54,8,6),(16,70,20,13),(222,68,21,14),(82,46,20,11),(156,46,21,11)]
def oak(jaw=0,smile=.35,wide=0,bl=0,br=0,ang=0,lid=.12,low=0,gx=0,gy=0,pup=1,turn=0,lean=0,ph=0,sway=1,arm=0,puff=0,bre=0,by=0):
    Y=yy-by;ln=lean*sm((H-10-Y)/170);X=xx-ln
    # ствол
    r=49+2*np.sin(Y/13+.6)+(N3(Y*0+(xx>CX)*40,Y*1.3)-.5)*5+46*sm((Y-136)/82)**1.7+13*sm((82-Y)/30)+bre
    dx=X-CX;T=np.clip(1-(dx/r)**2,0,1);trunk=T>0;z=np.sqrt(T)*36
    f=X-CX-turn*9*np.sqrt(T) # координата лица
    yl=136-smile*0 # линия рта
    drop=jaw*np.exp(-(f/30)**4)*sm((Y-128)/12)*(1-.7*sm((Y-150)/45))
    brow=np.where(f<0,bl,br)
    mx=f/np.maximum(np.sqrt(np.clip(1-(dx/r)**2,.12,1)),.55);my=Y-drop+brow*np.exp(-((Y-84)/11)**2)*np.exp(-(f/40)**4)
    # кора: глубокие продольные борозды, у лица мельче
    face=np.exp(-(f/33)**4-((Y-108)/40)**4)
    rid=N1(mx+7*N3(mx,my),my);rid=1-np.abs(rid*2-1);fine=1-np.abs(N2(mx+3*N3(mx,my),my)*2-1)
    z=z+(rid*7+fine*3.2)*(1-.45*face)*(.45+.55*sm(np.sqrt(T)*2.2))
    # складки лба
    z=z+face*2.2*np.sin((my-(f/15)**2*1.2)*1.05)*np.exp(-((my-70)/9)**2)*np.exp(-(f/27)**4)
    # череп: надбровья, глазницы, нос, щёки
    for s,b in((-1,bl),(1,br)):
        e=f*s;yb=88-b
        z=z+9*cap(e,Y,7,yb+3+ang*1.0,31,yb-3-ang*.2,7,6)
        z=z-9*gs(e-20,Y-101,13,9)
        z=z+(7+3*smile)*gs(e-29,Y-(119-3*max(smile,0)),11,9)           # щека
        z=z-4.5*np.exp(-((e-(15+(Y-116)*.62))/2.2)**2)*sm((Y-112)/6)*sm((142-Y)/8)*(1+.6*max(smile,0)) # носогубная складка
        z=z-2*np.exp(-((Y-(113+e*.12))/1.5)**2)*gs(e-21,0,9,1)
    z=z+12*cap(f,Y,0,90,0,114,5.5,8)+9*cap(f,Y,0,119,0,121,12,11)+6*cap(np.abs(f),Y,11,122,12,123,6,6)
    z=z-7*gs(np.abs(f)-7,Y-127,3,1.8)
    mat=np.zeros((H,W),int) # 0 кора
    for kx,ky,ks in((-37,160,8),(30,176,6)): # сучки
        kd=np.hypot((dx-kx)/1.,(Y-ky)/1.5);z=z+3.2*np.cos(kd*1.5)*np.exp(-(kd/ks)**2)
    # грибы-трутовики на правом боку
    for gxx,gyy,rr in((40,140,9),(44,152,7)):
        q=(((dx-gxx)/rr)**2+((Y-gyy)/3.6)**2)<1;z=np.where(q,z+9*np.sqrt(np.clip(1-((dx-gxx)/rr)**2-((Y-gyy)/3.6)**2,0,1))+3,z);mat[q&(Y>gyy)]=6;mat[q&(Y<=gyy)]=1
    # глаза
    EY=[]
    for s,b in((-1,bl),(1,br)):
        ex=f-20*s;ey=Y-101;ww=10.
        z=z+8*np.sqrt(np.clip(1-(ex/13)**2-(ey/10)**2,0,1))
        k=np.sqrt(np.clip(1-(ex/ww)**2,0,1));up=6.2*(1-lid)-.0;tilt=ang*.45*(-ex*s/ww)
        hi=-(up*k)+np.minimum(0,0)+np.maximum(0,tilt)*(1-lid);lo=(4.6-3.2*low)*k
        if lid>.92:hi=lo+0
        op=(np.abs(ex)<ww)&(ey>hi)&(ey<lo-(lid>.92)*9);EY.append((op,ex,ey,hi,lo,s))
        z=np.where(op,z-2.5,z)
        z=z+2.2*np.exp(-((ey-hi+1.6)/1.5)**2)*(np.abs(ex)<ww+2) # край века
        z=z-2.4*np.exp(-((ey-lo-3.2)/1.3)**2)*(np.abs(ex)<ww)   # мешок под глазом
    # рот
    mw=19+wide+3*max(smile,0);km=np.sqrt(np.clip(1-(f/mw)**2,0,1));curve=yl-smile*7*(np.abs(f)/20)**2+2.*smile
    top=curve;bot=curve+jaw*km;mouth=(np.abs(f)<mw)&(Y>top)&(Y<bot)&(jaw>.6)
    z=z+6*cap(f,Y-jaw*np.sqrt(np.clip(1-(f/(mw+4))**2,0,1))-(curve-yl),-13,yl+4.5,13,yl+4.5,4.5,4.5)
    # борода из мха: растёт от скул и подбородка, пряди
    bw=np.interp(Y,[118,130,144,158,172,186,200],[45,43,38,33,24,14,2]);wv=sway*3.2*np.sin(ph+Y/19.)*sm((Y-140)/50);bf=f-wv
    chin=yl+9+jaw*np.exp(-(f/26)**4)+(f/20)**2*(-6);edge=5*NC(bf,Y*0+3)+3*N4(bf,Y)
    side=np.abs(f)>27-1.5*smile+(1-sm((Y-112)/22))*18
    beard=(np.abs(bf)<bw+edge-4)&((Y>chin)|(side&(Y>108+14*NC(f,Y*0+2))))&(Y<172+jaw*.5+20*NC(bf*1.0,bf*0+9)+16*np.exp(-(bf/15)**2))
    bs=1-np.abs(NC(bf+4*N3(bf,Y),Y-drop)*2-1);bt=NB(bf,Y-drop)
    z=np.where(beard,np.sqrt(np.clip(1-(bf/(bw+8))**2,0,1))*30+15+bs*5+bt*3.4,z);mat[beard]=2
    # усы: две тяжёлые пряди
    must=np.zeros((H,W),bool)
    for s in(-1,1):
        e=f*s-wv*.25;lift=smile*9
        d1=cap(e,Y,3,130,18,134-lift*.35,6.2,6);d2=cap(e,Y,18,134-lift*.35,35,139.5-lift*1.7+jaw*.3,6,2.2);d=np.maximum(d1,d2)
        q=d>.12+.25*N4(X*1.3,Y);ms=1-np.abs(NB(e*.35+Y*1.5,e*1.2)*2-1)
        z=np.where(q,46+d*12+ms*5,z);must|=q
    mat[must]=2
    # брови: лохматый мох со снегом
    for s,b in((-1,bl),(1,br)):
        e=f*s;yb=86-b
        d=np.maximum(cap(e,Y,8,yb-.3+ang*1.15,21,yb-3.5+ang*.25,4,5.4),cap(e,Y,21,yb-3.5+ang*.25,36,yb+4.5-ang*.4,5.4,2.4))
        q=d>.15+.3*N4(X*1.4+50,Y);z=np.where(q,48+d*11+5*N4(X*.8+Y*.6,Y*1.2),z);mat[q]=2
    solid=trunk|beard
    # ветви-руки
    for s in(-1,1):
        lift=arm*8;sw=sway*2*np.sin(ph+(s<0)*1.2)
        P=[(CX+s*36,88),(CX+s*60,77-lift*.4+sw*.4),(CX+s*84,64-lift+sw),(CX+s*108,40-lift*1.2+sw)]
        d=np.zeros((H,W));R_=np.zeros((H,W))
        for (x0,y0),(x1,y1),a,b_ in zip(P[:-1],P[1:],(13,8.5,6),(8.5,6,4)):
            c=cap(X,Y,x0,y0,x1,y1,a,b_);R_=np.maximum(R_,c*a)
        for x0,y0,x1,y1,a in((58,78,80,88,4),(80,88,96,86,2.6),(80,88,90,97,2),(82,66,98,70,3.4),(70,72,72,56,4)):
            R_=np.maximum(R_,cap(X,Y,CX+s*x0,y0-lift*.5+sw*.5,CX+s*x1,y1-lift*.8+sw,a,a*.55)*a)
        q=R_>0;h=R_*1.5+4+2.6*rid+1.5*fine;u=q&(~solid|(h>z-6));z=np.where(u,h,z);mat[u&(mat!=2)]=0;solid|=u;mat[u&(np.abs(dx)>50)&(-np.gradient(R_)[0]<-.35)&(N5(X,Y)>.3)]=1
    # крона
    for i,(cx,cy,a,b_) in enumerate(CLUMPS):
        q0=sway*(1.8*np.sin(ph+i*1.7)+1.2*np.sin(ph+cy/20.));x0=cx+q0+(ln*0+lean*1.0);y0=cy-(arm*7 if abs(cx-CX)>70 else 0)-puff*3+sway*.8*np.cos(ph+i)
        ex=(xx-x0)/(a+puff*2);ey=(Y-y0)/(b_+puff);R=ex**2+ey**2+(.34+.3*(a<21))*(N5(xx-x0+99,Y-y0+77)-.5)+.22*(N4(xx-x0+31,Y-y0+31)-.5);q=R<1
        d=np.sqrt(np.clip(1-R,0,1));lf=1-np.abs(N5(xx-x0+20,(Y-y0)*1.15+20)*2-1);h=30+d*30+6.5*lf+(cy*.6);u=q&((h>z)|~solid)
        snow=q&(ey<-.2-.35*ex**2+.75*(N3(xx-x0+5,(Y-y0)*2+50)-.45)+.22*(N5(xx-x0,Y-y0)-.5))
        z=np.where(u,np.where(snow,34+d*26+2.2*N3(xx-x0,Y-y0)+cy*.6+5,h),z);mat[u]=3;mat[u&snow]=1;solid|=u
    # снег на корнях, бровях, носу, грибах
    # свет
    zz=np.where(solid,z,-14.);gy_,gx_=np.gradient(zz);nx,ny=-gx_,-gy_;n=np.sqrt(nx**2+ny**2+2.2);nx/=n;ny/=n;nz=1.48/n
    ao=np.clip((zz-blur(zz,3))/9,-1,.6)+.6*np.clip((zz-blur(zz,9))/22,-1,.5)
    up=(-ny>.52)&solid
    crumb=N5(X*1.1,Y*1.1)
    mat[up&(mat==0)&(Y>150)&(crumb>.45)]=1;mat[up&(mat==2)&(crumb>.62)&(Y<140)&(Y>78)]=1;mat[(gs(f-1,Y-115,5,2.2)>.42)&(crumb>.38)&(mat==0)]=1
    D=lambda a,b,c:np.clip((nx*a+ny*b+nz*c)/math.sqrt(a*a+b*b+c*c),0,1)
    warm=D(-.62,.10,.80)*np.exp(-((xx-96)/95)**2-((Y-118)/78)**2);moon=D(.86,-.42,.10)**1.3*np.where(mat==1,.72,1);sky=np.clip(-ny*.6+.45,0,1)
    alb=np.array([(134,110,90),(214,226,240),(146,172,132),(58,84,76),(0,0,0),(0,0,0),(186,128,78)],float)[mat]
    tone=np.where(mat==0,.8+.35*rid*(1-face)+.2*fine,np.where(mat==2,.66+.3*bs+.28*bt,np.where(mat==3,.7+.6*N4(xx+9,Y+9),1.)))
    L=warm[...,None]*np.array((1.28,1.0,.74))+moon[...,None]*np.array((.62,.92,1.42))*1.05+sky[...,None]*np.array((.10,.17,.32))*1.25
    C=alb*tone[...,None]*L*np.clip(1+ao*.95,.12,1.5)[...,None]
    F=BG*.8;F[solid]=C[solid]
    edge=solid&~(np.roll(solid,1,0)&np.roll(solid,-1,0)&np.roll(solid,1,1)&np.roll(solid,-1,1));F[edge&(moon<.35)]*=.45
    # внутренность рта
    if jaw>.6:
        dp=(Y-top)/np.maximum(bot-top,1);F[mouth]=np.array((26,12,14));t=mouth&(((f)/(mw*.62))**2+((Y-(yl+jaw+1.5))/(max(jaw,1)*.52))**2<1);F[t]=np.array((132,58,48));t2=t&(((f)/(mw*.62))**2+((Y-(yl+jaw+2.6))/(max(jaw,1)*.52))**2>1);F[t2]=np.array((168,84,64));F[mouth&must]=C[mouth&must]
        F[mouth&(dp<.25)]*=.5
    # глаза
    for op,ex,ey,hi,lo,s in EY:
        if lid>.8:F[(np.abs(ex)<ww-.5)&(np.abs(ey-lo)<.9)&(mat!=2)]=(30,18,18)
        op=op&(mat!=2);sh=np.clip(.55+.45*(ey-hi)/4,.4,1);F[op]=(np.array((206,196,170))*sh[...,None]*np.clip(1-(ex/12)[...,None]*.25,.6,1.1))[op]
        ix,iy=ex-gx*4.2,ey+.6-gy*2.6;d=np.hypot(ix,iy);i=op&(d<5.3);F[i]=(214,140,44);F[i&(iy<-.5)]=(158,92,30);F[i&(iy>1.6)&(d<4.4)]=(246,186,84);F[i&(d>4.3)]=(74,40,20);F[op&(d<2.5*pup)]=(12,8,10)
        F[op&(np.abs(ix+1.7)<1.1)&(np.abs(iy+1.9)<1.1)]=(255,244,214);F[op&(ey-hi<1.15)]=(24,14,14)
    F=np.clip(F,0,255);return np.dstack([F,solid*1.])
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.-.47
PAL=None
def pix(F): # ограниченная палитра с пиксельной штриховкой
    global PAL
    if PAL is None:
        S=np.vstack([oak(jaw=9,br=2),oak(gx=1)])[...,:3].astype(np.uint8);PAL=Image.fromarray(S).quantize(64,method=Image.MEDIANCUT)
    D=np.tile(BAY,(H//4+1,W//4+1))[:H,:W,None]*7
    return np.array(Image.fromarray(np.clip(F[...,:3]+D*F[...,3:],0,255).astype(np.uint8)).quantize(palette=PAL,dither=0).convert('RGB'))

TAU=2*math.pi
env=lambda i,a,b,c,d:float(np.clip(min((i-a)/max(b-a,1),(d-i)/max(d-c,1)),0,1))
ease=lambda *k:float(sm(env(*k)))
WIDE_='аоэуАОЭУ';MID_='еёиыюяЕЁИЫЮЯ'
def lips(t,A):
    r=[];c=0.
    for ch in t:
        T=A if ch in WIDE_ else A*.55 if ch in MID_ else 0 if ch in 'мбпМБП ' else A*.25
        if ch in '.,!?—':r+=[0]*4;c=0;continue
        c+=(T-c)*.75;r.append(c)
    return r
def blink(i,*at):
    v=0
    for a in at:v=max(v,{-1:.5,0:1,1:1,2:.55}.get(i-a,0))
    return v
def clips():
    B=.12
    T='Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.';q=lips(T,10);n=len(q);F=[]
    for i,v in enumerate(q):
        t=i/n*TAU;u=ease(i,2,7,14,22);w=ease(i,38,43,50,57);d=ease(i,58,63,n-8,n-2)
        F.append(dict(jaw=v,smile=.35-.7*d,bl=2*u+3.5*w,br=3.5*u+3.5*w,ang=-1.5*w+1.5*d,lid=max(B+.16*d,blink(i,26,56)),gx=.55*math.sin(t),gy=.25*w,turn=.7*math.sin(t),ph=2*t,lean=1.5*math.sin(t),arm=.8*w))
    yield 'talk',F,80
    n=96;F=[]
    for i in range(n):
        t=i/n*TAU;k=-ease(i,14,19,38,43)+ease(i,55,60,78,83)
        F.append(dict(gx=k,turn=.8*(-ease(i,16,24,37,46)+ease(i,57,65,77,86)),ph=3*t,sway=1.1,lean=1.5*math.sin(t),lid=max(B,blink(i,13,44,54,84)),br=3*ease(i,63,66,74,78),bre=.8*math.sin(3*t),smile=.35+.25*ease(i,60,66,76,84)))
    yield 'idle',F,90
    n=64;F=[]
    for i in range(n):
        t=i/n*TAU;e=ease(i,3,10,48,60);h=.5+.5*math.sin(i*TAU/8)
        F.append(dict(jaw=e*(4.5+4*h),smile=.35+.75*e,low=e,lid=B+.3*e+(.45*e if h>.75 else 0),bl=2.5*e+h*e,br=2.5*e+h*e,ang=-1.5*e,by=-round(1.6*h*e),ph=2*t,sway=1+.6*e,bre=1.2*h*e,turn=.35*math.sin(2*t)*e,arm=.6*h*e))
    yield 'laugh',F,70
    n=88;F=[]
    for i in range(n):
        t=i/n*TAU;y=ease(i,6,24,38,50);z=ease(i,52,60,72,82)
        F.append(dict(jaw=16*y,wide=-6*y,smile=.35-.2*y,lid=max(B,min(1,1.3*y),.75*z,blink(i,84)),bl=4*y-1.5*z,br=4*y-1.5*z,ang=-2*y,arm=1.6*y-.6*z,lean=-3*y,ph=2*t,by=round(-1.5*y+1.5*z),bre=2*y))
    yield 'yawn',F,80
    n=64;q=lips('Отрок! Не тряси.',10)+[0]*64;F=[]
    for i in range(n):
        t=i/n*TAU;e=ease(i,2,8,48,60)
        F.append(dict(ang=4.5*e,bl=-2*e,br=-2*e,smile=.35-1.1*e,lid=B+.18*e,jaw=q[i-10] if i>9 else 0,turn=.55*math.sin(i*.55)*ease(i,8,12,34,42),lean=2*math.sin(i*.55)*ease(i,8,12,34,42),arm=-1.2*e,ph=3*t,sway=1+.8*e,pup=1-.2*e))
    yield 'angry',F,80
    n=52;F=[]
    for i in range(n):
        t=i/n*TAU;e=ease(i,5,9,34,44)
        F.append(dict(bl=6*e,br=6*e,ang=-1.5*e,lid=max(B-.12*e,blink(i,4,45)),jaw=7.5*e,wide=-8*e,smile=.35-.35*e,pup=1-.35*e,arm=1.8*e,puff=.5*e,by=-round(1.6*e),ph=2*t))
    yield 'wow',F,80
def save(p,F,ms,z=3):
    P=[pix(oak(**f)) for f in F];I=[Image.fromarray(a).resize((W*z,H*z),0).quantize(palette=PAL,dither=0) for a in P]
    I[0].save(p,save_all=True,append_images=I[1:],duration=ms,loop=0,disposal=1);return P
if __name__=='__main__':
    import sys
    os.makedirs(sys.argv[1],exist_ok=True);S=[]
    for n,F,ms in clips():
        P=save(f'{sys.argv[1]}/{n}.gif',F,ms);S.append(np.hstack([P[len(P)*k//6] for k in range(6)]))
    if len(sys.argv)>2:Image.fromarray(np.vstack(S)).save(sys.argv[2])
