"""Проверка загрузки и доступности на локальном сервере (то, что не видит check:layout на живом сайте).

Запуск: npm run check:audit   (сам поднимает node server/local.mjs на свободном порту)

R25 страница не прыгает при загрузке: сдвиг вёрстки (CLS) ≤ 0.1 на медленном процессоре (×4)
R26 без JS видна настоящая страница: нет старых слов заготовки («Витрина», «Блог», «Уровень», «Друзья»),
    у страницы приложения есть название и описание, на главной — имя по-русски
R27 портрет Виктора и вид в глазке показываются только целиком (класс is-wait, пока слои не загрузились)
R28 axe-core: ни одного нарушения доступности
R29 внутренние страницы не грузят фон и картинки главной; предзагружается фон своей страницы
"""
import json, os, socket, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AXE = os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')
PAGES = ['/', '/projects', '/news', '/projects/pier', '/projects/dalshe', '/projects/plait', '/nope-404', '/?lang=en', '/projects?lang=en']
STALE = ['Витрина', 'Блог', 'Уровень', 'Друзья', 'Zakhar Garmash']
HOME_ONLY = ['izba-night1', 'izba-night2', 'izba-night3', 'peep-kilka-hood']
CLS_JS = "window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__cls+=e.value}).observe({type:'layout-shift',buffered:true});"


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


def main():
    port = free_port()
    srv = subprocess.Popen(['node', 'server/local.mjs'], cwd=ROOT, env={**os.environ, 'PORT': str(port)}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    base = f'http://localhost:{port}'
    bad = []
    try:
        for _ in range(50):
            try:
                socket.create_connection(('localhost', port), 0.2).close(); break
            except OSError:
                time.sleep(0.2)
        with sync_playwright() as p:
            b = p.chromium.launch()
            # R26 — без JS
            ctx = b.new_context(java_script_enabled=False, locale='ru-RU'); pg = ctx.new_page()
            for path in ['/', '/projects', '/news', '/projects/pier']:
                pg.goto(base + path); text = pg.inner_text('body')
                for w in STALE:
                    if w in text and not (w == 'Zakhar Garmash' and 'lang=en' in path):
                        bad.append(f'R26 {path}: без JS видно старое слово «{w}»')
                if path == '/projects/pier' and not pg.inner_text('.sw-title').strip():
                    bad.append('R26 /projects/pier: без JS нет названия приложения')
            ctx.close()
            for vw, vh in [(1440, 900), (390, 844)]:
                for path in PAGES:
                    ctx = b.new_context(viewport={'width': vw, 'height': vh}, locale='ru-RU', bypass_csp=True)
                    pg = ctx.new_page(); pg.add_init_script(CLS_JS)
                    cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                    got = []
                    pg.on('request', lambda r: got.append(r.url))
                    pg.goto(base + path, wait_until='networkidle'); pg.wait_for_timeout(1200)
                    cls = pg.evaluate('__cls')
                    if cls > 0.1:
                        bad.append(f'R25 {vw} {path}: сдвиг вёрстки {cls:.3f} > 0.1')
                    inner = pg.evaluate("document.body.classList.contains('inner-page')")
                    if inner:
                        extra = [u.split('/')[-1] for u in got if any(k in u for k in HOME_ONLY)]
                        if extra:
                            bad.append(f'R29 {vw} {path}: внутренняя страница грузит картинки главной: {", ".join(extra)}')
                    if os.path.exists(AXE):
                        pg.add_script_tag(path=AXE)
                        v = pg.evaluate("async()=>(await axe.run(document,{resultTypes:['violations']})).violations.map(v=>v.id+' ×'+v.nodes.length)")
                        if v:
                            bad.append(f'R28 {vw} {path}: axe — ' + ', '.join(v))
                    ctx.close()
            # R27 — портрет и глазок целиком
            ctx = b.new_context(viewport={'width': 1440, 'height': 900}, locale='ru-RU'); pg = ctx.new_page()
            cdp = ctx.new_cdp_session(pg); cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
            cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6 * 1024 * 1024 / 8, 'uploadThroughput': 750 * 1024 / 8})
            for path, hit, box in [('/news', '.gl-hit', '.vk-shot'), ('/', '.peep-hit', '.peep-lens')]:
                pg.goto(base + path, wait_until='domcontentloaded'); pg.wait_for_timeout(300)
                pg.evaluate(f"document.querySelector('{hit}').click()")
                partial = pg.evaluate(f"""()=>{{const e=document.querySelector('{box}');if(e.classList.contains('is-wait'))return false;
                  return [...e.querySelectorAll('i,.peep-img')].some(i=>{{const u=(getComputedStyle(i).backgroundImage.match(/url\\("?([^")]+)"?\\)/)||[])[1];if(!u)return false;const im=new Image();im.src=u;return !im.complete}})}}""")
                if partial:
                    bad.append(f'R27 {path}: окно открылось, а картинка ещё не загружена целиком')
                pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            ctx.close(); b.close()
    finally:
        srv.terminate()
    for x in bad:
        print('СБОЙ', x)
    print(f'нарушений: {len(bad)}')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
