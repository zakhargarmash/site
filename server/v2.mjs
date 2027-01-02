// Сайт («Главная v2», макет design/mock-v2): серверный рендер, адреса /, /projects, /projects/<проект>, /news, /news/<запись>, /admin.
// В HTML страницы лежит только открытый экран, остальные — пустые заготовки: иначе для Google все страницы одинаковые.
// Содержимое остальных отдаёт /rest, v2.js забирает его сразу после загрузки, и переходы идут без перезагрузки.
// Старые адреса /v2/… перенаправляются в pages.mjs.
import {readContent,publicContent} from './content.mjs';
import {withLegal} from './legal.mjs';
import {withSlugs} from './posts.mjs';
import {ICONS} from './v2-icons.mjs';

// Имена файлов с отпечатком содержимого (v2.js → assets/v2-<отпечаток>.js) подставляет выкладка, cloudflare/prepare.mjs:
// браузер хранит их год и не переспрашивает сервер. Локально и в предпросмотре — обычные имена
const FILES=typeof __SITE_FILES__==='string'?JSON.parse(__SITE_FILES__):{};
const file=f=>FILES[f]||'/'+f;
export const BASE='';
export const V2_PATHS=['/v2.css','/v2.js','/oak.css','/oak.js','/viktor.css','/viktor.js','/guests.css','/guests.js','/zaperto.css','/zaperto.js','/v2-admin.css','/v2-admin.js'];
// картинка-шапка для большой плитки (вариант Д)
const SOCIAL=[['telegram','https://t.me/zakhargarmash',{ru:'Телеграм',en:'Telegram'}],['github','https://github.com/zakhargarmash',{ru:'GitHub',en:'GitHub'}],['instagram','https://www.instagram.com/zakhargarmash.dev/',{ru:'Инстаграм',en:'Instagram'}],['x','https://x.com/zakhargarmash',{ru:'X',en:'X'}],['mail','mailto:zakhargarmash@gmail.com',{ru:'Почта',en:'Email'}]];
// три сцены, по одной на раздел: дверь (главная), окно (проекты), стол со свечой (блог)
// картинки для ссылок: своя у каждого проекта и у блога; рисует tools/og/make.py. Нет своей — общая
const OG={'pier-ru':'og-pier-ru-6d02551e31.jpg','pier-en':'og-pier-en-2c42e54904.jpg','dalshe-ru':'og-dalshe-ru-c586c364c8.jpg','dalshe-en':'og-dalshe-en-138428e86e.jpg','plait-ru':'og-plait-ru-0a2c21987f.jpg','plait-en':'og-plait-en-9cbca56fa5.jpg','zaperto-ru':'og-zaperto-ru-30cdb6c14c.jpg','zaperto-en':'og-zaperto-en-adbeda149a.jpg','soft-meat-ru':'og-soft-meat-ru-41445d07a8.jpg','soft-meat-en':'og-soft-meat-en-723cbc0da4.jpg','blog-ru':'og-blog-ru-45c2afe6fe.jpg','blog-en':'og-blog-en-4ad747fea0.jpg'};
const ogOf=(route,cur,lang)=>'/assets/'+(OG[(route.slug||(cur==='news'?'blog':''))+'-'+lang]||(lang==='en'?'og-en-850462e21c.png':'og-ru-d0a254f8e0.png'));
const SCENES={desk:{src:'assets/scene-desk-5ca6aef0f1.webp',w:2016,h:1134,aw:336,ah:189},door:{src:'assets/scene-door-3faf983b72.webp',w:2016,h:1134,aw:336,ah:189},win:{src:'assets/scene-win-3bc48c9180.webp',w:2016,h:1134,aw:336,ah:189}};
const SCN={"door": {"L0": 217, "b": 1, "peep": [287.5, 81.2, 6.3, 6], "strip": [267, 138, 45, 14], "knock": [261, 53, 56, 96], "door": [264, 54, 314, 147]}, "desk": {"L0": 217, "b": 1, "vk": [306, 176, 88], "cd": [247.5, 112]}, "win": {"L0": 217, "b": 1}};
const FR=(sc,r)=>[r[0]/SCENES[sc].aw,r[1]/SCENES[sc].ah,r[2]/SCENES[sc].aw,r[3]/SCENES[sc].ah].map(v=>+v.toFixed(4));
const sceneOf=v=>v==='inv'?'win':v==='news'?'desk':'door';

// Подписи интерфейса. Тексты проектов, профиля и записей приходят из контента сайта уже на нужном языке
const T={
 ru:{site:'Захар Гармаш',home:'Главная',homeSub:'кто я и что делаю',projects:'Проекты',projectsSub:'все приложения и игры',blog:'Блог',blogSub:'записи и рисунки',
  langSwitch:'Сменить язык на английский',toHome:'Захар Гармаш, на главную',window:'Окно',close:'Закрыть',allInv:'Все →',all:'Все →',inv:'Проекты',
  blogLead:'Ведёт Виктор Корнеплод.',fAll:'Все',fApp:'Приложения',fGame:'Игры',post:'релиз',noPosts:'Записей пока нет.',
  app:'приложение',game:'игра',gameSite:'игра · на сайте',platAndroid:'Android',platBrowser:'Браузер',platPc:'ПК',
  status:'Статус',
  pageLink:'Страница проекта →',nfTitle:'Такой страницы нет',nfText:'Адрес набран с ошибкой или страница переехала.',nfHome:'На главную',nfWhere:'Куда пойти',privacy:'Политика конфиденциальности',terms:'Условия использования',updated:'обновлено',skip:'Перейти к содержанию',ogDesc:'Приложения, игры и блог разработчика',invDesc:'Мои приложения и игры: что уже есть и что в разработке.',blogDesc:'Блог о моих приложениях, играх и щитпостинге.',zdGuest:'Гость за дверью',gp:'Google Play',rs:'RuStore',gpSoon:'Google Play · скоро',rsSoon:'RuStore · скоро',pcSoon:'ПК · когда допилю',playWeb:'Сыграть в браузере',play:'Сыграть',
  shot:n=>'Скриншот '+n,latest:'Из блога',platRow:'Платформа',zoom:'Скриншот крупно',prevShot:'Предыдущий кадр',nextShot:'Следующий кадр',
  aboutApp:'О приложении',aboutGame:'Об игре',
  scene:'Изба изнутри: дверь, окно, стол со свечой',talk:'Поговорить',crumbs:'Вы здесь',homeTitle:'Захар Гармаш — приложения и игры',rights:'© {Y} Захар Гармаш'},
 en:{site:'Zakhar Garmash',homeTitle:'Zakhar Garmash — apps and games',home:'Home',homeSub:'who I am and what I do',projects:'Projects',projectsSub:'all apps and games',blog:'Blog',blogSub:'posts and drawings',
  langSwitch:'Switch language to Russian',toHome:'Zakhar Garmash, home',window:'Window',close:'Close',allInv:'All →',all:'All →',inv:'Projects',
  blogLead:'Written by Viktor Korneplod.',fAll:'All',fApp:'Apps',fGame:'Games',post:'release',noPosts:'No posts yet.',
  app:'app',game:'game',gameSite:'game · on the site',platAndroid:'Android',platBrowser:'Browser',platPc:'PC',
  status:'Status',
  pageLink:'Project page →',nfTitle:'This page does not exist',nfText:'The address has a typo or the page has moved.',nfHome:'Home',nfWhere:'Where to go',privacy:'Privacy policy',terms:'Terms of use',updated:'updated',skip:'Skip to content',ogDesc:'Apps, games and a developer blog',invDesc:'My apps and games: what is out and what is in progress.',blogDesc:'A blog about my apps, games and shitposting.',zdGuest:'A guest behind the door',gp:'Google Play',rs:'RuStore',gpSoon:'Google Play · soon',rsSoon:'RuStore · soon',pcSoon:'PC · when it’s done',playWeb:'Play in the browser',play:'Play',
  shot:n=>'Screenshot '+n,latest:'From the blog',platRow:'Platform',zoom:'Screenshot, full size',prevShot:'Previous shot',nextShot:'Next shot',
  aboutApp:'About the app',aboutGame:'About the game',
  scene:'Inside the hut: door, window, desk with a candle',talk:'Talk',crumbs:'You are here',rights:'© {Y} Zakhar Garmash'}
};

