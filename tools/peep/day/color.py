# Цветной гость: у каждой части свои цвета. Индекс пикселя = часть*16 + ступень светлоты; утро и вечер считаются из дневных цветов.
import sys,json
sys.path.insert(0,'/home/claude/tod2')
from build import *
from PIL import ImageDraw
def sh(o,dx,dy):
    r=np.zeros_like(o);h=112-dy
    if h>0:r[dy:]=o[:h]
    return np.roll(r,dx,1)
LV=np.array([0,6,14,20,26,34,46,58,72,86,100,116,130,145,160,180.])
SK,HA,EW,EL,PU,MO,TE,LI,DR,SH,C1,CR,C2,WD,GO=range(1,16)
RAMP={ # светлота рисунка → цвет днём
SK:[(6,(66,34,42)),(30,(112,66,66)),(60,(168,116,102)),(90,(206,156,132)),(120,(226,182,154)),(165,(244,212,184))],
HA:[(6,(34,20,22)),(26,(60,38,36)),(46,(92,60,50)),(66,(108,76,62)),(90,(130,96,76)),(130,(166,130,102))],
EW:[(90,(206,196,180)),(165,(250,244,228))],EL:[(6,(38,20,30)),(40,(78,46,54)),(90,(170,118,102))],PU:[(6,(22,16,18)),(40,(62,46,44)),(100,(120,96,86))],
MO:[(6,(48,10,20)),(40,(120,34,42)),(80,(170,70,66))],TE:[(60,(166,140,112)),(110,(222,206,172)),(165,(246,236,208))],LI:[(10,(84,26,36)),(50,(140,58,60)),(110,(186,104,92))],
DR:[(6,(16,20,38)),(22,(30,38,64)),(40,(48,60,94)),(60,(78,94,132)),(96,(110,126,160))],SH:[(6,(52,14,24)),(24,(84,24,34)),(46,(128,40,46)),(60,(152,56,54)),(96,(188,92,76))],
C1:[(12,(58,34,22)),(34,(122,76,44)),(60,(164,108,64)),(96,(196,144,92))],CR:[(12,(120,98,74)),(58,(196,176,140)),(96,(232,218,186))],C2:[(12,(30,40,28)),(34,(66,84,54)),(60,(96,116,72)),(96,(130,148,96))],
WD:[(12,(74,48,28)),(58,(134,92,52)),(96,(176,130,78))],GO:[(12,(120,82,20)),(96,(222,176,70)),(165,(252,226,140))]}
def pal(tod='day'):
    P=np.zeros((256,3))
    for p,r in RAMP.items():
        for c in range(3):P[p*16:p*16+16,c]=np.interp(LV,[a for a,_ in r],[b[c] for _,b in r])
    if tod=='morning':P=P*np.array([.97,.89,.88])+np.array([12,6,12])
    if tod=='evening':P=P*np.array([.88,.68,.62])+np.array([14,4,18])
    P[0]=0;return P.clip(0,255)
def pg(pts,dx=0,dy=0):
    im=Image.new('L',(112*4,112*4));ImageDraw.Draw(im).polygon([((x+dx+.5)*4,(y+dy+.5)*4) for x,y in pts],fill=255);return np.array(im.resize((112,112),Image.BOX))>127
def el(cx,cy,rx,ry,a=0,dx=0,dy=0):
    a=np.radians(a);X=xx-cx-dx;Y=yy-cy-dy;return ((X*np.cos(a)+Y*np.sin(a))/rx)**2+((-X*np.sin(a)+Y*np.cos(a))/ry)**2<=1
