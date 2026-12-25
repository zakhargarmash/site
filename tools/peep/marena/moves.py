"""Марена: анимации «стесняшка флиртует». python3 tools/peep/marena/moves.py <папка с синими кадрами> <куда>
Лицо и волосы — её исходные пиксели; двигаются зрачки, губы, румянец и вся фигура целиком. Глаза не закрываются."""
import sys,os
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[1:3]
def gif(n):
    g=Image.open(f'{SRC}/{n}.gif');r=[]
    for i in range(g.n_frames):g.seek(i);r.append(np.array(g.convert('RGB').resize((112,112),0)).astype(float))
    return r
B=np.array(Image.open(f'{SRC}/02-peephole.png').convert('RGB').resize((112,112),0)).astype(float)
yy,xx=np.mgrid[:112,:112];LENS=np.hypot(xx-56,yy-54)<41.5
INTRO=gif('intro');SCENE=INTRO[0]
SC=np.where(yy%3==0,.64,1.)[...,None] # строки камеры
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.+1/32
K=(3,6,12);HI=(150,195,255);GL=np.array((115,170,255.))
U=B/SC
M=np.zeros((112,112),bool) # фигура
for y in range(10,97):
    X=[x for x in range(31 if 58<y<76 else 27,88) if U[y,x].sum()>66 and U[y,max(x-1,0):x+2].sum()>150 and LENS[y,x]]
    if X:M[y,min(X):max(X)+1]=1
def face(look=(0,0),mouth=0,blush=0,star=1):
    """look=(вбок -2..2, вниз 0..1), mouth: 0 покой, 1 чуть улыбка, 2 улыбка, 3 смеётся, 4 «у», 5 рот приоткрыт, 6 «о»"""
    A=U.copy();lx,ly=look
    # правый глаз: белок, потом радужка
    for y,c in((50,(30,58,98)),(51,(64,114,188)),(52,(84,142,226))):
        for x in range(63,72):A[y,x]=c
    A[50,63]=A[50,71]=(16,30,52);A[52,63]=(64,114,190)
    x0=65+lx
    for y,a,b in((49,0,4),(50,0,4),(51,0,4),(52,0,4)):
        for x in range(x0+a,x0+b):A[y+(1 if ly and y>49 else 0) if y<52 or ly else y,x]=K
    if ly:A[50,x0:x0+4]=K
    A[52+ly,x0]=A[52+ly,x0+3]=(30,58,98)
    # левый глаз, он в тени
    for y,c in((50,(16,30,52)),(51,(42,78,130)),(52,(52,94,156)),(53,(48,86,144))):
        for x in range(41,49):A[y,x]=c
    A[52,40:42]=U[52,40:42];A[53,40:42]=U[53,40:42]
    x1=43+lx
    for y in(50,51,52):A[y+ly,x1:x1+4]=K
    A[50,x1:x1+4]=K;A[53+ly,x1+1:x1+3]=(16,30,52)
    if star:
        A[50+ly,x0+1]=HI;A[50+ly,x1+1]=np.array(HI)*.8
        if star>1:A[50+ly,x0+2]=HI;A[51+ly,x0+1]=HI;A[51+ly,x1+1]=np.array(HI)*.8;A[52+ly,x0+2]=(64,114,190)
    # губы
    sk=lambda y,a,b:A.__setitem__((slice(y,y+1),slice(a,b)),(61,110,184))
    D=(20,38,66);d=(36,68,114)
    if mouth:sk(71,52,62)
    if mouth in(1,2,3):
        A[71,54:60]=D;A[71,53]=A[71,60]=d;A[70,52]=A[70,61]=d
        if mouth>1:A[70,52]=A[70,61]=D;A[69,51]=A[69,62]=d
        if mouth==3:A[71,53:61]=D;A[72,54:60]=K;A[72,55:59]=(110,160,240);A[73,55:59]=D
        elif mouth==2:A[73,55:59]*=.8
    if mouth==4:A[70:73,55:59]=d;A[71,55:59]=D;A[70,56:58]=d;A[73,55:59]=(90,151,245)
    if mouth==5:A[71,53:60]=D;A[72,54:59]=D
    if mouth==6:A[71,54:59]=D;A[72,54:59]=K;A[73,55:58]=D
    if blush: # штрихи румянца
        for X0 in(41,45,65,69):
            for k in range(3):
                x,y=X0+2-k,57+k
                if M[y,x]:A[y,x]*=.8 if blush==1 else .56
    return A
