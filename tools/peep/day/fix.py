# Правки по сплошному просмотру кадров: отдельный слой поверх готовых дневных кадров. L — яркость ночных кадров.
import numpy as np
from PIL import Image,ImageDraw
import scipy.ndimage as nd
yy,xx=np.mgrid[0:112,0:112];IN=np.hypot(xx-56,yy-54.5)<46
def comps(m,mn):
    lb,n=nd.label(m,np.ones((3,3)));c=np.bincount(lb.ravel());c[0]=0;return (c>=mn)[lb]&m
def big(m):
    lb,n=nd.label(m);c=np.bincount(lb.ravel());c[0]=0;return lb==c.argmax() if n else m
def sh(a,dx,dy):
    o=np.zeros_like(a);h,w=a.shape;dx,dy=int(dx),int(dy)
    if abs(dx)>=w or abs(dy)>=h:return o
    o[max(0,dy):h+min(0,dy),max(0,dx):w+min(0,dx)]=a[max(0,-dy):h-max(0,dy),max(0,-dx):w-max(0,dx)];return o
def poly(p):
    i=Image.new('L',(112*4,112*4));ImageDraw.Draw(i).polygon([((x+.5)*4,(y+.5)*4) for x,y in p],fill=255);return np.array(i.resize((112,112),Image.BOX))>127
def brow(o): # нарисованная чёлка: где кончается, центр, ширина, маска
    m=(o>0)&(o<74);c=np.where(m.any(0))[0]
    if not len(c):return None
    sk=nd.binary_opening(nd.binary_closing(np.pad(m&(yy<104),3),np.ones((1,3)))[3:-3,3:-3],np.ones((5,9)));lb,n=nd.label(sk);best=None
    for q in range(1,n+1):
        y,x=np.where(lb==q)
        if best is None or y.min()<best[0]:best=(y.min(),q)
    if best is None:return None
    y,x=np.where(lb==best[1]);t0=y.min();r=(y<t0+16);x=x[r];cx=(x.min()+x.max())/2;w=x.max()-x.min()+1;b=[]
    for q in range(int(cx-w*.3),int(cx+w*.3)):
        if 0<=q<112:
            v=np.where(o[t0+2:t0+24,q]>84)[0]
            if len(v):b.append(t0+2+v[0])
    h=m&(yy>=t0-2)&(yy<t0+20)&(np.abs(xx-cx)<w/2+3);t=int(np.median(b)) if len(b)>4 else None;return t0,t,cx,w,h
def cap(o,t,cx,w): # фуражка Квартального: тулья шире головы, светлый кант, козырёк, кокарда
    q=w/2;X=lambda s:cx+s*q;B=t+2
    cr=poly([(X(-1.04),B-9),(X(-1.45),B-22),(X(-1.3),B-29),(X(-.7),B-32),(X(.7),B-32),(X(1.3),B-29),(X(1.45),B-22),(X(1.04),B-9)])
    bd=poly([(X(-1.08),B-10),(X(1.08),B-10),(X(1.06),B-6),(X(-1.06),B-6)]);vs=poly([(X(-1.08),B-6),(X(1.08),B-6),(X(.98),B-1),(X(.6),B+1),(X(-.6),B+1),(X(-.98),B-1)])
    v=np.zeros((112,112));v[cr]=28;v[cr&~sh(cr,0,1)]=52;v[cr&~sh(cr,0,2)&sh(cr,0,1)]=38;v[cr&((xx-int(cx))%9==4)&(yy>B-20)]=22;v[bd]=74;v[bd&~sh(bd,0,1)]=92;v[bd&~sh(bd,0,-1)]=52
    v[vs]=16;v[vs&~sh(vs,0,-1)]=44;v[vs&(yy==B-5)]=30
    k=(np.abs(xx-cx)<=3)&(np.abs(yy-(B-14))<=3)&(np.abs(xx-cx)+np.abs(yy-(B-14))<=4);v[k]=150;v[(np.abs(xx-cx)<=1)&(np.abs(yy-(B-14))<=1)]=60
    return np.where(v>0,v,o)
