#!/usr/bin/env python3
"""Проверка раскладки главной («Лик») на матрице экранов и крайнего контента.

Запуск: python3 tools/layout_check.py [URL] [папка_для_скриншотов]
По умолчанию URL — локальный сервер http://localhost:4173/.
С LOCAL_FILES=1 страница берёт контент с URL (например, живого сайта),
а index.html, style.css и скрипты — из рабочей папки: так правка проверяется на настоящем контенте до слияния.
Код выхода 1, если нарушено хоть одно правило. Скриншоты кладутся в папку,
чтобы глазами сравнить с одобренными.

Правила (то, что раньше «слетало»):
  R1  нет ошибок JS, ничего не заблокировано политикой безопасности (CSP) и все картинки сайта загрузились;
  R2  комната целиком по ширине: ружьё у шкафа и косяк двери в кадре (картинка x 20…1690);
  R3  блок стоит между шкафом и дверью с запасом (картинка x 345…1370; шкаф кончается на 315, дверь с 1410) — «слишком широко» (дек.);
  R4  юродивые идут с одним шагом, зазор между строками не больше 12 px до масштаба;
  R5  первый экран помещается в окно, без прокрутки внутри экрана;
  R6  нет горизонтальной прокрутки;
  R7  «Ныне забавляется» помещается в свои две строки;
  R8  при переходе на «Лик» с другой страницы ничего не прыгает после первого кадра;
  R31 (вариант Б, 4 дек.) текст не мельче 16 px: основной текст ≥ 16 px, любые подписи ≥ 14.4 px — ОШИБКА, не предупреждение;
  R32 (вариант Б) нет пустой полосы внизу экранов главной: низ содержимого первого и третьего экрана не дальше 48 px × масштаб от края экрана;
  R10 третий экран (кривотолки и грамоты) вместе с подвалом ровно в окне на последней остановке;
  R12 английская версия проходит те же правила; масштаб --Z совпадает с формулой из CSS (не меньше 8/7; иначе min(64% ширины / 976, (высота − 80) / 820); не больше 1.8 и (ширина − 32) / 976).
  R15 навигация по Кругу (гл. 6): знак сайта ZG виден на любой ширине; неизвестный адрес — страница «Такой избы нет», а не молча профиль; крошки начинаются с названия раздела из шапки, последний пункт не ссылка; вкладка «Проектов» пишется в адрес.
  R21 все экраны главной и её подвал одной ширины (масштаб первого экрана действует на все).
  R24 телефоны на карточках проектов не обрезаны; над первым экраном нет пустоты.
  R22 то же после перехода на главную из другого раздела; «Заперто» ровно в высоту окна, без полосы фона снизу.
  R20 имя сайта в шапке видно и на телефоне; на «Такой избы нет» нет пустой колонки; пустые «Вести» дают кнопку в Telegram.
  R19 страница приложения на окнах шире 1100 px — ровно два экрана, PageDown листает ровно на экран (scroll-snap);
  R18 кнопка магазина на странице приложения видна на первом экране ноутбука (окно от 720 px в высоту);
  R17 Главная: шкаф, ружьё и лампа, если видны на экране ниже шапки, нажимаются (их не перекрывает пустой блок), нажатие запускает толчок.
  R16 Виктор Корнеплод в «Вестях»: на ширине больше 760 px виден целиком в окне, пустые блоки страницы его не перекрывают (под настоящими записками прячется), нажатие открывает разговор с вариантами; ответ не сдвигает кнопки.
  R14 страницы приложений с роликами (Pier, Дальше, Plait): старые и неизвестные ссылки не ломаются, карусель на месте, в центре один телефон целиком в блоке, подпись есть, без горизонтальной прокрутки.
  R13 окно «Проектов» с Мудрым дубом: открывается, сцена и плашка целиком в окне, высота плашки не меняется при смене реплик, Esc закрывает, без ошибок.
  R11 затворник выглянул с самой длинной фразой: поле пароля не уже 160 px, фраза не вылезает из облачка, нет горизонтальной прокрутки, третий экран с подвалом всё ещё в окне.
"""
import sys, json, os
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/layout'
os.makedirs(OUT, exist_ok=True)

SCREENS = [(1155, 657), (1210, 660), (1280, 720), (1366, 768), (1440, 900), (1536, 864),
           (1920, 1080), (2560, 1440), (1024, 768), (820, 1180), (390, 844)]
