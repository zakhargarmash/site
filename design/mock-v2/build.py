from PIL import Image
import base64, io, json, random, html as H
random.seed(7)
from icons import svg
import sys; sys.path.insert(0,'/home/claude/v2')
B=json.load(open('/home/claude/v2/brand.json'))
from icons14 import I as I14
B['github'][3]='.###.######.###.'
B['mail']=['................']+['.'+r+'.' for r in I14['mail']]+['................']
def bsvg(n,px=16):
    rows=B[n];N=len(rows);r=''
    for y,row in enumerate(rows):
        x=0
        while x<N:
            if row[x]=='#':
                x0=x
                while x<N and row[x]=='#': x+=1
                r+=f'<rect x="{x0}" y="{y}" width="{x-x0}" height="1"/>'
            else: x+=1
    return f'<svg viewBox="0 0 {N} {N}" width="{px}" height="{px}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">{r}</svg>'

A = '/home/claude/site/assets/'
e = H.escape
def d(path, maxw=None, pix=False, crop=None):
    im = Image.open(path.replace('/assets/assets/', '/assets/')).convert('RGBA')
    if crop: im = im.crop(crop)
    if maxw and im.width > maxw: im = im.resize((maxw, int(im.height * maxw / im.width)), Image.NEAREST if pix else Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=88, lossless=pix); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
c = json.load(open('/tmp/ru.json'))['content']; P = c['projects']
gor_im = Image.open(A + 'izba-gornica-0abbe43056.webp'); GW, GH = gor_im.size
gor = d(A + 'izba-gornica-0abbe43056.webp', pix=True)
photo = d('/home/claude/site/assets/profile-photo.webp', 160)
mepix = d('/home/claude/cave/me-pix.png', pix=True)
ic = {p['name']: d(A + p['icon'], 96) for p in P}
acc = {k: '#e8833f' for k in ['Pier', 'Дальше', 'Plait', 'Заперто', 'Soft Meat']}
kind = {'Pier': 'приложение', 'Дальше': 'приложение', 'Plait': 'приложение', 'Заперто': 'игра · на сайте', 'Soft Meat': 'игра'}
prog = {'Pier': 72, 'Дальше': 60, 'Plait': 45, 'Заперто': 85, 'Soft Meat': 20}
shots = {p['name']: [d(A + s, 300) for s in (p.get('shot'), p.get('shot2')) if s] for p in P}
shots['Заперто'] = [d(A + 'door-5479f1119f.webp', 300, pix=True)]
shots['Soft Meat'] = [d(A + 'g2-lab-poster-d4754b3c26.webp', 700), d(A + 'g2-swamp-poster-386dbfe8b6.webp', 700)]
odd = d(A + 'ava-oddball-43096a6ce7.png', 48, pix=True)
short = {'Pier':'Приложение для телефона: лимиты на приложения и сайты','Дальше':'Приложение для телефона: английский и испанский, 10 000 слов','Plait':'Приложение для телефона: дела, встречи и привычки в одном дне','Заперто':'Хоррор-игра про избу. Играется прямо на сайте','Soft Meat':'Пиксельная хоррор-игра про подопытного'}
TH={'Pier':('pier','Android','Телефон отложен — рыба клюёт.','Скоро в Google Play'),
 'Дальше':('dal','Android','Десять тысяч слов. По одному в день — всего 27 лет.','Скоро в Google Play'),
 'Plait':('pla','Android','Дела, встречи и привычки — одной лентой дня.','Скоро в Google Play'),
 'Заперто':('zap','Браузер','Кто-то стучит. Ты точно закрыл дверь?','Сыграть'),
 'Soft Meat':('sm','ПК','Стерильная лаборатория. Подопытный — ты.','')}
shots['Заперто']=[d(A+'peep-forest-3826669e1d.png',pix=True)]+shots['Заперто']
pops='';mdl=''
for i,p in enumerate(P):
    n=p['name'];t,pl,joke,cta=TH[n];sh=shots[n]
    seg=''.join(f'<i class="{"on" if k<prog[n]//10 else ""}"></i>' for k in range(10))
    facts=f'<dl><dt>Платформа</dt><dd>{pl}</dd><dt>Статус</dt><dd>{e(p.get("status",""))}</dd><dt>Прогресс</dt><dd><span class="seg">{seg}</span>{prog[n]}%</dd></dl>'
    pass
    imgs=''.join(f'<img src="{x}" alt="">' for x in sh[:2])
    mdl+=f'<div class="win t-{t}" data-i="{i}"><button class="x" aria-label="Закрыть">✕</button><div class="ph3"><img src="{ic[n]}" alt=""><div><b>{e(n)}</b><small>{kind[n]}</small></div></div><p class="joke">{joke}</p><p>{e(p["description"])}</p><div class="shs">{imgs}</div>{facts}<div class="acts">{f'<a class="bt bt-p">{cta}</a>' if cta else ''}<a class="bt bt-s" href="#/p/{i}">Все подробности</a></div></div>'

