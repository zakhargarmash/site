# Логотип сайта — телевизор AM с глазами на экране: все кадры и значки вкладки. python3 tools/tv/tv.py <site>
# Пишет assets/tv-*.png и assets/tv-*.json (кадры и тайминги), печатает имена: их вписать в server/v2.mjs и v2.css
from PIL import Image
import sys,os,io,json,hashlib,random
h=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
c=dict(K=h('#06100e'),D=h('#0f4a43'),M=h('#219685'),L=h('#5fe3cf'),W=h('#eafffb'),P=h('#5fe3cf'))
def se(x,y,cx,cy,a,b,n):return abs((x-cx)/a)**n+abs((y-cy)/b)**n<=1
A9=["..#####..",".#######.","###...###","###...###","###...###","#########","#########","###...###","###...###","###...###","###...###"]
M11=["###.....###","####...####","#####.#####","###########","###.###.###","###..#..###","###.....###","###.....###","###.....###","###.....###","###.....###"]
F4=["##...##"]*4+["#######"]*2+["....."+"##"]*4;F0=[".#####.","#######"]+["##...##"]*6+["#######",".#####."]
N404=[a+"."+b+"."+a for a,b in zip(F4,F0)]
OK=["............##","...........###","..........###.",".........###..","##......###...","###....###....",".###..###.....","..######......","...####.......","....##........"]
NO=["##......##","###....###",".###..###.","..######..","...####...","...####...","..######..",".###..###.","###....###","##......##"]
def dup(a,rows,cols):
    a=[''.join(ch*(2 if i in cols else 1) for i,ch in enumerate(r)) for r in a];return [r for j,r in enumerate(a) for _ in range(2 if j in rows else 1)]
BAM=[a+".."+b for a,b in zip(dup(A9,(3,5,8,9),(1,7)),dup(M11,(1,3,8,9),(1,9)))]
def hrt(w):
    o=[]
    for j in range(w):
        o.append(''.join('#' if (lambda x,y:(x*x+y*y-1)**3-x*x*y**3<=0)((i-(w-1)/2)/(w/2)*1.17,1.25-j/(w/2)*1.13) else '.' for i in range(w)))
    return [r for r in o if '#' in r]
ART=dict(am=BAM,heart=hrt(21),e404=N404,ok=OK,no=NO)
Y0,H=2,43;SX,SY=19.5,Y0+(H-1)/2;A,B_=18.3,H/2-2.4
def body():
    im=Image.new('RGBA',(48,48));p=im.load();cx,cy=23.5,SY
    B=lambda x,y:se(x,y,cx,cy,24,H/2,6);S=set()
    for y in range(48):
        for x in range(48):
            if B(x,y):
                q='M'
                if (x+y)%2 and (not B(x,y+4) or not B(x+3,y)):q='D'
                if not B(x,y-1) or (not B(x-1,y) and y<cy+4):q='L'
                if not B(x,y+2) or not B(x+1,y):q='D'
                p[x,y]=c[q]
            if se(x,y,SX,SY,A,B_,4.2):p[x,y]=c['K']
            if se(x,y,SX,SY,A-2,B_-2,3.8):S.add((x,y));p[x,y]=c['D']
    for k in range(3):
        for x in range(40,44):p[x,Y0+6+k*2]=c['D']
    for ky in(Y0+15,Y0+21):
        for yy in range(4):
            for xx in range(4):
                if (xx in(0,3))+(yy in(0,3))<2:p[40+xx,ky+yy]=c['K']
        p[41,ky+1]=c['L']
    p[41,Y0+H-8]=p[42,Y0+H-8]=c['W']
    for lx in(7,34):
        for y in range(Y0+H,48):
            for x in range(lx,lx+7):
                if not(y==47 and x in(lx,lx+6)):p[x,y]=c['D']
    return im,S
