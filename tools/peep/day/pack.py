"""Дневные листы гостей глазка. python3 build.py [ключи] — собирает кадры в /tmp/peepday, затем python3 pack.py — пишет assets/peep-day-*.png и таблицу для DAYS в guests.js"""
import hashlib,io,glob,os,json
from build import *
LV=[0,6,14,20,26,34,46,58,72,86,100,116,130,145,160,180];T_=np.zeros(256,np.uint8)
for v in range(1,256):T_[v]=1+np.abs(np.array(LV[1:])-v).argmin()
tab={};tot=0
for k in D:
    o=np.load(f'/tmp/peepday/{k}.npz')['o'];q=T_[o];im=Image.fromarray(np.concatenate(list(q),1),'P');im.putpalette(sum([[v]*3 for v in LV],[]))
    b=io.BytesIO();im.save(b,'PNG',bits=4,optimize=True);h=hashlib.sha1(b.getvalue()).hexdigest()[:10]
    for f in glob.glob(A+f'assets/peep-day-{k}-*.png'):os.remove(f)
    n=f'assets/peep-day-{k}-{h}.png';open(A+n,'wb').write(b.getvalue());tab[k]='/'+n;tot+=len(b.getvalue());print(k,im.size,len(b.getvalue())//1024)
json.dump(tab,open('/tmp/peepday/tab.json','w'));print('всего КБ',tot//1024)