# ---- устройства и страница проекта
PC={'Заперто','Soft Meat'}
def shotsof(p,n=5):
    ks=['shot','shot2','shot3','shot4','shotLeft','shotRight']
    return [A+p[k].replace('assets/','') for k in ks if p.get(k)][:n]
devsh={}
for p in P:
    n=p['name']
    if n=='Заперто': devsh[n]=[d(A+'izba-night2-0fb18003f1.webp',900,pix=True),d(A+'izba-gornica-0abbe43056.webp',900,pix=True)]
    elif n in PC: devsh[n]=[d(x,900) for x in shotsof(p,4)]
    else: devsh[n]=[d(x,540) for x in shotsof(p,5)]
def phone(src,cls=''): return f'<div class="phn {cls}"><img src="{src}" alt=""></div>'
def monitor(src,cls=''): return f'<div class="mon {cls}"><div class="scr"><img src="{src}" alt=""></div><i class="stand"></i></div>'
def lines(t): return [x.strip() for x in (t or '').split('\n') if x.strip()]
def chips(t): return ''.join(f'<span class="chip">{e(x.strip())}</span>' for x in (t or '').split(',') if x.strip())
pages=''
for i,p in enumerate(P):
    n=p['name'];t,pl,joke,cta=TH[n];sh=devsh[n];pc=n in PC
    show=(monitor(sh[0],'big') if pc else phone(sh[1] if len(sh)>1 else sh[0],'p1')+phone(sh[0],'p0')+phone(sh[2] if len(sh)>2 else sh[0],'p2'))
    thumbs=''.join(f'<button class="th{" on" if k==0 else ""}" data-src="{x}"><img src="{x}" alt="Скриншот {k+1}"></button>' for k,x in enumerate(sh))
    feats=''.join(f'<li>{e(x)}</li>' for x in lines(p.get('features')))
    specs=''.join(f'<dt>{e(x.split(":",1)[0])}</dt><dd>{e(x.split(":",1)[1].strip()) if ":" in x else ""}</dd>' for x in lines(p.get('specs')))
    langs=''.join(f'<span class="chip">{e(x.split("|")[0])}</span>' for x in lines(p.get('languages')))
    revs=''
    for x in lines(p.get('reviews'))[:3]:
        x=x.lstrip('-+')
        who,_,txt=x.partition(':')
        revs+=f'<figure class="rv"><blockquote>{e(txt.strip())}</blockquote><figcaption>{e(who.strip())}</figcaption></figure>'
    seg=''.join(f'<i class="{"on" if k<prog[n]//10 else ""}"></i>' for k in range(10))
    cta_html=f'<a class="bt bt-p">{cta}</a>' if cta else f'<span class="soon">Выйдет: {e(p.get("release","скоро")).lower()}</span>'
    about=''.join(f'<p>{e(x)}</p>' for x in lines(p.get('about')))
    tp=[('О проекте','<h2>Об игре</h2>'+about+'<h2>Языки</h2><div class="chips">'+langs+'</div>')]
    if feats: tp.append(('Что умеет','<h2>Что умеет</h2><ul class="fl">'+feats+'</ul>'))
    if specs: tp.append(('Характеристики','<h2>Характеристики</h2><dl class="facts">'+specs+'</dl>'))
    if revs: tp.append(('Отзывы','<h2>Отзывы гостей избы</h2>'+revs))
    tabs_html='<div class="tabs" role="tablist">'+''.join(f'<button class="tb{" on" if k==0 else ""}" role="tab" data-t="{k}">{a}</button>' for k,(a,_) in enumerate(tp))+'</div>'+''.join(f'<div class="tp{" on" if k==0 else ""}" data-t="{k}" role="tabpanel">{b}</div>' for k,(_,b) in enumerate(tp))
    pages+=f'''<section class="prj t-{t} {"is-pc" if pc else "is-mob"}" data-i="{i}" hidden>
 <div class="prl"><div class="plh"></div>
  <a class="back" href="#/inv">← Все проекты</a>
  <div class="ph3"><img src="{ic[n]}" alt=""><div><h1>{e(n)}</h1><small>{kind[n]} · {pl}</small></div></div>
  <p class="lead">{e(p["description"])}</p>
  <div class="acts">{cta_html}</div>
  <div class="chips">{chips(p.get("traits"))}</div>
  <dl class="facts"><dt>Статус</dt><dd>{e(p.get("status",""))}</dd><dt>Прогресс</dt><dd><span class="seg">{seg}</span>{prog[n]}%</dd><dt>Выход</dt><dd>{e(p.get("release","—"))}</dd></dl>
  {tabs_html}
  <div class="tags">{chips(p.get("tags"))}</div>
 </div>
 <div class="prr"><div class="show">{show}</div><div class="ths">{thumbs}</div><p class="joke2">{joke}</p></div>
</section>'''.replace('<h2>Об игре</h2>','<h2>Об игре</h2>' if pc else '<h2>О приложении</h2>')