def put(A,dx=0,dy=0,z=1.,ground=None):
    """фигура целиком в лесу, сдвиг в целых пикселях"""
    if not(dx or dy) and z==1:R=A
    else:
        R=(SCENE if ground is None else ground)/SC
        Y=np.round(54+(yy-54-dy)/z).astype(int);X=np.round(56+(xx-56-dx)/z).astype(int);ok=(Y>=0)&(Y<112)&(X>=0)&(X<112);Y,X=Y.clip(0,111),X.clip(0,111)
        q=ok&M[Y,X]&(Y<96);R=R.copy();R[q]=A[Y,X][q]
        if abs(dy)<=3 and abs(dx)<=2 or z>1: # на месте: за спиной тот же туман, что в покое
            g=U.copy();g[M]=np.array((3,7,13));g[M&(yy<80)]=np.array((8,15,26));g[q]=A[Y,X][q];R=g
            low=(yy>=94)&~q&M;R[low]=A[low]
    R=R*SC;C=B.copy()
    if abs(dx)>2 or abs(dy)>3:C=SCENE.copy() # у края глазка ничего не остаётся
    C[LENS]=R[LENS];return C
HEART=("0110110","1111111","1111111","0111110","0011100","0001000")
def heart(C,x,y,a=1.,small=0):
    H=("01010","11111","01110","00100") if small else HEART;C=C.copy()
    if a>.9: # тёмный контур, чтобы не терялось на лице
        for j,r in enumerate(H):
            for i,c in enumerate(r):
                if c=='1':
                    for q,w in((0,1),(1,0),(0,-1),(-1,0)):C[int(y)+j+q,int(x)+i+w]=(13,25,43)
    for j,r in enumerate(H):
        for i,c in enumerate(r):
            Y,X=int(y)+j,int(x)+i
            if c=='1' and LENS[Y,X] and a>BAY[Y%4,X%4]:C[Y,X]=GL if not(j==1 and i==1) else (200,222,255)
    return C
PATH=[(0,3),(1,1),(2,0),(4,-1),(6,0),(7,2),(7,4),(6,6),(4,8),(2,10),(0,12)] # правая половина сердца, x от центра
OUTL=[(-x,y) for x,y in PATH]+[(x,y) for x,y in PATH[::-1][1:]]
def fog(C,r,a,n=0):
    """дыхание на стекле, n — сколько сердца уже нарисовано пальцем (0..1)"""
    C=C.copy();d=np.hypot((xx-56)/1.15,yy-75)/max(r,.1);v=np.clip((1-d)*1.9,0,1)*a;q=LENS&(v>BAY[yy%4,xx%4]);cut=np.zeros((112,112),bool)
    P=OUTL[:int(round(n*len(OUTL)))]
    for (x0,y0),(x1,y1) in zip(P,P[1:]):
        for t in np.linspace(0,1,8):cut|=np.hypot(xx-(56+x0+(x1-x0)*t),yy-(69+y0+(y1-y0)*t))<1.15
    C[q&~cut]=GL*(.92 if a>.6 else .8);C[cut&q]*=.55;return C
