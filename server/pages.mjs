// Страницы сайта живут по обычным адресам: /, /projects, /projects/<проект>, /news, /news/<запись>.
// Сервер отдаёт на них одну и ту же index.html, а в заголовок и превью для соцсетей подставляет данные этой страницы.
import {readContent,projectSlug,publicContent} from './content.mjs';

const SITE_NAMES={ru:'Захар Гармаш',en:'Zakhar Garmash'};
// описание сайта для поиска и превью — на языке страницы
const SITE_DESC={ru:['Захар Гармаш делает приложения для телефона, игры и рисунки: Pier, Дальше, Plait.','Приложения, игры и рисунки Захара Гармаша.'],en:['Zakhar Garmash makes phone apps, games and drawings: Pier, Dalshe, Plait.','Apps, games and drawings by Zakhar Garmash.']};
// Адрес сайта — свой домен. Старый адрес на workers.dev и www ведут сюда же, на ту же страницу
export const ORIGIN='https://zakhargarmash.com';
const OLD_HOSTS=['zakhar.garmash.workers.dev','www.zakhargarmash.com'];
const SECTION={
 projects:{ru:['Проекты','Делаю приложения, которые напоминают, пугают, учат и копят.'],en:['Projects','I make apps that remind, scare, teach and save.']},
 news:{ru:['Вести','Труды, обновы и думы промеж дел.'],en:['News','Development, updates and thoughts in between.']}
};

// Что это за адрес: страница сайта, переадресация или ничего (тогда 404)
export function pageRoute(pathname){
 if(pathname.length>1&&pathname.endsWith('/'))return {redirect:pathname.replace(/\/+$/,'')||'/'};
 if(pathname==='/index.html'||pathname==='/profile')return {redirect:'/'};
 if(pathname==='/')return {page:'profile'};
 if(['/projects','/projects/apps','/projects/games'].includes(pathname))return {page:'projects'};
 let m=pathname.match(/^\/projects\/([a-z0-9-]+)$/);if(m)return {page:'app',slug:m[1]};
 if(pathname==='/news')return {page:'news'};
 m=pathname.match(/^\/news\/([a-f0-9-]{36})$/);if(m)return {page:'post',id:m[1]};
 return null;
}
// пути, которые воркер Cloudflare обрабатывает сам (остальное — файлы из assets)
export const PAGE_PATHS=['/','/index.html','/profile','/projects','/projects/*','/news','/news/*','/robots.txt','/sitemap.xml'];

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

// Данные страницы для заголовка и превью; status 404 — такой страницы нет; redirect — страница переехала
export async function pageMeta(route,db,lang='ru'){
 const en=lang==='en',L=en?'en':'ru',SITE=SITE_NAMES[L];
 if(route.page==='profile')return {status:200,title:SITE,description:SITE_DESC[L][0],ogDescription:SITE_DESC[L][1],lang:L};
 if(route.page==='projects'||route.page==='news'){const [t,d]=SECTION[route.page][L];return {status:200,title:t+' · '+SITE,description:d,lang:L}}
 if(route.page==='app'){
  let projects=[];try{projects=(await readContent(db)).content.projects||[]}catch{}
  const p=projects.find(x=>projectSlug(x.name)===route.slug);
  if(!p){const old=projects.find(x=>x.page===route.slug);/* старое имя (prichal) — навсегда на новое; неизвестный проект — в «Проекты», как и на самой странице */if(old)return {redirect:'/projects/'+projectSlug(old.name),code:301};return {redirect:'/projects',code:302}}
  const name=(en&&p.name_en)||p.name,desc=(en&&p.description_en)||p.description;
  return {status:200,title:name+' · '+SITE,description:clip(desc,160),image:p.capsule||p.shot||p.icon||'',demo:APP_DEMO_PAGES.includes(p.page),lang:L};
 }
 if(route.page==='post'){
  let post=null;try{post=await db.prepare("SELECT title,body FROM posts WHERE id=? AND status='published'").bind(route.id).first()}catch{}
  if(!post)return {status:404};
  return {status:200,title:clip(post.title,70)+' · '+SITE,description:clip(post.body,160)};
 }
 return {status:404,lang:L,title:(en?'No such hut':'Такой избы нет')+' · '+SITE,description:SITE_DESC[L][0]};
}

