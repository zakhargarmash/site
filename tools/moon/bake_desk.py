# Запекание лунного света для комнаты блога: окно = прямоугольный источник рассеянного света.
# Геометрия снята с картинки (пиксели арта 336×189): стена z=0, пол от y=157, стол высотой 38 и глубиной 32 у стены,
# Виктор — плоская фигура на глубине Dv перед столом. Освещённость считается по формуле для площадного источника
# (cos·cos/r²) с проверкой: закрыт ли луч столешницей или фигурой Виктора.
import numpy as np, sys, json
from PIL import Image
from scipy import ndimage
W,H=336,189
art=np.array(Image.open('/tmp/desk_art.png').convert('RGB')).astype(float)
spr=np.array(Image.open('/home/claude/site/assets/vk-seat-074dd7b1db.png').convert('RGBA'))[...,3]>128
FLOOR_Y=157.0; F=9/32; HT=38.0; DT=32.0; TX0,TX1=208.0,346.0
VK=(306.0,176.0,88.0); VS=VK[2]/189; VX0=VK[0]-VK[2]*107/189/2; VY0=VK[1]-VK[2]; DV=(VK[1]-FLOOR_Y)/F
# точки окна: 4 стекла
xs=np.concatenate([np.linspace(288,301,5),np.linspace(306,319,5)])
hs=FLOOR_Y-np.concatenate([np.linspace(46,61,5),np.linspace(66,86,6)])
SX,SH=[a.ravel() for a in np.meshgrid(xs,hs)]
def vk_block(X,h):  # точка плоскости Виктора (X, высота h) закрыта его силуэтом?
    u=np.floor((X-VX0)/VS).astype(int); v=np.floor((VK[1]-h-VY0)/VS).astype(int)
    ok=(u>=0)&(u<107)&(v>=0)&(v<189)
    out=np.zeros(X.shape,bool); out[ok]=spr[v[ok],u[ok]]; return out
yy,xx=np.mgrid[0:H,0:W]; px=xx+.5; py=yy+.5
E=np.zeros((H,W))
# --- пол
floor=(yy>=158)
for (a,b,c,d) in [(212,130,222,167),(315,130,324,167)]: floor&=~((xx>=a)&(xx<b)&(yy>=c)&(yy<d))
D=(py-FLOOR_Y)/F
acc=np.zeros((H,W))
for xw,hw in zip(SX,SH):
    r2=(px-xw)**2+hw**2+D**2
    e=hw*D/r2**2
    t=HT/hw; xt=px+(xw-px)*t; dt=D*(1-t)
    blk=(xt>=TX0)&(xt<=TX1)&(dt<=DT)
    for dv in np.arange(DV-20,DV+.1,2.5):   # у Виктора с табуретом есть глубина: от задних ножек до носков
        tt=np.clip((D-dv)/np.maximum(D,1e-6),0,1); Xv=px+(xw-px)*tt; hv=hw*tt
        blk|=(D>dv)&vk_block(Xv,hv)
    acc+=np.where(blk,0,e)
E[floor]=(acc/len(SX))[floor]
# --- столешница
table=(yy>=119)&(yy<=128)&(xx>=215-(yy-119)*8/9)&(xx<=322+(yy-119)*7/9)
Dt_=(py-119)/10*DT
acc=np.zeros((H,W))
for xw,hw in zip(SX,SH):
    hh=hw-HT; r2=(px-xw)**2+hh**2+Dt_**2
    acc+=hh*np.maximum(Dt_,0)/r2**2
Et=acc/len(SX)
E[table]=Et[table]
ref=Et[table].max()
E/=ref
# предметы на столе выше заднего края (перо, бумага): та же освещённость, что у стола под ними
lum=art@np.array([.3,.59,.11])
for (a,b,c,d,thr) in [(282,108,296,119,95),(264,114,281,119,150)]:
    m=(xx>=a)&(xx<b)&(yy>=c)&(yy<d)&(art[...,0]>thr)
    E[m]=np.maximum(E[m],(Et/ref)[121][xx[m]])