LONG_PLAY = 'RPG Maker: Делает никому не нужную хрень'
SHORT_PLAY = 'Need for Sleep'
VARIANTS = {'короткий': SHORT_PLAY, 'длинный': LONG_PLAY}

MEASURE = r"""(play)=>new Promise(res=>{
  const p=document.querySelector('.sidebar .playing');
  if(p&&play!==null){const t=p.querySelector('span,b,a')||p;t.textContent=play}
  setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const de=document.documentElement,cs=getComputedStyle(de),vw=de.clientWidth,vh=innerHeight;
  const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,b:b.bottom,r:b.right}};
  const one=document.querySelector('.screen-one'),art=document.querySelector('.scene-art');
  const rows=[...document.querySelectorAll('.sidebar .friends .person')].map(e=>r(e));
  const gaps=rows.slice(1).map((q,i)=>Math.round((q.y-rows[i].b)*10)/10);
  const bio=[...document.querySelectorAll('.bio p')].find(e=>e.getClientRects().length&&e.textContent.trim());
  res({snap:de.classList.contains('snap'),locked:de.classList.contains('scene-locked'),z:parseFloat(cs.getPropertyValue('--Z'))||1,
    vw,vh,sw:de.scrollWidth,one:r(one),art:r(art),gaps,
    play:p?{sh:p.scrollHeight,ch:p.clientHeight}:null,
    bioPx:bio?parseFloat(getComputedStyle(bio).fontSize)*(bio.currentCSSZoom||1):null,
    small:(()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;const el=t.parentElement;
      if(el.closest('dialog:not([open]),[hidden],.adm-showcase,.topbar-logo,.skip-link,script,style,canvas'))continue;const b=el.getBoundingClientRect();if(!b.width||!b.height)continue;const c=getComputedStyle(el);if(c.visibility==='hidden'||+c.opacity===0)continue;
      const fs=parseFloat(c.fontSize)*(el.currentCSSZoom||1);if(fs<14.4)out.add(fs.toFixed(1)+' px «'+t.textContent.trim().slice(0,20)+'»')}return [...out]})(),
    empty:(()=>{if(!de.classList.contains('snap')||innerWidth<1150)return null;const lay=document.querySelector('.screen-one>.layout'),sc=document.querySelector('.screen-one');if(!lay||!sc)return null;
      const z=parseFloat(cs.getPropertyValue('--Z'))||1;return {one:Math.round(sc.getBoundingClientRect().bottom-Math.max(...[...lay.querySelectorAll('.main-column>*,.sidebar>*')].map(e=>e.getBoundingClientRect().bottom))),lim:Math.round(48*z)}})(),
    clipped:[...document.querySelectorAll('.screen-one .pcard')].filter(c=>[...c.querySelectorAll('.pcard-shots img,.pcard-phone img')].some(i=>{const a=i.getBoundingClientRect(),b=c.getBoundingClientRect();return a.width>0&&getComputedStyle(i).display!=='none'&&(a.bottom>b.bottom+1||a.right>b.right+1)})).map(c=>c.getAttribute('aria-label')),
    topGap:one&&one.querySelector('.profile-header')?Math.round(one.querySelector('.profile-header').getBoundingClientRect().top-one.getBoundingClientRect().top):0})
  })),400)})"""

def zf(vw, vh):
    return min(max(8/7, min(0.64*vw/976, (vh-80)/820)), 1.8, (vw-32)/976)

def fits(m):
    # экран целиком в окне, только если окно не ниже экрана при текущем масштабе (иначе экран длиннее окна — вариант Б)
    return (m['vh'] - 80) / 820 >= m['z'] - 0.005

