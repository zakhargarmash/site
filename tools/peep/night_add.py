# Ночные добавки: Скакун целиком в подходе и уходе, волосы Владыки, крылья и ряса Урила вблизи.
# Данные о форме берёт из дневной сборки (day/build.py пишет их в /tmp). Имена файлов в guests.js меняет сам.
import os,re,hashlib,glob,numpy as np
from PIL import Image
import scipy.ndimage as nd
import skips as K
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../')
lum=lambda f:f[...,0]*.299+f[...,1]*.587+f[...,2]*.114
yy,xx=np.mgrid[0:112,0:112];IN=np.hypot(xx-56,yy-54)<=44.6
def ramp(S,a): # синие тона самого гостя
    q=S[20:95,a*112+20:a*112+92].reshape(-1,3);u=np.unique(q,axis=0).astype(int);u=u[u[:,2]>u[:,0]];l=lum(u.astype(float));k=np.argsort(l);return u[k],l[k]
def paint(S,i,m,v,u,l):
    f=S[:,i*112:i*112+112];j=np.abs(np.asarray(v,float)[...,None]-l).argmin(-1);f[m]=u[j][m]
def uriel(S):
    u,l=ramp(S,60);BV=np.load('/tmp/uriel-night.npz')['B'].astype(float);L=lambda i:lum(S[:,i*112:i*112+112].astype(float));fc=(xx>40)&(xx<74)&(yy>38)&(yy<76);b0=np.percentile(L(60)[fc],80)
    P={i:np.load(f'/tmp/ur-{i}.npy') for i in range(60,220)}
    for i in range(36,232):
        k=min(1.,np.percentile(L(i)[fc],80)/b0);
        if k<.25:continue
        m=(BV>0)&~P.get(i,P[60])&IN&(L(i)<36)
        if i>=150 and i<220:m&=~((xx>52)&(xx<70)&(yy>58)&(yy<80))
        v=np.where((yy%3==2),BV*.33,BV*.42)*k;paint(S,i,m,np.maximum(v,2),u,l)
    return S
def hun(S):
    u,l=ramp(S,30);L=lambda i:lum(S[:,i*112:i*112+112].astype(float));fc=(xx>40)&(xx<76)&(yy>40)&(yy<76);b0=np.percentile(L(30)[fc],80);h0=np.load('/tmp/hn-30.npy')
    ge=lambda i:L(i)[44:50,46:54].mean()-L(i)[56:62,46:54].mean();g0=ge(30) # очки ярче щеки — значит, гость в кадре есть
    for i in range(S.shape[1]//112):
        k=min(1.,np.percentile(L(i)[fc],80)/b0)
        if k<.3 or ge(i)<g0*.2:continue
        p=f'/tmp/hn-{i}.npy';h=np.load(p) if 11<i<92 and os.path.exists(p) else h0;sk=np.load('/tmp/hn-face.npy')|h;h=h&IN&(L(i)<70)
        r=h&~nd.binary_erosion(sk);r2=h&~nd.binary_erosion(sk,iterations=2)&~r
        s=h&((xx*2+yy)%11==0)&(yy<40)&~r&~r2;v=np.where(r,34,np.where(r2,14,np.where(s,13,4)))*k+(1-k)*L(i)*.6;paint(S,i,h,np.maximum(v,2),u,l)
    return S
def jug(S): # уход: руки, живот и ноги в тени, форма — из дневных кадров
    u,l=ramp(S,60);D=np.load('/tmp/peepday/jug.npz')['o'].astype(float);L=lambda i:lum(S[:,i*112:i*112+112].astype(float))
    for i in range(122,134):
        d=D[i];n=L(i);lit=nd.binary_opening(nd.gaussian_filter(n,1.2)>34,np.ones((5,5)));m=(d>0)&IN&~nd.binary_erosion(lit)&(n<40);k=np.interp(i,[122,128,133],[1,.8,.4])
        e=(d>0)&~nd.binary_erosion(d>0);f=nd.distance_transform_edt(~lit);v=np.where(e|(d<30),3,(26+.06*d)*np.exp(-f/60)*np.where(yy%3==2,.8,1))*k+(1-k)*n*.8;paint(S,i,m,np.maximum(v,2),u,l)
    return S
def main(names=('skips','uriel','hun','jug')):
    js=open(B+'guests.js').read()
    for n in names:
        old=re.search(rf'peep-{n}-anim-[0-9a-f]+\.png',js)[0];src=os.path.dirname(os.path.abspath(__file__))+f'/day/src/{n}.png';S=np.array(Image.open(src).convert('RGB'))
        S={'skips':K.night,'uriel':uriel,'hun':hun,'jug':jug}[n](S)
        im=Image.fromarray(S);c=im.getcolors(1<<24);im=im.quantize(min(256,len(c)),dither=0);im.save('/tmp/na.png','PNG',optimize=True);b=open('/tmp/na.png','rb').read();new=f'peep-{n}-anim-{hashlib.sha256(b).hexdigest()[:10]}.png'
        print(n,len(c),'цветов, сдвиг',np.abs(np.array(im.convert('RGB')).astype(int)-S).max(),len(b)//1024,'КБ',new);open(B+'assets/'+new,'wb').write(b);js=js.replace(old,new)
        if new!=old:os.remove(B+'assets/'+old)
    open(B+'guests.js','w').write(js)
if __name__=='__main__':main()