// Запасные значения: цвет окна по полю page проекта; готовность, короткая строка плитки и шутка берутся из данных проекта (админка), а если там пусто — отсюда.
// title — что это за проект, для заголовка вкладки; short — короткая строка на плитке
// seo — описание для поиска и превью ссылок, на самой странице его нет.
// Ключ — поле page проекта. Без записи проект получает нейтральное оформление
const X={
 prichal:{t:'pier',seo:{ru:'Бесплатное приложение для Android: лимиты на приложения и сайты по времени, расписанию и числу запусков. Помогает сократить экранное время. Без рекламы и сбора данных.',en:'A free Android app that limits apps and websites by time, schedule and number of launches. Helps you cut screen time. No ads, no data collection.'},title:{ru:'Приложение для телефона: лимиты на приложения и сайты',en:'Phone app: limits for apps and sites'},short:{ru:'Лимиты на приложения: ограничьте думскроллинг',en:'App limits: cut down on doomscrolling'},joke:{ru:'Телефон отложен — рыба клюёт.',en:'Phone down — the fish are biting.'}},
 dalshe:{t:'dal',seo:{ru:'Приложение для Android, чтобы учить английские и испанские слова: по 10 000 слов, 60 000 предложений, грамматика и интервальные повторения.',en:'An Android app for Russian speakers learning English and Spanish: 10,000 words in each, 60,000 sentences, grammar and spaced repetition.'},title:{ru:'Приложение для телефона: английский и испанский, 10 000 слов',en:'Phone app: English and Spanish, 10,000 words'},short:{ru:'Английский и испанский по науке: 10 000 слов и 100 тем грамматики',en:'English and Spanish, backed by science: 10,000 words, 100 topics'},joke:{ru:'Десять тысяч слов. По одному в день — всего 27 лет.',en:'Ten thousand words. One a day — only 27 years.'}},
 plait:{t:'pla',seo:{ru:'Планировщик для Android: дела, встречи и привычки в одном списке. Пишешь одной строкой, запись сама встаёт на место. Без аккаунта и рекламы.',en:'A planner for Android: tasks, meetings and habits in one list. Type a single line and it lands in the right place. No account, no ads.'},title:{ru:'Приложение для телефона: дела, встречи и привычки вместе',en:'Phone app: tasks, events and habits together'},short:{ru:'Дела, события и привычки — всё в одном приложении',en:'Tasks, events and habits — all in one app'},joke:{ru:'Дела, встречи и привычки: три точки, один список.',en:'Tasks, meetings and habits: three dots, one list.'}},
 zaperto:{t:'zap',seo:{ru:'Хоррор-игра в браузере про избу в ночном лесу. В дверь стучат: смотри в глазок, говори с гостями и решай, кому открыть. Демо можно пройти прямо на сайте.',en:'A browser horror game about a hut in the woods at night. Someone knocks: look through the peephole, talk to the guests and decide who to let in. The demo is playable on the site.'},title:{ru:'Хоррор-игра про избу. Играется прямо на сайте',en:'A horror game about a hut. Playable right on the site'},short:{ru:'Сыграйте в браузере и узнайте тайну гостя',en:'Play in your browser and learn the guest’s secret'},joke:{ru:'Кто-то стучит. Ты точно закрыл дверь?',en:'Someone is knocking. Did you lock the door?'},shots:['assets/izba-night2-0fb18003f1.webp','assets/izba-gornica-0abbe43056.webp']},
 g2:{t:'sm',seo:{ru:'Пиксельный хоррор-экшен для ПК с видом сверху. Вы — подопытный в стерильном месте, откуда не выпускают, и однажды придётся решить, чем пожертвовать. В разработке.',en:'A top-down pixel horror action game for PC. You are a test subject in a sterile place nobody leaves, and one day you will have to decide what to sacrifice. In development.'},short:{ru:'Пиксельная хоррор-игра про подопытного',en:'A pixel horror game about a test subject'},joke:{ru:'Стерильная лаборатория. Подопытный — ты.',en:'A sterile lab. The test subject is you.'}}
};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=t=>Array.isArray(t)?t:String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const csv=t=>String(t||'').split(',').map(x=>x.trim()).filter(Boolean);
// адреса картинок в данных — «assets/…»; на вложенных страницах (/v2/projects/pier) они должны быть от корня
const abs=u=>!u?'':/^(\/|https?:)/.test(u)?u:'/'+u;
// описание для поисковиков: без разметки и заголовков, режется по концу предложения, а не посреди слова
const meta=(s,n=200)=>{s=String(s||'').replace(/^#{2,3}\s+.*$/gm,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\s+/g,' ').trim();if(s.length<=n)return s;
 const c=s.slice(0,n),e=Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '));return e>=60?c.slice(0,e+1):c.slice(0,c.lastIndexOf(' ')).replace(/[,;:—–-]+$/,'').trimEnd()+'…'};
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

export function v2Route(pathname){
 const p=pathname.replace(/\/+$/,'')||'/';
 if(p==='/')return {view:'home'};
 if(p==='/projects')return {view:'inv'};
 if(p==='/news')return {view:'news'};
 if(p==='/admin')return {view:'admin'};
 const n=p.match(/^\/news\/([a-z0-9-]+)$/);if(n)return {view:'post',id:n[1]};
 const m=p.match(/^\/projects\/([a-z0-9-]+)$/);if(m)return {view:'p',slug:m[1]};
 const d=p.match(/^\/(privacy|terms)\/([a-z0-9-]+)$/);if(d)return {view:'legal',kind:d[1],slug:d[2]};
 return null;
}

// Данные одного проекта для разметки: всё считается здесь, шаблоны ниже только вставляют
function model(p,lang,t){
 const x=X[p.page]||{};
 const plat=p.page==='zaperto'?t.platBrowser:p.kind==='game'?t.platPc:t.platAndroid;
 const kind=p.page==='zaperto'?t.gameSite:p.kind==='game'?t.game:t.app;
 const en=lang==='en'?lines(p.shots_en):[];
 const shots=(en.length?en:x.shots||['shot','shot2','shot3','shot4','shotLeft','shotRight'].map(k=>p[k]).filter(Boolean)).slice(0,p.kind==='game'?4:5);
 
 return {p,x,pc:p.kind==='game',plat,kind,shots:(shots.length?shots:[p.capsule||p.icon].filter(Boolean)).map(abs),theme:p.theme||x.t||'def',
  video:abs((lines(p.videos)[0]||'').split('|')[0]),short:p.short||(x.short?x.short[lang]:clip(p.description,90)),joke:p.joke||(x.joke?x.joke[lang]:''),slug:p.slug};
}

// Страница управления: пустой каркас, всё остальное рисует v2-admin.js (нужен вход)
function adminPage(){
 const html='<!DOCTYPE html><html lang="ru" data-tv="/assets/tv-data-6346003153.json"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Управление · Захар Гармаш</title><meta name="theme-color" content="#0a0a0b"><link rel="icon" type="image/png" sizes="16x16" href="/assets/tv-16-320ba6ed08.png"><link rel="icon" type="image/png" sizes="32x32" href="/assets/tv-32-a4141d4583.png"><link rel="icon" type="image/png" sizes="48x48" href="/assets/tv-48-0d7ea5be01.png"><link rel="icon" type="image/png" sizes="120x120" href="/assets/tv-120-c736e9834b.png"><link rel="stylesheet" href="/v2-admin.css"></head><body><div id="adm-root"></div><script src="/v2-admin.js" defer></script></body></html>';
 return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
export async function v2Page({url,route,db,opts={},rest=false}){
 if(route.view==='admin')return adminPage();
 const lang=url.searchParams.get('lang')==='en'?'en':'ru',t={...T[lang],rights:T[lang].rights.replace('{Y}',new Date().getFullYear())},q=lang==='en'?'?lang=en':'';
 const U=path=>(BASE+path||'/')+q,U0=path=>BASE+path||'/';
 const pub=opts.publicContent?opts.publicContent(lang):publicContent((await readContent(db)).content,lang);
 // тексты проекта на английском лежат рядом, в полях <поле>_en: их публичный контент сам не подставляет
 const loc=p=>{if(lang!=='en')return p;const o={...p};for(const k of ['name','description','status','tags','about','features','facts','joke','short'])if(p[k+'_en'])o[k]=p[k+'_en'];return o};
 const projects=(pub.projects||[]).filter(p=>p.visible!==false).map(p=>({...loc(p),icon:abs(p.icon)}));
 let posts=[];
 if('posts' in opts)posts=opts.posts||[];
 else for(const slug of [",COALESCE(m.slug,'') AS slug",''])try{posts=(await db.prepare("SELECT p.id,p.title,p.body,p.created_at,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en,COALESCE(m.tags,'') AS tags,COALESCE(m.tags_en,'') AS tags_en,p.updated_at"+slug+" FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 40").bind().all()).results||[];break}catch{if(!slug)try{posts=(await db.prepare("SELECT id,title,body,created_at,updated_at FROM posts WHERE status='published' ORDER BY created_at DESC LIMIT 40").bind().all()).results||[]}catch{}}
 posts=withSlugs(posts);
 if(lang==='en')posts=posts.map(x=>({...x,title:x.title_en||x.title,body:x.body_en||x.body,tags:x.tags_en||x.tags}));
 if(route.view==='post'){const x=posts.find(x=>x.slug===route.id)||posts.find(x=>x.id===route.id);
  if(!x)return new Response(null,{status:302,headers:{Location:U0('/news')+q}});
  if(x.slug!==route.id)return new Response(null,{status:301,headers:{Location:U0('/news/'+x.slug)+q}});// старый адрес с номером
  route={...route,id:x.id}}
 if(route.view==='p'&&!projects.some(p=>p.slug===route.slug))return new Response(null,{status:302,headers:{Location:U0('/projects')+q}});
 let legal=[];try{legal=(await db.prepare('SELECT slug,kind,body,body_en,updated_at FROM legal').bind().all()).results||[]}catch{}
 legal=withLegal(legal).map(d=>({...d,text:lang==='en'?(d.body_en||d.body):(d.body||d.body_en)})).filter(d=>String(d.text).trim()&&projects.some(p=>p.slug===d.slug));
 const doc=(slug,kind)=>legal.find(d=>d.slug===slug&&d.kind===kind);
 if(route.view==='legal'&&!doc(route.slug,route.kind))return new Response(null,{status:302,headers:{Location:U0(projects.some(p=>p.slug===route.slug)?'/projects/'+route.slug:'/projects')+q}});
 const M=projects.map(p=>model(p,lang,t));
 const cur=route.view==='p'||route.view==='legal'?'inv':route.view==='post'?'news':route.view;
 const curLabel={home:t.home,inv:t.projects,news:t.blog,nf:'404'}[cur];
 const nm=v=>lang==='en'?v:String(v??'').replace(/Zakhar Garmash/g,T.ru.site);
 const prof=pub.profile||{};
 const photo=esc(abs(prof.avatar||'assets/profile-photo.webp'));
 const dateOf=v=>{const d=new Date(v);return isNaN(d)?'':String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0')};

 const logo='<span class="tvl" aria-hidden="true"></span>';
 const logoBig='<span class="zg4">'+'<i></i>'.repeat(31)+'</span>';
 const chev='<svg class="chev" viewBox="0 0 7 4" width="14" height="8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">'+[[0,0],[1,1],[2,2],[3,3],[4,2],[5,1],[6,0]].map(([a,b])=>'<rect x="'+a+'" y="'+b+'" width="1" height="1"/>').join('')+'</svg>';
 const socA=SOCIAL.map(([k,h,n])=>{const v=(prof.socials||{})[k];return [k,v?(k==='mail'?'mailto:'+v:v):h,n]}).map(([k,h,n])=>`<a class="ib" href="${esc(h)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(n[lang])}" title="${esc(n[lang])}">${ICONS[k]}</a>`).join('');
 const header=`<header class="lh"><a class="zgl2" href="${U('')}" data-nav aria-label="${esc(t.toHome)}">${logo}</a><div class="dd"><button class="ddb" type="button" aria-haspopup="true" aria-expanded="false"><span class="ddv">${esc(curLabel)}</span>${chev}</button><div class="ddm" role="menu" hidden>`+
  [['home',U(''),t.home,t.homeSub],['inv',U('/projects'),t.projects,t.projectsSub],['news',U('/news'),t.blog,t.blogSub]].map(([k,h,a,b])=>`<a role="menuitem" href="${h}" data-nav data-k="${k}"${k===cur?' class="cur"':''}><b>${esc(a)}</b></a>`).join('')+
  `</div></div><span class="soc2">`+socA+`<a class="lgl" href="${esc(url.pathname+(lang==='ru'?'?lang=en':''))}" data-to="${lang==='ru'?'en':'ru'}" hreflang="${lang==='ru'?'en':'ru'}" lang="${lang==='ru'?'en':'ru'}" aria-label="${esc(t.langSwitch)}">${lang==='ru'?'EN':'RU'}</a></span></header>`;

 // плитки главной и пустые клетки до шести
 const homeM=M.slice(0,6);
 // одна плитка на весь сайт: на главной — первые шесть проектов, на «Проектах» — все
 const nb=x=>String(x).replace(/(\d) (?=\d{3})/g,'$1\u00a0');
 const tile=(m,i)=>`<a class="sq" href="${U('/projects/'+m.slug)}" data-nav data-i="${i}" data-slug="${esc(m.slug)}" data-kind="${m.pc?'game':'app'}"><img src="${esc(m.p.icon)}" alt="" width="48" height="48" decoding="async"><b>${esc(m.p.name)}</b><span>${esc(nb(m.short).replace(/ —/g,'\u00a0—'))}</span></a>`;
 const sqs=homeM.map(tile).join('');
 const rowOf=x=>`<a class="nr" href="${U('/news/'+x.slug)}" data-nav><time class="mono">${esc(dateOf(x.created_at))}</time><span class="tg mono">${esc(t.post)}</span><b>${esc(x.title)}</b></a>`;
 const last=posts.slice(0,1).map(rowOf).join('')||`<p class="nr-empty">${esc(t.noPosts)}</p>`;

 const stores=m=>{
  const p=m.p;if(p.page==='zaperto')return `<a class="st st-main" href="${U('/projects/zaperto')}" data-nav>${esc(t.playWeb)}</a>`;
  if(p.kind==='game')return `<span class="st st-off" aria-disabled="true">${esc(t.pcSoon)}</span>`;
  return badge('gp',p.gplay,t.gp,t.gpSoon)+badge('rs',p.rustore,t.rs,t.rsSoon);
 };
 // значки магазинов по образцу официальных: «Доступно в» со ссылкой, «Скоро в» без ссылки
 const BD={'gp-ru-soon':'badge-gp-ru-soon-24890ce1d9.svg','gp-ru-on':'badge-gp-ru-on-138e12e174.svg','rs-ru-soon':'badge-rs-ru-soon-3a632cd59f.svg','rs-ru-on':'badge-rs-ru-on-756b3d51d9.svg','gp-en-soon':'badge-gp-en-soon-1f802cf1b6.svg','gp-en-on':'badge-gp-en-on-ebaf5c0f3c.svg','rs-en-soon':'badge-rs-en-soon-73ce2d98db.svg','rs-en-on':'badge-rs-en-on-b9ba18fcf0.svg'},bimg=(k,on,name)=>`<img src="/assets/${BD[k+'-'+lang+'-'+(on?'on':'soon')]}" alt="${esc(name)}" width="180" height="54">`;
 const badge=(k,href,name,soon)=>href?`<a class="st bdg" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${bimg(k,1,name)}</a>`:`<span class="st bdg is-soon" aria-disabled="true">${bimg(k,0,soon)}</span>`;
 // в окне — только первая фраза пункта: длинный текст не влезает в окно на ноутбуке, целиком он на странице проекта
 const first=x=>String(x).split(/(?<=[.!?])\s+(?=[A-ZА-ЯЁ])/)[0];
 const fl=(m,n)=>{const f=lines(m.p.features).slice(0,n).map(x=>nb(first(x)));return f.length?'<ul class="fl2">'+f.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':lines(m.p.about).slice(0,2).map(x=>`<p class="ab2">${esc(x)}</p>`).join('')};
 // статус: цветная точка и слово; цвет берётся из слова — вышло (зелёная), демо или под вопросом (красная), остальное в работе (жёлтая)
 const stt=x=>x?`<span class="stt s-${/выш|релиз|доступ|released|live|available/i.test(x)?'g':/демо|судьб|вопрос|распут|пауз|demo|decid|question|hold/i.test(x)?'r':'y'}"><i aria-hidden="true"></i>${esc(x)}</span>`:'';
 const head3=m=>`<div class="ph3"><img src="${esc(m.p.icon)}" alt=""><div><b>${esc(m.p.name)}</b><small>${esc(m.kind)} · ${esc(m.plat)}</small></div></div>`;

 // окна при наведении на плитку
 // короткая фраза для заголовка вкладки
 const tileText=m=>{const s=String(!m.p.short&&m.x.title?.[lang]||m.short||m.p.description).replace(/^[^:]{0,28}: /,'').split(/\.\s/)[0];return s[0].toUpperCase()+s.slice(1)};
 const pops=M.map((m,i)=>`<div class="pop2 t-${m.theme} ${m.pc?'is-pc':'is-mob'}" data-i="${i}"><div class="gal"><img class="gm" data-src="${esc(m.shots[0])}" alt="${esc(t.shot(1))}">${m.video?`<video class="gv" muted loop playsinline preload="none" data-src="${esc(m.video)}" aria-hidden="true" tabindex="-1"></video>`:''}</div><div class="pb">${head3(m).replace(/<small>[^<]*<\/small>/,`<small>${[stt(m.p.status),esc(m.plat)].filter(Boolean).join(' · ')}</small>`)}<p class="sd">${esc(nb(m.p.description))}</p>${m.pc&&!lines(m.p.features).length&&m.p.tags?`<p class="tg2">${esc(m.p.tags.split(',').map(x=>x.trim()).filter(Boolean).join(' · '))}</p>`:fl(m,m.pc?3:6)}${m.joke?`<p class="joke">${esc(m.joke)}</p>`:''}<div class="stores">${stores(m)}</div><a class="more" href="${U('/projects/'+m.slug)}" data-nav>${esc(t.pageLink)}</a></div></div>`).join('');

 // «Проекты»: сетка предметов и описание справа
 const slots=M.map(tile).join('');
 const nApp=M.filter(m=>!m.pc).length,nGame=M.length-nApp,chips=`<div class="fchips" role="group">${[['all',t.fAll,M.length],['app',t.fApp,nApp],['game',t.fGame,nGame]].filter(([k,,n])=>k==='all'||n).map(([k,l,n],x)=>`<button type="button" class="fc${x?'':' on'}" data-f="${k}">${esc(l)}<span>${n}</span></button>`).join('')}</div>`;

 // страницы проектов: кадр с соседями и линией, «паспорт» справа
 // заголовок вкладки говорит, что это за проект: «Дальше — английский и испанский, 10 000 слов»
 const projTitle=m=>m.p.name+(m.short?' — '+(x=>/^(English|Spanish|Russian)\b/.test(x)?x:x[0].toLowerCase()+x.slice(1))(tileText(m)):'')+' · '+t.site;
 // подпись под кадром — одна короткая мысль: первая фраза, длинная режется по запятой или слову
 const brief=x=>{let y=x.trim().replace(/^(.{20,}?[.!?])\s.*$/s,'$1').replace(/\.$/,'');if(y.length>90){const c=y.slice(0,90),k=Math.max(c.lastIndexOf(', '),c.lastIndexOf(' — '));y=k>40?c.slice(0,k):c.slice(0,c.lastIndexOf(' '))+'…'}return y};
 const pages=M.map((m,i)=>{
  const p=m.p,sh=m.shots,n=sh.length;
  const fs=lines(p.features).map(x=>{const m=x.match(/^(.{2,60}?)(?::|\.|\s—)\s+(.+)$/);return m?[m[1].trim(),brief(m[2])]:[x.trim().replace(/\.$/,''),'']});
  const cap=k=>fs[k]||[t.shot(k+1),''];
  const open=route.view==='p'&&route.slug===m.slug;
  const pos=k=>k===0?' is-c':n>1&&k===1?' is-n':n>2&&k===n-1?' is-p':'';
  const imgs=sh.map((s,k)=>`<img class="cf${pos(k)}" src="${esc(s)}" alt="${esc(cap(k)[0])}"${k||!open?' loading="lazy"':' fetchpriority="high"'}>`).join('');
  const segs=n>1?`<div class="crl">${sh.map((s,k)=>`<button class="cs${k?'':' on'}${fs[k]?'':' nc'}" type="button" data-k="${k}"${fs[k]?'':` aria-label="${esc(t.shot(k+1))}"`}><i><s></s></i><b>${fs[k]?esc(cap(k)[0]):''}</b><small>${esc(cap(k)[1])}</small></button>`).join('')}</div><p class="crcap" aria-hidden="true">${fs.slice(0,n).map((f,k)=>`<span class="cc${k?'':' on'}"><b>${esc(f[0])}</b><small>${esc(f[1])}</small></span>`).join('')}</p>`:'';
  const arrows=n>1?`<button class="ca ca-p" type="button" aria-label="${esc(t.prevShot)}">‹</button><button class="ca ca-n" type="button" aria-label="${esc(t.nextShot)}">›</button>`:'';
  const about=lines(p.about).slice(0,2).map(x=>`<p>${esc(x)}</p>`).join('');
  const acts=p.page==='zaperto'?`<a class="bt bt-p" href="#zdemo">${esc(t.play)}</a>`:p.kind==='game'?'':`<div class="bdgs">${badge('gp',p.gplay,t.gp,t.gpSoon)+badge('rs',p.rustore,t.rs,t.rsSoon)}</div>`;
  // характеристики: «Название: значение» построчно из админки; пусто — только платформа
  const facts=(lines(p.facts).length?lines(p.facts):[t.platRow+': '+m.plat]).map(x=>{const k=x.indexOf(':');return k<1?'':`<dt>${esc(x.slice(0,k).trim())}</dt><dd>${esc(nb(x.slice(k+1).trim()))}</dd>`}).join('');
  // политика и условия: своя страница на сайте или внешняя ссылка из админки
  const lk=(kind,ext,label)=>ext?`<a href="${esc(ext)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:doc(m.slug,kind)?`<a href="${U('/'+kind+'/'+m.slug)}" data-nav>${esc(label)}</a>`:'';
  const legalLinks=(x=>x?`<div class="legal">${x}</div>`:'')(lk('privacy',p.privacy,t.privacy)+lk('terms',p.terms,t.terms));
  // внизу страницы — только свои записи блога (по тегу) и документы
  const mine=posts.filter(x=>csv(x.tags).some(c=>[m.slug,String(p.name).toLowerCase()].includes(c.toLowerCase())));
  const bl=mine.slice(0,1).map(x=>`<div class="bl"><h2 class="mono">${esc(t.latest)}</h2><a class="nr" href="${U('/news/'+x.slug)}" data-nav><time class="mono">${esc(dateOf(x.created_at))}</time><b>${esc(x.title)}</b></a></div>`).join('');
  const ab=about?`<div class="ab"><h2 class="mono">${esc(m.pc?t.aboutGame:t.aboutApp)}</h2>${about}</div>`:'';
  const head=head3(m).replace(/<b>([^<]*)<\/b>/,'<h1 class="hx">$1</h1>').replace(/<small>[^<]*<\/small>/,`<small>${[stt(p.status),`<span class="knd">${esc(p.page==='zaperto'?(lang==='en'?'browser game':'игра в браузере'):m.kind)}</span>`].join('')}</small>`);
  return `<section class="prj c-${m.theme} ${m.pc?'is-pc':'is-mob'}" data-i="${i}" data-slug="${esc(m.slug)}" data-title="${esc(projTitle(m))}"${open?'':' hidden'}><div class="pnl"><a class="pclose2" href="${U('/projects')}" data-nav aria-label="${esc(t.close)}">×</a><div class="ppt">${head}<p class="lead">${esc(p.description)}</p>${acts?`<div class="acts">${acts}</div>`:''}${m.pc?'':ab}<dl class="facts">${facts}</dl></div><div class="pl">${p.page==='zaperto'?`<div class="zdemo" id="zdemo"><canvas class="zd-cv" width="112" height="112" aria-label="${esc(t.zdGuest)}"></canvas><div class="zd-talk" aria-live="polite"><p class="zd-lead"></p><p class="peep-line zd-line" hidden></p><div class="zd-choices"></div></div></div>`:`<div class="cr" data-n="${n}"><div class="crs">${imgs}${arrows}</div>${segs}</div>`}${m.pc?ab:''}</div>${bl||legalLinks?`<div class="pft">${bl}${legalLinks}</div>`:''}</div></section>`;
 }).join('');

 // подписи-точки: [сцена, ключ, адрес (null — кнопка), прямоугольник в долях картинки, подпись]
 const HS=[['door','chest',U('/projects'),FR('door',[205,120,250,152]),t.projects],['door','peep',null,FR('door',[284,78,291,85]),lang==='en'?'Peephole':'Глазок'],['door','lantern',U('/news'),FR('door',[235,17,260,44]),t.blog],
  ['win','towel',U(''),FR('win',[212,58,232,110]),t.home],['win','herbs',U('/news'),FR('win',[305,30,325,86]),t.blog],['win','rwin',null,FR('win',[251,37,290,96]),t.window],
  ['desk','shelf',U('/projects'),FR('desk',[231,35,262,61]),t.projects],['desk','dwin',U(''),FR('desk',[275,31,330,94]),t.home],['desk','vik',null,FR('desk',[284,90,330,176]),t.talk]];
 const hs=HS.map(([sc,k,h,r,n])=>{const vis=sceneOf(cur)===sc?'':' hidden',lb=`<span class="lb mono">${esc(n)}</span>`,a=`class="hs${k==='rwin'?' rl-win-hit':''}" data-sc="${sc}" data-hs="${k}" data-r="${r.join(',')}"${vis}`;return h===null?`<button type="button" ${a}${k==='rwin'?` aria-label="${esc(t.window)}"`:''}>${lb}</button>`:`<a ${a} href="${esc(h)}"${h.startsWith('/')?' data-nav':''}>${lb}</a>`}).join('')
 const nrows=posts.map(rowOf).join('')||`<p class="nr-empty">${esc(t.noPosts)}</p>`;

 const dfull=v=>{try{return new Date(v).toLocaleDateString(lang==='en'?'en-GB':'ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}catch{return ''}};
 // текст записи или документа: абзацы, «## подзаголовок», «![подпись](assets/…)», ссылки
 const bodyHtml=src=>{const blocks=String(src||'').replace(/\r/g,'').split(/\n{2,}/);let html='';
const inl=v=>esc(v).replace(/https?:\/\/[^\s<]+[^\s<.,:;!?)»]/g,u=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>');
  for(const b of blocks){let para=[];const flush=()=>{if(para.length){html+='<p>'+para.map(inl).join('<br>')+'</p>';para=[]}};for(const line of b.split('\n')){const m=line.match(/^#{2,3}\s+(.+)$/),im=line.trim().match(/^!\[([^\]]*)\]\((\/?(?:assets\/[a-z0-9-]+\.(?:webp|png|jpe?g)|api\/media\/[a-f0-9-]{36}))\)$/);if(m){flush();html+='<h2>'+esc(m[1].trim())+'</h2>'}else if(im){flush();html+='<figure><img src="/'+im[2].replace(/^\//,'')+'" alt="'+esc(im[1])+'" loading="lazy">'+(im[1]?'<figcaption>'+esc(im[1])+'</figcaption>':'')+'</figure>'}else para.push(line)}flush()}
  return html};
 const legalViews=legal.map(d=>{const m=M.find(x=>x.slug===d.slug),label=d.kind==='privacy'?t.privacy:t.terms,open=route.view==='legal'&&route.slug===d.slug&&route.kind===d.kind;
  return `<section class="view art legal" data-view="legal" data-id="${esc(d.kind+'-'+d.slug)}" data-title="${esc(label+' · '+m.p.name+' · '+t.site)}"${open?'':' hidden'}><div class="ttl"><nav class="bc" aria-label="${esc(t.crumbs)}"><a href="${U('/projects')}" data-nav>${esc(t.projects)}</a><span aria-hidden="true">›</span><a href="${U('/projects/'+d.slug)}" data-nav>${esc(m.p.name)}</a><span aria-hidden="true">›</span><b aria-current="page">${esc(label)}</b></nav><h1 class="hx">${esc(label).replace('конфиденциальности','<span class="lw">конфиденци&shy;альности</span>')}</h1><p class="meta mono">${esc(m.p.name)}${d.updated_at?' · '+esc(t.updated)+' '+esc(dfull(d.updated_at)):''}</p></div><div class="artb">${bodyHtml(d.text)}</div></section>`}).join('');
 const articles=posts.map(x=>{
  const html=bodyHtml(x.body);
  const words=String(x.body||'').split(/\s+/).filter(Boolean).length,min=Math.max(1,Math.round(words/180));
  const tags=csv(x.tags).map(c=>'<span class="chip">#'+esc(c)+'</span>').join('');
  const open=route.view==='post'&&route.id===x.id;
  return `<section class="view art" data-view="post" data-id="${esc(x.id)}" data-slug="${esc(x.slug)}"${open?'':' hidden'}><div class="ttl"><nav class="bc" aria-label="${esc(t.crumbs)}"><a href="${U('/news')}" data-nav>${esc(t.blog)}</a><span aria-hidden="true">›</span><b aria-current="page">${esc(x.title)}</b></nav><h1 class="hx">${esc(x.title)}</h1><p class="meta mono">${esc(dfull(x.created_at))} · ≈ ${min} ${lang==='en'?'min':'мин'}</p></div><div class="artb">${html}</div>${tags?`<div class="chips">${tags}</div>`:''}</section>`}).join('');
 const sec=(v,extra='')=>`<section class="view${extra}" data-view="${v}"${cur===v&&!['post','legal'].includes(route.view)?'':' hidden'}>`;
 const meBio=nm((lang==='en'&&prof.description_en)||prof.description||'');
 // строка со звёздочки — сноска: она в подвале главной; в описании для поиска она идёт в скобках
 const bioNote=lines(meBio).filter(x=>x[0]==='*').join(' '),bioText=lines(meBio).filter(x=>x[0]!=='*').join(' '),bioMeta=bioNote?bioText.replace(/\*$/,'')+' ('+bioNote.replace(/^\*\s*/,'')+')':bioText;
 const body=`<body${route.view==='p'?' class="pp-open"':''}><a class="skip" href="#content">${esc(t.skip)}</a><div class="app"><main class="side" id="content" tabindex="-1">${header}
${sec('home')}<div class="me2"><img class="ph" src="${photo}" alt="${esc(nm(prof.name||t.site))}" width="80" height="80"><div><h1 class="hx">${esc(nm(prof.name||t.site))}</h1><p>${esc(bioText)}</p></div></div>
<div class="blk"><div class="bh"><span class="k mono">${esc(t.projects.toUpperCase())}</span><a href="${U('/projects')}" data-nav class="mono">${esc(t.allInv)}</a></div><div class="sqs">${sqs}</div></div>
<div class="blk"><div class="bh"><span class="k mono">${esc(t.blog.toUpperCase())}</span><a href="${U('/news')}" data-nav class="mono">${esc(t.all)}</a></div>${last}</div></section>
${sec('inv')}<div class="ttl"><span class="k mono"><a href="${U('')}" data-nav>${esc(t.home.toUpperCase())}</a> › ${esc(t.projects.toUpperCase())}</span><h1 class="hx">${esc(t.inv)}</h1></div>${chips}<div class="sqs sqp">${slots}</div></section>
${sec('news')}<div class="ttl"><span class="k mono"><a href="${U('')}" data-nav>${esc(t.home.toUpperCase())}</a> › ${esc(t.blog.toUpperCase())}</span><h1 class="hx">${esc(t.blog)}</h1><p>${esc(t.blogLead)}</p></div><div class="blk">${nrows}</div></section>
${legalViews}${articles}<section class="view nf" data-view="nf"${route.view==='nf'?'':' hidden'}><span class="tva" role="img" aria-label="404"></span><h1 class="hx">${esc(t.nfTitle)}</h1><p>${esc(t.nfText)}</p><nav aria-label="${esc(t.nfWhere)}"><a href="${U('')}" data-nav>${esc(t.nfHome)}</a><a href="${U('/projects')}" data-nav>${esc(t.projects)}</a><a href="${U('/news')}" data-nav>${esc(t.blog)}</a></nav></section><footer class="sfoot"><nav class="fsoc" aria-label="${lang==='en'?'Social links':'Соцсети'}">${socA}</nav><span>${esc(t.rights)}</span>${bioNote?`<small class="fnote">${esc(bioNote)}</small>`:''}</footer></main>
<div class="stage is-load" data-guests="${esc(JSON.stringify(pub.guests||{}))}"><canvas id="scene" data-img="/${SCENES[sceneOf(cur)].src}" data-w="${SCENES[sceneOf(cur)].w}" data-h="${SCENES[sceneOf(cur)].h}" data-sc="${sceneOf(cur)}" data-scn="${esc(JSON.stringify(SCN))}" ${Object.entries(SCENES).map(([k,v])=>`data-sc-${k}="/${v.src}|${v.w}|${v.h}"`).join(' ')} aria-label="${esc(t.scene)}"></canvas>${hs}<div class="pops"></div><div class="inv-panel" hidden><button class="pclose" type="button" aria-label="${esc(t.close)}">×</button></div></div></div>
${pages}<dialog id="peep-view" class="peep-view" aria-label="${lang==='en'?'Peephole':'Глазок'}"><button class="dlg-x" type="button" aria-label="${lang==='en'?'Close':'Закрыть'}">×</button><div class="peep-lens"><div class="peep-img"></div><canvas class="peep-canvas" width="112" height="112" hidden></canvas></div><div class="peep-talk" hidden><p class="peep-line" hidden></p><div class="peep-choices"></div></div><p class="peep-hint">${lang==='en'?'Click or press Esc to step away':'Кликни или нажми Esc, чтобы отойти'}</p></dialog><dialog id="shot-view" class="shv" aria-label="${esc(t.zoom)}"><img alt=""><button class="ca ca-p" type="button" aria-label="${esc(t.prevShot)}">‹</button><button class="ca ca-n" type="button" aria-label="${esc(t.nextShot)}">›</button><button class="pclose2" type="button" aria-label="${esc(t.close)}">×</button></dialog><dialog id="vk-view" class="vk-view" aria-label="${lang==='en'?'Viktor Korneplod':'Виктор Корнеплод'}"><button class="dlg-x" type="button" aria-label="${lang==='en'?'Close':'Закрыть'}">×</button><div class="vk-frame"><div class="vk-shot" role="img" aria-label="${lang==='en'?'Viktor Korneplod':'Виктор Корнеплод'}"><i class="vk-pbg"></i><span class="vk-fig"></span><i class="vk-plight"></i><b class="vk-zz" aria-hidden="true">z z</b></div></div><div class="vk-talk"><p class="vk-line" tabindex="0" aria-description="${lang==='en'?'Press Enter for the next wisdom':'Нажми Enter, чтобы услышать следующую мудрость'}" aria-live="polite"><b>${lang==='en'?'Viktor Korneplod':'Виктор Корнеплод'}</b><span></span></p><div class="vk-choices"></div></div></dialog><dialog id="oak-view" class="oak-view" aria-label="${esc(t.window)}"><button class="dlg-x" type="button" aria-label="${lang==='en'?'Close':'Закрыть'}">×</button><div class="oak-frame"><div class="oak-scene"><img loading="lazy" class="oak-bg" src="/assets/oak-scene-ccce5fe4e7.webp" alt="" width="1672" height="941" decoding="async"><i class="oak-moon"></i><i class="oak-cloud"></i><i class="oak-star"></i><canvas class="oak-snow oak-snow-back"></canvas><div class="oak-tree" role="img" aria-label="${lang==='en'?'Wise Oak':'Мудрый дуб'}"></div><canvas class="oak-snow oak-snow-front"></canvas><img loading="lazy" class="oak-glass" src="/assets/oak-front-81f0bf5905.webp" alt="" width="1672" height="941" decoding="async"><i class="oak-fog"></i></div></div><div class="oak-talk"><p class="oak-line" tabindex="0" aria-description="${lang==='en'?'Press Enter for the next wisdom':'Нажми Enter, чтобы услышать следующую мудрость'}" aria-live="polite"><b>${lang==='en'?'Wise Oak':'Мудрый дуб'}</b><span></span></p><button class="peep-choice oak-bye" type="button">${lang==='en'?'Farewell, oak':'Бывай, дуб'}</button></div></dialog><script src="${file('v2.js')}" defer></script></body>`;
 const curDoc=route.view==='legal'?doc(route.slug,route.kind):null;
 const title=route.view==='p'?projTitle(M.find(m=>m.slug===route.slug)):route.view==='nf'?t.nfTitle+' · '+t.site:(curDoc?(route.kind==='privacy'?t.privacy:t.terms)+' · '+(M.find(m=>m.slug===route.slug)?.p.name||'')+' · ':route.view==='post'?(posts.find(x=>x.id===route.id)?.title||t.site)+' · ':route.view==='inv'?t.projects+' · ':route.view==='news'?t.blog+' · ':'')+(route.view==='home'?t.homeTitle:t.site);
 // своё описание у каждой страницы и языка — для поисковиков и превью ссылок
 const curPost=route.view==='post'?posts.find(x=>x.id===route.id):null,curProj=route.view==='p'?M.find(m=>m.slug===route.slug):null;
 const desc=meta(curDoc?curDoc.text:curPost?curPost.body:curProj?(curProj.x.seo?.[lang]||curProj.p.description):route.view==='inv'?t.invDesc:route.view==='news'?t.blogDesc+' '+t.blogLead:(bioMeta||t.ogDesc));
 const canon=url.origin+url.pathname+(lang==='en'?'?lang=en':'');
 // карточка сайта для поисковиков (schema.org): чей сайт, соцсети, у записей — автор и дата
 const me={'@type':'Person',name:t.site,alternateName:lang==='en'?'Захар Гармаш':'Zakhar Garmash',url:url.origin+'/',image:url.origin+photo,sameAs:SOCIAL.filter(([k])=>k!=='mail').map(([k,h])=>(prof.socials||{})[k]||h).filter(x=>/^https:/.test(x))};
 const appLd=m=>{const p=m.p,game=p.kind==='game',http=[p.gplay,p.rustore].filter(x=>/^https:/.test(x||''));return {'@context':'https://schema.org','@type':game?'VideoGame':'MobileApplication',name:p.name,description:meta(p.description),url:canon,image:url.origin+p.icon,operatingSystem:p.page==='zaperto'?undefined:game?'Windows':'Android',gamePlatform:game?m.plat:undefined,genre:game?csv(p.tags).slice(0,5):undefined,keywords:game?undefined:csv(p.tags).join(', ')||undefined,applicationCategory:game?'GameApplication':({dalshe:'EducationalApplication'}[p.page]||'UtilitiesApplication'),screenshot:p.page==='zaperto'?undefined:m.shots.map(x=>url.origin+x),installUrl:http.length?http:undefined,inLanguage:(lines(p.facts).find(x=>/^(язык|language)/i.test(x))||'').split(':').slice(1).join().split(',').map(x=>({рус:'ru',rus:'ru',анг:'en',eng:'en',исп:'es',spa:'es',нем:'de',ger:'de',фра:'fr',fre:'fr'})[x.trim().slice(0,3).toLowerCase()]).filter(Boolean),author:me}};
 // картинка записи: первая из текста, нет своей — общая картинка блога
 const postImg=x=>{const m=String(x.body||'').match(/!\[[^\]]*\]\((\/?(?:assets\/[a-z0-9-]+\.(?:webp|png|jpe?g)|api\/media\/[a-f0-9-]{36}))\)/);return m?abs(m[1]):ogOf(route,cur,lang)};
 const ldo=route.view==='home'?{'@context':'https://schema.org','@graph':[{'@type':'WebSite',name:t.site,url:url.origin+'/',inLanguage:lang},me]}:curPost?{'@context':'https://schema.org','@type':'BlogPosting',headline:curPost.title,description:desc,image:url.origin+postImg(curPost),datePublished:curPost.created_at,dateModified:curPost.updated_at||undefined,url:canon,mainEntityOfPage:canon,inLanguage:lang,author:me}:curProj?appLd(curProj):null;
 // путь «Главная › Раздел › Страница» — поисковики показывают его вместо адреса
 const crumbs=[[t.home,'/'],...(cur==='inv'?[[t.projects,'/projects']]:cur==='news'?[[t.blog,'/news']]:[]),...(curDoc?[[M.find(m=>m.slug===route.slug).p.name,'/projects/'+route.slug],[route.kind==='privacy'?t.privacy:t.terms,url.pathname]]:curPost?[[curPost.title,url.pathname]]:curProj?[[curProj.p.name,url.pathname]]:[])];
 const bcl=crumbs.length>1&&route.view!=='nf'?{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+p+q}))}:null;
 const lds=[ldo,bcl].filter(Boolean),ld=lds.length?'<script type="application/ld+json">'+JSON.stringify(lds.length>1?lds:lds[0]).replace(/</g,'\\u003c')+'</script>':'';
 const html=`<!DOCTYPE html><html lang="${lang}"${Object.keys(FILES).length?` data-files="${esc(JSON.stringify(FILES))}"`:''} data-tv="/assets/tv-data-6346003153.json" data-site="${esc(t.site)}" data-ht="${esc(t.homeTitle)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="alternate" hreflang="ru" href="${esc(url.origin+url.pathname)}"><link rel="alternate" hreflang="en" href="${esc(url.origin+url.pathname+'?lang=en')}"><link rel="alternate" hreflang="x-default" href="${esc(url.origin+url.pathname)}"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canon)}">${ld}<meta property="og:type" content="${route.view==='post'?'article':'website'}"><meta property="og:site_name" content="${esc(t.site)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}"><meta property="og:image" content="${esc(url.origin+ogOf(route,cur,lang))}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${lang==='en'?'en_US':'ru_RU'}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0a0a0b"><link rel="icon" type="image/png" sizes="16x16" href="/assets/tv-16-320ba6ed08.png"><link rel="icon" type="image/png" sizes="32x32" href="/assets/tv-32-a4141d4583.png"><link rel="icon" type="image/png" sizes="48x48" href="/assets/tv-48-0d7ea5be01.png"><link rel="icon" type="image/png" sizes="120x120" href="/assets/tv-120-c736e9834b.png"><link rel="apple-touch-icon" sizes="180x180" href="/assets/tv-180-745119bca2.png"><link rel="preload" as="image" media="(min-width:1150px) and (min-height:540px)" href="/${SCENES[sceneOf(cur)].src}" fetchpriority="high"><link rel="preload" as="font" type="font/woff2" href="/assets/v2-onest-cyr-400.woff2" crossorigin><link rel="alternate" type="application/rss+xml" title="${esc(t.blog+' · '+t.site)}" href="${esc(url.origin+'/rss.xml'+(lang==='en'?'?lang=en':''))}"><link rel="manifest" href="/site-${lang}.webmanifest"><link rel="stylesheet" href="${file('v2.css')}">${route.view==='p'&&M.find(m=>m.slug===route.slug).p.page==='zaperto'?`<link rel="stylesheet" href="${file('zaperto.css')}">`:''}</head>${body}</html>`;
 // Из скрытых экранов в страницу идёт только пустая заготовка; под открытым проектом видна «Проекты» — её прячем от поиска:
 // Яндексу — noindex, Google — data-nosnippet. Сцена и окна разговоров — так же
 const [head,...parts]=html.split('<section '),end='</section>',isHid=s=>/^[^>]* hidden>/.test(s);
 if(rest)return new Response(parts.map(s=>'<section '+s.slice(0,s.indexOf(end))+end).filter(s=>!s.startsWith('<section class="view nf"')).join('\n')+'\n<div class="pops">'+pops+'</div>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Robots-Tag':'noindex'}});
 const out=(head+parts.map(s=>{const e=s.indexOf(end),after=s.slice(e+end.length);
   if(isHid(s))return s.startsWith('class="view nf"')?after:'<section '+s.slice(0,s.indexOf('>')+1)+end+after;
   if(route.view==='p'&&!s.startsWith('class="prj '))return '<!--noindex--><section data-nosnippet '+s.slice(0,e).replace(/<h1 class="hx">([\s\S]*?)<\/h1>/g,'<h2 class="hx">$1</h2>')+end+'<!--/noindex-->'+after;
   return '<section '+s}).join(''))
  .replace('<div class="stage is-load"','<!--noindex--><div data-nosnippet class="stage is-load"').replace('<dialog id="peep-view"','<!--/noindex--><!--noindex--><dialog id="peep-view"').replace('</body>','<!--/noindex--></body>');
 return new Response(route.view==='nf'?out.replace('<head>','<head><meta name="robots" content="noindex">'):out,{status:route.view==='nf'?404:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
}
