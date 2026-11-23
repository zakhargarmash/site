import numpy as np,cv2
from PIL import Image as I
C=np.load('crops.npy');G=128
outs=[];cols=[]
for c in C:
    a=c[...,3];a=cv2.erode((a>160).astype(np.uint8),np.ones((5,5),np.uint8))
    rgb=cv2.bilateralFilter(c[...,:3],7,30,7)
    # слегка поджать контраст/насыщенность, чтобы пиксели читались
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(float);hsv[...,1]*=1.15;rgb=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2RGB)
    s=cv2.resize(rgb,(G,G),interpolation=cv2.INTER_AREA);m=cv2.resize(a.astype(float),(G,G),interpolation=cv2.INTER_AREA)>.5
    n,lab,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));m=lab==1+np.argmax(st[1:,4])
    inv=(~m).astype(np.uint8);n2,l2,st2,_=cv2.connectedComponentsWithStats(inv)
    for j in range(1,n2):
        if st2[j,4]<40:m[l2==j]=True
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY).astype(float)
    dog=cv2.GaussianBlur(g,(0,0),1.2)-cv2.GaussianBlur(g,(0,0),3.5)
    line=cv2.resize((dog<-7).astype(float),(G,G),interpolation=cv2.INTER_AREA)>.33
    outs.append((s,m,line));cols.append(s[m])
X=np.concatenate(cols).astype(np.float32)
_,_,cent=cv2.kmeans(X,16,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,50,.5),6,cv2.KMEANS_PP_CENTERS)
cent=cent[np.argsort(cent.sum(1))]
OUT=(min(cent,key=lambda c:c.sum())*.55).astype(np.uint8)
res=[]
for s,m,line in outs:
    d=((s[...,None,:].astype(float)-cent[None,None])**2).sum(-1);ix=d.argmin(-1)
    ix=cv2.medianBlur(ix.astype(np.uint8),3)
    ix=ix.astype(int);ix=np.where(line&m,np.maximum(ix-3,0),ix)
    o=np.zeros((G,G,4),np.uint8);o[...,:3]=cent[ix].astype(np.uint8);o[...,3]=m*255
    lum=o[...,:3].astype(int).sum(-1)
    border=m&~cv2.erode(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)
    bad=border&(lum>560)&(np.arange(G)[:,None]<int(G*.36));m=m&~bad;o[...,3]=m*255
    e=m&((np.roll(m,1,0)==0)|(np.roll(m,-1,0)==0)|(np.roll(m,1,1)==0)|(np.roll(m,-1,1)==0))
    e[-1]=False;o[e,:3]=OUT
    res.append(o)
np.save('pix.npy',np.stack(res))
o=I.new('RGBA',(4*G*3,G*3),(70,70,70,255))
for i,r in enumerate(res):o.alpha_composite(I.fromarray(r).resize((G*3,G*3),I.NEAREST),(i*G*3,0))
o.save('/tmp/pix.png')
