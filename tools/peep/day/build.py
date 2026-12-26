"""Дневные листы гостей: чистый силуэт (голова + волосы + одежда) без ночного фона. Значение пикселя — яркость, 0 — пусто."""
import sys,re
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from peep import *
from PIL import ImageDraw
SRC=open(A+'guests.js').read()
NOISY={'long','cloak','post','listener','quartal','salesman','guide','coin'}
D={k:(u,int(a)) for k,u,_,a in G}
def load(k):
    im=Image.open(A+D[k][0]).convert('RGB');n=im.width//112
    return np.stack([np.array(im.crop((f*112,0,f*112+112,112))).astype(int) for f in range(n)])
def clips(k):
    i=SRC.index("{key:'%s'"%k);j=SRC.find("{key:'",i+5);t=SRC[i:j if j>0 else None]
    t=t[t.index('frames:'):];t=t[:t.index('}}')+1] if '}}' in t else t[:1500]
    return {a:(int(b),int(c)) for a,b,c in re.findall(r"(\w+):\[(\d+),(\d+)",t)}
# старый лес, оставшийся за частью гостей: одинаковые у нескольких гостей пиксели
_v=[load(k)[D[k][1]] for k in('krikun','orga','hun','skips','beast')]
F2=F.copy()
for i in range(5):
    for j in range(i):
        m=(np.abs(_v[i]-_v[j]).max(-1)<=2)&(np.abs(_v[i]-F).max(-1)>0)&(lum(_v[i])<75);F2[m]=_v[i][m]