# отражённый от стола свет на стене прямо над ним (слабый)
col=np.zeros(W+80); col[40:40+W]=np.where(table.any(0),(Et/ref)[119:129].mean(0),0); col=ndimage.gaussian_filter1d(col,6)[40:40+W]
wall=(yy<119)&(yy>=84)&(E==0)
E[wall]=(.10*col[None,:]*np.exp(-(119-py)/7))[wall]
np.save('/tmp/moon/E.npy',E)
P=json.load(open('/tmp/moon/params.json'))
Ed=np.clip((np.clip(E,0,None)**P['gamma']-P['toe'])/(1-P['toe']),0,1)
alb=P['a0']+(1-P['a0'])*np.sqrt(np.clip(lum,0,255)/255)
tint=np.array(P['tint'])
light=np.clip(255*P['k']*(Ed*alb)[...,None]*tint,0,255)
Image.fromarray(light.astype(np.uint8)).save('/tmp/moon/light.png')
# --- основа: пол без нарисованных синих пятен + мягкая тень у касания пола
base=np.zeros((H,W,4),np.uint8)
blue=(yy>=156)&(xx>=278)&((art[...,2]>art[...,0]+10)|((art[...,2]>art[...,1])&(art[...,2]>art[...,0])))
blue=ndimage.binary_dilation(blue,iterations=1)&(yy>=156)&(xx>=278)
clean=~blue
for y in range(156,H):
    row=np.where(blue[y])[0]
    if not len(row): continue
    ok=np.where(clean[y,283:])[0]
    med=np.median(art[y,283:][ok],0) if len(ok)>6 else np.array([40,17,9.])
    sy=158+(y-158)%9 if y>=158 else y
    src=art[sy,row-62]; sm=np.median(art[sy,221:276],0)
    base[y,row,:3]=np.clip(src*(med.sum()/max(sm.sum(),1)),0,255); base[y,row,3]=255
ao=np.zeros((H,W))
cols=np.arange(107)
for u in cols:
    v=np.where(spr[:,u])[0]
    if not len(v): continue
    x=int(VX0+u*VS); y=int(VY0+(v.max()+1)*VS)
    if 0<=x<W and 0<=y<H: ao[y,x]=1; 
    if 0<=x<W and 0<=y-1<H: ao[y-1,x]=max(ao[y-1,x],.7)
ao=ndimage.gaussian_filter(ao,(0.9,1.6))*P['ao']
ao=np.clip(ao,0,.75)*floor
m=base[...,3]>0
base[m,:3]=(base[m,:3]*(1-ao[m])[:,None]).astype(np.uint8)
m2=(~m)&(ao>0.01); base[m2,3]=(ao[m2]*255).astype(np.uint8)
Image.fromarray(base).save('/tmp/moon/base.png')
# предпросмотр
bimg=art.copy(); a_=base[...,3:4]/255.; bimg=bimg*(1-a_)+base[...,:3]*a_
prev=np.clip(bimg+light,0,255)
sp=Image.open('/home/claude/site/assets/vk-seat-074dd7b1db.png').convert('RGBA'); sw=int(round(VK[2]*107/189)); sp=sp.resize((sw,int(VK[2])),Image.LANCZOS); sa=np.array(sp).astype(float)
x0=int(round(VX0)); y0=int(VY0); reg=prev[y0:y0+sa.shape[0],x0:x0+sa.shape[1]]; al=sa[...,3:4]/255.; reg[:]=reg*(1-al)+sa[...,:3]*.45*al
prev=prev.astype(np.uint8)
def up(a,z=5,box=(196,90,336,189)): return Image.fromarray(a).crop(box).resize(((box[2]-box[0])*z,(box[3]-box[1])*z),Image.NEAREST)
em=(np.clip(Ed,0,1)*255).astype(np.uint8)
s=Image.new('RGB',(1410,1000)); s.paste(up(np.stack([em]*3,-1)),(0,0)); s.paste(up(prev),(705,0)); s.paste(up(bimg.astype(np.uint8)),(0,500)); s.paste(up(light.astype(np.uint8)),(705,500)); s.save('/tmp/moon/prev.png'); up(prev,7,(216,96,336,189)).save('/tmp/moon/prev_big.png'); Image.fromarray(prev).resize((W*3,H*3),Image.NEAREST).save('/tmp/moon/prev_full.png')
print('ref',ref,'floor max',E[floor].max(),'DV',DV)