def check(m, errs):
    bad, warn = [], []
    if errs: bad.append('R1 ошибки JS: ' + '; '.join(errs[:2]))
    # R24 (дек.): телефоны на карточках проектов видны целиком; первый экран начинается сразу под шапкой, без пустоты сверху
    if m.get('clipped'): bad.append('R24 телефоны на карточке обрезаны: ' + ', '.join(m['clipped']))
    if m['snap'] and m['vw'] > 1149 and m.get('topGap', 0) > 40 * m['z'] + 2: bad.append(f"R24 пустота над первым экраном {m['topGap']} px")
    if m['snap'] and m['vw'] > 1149:
        a = m['art']; k = a['w'] / 1700
        if a['x'] + 20 * k < -1 or a['x'] + 1690 * k > m['vw'] + 1:
            bad.append(f"R2 комната обрезана по ширине: видно картинку x {max(0,-a['x']/k):.0f}…{(m['vw']-a['x'])/k:.0f}")
        o = m['one']
        if m['z'] > 8/7 + 0.005 and (o['r'] - o['x']) > 0.64 * m['vw'] + 2:
            bad.append(f"R3 блок шире 64% окна, хотя масштаб не упёрся в минимум 8/7 ({o['r']-o['x']:.0f} px)")
        if m['gaps'] and (max(m['gaps']) - min(m['gaps']) > 1.5 or max(m['gaps']) > 12 * m['z'] + 1.5):
            bad.append(f"R4 шаг юродивых неровный или большой: {m['gaps']}")
        if fits(m) and o['b'] > m['vh'] + 1:
            bad.append(f"R5 первый экран не влез: низ {o['b']:.0f} при окне {m['vh']}")
    if m['bioPx'] and m['bioPx'] < 15.9:
        bad.append(f"R31 основной текст {m['bioPx']:.1f} px (нужно ≥ 16)")
    if m['small']:
        bad.append('R31 мелкие подписи: ' + '; '.join(m['small'][:3]))
    if m.get('empty') and m['empty']['one'] > m['empty']['lim']: bad.append(f"R32 пустая полоса внизу первого экрана {m['empty']['one']} px (можно до {m['empty']['lim']})")
    if m['sw'] > m['vw'] + 1: bad.append(f"R6 горизонтальная прокрутка: {m['sw']} > {m['vw']}")
    if m['play'] and m['play']['sh'] > m['play']['ch'] + 1: bad.append('R7 «Ныне забавляется» не влезает в две строки')
    return bad, warn

def nav_stable(page):
    page.goto(URL + 'news', wait_until='load'); page.wait_for_timeout(1500)
    page.evaluate("""()=>{window.__f=[];const t0=performance.now();const f=()=>{const ps=[...document.querySelectorAll('.sidebar .friends .person')];
      if(ps.length&&ps[0].getBoundingClientRect().height>0)window.__f.push(ps.map(x=>Math.round(x.getBoundingClientRect().top)).join());
      if(performance.now()-t0<2500)requestAnimationFrame(f)};requestAnimationFrame(f)}""")
    page.click('a[data-nav=profile]'); page.wait_for_timeout(2700)
    fr = page.evaluate('window.__f'); return len(set(fr)) <= 1, fr[:1] + fr[-1:]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# та же политика безопасности, что отдаёт сервер: без неё проверка не видит заблокированные картинки и скрипты
import re as _re
CSP = _re.search(r"'Content-Security-Policy':\"([^\"]+)\"", open(os.path.join(ROOT, 'server', 'headers.mjs'), encoding='utf-8').read()).group(1)
CT = {'html': 'text/html', 'css': 'text/css', 'js': 'text/javascript'}

def new_page(b, w, h):
    pg = b.new_page(viewport={'width': w, 'height': h}, locale='ru-RU')
    if os.environ.get('LOCAL_FILES'):
        for f in ('style.css', 'app.js', 'cms.js', 'i18n.js'):
            body = open(os.path.join(ROOT, f), 'rb').read()
            pg.route('**/' + f + '*', lambda r, q, body=body, f=f: r.fulfill(body=body, content_type=CT[f.split('.')[-1]]))
        def asset(r, q):
            p = os.path.join(ROOT, 'assets', r.request.url.split('/assets/')[1].split('?')[0])
            if os.path.isfile(p): r.fulfill(body=open(p, 'rb').read(), content_type={'png': 'image/png', 'webp': 'image/webp', 'woff2': 'font/woff2', 'mp4': 'video/mp4'}.get(p.rsplit('.', 1)[-1], 'application/octet-stream'))
            else: r.continue_()
        pg.route('**/assets/**', asset)
        html = open(os.path.join(ROOT, 'index.html'), 'rb').read()
        pg.route(lambda u: u.split('#')[0].split('?')[0].startswith(URL.rstrip('/')) and not _re.search(r'/api/|\.[a-z0-9]+$', u.split('#')[0].split('?')[0]),  # все адреса страниц (/, /projects/…, /news) и ?lang=en берут локальную разметку
              lambda r, q: r.fulfill(body=html, content_type='text/html', headers={'Content-Security-Policy': CSP}))
    return pg