C,H_='cloth','hair'
COAT=lambda x0,x1,y,sl=8,w=40:[(x0,y),(x0-14,y+sl),(x0-28,y+sl+6),(6,y+sl+16),(6,113),(106,113),(106,y+sl+16),(x1+28,y+sl+6),(x1+14,y+sl),(x1,y)]
# контуры в координатах спокойного кадра
KR=[(21,32),(24,21),(36,18),(46,21),(51,30),(60,29),(62,22),(69,14),(79,17),(83,22),(79,38),(75,44),(81,51),(85,60),(93,69),(95,80),(88,92),(74,102),(40,102),(24,92),(16,80),(17,66),(23,58),(34,51),(36,43)]
ARM=lambda *p:[(x,y-1) for x,y in p]+[(x,y+2) for x,y in p[::-1]]
P={'uriel':[('ink',[(42,29),(56,25),(73,29),(79,46),(77,63),(64,80),(48,76),(37,58),(36,40)])],
'skips':[('ink',[(38,48),(76,48),(80,86),(34,86)])],
'beast':[('ink',ARM((45,60),(34,62),(28,57),(20,58))),('ink',ARM((68,56),(76,60),(80,54),(86,50))),('ink',[(47,20),(56,20),(56,34),(63,36),(63,39),(45,39),(45,36),(47,34)])],
'krol':[('fur',KR)],
'long':[(C,[(8,113),(8,84),(20,75),(30,76),(38,80),(74,80),(82,77),(92,75),(104,84),(104,113)])],
'cloak':[(H_,[(35,24),(40,18),(48,13),(64,13),(70,18),(77,26),(80,40),(81,58),(80,74),(76,78),(72,70),(40,70),(37,76),(32,74),(32,56),(33,40)]),(C,[(49,79),(40,80),(24,87),(6,98),(6,113),(106,113),(106,98),(90,87),(74,80),(62,79)])],
'post':[('ink',[(38,28),(76,28),(79,46),(74,68),(64,78),(48,78),(38,68),(33,48)]),(H_,[(34,30),(34,24),(42,17),(50,13),(62,12),(72,15),(80,21),(82,30),(76,31),(40,31)]),(C,[(49,80),(36,81),(20,86),(6,98),(6,113),(106,113),(106,98),(90,86),(76,81),(62,80)])],
'listener':[('skin',[(24,50),(22,36),(28,24),(38,16),(50,12),(66,12),(78,17),(86,28),(89,42),(86,56),(70,70),(40,70)]),(C,[(46,84),(36,86),(20,92),(6,102),(6,113),(106,113),(106,102),(92,92),(76,86),(64,84)])],
'quartal':[('ink',[(38,34),(76,34),(77,64),(74,76),(42,76),(35,64)]),(H_,[(33,32),(33,24),(38,18),(46,14),(66,13),(75,17),(80,24),(80,32),(76,30),(38,30)]),(C,[(49,84),(36,84),(20,89),(6,100),(6,113),(106,113),(106,100),(90,89),(76,84),(63,84)])],
'salesman':[(H_,[(36,36),(36,25),(42,18),(48,15),(62,14),(72,17),(79,25),(80,38),(76,36),(40,35)]),(C,[(50,80),(40,76),(28,70),(18,70),(8,80),(4,96),(4,113),(108,113),(108,94),(98,82),(82,76),(62,80)])],
'guide':[(H_,[(26,26),(34,17),(46,12),(60,11),(74,14),(84,22),(92,34),(97,50),(98,66),(95,80),(86,90),(74,97),(60,99),(66,86),(86,70),(88,46),(76,26),(50,18)]),(H_,[(84,44),(90,50),(93,74),(80,86),(70,92),(64,90)]),(C,[(40,90),(28,94),(14,104),(14,113),(100,113),(98,100),(80,92)])],
'curly':[(C,[(42,84),(30,87),(16,93),(6,102),(6,113),(106,113),(106,100),(94,92),(82,87),(72,84)])],
'coin':[(H_,[(39,78),(31,72),(28,58),(28,42),(32,28),(40,19),(50,14),(62,14),(73,19),(81,30),(85,46),(84,62),(79,74),(72,79)]),(C,[(42,82),(34,78),(20,77),(6,86),(6,113),(106,113),(106,86),(90,77),(74,78),(68,86)])],
'mama':[(H_,[(30,58),(29,44),(33,32),(41,24),(50,20),(62,20),(72,25),(80,34),(84,46),(83,60),(78,70),(72,78),(40,78),(33,69)]),(C,[(40,78),(28,83),(14,90),(6,100),(6,113),(106,113),(106,100),(98,90),(84,83),(72,78)])],
'judge':[('ink',[(36,36),(77,36),(78,50),(34,50)]),(H_,[(18,34),(34,29),(37,20),(41,12),(47,10),(56,13),(66,10),(72,12),(76,25),(94,32),(94,35),(80,37),(76,42),(36,42),(32,38),(20,37)]),(C,[(32,72),(22,74),(10,84),(4,98),(4,113),(108,113),(108,98),(100,84),(90,74),(79,72)])],
'krikun':[(C,[(46,88),(36,88),(28,93),(20,100),(16,113),(96,113),(92,100),(84,93),(74,88),(62,88)])],
'hun':[(C,[(41,76),(34,69),(24,71),(10,77),(4,90),(4,113),(108,113),(108,92),(96,80),(82,71),(74,76)])],
'orga':[(C,[(48,78),(38,72),(30,80),(27,92),(26,113),(80,113),(76,92),(70,78),(62,80)])]}
def poly(p,f):
    i=Image.new('L',(112,112));ImageDraw.Draw(i).polygon([f(x,y) for x,y in p],fill=255);return np.array(i)>0
def comps(m,mn,st=None):
    lb,n=nd.label(m,st);c=np.bincount(lb.ravel());c[0]=0;return (c>=mn)[lb]&m
def thin(l):
    lb,n=nd.label((l>58)&inside_);o=np.zeros((112,112),bool)
    for j,sl in enumerate(nd.find_objects(lb)):
        hh,ww=sl[0].stop-sl[0].start,sl[1].stop-sl[1].start;cc=(lb[sl]==j+1).sum()
        if hh<=4 and ww>10 and sl[0].start>70 or 60<=sl[1].start and sl[1].stop<78 and sl[0].start>76 and cc<60 or hh<4 or ((lb[sl]==j+1).sum()<14 and sl[1].start<74 and sl[0].start>74):o|=lb==j+1
    return o
def head(l,thr=32,k=''):
    m=nd.binary_opening((nd.uniform_filter(np.minimum(l,max(90,thr*1.6)),3)>thr)&inside_,np.ones((3,3)));m=comps(m,40)
    m=m|(comps((l>58)&inside_,5)&~thin(l) if k in('coin','guide') else 0)>0
    if k=='coin':m&=~thin(l)
    return m