def hat(o,t,cx,w,fe=None): # шляпа Коммивояжёра: поля, лента, примятая тулья, перо
    q=w/2;X=lambda s:cx+s*q;B=t+2
    cr=poly([(X(-.84),B-7),(X(-.8),B-22),(X(-.45),B-23),(X(0),B-20),(X(.45),B-23),(X(.8),B-22),(X(.84),B-7)]);bd=poly([(X(-.86),B-8),(X(.86),B-8),(X(.88),B-4),(X(-.88),B-4)])
    br=poly([(X(-1.62),B-5),(X(-1.5),B-6),(X(-.8),B-5),(X(.8),B-5),(X(1.5),B-6),(X(1.62),B-5),(X(1.5),B-2),(X(.7),B+1),(X(-.7),B+1),(X(-1.5),B-2)])
    v=np.zeros((112,112));v[cr]=28;v[cr&~sh(cr,0,1)]=52;v[cr&(xx<X(-.62))]=20;v[cr&(np.abs(xx-cx)<=1)&(yy<B-12)]=20;v[br]=26;v[br&~sh(br,0,1)]=54;v[br&~sh(br,0,-1)]=12;v[bd]=66;v[bd&~sh(bd,0,1)]=82
    fx=X(-.3);f=poly([(fx+2,B-5),(fx-1,B-12),(fx-4,B-22),(fx-3,B-29),(fx+1,B-34),(fx+2,B-24),(fx+4,B-12)]);v[f]=128;v[f&~sh(f,1,0)]=96;v[f&(np.abs(xx-(fx+1-(B-5-yy)*.09))<.6)]=165
    return np.where(v>0,v,o)
def headgear(O,fr,fn,wm,HT,wd=None,side=None): # HT — высота чёлки, если лица в кадре ещё нет
    for i in fr:
        if O[i].max()<30:continue
        q=brow(O[i])
        if q is None:continue
        t0,t,cx,w,h=q
        if t is None:t=t0+HT
        if side is not None:cx,w=side(i,cx,w)
        o=O[i].copy();o[h&(yy<t-1)]=0;rw=(o[min(t+12,104):min(t+18,110)]>0).any(0);c=np.where(rw)[0]          # ниже лба трогаем только то, что торчит за щёки
        a,b=(max(c[0],cx-w/2-1),min(c[-1],cx+w/2+1)) if len(c)>20 and len(c)<62 else (cx-w/2+1,cx+w/2-3);o[h&(yy>=t-1)&((xx<a)|(xx>b))]=0
        if fn is hat:o[(o<64)&(yy>=t-1)&(yy<t+10)&(xx>cx+w*.4)&nd.binary_dilation(o==0,iterations=4)]=0      # прядь, торчавшая из-под чёлки
        O[i]=fn(o,t-2,cx,min(w,wm))
    return O
def tone(l):return np.clip(18+.93*l,6,178)
def fix(k,out,L):
    n=len(out);out=out.copy();O=out.astype(float);fn=globals().get('g_'+k)
    if fn:O=fn(O,L,n)
    return np.where(IN,O,0).clip(0,178).round().astype(np.uint8)
def g_quartal(O,L,n):return headgear(O,list(range(33,168))+list(range(200,211))+[219,220],cap,54,14)
def lx(l,lo=60): # середина освещённого лица ночью
    m=big(nd.gaussian_filter(l,.8)>lo);return m
def slide_to(O,L,n,base,fr,ref): # уход вбок тем же шагом, что ночью: сравниваем левый край лица
    e=lambda i:np.where((nd.gaussian_filter(L[i],.7)>58)[34:78].sum(0)>9)[0]
    x0=e(ref);S=O[base].copy();last=None
    for i in fr:
        x=e(i);d=(x[0]-x0[0]) if len(x) else (last+13 if last is not None else 60)
        last=d;O[i]=sh(S,d,0)
    return O