// Нужный экран открыт уже в самой странице: без этого браузер сначала рисует профиль, а потом скрипт переключает
// на «Проекты» или «Вести» — и всё под шапкой прыгает. Логика та же, что у роутера в app.js
export function screenFor(pathname,status=200){
 const p=pathname.replace(/\/+$/,'')||'/';
 if(status===404)return 'notfound';
 if(/^\/news\/[a-f0-9-]{36}$/.test(p))return 'article';
 if(/^\/projects\/(apps|games)$/.test(p)||p==='/projects')return 'projects';
 if(/^\/projects\/[a-z0-9-]+$/.test(p))return 'app';
 if(p==='/news')return 'blog';
 return p==='/'||p==='/profile'||p==='/index.html'?'profile':'notfound';
}
// приложения с живой витриной в два экрана (ключи APP_DEMOS в cms.js)
export const APP_DEMO_PAGES=['plait','dalshe','prichal'];
// Классы раскладки ставятся сразу в HTML: страница с первого кадра в своём размере, без прыжков, когда загрузится скрипт.
// Сами правила действуют только на окнах шире 1100 px (@media в style.css), поэтому класс можно ставить всегда
function layoutClasses(html,meta,screen){
 const cls=screen==='profile'?'snap':meta.demo&&screen==='app'?'inner-zoom app-snap':'inner-zoom';
 html=html.replace(/<html([^>]*)>/,(m,a)=>'<html'+a+' class="'+cls+'">');
 if(meta.demo&&screen==='app')html=html.replace('<section data-screen="app" class="page-screen app-page"','<section data-screen="app" class="page-screen app-page is-compact"');
 return html;
}
function presetScreen(html,meta,pathname){
 const screen=screenFor(pathname,meta.status);html=layoutClasses(html,meta,screen);if(screen==='profile')return html;
 html=html.replace('<div data-screen="profile">','<div data-screen="profile" hidden>');
 html=html.replace(new RegExp('(<section data-screen="'+screen+'"[^>]*?) hidden>'),'$1>');
 const cls=['inner-page',screen==='projects'||screen==='app'?'screen-projects':'',screen==='blog'?'screen-blog':'',screen==='projects'?'screen-catalog':''].filter(Boolean).join(' ');
 return html.replace('<body>','<body class="'+cls+'">');
}

