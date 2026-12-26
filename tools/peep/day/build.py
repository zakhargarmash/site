import os
"""Дневные листы гостей: чистый силуэт (голова + волосы + одежда) без ночного фона. Значение пикселя — яркость, 0 — пусто."""
import sys,re
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from peep import *
from PIL import ImageDraw
def night_src(k): # дневная сборка смотрит на ночной лист до добавок (night_add.py), если он сохранён
    for d in(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src'),'/home/claude/site/tools/peep/day/src'):
        if os.path.exists(f'{d}/{k}.png'):
            a=np.array(Image.open(f'{d}/{k}.png').convert('RGB'));return np.stack([a[:,i:i+112] for i in range(0,a.shape[1],112)]).astype(load(k).dtype)
    return load(k)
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
_v=[night_src(k)[D[k][1]] for k in('krikun','orga','hun','skips','beast')]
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
'cloak':[(H_,[(35,24),(40,18),(48,13),(64,13),(70,18),(77,26),(80,40),(81,58),(80,74),(76,78),(72,70),(40,70),(37,76),(32,74),(32,56),(33,40)]),(C,[(49,79),(40,80),(24,87),(6,98),(6,113),(106,113),(106,98),(90,87),(74,80),(62,79)])],
'post':[('ink',[(38,28),(76,28),(79,46),(74,68),(64,78),(48,78),(38,68),(33,48)]),(H_,[(34,30),(34,24),(42,17),(50,13),(62,12),(72,15),(80,21),(82,30),(76,31),(40,31)]),(C,[(49,80),(36,81),(20,86),(6,98),(6,113),(106,113),(106,98),(90,86),(76,81),(62,80)])],
'listener':[('skin',[(24,50),(22,36),(28,24),(38,16),(50,12),(66,12),(78,17),(86,28),(89,42),(86,56),(70,70),(40,70)]),(C,[(46,84),(36,86),(20,92),(6,102),(6,113),(106,113),(106,102),(92,92),(76,86),(64,84)])],
'quartal':[('ink',[(38,34),(76,34),(77,64),(74,76),(42,76),(35,64)]),(H_,[(33,32),(33,24),(38,18),(46,14),(66,13),(75,17),(80,24),(80,32),(76,30),(38,30)]),(C,[(49,84),(36,84),(20,89),(6,100),(6,113),(106,113),(106,100),(90,89),(76,84),(63,84)])],
'salesman':[(H_,[(36,36),(36,25),(42,18),(48,15),(62,14),(72,17),(79,25),(80,38),(76,36),(40,35)]),(C,[(50,80),(40,76),(28,70),(18,70),(8,80),(4,96),(4,113),(108,113),(108,94),(98,82),(82,76),(62,80)])],
'guide':[(H_,[(26,26),(34,17),(46,12),(60,11),(74,14),(84,22),(92,34),(97,50),(98,66),(95,80),(86,90),(74,97),(60,99),(66,86),(86,70),(88,46),(76,26),(50,18)]),(H_,[(84,44),(90,50),(93,74),(80,86),(70,92),(64,90)]),(C,[(40,90),(28,94),(14,104),(14,113),(100,113),(98,100),(80,92)])],
'curly':[(C,[(42,84),(30,87),(16,93),(6,102),(6,113),(106,113),(106,100),(94,92),(82,87),(72,84)])],
'coin':[(H_,[(39,65),(36,62),(33,64),(30,61),(27,62),(28,54),(28,36),(31,27),(38,19),(48,15),(62,14),(72,18),(79,26),(82,36),(84,48),(86,57),(83,60),(80,63),(77,61),(74,65)]),(C,[(42,82),(34,78),(20,77),(6,86),(6,113),(106,113),(106,86),(90,77),(74,78),(68,86)])],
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
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]/16-.5
# одежда — по принятым силуэтам в лесу (far.py): кто во что одет
STY={'cloak':'robe','coin':'robe','mama':'robe','judge':'robe','post':'uniform','quartal':'double','salesman':'suit','hun':'suit','listener':'suit','guide':'plain','krikun':'plain','orga':'plain','curly':'canvas'}
def cloth(k,m,cx,H):
    st=STY.get(k,'plain');ys=np.where(m[:,max(0,int(cx)-16):int(cx)+17].any(1))[0];top=ys[0] if len(ys) else 80
    hb=np.where(H[:,max(0,int(cx)-6):int(cx)+7].sum(1)>3)[0];top=max(top,min(hb[-1],104) if len(hb) else top)
    x=xx-cx;d=np.abs(x);h=yy-top;t=23-9*np.clip(d/48,0,1)-3*np.clip(h/30,0,1)+5*BAY
    if st=='canvas':t=74-26*np.clip(d/48,0,1)-10*np.clip(h/30,0,1)+10*BAY
    lo,hi=(34,96) if st=='canvas' else (9,32)
    if st=='robe':                                                                       # мягкие складки дугами под шеей
        for q,sl in((9,.15),(20,.3),(33,.2),(45,.1)):t=np.where(np.abs(d-q-(h+14)*sl-1.2*np.sin(yy/5.+q))<.7,lo,t)
        rr=np.hypot(x/1.5,(yy-(top-10)));t=np.where((np.abs(rr-15)<.9)&(h>-8),lo,np.where((rr<15)&(rr>10)&(h>-9),hi-3+4*BAY,t))
    elif st!='plain':
        for q,sl in((17,.35),(31,.22)):t=np.where(np.abs(d-q-h*sl)<.7,lo,t)
    if st=='canvas':                                                                    # смирительная рубашка: ворот и ремень
        t=np.where((h>=-6)&(h<0)&(d<18),88+8*BAY,t);t=np.where((h==0)&(d<19),lo,t);t=np.where((h>=8)&(h<11),52+6*BAY,t);t=np.where((d<4)&(h>=7)&(h<12),lo,t);t=np.where((d<2)&(h>=8)&(h<11),110,t)
    if st in('suit','uniform','double'):
        c=(d>3+(h+9)*.12)&(d<15-(h+9)*.45)&(h>-9)&(h<16);t=np.where(c,30+4*BAY,t);t=np.where(c&~nd.binary_erosion(c),11,t)
    if st in('uniform','double'):
        t=np.where((np.abs(x-1)<.6)&(h>3),8,t)
        for bx in((-3,) if st=='uniform' else (-7,8)):t=np.where((np.abs(x-bx)<1.1)&(h%8>=5)&(h%8<7)&(h>3),70,t)
        q=np.abs(x+(h+12)*1.6-30)<1.8;t=np.where(q&(h>-12)&(st=='uniform'),44,t)         # ремень сумки
    if k=='mama':t=t*.8+20                                                              # на рисунке плечи светлые, почти как платок
    return t
def a_(l):fl=lum(F);w=(fl>14)&inside_;return np.median(l[w]/fl[w])
def mouth(H,l2,y,cx):
    # полость рта: между зубами одной строки (плюс-минус две строки)
    z=np.zeros(112,bool);a=max(0,y-2);b=l2[a:y+3,int(cx)-18:int(cx)+19]>95;c=np.where(b.any(0))[0]
    if len(c)>1 and c[-1]-c[0]>3:z[int(cx)-18+c[0]:int(cx)-18+c[-1]+1]=True
    return z