POSE={'A':dict(ref=44,eyes=[(45.6,37,8.3,7.2,0),(66.4,38,8.3,7.4,8)],face=[(40,33),(43,29),(49,26.5),(57,26),(65,26.5),(70,29),(73,34),(73,42),(70,47),(69.5,62),(71.5,65),(70,70),(65,73),(62,77),(50,77),(46,73),(41,71),(39,66),(41,61),(41,47),(39,42)],
  neck=[(50,74),(62,74),(61,80),(60.5,92),(51,92),(50.5,80)],teeth=[(48,56),(65,56),(64,59),(61,63),(52,63),(49,60)],mouth=[(44,55),(68,55),(67,64),(60,70),(51,70),(45,63)],chin=(64,82,38,73)),
'B':dict(ref=100,eyes=[(46,38,8.6,7.6,0),(66,39.4,9.2,7.4,22)],face=[(39,34),(43,29),(49,26.5),(57,26),(65,26.5),(71,29),(74,36),(74,44),(70,48),(70,62),(71.5,66),(70,70),(65,73),(62,77),(50,77),(46,74),(41,71),(38,66),(41,61),(41,48),(38,42)],
  neck=[(50,74),(63,74),(61,80),(60.5,92),(51,92),(50.5,80)],teeth=[(44,58),(50,60),(60,60),(66,58),(65,63),(61,67),(50,67),(45,64)],mouth=[(42,56),(69,56),(68,66),(61,73),(50,73),(43,66)],chin=(64,84,38,73)),
'C':dict(ref=140,eyes=[(46,29.6,11.6,8.6,-14),(66,36.8,12.8,9,30)],face=[(35,31),(41,22),(50,20.5),(57,24),(70,27),(77,34),(78,42),(72,47),(71,56),(74,62),(73,66),(68,70),(64,76),(49,77),(40,74),(34,68),(30,65),(30,56),(33,52),(36,47),(37,40)],
  neck=[(49,74),(63,74),(63,80),(62.5,95),(50,95),(49,80)],teeth=[(36,50),(40,51),(45,55.5),(56,56.5),(65,54.5),(70,51),(68,58),(61,66),(50,68),(43,66),(38,59)],mouth=[(34,48),(71,49),(71,62),(62,76),(47,76),(38,68)],chin=(56,86,30,73))}
def fit(O,i,poses,big):
    b=(1e9,)
    for p in poses:
        R=O[POSE[p]['ref']]
        for dy in (range(-2,100) if big else range(-3,4)):
            S=sh(R,0,dy) if dy>=0 else np.vstack([R[-dy:],R[:-dy]*0]);m=((S>0)|(O[i]>0))&IN&(yy<min(56+dy,98))
            if m.sum()<40:continue
            e=np.abs(S-O[i])[m].mean()
            if e<b[0]-1e-6:b=(e,p,dy)
    return b
IN=np.hypot(xx-56,yy-54)<=46
def label(o,p,dy):
    q=POSE[p];P=np.zeros((112,112),int);on=o>0;g=nd.gaussian_filter(o,1.)
    y0=yy-dy;fl=lambda pts:pg(pts,0,dy)
    P[on]=HA;cl=on&(y0>=80);P[cl]=DR
    hang=on&(y0>=79)&(y0<84)&(xx>30)&(xx<82)
    # шаль — светлая дуга вокруг шеи, под ней платье
    s=cl&(((xx-56.5)/27)**2+((y0-80)/(17.5 if p!='C' else 22))**2<1);P[s]=SH
    face=fl(q['face'])&on;a,b_,x0,x1=q['chin'];low=(y0>=a)&(y0<b_)&(xx>=x0)&(xx<=x1)&on
    grow=low&(g>66);dk=low&(o<34)&fl(q['mouth']);grow=nd.binary_fill_holes(nd.binary_opening(grow|face,np.ones((2,2)))|face);P[grow&on]=SK
    P[fl(q['neck'])&on]=SK
    m=fl(q['mouth'])&on;t=fl(q['teeth'])&on
    d=m&(o<44)&(y0>(57 if p!='C' else 50));l,n=nd.label(d,np.ones((3,3)));big_=np.zeros_like(d)
    if n:
        sz=nd.sum(d,l,range(1,n+1));big_=np.isin(l,[k+1 for k,z in enumerate(sz) if z>=24 and (l[:,48:60]==k+1).sum()>=8])
    T=t&(o>=84);P[m&(o<84)&(y0>(57 if p!='C' else 52))&nd.binary_dilation(T,iterations=2)]=LI;P[T]=TE
    if p!='C': # верхняя губа: зубы видны во рту, а не лежат на коже
        T=nd.binary_closing(T,np.ones((1,5)))&m;P[T]=TE;up=nd.binary_dilation(T,np.array([[0,0,0],[0,0,0],[0,1,0]]))&~T&on&(P==SK);P[up]=LI;o[up]=30
    if big_.any():
        P[big_]=MO;e=nd.binary_dilation(big_)&m&~big_&(o<118);P[e]=LI
    if p=='C':P[(xx>69)&(y0>47)&(o<88)&np.isin(P,(SK,LI,MO))]=HA
    for k,(cx,cy,rx,ry,an) in enumerate(q['eyes']):
        z=el(cx,cy,rx,ry,an,0,dy)&on;i_=el(cx,cy,rx-2.2,ry-2.2,an,0,dy)&on
        P[z&(o<62)]=EL;w=z&(o>=(112 if p!='C' else 104));
        if w.sum()>12:
            P[w]=EW;P[el(cx,cy,rx-3.4,ry-2.9,an,0,dy)&on&(o<95)&nd.binary_dilation(w,iterations=3)]=PU
            v=z&(o>=60)&~w;l2,n2=nd.label(v)
            for a2 in range(1,n2+1):
                if (l2==a2).sum()>7:P[l2==a2]=SK
            if v.sum()>w.sum()*.7:P[v]=SK
            l3,n3=nd.label(nd.binary_opening(w&(o<153),np.ones((3,3)))) # веко: ровный тон темнее белка
            for a3 in range(1,n3+1):
                b3=l3==a3
                if b3.sum()>18:P[b3]=SK;o[b3]=np.where(np.vstack([b3[1:],np.zeros((1,112),bool)]),88,46)[b3]
            P[z&(P==HA)]=EL
        else:P[i_&(o>=62)]=SK
    return P
