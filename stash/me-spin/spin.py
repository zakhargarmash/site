import numpy as np,base64,io
from PIL import Image as I
V=np.load('pix.npy');F,R,B,L=V
import cv2
K=F.copy();msk=np.zeros((128,128),np.uint8)
for cx in (52,80):msk[50:56,cx-5:cx+5]=1
rgb=cv2.inpaint(np.ascontiguousarray(F[...,:3]),msk,3,cv2.INPAINT_TELEA);K[...,:3]=np.where(msk[...,None]>0,rgb,F[...,:3])
dark=F[...,:3][F[...,3]>0];dark=dark[dark.sum(1).argsort()[len(dark)//40]]
for cx in (52,80):
    for dx in range(-4,5):K[54+(1 if abs(dx)>=3 else 0),cx+dx,:3]=dark
fr=[F,K,R,B,L]
sheet=np.concatenate(fr,1)
I.fromarray(sheet).save('/home/claude/shots/me-sprites.png',optimize=True)
S="000000001000000000222233334444000222333444000222333444002233440022334402340234023402340234023402340234023402340000000000100000044332204320432043204320432000000000000000000"
G=128;pal=I.fromarray(sheet[...,:3]).quantize(colors=255)
gif=[]
for c in S:
    f=fr[int(c)];p=I.fromarray(f[...,:3]).quantize(palette=pal,dither=I.Dither.NONE);a=np.array(p);a[f[...,3]==0]=255
    q=I.fromarray(a,'P');q.putpalette(pal.getpalette());gif.append(q.resize((384,384),I.NEAREST))
gif[0].save('/home/claude/shots/me-spin.gif',save_all=True,append_images=gif[1:],duration=125,loop=0,disposal=2,transparency=255)
b=io.BytesIO();I.fromarray(sheet).quantize(colors=48,dither=I.Dither.NONE).save(b,'PNG',optimize=True)
open('/tmp/b64.txt','w').write(base64.b64encode(b.getvalue()).decode());print(len(open('/tmp/b64.txt').read()))
I.fromarray(K).resize((384,384),I.NEAREST).save('/tmp/blink.png')
