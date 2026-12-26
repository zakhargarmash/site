import re,numpy as np,sys,os
from PIL import Image
from scipy import ndimage as nd
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../guests.js')).read();A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../')
F=np.array(Image.open(A+'assets/peep-forest-ec26dde773.png').convert('RGB')).astype(int)
G=re.findall(r"\{key:'(\w+)'.*?sheet:'/(assets/[^']+)'.*?frames:(\d+).*?idle(?:0|F|S):\[(\d+)",s)
H=112;yy,xx=np.mgrid[0:H,0:H];R=np.hypot(xx-56,yy-54.5)
lum=lambda a:a@np.array([.3,.59,.11])
ramp=lambda st,v:np.stack([np.interp(v,[q[0] for q in st],[q[1][k] for q in st]) for k in range(3)],-1)
P={'morning':dict(top=(112,120,176),low=(250,184,144),tree=(66,62,100),snow=(232,196,190),snow2=(176,150,178),g=[(0,(26,20,34)),(25,(66,50,70)),(70,(150,108,112)),(120,(222,170,150)),(165,(255,226,200))]),
'day':dict(top=(120,176,222),low=(214,232,244),tree=(74,100,112),snow=(240,246,252),snow2=(190,208,226),g=[(0,(22,24,32)),(25,(62,66,78)),(70,(132,134,142)),(120,(204,202,200)),(165,(252,248,240))]),
'evening':dict(top=(62,42,98),low=(238,112,70),tree=(34,22,50),snow=(206,116,104),snow2=(118,66,108),g=[(0,(18,10,24)),(25,(56,30,56)),(70,(134,68,78)),(120,(222,122,88)),(165,(255,196,140))])}
L=lum(F);inside=(R<46)&(F[...,2]>=F[...,0])
# лес: деревья — темнее неба на своей строке
def forest(p):
    k=np.clip((yy-14)/56,0,1);k=np.round(k*8)/8
    o=np.array(p['top'])*(1-k[...,None])+np.array(p['low'])*k[...,None]
    return o,k
if __name__=='__main__':
    np.set_printoptions(linewidth=250)
    print(L[20:100:3,20:92:3].round().astype(int));print(inside.sum())
def bake(n):
    p=P[n];mx=np.clip(np.where(xx<21,42-xx,np.where(xx>90,180-xx,xx)),0,111)
    M=L[yy,mx];loc=nd.uniform_filter(M,3);sky,k=forest(p)
    tree=(loc<8.5)&(yy>24)|(loc<8)&(yy<=24)&(L>=0)&(nd.uniform_filter(M,(1,3))<7)
    tree=nd.median_filter(tree.astype(np.uint8),3)>0
    o=sky.copy()
    glow=np.exp(-((xx-69)**2+(yy-25)**2)/160.)[...,None];o=o*(1-glow*.5)+np.array(p['g'][-1][1])*glow*.5
    t=np.array(p['tree'])*(1+.0*k[...,None])
    d=((xx+yy)%2)[...,None]
    f=np.clip((yy-52)/24,0,1)[...,None];t=t*(1-f*.35)+np.array(p['snow2'])*f*.35
    o[tree]=t[tree]
    # снег: ближе к двери светлее, шахматкой
    sn=yy>=74;q=np.clip((yy-74)/26,0,1)[...,None]
    s=np.where((np.round(q*4)/4+.12*d)>.45,np.array(p['snow']),(np.array(p['snow'])+np.array(p['snow2']))/2);s=np.where(q<.12,np.array(p['snow2']),s)
    o[sn]=s[sn]
    v=np.clip((R-36)/10,0,1)[...,None];v=np.round(v*4)/4;o=o*(1-.55*v**1.6)
    r=F.astype(float).copy();r[inside]=o[inside]
    w=~inside;g={'morning':1.5,'day':2.1,'evening':1.25}[n];r[w]=np.clip(((F[w]/255.)**.88)*255*g*.8,0,255)
    return r
def mask(fr):
    m=(np.abs(fr-F).max(-1)>0)&inside
    m=nd.binary_closing(np.pad(m,4),np.ones((3,3)),iterations=2)[4:-4,4:-4]
    m=nd.binary_opening(m,np.ones((2,2)))
    # чёрная одежда совпадает с ночным снегом: всё, что окружено гостем или краем снизу, — гость
    b=np.pad(m,1);b[-1,:]=0
    return nd.binary_fill_holes(m)&inside
def guest(fr,n,bg,m=None):
    m=mask(fr) if m is None else m
    o=bg.copy();c=ramp(P[n]['g'],lum(fr));v=np.clip((R-38)/9,0,1)[...,None];c=c*(1-.4*v**2);o[m]=c[m];return o
if __name__=='__main__':
    B={n:bake(n) for n in P}
    S=Image.new('RGB',(8*170,9*170))
    for r,n in enumerate(P):S.paste(Image.fromarray(B[n].clip(0,255).astype('uint8')).resize((168,168),0),(r*170,0))
    for i,(k,u,_,a) in enumerate(G):
        fr=np.array(Image.open(A+u).convert('RGB').crop((int(a)*112,0,int(a)*112+112,112))).astype(int)
        for c,n in enumerate(('day','evening')):
            if i<32:S.paste(Image.fromarray(guest(fr,n,B[n]).clip(0,255).astype('uint8')).resize((168,168),0),((i%8)*170,(1+i//8*2+c)*170))
    S.save('/tmp/P.png')