def g_salesman(O,L,n):
    P=O.copy()
    O=headgear(O,[i for i in range(34,n) if not(157<=i<165 or 171<=i<177)],hat,54,15)
    for i in range(132,n): # крупный план: висок под полями остаётся как был
        b=np.maximum.accumulate(O[i]>0,0);r=(P[i]>0)&(O[i]==0)&b;O[i]=np.where(r,P[i],O[i])
    O[32]=sh(O[33],15,0)
    for i in range(132,n): # строчные полосы на коже
        o=O[i];w=(o>50)&nd.binary_opening(o>50,np.ones((3,3)))&~nd.binary_dilation((o>0)&(o<34),iterations=1)&(o<165)
        if w.sum()<300:continue
        a=np.abs(np.diff(o,axis=0))[(w[1:]&w[:-1])].mean();b=np.abs(np.diff(o,axis=1))[(w[:,1:]&w[:,:-1])].mean()
        if a<b*1.25:continue
        g=nd.gaussian_filter1d(np.where(w,o,0),1.4,axis=0)/np.maximum(nd.gaussian_filter1d(w.astype(float),1.4,axis=0),.05);O[i]=np.where(w,g,o)
    O=slide_to(O,L,n,155,range(156,164),155);O=slide_to(O,L,n,168,range(169,177),168)
    return O
def g_coin(O,L,n): # монета на фоне одежды — целиком, с глазом
    for i in list(range(37,68))+list(range(113,135)):
        l=L[i];df=np.abs(l-np.median([L[36],L[37],L[131],L[132]],0));m=(df>16)&(l>50)&(xx>64)&(xx<104)&(yy>50);m=nd.binary_closing(np.pad(m,3),np.ones((3,3)))[3:-3,3:-3];lb,q=nd.label(m)
        for c in range(1,q+1):
            z=nd.binary_fill_holes(lb==c);y,x=np.where(z)
            if len(y)<12 or x.max()-x.min()>26 or x.min()<66:continue
            e=nd.binary_dilation(z)&~z;O[i][e&(O[i]>0)]=13;O[i][z]=np.where(l[z]<40,12,np.minimum(30+1.05*l[z],176))
    return O
def g_listener(O,L,n):
    hd=(np.abs(xx-56)>33)&(yy>50)&(yy<82);H=np.where(hd,O[42],0);b=O[183].copy();e=(yy>24)&(yy<44)&(xx>36)&(xx<82);b[e]=np.where(O[184][e]>0,O[184][e],b[e]);O[184]=b
    for i,d in((38,5),(39,3),(40,1)):h=sh(H,0,d);O[i]=np.where((O[i]==0)&(h>0),h,O[i])
    return O
def g_post(O,L,n): # белый предмет у плеча там же, где ночью
    P=(xx<36)&(yy>80)&(O[42]!=O[88]);S=np.where(P,O[42],0);O[188]=np.where(P,O[42],O[188])
    for i,d in((40,2),(162,1),(163,2),(164,4),(165,8),(166,13)):h=sh(S,0,d);O[i]=np.where(h>0,h,O[i])
    return O
def g_cloak(O,L,n): # пучок на макушке, как ночью и вдали
    for i in list(range(33,130))+list(range(170,182))+[195,196,197]:
        if i>=n or O[i].max()<30 or i in(30,31):continue
        m=O[i]>0;ys=np.where(m.sum(1)>3)[0]
        if not len(ys):continue
        t=ys[0];x=np.where(m[min(t+14,111)])[0]
        if len(x)<20 or t>100:continue
        cx=(x[0]+x[-1])/2;a=(x[-1]-x[0]+1)/2;T=max(t,14)+3;dome=T+13*(1-np.sqrt(np.clip(1-((xx-cx)/a)**2,0,1)));cut=m&(yy<dome)&(yy<T+14);o=O[i];o[cut]=0
        e=m&~cut&(yy<dome+1.2)&(yy<T+14);o[e]=26
        by=T-1.5;q=((xx-cx)/8.5)**2+((yy-by)/5.)**2;z=(q<=1)&(yy<=T+2);v=np.where(q>.72,24,np.where(yy<by-1,86,np.where(yy<by+1.5,64,46)));v=np.where((xx+yy*2)%5==0,v*.8,v);o[z]=v[z]
        o[(np.abs(xx-cx)<8)&(yy==T+3)&(o>0)]=22
    return O