F=face;P=put;A={}
S=lambda *a:[P(F(*q[0]),*q[1:]) for q in a]
N=(0,0);L1,L2,R1,R2=(-1,0),(-2,0),(1,0),(2,0);DL,DD=(-1,1),(0,1)
# подходит, замечает, что на неё смотрят, теряется и всё-таки улыбается
A['intro']=INTRO[:18]+S(((N,),),((N,),),((N,5),),((L1,0,1),),((L2,0,2),0,3),((L2,0,2),0,3),((L2,1,2),0,3),((L1,1,2),),((N,1,2),),((N,2,2,2),),((N,2,2,2),),((N,2,1),),((N,1,1),))
# украдкой: раз, другой, поймали
A['glance']=S(((N,),),((L2,),),((L2,),),((L2,1),),((N,1),),((N,1,1),),((R2,0,1),),((R2,0,2),),((R2,1,2),),((R1,1,2),),((N,2,2,2),),((N,2,2,2),),((N,1,1),),((N,),))
# говорит и то и дело отводит глаза
T=[(0,N),(5,N),(6,N),(5,N),(1,N),(5,L1),(6,L2),(5,L2),(0,L2),(6,L1),(5,N),(1,N),(5,N),(6,R1),(5,R1),(1,N),(2,N),(2,N)]
A['talk']=[P(F(l,m,1 if i>4 else 0)) for i,(m,l) in enumerate(T)]
# улыбка расцветает медленно, взгляд не отпускает
A['smile']=S(((N,),),((N,),),((N,1),),((N,1),),((N,1,1),),((N,2,1),),((N,2,1,2),),((N,2,2,2),),((N,2,2,2),),((N,2,2,2),),((DL,2,2),),((DL,2,2),),((N,2,2),),((N,1,1),),((N,0,1),))
# дышит на стекло и рисует пальцем сердечко
b=[fog(P(F(DD if 7<i<17 else N,*((6,0) if i<6 else (1,1) if i<17 else (2,2)))),*q) for i,q in enumerate([(0,0),(5,.5),(10,.8),(14,1),(17,1),(18,1),(18,1),(18,1)]+[(18,1,(k+1)/8) for k in range(8)]+[(18,1,1)]*6+[(18,.8,1),(18,.6,1),(17,.45,1),(16,.3,1),(14,.15,1)])]
A['breath']=S(((N,),),((N,5),))+b+S(((N,2,2,2),),((N,1,1),),((N,),))
# юркнула вниз, выглянули одни глаза, спряталась, выглянула снова и вылезла с улыбкой
h=lambda l,d,m=0,bl=2,st=1:P(F(l,m,bl,st),0,d)
A['hide']=[h(N,0,0,0),h(N,0,5,1),h(L1,3,0),h(DL,12),h(DD,27),h(DD,42),h(N,54),h(N,60),h(N,60),h(N,48),h(N,42),h(L2,39),h(L2,39),h(R2,39),h(R2,39),h(N,39),h(N,39,0,2,2),h(N,42),h(DD,54),h(DD,60),h(N,48),h(N,39),h(N,39,0,2,2),h(N,39,0,2,2),h(N,30,1),h(N,18,1),h(N,9,2),h(N,3,2),h(N,0,2,2,2),h(N,0,2,2,2),h(DL,0,2),h(N,0,1,1),h(N,0,0,0)]
# наклоняется рассмотреть, понимает, что близко, и отпрядывает
z=lambda l,k,m=0,bl=0,st=1:P(F(l,m,bl,st),0,0,k)
A['inspect']=[z(N,1),z(N,1),z(N,1.05),z(N,1.1),z(N,1.16),z(L2,1.16),z(L2,1.16),z(R2,1.16),z(R2,1.16),z(DD,1.16),z(N,1.16,0,0,2),z(N,1.16,0,1,2),z(N,1.16,5,2),z(L2,1.1,0,2),z(L2,1.05,0,2),z(L2,1,0,2),z(L1,1,1,2),z(N,1,1,2),z(N,1,2,2,2),z(N,1,1,1),z(N,1)]
# стреляет глазками: в угол, на нос, на тебя
A['eyes']=S(((N,1),),((L2,1),),((L2,1),),((DL,1),),((DD,1,1),),((DD,1,1),),((N,2,1,2),),((N,2,1,2),),((N,2,1),),((R2,1,1),),((R2,1,1),),(((1,1),1,1),),((DD,1,2),),((N,2,2,2),),((N,2,2,2),),((N,2,2),),((N,1,1),),((N,),))
# посылает поцелуй: сердечко всплывает по стеклу, сама смущается
k=S(((N,1),),((N,1,1),),((N,1,1,2),))+[z(N,1.05,4,1),z(N,1.1,4,1),z(N,1.1,4,1,2),z(N,1.1,4,1,2),z(N,1.05,4,1)]
fl=[(N,1,1),(N,1,2),(N,2,2),(N,2,2),(L1,2,2),(L2,1,2),(L2,1,2),(DL,1,2),(DL,1,2),(N,1,2),(N,2,2,2),(N,2,2,2),(N,1,1),(N,)]
for i,q in enumerate(fl):
    C=P(F(*q))
    if i<11:C=heart(C,53+np.round(3*np.sin(i*.8)),70-5.2*i,1 if i<8 else (.75,.5,.25)[i-8],i<1)
    if 3<=i<12:C=heart(C,60-np.round(2*np.sin(i*.9)),72-4.6*(i-3),1 if i<9 else (.75,.5,.25)[i-9],1)
    k.append(C)