// Подставляет заголовок, описание, адрес и картинку страницы в index.html
export function renderPage(html,meta,pathname){
 html=presetScreen(html,meta,pathname);
 const url=ORIGIN+(pathname==='/'?'/':pathname);
 const set=(re,val)=>{html=html.replace(re,(m,a,b)=>a+esc(val)+b)};
 if(meta.title){set(/(<title>)[^<]*(<\/title>)/,meta.title);set(/(<meta property="og:title" content=")[^"]*(")/,meta.title)}
 if(meta.description){set(/(<meta name="description" content=")[^"]*(")/,meta.description);set(/(<meta property="og:description" content=")[^"]*(")/,meta.ogDescription||meta.description)}
 if(meta.lang==='en'&&!meta.title)set(/(<meta property="og:title" content=")[^"]*(")/,SITE_NAMES.en);
 if(meta.image&&/^assets\/[a-z0-9-]+\.(png|webp)$/.test(meta.image))set(/(<meta property="og:image" content=")[^"]*(")/,ORIGIN+'/'+meta.image);
 /* русская и английская версии одной страницы: canonical — на свою версию, hreflang — друг на друга */
 if(meta.status===200){const own=meta.lang==='en'?url+(url.includes('?')?'&':'?')+'lang=en':url;html=html.replace('</head>','<link rel="canonical" href="'+esc(own)+'"><meta property="og:url" content="'+esc(own)+'"><link rel="alternate" hreflang="ru" href="'+esc(url)+'"><link rel="alternate" hreflang="en" href="'+esc(url+'?lang=en')+'"><link rel="alternate" hreflang="x-default" href="'+esc(url)+'">'+(meta.lang==='en'?'<meta property="og:locale" content="en_US">':'<meta property="og:locale" content="ru_RU">')+'</head>')}
 return html;
}

// robots.txt и sitemap.xml — чтобы поисковики нашли все страницы на своём домене.
// Карта собирается из базы: проекты и опубликованные вести появляются в ней сами, без правки файлов.
export function robotsTxt(){return 'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: '+ORIGIN+'/sitemap.xml\n'}
export async function sitemapXml(db){
 let projects=[],posts=[];
 try{projects=(await readContent(db)).content.projects||[]}catch{}
 try{posts=(await db.prepare("SELECT id,updated_at FROM posts WHERE status='published' ORDER BY created_at DESC").all()).results||[]}catch{}
 const day=v=>/^\d{4}-\d{2}-\d{2}/.test(v||'')?String(v).slice(0,10):'';
 const urls=[['/'],['/projects'],['/news'],...projects.map(p=>['/projects/'+projectSlug(p.name)]),...posts.map(p=>['/news/'+p.id,day(p.updated_at)])];
 const seen=new Set(),out=[];
 for(const [path,mod] of urls){if(seen.has(path))continue;seen.add(path);
  const loc=ORIGIN+path,en=loc+'?lang=en';
  out.push(' <url><loc>'+esc(loc)+'</loc>'+(mod?'<lastmod>'+mod+'</lastmod>':'')+
   '<xhtml:link rel="alternate" hreflang="ru" href="'+esc(loc)+'"/><xhtml:link rel="alternate" hreflang="en" href="'+esc(en)+'"/><xhtml:link rel="alternate" hreflang="x-default" href="'+esc(loc)+'"/></url>')}
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+out.join('\n')+'\n</urlset>\n';
}

// Общий ответ на адрес страницы: и для воркера Cloudflare, и для локального сервера
export async function pageResponse(url,db,loadHtml){
 if(url.pathname==='/robots.txt'||url.pathname==='/sitemap.xml'){
  if(OLD_HOSTS.includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+url.pathname}});
  const robots=url.pathname==='/robots.txt';
  return new Response(robots?robotsTxt():await sitemapXml(db),{status:200,headers:{'Content-Type':robots?'text/plain; charset=utf-8':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}});
 }
 const route=pageRoute(url.pathname);
 if(!route)return null;
 if(OLD_HOSTS.includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+url.pathname+url.search}});
 if(route.redirect)return new Response(null,{status:301,headers:{Location:route.redirect+url.search+url.hash}});
 const lang=url.searchParams.get('lang')==='en'?'en':'ru';
 const meta=await pageMeta(route,db,lang);
 if(meta.redirect)return new Response(null,{status:meta.code||301,headers:{Location:meta.redirect+url.search}});
 let html=renderPage(await loadHtml(lang),meta,url.pathname);
 /* содержимое сайта сразу в странице: скрипт рисует его без лишнего запроса, и ничего не прыгает, пока оно грузится */
 try{const pub=publicContent((await readContent(db)).content,new Date(),lang);html=injectContent(html,pub);html=pickBackground(html,pub,url.pathname,meta.status);if(route.page==='app')html=injectApp(html,pub,route.slug,lang);const data=JSON.stringify({lang,content:pub}).replace(/</g,'\\u003c');html=html.replace('<script src="i18n.js">','<script type="application/json" id="site-data">'+data+'</script><script src="i18n.js">')}catch{}
 return new Response(html,{status:meta.status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
}

// Страница «Такой избы нет» для неизвестных адресов: сразу нужный экран и классы раскладки, без мигания профиля и прыжков
export function notFoundHtml(html){return pickBackground(renderPage(html,{status:404,title:'Такой избы нет · '+SITE_NAMES.ru},'/404'),null,'/404',404)}

// Главные тексты профиля — сразу в HTML (имя, о себе, другие имена, опыт, значок, чем занят, число юродивых).
// Скрипт потом рисует то же самое; до него посетитель и поисковик видят настоящие слова, а не заготовку index.html
export function injectContent(html,c){
 const p=c&&c.profile;if(!p)return html;
 const rep=(re,fn)=>{html=html.replace(re,fn)};
 rep(/(<div class="bio"><div class="name-line"><h1>)[^<]*(<\/h1>)/,(m,a,b)=>a+esc(p.name)+b);
 if(Array.isArray(p.aliases))rep(/(<div id="name-history"[^>]*>[\s\S]*?<ul>)[\s\S]*?(<\/ul>)/,(m,a,b)=>a+p.aliases.map(n=>'<li>'+esc(n)+'</li>').join('')+b);
 rep(/(<\/div><\/div>)<p>[\s\S]*?<\/p>(<\/div><div class="identity">)/,(m,a,b)=>a+'<p class="cms-lines">'+esc(p.description)+'</p>'+b);
 if(p.level!=null)rep(/(<span class="level">)[^<]*(<\/span>)/,(m,a,b)=>a+esc(p.level)+b);
 rep(/(<div class="badge">[\s\S]*?<b>)[^<]*(<\/b><small>)[^<]*(<\/small>)/,(m,a,b,d)=>a+esc(p.badgeTitle)+b+esc(p.badgeText)+d);
 const pr=c.presence||{state:'playing',title:c.playing?'Сейчас в игре':'',line:c.playing||''};
 rep(/(<div class="sidebar">\s*)<h2><\/h2><p class="playing"><\/p>/,(m,a)=>a+'<h2 class="presence-'+esc(pr.state)+'">'+esc(pr.title)+'</h2><p class="playing">'+esc(pr.line)+'</p>');
 if(Array.isArray(c.friends))rep(/(<h3 aria-level="2">[^<]*<span>)\d+(<\/span>)/,(m,a,b)=>a+c.friends.length+b);
 return html;
}

// Страница приложения: название, описание и «Сказ» сразу в HTML
export function injectApp(html,c,slug,lang){
 const p=(c&&c.projects||[]).find(x=>projectSlug(x.name)===slug);if(!p)return html;
 const t=(cls,v,tag)=>{html=html.replace(new RegExp('(<'+tag+' class="'+cls+'">)(</'+tag+'>)'),(m,a,b)=>a+esc(v)+b)};
 t('sw-crumb-name',p.name,'span');t('sw-title',p.name,'h1');t('sw-name-text',p.name,'b');t('sw-desc',p.description,'p');
 t('sw-buy-title',lang==='en'?'Get “'+p.name+'”':'Добыть «'+p.name+'»','h2');
 const lines=v=>Array.isArray(v)?v:String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
 html=html.replace('<div class="sw-about-text"></div>','<div class="sw-about-text">'+lines(p.about||p.description).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>');
 html=html.replace('<ul class="sw-features"></ul>','<ul class="sw-features">'+lines(p.features).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>');
 return html;
}

// Фон страницы — сразу нужный и с предзагрузкой. Главная: ночная изба под число рядов витрины (как в cms.js),
// «Проекты» и приложения — горница с окном, «Вести» — горница Виктора. Внутренние страницы фон главной не грузят
const NIGHT=['assets/izba-night1-0616ab1619.webp','assets/izba-night2-0fb18003f1.webp','assets/izba-night3-08dc1c286c.webp'];
const PAGE_BG={projects:'assets/izba-rukoblud-365533f5e7.webp',app:'assets/izba-rukoblud-365533f5e7.webp',blog:'assets/izba-gornica-0abbe43056.webp',article:'assets/izba-gornica-0abbe43056.webp'};
function homeBackground(c){
 const bgSet=c&&c.appearance&&c.appearance.background;if(bgSet&&!NIGHT.includes(bgSet))return bgSet;
 if(c&&c.visibility&&c.visibility.projects===false)return NIGHT[0];
 const sizes=(c&&c.projects||[]).filter(p=>p.kind!=='game').map(p=>[1,2,3].includes(Number(p.size))?Number(p.size):1);
 let rows=0,pos=0;for(const size of sizes){const span=Math.min(size,3);if(pos+span>3){rows++;pos=0}if(rows>=3)break;pos+=span;if(pos===3){rows++;pos=0}}
 rows=Math.min(3,Math.max(1,rows+(pos?1:0)));return NIGHT[rows-1];
}
export function pickBackground(html,c,pathname,status){
 const screen=screenFor(pathname,status);
 const preload=u=>u?'<link rel="preload" as="image" href="'+esc(u)+'" fetchpriority="high">':'';
 if(screen==='profile'){const bg=homeBackground(c);return html.replace(/<link rel="preload" as="image" href="[^"]*" fetchpriority="high">/,preload(bg)).replace(/(<img class="profile-image-bg" src=")[^"]*(")/,'$1'+esc(bg)+'$2')}
 html=html.replace(/<link rel="preload" as="image" href="[^"]*" fetchpriority="high">/,preload(PAGE_BG[screen]));
 return html.replace('<img class="profile-image-bg" src=','<img class="profile-image-bg" loading="lazy" src=').replace(/(<img class="profile-image-bg"[^>]*) fetchpriority="high"/,'$1');
}