def g_qu(O,L,n):
    S=O[12].copy();tail=lambda i:np.where(((nd.gaussian_filter(L[i],.6)>46)&(np.hypot(xx-56,yy-54)<41)&(xx>42)&(xx<70)).sum(1)>0)[0]
    b=lambda i:tail(i)[-1] if len(tail(i)) else 0
    for i in(9,10,11):
        if b(i):O[i]=sh(S,0,b(i)-b(12))
    S=O[42].copy();r=[b(i) for i in range(176,190)];d=0
    for z,i in enumerate(range(176,190)):
        d=min(d,min(0,r[z]-b(42))) if r[z] else -112;O[i]=sh(S,0,d)
    return O

def near(o,bad): # закрасить пятно ближайшим хорошим цветом
    q=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);return np.where(bad,o[q[0],q[1]],o)
def g_mama(O,L,n):
    # крик: рот и зубы — с ночного кадра, кожа вокруг восстановлена
    for i in range(32,208):
        l=L[i];o=O[i];w=(xx>28)&(xx<84)&(yy>60)&(yy<100);dk=big(w&(o>0)&(o<17))
        tee=comps(w&(l>132)&(np.abs(xx-56)<30),8)
        if tee.sum()>40 and i>=168:
            z=nd.binary_fill_holes(nd.binary_closing(np.pad(tee,6),np.ones((3,3)),iterations=3)[6:-6,6:-6]);z=big(z);bt=np.where(tee.any(0),111-tee[::-1].argmax(0),-1);g_=np.where(bt>0)[0];z&=yy<=np.interp(np.arange(112),g_,nd.median_filter(bt[g_],5));r=nd.binary_dilation(z,iterations=1);r2=nd.binary_dilation(z,iterations=2)
            bad=((o<17)|(o<44)&(yy>76)&(np.abs(xx-56)<17)&nd.binary_dilation(z,iterations=7))&(o>0)&~r2&nd.binary_dilation(z,iterations=12)&w;u=o==0;o=np.where(u,0,near(o,bad|z|(r2&(yy>74))|u));o=np.where(r2&~r&(o>0),np.minimum(o,46),o);o=np.where(r&~z,14,o);o=np.where(z,np.where(l>95,np.minimum(40+l,176),9),o)
        # клинья под подбородком — просвет, как в соседних кадрах
        c=comps((o>0)&(o<19)&(yy>62)&(yy<98)&((xx<44)|(xx>70))&~((np.abs(xx-56)<16)&(yy<86)),14);o=np.where(c,0,o);O[i]=o
    ref=O[43].copy()
    def scarf(o):return (o>0)&(yy<46)
    for i in range(44,55): # рваный платок: форма с соседнего ровного кадра
        dy=0;o=O[i].copy();g=(ref>0)&(yy<62);bad=(o>0)&(ref==0)&(yy<66);o[bad]=0;mis=g&(o==0);o[mis]=ref[mis]
        rg=(yy<44)&(xx>60)&(o<74)&(ref>0)&(ref<74);o[rg]=ref[rg];O[i]=o
    return O
def eye(l,x0,x1,y0,y1):
    w=np.zeros_like(l);w[y0:y1,x0:x1]=nd.gaussian_filter(l,.6)[y0:y1,x0:x1];p=np.unravel_index(w.argmax(),w.shape);return p[1],p[0]