def stores(n):
    if n=='Заперто': return '<a class="st st-main">Сыграть в браузере</a>'
    if n=='Soft Meat': return '<span class="st st-off" aria-disabled="true">ПК · когда допилю</span>'
    return '<span class="st st-off" aria-disabled="true">Google Play · скоро</span><span class="st st-off" aria-disabled="true">RuStore · скоро</span>'
pops=''
for i,p in enumerate(P):
    n=p['name'];t,pl,joke,cta=TH[n];sh=devsh[n];pc=n in PC
    seg=''.join(f'<i class="{"on" if k<prog[n]//10 else ""}"></i>' for k in range(10))
    dev=monitor(sh[0],'tilt') if pc else phone(sh[0],'tilt')
    pops+=f'<div class="pop2 t-{t} {"is-pc" if pc else "is-mob"}" data-i="{i}"><div class="gal"><img class="gm" src="{sh[0]}" alt="Скриншот"><div class="gt">{"".join(f'<button class="g2{" on" if k==0 else ""}" data-src="{x}" aria-label="Скриншот {k+1}"><img src="{x}" alt=""></button>' for k,x in enumerate(sh))}</div></div><div class="pb"><div class="ph3"><img src="{ic[n]}" alt=""><div><b>{e(n)}</b><small>{kind[n]} · {pl}</small></div></div><p class="sd">{e(p["description"])}</p><p class="joke">{joke}</p><div class="chips">{chips(p.get("traits"))}</div>{"<ul class=fl2>"+"".join(f"<li>{e(x)}</li>" for x in lines(p.get("features"))[:(3 if pc else 6)])+"</ul>" if lines(p.get("features")) else "".join(f"<p class=ab2>{e(x)}</p>" for x in lines(p.get("about"))[:2])}<dl><dt>Статус</dt><dd>{e(p.get("status",""))}</dd><dt>Прогресс</dt><dd><span class="seg">{seg}</span>{prog[n]}%</dd></dl><div class="stores">{stores(n)}</div><p class="hint">Нажми на плитку — откроется страница</p></div></div>'
sqs = ''.join(f'<a class="sq" href="#/p/{i}" data-i="{i}" style="--a:{acc[p["name"]]}"><img src="{ic[p["name"]]}" alt=""><b>{e(p["name"])}</b><span>{short[p["name"]]}</span></a>' for i, p in enumerate(P)) + '<div class="sq empty"><b>пусто</b><span>скоро тут будет новый проект</span></div>'
last = (f'<a class="nr" href="#/news"><time class="mono">05.12</time><span class="tg mono">весть</span><b>Настало время щитпоста</b></a>'
        f'<a class="nr" href="#/news"><time class="mono">03.12</time><span class="tg mono">рисунок</span><b>Рисунок №2, карандаш</b></a>'
        f'<a class="nr" href="#/news"><time class="mono">28.11</time><span class="tg mono">игра</span><b>«Заперто» играется на сайте</b></a>'
)
frs = ''.join(f'<span class="fa"><img class="px" src="{d(A + f["avatar"], 64, pix=True)}" alt=""><span class="ft"><b>{e(f["name"])}</b><small>{e(f["status"])}</small></span></span>' for f in c['friends'])
dr = d(A + 'drawing-5d6a1b892b.webp', 400)