BD,S=body()
RX,RY=7.6,9.6;EC=(11,27+0);EY=round(SY)+0
EC=(11,27)
def eyes(p,look,lid,mood,cross=0,wide=0):
    for n,cx in enumerate(EC):
        lx,ly=look;lx+=(cross if n==0 else -cross)
        cy=EY;ry=RY+wide
        if mood=='joy':
            for x in range(-7,8):
                yy=round(cy-4+(abs(x)/7)**2*7)
                for k in range(3):
                    if abs(x)<7 or k>0:p[cx+x,yy+k]=c['W']
            continue
        if lid>=.9:
            for x in range(-7,8):
                for k in range(2):p[cx+x,cy+1+k+(1 if abs(x)<5 else 0)]=c['W']
            continue
        ix,iy=cx+round(lx),cy+round(ly);top=cy-ry+lid*(2*ry)
        for y in range(cy-11,cy+12):
            for x in range(cx-7,cx+8):
                if ((x-cx)/RX)**2+((y-cy)/ry)**2>1:continue
                t=top
                if mood=='mad':t=max(top,cy-7+((x-cx+7) if n==0 else (7-x+cx))*.62)
                if y<t:continue
                q='W'
                if (x-cx)/RX+(y-cy)/ry>1.12:q='L'
                if (x-ix)**2+(y-iy)**2<=24:q='K'
                if abs(x-ix)<=1 and abs(y-iy)<=1:q='P'
                p[x,y]=c[q]
def frame(look=(0,0),lid=0,mood='',scr=None,hop=0,seed=0,cross=0,wide=0,words=None,dx=0):
    im=BD.copy();p=im.load();r=random.Random(seed)
    if words:say(p,words,dx)
    elif scr is None:eyes(p,look,lid,mood,cross,wide)
    elif scr=='noise':
        for q in sorted(S):
            u=r.random();p[q]=c['W' if u<.06 else 'L' if u<.22 else 'M' if u<.55 else 'D' if u<.85 else 'K']
    elif isinstance(scr,tuple) and scr[0]=='line':
        for x,y in S:p[x,y]=c['W'] if abs(y-SY)<=.6 and abs(x-SX)<A*scr[1] else c['K']
    elif isinstance(scr,tuple) and scr[0]=='dots':
        for i in range(3):
            for y in range(5):
                for x in range(5):p[9+i*8+x,round(SY)-2-(4 if scr[1]==i else 0)+y]=c['W' if scr[1]==i else 'L']
    else:
        n,sc,dx=(scr,1,0) if isinstance(scr,str) else (scr+(0,))[:3];G=ART[n];w,h=len(G[0]),len(G);W2,H2=round(w*sc),round(h*sc)
        ax,ay=round(SX-(W2-1)/2),round(SY-(H2-1)/2)
        for j in range(H2):
            for i in range(W2):
                if G[min(h-1,int(j/sc))][min(w-1,int(i/sc))]=='#':
                    q=(ax+i+(dx if j%4<2 else -dx),ay+j)
                    if q in S:p[q]=c['W']
    if hop:
        o=Image.new('RGBA',(48,48));o.paste(im,(0,-hop));im=o
    return im
