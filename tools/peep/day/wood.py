# Лес в глазке при свете: те же деревья, что ночью, но с ветками, стволами, снегом на лапах и дальними рядами в дымке.
# Чем темнее время суток, тем меньше деталей: днём видно всё, утром дальнее тонет в тумане, вечером остаётся контур и свет по краям.
import numpy as np,sys,os
from PIL import Image
import scipy.ndimage as nd
N=112;yy,xx=np.mgrid[0:N,0:N];BAY=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]+.5)/16
C=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
T={'day':dict(sky=['5f9fd6','7fb4e2','a3cbec','c6dff2','e2eef7'],cloud='f4f9fd',cl=1.,sun=None,
  far=['b4cbdc','a3bed2','c6d8e5'],mid=['5f8290','486b7a','34535f'],near=['3d6455','2c4c43','1d3532'],bark=['6b5547','46382f'],sn=['ffffff','e6eff8','bfd2e6','93afcb'],lit=1,det=1.,haze=('d4e4f0',.0),rim=2.1),
 'morning':dict(sky=['7f86bd','a298bf','c9aabb','eec0ae','ffd9b0'],cloud='ffe3cc',cl=.8,sun=(24,66,'fff0cf'),
  far=['cdb3bd','bfa3b4','dcc3c4'],mid=['8d7a98','74638a','5c4f76'],near=['5d5674','453f5e','302b46'],bark=['7a5d62','4f3d4a'],sn=['fff1e4','f3d9d6','d3b7c8','a892b4'],lit=-1,det=.8,haze=('f6d3c0',.55),rim=1.5),
 'evening':dict(sky=['3f2f6b','6b3f78','a04d70','d8664f','ff9a55'],cloud='ffa86e',cl=.8,sun=(70,68,'ffd08a'),
  far=['8f4a66','7d3f60','a85a62'],mid=['4a2a50','3a2144','2c1938'],near=['2e1c38','221430','170d24'],bark=['5a3340','2c1a2e'],sn=['f0a088','b56a80','7a466e','54305a'],lit=1,det=.55,haze=('d8664f',.18),rim=1.25)}