Z = ["#####.", "....#.", "...#..", "..#...", ".#....", "#####."]
G = [".####", "#....", "#.###", "#...#", "#...#", ".####"]
cells = ''
for y in range(6):
    for x, ch in enumerate(Z[y] + '.' + G[y]):
        if ch == '#': cells += f'<i style="left:{x*14}px;top:{y*14}px;width:12px;height:12px;animation-delay:{random.random()*2:.2f}s"></i>'
logo = f'<span class="zg4">{cells}</span>'
cs=''
for y in range(6):
    for x, ch in enumerate(Z[y] + '.' + G[y]):
        if ch == '#': cs += f'<i style="left:{x*5}px;top:{y*5}px;width:4px;height:4px;animation-delay:{random.random()*2:.2f}s"></i>'
logo_s = f'<span class="zg4 zs">{cs}</span>'



prows = ''.join(f'<a class="pr" href="#/p/{i}" style="--a:{acc[p["name"]]}"><img src="{ic[p["name"]]}" alt=""><span class="pn"><b>{e(p["name"])}</b><small>{kind[p["name"]]}</small></span><span class="bar"><s style="--p:{prog[p["name"]]}%"></s></span><span class="pp mono">{prog[p["name"]]}%</span></a>' for i, p in enumerate(P))
news = [('05.12', 'весть', 'Настало время щитпоста'), ('03.12', 'рисунок', 'Рисунок №2, карандаш'), ('28.11', 'игра', '«Заперто» играется на сайте')]
nrows = ''.join(f'<a class="nr" href="#/news"><time class="mono">{t}</time><span class="tg mono">{k}</span><b>{e(h)}</b></a>' for t, k, h in news)

# inventory page
inv = ''.join(f'<button class="slot{" on" if i==0 else ""}" data-i="{i}" style="--a:{acc[p["name"]]}"><img src="{ic[p["name"]]}" alt=""><span>{e(p["name"])}</span></button>' for i, p in enumerate(P))
inv += ''.join('<div class="slot empty"><span>пусто</span></div>' for _ in range(7))
details = ''
for i, p in enumerate(P):
    sh = ''.join(f'<img src="{s}" alt="">' for s in shots[p['name']])
    details += (f'<div class="det{" on" if i==0 else ""}" data-i="{i}" style="--a:{acc[p["name"]]}"><div class="dh"><img src="{ic[p["name"]]}" alt=""><div><b>{e(p["name"])}</b><small class="mono">{kind[p["name"]]}</small></div></div>'
                f'<p>{e(p["description"])}</p><dl class="mono"><dt>ГОТОВНОСТЬ</dt><dd><span class="bar"><s style="--p:{prog[p["name"]]}%"></s></span> {prog[p["name"]]}%</dd><dt>РЕКЛАМА</dt><dd>нет и не будет</dd><dt>СТАТУС</dt><dd>{e(p.get("status",""))}</dd></dl>'
                f'<div class="dsh">{sh}</div><a class="btn btn-w">{"Сыграть" if p["name"]=="Заперто" else "Открыть страницу"}</a></div>')