def g_krol(O,L,n):
    for i in range(24,n): # полоски между ушами и снег в тени бока
        o=O[i]
        if o.max()<30:continue
        w=(np.abs(xx-55)<13)&(yy<56)&(o>0)&(o<96);g=nd.gaussian_filter1d(np.where(w,o,0),1.5,axis=0)/np.maximum(nd.gaussian_filter1d(w.astype(float),1.5,axis=0),.05);o=np.where(w,g,o) if i<132 else o
        if i>=132:
            m=o>0;h=np.maximum.accumulate(m,1)&np.maximum.accumulate(m[:,::-1],1)[:,::-1]&~m&(yy>62);o=np.where(h,26+(xx+yy)%2*4,o)
        O[i]=o
    S=O[74].copy() # подъём и дыхание — по высоте глаза в ночных кадрах
    for i,d in zip(range(24,35),(62,51,41,33,25,19,14,10,6,4,2)):O[i]=sh(S,0,d)
    E=(np.abs(xx-67)<4)&(yy>32)&(yy<48);y=[np.unravel_index(np.where(E,L[i],0).argmax(),E.shape)[0] if L[i][E].max()>110 else -1 for i in range(74)];r=int(np.median([q for q in y[40:70] if q>0] or [0]))
    d=0
    for i in range(35,74):
        if y[i]>0 and abs(y[i]-r)<4:d=y[i]-r
        O[i]=sh(S,0,d)
    S=O[120].copy()
    for i,d in zip(range(121,130),(2,4,6,10,14,20,26,32,46)):O[i]=sh(S,0,d)
    return O
def g_krikun(O,L,n):
    for i in range(12,131):
        l=L[i];o=O[i]
        if o.max()<60:continue
        if i<126: # щека справа — по ночному контуру
            b=big(nd.gaussian_filter(l,.7)>62);b=nd.binary_opening(b,np.ones((3,3)));b=nd.binary_fill_holes(b)&(yy<80);o=np.where(b&(o==0),tone(l)*.8+8,o)
            x=np.where(b.any(0))[0]
        if 17<=i<50 or 112<=i<118: # облачко пара изо рта, точками, как ночью
            p=(l>FO_+22)&(o==0)&(xx>64)&(yy>54)&(yy<88)&IN;p&=nd.uniform_filter(p.astype(float),5)>.2;o=np.where(p,150,o)
        O[i]=o
    # уход: целая голова с кадра 117, меньше и ниже — по размеру и макушке ночных кадров
    S=O[117].copy();B=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]+.5)/16;t0=25.5
    for i,tp,w,a in((119,30,72,1),(120,29,68,1),(121,34,64,1),(122,33.5,64,1),(123,37.5,62,1),(124,37.5,59,1),(125,42,56,.9),(126,41.5,52,.65),(127,47.5,47,.35),(128,48,46,.2),(129,52,44,.1),(130,52,44,0)):
        q=w/75;X=np.clip(np.round((xx-55.5)/q+55.5),0,111).astype(int);Y=np.clip(np.round((yy-tp)/q+t0),0,96).astype(int);O[i]=np.where(B<a,S[Y,X],0)
    return O
def destripe(o,m,s=2.2,k=1.):
    r=np.array([o[y][m[y]].mean() if m[y].sum()>10 else np.nan for y in range(112)]);g=~np.isnan(r)
    if g.sum()<8:return o
    f=np.interp(np.arange(112),np.where(g)[0],r[g]);t=nd.gaussian_filter1d(f,s);q=np.clip(t/np.maximum(f,1),.6,1.7)**k;v=o*q[:,None];return np.where(m,np.clip(v,0,178),o)
def flat(o,m,s=1.1): # сгладить точечный шум только внутри светлой кожи
    g=nd.gaussian_filter(np.where(m,o,0),s)/np.maximum(nd.gaussian_filter(m.astype(float),s),.05);return np.where(m,g,o)
def skin(o,lo=58,it=1):
    d=nd.binary_dilation((o>0)&(o<lo*.62),iterations=it);return (o>=lo)&~d
