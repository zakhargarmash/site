# Телевизор AM для иконки вкладки: рисунок по сетке 16×16 и подробный 48×48. python3 -I tools/iam/tv.py <site>
from PIL import Image
import math
# палитры: бирюзовая — с гостя, оранжевая — сайта
T=dict(hi='#5fe6d3',body='#23988a',lo='#125a52',bz='#020807',s0='#0c3b38',s1='#14665f',s2='#1f8a7e',tx='#dcfff8',kn='#7ff5e3')
O=dict(hi='#ffc08a',body='#e8833f',lo='#94481a',bz='#0a0504',s0='#3a1706',s1='#6b2e0e',s2='#944515',tx='#fff1e0',kn='#ffe0b8')
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))+(255,)
G16={'AM':["..#...#...#","",""],}
AM=["###.#...#","#.#.##.##","###.#.#.#","#.#.#...#","#.#.#...#"]
HE=[".##.##.","#######","#######",".#####.","..###..","...#..."]
EY=["##.....##","###...###",".###.###.","..##.##.."]
EY=["##.....##","####.####","####.####",".##...##."]
def put(p,art,x,y,c,s=1):
    for j,r in enumerate(art):
        for i,ch in enumerate(r):
            if ch=='#':
                for a in range(s):
                    for b in range(s):p[x+i*s+a,y+j*s+b]=c
def tv16(P,art,col=None,full=False):
    c={k:rgb(v) for k,v in P.items()};im=Image.new('RGBA',(16,16));p=im.load()
    y0,y1=1,13
    for y in range(y0,y1+1):
        for x in range(16):
            e=min(x,15-x)+min(y-y0,y1-y)
            if e<1:continue
            p[x,y]=c['hi'] if y==y0 or (x==0 and y<8) else c['lo'] if y==y1 else c['body']
    X0,X1,Y0,Y1=1,12,2,12   # чёрная рамка, экран внутри
    for y in range(Y0,Y1+1):
        for x in range(X0,X1+1):
            cor=(x in(X0,X1)) and (y in(Y0,Y1))
            if not cor:p[x,y]=c['bz']
    for y in range(Y0+1,Y1):
        for x in range(X0+1,X1):p[x,y]=c['s1'] if y%2 else c['s0']
    for x,y in((X0+1,Y0+1),(X1-1,Y0+1),(X0+1,Y1-1),(X1-1,Y1-1)):p[x,y]=c['bz']
    p[14,4]=c['bz'];p[14,6]=c['bz'];p[14,9]=c['kn'];p[14,10]=c['kn']
    for x in(3,4,11,12):p[x,14]=c['lo']
    w=len(art[0]);h=len(art)
    put(p,art,X0+1+(10-w+1)//2 if w<10 else X0+1,Y0+1+(9-h+1)//2,col or c['tx'])
    return im
def tv48(P,art,col=None,s=3):
    N=48;c={k:rgb(v) for k,v in P.items()};im=Image.new('RGBA',(N,N));p=im.load()
    def sq(x,y,cx,cy,a,b,n):return (abs((x-cx)/a)**n+abs((y-cy)/b)**n)
    B=[[0,2],[3,1]]
    for y in range(N):
        for x in range(N):
            v=sq(x,y,23.5,21.5,24,19.5,7)
            if v<=1:
                top=sq(x,y-1.6,23.5,21.5,24,19.5,7)>1;q=c['hi'] if sq(x,y-1.2,23.5,21.5,24,19.5,7)>1 or 0 else c['body']
                if y>36 or x>44:q=c['lo'] if (x+y)%2 or y>38 else c['body']
                if y<21.5 and sq(x,y-1.2,23.5,21.5,24,19.5,7)>1:q=c['hi']
                p[x,y]=q
            v=sq(x,y,19.5,21,17.6,16.6,4.2)
            if v<=1:p[x,y]=c['bz']
            v=sq(x,y,19.5,21,15.4,14.2,3.4)
            if v<=1:
                g=1-math.hypot((x-19.5)/17,(y-20)/15);k=g*2.6+(B[y%2][x%2]/4-.4)
                q=c['s2'] if k>1.45 else c['s1'] if k>.55 else c['s0']
                if y%3==2:q=c['s0'] if q!=c['s2'] else c['s1']
                p[x,y]=q
    for y in(9,11,13,15):
        for x in range(40,45):p[x,y]=c['lo']
    for cy in(22,29):
        for y in range(cy-2,cy+2):
            for x in range(40,44):
                if (x in(40,43)) and (y in(cy-2,cy+1)):continue
                p[x,y]=c['bz'] if x>40 and y>cy-2 else c['hi']
    p[41,35]=p[42,35]=p[41,34]=p[42,34]=c['kn']
    for y in range(41,45):
        for x in list(range(8,14))+list(range(33,39)):p[x,y]=c['lo'] if y<44 else c['bz']
    w=len(art[0])*s;h=len(art)*s;x0=20-w//2;y0=21-h//2
    # свечение вокруг букв
    for j in range(-1,h+1):
        for i in range(-1,w+1):
            if any(0<=(i+a)//s<len(art[0]) and 0<=(j+b)//s<len(art) and i+a>=0 and j+b>=0 and art[(j+b)//s][(i+a)//s]=='#' for a in(-1,0,1) for b in(-1,0,1)):p[x0+i,y0+j]=c['s2']
    put(p,art,x0,y0,col or c['tx'],s)
    return im
R=rgb('#ff6a5a')
import sys,os,io,hashlib
A=sys.argv[1]+'/assets/'
for key,P in (('a',dict(T,tx='#f4c542',kn='#f4c542')),('b',T)):   # а — бирюзовый с жёлтым, б — бирюзовый
    s,b=tv16(P,AM),tv48(P,AM)
    ap=Image.new('RGBA',(180,180),(10,10,11,255));q=b.resize((144,144),0);ap.alpha_composite(q,(18,20))
    for sz,im in ((16,s),(32,s.resize((32,32),0)),(48,b),(180,ap)):
        f=io.BytesIO();im.save(f,'PNG');d=f.getvalue();n=f'tv-{key}-{sz}-{hashlib.sha256(d).hexdigest()[:10]}.png'
        for o in os.listdir(A):
            if o.startswith(f'tv-{key}-{sz}-'):os.remove(A+o)
        open(A+n,'wb').write(d);print(n)