css = open('/home/claude/cave/style5.css', encoding='utf8').read() + open('/home/claude/cave/style6.css', encoding='utf8').read() + open('/home/claude/cave/style7.css', encoding='utf8').read() + open('/home/claude/cave/style8.css', encoding='utf8').read() + open('/home/claude/cave/style14.css', encoding='utf8').read() + open('/home/claude/cave/style15.css', encoding='utf8').read() + open('/home/claude/cave/style16.css', encoding='utf8').read() + open('/home/claude/cave/style17.css', encoding='utf8').read() + open('/home/claude/cave/style19.css', encoding='utf8').read() + open('/home/claude/cave/style20.css', encoding='utf8').read()
html = f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Главная v2: шрифты, кнопки, окна проектов</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5/400.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5/500.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/inter@5/600.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5/400.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/onest@5/400.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/onest@5/500.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/onest@5/600.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/golos-text@5/400.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/golos-text@5/500.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/golos-text@5/600.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5/400.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5/500.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/manrope@5/600.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/tiny5@5/400.css"><style>{css}</style></head><body>
<div class="app">
<aside class="side">
 <header class="lh"><a class="zgl2" href="#/" aria-label="Захар Гармаш, на главную">{logo_s}</a><div class="dd"><button class="ddb" aria-haspopup="true" aria-expanded="false"><span class="ddv">Главная</span><svg class="chev" viewBox="0 0 7 4" width="14" height="8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><rect x="0" y="0" width="1" height="1"/><rect x="1" y="1" width="1" height="1"/><rect x="2" y="2" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/><rect x="5" y="1" width="1" height="1"/><rect x="6" y="0" width="1" height="1"/></svg></button><div class="ddm" role="menu" hidden><a role="menuitem" href="#/" data-v="Главная"><b>Главная</b><small>кто я и что делаю</small></a><a role="menuitem" href="#/inv" data-v="Проекты"><b>Проекты</b><small>все приложения и игры</small></a><a role="menuitem" href="#/news" data-v="Блог"><b>Блог</b><small>записи и рисунки</small></a></div></div><span class="soc2"><a class="ib" aria-label="Телеграм" title="Телеграм">{bsvg("telegram")}</a><a class="ib" aria-label="GitHub" title="GitHub">{bsvg("github")}</a><a class="ib" aria-label="Инстаграм" title="Инстаграм">{bsvg("instagram")}</a><a class="ib" aria-label="X" title="X">{bsvg("x")}</a><a class="ib" aria-label="Почта" title="Почта">{bsvg("mail")}</a></span></header>


 <section class="view" data-view="home">
  <div class="me2"><img class="ph" src="{photo}" alt="Захар Гармаш"><div><h1>Захар Гармаш</h1><p>Делаю приложения для телефонов, пытаюсь в игры и рисую карандашом. В общем, делаю всё, но очень плохо, хотя я всё же лучший из дешёвых.</p></div></div>
  
  <div class="blk"><div class="bh"><span class="k mono">ПРОЕКТЫ</span><a href="#/inv" class="mono">весь инвентарь →</a></div><div class="sqs">{sqs}</div></div>
  <div class="blk"><div class="bh"><span class="k mono">БЛОГ</span><a href="#/news" class="mono">все →</a></div>{last}</div>
 </section>

 <section class="view" data-view="inv" hidden>
  <div class="ttl"><span class="k mono"><a href="#/">ГЛАВНАЯ</a> › ПРОЕКТЫ</span><h1>Инвентарь</h1><p>Пять предметов. Наведи или нажми — справа описание.</p></div>
  <div class="grid">{inv}</div>
 </section>
 <section class="view" data-view="news" hidden><div class="ttl"><span class="k mono"><a href="#/">ГЛАВНАЯ</a> › БЛОГ</span><h1>Блог</h1><p>Ведёт Виктор Корнеплод.</p></div><div class="blk">{nrows}</div></section>
 <section class="view" data-view="draw" hidden><div class="ttl"><span class="k mono"><a href="#/">ГЛАВНАЯ</a> › РИСУНКИ</span><h1>Рисунки</h1><p>Карандаш и гравюры.</p></div></section>
  <footer class="sfoot"><span>© 2026 Захар Гармаш</span><span>zakhargarmash@gmail.com</span></footer>
</aside>

<main class="stage">
 <canvas id="scene" aria-label="Горница: печь, свеча, Виктор Корнеплод у окна"></canvas>
 <a class="hs" data-hs="polka" href="#/inv" data-r=".675,.33,.83,.43"><span class="lb mono">Проекты</span></a>
 <a class="hs" data-hs="vik" href="#/news" data-r=".855,.47,.995,.97"><span class="lb mono">Блог</span></a>
 <a class="hs" data-hs="stol" href="#/" data-r=".6,.5,.78,.65"><span class="lb mono">Написать</span></a>
 <div class="pops">{pops}</div>
 <div class="inv-panel" hidden>{details}</div>
</main>
</div>
{pages}

<script>
const GW={GW},GH={GH};
const img=new Image();img.src='{gor}';
const cv=document.getElementById('scene'),cx=cv.getContext('2d');let W,H,s,ox,oy,start=0,blocks=[],snow=[],sparks=[];
const B=12;
function fit(){{const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);s=Math.max(W/GW,H/GH);ox=W-GW*s;oy=(H-GH*s)*.8;cx.imageSmoothingEnabled=false;
 blocks=[];const nx=Math.ceil(W/(B*dpr)),ny=Math.ceil(H/(B*dpr));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)blocks.push([x*B*dpr,y*B*dpr,Math.random()*0.9+(1-y/ny)*0.25]);}}