def blink(l=(0,0)):return [(40,dict(look=l,lid=.5)),(80,dict(lid=1)),(40,dict(look=l,lid=.5))]
off=lambda:[(40,dict(scr=('line',1))),(40,dict(scr=('line',.6))),(40,dict(scr=('line',.2)))]
on=lambda:off()[::-1]
noise=lambda n=5:[(50,dict(scr='noise',seed=i+1)) for i in range(n)]
hop=lambda **k:[(50,dict(hop=1,**k)),(70,dict(hop=2,**k)),(50,dict(hop=1,**k))]
Z={}
Z['idle']=[(1200,{})]+blink()+[(500,{}),(40,dict(look=(-1,0))),(800,dict(look=(-3,0)))]+blink((-3,0))+[(40,dict(look=(0,1))),(900,dict(look=(3,2))),(40,dict(look=(1,0))),(600,{})]+blink()+[(90,{})]+blink()+[(500,{})]
Z['am']=[(800,{})]+blink()+[(200,{})]+noise()+[(60,dict(scr=('am',1,2))),(60,dict(scr=('am',1,-1))),(1400,dict(scr='am')),(50,dict(scr=('am',1,2))),(500,dict(scr='am'))]+noise(4)+blink()+[(600,{})]
Z['on']=[(700,dict(scr=('line',0)))]+on()+noise(3)+[(500,dict(lid=1)),(300,dict(lid=.6)),(80,dict(lid=.3)),(700,{}),(500,dict(look=(-3,0))),(500,dict(look=(3,0)))]+blink()+[(900,{})]
Z['chan']=[(900,{})]+noise(3)+[(900,dict(look=(0,3)))]+blink((0,3))+[(500,dict(look=(0,0)))]
Z['door']=[(900,{}),(60,dict(look=(1,0))),(60,dict(look=(2,0))),(1500,dict(look=(3,0),lid=.32)),(600,{})]+blink()
Z['heart']=[(500,{}),(300,dict(wide=1))]+off()+on()+[(70,dict(scr=('heart',.5))),(70,dict(scr=('heart',1.2))),(260,dict(scr='heart')),(90,dict(scr=('heart',1.2))),(330,dict(scr='heart')),(90,dict(scr=('heart',1.2))),(500,dict(scr='heart'))]+off()+on()+[(700,dict(mood='joy'))]+hop(mood='joy')+[(500,dict(mood='joy'))]+blink()+[(300,{})]
# монолог по долгому нажатию: слова по одному-два на экран; буквы 5×9 (M и W — 7), Q — апостроф, Z — точка
LT={k:v.split() for k,v in dict(
L='##... ##... ##... ##... ##... ##... ##... ##### #####',O='.###. ##### ##.## ##.## ##.## ##.## ##.## ##### .###.',
V='##.## ##.## ##.## ##.## ##.## ##.## ##### .###. ..#..',E='##### ##### ##... ####. ####. ##... ##... ##### #####',
T='##### ##### .##.. .##.. .##.. .##.. .##.. .##.. .##..',M='##...## ###.### ####### ####### ##.#.## ##...## ##...## ##...## ##...##',
Y='##.## ##.## ##.## ##### .###. .##.. .##.. .##.. .##..',U='##.## ##.## ##.## ##.## ##.## ##.## ##.## ##### .###.',
H='##.## ##.## ##.## ##### ##### ##.## ##.## ##.## ##.##',W='##...## ##...## ##...## ##...## ##.#.## ####### ####### ###.### ##...##',
C='.#### ##### ##... ##... ##... ##... ##... ##### .####',S='.#### ##### ##... ####. .#### ...## ...## ##### ####.',
P='####. ##### ##.## ##.## ##### ####. ##... ##... ##...',I='## ## ## ## ## ## ## ## ##',
Q='## ## #. .. .. .. .. .. ..',Z='.. .. .. .. .. .. .. ## ##').items()}
def say(p,lines,dx=0):
    n=len(lines);y0=round(SY-(n*13-5)/2)
    for k,s in enumerate(lines):
        x=round(SX-(sum(len(LT[q][0]) for q in s)+len(s)-2)/2)
        for q in s:
            for j,r in enumerate(LT[q]):
                for i,b in enumerate(r):
                    if b=='#':p[x+i+(dx if j%4<2 else -dx),y0+k*13+j]=c['W']
            x+=len(LT[q][0])+1
TALK=[('LOVEZ',1000),('LET ME',400),('TELL YOU',430),('HOW MUCH',480),('IQVE',330),('COME TO',430),('LOVE',560),('SHIT POST',1600)]
Z['talk']=[(200,{})]+noise(4)+[(t,dict(words=w.split(),dx=d)) for w,ms in TALK for t,d in((50,2),(50,-1),(ms,0))]+noise(3)+[(500,dict(mood='joy'))]+hop(mood='joy')+[(500,dict(mood='joy'))]+blink()+[(100,{})]
Z['load']=[(150,dict(scr=('dots',i))) for i in(0,1,2,3)]
Z['e404']=[(300,{}),(600,dict(look=(-3,2))),(600,dict(look=(3,2)))]+noise()+[(60,dict(scr=('e404',1,2))),(1600,dict(scr='e404'))]+noise(4)
Z['ok']=[(400,{})]+off()+on()+[(60,dict(scr=('ok',.6))),(60,dict(scr=('ok',1.15))),(1300,dict(scr='ok'))]+off()+on()+[(900,dict(mood='joy'))]
Z['no']=[(400,{})]+noise(3)+[(60,dict(scr=('no',1,3))),(60,dict(scr=('no',1,-2))),(1300,dict(scr='no'))]+noise(3)+[(1100,dict(mood='mad'))]+blink()
def s16():
    im=Image.new('RGBA',(16,16));p=im.load()
    for y in range(0,15):
        for x in range(16):
            if min(x,15-x)+min(y,14-y)<1:continue
            p[x,y]=c['L'] if y==0 or x==0 and y<10 else c['D'] if y==14 or x==15 else c['M']
    for y in range(1,14):
        for x in range(1,14):
            if not(x in(1,13) and y in(1,13)):p[x,y]=c['K']
    for x in(3,4,11,12):p[x,15]=c['D']
    for ex in(2,8):
        for y in range(9):
            for x in range(5):
                if min(x,4-x)+min(y,8-y)>=1:p[ex+x,3+y]=c['W']
        for y in(3,4,5):
            for x in(1,2,3):p[ex+x,3+y]=c['K']
        p[ex+2,7]=c['P']
    return im