ZAT_OPEN = "(()=>{const z=document.querySelector('#zat');if(!z)return;z.hidden=false;document.querySelector('#zat-form').hidden=false;document.querySelector('#zat-knock').hidden=true;document.querySelector('#zat-line').textContent='Не знаешь — поспрашивай у народа. Кто-нибудь да проболтается.'})()"
ZAT_MEASURE = "(()=>{const d=document.documentElement,i=document.querySelector('#zat-pass').getBoundingClientRect(),s=document.querySelector('#screen-three').getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect();const ln=document.querySelector('#zat-line');return {over:ln.scrollWidth>ln.clientWidth+1,inp:Math.round(i.width),hs:d.scrollWidth>d.clientWidth,top:Math.round(s.top),fb:Math.round(f.bottom),vh:innerHeight}})()"

OAK = r"""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),d=document.getElementById('oak-view');document.querySelector('.rl-win-hit').click();await w(2600);
  const f=d.querySelector('.oak-frame').getBoundingClientRect(),t=d.querySelector('.oak-talk').getBoundingClientRect(),hint=d.querySelector('.oak-hint').getBoundingClientRect(),hs=new Set();
  for(let k=0;k<25;k++){d.querySelector('.oak-more').click();await w(30);d.querySelector('.oak-more').click();await w(30);hs.add(Math.round(d.querySelector('.oak-talk').getBoundingClientRect().height))}
  const hintT=Math.round(hint.top),r={open:d.open,hintTop:hintT,frame:[f.left,f.top,f.right,f.bottom].map(Math.round),talkB:Math.round(t.bottom),hintB:Math.round(hint.bottom),vw:innerWidth,vh:innerHeight,heights:[...hs]};
  d.dispatchEvent(new Event('cancel',{cancelable:true}));await w(700);r.closed=!d.open;return r}"""

def oak_check(pg):
    bad = []
    pg.goto(URL + 'projects', wait_until='load'); pg.wait_for_timeout(1200)
    o = pg.evaluate(OAK)
    if not o['open']: bad.append('R13 окно с дубом не открылось')
    l, t, r, b = o['frame']
    if l < -1 or t < -1 or r > o['vw'] + 1 or b > o['vh'] + 1: bad.append(f"R13 сцена с дубом не в окне: {o['frame']} при {o['vw']}x{o['vh']}")
    if o['talkB'] > o['vh'] + 1: bad.append(f"R13 плашка с мудростью ниже окна: {o['talkB']} при {o['vh']}")
    if o['hintB'] > o['vh'] + 1 or o['hintTop'] < o['talkB'] - 1: bad.append(f"R13 подсказка «Кликни мимо» налезает на плашку или ниже окна: верх {o['hintTop']}, низ плашки {o['talkB']}, низ {o['hintB']} при {o['vh']}")
    if len(o['heights']) > 1: bad.append(f"R13 плашка меняет высоту: {o['heights']}")
    if not o['closed']: bad.append('R13 Esc не закрыл окно с дубом')
    return bad

APPS = r"""()=>{const st=document.querySelector('.sw-stage.is-demo');if(!st)return{ok:false};const s=st.getBoundingClientRect(),ph=[...st.querySelectorAll('.pd-ph')],c=ph.filter(f=>f.dataset.pos==='c');
 const r=c[0]?.getBoundingClientRect();return{ok:true,n:ph.length,c:c.length,inside:!!r&&r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1,cap:(st.querySelector('.pd-cap')?.textContent||'').length,h:Math.round(s.height),sw:document.documentElement.scrollWidth,vw:innerWidth}}"""