function G2S(x,y){{return [ox+x*GW*s,oy+y*GH*s]}}
const reduce=false;
function frame(t){{if(!start)start=t;const k=reduce?2:(t-start)/1400;cx.clearRect(0,0,W,H);cx.drawImage(img,ox,oy,GW*s,GH*s);
 // проявление по пикселям
 if(k<1.2){{cx.fillStyle='#0a0a0b';const bs=B*(devicePixelRatio||1);for(const b of blocks)if(b[2]>k)cx.fillRect(b[0],b[1],bs+1,bs+1)}}
 // свеча
 const [cx1,cy1]=G2S(.695,.57),f=.75+.25*Math.sin(t/140)*Math.sin(t/57),R=GH*s*.22*f;const g=cx.createRadialGradient(cx1,cy1,0,cx1,cy1,R);g.addColorStop(0,'rgba(255,190,100,.35)');g.addColorStop(1,'rgba(255,150,60,0)');cx.fillStyle=g;cx.fillRect(cx1-R,cy1-R,R*2,R*2);
 // снег в окне
 const [wx0,wy0]=G2S(.868,.315),[wx1,wy1]=G2S(.955,.62),ps=Math.max(2,Math.round(s*3));
 if(snow.length<40)snow.push({{x:Math.random(),y:0,v:.0006+Math.random()*.0008,w:Math.random()*6}});
 cx.fillStyle='rgba(235,240,255,.85)';snow=snow.filter(f=>(f.y+=f.v*16)<1);for(const f of snow){{const x=wx0+(f.x+Math.sin(t/900+f.w)*.03)*(wx1-wx0),y=wy0+f.y*(wy1-wy0);cx.fillRect(Math.round(x/ps)*ps,Math.round(y/ps)*ps,ps,ps)}}
 // искры
 if(Math.random()<.08)sparks.push({{x:Math.random()*W,y:Math.random()*H*.8,a:1}});cx.fillStyle='#ffd9a0';sparks=sparks.filter(p=>(p.a-=.02)>0);for(const p of sparks){{cx.globalAlpha=p.a*.6;cx.fillRect(Math.round(p.x/ps)*ps,Math.round(p.y/ps)*ps,ps,ps)}}cx.globalAlpha=1;
 requestAnimationFrame(frame)}}
