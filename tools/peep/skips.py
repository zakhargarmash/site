# Скакун целиком: вдали видно всю фигуру, а не вырезанный глазком ближний план.
# Шерсть, лицо и грива — с его же ближнего кадра; купол головы, руки, торс, джинсы и ноги достроены под них.
import numpy as np
from PIL import Image,ImageDraw
import scipy.ndimage as nd
OX,OY,W,H=60,24,232,280                                            # точка (0,0) глазка в большом рисунке
YY,XX=np.mgrid[0:H,0:W];X_=XX-OX;Y_=YY-OY
def poly(p):
    i=Image.new('L',(W*3,H*3));ImageDraw.Draw(i).polygon([((x+OX+.5)*3,(y+OY+.5)*3) for x,y in p],fill=255);return np.array(i.resize((W,H),Image.BOX))>127
mir=lambda p:[(112-x,y) for x,y in p]
def master(D,step=0.): # D — дневной ближний кадр 112x112 (0 — пусто); step -1..1 — какая нога впереди
    yy,xx=np.mgrid[0:112,0:112];R=np.hypot(xx-56,yy-54);D=np.where((R<43)&~((yy<30)&(R<99)&(R>39.5)),D,0).astype(float)
    t=nd.gaussian_filter(D[78:92,43:72],.6);t=t-nd.gaussian_filter(t,4.);t=np.clip(t,-9,9);t=np.concatenate([t,t[::-1]]);t=np.concatenate([t,t[:,::-1]],1);tx=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1))[:H,:W];tx=tx+60.;fur=66+(tx-60)*.9
    # пряди: редкие короткие штрихи вниз
    rs=np.random.RandomState(7);st=np.zeros((H,W))
    for _ in range(420):
        x,y=rs.randint(0,W),rs.randint(0,H-6);d=rs.choice([-1,0,1])
        for q in range(rs.randint(3,6)):
            if 0<=x+d*q//3<W:st[y+q,x+d*q//3]=1
    M=np.zeros((H,W))
    def lay(m,v,line=True):
        nonlocal M
        if line:M=np.where(nd.binary_dilation(m,iterations=1)&(M>0)&~m,13,M)
        M=np.where(m,v,M)
    def leg(sd,up): # up — на сколько поднята стопа
        k=up/22.;kx=10*k*sd
        L=[(56+sd*1,150),(56+sd*21,150),(56+sd*(22)+kx,185-8*k),(56+sd*20+kx*.4,226-up),(56+sd*3+kx*.4,226-up),(56+sd*2,188-6*k)]
        F=[(56+sd*3+kx*.4,222-up),(56+sd*20+kx*.4,222-up),(56+sd*25+kx*.4,233-up),(56+sd*24+kx*.4,238-up),(56+sd*2+kx*.4,238-up)]
        lay(poly(F),62+(tx-60));j=poly(L);v=np.where((X_-Y_//5)%9<1,24,36)-6*((X_-56)*sd<6);lay(j,v)
        cf=j&(Y_>218-up);M[cf]=46
    leg(-1,max(0,-step)*22);leg(1,max(0,step)*22)
    lay(poly([(36,84),(76,84),(78,110),(79,135),(77,156),(35,156),(33,135),(34,110)]),np.where(st>0,48,fur))
    lay(poly([(34,149),(78,149),(78,156),(34,156)]),np.full((H,W),16.),False);lay(poly([(52,149),(60,149),(60,156),(52,156)]),np.full((H,W),92.),False)
    A=[(13,65),(7,72),(3,88),(2,108),(5,130),(8,150),(9,168),(33,168),(35,150),(37,130),(39,108),(39,92),(36,78),(24,68)]
    P=[(9,164),(33,164),(35,176),(32,188),(26,193),(17,193),(9,188),(7,176)]
    for f in(lambda p:p,mir):
        lay(poly(f(P)),np.full((H,W),50.));
        for x in(15,21,27):
            q=poly(f([(x,181),(x+1,181),(x+1,193),(x,193)]));M[q]=18
        a=poly(f(A));lay(a,np.where(st>0,50,fur+4))
        e=a&(Y_>160)&(((X_*3)%7)<(Y_-160)/2.);M[e]=np.where(e,50,M)[e]
    top=float(np.median(D[17:21,43:70][D[17:21,43:70]>50]));lay(poly([(42.5,19),(43.5,11),(46,5),(50,1),(56,-1),(62,1),(66,5),(68.5,11),(69.5,19)]),np.where(st>0,top-18,top+(tx-60)*.9),False)
    m=np.zeros((H,W));m[OY:OY+112,OX:OX+112]=D;M=np.where(m>0,m,M)
    return M
def place(M,s,cx=56.,cy=62.): # уменьшить так, чтобы лицо встало в (cx,cy)
    if abs(s-1)<.02:o=M[OY:OY+112,OX:OX+112];return o
    m=(M>0).astype(np.float32);w,h=max(2,round(W*s)),max(2,round(H*s))
    a=np.array(Image.fromarray((M*m).astype(np.float32)).resize((w,h),Image.BOX if s<.6 else Image.BILINEAR));b=np.array(Image.fromarray(m).resize((w,h),Image.BOX if s<.6 else Image.BILINEAR));v=np.where(b>.5,a/np.maximum(b,.01),0)
    dk=np.array(Image.fromarray(nd.minimum_filter(np.where(m>0,M,255),2).astype(np.float32)).resize((w,h),Image.BOX));v=np.where((v>0)&(dk<v),.72*v+.28*dk,v);v=np.where(v>0,np.maximum(v,8),0)
    o=np.zeros((112,112));x0=int(round(cx-(56+OX)*s));y0=int(round(cy-(62+OY)*s))
    ya,yb=max(0,y0),min(112,y0+h);xa,xb=max(0,x0),min(112,x0+w);o[ya:yb,xa:xb]=v[ya-y0:yb-y0,xa-x0:xb-x0];return o
def path(): # кадр -> (масштаб, шаг, яркость)
    r={}
    for i in range(1,17):t=(i-1)/15;r[i]=(.16+.84*t**1.7,np.sin(i*1.55)*(1-t*.6),min(1,.42+.7*t))
    for i in range(97,111):t=1-(i-96)/14;r[i]=(.16+.84*t**1.35,np.sin(i*1.55),min(1,.3+1.1*t) if i<108 else (.5,.32,.16)[i-108])
    return r

def night(B,): # перерисовать подход и уход в ночном листе; B — лист RGB (112, n*112, 3)
    import os,sys
    lum=lambda f:f[...,0]*.299+f[...,1]*.587+f[...,2]*.114
    D=np.load(os.environ.get('SKIPS_DAY','/home/claude/tod2/out/skips.npz'))['o'][40]
    f=lambda i:B[:,i*112:i*112+112];q=f(40)[20:95,20:92].reshape(-1,3);u=np.unique(q,axis=0).astype(int);u=u[(u[:,2]>u[:,0])];l=lum(u.astype(float));k=np.argsort(l);u,l=u[k],l[k]
    yy,xx=np.mgrid[0:112,0:112];IN=np.hypot(xx-56,yy-54)<=44.6;by=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]-7.5)/16
    F=f(0).copy()
    for i,(s,st,d) in path().items():
        v=place(master(D,st),s,56,58+4*s);v=np.where((yy%2==0)&(v>30),v*.93,v)*d;c=np.clip(v+by*5*(v>20),1,170);j=np.abs(c[...,None]-l).argmin(-1);o=F.copy();m=(v>0)&IN;o[m]=u[j][m];f(i)[:]=o
    f(111)[:]=F
    return B