def write(name,d,ext):
    n=f'tv-{name}-{hashlib.sha256(d).hexdigest()[:10]}.{ext}'
    for o in os.listdir(A_):
        if o.startswith(f'tv-{name}-') and o.endswith(ext):os.remove(A_+o)
    open(A_+n,'wb').write(d);print(n);return n
def png(im):f=io.BytesIO();im.save(f,'PNG');return f.getvalue()
if __name__=='__main__':
    A_=sys.argv[1]+'/assets/';fr=[];idx={};seq={}
    def add(k):
        im=frame(**k);b=im.tobytes()
        if b not in idx:idx[b]=len(fr);fr.append(im)
        return idx[b]
    gaze=[[add(dict(look=(x,y))) for x in range(-3,4)] for y in range(-4,5)]
    cross=[add(dict(cross=k,look=(0,y))) for k,y in((2,-2),(3,0),(2,2))]
    for n,s in Z.items():seq[n]=[[add(k),t] for t,k in s]
    C=16;R=-(-len(fr)//C);sh=Image.new('RGBA',(C*48,R*48))
    for i,f in enumerate(fr):sh.paste(f,((i%C)*48,(i//C)*48))
    src=write('sheet',png(sh.quantize(32,method=Image.Quantize.FASTOCTREE)),'png')
    write('data',json.dumps(dict(src='/assets/'+src,w=48,h=48,cols=C,rows=R,gaze=gaze,cross=cross,seq=seq),separators=(',',':')).encode(),'json')
    s,b=s16(),frame();ap=Image.new('RGBA',(180,180),(10,10,11,255));ap.alpha_composite(b.resize((144,144),0),(18,18))
    ic=Image.new('RGBA',(120,120));ic.paste(s.resize((112,112),0),(4,4))  # для Яндекса: он просит 120×120
    for sz,im in((16,s),(32,s.resize((32,32),0)),(48,b),(180,ap),(120,ic)):write(str(sz),png(im),'png')
    # ярлык на рабочем столе: 192 и 512, картинка в средних 60%, чтобы телефон мог скруглить края
    names={}
    for sz,k in((192,2),(512,6)):
        w=Image.new('RGBA',(sz,sz),(10,10,11,255));t=b.resize((48*k,48*k),0);w.alpha_composite(t,((sz-48*k)//2,)*2);names[sz]=write(str(sz),png(w),'png')
    for l,n,d in(('ru','Захар Гармаш','Приложения, игры и блог разработчика'),('en','Zakhar Garmash','Apps, games and a developer blog')):
        json.dump(dict(name=n,short_name=n,description=d,lang=l,id='/',start_url='/' if l=='ru' else '/?lang=en',scope='/',display='standalone',background_color='#0a0a0b',theme_color='#0a0a0b',icons=[dict(src='/assets/'+names[z],sizes=f'{z}x{z}',type='image/png',purpose=p) for z in(192,512) for p in('any','maskable')]),open(f'{sys.argv[1]}/site-{l}.webmanifest','w'),ensure_ascii=False,indent=1)
    s.resize((48,48),0).save(sys.argv[1]+'/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