function tags(){{const dpr=devicePixelRatio||1;document.querySelectorAll('.hs').forEach(t=>{{const r=t.dataset.r.split(',').map(Number);const [x0,y0]=G2S(r[0],r[1]),[x1,y1]=G2S(r[2],r[3]);Object.assign(t.style,{{left:x0/dpr+'px',top:y0/dpr+'px',width:(x1-x0)/dpr+'px',height:(y1-y0)/dpr+'px'}})}})}}
document.querySelectorAll('[data-hs]').forEach(el=>{{el.addEventListener('mouseenter',()=>document.querySelectorAll('[data-hs='+el.dataset.hs+']').forEach(x=>x.classList.add('lit')));el.addEventListener('mouseleave',()=>document.querySelectorAll('.lit').forEach(x=>x.classList.remove('lit')))}});
img.onload=()=>{{fit();tags();requestAnimationFrame(frame)}};addEventListener('resize',()=>{{fit();tags()}});
// маршрутизация
const route=()=>{{const v=(location.hash.match(/^#\\/(\\w+)/)||[])[1]||'home';const vv=v==='p'?'inv':v;document.querySelectorAll('.view').forEach(x=>x.hidden=x.dataset.view!==vv);document.querySelectorAll('.nl a').forEach(a=>a.classList.toggle('on',a.dataset.v===vv));document.querySelector('.inv-panel').hidden=vv!=='inv';document.querySelectorAll('.hs').forEach(t=>t.hidden=vv==='inv');
 const m=location.hash.match(/^#\\/p\\/(\\d)/);if(m)pick(+m[1])}};addEventListener('hashchange',()=>pxt(route));route();
function pick(i){{document.querySelectorAll('.slot[data-i]').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));document.querySelectorAll('.det').forEach(d=>d.classList.toggle('on',+d.dataset.i===i))}}
document.querySelectorAll('.slot[data-i]').forEach(s=>{{s.addEventListener('mouseenter',()=>pick(+s.dataset.i));s.addEventListener('click',()=>pick(+s.dataset.i))}});
// пиксельный переход
const tv=document.createElement('canvas');tv.className='pxt';document.body.appendChild(tv);const tx=tv.getContext('2d');let busy=false;
function pxt(swap){{if(busy){{swap();return}}busy=true;const dpr=devicePixelRatio||1,C=10*dpr;tv.classList.add('on');const rc=tv.getBoundingClientRect();tv.width=Math.round(rc.width*dpr);tv.height=Math.round(rc.height*dpr);
 const nx=Math.ceil(tv.width/C),ny=Math.ceil(tv.height/C),cells=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)cells.push([x*C,y*C,Math.random()<.07?'#e8833f':'#0a0a0b']);
 const ord=a=>a.map(c=>[Math.random(),c]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);let A=ord(cells),t0=0;const D=320;
 function inn(t){{if(!t0)t0=t;const k=Math.min(1,(t-t0)/D),n=Math.floor(k*A.length);tx.clearRect(0,0,tv.width,tv.height);for(let i=0;i<n;i++){{tx.fillStyle=A[i][2];tx.fillRect(A[i][0],A[i][1],C,C)}}
  if(k<1)requestAnimationFrame(inn);else{{swap();scrollTo(0,0);A=ord(cells).map(c=>[c[0],c[1],'#0a0a0b']);t0=0;requestAnimationFrame(out)}}}}
 function out(t){{if(!t0)t0=t;const k=Math.min(1,(t-t0)/D),n=Math.floor(k*A.length);tx.clearRect(0,0,tv.width,tv.height);tx.fillStyle='#0a0a0b';for(let i=n;i<A.length;i++)tx.fillRect(A[i][0],A[i][1],C,C);
  if(k<1)requestAnimationFrame(out);else{{tv.classList.remove('on');busy=false}}}}
 requestAnimationFrame(inn)}}
// окна проектов
const pops=[...document.querySelectorAll('.pop2')];let hideT=0;
function hideSoon(){{clearTimeout(hideT);hideT=setTimeout(()=>pops.forEach(p=>p.classList.remove('on')),220)}}
pops.forEach(p=>{{p.addEventListener('mouseenter',()=>clearTimeout(hideT));p.addEventListener('mouseleave',hideSoon)}});
document.querySelectorAll('.gal').forEach(g=>g.querySelectorAll('.g2').forEach(b=>b.addEventListener('click',()=>{{g.querySelector('.gm').src=b.dataset.src;g.querySelectorAll('.g2').forEach(x=>x.classList.toggle('on',x===b))}})));
// карусель
document.querySelectorAll('.car').forEach(c=>{{const tr=c.querySelector('.ctr'),ims=[...tr.children],dots=[...c.querySelectorAll('.cdots i')];let k=0;
 const per=()=>{{const w=c.querySelector('.cvw').clientWidth,iw=ims[0].getBoundingClientRect().width||1;return Math.max(1,Math.round(w/(iw+12)))}};
 const go=n=>{{const max=Math.max(0,ims.length-per());k=Math.min(max,Math.max(0,n));tr.style.transform='translateX('+(-ims[k].offsetLeft)+'px)';dots.forEach((d,j)=>d.classList.toggle('on',j>=k&&j<k+per()));c.querySelector('.cprev').disabled=k===0;c.querySelector('.cnext').disabled=k>=max}};
 c.querySelector('.cprev').addEventListener('click',e=>{{e.stopPropagation();go(k-1)}});c.querySelector('.cnext').addEventListener('click',e=>{{e.stopPropagation();go(k+1)}});
 dots.forEach((d,j)=>d.addEventListener('click',()=>go(j)));c._go=()=>go(k);ims.forEach(im=>im.addEventListener('load',()=>go(k)));new ResizeObserver(()=>go(k)).observe(c);go(0)}});
document.querySelectorAll('.sq[data-i]').forEach(t=>{{const i=+t.dataset.i;
 t.addEventListener('mouseenter',()=>{{clearTimeout(hideT);pops.forEach(p=>{{p.classList.toggle('on',+p.dataset.i===i);if(+p.dataset.i===i)p.querySelectorAll('.car').forEach(c=>c._go&&c._go())}});pxfill(t,1)}});
 t.addEventListener('mouseleave',()=>{{pxfill(t,0);hideSoon()}});
 t.addEventListener('focus',()=>pops.forEach(p=>p.classList.toggle('on',+p.dataset.i===i)));t.addEventListener('blur',()=>pops.forEach(p=>p.classList.remove('on')));
 t.addEventListener('click',()=>pops.forEach(p=>p.classList.remove('on')))}});
// страница проекта
const pps=[...document.querySelectorAll('.prj')],hdr=document.querySelector('.lh');
pps.forEach(pp=>{{pp.querySelector('.plh').append(hdr.cloneNode(true));pp.querySelectorAll('.th').forEach(b=>b.addEventListener('click',()=>{{const im=pp.querySelector('.show .p0 img, .show .big img');im.src=b.dataset.src;pp.querySelectorAll('.th').forEach(x=>x.classList.toggle('on',x===b))}}))}});
function pproute(){{const m=(location.hash||'').match(/^#\/p\/(\d+)/);pps.forEach(pp=>pp.hidden=!(m&&+pp.dataset.i===+m[1]));document.body.classList.toggle('pp-open',!!m)}}
addEventListener('hashchange',pproute);pproute();
// пикселизация фона плитки
function pxfill(t,on){{let c=t.querySelector('canvas.pf');if(!c){{c=document.createElement('canvas');c.className='pf';t.prepend(c)}}const r=t.getBoundingClientRect(),dpr=devicePixelRatio||1,S=8*dpr;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');
 const nx=Math.ceil(c.width/S),ny=Math.ceil(c.height/S);if(!t._o||t._nx!==nx||t._ny!==ny){{t._nx=nx;t._ny=ny;t._o=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)t._o.push([x,y,Math.random(),Math.random()])}}
 cancelAnimationFrame(t._raf);const t0=performance.now(),from=t._k||0,D=260;
 (function step(n){{const k=Math.min(1,(n-t0)/D);t._k=from+(on-from)*k;g.clearRect(0,0,c.width,c.height);for(const q of t._o)if(q[2]<t._k){{g.fillStyle='rgba(232,131,63,'+(.07+q[3]*.13)+')';g.fillRect(q[0]*S,q[1]*S,S-dpr,S-dpr)}}if(k<1)t._raf=requestAnimationFrame(step)}})(t0)}}
// переключатель шрифта (только в макете)
document.querySelectorAll('.fsw button').forEach(b=>b.addEventListener('click',()=>{{document.documentElement.style.setProperty('--f',"'"+b.dataset.f+"'");document.querySelectorAll('.fsw button').forEach(x=>x.classList.toggle('on',x===b))}}));
// выпадающий список страниц (работает во всех копиях шапки)
function ddset(dd,o){{const m=dd.querySelector('.ddm');m.hidden=!o;dd.querySelector('.ddb').setAttribute('aria-expanded',o);dd.classList.toggle('open',o)}}
document.addEventListener('click',ev=>{{const b=ev.target.closest('.ddb');document.querySelectorAll('.dd').forEach(dd=>{{if(b&&dd.contains(b))ddset(dd,dd.querySelector('.ddm').hidden);else if(!dd.contains(ev.target)||ev.target.closest('.ddm a'))ddset(dd,false)}})}});
document.addEventListener('keydown',ev=>{{if(ev.key==='Escape')document.querySelectorAll('.dd').forEach(dd=>ddset(dd,false))}});
function ddsync(){{const h=location.hash||'#/',v=h.startsWith('#/inv')||h.startsWith('#/p/')?'Проекты':h.startsWith('#/news')||h.startsWith('#/draw')?'Блог':'Главная';document.querySelectorAll('.dd').forEach(dd=>{{dd.querySelector('.ddv').textContent=v;dd.querySelectorAll('.ddm a').forEach(a=>a.classList.toggle('cur',a.dataset.v===v))}})}}
document.addEventListener('click',ev=>{{const b=ev.target.closest('.tb');if(!b)return;const p=b.closest('.prl');p.querySelectorAll('.tb').forEach(x=>x.classList.toggle('on',x===b));p.querySelectorAll('.tp').forEach(x=>x.classList.toggle('on',x.dataset.t===b.dataset.t))}});
addEventListener('hashchange',ddsync);setTimeout(ddsync)
</script></body></html>'''
open('/home/claude/mock/mock20.html', 'w', encoding='utf8').write(html); print(len(html))