def lids(O,P,i,q,dy): # прикрытые веки: внутри глаза ровный средний тон — это кожа
    return P
# --- вдали: та же фигура, что и ночью, но каждая вещь своего цвета
import importlib.util as U
sp=U.spec_from_file_location('far','/home/claude/site/tools/peep/far.py');FR=U.module_from_spec(sp);sp.loader.exec_module(FR)
import math
def far_cloak(p,h):
    c=FR.Pen(h,abs(math.sin(p))*.012);s=math.sin(p);col={};
    def t(part,lum):
        k=(part,lum);col.setdefault(k,len(col)+1);return col[k]
    for sd in(-1,1):
        l=max(0,math.sin(p+(0 if sd>0 else math.pi)))*.055;x=sd*.04;c.line(t(EL,20),.04,(x,.2),(x*1.05,l+.03),b=False);c.oval(t(EL,14),x*1.12,l+.02-c.bob,.045,.022)
    c.poly(t(DR,28),(-.08,.79),(.08,.79),(.14,.73),(.13,.45),(.18,.12),(.12,.09),(.05,.12),(-.03,.09),(-.1,.12),(-.17,.1),(-.12,.45),(-.14,.73))
    for x in(-.09,-.03,.04,.1):c.line(t(DR,46),.016,(x*.7,.44),(x*1.05+.006*s,.28),(x*1.35+.012*s,.13))
    c.poly(t(SH,46),(-.1,.78),(.1,.78),(.16,.7),(.1,.62),(.0,.52),(-.1,.62),(-.16,.7));c.line(t(SH,16),.012,(-.1,.74),(0,.6),(.1,.74))
    for k in range(-5,6):x=k*.026;y=.53+abs(k)*.019;c.line(t(SH,64),.011,(x,y),(x+.008*s,y-.05))
    c.line(t(WD,58),.012,(-.11,.45),(.11,.45));c.line(t(GO,60),.01,(.05,.45),(.055+.01*s,.36))
    for a_,b_ in((.04,.36),(.062,.34),(.08,.365)):c.dot(t(GO,110),a_+.01*s,b_,.9)
    hands=[]
    for sd in(-1,1):
        st=math.sin(p)*sd*.03;top,a,w_,l,shw=.75,.11,.036,.17,.12;e=(sd*(shw+.03+a*.5),top-l*.5);hd=(sd*(shw+.02+a)+st,top-l);c.line(t(DR,34),w_,(sd*(shw-.01),top-.01),e,hd)
        x,y=hd;y+=.015;w=.022*s*sd;hands.append((x,y))
        c.line(t(GO,60),.012,(x-.008,y+.055),(x+.012,y+.05),(x,y+.02),(x,y));c.line(t(WD,70),.012,(x-.09,y-.05),(x,y),(x+.09,y-.05))
        A,B_=(C1,CR) if sd<0 else (C2,WD)
        if sd<0:
            c.poly(t(A,50),(x-.09,y-.05),(x+.09,y-.05),(x+.105+w,y-.44),(x+.02+w,y-.46),(x-.1+w,y-.43));c.poly(t(B_,84),(x-.05,y-.03),(x+.05,y-.03),(x+.015,y-.17),(x-.015,y-.17));c.line(t(A,16),.016,(x-.094,y-.21),(x+.096,y-.21));c.line(t(A,18),.011,(x,y-.17),(x+w*.7,y-.44))
            c.line(t(A,38),.034,(x-.095,y-.07),(x-.125,y-.27));c.line(t(A,38),.034,(x+.095,y-.07),(x+.12,y-.27))
        else:
            c.poly(t(A,50),(x-.085,y-.05),(x+.085,y-.05),(x+.1+w,y-.36),(x+.07+w,y-.33),(x+.045+w,y-.41),(x+.01+w,y-.35),(x-.03+w,y-.43),(x-.06+w,y-.34),(x-.095+w,y-.38));c.poly(t(B_,70),(x+.02,y-.19),(x+.065,y-.18),(x+.07,y-.25),(x+.025,y-.26));c.line(t(A,16),.011,(x-.01,y-.05),(x-.015+w*.6,y-.34));c.dot(t(GO,80),x-.045,y-.14,.9);c.dot(t(GO,80),x-.045,y-.21,.9)
        c.oval(t(SK,84),hd[0],hd[1]+.012,.022,.026)
    src=FIGHEAD(c,t,s)
    a=np.array(c.i);H,W=a.shape;S=FR.SS;a=a[H%S:,:W//S*S].reshape(H//S,S,W//S,S).transpose(0,2,1,3).reshape(H//S,W//S,-1);n=len(col)+1
    cnt=np.stack([(a==k).sum(2) for k in range(n)],2)/S**2;o=cnt[...,1:].argmax(2)+1;o[cnt[...,0]>.55]=0
    for (pt,_),k in col.items():
        if pt in(GO,WD,EW,PU,LI):o[cnt[...,k]>.36]=k
    L=np.zeros(n);Q=np.zeros(n,int)
    for (pt,lm),k in col.items():L[k]=lm;Q[k]=pt
    return Q[o],L[o]
def FIGHEAD(c,t,s): # голова: пучок, волосы, лицо с глазами и ухмылкой — как вблизи, только мелко
    c.line(t(SK,66),.045,(0,.76),(0,.84));c.oval(t(HA,40),0,.888,.066,.09);c.oval(t(HA,62),0,.985,.028,.024)
    c.oval(t(SK,96),0,.868,.047,.066);c.poly(t(HA,52),(-.055,.915),(-.03,.93),(0,.936),(.03,.93),(.055,.915),(.045,.965),(-.045,.965))
    for x,q in((-.075,.62),(-.06,.57),(-.045,.66),(.045,.65),(.06,.56),(.075,.61)):c.line(t(HA,46 if abs(x)>.05 else 32),.017,(x*.8,.96),(math.copysign(max(abs(x),.058),x),.89),(x+.006*s,q))
    if c.h>62:
        for sd in(-1,1):c.oval(t(EL,46),sd*.022,.893,.02,.018);c.oval(t(EW,160),sd*.022,.893,.0165,.0145);c.oval(t(PU,10),sd*.022,.892,.0065,.0065)
        c.line(t(LI,40),.007,(-.024,.846),(0,.834),(.024,.846))
    else:c.eyes(0,.892,.024,1.,t(EW,165))
def build(k='cloak'):
    O=np.load('/home/claude/tod2/out/cloak.npz')['o'].astype(float);N=len(O);P=np.zeros(O.shape,int);LG={}
    for i in range(N):
        if O[i].max()<1:continue
        if 8<=i<=31:
            m=24;st=int(m*.3);t=max(0,(i-8-st)/(m-1-st));h,fe=FR.path(t);w=0 if i-8<st else (i-8-st)*1.15;q,l=far_cloak(w,h);H_,W_=q.shape;X0=int(round(61-5*t-W_/2));Y0=int(round(fe-H_));a=np.zeros((112,112),int);b=np.zeros((112,112))
            for y in range(max(0,-Y0),min(H_,112-Y0)):
                x0,x1=max(0,-X0),min(W_,112-X0);a[y+Y0,x0+X0:x1+X0]=q[y,x0:x1];b[y+Y0,x0+X0:x1+X0]=l[y,x0:x1]
            e=(a>0)&((np.roll(a,-1,1)==0)|(np.roll(a,1,0)==0))&((yy-fe+h)/h<.6)&~np.isin(a,(EW,PU,EL));b[e]+=12;P[i]=np.where(IN,a,0);O[i]=np.where(P[i]>0,np.maximum(b,7),0);continue
        ps='A' if i<86 else 'B' if i<130 or 170<=i<183 else 'C' if i<196 else 'ABC';big=i<42 or i>=170 and i<196
        e,p,dy=fit(O,i,ps,big);LG[i]=(p,dy,round(e,1));P[i]=label(O[i],p,dy)
        cl=nd.binary_closing(np.pad(O[i]>0,6,mode='edge'),np.ones((5,5)))[6:-6,6:-6]&(O[i]==0)&IN&(yy>90)&(dy<12);O[i][cl]=26;P[i][cl]=DR
        k=P[i]==SK;o=O[i];g=nd.median_filter(o,(3,3));z=k&(o>50)&(np.abs(g-o)<34)&nd.binary_erosion(k);o[z]=(.25*o+.75*g)[z]
        for _ in(0,1): # одиночные тёмные точки строк — не морщины, убираем; ноздри и складки крупнее
            g=nd.median_filter(o,(3,3));l,n=nd.label((P[i]==SK)&(o<g-7));sz=nd.sum(l>0,l,range(1,n+1)) if n else [];z=np.isin(l,[a+1 for a,b in enumerate(sz) if b<=2]);o[z]=g[z]
        l,n=nd.label(P[i]==SK)
        for a in range(1,n+1):
            z=l==a
            if z.sum()<14 and not nd.binary_dilation(z)[P[i]==EW].any():P[i][z]=HA;o[z]=np.minimum(o[z],56)
    for i in range(N): # крошки в 1–3 точки — в кожу; край линзы дозаполнен тем, что над ним
        if i>=32:
            for pt,mn in((TE,5),(LI,3),(EW,5),(MO,5)):
                l,n=nd.label(P[i]==pt,np.ones((3,3)))
                for a in range(1,n+1):
                    z=l==a
                    if z.sum()<mn:
                        P[i][z]=SK
                        if pt!=LI:O[i][z]=np.minimum(O[i][z],110)
        for y in range(93,112) if i>=28 else ():
            z=(P[i][y]==0)&(P[i][y-1]>0)&(np.hypot(np.arange(112)-56,y-54)>43)&(np.hypot(np.arange(112)-56,y-54)<50);P[i][y][z]=P[i][y-1][z];O[i][y][z]=O[i][y-1][z]
    for i in range(32,N):
        z=(yy>93)&(P[i]>0)&np.isin(P[i],(DR,SH,HA))&(LG.get(i,(0,99))[1]<8);P[i][z&(P[i]==HA)]=DR;O[i][z]=np.minimum(O[i][z],40)
    return O,P,LG
def idx(O,P):return np.where(P>0,P*16+np.abs(O[...,None]-LV).argmin(-1).clip(1),0).astype(np.uint8)
bgs={n:np.array(Image.open(f'/home/claude/ovc/all/bg-{n}.png').convert('RGB')).astype(float) for n in('morning','day','evening')}
R_=(np.hypot(xx-56,yy-54)<47.2)&ring(F);vg=(1-.45*(np.round(np.clip((np.hypot(xx-56,yy-54)-38)/9,0,1)**2*4)/4))[...,None]
R_=R_|((np.hypot(xx-56,yy-54)<49.5)&(bgs['day'][...,2]>=bgs['day'][...,0]))
def view(I,n):q=np.where(R_,I,0);return np.where((q>0)[...,None],pal(n)[q]*vg,bgs[n]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    O,P,LG=build();I=idx(O,P);np.savez_compressed('out/cloak-color.npz',I=I);print({k:v for k,v in LG.items() if v[2]>6 or k in(34,44,76,100,140,156,178,188,196,197)})
    fr=[int(a) for a in sys.argv[1].split(',')];Z=250;S=Image.new('RGB',(8*Z,-(-len(fr)//8)*Z))
    for j,i in enumerate(fr):S.paste(Image.fromarray(view(I[i],sys.argv[2] if len(sys.argv)>2 else 'day')[4:108,4:108]).resize((Z-2,Z-2),0),(j%8*Z,j//8*Z))
    S.save('/tmp/S.png')