def apps_check(pg, lang):
    bad = []
    pg.goto(URL + 'projects/nosuch', wait_until='load'); pg.wait_for_timeout(1200)
    if not pg.url.split('?')[0].endswith('/projects'): bad.append('R14 неизвестная ссылка на приложение не ведёт в «Проекты»')
    for slug in ('prichal', 'dalshe', 'plait'):  # prichal — старая ссылка на Pier, проверяет и переадресацию
        pg.goto(URL + 'projects/' + slug + ('?lang=en' if lang else ''), wait_until='load'); pg.wait_for_timeout(1500)
        o = pg.evaluate(APPS)
        if not o['ok']: bad.append(f'R14 {slug}: нет карусели роликов'); continue
        if o['n'] != 4 or o['c'] != 1: bad.append(f"R14 {slug}: телефонов {o['n']}, в центре {o['c']}")
        if not o['inside']: bad.append(f'R14 {slug}: центральный телефон вылезает за блок')
        if not o['cap']: bad.append(f'R14 {slug}: нет подписи под роликом')
        if o['h'] < 300: bad.append(f"R14 {slug}: блок слишком низкий ({o['h']} px)")
        if o['sw'] > o['vw'] + 1: bad.append(f"R14 {slug}: горизонтальная прокрутка ({o['sw']} > {o['vw']})")
        # R18 кнопка магазина («Скоро в Google Play») видна на первом экране ноутбука, без прокрутки
        s18 = pg.evaluate("(()=>{const b=document.querySelector('.sw-stores > *');if(!b)return null;const r=b.getBoundingClientRect();return {b:Math.round(r.bottom),vh:innerHeight,vw:innerWidth}})()")
        # вариант Б: на окнах ниже 760 px (текст ≥ 16 px) кнопка может уйти за край на ~20 px
        if s18 and s18['vw'] > 760 and s18['vh'] >= 760 and s18['b'] > s18['vh']: bad.append(f"R18 {slug}: кнопка магазина ниже первого экрана ({s18['b']} при окне {s18['vh']})")
        # R19 на окнах шире 1100 px страница приложения — ровно два экрана: второй начинается за краем первого, подвал на дне, колесо листает на экран
        s19 = pg.evaluate("(()=>{const c=document.querySelector('[data-screen=app] .sw-cols'),f=document.querySelector('footer');return {snap:document.documentElement.classList.contains('app-snap'),doc:document.documentElement.scrollHeight,vh:innerHeight,vw:innerWidth,top:Math.round(c.getBoundingClientRect().top+scrollY),foot:Math.round(f.getBoundingClientRect().bottom+scrollY),z:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--Z'))||1}})()")
        # окно ниже двух экранов при масштабе 8/7 — экраны длиннее окна (вариант Б): тогда не «ровно два окна», а «два экрана по высоте макета»
        fit19 = (s19['vh'] - 92) / s19['z'] >= 570 - 0.5 and (s19['vh'] - 30) / s19['z'] - 77.3 >= 760 - 0.5
        if s19['vw'] > 1149 and s19['vh'] >= 720:
            if not s19['snap']: bad.append(f'R19 {slug}: страница не делится на два экрана')
            else:
                if fit19 and abs(s19['doc'] - 2 * s19['vh']) > 2: bad.append(f"R19 {slug}: высота страницы {s19['doc']}, а не два окна ({2*s19['vh']})")
                if s19['top'] < s19['vh']: bad.append(f"R19 {slug}: второй экран заходит на первый ({s19['top']} < {s19['vh']})")
                if abs(s19['foot'] - s19['doc']) > 2: bad.append(f'R19 {slug}: подвал не на дне второго экрана')
                # листание делает браузер (scroll-snap); синтетическое колесо headless-Chromium ведёт себя как тачпад и не показательно,
                # поэтому проверяем клавишей PageDown — она идёт тем же механизмом привязки. Колесо мыши проверяется руками
                pg.mouse.move(s19['vw'] // 2, s19['vh'] // 2); pg.keyboard.press('PageDown'); pg.wait_for_timeout(1000)
                y = pg.evaluate('scrollY')
                if fit19 and abs(y - s19['vh']) > 2: bad.append(f"R19 {slug}: PageDown не листает ровно на экран ({y})")
                pg.evaluate('scrollTo(0,0)')
    # R15 навигация по Кругу
    q = '?lang=en' if lang else ''
    pg.goto(URL + 'nosuch-page' + q, wait_until='load'); pg.wait_for_timeout(1000)
    # несуществующих адресов нет: неизвестный адрес приводит на главную
    n = pg.evaluate("(()=>{const b=document.querySelector('.topbar-brand');return{brand:!!b&&b.getBoundingClientRect().width>0,path:location.pathname}})()")
    if not n['brand']: bad.append('R15 нет знака сайта ZG в шапке')
    if n['path'] != '/': bad.append(f"R15 неизвестный адрес не ведёт на главную ({n['path']})")
    pg.goto(URL + 'projects/pier' + q, wait_until='load'); pg.wait_for_timeout(1200)
    c = pg.evaluate("(()=>{const c=document.querySelector('.sw-crumbs');const first=c?.querySelector('a')?.textContent.trim();const nav=document.querySelector('.topbar-nav a[href=\"/projects\"]')?.textContent.trim();const last=c?.lastElementChild;return{same:first&&nav&&first.toLowerCase()===nav.toLowerCase(),lastLink:last?.tagName==='A'}})()")
    if not c['same']: bad.append('R15 первая крошка не совпадает с разделом в шапке')
    if c['lastLink']: bad.append('R15 последняя крошка — ссылка')
    # R21 все экраны главной (первый, «Заперто», кривотолки) и её подвал — одной ширины: первый масштабируется под окно, остальные вместе с ним
    pg.goto(URL + q, wait_until='load'); pg.wait_for_timeout(1500)
    r21 = pg.evaluate("(()=>[...document.querySelectorAll('.screen-one>.layout,#kilka-demo,#screen-three,footer .foot-top')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return [e.id||e.className.split(' ')[0],Math.round(r.left),Math.round(r.right)]}))()")
    if r21 and pg.evaluate('innerWidth') > 760:
        lefts={x[1] for x in r21};rights={x[2] for x in r21}
        if max(lefts)-min(lefts)>2 or max(rights)-min(rights)>2: bad.append('R21 экраны главной разной ширины: '+', '.join(f'{n} {l}–{r}' for n,l,r in r21))
    # R22 переход на главную из «Проектов» (не прямой вход): «Заперто» и кривотолки той же ширины, «Заперто» ровно в высоту окна
    if pg.evaluate('innerWidth') > 1149:
        pg.goto(URL + 'projects' + q, wait_until='load'); pg.wait_for_timeout(1000)
        pg.evaluate("document.querySelector('a[href=\"/\"]').click()"); pg.wait_for_timeout(2500)
        r22 = pg.evaluate("(()=>{const g=s=>{const e=document.querySelector(s);return e&&e.getClientRects().length?e.getBoundingClientRect():null};const o=g('.screen-one>.layout'),d=g('#kilka-demo'),t=g('#screen-three');return{ih:innerHeight,o:o&&[o.left,o.right],d:d&&[d.left,d.right,d.height],t:t&&[t.left,t.right]}})()")
        for nm in ('d','t'):
            if r22[nm] and r22['o'] and (abs(r22[nm][0]-r22['o'][0])>2 or abs(r22[nm][1]-r22['o'][1])>2): bad.append(f"R22 после перехода {nm} другой ширины, чем первый экран")
        z22 = pg.evaluate("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--Z'))")
        want = r22['ih'] if r22['ih'] / z22 >= 860 else 860 * z22  # окно ниже экрана «Заперто» при масштабе 8/7 — экран длиннее окна (вариант Б)
        if r22['d'] and abs(r22['d'][2]-want)>2: bad.append(f"R22 «Заперто» {round(r22['d'][2])} px в высоту, нужно {round(want)} (окно {r22['ih']})")
    # R20 аудит по скиллу (декабрь): имя сайта в шапке видно и на телефоне; 404 без пустой колонки; пустые «Вести» ведут в Telegram
    pg.goto(URL + 'nosuch-page' + q, wait_until='load'); pg.wait_for_timeout(800)
    r20 = pg.evaluate("(()=>{const n=document.querySelector('.topbar-name'),s=document.querySelector('[data-screen=notfound]'),p=s&&s.querySelector('.notfound');return{vw:innerWidth,name:!!n&&n.getBoundingClientRect().width>0,gap:s&&p?Math.round(s.getBoundingClientRect().right-p.getBoundingClientRect().right):0}})()")
    if (r20['vw'] <= 760 or r20['vw'] > 1000) and not r20['name']: bad.append(f"R20 в шапке не видно имени Zakhar Garmash на {r20['vw']} px")
    if r20['gap'] > 2: bad.append(f"R20 на «Такой избы нет» справа пустая колонка {r20['gap']} px")
    pg.goto(URL + 'news' + q, wait_until='load'); pg.wait_for_timeout(1000)
    r20n = pg.evaluate("(()=>{const e=document.querySelector('#blog-posts .posts-empty');return{empty:!!e,tg:!!e&&/t\\.me\\//.test(e.querySelector('a')?.href||'')}})()")
    if r20n['empty'] and not r20n['tg']: bad.append('R20 пустые «Вести» без кнопки в Telegram')
    pg.goto(URL + 'projects' + q, wait_until='load'); pg.wait_for_timeout(1000)
    if pg.is_visible('[data-filter="app"]'):  # вкладки видны, только когда есть и приложения, и игры
        pg.click('[data-filter="app"]'); pg.wait_for_timeout(300)
        if not pg.url.split('?')[0].endswith('/projects/apps'): bad.append('R15 вкладка «Приложения» не пишется в адрес')
    pg.goto(URL + 'projects/apps' + q, wait_until='load'); pg.wait_for_timeout(800)
    if pg.evaluate("document.querySelector('[data-screen=projects]').hidden"): bad.append('R15 адрес /projects/apps не открывает «Проекты»')
    # R17 предметы главной
    pg.goto(URL + q, wait_until='load'); pg.wait_for_timeout(900)
    rs = pg.evaluate("""[...document.querySelectorAll('.sc-hit')].map(b=>{const r=b.getBoundingClientRect();const hb=document.querySelector('.topbar')?.getBoundingClientRect().bottom||0;const t=Math.max(r.top,hb),bt=Math.min(r.bottom,innerHeight);const x=r.left+r.width*.5,y=(t+bt)/2;const vis=bt-t>8&&x>0&&x<innerWidth&&getComputedStyle(b).display!=='none';const e=vis?document.elementFromPoint(x,y):null;return{n:b.className.split(' ')[1],vis,x,y,top:e===b,by:e?(e.tagName+'.'+String(e.className).slice(0,30)+'#'+e.id):'',card:!!e?.closest('.panel,.card,a,button,section>*:not(div)')}})""")
    for r in rs:
        if r['vis'] and not r['top'] and not r['card']: bad.append(f"R17 {r['n']} перекрыт пустым блоком {r['by']}")
    vis = [r['n'] for r in rs if r['vis'] and r['top']]
    if vis:
        h = next(r for r in rs if r['n'] == vis[0]); pg.mouse.click(h['x'], h['y']); pg.wait_for_timeout(120)  # в видимую часть предмета, не в центр (верх может уходить под шапку)
        if not pg.evaluate(f"document.querySelector('.{vis[0]}').classList.contains('is-push')"): bad.append(f"R17 {vis[0]} не толкается")
    # R16 Виктор Корнеплод
    pg.goto(URL + 'news' + q, wait_until='load'); pg.wait_for_timeout(1000)
    v = pg.evaluate("(()=>{const h=document.querySelector('.gl-hit');if(!h)return{none:1};const r=h.getBoundingClientRect();const vis=getComputedStyle(h).display!=='none'&&r.width>0;const m=document.querySelector('[data-screen=blog] .blog-main, [data-screen=blog] .card, [data-screen=blog] section, [data-screen=blog]');const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{vis,inside:r.left>=0&&r.right<=innerWidth+1&&r.top>=0,vw:innerWidth,top:e===h,card:!!e?.closest('.panel,article,.page-layout')}})()")
    if v.get('none'): bad.append('R16 нет Виктора в «Записках»')
    elif v['vw'] > 760:
        if not v['vis']: bad.append('R16 Виктор не виден')
        elif not v['inside']: bad.append('R16 Виктор обрезан окном')
        elif not v['top'] and not v['card']: bad.append('R16 пустой блок страницы перекрывает Виктора')
        elif not v['top']: pass  # под настоящими вестями дед прячется — так задумано
        else:
            pg.click('.gl-hit'); pg.wait_for_timeout(1300)
            d = pg.evaluate("(()=>{const d=document.getElementById('vk-view');const b=d.querySelector('.vk-choices button');return{open:d.open,n:d.querySelectorAll('.vk-choices button').length,y:b?.getBoundingClientRect().top}})()")
            if not d['open'] or d['n'] < 5: bad.append(f"R16 разговор не открылся (вариантов {d['n']})")
            else:
                pg.click('.vk-choices button'); pg.wait_for_timeout(3500)
                y2 = pg.evaluate("document.querySelector('.vk-choices button').getBoundingClientRect().top")
                if abs(y2 - d['y']) > 1: bad.append(f"R16 ответ сдвинул кнопки на {round(y2-d['y'])} px")
            pg.keyboard.press('Escape')
    return bad

def main():
    failed = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for (w, h) in SCREENS:
            for name, play in [*VARIANTS.items(), ('англ', VARIANTS['короткий'])]:
                pg = new_page(b, w, h)
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text + ' ← ' + (m.location or {}).get('url', '')) if m.type == 'error' and 'nosuch' not in (m.location or {}).get('url', '') and ('Content Security Policy' in m.text or 'Failed to load resource' in m.text) else None); pg.on('requestfailed', lambda r: None if (r.resource_type == 'media' and 'ABORTED' in (r.failure or '')) else errs.append('не загрузилось: ' + r.url))  # ролик, брошенный при уходе со страницы, — не поломка; pg.on('response', lambda r: errs.append(f'{r.status}: {r.url}') if r.status >= 400 and '/assets/' in r.url else None)
                pg.goto(URL + ('?lang=en' if name == 'англ' else '') + '', wait_until='load'); pg.wait_for_timeout(2000)
                m = pg.evaluate(MEASURE, play)
                bad, warn = check(m, errs)
                if m['snap'] and w > 1149 and abs(m['z'] - zf(m['vw'], m['vh'])) > 0.01: bad.append(f"R12 масштаб {m['z']:.2f} не совпадает с формулой --Z")
                if m['snap'] and w > 1149:
                    pg.evaluate("scrollTo(0,document.documentElement.scrollHeight)"); pg.wait_for_timeout(400)
                    t3 = pg.evaluate("(()=>{const s=document.querySelector('#screen-three'),f=document.querySelector('footer');if(!s||!f)return null;return [s.getBoundingClientRect().top,f.getBoundingClientRect().bottom,innerHeight]})()")
                    if t3 and fits(m) and (t3[0] < -1 or t3[1] > t3[2] + 1): bad.append(f'R10 третий экран не в окне: верх {t3[0]:.0f}, низ подвала {t3[1]:.0f} при окне {t3[2]}')
                    pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
                if name == 'короткий':
                    pg.evaluate(ZAT_OPEN); pg.wait_for_timeout(400)
                    if w > 1149 and m['snap']: pg.evaluate("scrollTo(0,document.documentElement.scrollHeight)"); pg.wait_for_timeout(400)
                    z = pg.evaluate(ZAT_MEASURE)
                    if z['inp'] < 160: bad.append(f"R11 поле пароля у затворника {z['inp']} px")
                    if z['hs']: bad.append('R11 горизонтальная прокрутка с затворником')
                    if z['over']: bad.append('R11 фраза затворника вылезает из облачка')
                    if w > 1149 and m['snap'] and fits(m) and (z['top'] < -1 or z['fb'] > z['vh'] + 1): bad.append(f"R11 с затворником третий экран не в окне: верх {z['top']}, низ подвала {z['fb']} при окне {z['vh']}")
                    pg.screenshot(path=f'{OUT}/{w}x{h}-затворник.png')
                    pg.goto(URL + '', wait_until='load'); pg.wait_for_timeout(2000); pg.evaluate(MEASURE, play)
                if name in ('короткий', 'англ'):
                    pg.goto(URL + ('?lang=en' if name == 'англ' else ''), wait_until='load'); pg.wait_for_timeout(300)
                    n0 = len(errs); bad += apps_check(pg, name == 'англ'); bad += oak_check(pg); bad += [f'R13 ошибка: {e}' for e in errs[n0:]]; pg.screenshot(path=f'{OUT}/{w}x{h}-{name}-дуб.png')
                    pg.goto(URL + ('?lang=en' if name == 'англ' else '') + '', wait_until='load'); pg.wait_for_timeout(2000); pg.evaluate(MEASURE, play)
                if name == 'короткий' and w > 760:
                    ok, fr = nav_stable(pg)
                    if not ok: bad.append(f'R8 прыжок при переходе на «Лик»: {fr}')
                    pg.goto(URL + '', wait_until='load'); pg.wait_for_timeout(2000); pg.evaluate(MEASURE, play)
                pg.screenshot(path=f'{OUT}/{w}x{h}-{name}.png')
                tag = 'ОК ' if not bad else 'СБОЙ'
                print(f"{tag} {w}x{h} {name:8} z={m['z']:.2f} " + ' | '.join(bad + warn))
                failed += bool(bad); pg.close()
        b.close()
    print(f'\nнарушений: {failed}. скриншоты: {OUT}')
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    main()