A['kiss']=k
# смущается: взгляд вниз, голова ниже, украдкой обратно
A['shy']=S(((N,),),((N,0,1),),((L1,0,1),),((DL,0,2),0,3),((DL,0,2),0,3),((DL,1,2),0,3),(((-2,1),1,2),0,3),(((-2,1),1,2),0,3),((DL,1,2),0,3),((N,1,2),0,3),((N,1,2,2),0,3),((DL,1,2),0,3),((DD,2,2),0,3),((N,2,2,2),),((N,2,2,2),),((N,1,1),),((N,),))
# хихикает: плечи подпрыгивают, глаза блестят
A['giggle']=S(((N,1),),((N,2,1),))+[P(F((DL if 6<=i<9 else N),3 if i%2==0 else 2,2,2 if i%2==0 else 1),(0,0,0,0)[i%4],(-1,0)[i%2]) for i in range(12)]+S(((DL,2,2),),((L2,1,2),),((N,1,2),),((N,2,1,2),),((N,1),))
# выглядывает из-за края: спряталась, снова выглянула и вышла
s=lambda l,x,m=0,bl=1,st=1:P(F(l,m,bl,st),x,0)
A['side']=[s(N,0,0,0),s(R1,0),s(R1,8),s(R2,24),s(R2,44),s(R2,64),s(R2,64),s(L1,56),s(L1,46),s(L2,42),s(L2,42),s(L1,42,1,2),s(L1,42,1,2,2),s(R1,50,0,2),s(R1,64,0,2),s(L1,64,0,2),s(L1,46,1,2),s(L2,40,1,2),s(L2,40,2,2,2),s(L2,40,2,2,2),s(L1,28,2,2),s(L1,14,2,2),s(N,4,2,2),s(N,0,2,2,2),s(N,0,1,1),s(N,0,0,0)]
# уходит спиной вперёд, на полпути оставляет сердечко
back=INTRO[17:0:-1];e=S(((N,1,1),),((DL,1,2),),((DL,1,2),0,3),((N,2,2),0,3),((N,2,2,2),),((N,2,2,2),))
w=[]
for i,f in enumerate(back[:7]+[back[7]]*7+back[8:]+[SCENE]*3):
    if 8<=i<16:f=heart(f,56+np.round(3*np.sin((i-8)*.8)),58-5*(i-8),1 if i<13 else (.7,.45,.25)[i-13],0)
    w.append(f)
A['leave']=e+w
os.makedirs(OUT,exist_ok=True)
for n,fs in A.items():
    C=np.stack(fs).clip(0,255).round().astype(np.uint8);C=np.minimum((C.astype(int)+1)//2*2,255).astype(np.uint8)
    u,inv,c=np.unique(C.reshape(-1,3),axis=0,return_inverse=True,return_counts=True);inv=inv.ravel()
    if len(u)>256:
        k_=c.argsort()[::-1][:256];j=np.abs(u[:,None].astype(int)-u[k_][None]).max(-1).argmin(1);inv=j[inv];u=u[k_]
    im=[]
    for p in inv.reshape(C.shape[:3]).astype(np.uint8):m=Image.fromarray(p,'P');m.putpalette(u.tobytes());im.append(m.resize((336,336),0))
    im[0].save(f'{OUT}/{n}.gif',save_all=True,append_images=im[1:],duration=140,loop=0,optimize=False,disposal=1);print(n,len(fs),len(u))