inside_=(R<47.2)
FAR={k:29 for k in('cloak','post','listener','quartal','salesman','guide','uriel')}|{'coin':24,'mama':24,'curly':24,'judge':16}
_n=[(np.abs(v-F).max(-1)>0)&(lum(v)<56)&(lum(v)>8) for v in _v[:4]]
NZ=nd.binary_dilation(sum(_n)>=3,np.ones((3,3)))&(yy<74)
ring=lambda fr:(fr[...,2]>=fr[...,0])&(R<49)
def a_(l):fl=lum(F);w=(fl>14)&inside_;return np.median(l[w]/fl[w])
def build(k,fs=None):
    fs=load(k) if fs is None else fs;n=len(fs);cl=clips(k);a0=D[k][1];out=np.zeros((n,112,112),np.uint8);L=np.stack([lum(f) for f in fs])
    p99=np.array([np.percentile(l[inside_],99) for l in L]);noisy=k in NOISY;meta=[]
    refs=sorted({b for c,(b,e) in cl.items() if c.startswith('idle')}|{a0})
    big1=lambda H:(lambda lb,nn:lb==np.bincount(lb.ravel())[1:].argmax()+1 if nn else H)(*nd.label(H));H0=big1(head(L[a0]));bb=lambda H:(np.where(H.sum(1)>8)[0],np.where(H.sum(0)>8)[0])
    def base(r):
        ys,xs=bb(big1(head(L[r])));y0,x0=bb(H0)
        if not len(ys) or not len(y0):return(0,0,1,0,0)
        if k in('mama','beast','skips'):return(56,0,1,56,0)
        s=np.clip((xs[-1]-xs[0])/(x0[-1]-x0[0]),.85,1.35);return((xs[0]+xs[-1])/2,ys[0],s,(x0[0]+x0[-1])/2,y0[0])
    B={r:base(r) for r in refs};
    HR={r:np.where(head(L[r]),L[r],-1) for r in refs};TR={}
    def fit(i,r,cx,cy,rx,ry):
        l=np.clip(L[i]*np.clip(np.median(p99[refs])/max(p99[i],1),1,6),0,185);h=HR[r];ys,xs=np.where(h>=0);v=h[ys,xs];best=(1e9,0,0)
        if not len(ys):return best
        for dy in range(cy-ry,cy+ry+1):
            for dx in range(cx-rx,cx+rx+1):
                y=ys+dy;x=xs+dx;ok=(y>=0)&(y<112)&(x>=0)&(x<112);ok[ok]=inside_[y[ok],x[ok]]
                if ok.sum()<60:continue
                e=np.abs(l[y[ok],x[ok]]-v[ok]).mean()+.004*abs(dy-cy)
                if e<best[0]:best=(e,dx,dy)
        return best
    CL={}
    for c,(b,e) in cl.items():
        for q in range(b,e):CL.setdefault(q,(c,b,e))
    def track(i):
        if i in TR:return TR[i]
        c,b,e=CL.get(i,('idle',0,n));side=k in('salesman','curly','guide','beast')
        if c.startswith(('intro','leave')):
            seq=range(e-1,b-1,-1) if c=='intro' else range(b,e);px=py=0;r=None
            for q in seq:
                if r is None:
                    cand=[(fit(q,z,0,0,3,4),z) for z in refs];(er,px,py),r=min(cand)
                else:
                    er,x,y=fit(q,r,px,py,16 if side else 2,3 if side else 16)
                    if er<1e8:px,py=x,y
                TR[q]=(px,py,r)
        else:
            (er,x,y),r=min((fit(i,z,0,0,3,4),z) for z in refs);TR[i]=(x,y,r)
        return TR[i]
    for i in range(n):
        fr,l=fs[i],L[i];ins=inside_&ring(F);ne=(np.abs(fr-F).max(-1)>0)&(np.abs(fr-F2).max(-1)>0)&ins;eq=1-((np.abs(fr-F).max(-1)>0)&ins).sum()/ins.sum()
        if l[inside_].mean()<.55*lum(F)[inside_].mean() and p99[i]<34 and k!='uriel':out[i]=np.where(inside_,10,0);meta.append('BLACK');continue
        if ne.sum()<12:meta.append('-');continue
        if k in FAR and k not in('uriel','coin') and FAR[k]<=i<=FAR[k]+(3 if k in('salesman','guide') else 2) and noisy:out[i]=np.where(inside_,10,0);meta.append('BLACK');continue
        big=(l>62)&ne;far=(eq>.5 and big.sum()<45) or i<FAR.get(k,0)
        if k=='krol' and (24<=i<=69 or 124<=i<=129):
            q=np.where(nd.binary_opening(ne,np.ones((2,2))).sum(1)>2)[0];kd=max(0,(q[0] if len(q) else 100)-15) if not 32<=i<=69 else 0
            m=poly(KR,lambda x,y:(x,y+kd))&ins;out[i]=np.where(m,np.clip(l*1.5+14,14,80),0);meta.append('kr');continue
        if far and k not in FAR and k not in('krol','jug','tall','qu') or far and k in FAR and i>=FAR[k]:
            q=comps((l>50)&ne,30)
            if a_(l)<.97 or k in('curly','guide','salesman') and q.sum()<30:
                out[i]=np.where(q,np.clip(l*2,1,160),0);meta.append('tail');continue
        if far:
            fl=lum(F);w=(fl>14)&inside_;a=np.median(l[w]/fl[w]);nx=(np.abs(l-a*fl)>(3.5 if a<.97 else .5))&ins
            if a>=.97:nx&=ne
            if k=='long' and i<20 or k=='long' and i>170:nx&=yy<20
            S=comps(nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(np.pad(nx,4),np.ones((7,5) if i>=26 else (3,3)))[4:-4,4:-4]&inside_),np.ones((2,2))),12);out[i]=np.where(S,np.clip(10+l*1.5,1,120),0);meta.append('far');continue
        g=np.clip(np.median(p99[refs])/max(p99[i],1),1,6);dim=g>1.25;l2=np.clip(l*g,0,185)
        if p99[i]<34 and l[inside_].mean()<.55*lum(F)[inside_].mean() and k!='uriel':out[i]=np.where(ins,10,0);meta.append('BLACK');continue
        if p99[i]<34:meta.append('dark');continue
        if noisy:H=head(l2,32 if g<1.15 else max(32,30*g),k)
        elif k in('uriel','curly','mama','judge'):H=comps((l2>max(30 if k=='mama' else 36,33*g if g>1.15 and k!='uriel' else 0))&ne,10 if k=='mama' else 6)
        else:H=comps((l2>np.where(yy>84,26,54))&ne,14)&~((k=='krikun')&((xx>=73)&(yy>60)|(xx>=67)&(yy>75))&(yy<87)) if k in('krikun','beast') else comps(ne&((l2>54)|~NZ&~(((k=='hun')&(yy<40)&(xx>46)&(xx<78)|(k=='orga')&((yy<52)&(xx>63)&(xx<80)|(yy<27)&(xx>44)&(xx<80))))),14) if k in('hun','orga','skips') else comps(nd.uniform_filter(l2,3)>17,200)&ins if k=='jug' and 42<=i<122 else (big1(comps(l2>max(36,33*g),30)) if k=='jug' and 122<=i<134 else comps(ne,10))
        H=nd.binary_closing(np.pad(H,3),np.ones((3,3)))[3:-3,3:-3]&ins
        Z=~H&ins;Z2=Z&~comps(Z,40 if k=='qu' else 900 if k in('beast','quartal','judge','jug') else 260)
        lb,nn=nd.label(Z2);rim_=nd.binary_dilation(~inside_)&Z2;bad=np.unique(lb[rim_]);Z2&=~np.isin(lb,bad[bad>0]);H=H|(Z2&((xx>38)&(xx<74) if k=='orga' else True))
        if k=='long' and (131<=i<=170 or i>=196 and i<207) or k=='quartal' and (132<=i<168 or 200<=i<=205):H=H|((np.maximum.accumulate(H,1)&np.maximum.accumulate(H[:,::-1],1)[:,::-1]))&ins
        if k in('krikun','skips','beast','mama','judge','orga'):
            sm_=H&~comps(H,70);H&=~(sm_&((yy<46)&(xx>58)|(k!='orga')&(yy<40)))
        if k=='salesman':H=comps(H,110)
        if (noisy and k not in('coin','guide','salesman')) or k=='guide' and not 126<=i<=175 or k=='curly' and (i<30 or i>126):
            lb,nn=nd.label(H);H=lb==np.bincount(lb.ravel())[1:].argmax()+1 if nn else H
        full=k=='quartal' and (168<=i<=199 or 213<=i<=218) or k=='post' and 130<=i<=161 or not(k=='jug' and i>=54) and H.sum()>(.985 if k in('jug','mama','skips','krol') else .9)*ins.sum()
        dx,dy,r=track(i)
        best=(0,dx,dy,r)
        q,dx,dy,r=best;b=B[r];Y=np.zeros((112,112));M=np.zeros((112,112),bool)
        if len(b)==5 and not full:
            f=lambda x,y:((x-b[3])*b[2]+b[0]+dx,(y-b[4])*b[2]+b[1]+dy)
            w_=np.where(H.any(0))[0];wr=np.clip((w_[-1]-w_[0]+1)/46,.12,1) if len(w_) else 1
            for kind,p in P.get(k,[]):
                if k=='krikun' and i<7 or k=='listener' and kind=='skin' and i>=172 or k=='krol' and i>=132 or k in('quartal','post') and kind=='ink' and (len(np.where(H.sum(1)>8)[0])<30 or 132<=i<168 and k=='quartal' or 200<=i<219):continue
                if k=='beast':p=[(b[3]+(x-56)*(max(wr,.55) if kind=='ink' and len(p)==8 else wr),y) for x,y in p]
                if k=='krikun' and (i<14 or i>119):
                    ys_=np.where(H[:,40:72].sum(1)>3)[0];r_=np.clip((ys_[-1]-ys_[0])/66,.3,1) if len(ys_) else 1;yb=ys_[-1] if len(ys_) else 88;p=[(56+(x-56)*r_,(yb-6+(y-88)*r_) if y<112 else 113) for x,y in p]
                if k=='guide' and kind==H_ and (i<42 or i>=188):
                    t_=np.where(H.sum(1)>10)[0];t0=t_[0] if len(t_) else 13;p=[(x,y-13+t0-dy-b[1]+b[4]) for x,y in p]
                if k=='long':
                    bt=np.where(H.sum(1)>6)[0].max()
                    if 131<=i<=170:p=[(x,y-max(0,92-bt)) if y<112 else (x,y) for x,y in p]
                    else:p=[(x,y+max(0,87-bt)*4) if y<112 else (x,y+40) for x,y in p]
                    if bt<78 and not 131<=i<=170:continue
                if kind==C:
                    f2=lambda x,y:(f(x,y)[0],(y if y<112 else 150)*1.+dy+(b[1]-b[4])*.5 if not dy>8 else y+dy);m=poly(p,f2)
                else:m=poly(p,f)
                m&=ins
                if k=='skips':m&=np.maximum.accumulate(H,1)&np.maximum.accumulate(H[:,::-1],1)[:,::-1]
                e=m&~np.roll(m,1,0);e2=np.roll(e,1,0)&m
                if kind==C:t=17+5*(np.abs(xx-(b[0]+dx))<14)+3*(((yy-dy)//5+(xx-int(dx))//7)%2)
                elif kind=='skin':t=nd.uniform_filter(np.where(H,l2,0),15)/np.maximum(nd.uniform_filter(H.astype(float),15),.05)*.45
                elif kind=='ink':t=np.full((112,112),7.)
                elif kind=='fur':t=np.clip(l2*1.5+14,14,80)
                else:t=24+9*((xx-int(dx))*7%5<2)-5*((xx-int(dx))%4==0)
                Y=np.where(m,t,Y);Y=np.where(e&m&(kind not in('ink','skin','fur')),46,Y);Y=np.where(e2&~e&(kind not in('ink','skin','fur')),32,Y);M|=m
        s=.62*l2+.19*(np.roll(l2,1,0)+np.roll(l2,-1,0));s=np.where(np.abs(s-l2)>26,l2,s)
        Y=np.where(H,np.maximum(s,6),Y);M|=H
        if not noisy or full:pass
        if k=='qu':e=nd.binary_dilation(H)&~H&ins&(yy>58);Y=np.where(e,16,Y);M|=e
        if full:M=ins;Y=np.maximum(s,6)
        out[i]=np.where(M,np.clip(Y,1,185),0);meta.append(f'{r}:{dx},{dy}'+('d' if dim else '')+('F' if full else ''))
    # растворение и вспышки: собираем из соседних чистых кадров
    bay=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]/16
    def fade(src,fr):
        for z,i in enumerate(fr):
            v=1-(z+1)/(len(fr)+1);out[i]=np.where(bay<v,out[src],0)
    if k=='judge':fade(19,range(18,14,-1));fade(146,range(147,159))
    if k=='beast':fade(130,range(131,141))
    if k=='krikun':fade(125,range(126,131))
    if k=='skips':fade(102,range(103,110))
    def down(src,fr,step,sx=0):
        for z,i in enumerate(fr):
            y=(z+1)*step;x=(z+1)*sx;o=np.zeros((112,112),np.uint8);S_=out[src]
            o[y:]=S_[:112-y] if y else S_
            if x:o=np.roll(o,x,1);o[:, x:]=0 if x<0 else o[:,x:]
            out[i]=np.where(inside_,o,0)
    if k=='post':down(181,(182,183,184),15)
    if k=='listener':down(176,range(177,181),13)
    if k=='orga':down(79,range(80,86),12)
    if k=='quartal':down(205,range(206,211),13)
    if k=='guide':out[184]=0
    if k=='salesman':out[161]=0
    if k=='hun':
        for a in range(100,107):out[a]=0
        for a,b in((4,9),(8,9),(10,9),(93,92),(98,96)):out[a]=out[b]
        for a in(95,97,99):out[a]=0
    if k=='uriel':
        A0=[a_(l) for l in L]
        for i in range(n):
            if (i<48 or i>219) and A0[i]<.5 and p99[i]<45:out[i]=np.where(inside_,9,0)
        for i in(2,10,20):out[i]=out[i-1] if out[i-1].max()>9 or i==2 else out[i-2]
        out[2]=0;out[51]=out[50];out[58]=out[59]=out[60]
        for i in(29,30):out[i]=out[28]
        fade(219,(220,));out[221]=out[222]=out[223]=np.where(inside_,9,0);out[228]=0
        for i in(224,225,226,227):out[i]=0
    return out,meta
T={'morning':dict(top=(126,130,186),low=(255,200,160),tree=(112,98,138),snow=(236,206,206),snow2=(178,154,184),rim=1.5,g=[(0,(24,18,34)),(20,(52,42,66)),(46,(112,88,106)),(80,(172,130,128)),(120,(230,182,158)),(165,(255,234,210))]),
'day':dict(top=(108,166,216),low=(212,230,242),tree=(104,132,154),snow=(240,246,252),snow2=(188,208,228),rim=2.1,g=[(0,(14,18,26)),(20,(44,50,62)),(46,(94,98,110)),(80,(150,148,152)),(120,(212,206,200)),(165,(255,250,240))]),
'evening':dict(top=(74,48,108),low=(246,124,76),tree=(82,42,80),snow=(204,114,104),snow2=(126,68,106),rim=1.25,g=[(0,(12,6,18)),(20,(38,20,44)),(46,(92,46,68)),(80,(152,78,80)),(120,(230,134,92)),(165,(255,208,152))])}
def forest_(n):
    q=T[n];l=lum(F);loc=nd.uniform_filter(l,3);k=np.round(np.clip((yy-12)/62,0,1)*10)/10
    sky=np.array(q['top'])*(1-k[...,None])+np.array(q['low'])*k[...,None];s=np.round(sm((loc-7.5)/6)*4)/4;s=np.where(yy>=77,0,s)
    mist=np.clip((yy-40)/38,0,1);mist=np.round(mist*5)/5*.45;tr=np.array(q['tree'])*(1-mist[...,None])+np.array(q['low'])*mist[...,None]
    o=tr*(1-s[...,None])+sky*s[...,None]
    t=np.clip((yy-75)/14,0,1);t=(np.where((xx+yy)%2,np.floor(t*4),np.ceil(t*4))/4)[...,None];g=np.array(q['snow2'])*(1-t)+np.array(q['snow'])*t
    return np.where((yy>=77)[...,None],g,o)
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
FO={n:forest_(n) for n in T}
def show(fr,o,n):
    q=T[n];r=np.where((o>0)[...,None],ramp(q['g'],o),FO[n]);v=np.round(np.clip((R-38)/9,0,1)**2*4)/4;r=r*(1-.45*v[...,None])
    fr=F;w=~((R<47.2)&ring(fr))&~((fr[...,2]>fr[...,0]+20)&(R<50));return np.where(w[...,None],np.clip((fr/255.)**.9*255*q['rim'],0,255),r)
if __name__=='__main__':
    ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(D)
    for k in ks:
        fs=load(k);o,m=build(k,fs);os.makedirs('/tmp/peepday',exist_ok=True);np.savez_compressed(f'/tmp/peepday/{k}.npz',o=o);print(k,len(m),m[::9][:26])
