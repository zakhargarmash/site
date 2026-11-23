import numpy as np,cv2
from PIL import Image as I
from rembg import remove,new_session
ses=new_session('u2net_human_seg')
U='/mnt/user-data/uploads/'
# (файл, масштаб к фронту, глаз y, центр головы x) в координатах исходника
SRC={'F':('/home/claude/repo-site/assets/profile-photo.webp',1.0,None,None),
     'R':(U+'d33f4824-image.jpg',85/160,265,285),
     'B':(U+'528a9524-image.jpg',85/160,262,298),
     'L':(U+'65dc800b-image.jpg',85/160,255,320)}
def prep(k):
    p,sc,ey,cx=SRC[k];im=I.open(p).convert('RGB');rgba=remove(im,session=ses).convert('RGBA')
    a=np.array(rgba)
    if k=='F':c=a[14:302,22:310]
    else:
        a=cv2.resize(a,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
        ey,cx=int(ey*sc),int(cx*sc);y0,x0=ey-116,cx-144
        c=np.zeros((288,288,4),np.uint8);H,W=a.shape[:2]
        ys,xs=max(0,y0),max(0,x0);ye,xe=min(H,y0+288),min(W,x0+288)
        c[ys-y0:ye-y0,xs-x0:xe-x0]=a[ys:ye,xs:xe]
    return c
C={k:prep(k) for k in SRC}
np.save('crops.npy',np.stack([C[k] for k in 'FRBL']))
o=I.new('RGBA',(4*288,288),(90,90,90,255))
for i,k in enumerate('FRBL'):o.alpha_composite(I.fromarray(C[k]),(i*288,0))
o.save('/tmp/crops.png')
