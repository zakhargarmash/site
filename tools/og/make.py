"""Картинки для ссылок (1200x630): своя у каждого проекта и у блога, на двух языках.
python3 tools/og/make.py — рисует в assets/og-<адрес>-<язык>-<хеш>.jpg и печатает таблицу OG для server/v2.mjs."""
import glob,hashlib,io,os,re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));A=R+'/assets/'
g=lambda p:'file://'+sorted(glob.glob(A+p))[0]
sheet=re.search(r'/assets/(peep-post-anim-[0-9a-f]+\.\w+)',open(R+'/guests.js').read())[1]
Image.open(A+sheet).convert('RGB').crop((86*112,0,87*112,112)).save('/tmp/og-peep.png')
F=''.join(f"@font-face{{font-family:Onest;font-weight:{w};src:url({g(f'v2-onest-{s}-{w}.woff2')});unicode-range:{u}}}" for w in(400,600) for s,u in(('cyr','U+0400-052F,U+2116'),('lat','U+0000-03FF,U+2000-2115,U+20A0-20CF')))
CSS=F+"""*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Onest;-webkit-font-smoothing:antialiased}
.t{position:absolute;left:72px;top:72px;width:590px;z-index:2}.t img{width:112px;height:112px;border-radius:26px;display:block;margin-bottom:36px}h1{font-weight:600;font-size:84px;line-height:1;letter-spacing:-.035em}p{font-size:34px;line-height:1.32;margin-top:22px;text-wrap:balance}
.u{position:absolute;left:72px;bottom:56px;font-size:26px;z-index:2}.ph{position:absolute;right:92px;top:64px;width:372px;border-radius:40px;box-shadow:0 0 0 2px #0002,0 30px 70px #0003}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated}.sh{position:absolute;inset:0}"""
def card(k,l):
    ru=l=='ru'
    T={'pier':('Причал','Pier','Лимиты на приложения и сайты','Limits for apps and websites'),'dalshe':('Дальше','Dalshe','Английский и испанский, 10\u00a0000\u00a0слов','English and Spanish, 10,000 words'),
       'plait':('Многоточие','Ellipsis','Дела, встречи и привычки в одном списке','Tasks, meetings and habits in one list'),'zaperto':('Заперто','Zaperto','Хоррор про избу. Играется на\u00a0сайте','A horror game about a hut. Play it on the site'),
       'soft-meat':('Soft Meat','Soft Meat','Пиксельная хоррор-игра про подопытного','A pixel horror game about a test subject'),'blog':('Блог','Blog','Как я делаю приложения и игры','How I make apps and games')}[k]
    n,d=(T[0],T[2]) if ru else (T[1],T[3]);ic={'pier':'pier-icon-e5*','dalshe':'dalshe-icon-72*','plait':'mnogotochie-icon-6818*','zaperto':'zaperto-icon*','soft-meat':'g2-icon*','blog':None}[k]
    t=f'<div class="t">{f"<img src={g(ic)}>" if ic else ""}<h1>{n}</h1><p>{d}</p></div><div class="u">zakhargarmash.com</div>'
    if k=='pier':return 'body{background:#fff;color:#0c0c0d}p{color:#55555c}.u{color:#1c8f55;top:70px;right:72px;left:auto;bottom:auto}.t{top:36px;width:1000px}.t img{position:absolute;left:0;top:0}h1{margin:6px 0 0 144px;font-size:72px}p{margin:10px 0 0 146px;font-size:30px}.h{position:absolute;left:0;bottom:0;width:1080px;height:480px}',t+f'<img class="h" src="{g("pier-hero*")}">'
    if k=='dalshe':return 'body{background:#f3ece3;color:#17130f}p{color:#6a5f55}.u{color:#b4492c}',t+f'<img class="ph" src="{g("dalshe-shot1-d3*")}">'
    if k=='plait':return 'body{background:#f1f2f4;color:#0c0c0d}p{color:#55555c}.u{color:#2563eb}.t img{box-shadow:0 0 0 2px #0001}h1{font-size:80px}',t+f'<img class="ph" src="{g("mnogotochie-ru1-8*" if ru else "mnogotochie-en1-*")}">'
    if k=='zaperto':return 'body{background:#070506;color:#f3ece6}p{color:#c9bdb4}.u{color:#3fe0c0}.t{width:460px}.t img{image-rendering:pixelated}.o{position:absolute;right:52px;top:27px;width:576px;height:576px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 10px #2a160c,0 0 0 16px #5a3216,0 0 0 22px #1c0e07,0 0 90px #000}.o img{position:absolute;left:-86px;top:-71px;width:740px;image-rendering:pixelated;filter:brightness(1.35)}',f'<img class="bg" src="{g("scene-door*")}" style="filter:brightness(.42)"><div class="sh" style="background:linear-gradient(90deg,#070506ee 30%,#07050666)"></div>'+t+'<div class="o"><img src="file:///tmp/og-peep.png"></div>'
    if k=='soft-meat':return 'body{background:#0c0a09;color:#f4ecea}p{color:#cbbdba}.u{color:#ff6b6b}.t img{image-rendering:pixelated}',f'<img class="bg" src="{g("g2-shot1*")}" style="filter:brightness(1.35) saturate(1.1);transform:scale(1.5);transform-origin:58% 72%"><div class="sh" style="background:linear-gradient(90deg,#0c0a09f2 26%,#0c0a0900 74%)"></div>'+t
    return 'body{background:#070506;color:#f3ece6}p{color:#d8ccc2}.u{color:#3fe0c0}.t{top:180px}h1{font-size:112px}',f'<img class="bg" src="{g("scene-desk*")}" style="object-position:100% 60%;transform:scale(1.35);transform-origin:100% 62%;filter:brightness(1.12)"><div class="sh" style="background:linear-gradient(90deg,#070506ee 22%,#07050600 70%)"></div>'+t
out={}
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport={'width':1200,'height':630})
    for k in('pier','dalshe','plait','zaperto','soft-meat','blog'):
        for l in('ru','en'):
            c,h=card(k,l);open('/tmp/og.html','w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}{c}</style><body>{h}');q.goto('file:///tmp/og.html');q.evaluate('document.fonts.ready');q.wait_for_timeout(350)
            i=Image.open(io.BytesIO(q.screenshot())).convert('RGB');m=io.BytesIO();i.save(m,'JPEG',quality=88,subsampling=0,optimize=True);m=m.getvalue();n=f'og-{k}-{l}-{hashlib.sha256(m).hexdigest()[:10]}.jpg'
            for o in glob.glob(A+f'og-{k}-{l}-*.jpg'):
                if os.path.basename(o)!=n:os.remove(o)
            open(A+n,'wb').write(m);out[f'{k}-{l}']=n
print('const OG='+repr(out).replace(' ','')+';')