def wood(name):
    q=T[name];rs=np.random.RandomState(11);o=np.zeros((N,N,3))
    s=[C(h) for h in q['sky']];k=np.clip((yy-10)/62.,0,1)*(len(s)-1);k=np.clip(np.floor(k*3+BAY)/3,0,len(s)-1);i=np.minimum(k.astype(int),len(s)-2);f=(k-i)[...,None]
    o[:]=np.array(s)[i]*(1-f)+np.array(s)[i+1]*f
    if q['sun']:
        sx,sy,sc=q['sun'];d=np.hypot((xx-sx)*.8,yy-sy);g=np.clip(1-d/34,0,1)**1.6*.75;g=np.floor(g*6+BAY)/6;o=o*(1-g[...,None])+C(sc)*g[...,None];o[d<4.6]=C(sc)
    # облака: рваные полосы
    n=nd.gaussian_filter(rs.rand(N,N),(1.4,5.5));n=(n-n.mean())/n.std();c=(n+.25*np.cos((yy-26)/9.))>1.05/q['cl'];c&=(yy>14)&(yy<56)
    up=c&~np.roll(c,1,0);o[c]=o[c]*.45+C(q['cloud'])*.55;o[up]=o[up]*.15+C(q['cloud'])*.85
    def P(x,y,col,a=1.):
        x=int(round(x));y=int(round(y))
        if 0<=x<N and 0<=y<N:o[y,x]=o[y,x]*(1-a)+col*a
    hz=C(q['haze'][0]);sn=[C(h) for h in q['sn']]
    def fir(x,t,b,w,pal,mist=0.,snow=1.,seed=0,trunk=True,det=1.): # ель: ярусы лап, снег сверху лапы, тень снизу, ствол
        r=np.random.RandomState(seed);A,B,D=[C(h) for h in pal];H=b-t;y=0.;tier=0;lit=q['lit']
        mx=lambda c,yv:c*(1-mist)+hz*mist
        if trunk:
            for yv in range(int(b)-2,int(b)+3):
                for u in range(-1,2 if w>9 else 1):P(x+u,yv,mx(C(q['bark'][0 if u*lit>0 else 1]),yv))
        for u in range(0,3):P(x,t+u,mx(B,t))
        P(x,t,mx(sn[1] if snow>.4 else A,t))
        y=2.
        while y<H-1:
            hgt=max(2.6,(2.6+y*.085)*(1+.15*r.randn()));hw=max(1.2,(y+hgt)/H*w*(1+.1*r.randn()));top=y
            for v in np.arange(0,hgt+.01,1.):
                yv=t+top+v;p=v/hgt;half=hw*(.32+.68*p**.8)
                for u in range(-int(np.ceil(half)),int(np.ceil(half))+1):
                    au=abs(u)/max(half,.6);droop=au*au*1.5;e=half+r.rand()*1.1-.6
                    if abs(u)>e:continue
                    side=u*lit;c=A if side>half*.15 else B
                    if p>.72 and r.rand()<.75:c=D
                    if r.rand()<.22*det:c=D if side<0 else A
                    if side<-half*.45:c=c*.5+D*.5
                    # снег лежит на верхней кромке лапы и гуще на её концах
                    edge=v<1.2+droop*.6 and p<.6 and au>.12
                    if snow and edge and r.rand()<snow*(.5+.5*au):c=sn[0] if side>0 and det>.7 else sn[1] if side>0 else sn[2]
                    elif snow and p>=.45 and p<.75 and au>.62 and r.rand()<.5*snow*det:c=sn[1] if side>0 else sn[2]
                    P(x+u,yv+droop*.6,mx(c,yv))
            y+=hgt*.78;tier+=1
    # дальний ряд: мелкие ели в дымке
    for j in range(46):
        x=rs.uniform(8,104);h=rs.uniform(9,17)+5*np.exp(-((x-56)/40)**2);fir(x,74-h,75,h*.23,q['far'],.25+q['haze'][1]*.5,.35*q['det'],100+j,False,.5)
    for j in range(26):
        x=rs.uniform(8,104);h=rs.uniform(15,24);fir(x,75-h,76,h*.24,[q['mid'][0]]*2+[q['mid'][1]],.42+q['haze'][1]*.35,.5*q['det'],200+j,False,.6)
    if q['haze'][1]:
        m=np.clip(1-np.abs(yy-70)/11.,0,1)*q['haze'][1];m=np.floor(m*5+BAY)/5;o=o*(1-m[...,None])+hz*m[...,None]
    # средние ели — там же, где в ночном лесу
    for j,(x,t,w) in enumerate(((27,49,6),(35,43,8),(41,41,8),(48,47,7),(60,33,10),(66,46,7),(73,43,7),(83,49,7),(52,58,5))):fir(x,t,77+(j%3),w,q['mid'],q['haze'][1]*.22,.9*q['det'],300+j,True,q['det'])
    # снег: сугробы с тенью, тропа к двери, следы
    g=yy>=77+np.round(1.2*np.sin(xx/9.)+.8*np.sin(xx/4.1+1));t=np.clip((yy-77)/26.,0,1);v=t*2.2+.55*np.sin(xx/8.+yy/5.)+.35*np.sin(xx/3.7-yy/3.1);v=np.floor(v*1.6+BAY*1.1)
    L=np.array([sn[3]*.35+sn[2]*.65,sn[2],sn[1],sn[0]]);o[g]=L[np.clip(v,0,3).astype(int)][g]
    pa=g&(np.abs(xx-(57+3*np.sin(yy/7.)))<1.5+(yy-77)*.23);o[pa]=(o[pa]*.45+sn[2]*.55)
    for j,yv in enumerate(range(80,104,4)):
        cx=57+3*np.sin(yv/7.)+(1 if j%2 else -1)*(1+(yv-77)*.08);wd=1+(yv>92)
        for a in range(wd+1):P(cx+a,yv,sn[3]);P(cx+a,yv+1,sn[2]);
        P(cx,yv-1,sn[0],.6)
    for x,w in((60,11),(41,8),(35,8),(73,7),(27,6)): # тени под елями
        for a in range(-w,w+1):
            for b in range(3):
                if rs.rand()<.75-.2*b and abs(a)<w-b*2:P(x+a-q['lit']*(2+b*2),79+b,sn[3],.75)
    # ближние ели по краям и сухой куст
    for j,(x,t,b,w) in enumerate(((8,26,92,15),(102,20,93,17),(91,41,85,9),(18,47,86,9))):fir(x,t,b,w,q['near'],q['haze'][1]*.06,1.*max(q['det'],.6),400+j,True,q['det'])
    for bx,by in((30,90),(82,93)):
        for j in range(7):
            a=np.pi*(.2+.6*j/6.);ln=rs.uniform(4,8)
            for u in np.arange(0,ln,.7):P(bx+np.cos(a)*u,by-np.sin(a)*u,C(q['bark'][0 if j%2 else 1]))
            if q['det']>.5:P(bx+np.cos(a)*ln,by-np.sin(a)*ln-1,sn[1])
        for u in range(-4,5):P(bx+u,by+1,sn[0 if u*q['lit']>0 else 2])
    # лапы над дверью сверху слева и справа: ветка, хвоя, снег
    def bough(x0,y0,x1,y1,ln,seed):
        r=np.random.RandomState(seed);A,B,D=[C(h) for h in q['near']];n=int(np.hypot(x1-x0,y1-y0)*1.4)
        for z in range(n+1):
            u=z/n;x=x0+(x1-x0)*u;y=y0+(y1-y0)*u+2.2*np.sin(u*3.1);L_=ln*(1-u*.55)
            for sd in(-1,1):
                for w in np.arange(0,L_*(.8 if sd<0 else 1.),1.):
                    if r.rand()<.86:P(x+w*.45*np.sign(x1-x0),y+sd*w*.75+.05*w*w,A if sd<0 and r.rand()<.6 else B if r.rand()<.6 else D)
            P(x,y,C(q['bark'][1]))
            if r.rand()<.72:
                P(x,y-L_*.42,sn[0] if q['det']>.6 else sn[1]);P(x+1,y-L_*.42,sn[1]);
                if r.rand()<.5:P(x,y-L_*.42+1,sn[2])
    for a in((4,20,38,18,6,1),(10,10,54,13,6,2),(6,32,25,33,5,3),(104,14,80,16,6,4),(106,27,92,31,5,5)):bough(*a)
    if q['det']<.7: # вечером дальний свет цепляет только кромки
        lum=o.mean(-1);dk=lum<62;e=dk&~np.roll(dk,1,0)&(yy<78);o[e]=o[e]*.45+C('c8604f')*.55
    return o,q['rim']
def make(name,F): # F — ночной лес с ободом 112x112x3; возвращает готовую картинку с ободом
    o,rim=wood(name);R=np.hypot(xx-56,yy-54.5);F=np.asarray(F,float);ins=((R<47.2)&(F[...,2]>=F[...,0]))|((F[...,2]>F[...,0]+20)&(R<50))
    v=1-.45*np.round(np.clip((R-38)/9,0,1)**2*4)/4;r=np.where(ins[...,None],o*v[...,None],np.clip((F/255.)**.9*255*rim,0,255));return r.clip(0,255).round().astype(np.uint8)
if __name__=='__main__':
    B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../');F=np.array(Image.open(B+'assets/peep-forest-ec26dde773.png').convert('RGB'))
    out=sys.argv[1] if len(sys.argv)>1 else '/tmp'
    for n in T:Image.fromarray(make(n,F)).save(f'{out}/wood-{n}.png')