def g_guide(O,L,n):
    for i in list(range(34,42))+list(range(188,199)):
        o=O[i];m=(o>78)&(xx<92);m=nd.binary_closing(np.pad(m,3),np.ones((5,3)))[3:-3,3:-3]&(o>40);e=nd.binary_dilation(o>0)&~(o>0)
        O[i]=destripe(o,m,3.,1.)
    for i in range(34,198):
        o=O[i];w=skin(o,78)&(xx<92)
        if w.sum()<200:continue
        O[i]=np.where(w,nd.gaussian_filter(np.where(w,o,0),(1.2,.9))/np.maximum(nd.gaussian_filter(w.astype(float),(1.2,.9)),.05),o)
    E=np.where(np.hypot(xx-70,yy-54.5)<8.5,O[41],0) # правый глаз на уходе — целый, с ободком
    for i,y in zip(range(188,197),(58.5,61,65.5,72,78.5,86,93.5,101,110)):h=sh(E,0,round(y-54.5));O[i]=np.where((h>0)&(O[i]>0),h,O[i])
    O[33]=sh(O[34],0,12);O[32]=np.where(xx<89,sh(O[34],0,23),0);O[198]=sh(O[197],0,9)
    return O
def g_jug(O,L,n):
    for i in range(42,54):
        o=O[i];m=o>60;o=destripe(o,m,3.,1.);w=skin(o,70)
        O[i]=np.where(w,nd.gaussian_filter(np.where(w,o,0),(1.1,.8))/np.maximum(nd.gaussian_filter(w.astype(float),(1.1,.8)),.05),o)
    return O
def g_long(O,L,n):
    for i in range(79,131):
        o=O[i];d=(o>0)&(o<44);v=nd.binary_opening(d,np.ones((6,1)))&~nd.binary_opening(d,np.ones((1,3)))&((xx<34)|(xx>76))&(yy>52)
        ins=np.zeros_like(v);b=o>70
        L1=np.maximum.accumulate(b,1)&np.maximum.accumulate(b[:,::-1],1)[:,::-1];O[i]=near(o,v&L1)
    for i in(19,20,21):
        o=O[i];q=comps((o>0)&(o<40)&(yy<20)&(xx>58)&(xx<74),1)&nd.binary_dilation(o==0,iterations=2)
        if i==20:o=o.copy();o[q]=0;O[i]=o
    return O
def g_curly(O,L,n):
    for i in(50,53,56,59):
        o=O[i];b=big(nd.binary_opening((o>70),np.ones((3,3))));r=nd.binary_dilation(b,iterations=1);z=(o>0)&~r&(yy>28)&(yy<74)&((xx<40)|(xx>72))&(o<72);O[i]=np.where(z,0,o)
    return O
def g_beast(O,L,n):
    o=O[6];O[6]=np.where(xx<88,0,o)
    for i in(113,118):
        o=O[i];b=np.where(((o>95)&(np.abs(xx-55)<12)).any(1))[0];b=b[b>28];h=(yy<b[0])&(o>0)&(yy<46);hy=np.where(h.any(1))[0]
        if len(hy) and b[0]-hy[-1]>2:g=np.where(h,o,0);o=np.where(h,0,o);g=sh(g,0,b[0]-hy[-1]);O[i]=np.where(g>0,g,o)
    return O
def g_skips(O,L,n):
    for i in(10,11,12,13,14,15,97,98,99,100,101,102):
        o=O[i];m=o>0;g=nd.gaussian_filter(o,1.)/np.maximum(nd.gaussian_filter(m.astype(float),1.),.05);O[i]=np.where(m,np.clip(o+1.0*(o-g),8,170),0)
    return O
def g_orga(O,L,n): # чешуя на правом плече — отражённая левая, темнее
    for i in range(12,78):
        o=O[i];ys=np.where((o>0).any(1))[0]
        if o.max()<60:continue
        s_=o[:,::-1];s_=sh(s_,1,0);m=(xx>58)&(yy>66)&(o>0)&(o<34)&(nd.uniform_filter((o<36).astype(float),5)>.75);v=np.where(s_>30,20+(s_-20)*.42,16);O[i]=np.where(m&(s_>0)&(s_<110),v,o)
    return O
def g_uriel(O,L,n):
    # уходит с закрытой головой, как ночью
    S=O[60].copy();b=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]+.5)/16;O[220]=np.where(b<.55,S,0);return O