def build(k,fs=None):
    fs=night_src(k) if fs is None else fs;n=len(fs);cl=clips(k);a0=D[k][1];out=np.zeros((n,112,112),np.uint8);L=np.stack([lum(f) for f in fs])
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
        if k=='long' and i<32:H=nd.binary_opening(H,np.ones((3,5)))
        if k=='long' and (131<=i<=170 or i>=196 and i<207 or 13<=i<=24 or 173<=i<=179 or 186<=i<=192) or k=='quartal' and (132<=i<168 or 200<=i<=205):H=H|((np.maximum.accumulate(H,1)&np.maximum.accumulate(H[:,::-1],1)[:,::-1]))&ins
        if k in('krikun','skips','beast','mama','judge','orga'):
            sm_=H&~comps(H,70);H&=~(sm_&((yy<46)&(xx>58)|(k!='orga')&(yy<40)))
        if k=='salesman':H=comps(H,110)
        if (noisy and k not in('coin','guide','salesman')) or k=='guide' and not 126<=i<=175 or k=='curly' and (i<30 or i>126):
            lb,nn=nd.label(H);H=lb==np.bincount(lb.ravel())[1:].argmax()+1 if nn else H
        if k=='long' and (131<=i<=170 or 196<=i<=201):
            rows=np.where(H.sum(1)>5)[0];cc=np.where(H.any(0))[0]
            if len(rows):
                yb=rows[-1];wd=H.sum(1);y1=max(rows[0]+4,yb-34);cx_=np.mean(np.where(H[y1])[0]);W_=wd[y1]/2+1;ye=yb+(9 if i<=170 else 6);ch=np.zeros((112,112),bool)
                for y in range(y1,min(ye,112)):w=W_*np.sqrt(max(0,1-((y-y1)/(ye-y1))**2.4));ch[y]=np.abs(xx[y]-cx_)<=w
                ch&=ins;add=ch&~H;teeth=(l2>105)&(yy>y1-12)&(np.abs(xx-cx_)<16)
                ref=np.clip(2*y1-np.arange(112),rows[0]+2,111)
                for y in range(y1,min(ye,112)):
                    src=nd.uniform_filter1d(np.where(H[ref[y]],l2[ref[y]],60),13)+10*BAY[y];f=.86-.4*(y-y1)/(ye-y1);sk=np.where(src>30,src,55)*f
                    dk=add[y]|(ch[y]&(l2[y]<30)&~mouth(H,l2,y,cx_));l2[y]=np.where(dk,np.clip(sk,30,120),l2[y])
                H=H|ch
        if noisy and k!='coin' and not(k=='long' and i>130):H=nd.binary_opening(H,np.ones((3,1)))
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
                if kind==C:
                    f2=lambda x,y:(f(x,y)[0],(y if y<112 else 150)*1.+dy+(b[1]-b[4])*.5 if not dy>8 else y+dy);m=poly(p,f2)
                else:m=poly(p,f)
                m&=ins
                if k=='skips':m&=np.maximum.accumulate(H,1)&np.maximum.accumulate(H[:,::-1],1)[:,::-1]
                e=m&~np.roll(m,1,0);e2=np.roll(e,1,0)&m
                if kind==C:t=cloth(k,m,b[0]+dx,H)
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
    # ---- правки по покадровому просмотру ----
    def put(S_,s=1.,dx=0,dy=0,ax=56,ay=56,g=1.):
        # кадр S_ в масштабе s вокруг точки (ax,ay) со сдвигом
        X=np.round((xx-dx-ax)/s+ax).astype(int);Y=np.round((yy-dy-ay)/s+ay).astype(int);ok=(X>=0)&(X<112)&(Y>=0)&(Y<112)
        o=np.where(ok,S_[np.clip(Y,0,111),np.clip(X,0,111)],0);o=np.where(o>0,np.maximum(o*g,4),0);return np.where(inside_,o,0).astype(np.uint8)
    def where_(S_,o,X,Y):
        # куда сдвинут кадр S_ в кадре o
        b=(-1,0,0)
        for dx in X:
            for dy in Y:
                q=put(S_,1,dx,dy);v=0
                for t in(0,100):
                    a,c=q>t,o>t;v+=(a&c).sum()/max(1,(a|c).sum())
                if v>b[0]:b=(v,dx,dy)
        return b[1:]
    def big_(o):
        l,c=nd.label(nd.binary_opening(o>0,np.ones((3,3))));z=nd.sum(np.ones_like(l),l,range(1,c+1)) if c else [0];m=l==1+int(np.argmax(z)) if c else o>0
        ys,xs=np.where(m);return (xs.max()-xs.min()+1,xs.mean(),ys.mean()) if len(xs) else None
    def zoom(src,fr,anchor=None,gain=None):
        # подход и отход: один чистый кадр в плавно меняющемся масштабе
        fr=list(fr);b0=big_(out[src]);S_=out[src].copy();P_=[(j,)+big_(out[i]) for j,i in enumerate(fr) if big_(out[i])]
        J=np.array([p[0] for p in P_]);W=np.array([p[1]/b0[0] for p in P_]);CX=np.array([p[2]-b0[1] for p in P_]);CY=np.array([p[3]-b0[2] for p in P_])
        f=lambda v:np.poly1d(np.polyfit(J,v,2))
        fw,fx,fy=f(W),f(CX),f(CY)
        for j,i in enumerate(fr):
            s=float(np.clip(fw(j),.12,1.02));g=1 if gain is None else min(1,gain+.18*j)
            out[i]=put(S_,s,0,0,56,anchor,g) if anchor else put(S_,s,fx(j),fy(j),b0[1],b0[2],g)
    def despur(fr,y0=0,y1=112):
        for i in fr:
            o=out[i];m=(o>0)&~nd.binary_opening(o>0,np.ones((3,1)));m[:y0]=0;m[y1:]=0;o[m]=0
    if k=='long':
        S_=out[24].copy();h=[(where_(S_,out[i],(-1,0,1),range(0,34)))[1] for i in range(25,35)]
        for i,d in zip(range(25,35),h):
            if i<33:out[i]=put(S_,1,0,d)
        for i in range(n):
            l,c=nd.label(out[i]>0,np.ones((3,3)))
            for q in range(1,c+1):
                if (l==q).sum()<60 and c>1:out[i][l==q]=0
        out[170][(yy>79)&(out[170]>110)]=42;out[178]=put(out[177],1,0,-9)
    VG_=1+1.5*np.clip((R-38)/7.5,0,1)**1.5                                                # у края ночной кадр затемнён: возвращаем яркость
    def shape_(fr,box,t=24,mn=20,mir=True,bl=.9):
        # форма из ночных кадров, общая для клипа; руки зеркальные, поэтому левую и правую усредняем — шум фона уходит
        d_=np.mean([np.minimum(L[i],110) for i in fr],0)*VG_;d_=np.where(box&inside_,d_,0);d_=(d_+d_[:,::-1].copy()[:,np.arange(112)])/2 if mir else d_
        q=comps((nd.gaussian_filter(d_,bl)>t)&box&inside_,mn)
        if mir:                                                                           # рука уходит за край глазка — доводим до него
            q=nd.binary_closing(np.pad(q,4),np.ones((5,3)))[4:-4,4:-4]
            for y in range(112):
                a_,b_=np.where(q[y,:40])[0],np.where(q[y,72:])[0]
                if len(a_):q[y,:a_[-1]]=True
                if len(b_):q[y,72+b_[0]:]=True
        return nd.binary_fill_holes(q&inside_)
    def copy_(i,box,m,g_=1.5,add=20):
        # пиксели из ночного кадра как есть, только светлее
        o=out[i];m=m&inside_;p_=[L[i][q::3][m[q::3]].mean() if m[q::3].any() else 99 for q in range(3)];l_=np.where(yy%3==int(np.argmin(p_)),L[i]/.72,L[i])*VG_
        w_=(m&(l_>12)).astype(float);sm_=nd.gaussian_filter(l_*w_,1.6)/np.maximum(nd.gaussian_filter(w_,1.6),1e-3);l_=np.where((l_<.5*sm_)&(R>42.5),sm_*.75,np.maximum(l_,.3*sm_));l_=.72*l_+.28*sm_
        o[m]=np.clip(add+l_*g_,30,170)[m];e=nd.binary_dilation(m)&~m&inside_&(o==0);o[e]=12
    if k=='listener':
        b_=((xx<20)|(xx>91))&(yy>51)&(yy<68);m_=shape_(range(44,130,7),b_,23,8,True,.7)
        for i in range(41,134):copy_(i,b_,m_,1.45,24)
        out[183]=out[42]
    if k=='post':
        b_=(xx<36)&(yy>80);m_=shape_(range(44,84,5),b_,45,12,False,.5)
        for i in range(41,86):copy_(i,b_,m_,1.05,20)
        out[187]=out[42]
    if k=='salesman':SM_H=shape_(range(90,130,5),((xx<28)|(xx>83))&(yy>27)&(yy<64),21,30)
    if k=='salesman':
        fl_=lum(F)
        def own(i,t=11):
            # что в кадре принадлежит ему: ночной кадр минус пустой лес
            return nd.gaussian_filter(np.clip(np.minimum(L[i],80)-fl_,-40,60),.8)>t
        def tone(i,k_=1.):
            l_=L[i];v=np.maximum(l_,.5*(np.roll(l_,1,0)+np.roll(l_,-1,0)));return np.clip(v*k_,30,185)
        for i in range(44,152):
            o=out[i];q=own(i)
            (x0_,y0_),(x1_,y1_)=((49,16),(51,29)) if i<88 else ((46.5,12),(49.5,24)) if i<132 else ((43,11),(45.5,18))
            p_=np.abs(xx-(x0_+(x1_-x0_)*(yy-y0_)/(y1_-y0_)))<=1.05;f=p_&(yy>=y0_)&(yy<y1_)&(o>0)&(o<70);o[f]=np.where(xx[f]>x0_+(x1_-x0_)*(yy[f]-y0_)/(y1_-y0_)+.4,104,146)   # перо на шляпе
            if i<88:
                m=nd.binary_opening(own(i,13)&(xx>73)&(xx<93)&(yy>80)&inside_,np.ones((2,2)));o[m]=np.clip(tone(i,1.5),60,120)[m];e=nd.binary_dilation(m)&~m&inside_&(yy>78)&(xx>72);o[e]=9
            elif i<132:                                              # ладони по обе стороны головы
                o[(xx>79)&(yy>30)&(yy<66)&(o>0)&~nd.binary_opening(o>0,np.ones((11,11)))]=0
                copy_(i,((xx<28)|(xx>83))&(yy>27)&(yy<64)&~((o>40)&(xx>27)&(xx<84)),SM_H)
            else:                                                    # своя нижняя челюсть и свои зубы, ничего дорисованного
                a_1=((xx-58)/36.)**2+((yy-70)/32.)**2<1;low=(yy>70)&inside_
                sk=low&nd.binary_opening(own(i,15),np.ones((2,2)))&(xx>27)&(xx<93);lf=np.maximum.accumulate(sk&(xx<50),1);rt=np.maximum.accumulate((sk&(xx>66))[:,::-1],1)[:,::-1];un=np.maximum.accumulate((o>62)&(yy<92),0);both=(lf.any(1)&rt.any(1))[:,None];hole=low&a_1&~sk&~(o>62)&un&(np.where(both,lf&rt,False));o[hole]=7
                g_=sk&~(o>62);o[g_]=np.clip(tone(i),34,185)[g_];e=nd.binary_dilation(sk|hole)&~(sk|hole)&(o<62)&low;o[e]=9
        def wide(S0):
            # плечо, которое в кадре срезал край глазка: дорисовать, чтобы при сдвиге не было дуги
            W_=np.zeros((112,170),np.uint8);W_[:,58:]=S0;E=[np.where(S0[y]>0)[0] for y in range(112)];ys=[y for y in range(64,104) if len(E[y]) and R[y,E[y][0]]>41]
            yT=ys[0]-3;xe=min(E[y][0] for y in ys)
            for y in range(yT,112):
                a=int(xe-14*min(1,((y-yT)/26.))**.5);row=np.where(W_[y]>0)[0];b=row[0] if len(row) and y<104 else 170
                W_[y,58+a:b]=np.where((np.arange(58+a,b)+y)%2,24,20) if b>58+a else W_[y,58+a:b]
                if y>=yT:W_[y,58+a]=8
            return W_
        def slide(W_,d):
            X=xx-d+58;ok=(X>=0)&(X<170);return np.where(inside_&ok,W_[yy.astype(int),np.clip(X,0,169).astype(int)],0).astype(np.uint8)
        S_=out[44].copy();w4,w1,w2=wide(S_),wide(out[119]),wide(out[150]);sl=[where_(S_,out[i],range(0,80,1),(0,))[0] for i in range(33,44)];sl=np.minimum.accumulate(sl)
        for i,d in zip(range(33,44),sl):out[i]=slide(w4,int(d))
        for src,fr in((119,range(152,161)),(150,range(165,175))):
            m_=len(fr)
            for z,i in enumerate(fr):out[i]=slide(w1 if src==119 else w2,int(round(112*((z+1)/m_)**1.7)))
    if k=='listener':
        out[183]=out[41]
        for i in range(42,171):                                      # раскрытый рот и дыры ушей — чёрные, как ночью
            o=out[i];l_,c_=nd.label(nd.binary_opening((L[i]<9)&inside_,np.ones((3,3))))
            hd=nd.binary_erosion(o>26,np.ones((3,3)),iterations=1)|(nd.binary_fill_holes(o>26)&(o>0))
            for q in range(1,c_+1):
                m=l_==q
                if m.sum()>=14 and R[m].max()<44.5 and (hd&m).sum()>.8*m.sum() and yy[m].max()<98:o[m]=7
        for i in range(134,171):                                     # вблизи уши у самого края: кожа вокруг дыры и сама дыра
            o=out[i]
            for cx,cy,rx,ry in((24,42.5,6.2,10.4),(87,51.3,6.8,5.6),(87,31,6,5.4)):
                e=lambda k_:((xx-cx)/(rx+k_))**2+((yy-cy)/(ry+k_))**2<1
                sk=e(5)&(o<74)&(o>0)&(R<46);o[sk]=np.clip(58+L[i][sk]*.5-14*np.clip((R[sk]-38)/8,0,1),40,96)
                hl=e(1)&(L[i]<11);hl=nd.binary_opening(hl,np.ones((2,2)));o[hl&(o>0)]=7;rg=nd.binary_dilation(hl)&~hl&(o>0);o[rg]=np.minimum(o[rg],44)
        for i in range(134,171):
            o=out[i];md=nd.median_filter(o,(7,3));m=(o>150)&(yy>25)&(yy<92)&((xx<27)|(xx>88))&(o>md.astype(int)+35)&(md>0);o[m]=md[m]
    if k=='mama':
        despur(range(43,58));out[52]=out[51]=out[53]=out[55]
        for i in(171,183,194,198,201,202,206):
            e=((xx-57)/15.)**2+((yy-75)/11.)**2;o=out[i];o[(e<1)&(o<100)]=6
    if k in('coin','cloak'):
        for i in range(24,n):
            if k=='cloak' and not(130<=i<170 or 183<=i<195):continue
            o=out[i];br=o>70;m=br&~nd.binary_opening(br,np.ones((3,1)))&(yy>72)&(np.abs(xx-56)>(12 if k=='cloak' else 20));o[m]=20
            if k=='cloak':
                g_=nd.binary_closing(o>0,np.ones((5,1)))&(o==0)&(yy>66)&inside_;o[g_]=20
                md=nd.median_filter(o,(7,1));m=(yy>66)&(np.abs(xx-56)>9)&(o>md.astype(int)+22);o[m]=md[m]
                md=nd.median_filter(o,(5,5));m=((yy<20)|(yy>86))&(o>md.astype(int)+28);o[m]=md[m]
    if k=='curly':
        despur(range(24,62))
    if k=='judge':
        despur(range(66,143),30,64)
        for i in(17,18,19,20,21,143,144,145,146):o=out[i];o[(o>0)&(o<16)&(xx>80)&(yy>32)&(yy<60)]=0
        # без шума: строки и точки ночного экрана сглажены, чёткие черты (глаза, рот, зубы, нос) оставлены; шляпа — складки с ночной
        GS=nd.gaussian_filter
        for i in range(17,147):
            l_=np.array(L[i],float);o=out[i].astype(float)
            if o.max()<13:continue
            fc=comps((GS(l_,(1.7,1.1))>46)&inside_&(yy>31),300);fc=nd.binary_opening(nd.binary_closing(np.pad(fc,6),np.ones((5,5)),iterations=2)[6:-6,6:-6],np.ones((3,3)));fc=nd.binary_fill_holes(fc)&inside_&(o>0)
            fb=fc&(l_>36)&~nd.binary_dilation(fc&(l_<26));rw=np.array([l_[y][fb[y]].mean() if fb[y].sum()>8 else 0 for y in range(112)]);k_=rw>0;tg=GS(rw,1.8)/np.maximum(GS(k_.astype(float),1.8),.05);l0=l_.copy()
            l_=np.where(fc&k_[:,None],l_*np.clip(tg/np.maximum(rw,1),.6,1.6)[:,None],l_)                    # строки экрана выровнены по яркости
            loc=GS(l_*fc,(2.6,2.6))/np.maximum(GS(fc.astype(float),(2.6,2.6)),.05)
            DK_=fc&(l0<np.where(yy<50,np.minimum(.66*loc,47),np.maximum(np.minimum(.5*loc,34),14)))&(yy<80)&~((yy<41)&(np.abs(xx-57)<6));lb,nn=nd.label(DK_,np.ones((3,3)));sz=np.bincount(lb.ravel());DK_&=sz[lb]>=6
            EY_=fc&(l0>150)&(yy<50)&nd.binary_dilation(DK_,iterations=2)
            w=(fc&~DK_&~EY_).astype(float);sm_=GS(l_*w,(.75,1.15))/np.maximum(GS(w,(.75,1.15)),.02);sm_=tg.max()*(sm_/tg.max())**1.12
            q=(fc&~DK_&~EY_);g_=104/max(np.median(sm_[q&(yy>52)]),40);f=np.where(DK_,np.minimum(l0*.7,22),np.where(EY_,178,np.clip(sm_*g_,30,150)))
            h=(o>0)&~fc&(yy<44);w=h.astype(float);hs=GS(l_*w,(1.2,.8))/np.maximum(GS(w,(1.2,.8)),.02)
            r=np.where(fc,f,np.where(h,17+.85*hs,o));e=h&nd.binary_dilation(o==0);r[e]=np.minimum(r[e],22)
            if i==22:HT=np.where(h,r,0);LT=GS(l0,.8)
            if 131<=i<142:                                                                              # кивок: шляпа целиком съезжает на глаза
                lg=GS(l0,.8);T=LT[12:36,34:82]-LT[12:36,34:82].mean();cc=[]
                for d in range(0,24):S=lg[12+d:36+d,34:82];S=S-S.mean();cc.append((S*T).sum()/np.sqrt((S*S).sum()*(T*T).sum()))
                d=int(np.argmax(cc));print('кивок',i,d,round(max(cc),2));r=np.where(h&(yy<44),0,r);m=np.zeros_like(HT);m[d:]=HT[:112-d] if d else HT
                r=np.where(fc|(yy>=44),r,0);r=np.where(m>0,m,r);r=np.where((l0>150)&(yy>42)&(yy<52),178,r)
            out[i]=np.where(inside_,r,0).clip(0,178).astype(np.uint8)
        for i in list(range(17,22))+list(range(143,147)):out[i]=out[22]
    if k=='skips':
        for a,b in((67,68),(74,75),(81,80),(89,90)):out[a]=out[b]
        for i in range(14,103):
            o=out[i];o[(o<22)&(xx<48)&(yy<48)&nd.binary_dilation(o==0,iterations=6)]=0;m=(o>0)&~nd.binary_opening(o>0,np.ones((4,4)))&(xx>74)&(yy<52);o[m]=0
        # в прыжке клинья между гривой и плечами — просвет, а не чернота
        for i in range(66,97):
            o=out[i];q=(o>0)&(o<20)&((xx<34)|(xx>78)|(xx>68)&(yy<34)|(xx>74)&(yy<54))&(yy<80);lb,q_=nd.label(q|(o==0));z=np.isin(lb,np.unique(lb[(o==0)&inside_&(yy<60)]))&q;z&=comps(q,3);o[z]=0
        import importlib.util as U2
        q_=U2.spec_from_file_location('skips',next(p for p in(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../skips.py'),'/home/claude/site/tools/peep/skips.py') if os.path.exists(p)));SK=U2.module_from_spec(q_);q_.loader.exec_module(SK)
        D0=out[40].copy();out[1]=out[2]=0
        for i,(s_,st,d_) in SK.path().items():out[i]=np.where(inside_,SK.place(SK.master(D0,st),s_,56,58+4*s_),0).clip(0,178).astype(np.uint8)
        out[111]=0
    if k=='krikun':zoom(17,range(3,17),106,.5);zoom(117,range(119,126),106)
    if k=='jug':
        # Бледный: лицо на груди. Сверху шея, по бокам руки, снизу торс и ноги — тело уходит за край глазка, а не обрывается
        TP=[(49,-90),(49,15),(46.5,19),(40,22),(31,25.5),(22,29),(20,40),(21,60),(23,75),(28,89),(32,100),(34,114),(34,130),(37,200),(40,258),(35,264),(35,268),(51,268),(51.5,200),(52,138),(60,138),(60.5,200),(61,268),(76,268),(76,264),(71,258),(75,200),(78,130),(77,112),(79,96),(83,82),(88,70),(91,60),(92,40),(91,31),(84,28),(77,24.5),(70,21),(66.5,16),(66,-90)]
        AL_=[(26,27.5),(18,31),(11,38),(6,50),(3,70),(1,110),(0,160),(3,176),(10,176),(13,160),(15,112),(18,84),(21.5,66),(23,48)];AR_=[(88,29.5),(95,33.5),(102,42),(106,56),(108,74),(109,110),(110,160),(107,176),(100,176),(98,160),(97.5,112),(96,82),(93,68),(91,58),(90,46)]
        YB,XB=np.mgrid[-14:286,-20:132]
        def pb(p,sc=1):
            i_=Image.new('L',(152,300));ImageDraw.Draw(i_).polygon([(x+20,y+14) for x,y in p],fill=255);return np.array(i_)>0
        TB,LB_,RB=pb(TP),pb(AL_),pb(AR_)
        def dsc(i):
            l_=L[i]*np.minimum(VG_,2.2);p_=[l_[q::3][10:26].mean() for q in range(3)];return np.where(yy%3==int(np.argmin(p_)),np.minimum(l_/.72,165),l_)
        def tn(l_):
            B_=nd.gaussian_filter(np.minimum(l_,162),4);b_=nd.gaussian_filter(l_,1.);k_=np.clip((B_-45)/45,0,1);q=b_*(1-k_)+l_*k_;return np.clip((40+.68*B_)*np.clip(q/np.maximum(B_,8),0,1.2)**(.45+.75*k_),8,166)
        def body(i):
            # полная фигура в масштабе 1: в глазке — пиксели ночного кадра, дальше продолжение той же кожи
            V_=np.zeros((300,152));al=TB|LB_|RB
            for m,ed in((TB,0),(LB_,1),(RB,2)):
                c_=np.cumsum(m,1);w_=np.maximum(m.sum(1,keepdims=True),1);t=c_/w_;yb=np.clip((YB-60)/200.,0,1);v=(118 if ed<2 else 96)-46*np.abs(t-.35)**1.3*1.6-18*yb;V_[m]=v[m]
            l_=dsc(i);g=tn(l_);sub_=V_[14:126,20:132];mm=al[14:126,20:132];hl=nd.binary_opening((L[i]<9)&(R<38)&(yy>38)&(xx<86)&(xx>25),np.ones((2,2)));k_=np.clip((40.5-R)/9,0,1)*np.clip((94-yy)/14,0,1);k_=np.where(hl,1,k_);r_=np.where(hl,7,g)*k_+sub_*(1-k_);V_[14:126,20:132]=np.where(mm,r_,0)
            for p in([(24.5,45),(22.5,54),(21.8,63),(22.4,70)],[(90.4,43),(91.2,52),(91.8,60)]):                       # складка между рукой и торсом, как на рисунке
                i_=Image.new('L',(152,300));ImageDraw.Draw(i_).line([(x+20,y+14) for x,y in p],fill=255,width=1);q=np.array(i_)>0;V_[q]=np.minimum(V_[q],50)
            return np.where(al,np.clip(V_,7,170),0)
        def lay(V_,z,ay,xc=56,uy=None,ux=56):
            uy=ay if uy is None else uy;X=np.round((xx-xc)/z+ux).astype(int)+20;Y=np.round((yy-ay)/z+uy).astype(int)+14;ok=(X>=0)&(X<152)&(Y>=0)&(Y<300);o=np.where(ok,V_[np.clip(Y,0,299),np.clip(X,0,151)],0)
            o=np.where(o>20,np.clip(o+13*BAY,22,166),o);e=nd.binary_dilation(o>0)&(o==0);o[e]=12;return np.where(inside_,o,0).astype(np.uint8)
        def shp(z):                                                                         # маска фигуры для кадра, где она стоит
            X=np.round((xx-56)/z+56).astype(int)+20;Y=np.round((yy-54)/z+54).astype(int)+14;return (TB|LB_|RB)[np.clip(Y,0,299),np.clip(X,0,151)]
        c0=clips(k);T0=lambda q:min(1,max(0,(q-2)/16)) if q<21 else (24-q)/3.5
        for i in list(range(46,122))+[135,136]:
            if i>133:z=1.
            elif i<54:z=1+.055*(54-i)
            elif i<86:z=1+.022*np.sin((i-54)*2*np.pi/32)
            elif i<98:z=1.
            else:z=1+.2*T0(i-98)
            if i>=n or c0.get('leave',(0,0))[0]<=i<c0.get('leave',(0,0))[1]:continue
            m=shp(z);l_=dsc(i);g=tn(l_);good=m&((nd.gaussian_filter(l_,1.)>17)|(nd.gaussian_filter(L[i],3)>30))&(R<45.5);w=nd.gaussian_filter(good.astype(float),2.2);ex=nd.gaussian_filter(np.where(good,g,0),2.2)/np.maximum(w,1e-3)
            o=np.where(good,g,np.maximum(ex,46));hl=nd.binary_opening((L[i]<9)&(R<41)&(yy>38)&(xx<85+7*(z-1)*5)&(xx>25-7*(z-1)*5),np.ones((2,2)));o[hl&(i>=54)&(i<122)]=7;o=np.where(m,np.clip(o,7,170),0)
            for p in([(24.5,45),(22.5,54),(21.8,63),(22.4,70)],[(90.4,43),(91.2,52),(91.8,60)]):
                i_=Image.new('L',(112,112));ImageDraw.Draw(i_).line([(56+(x-56)*z,54+(y-54)*z) for x,y in p],fill=255,width=1);q=np.array(i_)>0;o[q&m]=np.minimum(o[q&m],50)
            e=nd.binary_dilation(m)&~m;o[e]=12;out[i]=np.where(inside_,o,0).astype(np.uint8)
        a0,b0=c0['leave'];FB=body(98);m_=11
        for i in range(a0,b0):
            q=i-a0
            if q>m_:out[i]=0;continue
            z=1-.66*(q/m_)**.85;fb=FB.copy()
            if q:
                dk=(FB>0)&(FB<30);pt=(XB>28)&(XB<84)&(YB>38)&(YB<80);fb=np.where(FB>0,nd.gaussian_filter(np.where(FB>0,np.maximum(FB,60),70),.9 if z>.7 else 1.6),0);dk=dk&pt
                if z<.8:dk=nd.binary_dilation(dk,np.ones((2,2)))
                fb=np.where(dk&(FB>0),7,fb)
            out[i]=lay(fb,z,12)
        S1,S2=out[a0+m_-1].copy(),out[a0+m_].copy();out[a0+m_-1]=np.where(BAY<.75,S1,0);out[a0+m_]=np.where(BAY<.4,S2,0)
        # приход: длинные ноги проходят мимо — ровные столбы, без рваных краёв
        # издалека он так высок, что верх всегда за краем: видны длинный торс, руки вдоль тела и ноги
        LG=np.zeros((300,152));LN=np.zeros((300,152))
        LT=[(34,-90),(34,-22),(37,50),(40,108),(35,114),(35,118),(50,118),(51,50),(51.5,-12),(60,-12),(60.5,50),(61.5,118),(76,118),(76,114),(71,108),(75,50),(78,-22),(78,-90)]
        for p,b_ in(([(22,-90),(21,-20),(23,24),(25,27),(31,27),(33,20),(32.5,-20),(33,-90)],112),([(79,-90),(79.5,-20),(79,20),(81,27),(87,27),(89,24),(91,-20),(90,-90)],92),(LT,114)):
            m=pb([(x,y+60) for x,y in p]);c_=np.cumsum(m,1);t=c_/np.maximum(m.sum(1,keepdims=True),1);e=nd.binary_dilation(m)&~m;LG[e]=12;LG[m]=(b_-60*np.abs(t-.35)**1.3)[m]
            if p is LT:LN[e]=12;LN[m]=LG[m]
        def lay2(z,xc,yc,LG=LG):
            X=np.round((xx-xc)/z+55.5).astype(int)+20;Y=np.clip(np.round((yy-yc)/z-12).astype(int)+74,16,299);ok=(X>=0)&(X<152);o=np.where(ok,LG[Y,np.clip(X,0,151)],0);o=np.where((yy-yc)/z-12>118.5,0,o);m=o>20;o=np.where(m,np.clip(o+13*BAY,22,150),0);e=nd.binary_dilation(m)&~m;o[e]=12;return np.where(inside_,o,0).astype(np.uint8)
        W_=[lay2(.235,30,68),lay2(.41,71,51),lay2(.64,45,22),lay2(.98,55.5,-4,LN)]
        for i in range(5,42):
            fm=(lum(F)>14)&inside_;d_=L[i]-lum(F)*np.median(L[i][fm]/lum(F)[fm]);q=nd.gaussian_filter(np.clip(d_,-30,60),(3.5,.8))>7;q=comps(q&inside_,40)
            if L[i][inside_].max()<14:continue
            if q.sum()<60:
                if out[i].max()>12:out[i]=0
                continue
            out[i]=max(W_,key=lambda w:((w>12)&q).sum()/((w>12)|q).sum())
    if k=='hun':
        # волосы: чёрные, над лбом между залысинами и по бокам до ушей — ночью сливаются с лесом
        HR=poly([(36,56),(34,49),(34,42),(34,33),(37,25),(42,19),(49,15),(55,14),(64,14),(75,18),(81,24),(85,32),(86,41),(84,49),(80,55),(76,58)],lambda x,y:(x,y))
        for i in range(n):
            if out[i].max()<13:continue
            l_=np.array(L[i],float);w_=np.where(((l_>70)&(xx>40)&(xx<56)&(yy>18)&(yy<34)).any(1))[0];d_=int(np.clip(w_[0]-25,0,1)) if len(w_) else 0
            h_=np.roll(HR,d_,0)&inside_;o=out[i].astype(float);m=h_&(o==0);v=np.full((112,112),12.)
            sk=h_|(o>0);v=np.where(m&~nd.binary_erosion(sk,iterations=3),17,v);v=np.where(m&~nd.binary_erosion(sk),24,v);o=np.where(m,v,o);out[i]=np.where(inside_,o,0).astype(np.uint8)
            np.save(f'/tmp/hn-{i}.npy',m)
            if i==30:np.save('/tmp/hn-face.npy',(o>0)&~m)
    if k=='orga':
        # четыре глаза: два боковых стоят по краям головы, ночью почти сливаются с лесом
        for i in range(14,74):
            l_=np.array(L[i],float);c_=np.where((l_[12:40,53:58]>75).any(1))[0]
            if not len(c_) or out[i].max()<13:continue
            d_=c_[0]+12-22;o=out[i].astype(float)
            for ex,ey,rx,ry,an in((40.6,40.,5.9,8.6,.2),(72.6,43.6,5.4,8.8,-.08)):
                X_=(xx-ex)*np.cos(an)+(yy-ey-d_)*np.sin(an);Y_=-(xx-ex)*np.sin(an)+(yy-ey-d_)*np.cos(an);e_=(X_/rx)**2+(Y_/ry)**2;m=e_<=1
                br=l_>62;o=np.where(m&~br,np.where((e_>.55)&(X_<0),26,11),o);lf=ex<56;vx,vy=(-2.6,0) if i in(30,31,32,57,58,61) else (2.4,0) if i in(34,35,36,59,60,62) else (0,-2.4) if i in(63,64) else (0,0)
                if not(i in(53,54,55,56) or i==(42 if lf else 43)):                             # блик: куда смотрит; при моргании гаснет, как ночью
                    u_=xx-(41.2 if lf else 70.9)-vx-(0 if lf else .8);w_=yy-(37.2 if lf else 40.2)-d_-vy;u_=u_+(.42 if lf else -.42)*w_
                    o=np.where(m&((u_/1.35)**2+(w_/2.6)**2<=1),168,o)
            ad=(o==0)&inside_&(R<45)&(xx<33)&(xx>15)&(yy>50+d_)&(yy<60+d_)&(l_>30)&(l_>lum(F)+7);ad=comps(ad|((o>0)&(yy>40)),40)&(o==0);ad&=comps(ad,5);o=np.where(ad,18+.93*l_,o)
            nk=poly([(73,55),(84,58),(78,64),(72,71),(63,83),(59,82),(69,64)],lambda x,y:(x,y+d_))&(o==0)&inside_;o=np.where(nk,np.where(l_>34,18+.93*l_,18),o)            # правая сторона шеи без дырок
            #   # плечо и рука той же толщины, что ночью
            gp=(xx>18)&(xx<30)&(yy>46+d_)&(yy<56+d_)&(o==0)&(nd.gaussian_filter((o>0).astype(float),1.)>.55);o[gp]=24
            z=(o==0)&inside_;z&=~comps(z,24);o[z]=20
            out[i]=np.where(inside_,o,0).clip(0,178).astype(np.uint8)
    if k=='beast':
        # цилиндр и руки — по ночной: слева чёрное, справа серое, блик посередине, светлая кромка полей; руки тёмные со светом сверху, правая согнута вниз
        for i in range(8,131):
            l_=np.array(L[i],float);m=comps(nd.gaussian_filter(l_,.4)>54,60)&inside_&(R<45)
            if not m.any():continue
            lb,q_=nd.label(m);c_=np.bincount(lb.ravel());c_[0]=0;m=lb==c_.argmax();ys=np.where(m.any(1))[0];t=ys[0];b_=np.where(m.any(0))[0];h_=ys[-1]-t
            tx=np.where(m[t:t+3].any(0))[0].mean();cx=53. if 14<i<106 or i>118 else np.round(tx-1.5);sc=np.clip(h_/44,.7,1) if i<14 else 1.
            wr=1. if i<14 else np.clip((b_[-1]-b_[0]+1)/46,.12,1);fl=-1 if i in(108,109,114,115,116,117) else 1;up=dict(zip(range(99,105),(1,3,4,4,3,1))).get(i,0)
            if i in(113,118):cx,t=55.,36
            elif 106<i<119:cx=np.round((b_[0]+b_[-1])/2)-(2 if wr>.6 and fl>0 else 0)
            kp=nd.binary_fill_holes(nd.binary_closing(np.pad(m,3),np.ones((3,3)),iterations=2)[3:-3,3:-3])|(nd.binary_dilation(m,iterations=3)&(nd.gaussian_filter(l_,.5)>34)&(yy>t+30));o=np.where(kp,out[i],0).astype(float)
            aw=wr*sc*fl;ar=np.zeros((112,112))
            for P_ in(((-10,21),(-19,25),(-25,21),(-33,19)),((12,17),(26,16),(28,23))):
                for (x0,y0),(x1,y1) in zip(P_,P_[1:]):
                    for u in np.linspace(0,1,40):
                        x=int(round(cx+aw*(x0+(x1-x0)*u)));y=int(round(t+sc*(y0+(y1-y0)*u)))
                        if 0<x<110 and 1<y<109:
                            st=abs(x1-x0)<4
                            for dx_,dy_,v in(((0,0,34),(-fl,0,58),(fl,0,14)) if st else ((0,-1,60),(0,0,34),(0,1,13))):
                                if ar[y+dy_,x+dx_]==0 or v==34 or (v>50 and ar[y+dy_,x+dx_]<20):ar[y+dy_,x+dx_]=v
            hx,hy=int(round(cx+aw*28)),int(round(t+sc*24))
            if hx<108 and hy<108 and hx>2:ar[hy-1:hy+3,hx-1:hx+3]=np.maximum(ar[hy-1:hy+3,hx-1:hx+3],20);ar[hy-1:hy+2,hx-1:hx+2]=66
            o=np.where((o==0)&(ar>0),ar,o)
            cx+=1 if wr>.6 else 0;hw=max(wr,.42)*sc;c5=max(2,int(round(5*hw)));b8=max(3,int(round(8*hw)));H1=int(round(19*sc));T_=t-up
            for y in range(T_-H1,T_-3):
                if not 0<=y<112:continue
                for q in range(-c5,c5+1):
                    x=int(cx)+q*fl;hl=0 if y<T_-9 else 1
                    v=12 if q<hl else 72 if q==hl else 18 if q==c5 else 36
                    if y==T_-H1:v=20 if q<0 else 50
                    if 0<=x<112:o[y,x]=v
            for y,vs in((T_-3,(12,34)),(T_-2,(10,24)),(T_-1,(12,16))):
                for q in range(-b8,b8+1):
                    x=int(cx)+q*fl
                    if 0<=x<112 and 0<=y<112:o[y,x]=66 if y==T_-1 and abs(q)<=b8-3 else vs[0 if q<0 else 1]
            out[i]=np.where(inside_,o,0).astype(np.uint8)
        out[7]=put(out[9],1,14,-14)
    if k=='qu':
        # только сам Ку: всё тёмное вокруг крыльев — лес и тени, их не берём
        for i in range(42,176):
            p_=[L[i][q::3][8:32,20:92].mean() for q in range(3)];q0=int(np.argmin(p_));l_=np.where((yy%3==q0)&(min(p_)<.86*np.median(p_)),np.minimum(L[i]/.72,168),L[i]);b_=nd.gaussian_filter(l_,.8);m=(b_>50)&inside_&(R<45.5);m=nd.binary_closing(np.pad(m,3),np.ones((2,2)))[3:-3,3:-3]&inside_
            m=comps(nd.binary_opening(m,np.ones((2,2)))|(m&(l_>75)),24);h_=nd.binary_fill_holes(m)&~m;h_&=~comps(h_,95);m|=h_          # прорези глаз, рот и кольцо у лица — внутри, большие просветы — небо
            t=0 if i<112 or i>=158 else min(1,(i-111)/5.) if i<118 else 1
            for ex_,ey_ in((38.5-7*t,25-1*t),(70.3+5.7*t,25-1*t)):                                            # глаза целиком, и закрытые тоже
                ky=max((-1,0,1,2),key=lambda b:((l_>120)&(np.hypot(xx-ex_,yy-ey_-b)<=3.5+.8*t)).sum()-.4*abs(b));m|=np.hypot(xx-ex_,yy-ey_-ky)<=3.6+1.0*t
            sl=(xx>46-t)&(xx<66+t)&(yy>28)&(yy<46+2*t)&(L[i]<10)&(((((xx-50.8)/(3.6+.6*t))**2+((yy-36-t)/7.6)**2)<=1)|((((xx-60.3-1.2*t)/(3.6+.6*t))**2+((yy-36-t)/7.6)**2)<=1));m|=sl                      # глазницы — чёрные прорези, не небо
            lv=np.where(l_>12,np.maximum(l_,.55*b_+.45*l_),l_);o=np.where(m,np.clip(np.where(l_<12,np.where(b_<30,7,np.maximum(.7*b_,20)),18+.93*lv),6,178),0)
            e=nd.binary_dilation(m)&~m;o[e]=12;out[i]=np.where(inside_,o,0).astype(np.uint8)
        S_=out[42].copy();h=[where_(S_,out[i],(0,),range(-104,4))[1] for i in range(12,23)];h=np.minimum(np.maximum.accumulate(h),0)
        for i,d in zip(range(12,23),h):out[i]=put(S_,1,0,int(d))
        for i in range(23,42):out[i]=S_.copy()
        for src,fr in((175,range(176,186)),(157,range(190,200))):
            S_=out[src].copy();h=[where_(S_,out[i],(0,),range(-104,4))[1] for i in fr];h=np.minimum(np.minimum.accumulate(h),0)
            for i,d in zip(fr,h):out[i]=put(S_,1,0,int(d))
        out[204]=out[205]=out[42]
        for i in list(range(186,190))+list(range(200,204)):out[i]=0
    if k=='guide':
        # лысая голова-шар: пиксели ночного кадра, светлее; тень на макушке остаётся тенью, а не волосами
        HP=[(15,50),(16.5,38),(21,28),(29,19),(39,14),(50,12),(61,13),(70,17),(78,24),(84,34),(87,46),(87.5,58),(86,66),(76,74),(69,80),(64,87),(60,93),(55,96.5),(47,95.5),(36,91),(28,87),(22,78),(17,66),(15.3,58)]
        BP=[(64,86),(70,79),(79,72),(88,64),(93,74),(97,80),(103,92),(105,125),(6,125),(12,104),(27,93),(37,90)]
        PP=[(90.6,28),(92.4,28),(93.6,62),(90.8,62)];ref=np.minimum(L[42]*VG_,110);cr=poly(HP,lambda x,y:(x,y))&(R<44)
        def trk(i,X,Y):
            b=(9e9,0,0);t_=np.minimum(L[i]*VG_,110)
            for dx in X:
                for dy in Y:
                    m=np.roll(np.roll(cr,dy,0),dx,1)&(R<44)
                    if dx<0:m[:,112+dx:]=False
                    if m.sum()<120:continue
                    r_=np.roll(np.roll(ref,dy,0),dx,1);a_,b_=t_[m],r_[m];v=np.abs(a_/max(a_.mean(),1)-b_/max(b_.mean(),1)).mean()+.0004*abs(dx)
                    if v<b[0]:b=(v,dx,dy)
            return b[1:]
        def tone_(l_,add=44,g_=.64):
            # тени подняты, а черты (зрачки, рот, ноздри) остаются тёмными
            B_=nd.gaussian_filter(np.minimum(l_,162),4);b_=nd.gaussian_filter(l_,1.);k_=np.clip((B_-45)/45,0,1);q=b_*(1-k_)+l_*k_;v=(add+g_*B_)*np.clip(q/np.maximum(B_,8),.0,1.22)**(.45+.75*k_);v=np.where((l_>150)&(B_<150),v+22,v);return np.clip(v,8,170)
        def desc(i,vg=True):
            l_=L[i]*(np.minimum(VG_,2.1) if vg else 1);p_=[l_[q::3][10:26].mean() for q in range(3)];return np.where(yy%3==int(np.argmin(p_)),np.minimum(l_/.72,168),l_)
        def skin(i,add=44,g_=.64):
            return np.maximum(tone_(desc(i),add,g_),6)
        def man(i,dx,dy,hp=HP,hand=True):
            f=lambda x,y:(x+dx,y+dy);o=np.zeros((112,112));H1=poly(hp,f);B1=poly(BP,f)&~H1;v=cloth('guide',B1|H1,54+dx,H1);o[B1]=np.clip(v,14,30)[B1];e=nd.binary_dilation(H1|B1)&~(H1|B1);o[e]=12
            if hand:
                P0=(np.abs(xx-91.5-dx)<1.1)&(yy<64+dy);e=(np.abs(xx-91.5-dx)<2.1)&(yy<64+dy)&~P0&~H1;o[e]=14;o[P0]=np.where(xx<92+dx,112,78)[P0]   # древко флага: из кулака вверх за край глазка
                P1=((xx-92-dx)/5.)**2+((yy-68-dy)/7.6)**2<1;e=nd.binary_dilation(P1)&~P1&~H1;o[e]=12;l_=desc(i);l_=np.where(l_<.45*nd.gaussian_filter(l_,1.5),nd.gaussian_filter(l_,1.),l_);o[P1]=np.clip(20+.95*(.6*l_+.4*nd.gaussian_filter(l_,.8)),44,160)[P1]
            sk=skin(i);o[H1]=sk[H1];e=H1&~nd.binary_erosion(H1,np.ones((3,3)));o[e]=np.minimum(o[e],62);e=nd.binary_dilation(H1)&~H1;o[e]=12
            out[i]=np.where(inside_,o,0).astype(np.uint8)
        px_=0
        for i in list(range(39,127))+list(range(175,184))+[201,202]:
            if i<86 or i>200:d_=trk(i,(0,),range(0,9) if i<42 else range(-1,3))
            elif i<127:d_=trk(i,range(-12,1),range(-1,3))
            else:d_=trk(i,range(max(px_-22,-86),px_+1),range(-2,4));px_=d_[0]
            if i==126:px_=d_[0]
            man(i,*d_)
        # свет погас: ночью в этих кадрах нет леса, только темнота и глаза группы — так же и днём
        for i in range(127,175):
            l_=desc(i,False);hd=((xx-54)/33.)**2+((yy-58)/38.)**2<1;hm=nd.binary_fill_holes(nd.binary_opening(nd.gaussian_filter(l_,1.)>20,np.ones((7,7))))&hd;v=np.where(l_>26,l_*1.08,np.where(l_>9,l_*1.1,8));v=np.where(hm,tone_(np.where(hm,l_,nd.gaussian_filter(np.where(hm,l_,0),3)/np.maximum(nd.gaussian_filter(hm.astype(float),3),.05)),34,.72),v);v=np.where((l_>100)&hm&~nd.binary_erosion(hm,iterations=6),np.maximum(v,l_*1.08),v)
            out[i]=np.where(inside_,np.clip(v,8,178),0).astype(np.uint8)
        H8=[(13.5,52),(15,40),(20,29),(28,20),(38,14),(50,11.5),(62,12.5),(73,17),(82,25),(89,36),(92.5,48),(92.5,60),(89,70),(82,79),(74,87),(64,95),(54,97.5),(44,96),(33,90),(24,81),(17,69),(14,60)]
        man(188,0,0,H8,False);o=out[188];e=(yy>62)&(yy<88)&(xx>14)&(xx<80);md=nd.percentile_filter(o,75,13);m=e&(o<150)&(o>0)&(((xx-47)/36.)**2+((yy-74)/15.)**2<1);o[m]=md[m]
        yl=77-8*((xx-47)/27.)**2;o[(np.abs(yy-yl)<1.1)&(xx>19)&(xx<75)]=10
    if k=='long':
        # шея сверху, как на исходнике (кадры 24-32: блик по левому краю и серая ткань 9 точек шириной), во всех кадрах, где видна макушка
        yi=np.where(inside_[:,55])[0][0]
        crown=lambda o:(lambda r:int(r[0]) if len(r) else 0)(np.where((o>0).sum(1)>5)[0])
        W0={i:(11 if 83<=i<131 or 183<=i<188 else 10 if 81<=i<83 else 9) for i in range(n)}
        want=lambda i:18 if 29<=i<81 or i>=207 else 18 if 81<=i<131 else {131:16,132:14,171:18,172:16,173:14,183:18,184:17,185:15}.get(i,0)
        for i in range(20,n):
            o=out[i];r0=crown(o)
            if not r0:continue
            if r0<want(i):o=put(o,1,0,want(i)-r0);r0=crown(o)
            if r0>yi and (i<133 or 171<=i<187 or i>=207):
                c=np.where(o[r0+1]>0)[0];cx=int(round(c.mean()))+2;w=W0[i];a=cx-w//2;N=np.zeros((112,112),np.uint8)
                for y in range(yi-6,r0+4):
                    e=3 if y>=r0+1 else 2 if y>=r0 else 1 if y>=r0-2 else 0          # у макушки шире
                    for x in range(a-e,a+w+e):
                        t=(x-a)/(w-1.);v=104-58*max(0,t)+8*BAY[y,x]
                        q=r0-y;f=(q in(3,)and t>.35)or(q in(7,)and t<.7)or(q in(10,)and t>.15)or(q in(15,)and .2<t<.9)or(q in(18,)and t<.55)or(q in(23,)and t>.4)
                        if f:v-=24                                                  # складки кожи, каждая своей длины; едут вместе с головой
                        if y>=r0-1:v-=14
                        N[y,x]=v
                    N[y,a-e]=126 if (r0-y)%7!=3 else 96;N[y,a-e-1]=12;N[y,a+w+e]=12
                m=(N>0)&(o==0)&inside_;o[m]=N[m]
            out[i]=o
    # ---- вдали, в лесу: та же фигура, что рисует ночью far.py, точка в точку, без заливки просветов между рукой и телом ----
    import importlib.util as U_,glob as g_
    q_=U_.spec_from_file_location('far',next(p for p in(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../far.py'),'/home/claude/site/tools/peep/far.py') if os.path.exists(p)));FR=U_.module_from_spec(q_);q_.loader.exec_module(FR)
    def walk(i,h,fe,x0,w):
        o=FR.figure(k,w,h,1);H_,W_=o.shape;a=np.zeros((112,112),int);X0=int(round(x0-W_/2));Y0=int(round(fe-H_))
        for y in range(H_):
            for q in range(W_):
                if o[y,q] and 0<=y+Y0<112 and 0<=q+X0<112:a[y+Y0,q+X0]=o[y,q]
        v=np.array([0,12,34,58,96,165,22])[a];z=(a>0)&((a<3)|(a==6));e=z&((np.roll(a,-1,1)==0)|(np.roll(a,1,0)==0))&((yy-fe+h)/h<.5);v[e]=np.maximum(v,40)[e]
        out[i]=np.where(inside_,v,0)
    if k=='uriel':
        for z,(h,fe) in enumerate(((44,90),(74,104),(118,126))):
            for j in(0,1):walk(8+10*z+j,h,fe,58-z,1.3*z)
    elif k in FR.WALK:
        a_0,b_0=FR.WALK[k];m_=b_0-a_0+1;st=int(m_*(.3 if m_>20 else .15))
        for i in range(a_0,b_0+1):
            W5=k in('cloak','post','listener','quartal','salesman','guide')
            if (i>=FAR[k] or not str(meta[i]).startswith('far')) and not(W5 and 29<=i<=31) or k=='judge' and i>14:continue   # 29–31: как ночью, гость подходит вплотную, без чёрного экрана
            t=max(0,(i-a_0-st)/(m_-1-st))*(.72 if k=='judge' else 1);h,fe=FR.path(t);walk(i,h,fe,61-5*t,0 if i-a_0<st else (i-a_0-st)*1.15)
    if k=='judge':fade(19,range(18,14,-1));fade(146,range(147,159))
    if k=='beast':fade(130,range(131,141))
    if k=='krikun':fade(125,range(126,131))
    if k=='skips':fade(107,range(108,111))
    def down(src,fr,step,sx=0):
        for z,i in enumerate(fr):
            y=(z+1)*step;x=(z+1)*sx;o=np.zeros((112,112),np.uint8);S_=out[src]
            o[y:]=S_[:112-y] if y else S_
            if x:o=np.roll(o,x,1);o[:, x:]=0 if x<0 else o[:,x:]
            out[i]=np.where(inside_,o,0)
    def ride(src,fr,rev=False):
        # уход и приход: один чистый кадр едет вниз (вверх) по тем же шагам, что и в старом листе
        fr=list(fr);d=[max(0,TR.get(i,(0,0,0))[1]-TR.get(src,(0,0,0))[1]) for i in fr]
        if rev:fr=fr[::-1];d=d[::-1]
        d=list(np.maximum.accumulate(d));n=len(fr);S_=out[src].copy();topy=np.where((S_>0).sum(1)>4)[0][0];need=106-topy
        lin=[need*((z+1)/n)**1.35 for z in range(n)]
        for z,i in enumerate(fr):
            y=int(round(.35*min(d[z],need)+.65*lin[z])) if z<n-1 else need;y=max(y,0);o=np.zeros((112,112),np.uint8);o[y:]=S_[:112-y] if y else S_;out[i]=np.where(inside_,o,0)
    RD={'cloak':[(39,range(32,39),1),(171,range(172,182),0),(183,range(184,195),0)],'post':[(40,range(32,40),1),(163,range(164,174),0),(178,range(179,186),0)],
     'listener':[(40,range(32,40),1),(170,range(171,182),0)],'quartal':[(40,range(32,40),1),(202,range(203,212),0)],'coin':[(34,range(24,34),1),(157,range(158,168),0)],'guide':[(39,range(33,39),1),(188,range(189,199),0)],'mama':[(31,range(24,31),1),(208,range(209,220),0)]}
    for a,b,c in RD.get(k,[]):ride(a,b,c)
    if k=='orga':ride(16,range(3,16),1);ride(72,range(73,84))
    if k=='orga':
        for i in(83,84,85):
            if i<n:out[i]=0
    if k=='guide':
        out[184]=0
        for i in range(34,39):                                                              # древко видно целиком и пока он поднимается
            o=out[i];q=np.where(o[:,91]>60)[0];q=q[q<100]
            if len(q):
                for x,v in((89,14),(90,14),(91,112),(92,78),(93,14)):
                    m=(xx==x)&(yy<=q[0]+1)&inside_&(o==0);o[m]=v if x!=89 else 0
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
        # вблизи: то же тело, что подходило, — силуэт из far.py, увеличенный так, что крыло и медальон совпадают с освещёнными ночью кусками
        h=200;f_=FR.figure('uriel',2.6,h,1);Hu_,Wu_=f_.shape;B_=np.zeros((112,112),int);X0=int(round(57-Wu_/2));Y0=int(round(33+.93*h-Hu_))
        for y in range(112):
            for q in range(112):
                if 0<=y-Y0<Hu_ and 0<=q-X0<Wu_:B_[y,q]=f_[y-Y0,q-X0]
        c_=(np.abs(xx-57)<24)&(yy<36);B_[c_]=0;B_[(np.abs(xx-57)<17)&(yy>60)&((B_==3)|(B_==5)|(B_==2)|(np.hypot(xx-57,yy-92)<9))]=1                                  # нимб и капюшон вблизи свои
        BV=np.array([0,30,66,112,96,120,48])[B_].astype(float);g_=1-.28*np.clip((yy-40)/55,0,1);BV=np.where(B_>0,np.maximum(BV*g_,14),0)
        w_=np.where((xx>=13)&(xx<34)&(yy>=32)&(yy<79),out[60],0).astype(float);w_=np.where(comps(w_>0,60),w_,0)[:,::-1];w_=np.roll(w_,3,1)   # перья правого крыла — ночное левое, отражённое
        BV=np.where((w_>0)&(B_>0),np.maximum(w_*.74,16),BV)
        for q in range(64,92):                                                           # вторая половина цепи
            y=int(round(np.interp(q,(64,76,91),(82,77,75))));BV[y,q]=112 if q%3 else 40;BV[y+1,q]=20
        e=(B_>0)&nd.binary_dilation(B_==0);BV[e]=np.minimum(BV[e],26);BV=np.where(inside_,BV,0).astype(np.uint8)
        for i in range(60,220):
            if i==60:np.savez_compressed('/tmp/uriel-night.npz',B=BV)
            np.save(f'/tmp/ur-{i}.npy',(out[i]>0))
            if out[i].max()>12:out[i]=np.where(out[i]>0,out[i],np.where((i>=150)&(xx>52)&(xx<70)&(yy>58)&(yy<80),10,BV))   # раскрытая голова внутри чёрная
        fade(219,(220,));out[221]=out[222]=out[223]=np.where(inside_,9,0);out[228]=0
        for i in(224,225,226,227):out[i]=0
        out[58]=out[59]=out[60]
        for i in list(range(36,58))+[230,231]:
            if out[i].max()>12:out[i]=np.where(out[60]>0,np.maximum(out[60]*(.72 if i%4<2 and i<58 else 1),4),0)
    import importlib.util as U3
    q_=U3.spec_from_file_location('fix',os.path.join(os.path.dirname(os.path.abspath(__file__)),'fix.py'));FX=U3.module_from_spec(q_);q_.loader.exec_module(FX)
    FX.IN=inside_;FX.FO_=lum(F);out=FX.fix(k,out,L)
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
import wood
FO={n:(wood.wood(n)[0].astype(float) if n in('morning','day','evening') else forest_(n)) for n in T}
def show(fr,o,n):
    q=T[n];r=np.where((o>0)[...,None],ramp(q['g'],o),FO[n]);v=np.round(np.clip((R-38)/9,0,1)**2*4)/4;r=r*(1-.45*v[...,None])
    fr=F;w=~((R<47.2)&ring(fr))&~((fr[...,2]>fr[...,0]+20)&(R<50));return np.where(w[...,None],np.clip((fr/255.)**.9*255*q['rim'],0,255),r)
if __name__=='__main__':
    ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(D)
    for k in ks:
        fs=night_src(k);o,m=build(k,fs);os.makedirs('/tmp/peepday',exist_ok=True);np.savez_compressed(f'/tmp/peepday/{k}.npz',o=o);print(k,len(m),m[::9][:26])
