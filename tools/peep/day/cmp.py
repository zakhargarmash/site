# было/стало по каждому кадру: 3 ряда — было, стало, разница (красное — стёрто, зелёное — добавлено, жёлтое — перерисовано)
from build import *
import json
LV=[0,6,14,20,26,34,46,58,72,86,100,116,130,145,160,180]
T_=np.zeros(256,np.uint8)
for v in range(1,256):T_[v]=1+np.abs(np.array(LV[1:])-v).argmin()
B='/home/claude/before/';O='/home/claude/ovc/all/st/';R_=(R<47.2)&ring(F);bg=np.array(Image.open('/home/claude/ovc/all/bg-day.png').convert('RGB')).astype(float)
lut=ramp(T['day']['g'],np.array(LV,float));vg=(1-.45*(np.round(np.clip((R-38)/9,0,1)**2*4)/4))[...,None];info={}
def pic(o):q=np.where(R_,T_[o],0);return np.where((q>0)[...,None],lut[q]*vg,bg),q
def diff(p,r,a,ch):
    g=p.mean(-1,keepdims=True)*.38+18;v=np.repeat(g,3,-1);v[r]=(235,60,60);v[a]=(60,215,110);v[ch]=v[ch]*.4+np.array((230,190,60))*.6;return v
def save(n,rows):
    S=np.concatenate([np.concatenate(r,1) for r in rows],0).clip(0,255).astype(np.uint8);im=Image.fromarray(S).quantize(220,dither=0);im.save(O+f'cmp-{n}.png')
nm=json.load(open('/home/claude/ovc/all/meta.json'))
for k in D:
    a=np.load(B+f'out/{k}.npz')['o'];b=np.load(f'out/{k}.npz')['o'];X=[[],[],[]];st=[]
    for i in range(len(b)):
        p,q=pic(a[min(i,len(a)-1)]);u,w=pic(b[i]);r=(q>0)&(w==0);g=(q==0)&(w>0);c=(q>0)&(w>0)&(np.abs(np.array(LV)[q]-np.array(LV)[w])>22);X[0].append(p);X[1].append(u);X[2].append(diff(u,r,g,c));st.append((int(r.sum()),int(g.sum()),int(c.sum())))
    save(k,X);info[k]={'name':nm[k]['name'],'n':len(b),'st':st};print(k,'стёрто макс',max(s[0] for s in st),'кадров со стиранием >60:',sum(s[0]>60 for s in st),'добавлено макс',max(s[1] for s in st))
import glob,re
for k in('hun','uriel','jug'):
    pa=[p for p in glob.glob(B+f'night/peep-{k}-anim-*.png')];pa=max(pa,key=lambda p:Image.open(p).width);A_=np.array(Image.open(pa).convert('RGB')).astype(float);C_=np.array(Image.open(A+D[k][0]).convert('RGB')).astype(float);X=[[],[],[]];st=[]
    for i in range(C_.shape[1]//112):
        p,u=A_[:,i*112:i*112+112],C_[:,i*112:i*112+112];d=(np.abs(p-u).max(-1)>14);f=lambda x:np.clip((x/255)**.62*300,0,255);X[0].append(f(p));X[1].append(f(u));z=np.zeros_like(d);X[2].append(diff(f(u),z,z,d));st.append((0,0,int(d.sum())))
    save(k+'-n',X);info[k+'-n']={'name':nm[k]['name']+' ночью','n':len(st),'st':st}
json.dump(info,open('/home/claude/ovc/all/cmp.json','w'),ensure_ascii=False)
