import sys;sys.argv=['x']
from color import *
I=np.load('/home/claude/tod2/out/cloak-color.npz')['I'];O='/home/claude/ovc/all/st/'
def save(n,fr):im=Image.fromarray(np.concatenate(fr,1)).quantize(255,dither=0);im.save(O+f'col-{n}.png')
for n in('morning','day','evening'):save(n,[view(i,n) for i in I])
old=Image.open(O+'cmp-cloak.png').convert('RGB');old.crop((0,112,old.width,224)).quantize(255,dither=0).save(O+'col-old.png')
N=np.array(Image.open(A+D['cloak'][0]).convert('RGB')).astype(float);save('night',[np.clip((N[:,i*112:i*112+112]/255)**.62*300,0,255).astype(np.uint8) for i in range(len(I))]) if 0 else Image.open(A+D['cloak'][0]).convert('RGB').quantize(255,dither=0).save(O+'col-night.png')
for n in('morning','day','evening','old','night'):print(n,Image.open(O+f'col-{n}.png').size,os.path.getsize(O+f'col-{n}.png')//1024)
