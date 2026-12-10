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
 news:{ru:['Вести','Труды, обновы и думы промеж дел.'],en:['News','Development, updates and thoughts in between.']},
 drawings:{ru:['Рисунки','Рисунки Захара Гармаша: карандаш, бумага, между делом.'],en:['Drawings','Drawings by Zakhar Garmash: pencil and paper, in between.']}
};

// Что это за адрес: страница сайта, переадресация или ничего (тогда 404)
export function pageRoute(pathname){
 if(pathname.length>1&&pathname.endsWith('/'))return {redirect:pathname.replace(/\/+$/,'')||'/'};
 if(pathname==='/index.html'||pathname==='/profile')return {redirect:'/'};
 if(pathname==='/')return {page:'profile'};
 if(['/projects','/projects/apps','/projects/games'].includes(pathname))return {page:'projects'};
 let m=pathname.match(/^\/projects\/([a-z0-9-]+)$/);if(m)return {page:'app',slug:m[1]};
 if(pathname==='/news')return {page:'news'};
 if(pathname==='/drawings')return {page:'drawings'};
 m=pathname.match(/^\/news\/([a-f0-9-]{36})$/);if(m)return {page:'post',id:m[1]};
 return null;
}
// пути, которые воркер Cloudflare обрабатывает сам (остальное — файлы из assets)
export const PAGE_PATHS=['/','/index.html','/profile','/projects','/projects/*','/news','/news/*','/drawings','/robots.txt','/sitemap.xml'];

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

// Данные страницы для заголовка и превью; status 404 — такой страницы нет; redirect — страница переехала
export async function pageMeta(route,db,lang='ru'){
 const en=lang==='en',L=en?'en':'ru',SITE=SITE_NAMES[L];
 if(route.page==='profile')return {status:200,title:SITE,description:SITE_DESC[L][0],ogDescription:SITE_DESC[L][1],lang:L};
 if(route.page==='projects'||route.page==='news'||route.page==='drawings'){const [t,d]=SECTION[route.page][L];return {status:200,title:t+' · '+SITE,description:d,lang:L}}
 if(route.page==='app'){
  let projects=[];try{projects=(await readContent(db)).content.projects||[]}catch{}
  const p=projects.find(x=>projectSlug(x.name)===route.slug);
  if(!p){const old=projects.find(x=>x.page===route.slug);/* старое имя (prichal) — навсегда на новое; неизвестный проект — в «Проекты», как и на самой странице */if(old)return {redirect:'/projects/'+projectSlug(old.name),code:301};return {redirect:'/projects',code:302}}
  const name=(en&&p.name_en)||p.name,desc=(en&&p.description_en)||p.description;
  return {status:200,title:name+' · '+SITE,description:clip(desc,160),image:p.capsule||p.shot||p.icon||'',demo:APP_DEMO_PAGES.includes(p.page),lang:L};
 }
 if(route.page==='post'){
  let post=null;try{post=await db.prepare("SELECT p.title,p.body,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.id=? AND p.status='published'").bind(route.id).first()}catch{try{post=await db.prepare("SELECT title,body FROM posts WHERE id=? AND status='published'").bind(route.id).first()}catch{}}if(post&&en&&post.title_en)post={title:post.title_en,body:post.body_en||post.body};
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
 if(p==='/drawings')return 'drawings';
 return p==='/'||p==='/profile'||p==='/index.html'?'profile':'notfound';
}
// приложения с живой витриной в два экрана (ключи APP_DEMOS в cms.js)
export const APP_DEMO_PAGES=['plait','dalshe','prichal'];
// Классы раскладки ставятся сразу в HTML: страница с первого кадра в своём размере, без прыжков, когда загрузится скрипт.
// Сами правила действуют только на окнах от 1150 px (@media в style.css), поэтому класс можно ставить всегда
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
 const cls=['inner-page',screen==='projects'||screen==='app'?'screen-projects':'',screen==='blog'||screen==='drawings'?'screen-blog':'',screen==='projects'?'screen-catalog':''].filter(Boolean).join(' ');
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
 const urls=[['/'],['/projects'],['/news'],['/drawings'],...projects.map(p=>['/projects/'+projectSlug(p.name)]),...posts.map(p=>['/news/'+p.id,day(p.updated_at)])];
 const seen=new Set(),out=[];
 for(const [path,mod] of urls){if(seen.has(path))continue;seen.add(path);
  const loc=ORIGIN+path,en=loc+'?lang=en';
  out.push(' <url><loc>'+esc(loc)+'</loc>'+(mod?'<lastmod>'+mod+'</lastmod>':'')+
   '<xhtml:link rel="alternate" hreflang="ru" href="'+esc(loc)+'"/><xhtml:link rel="alternate" hreflang="en" href="'+esc(en)+'"/><xhtml:link rel="alternate" hreflang="x-default" href="'+esc(loc)+'"/></url>')}
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+out.join('\n')+'\n</urlset>\n';
}

// Общий ответ на адрес страницы: и для воркера Cloudflare, и для локального сервера
// opts.publicContent(lang) — готовый публичный контент (предпросмотр «как на домене» в tools/live_preview.mjs)
export async function pageResponse(url,db,loadHtml,opts={}){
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
 /* несуществующих адресов на сайте нет: пропавшая запись ведёт в «Вести», остальное — на главную */
 if(meta.status===404)return new Response(null,{status:302,headers:{Location:(route.page==='post'?'/news':'/')+url.search}});
 let html=renderPage(await loadHtml(lang),meta,url.pathname);
 /* содержимое сайта сразу в странице: скрипт рисует его без лишнего запроса, и ничего не прыгает, пока оно грузится */
 try{const pub=opts.publicContent?opts.publicContent(lang):publicContent((await readContent(db)).content,new Date(),lang);html=injectContent(html,pub,lang);html=pickBackground(html,pub,url.pathname,meta.status);if(route.page==='app')html=injectApp(html,pub,route.slug,lang);try{const last='latestPost' in opts?opts.latestPost:await (async()=>{try{return await db.prepare("SELECT p.id,p.title,p.body,p.created_at,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 1").bind().first()}catch{return await db.prepare("SELECT id,title,body,created_at FROM posts WHERE status='published' ORDER BY created_at DESC LIMIT 1").bind().first()}})();html=injectNews(html,last,lang)}catch{}const data=JSON.stringify({lang,content:pub}).replace(/</g,'\\u003c');html=html.replace('<script src="i18n.js">','<script type="application/json" id="site-data">'+data+'</script><script src="i18n.js">')}catch{}
 return new Response(html,{status:meta.status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
}

// Неизвестный адрес (файла нет): сразу на главную. Код ответа остаётся 404 — поисковики не считают такие адреса страницами сайта
export function notFoundHtml(){return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/"><title>Захар Гармаш</title></head><body><a href="/">На главную</a></body></html>'}

// Главные тексты профиля — сразу в HTML (имя, о себе, другие имена, опыт, значок, чем занят, число юродивых).
// Скрипт потом рисует то же самое; до него посетитель и поисковик видят настоящие слова, а не заготовку index.html
export function injectContent(html,c,lang='ru'){
 const p=c&&c.profile;if(!p)return html;
 /* в русской версии имя автора по-русски (как делает i18n.js), в английской — латиницей */
 const nm=v=>lang==='en'?v:String(v??'').replace(/Zakhar Garmash/g,SITE_NAMES.ru);
 const rep=(re,fn)=>{html=html.replace(re,(...a)=>{const out=fn(...a);return out})};
 rep(/(<div class="bio"><div class="name-line"><h1>)[^<]*(<\/h1>)/,(m,a,b)=>a+esc(nm(p.name))+b);
 if(Array.isArray(p.aliases))rep(/(<div id="name-history"[^>]*>[\s\S]*?<ul>)[\s\S]*?(<\/ul>)/,(m,a,b)=>a+p.aliases.map(n=>'<li>'+esc(n)+'</li>').join('')+b);
 rep(/(<\/div><\/div>)<p>[\s\S]*?<\/p>(<\/div><\/section>)/,(m,a,b)=>a+'<p class="cms-lines">'+esc(nm(p.description))+'</p>'+b);
 if(p.level!=null)rep(/(<span class="level">)[^<]*(<\/span>)/,(m,a,b)=>a+esc(p.level)+b);
 rep(/(<div class="badge">[\s\S]*?<b>)[^<]*(<\/b><small>)[^<]*(<\/small>)/,(m,a,b,d)=>a+esc(nm(p.badgeTitle))+b+esc(p.badgeText)+d);
 const pr=c.presence||{state:'playing',title:c.playing?'Сейчас в игре':'',line:c.playing||''};
 rep(/(<div class="sidebar">\s*)<h2><\/h2><p class="playing"><\/p>/,(m,a)=>a+'<h2 class="presence-'+esc(pr.state)+'">'+esc(pr.title)+'</h2><p class="playing">'+esc(pr.line)+'</p>');
 if(Array.isArray(c.friends))rep(/(<h3 aria-level="2">[^<]*<span>)\d+(<\/span>)/,(m,a,b)=>a+c.friends.length+b);
 /* юродивые и список «Проектов» — та же разметка, что рисует cms.js: скрипт заменит её такой же, страница не сдвинется */
 if(Array.isArray(c.friends))rep('<div class="friends"></div>',()=>'<div class="friends">'+c.friends.map(f=>'<div class="person '+esc(f.state)+'"><i>'+(f.avatar?'<img src="'+esc(f.avatar)+'" alt="" loading="lazy" width="48" height="48">':'')+'</i><div><b>'+esc(f.name)+'</b><small title="'+esc(f.status)+'">'+esc(f.status)+'</small></div></div>').join('')+'</div>');
 /* «Заперто» закреплено первым и крупнее — та же разметка, что в cms.js */
 if(Array.isArray(c.projects))rep(/(<div[^>]*id="catalog"[^>]*>)(<\/div>)/,(m,a,b)=>a+[...c.projects].sort((x,y)=>(y.page==='zaperto')-(x.page==='zaperto')).map(p=>{const pin=p.page==='zaperto';return '<div class="catalog-item'+(pin?' is-pinned':'')+'" tabindex="0" role="button"><span class="catalog-icon">'+(pin?'<img src="assets/ava-long-b64a4d27f9.png" alt="" width="300" height="140">':p.icon?'<img src="'+esc(p.icon)+'" alt="" loading="lazy" width="48" height="48">':'')+'</span><div>'+(pin?'<span class="pin-label">'+(lang==='en'?'Pinned':'Закреплено')+'</span>':'')+'<h2>'+esc(p.name)+'</h2><p>'+esc(p.description)+'</p><span class="tag">'+(lang==='en'?(p.kind==='game'?'Game':'App'):(p.kind==='game'?'Игра':'Приложение'))+'</span><span class="tag">'+esc(p.status)+'</span>'+(pin?'<span class="pin-play">'+(lang==='en'?'Play it right here':'Сыграйте прямо на сайте')+'</span>':'')+'</div></div>'}).join('')+b);
 /* витрина на главной: две готовые сетки (3 колонки — для широкого окна, 2 — для телефона, как раскладывает cms.js);
    видна одна по ширине окна, скрипт потом заменяет обе своей */
 if(Array.isArray(c.projects)){
  const shown=c.projects.filter(p=>p.kind!=='game'),sizeOf=p=>[1,2,3].includes(Number(p.size))?Number(p.size):1;
  let rows=0,pos=0,n=0;for(const size of shown.map(sizeOf)){const span=Math.min(size,3);if(pos+span>3){rows++;pos=0}if(rows>=3)break;n++;pos+=span;if(pos===3){rows++;pos=0}}
  const promo=c.projects.find(p=>p.page==='zaperto'),fit=(()=>{let r=0,q=0,k=0;for(const size of [...shown.map(sizeOf),3]){const span=Math.min(size,3);if(q+span>3){r++;q=0}if(r>=3)break;k++;q+=span;if(q===3){r++;q=0}}return k})(),showPromo=!!promo&&fit>shown.length;
  const list=shown.slice(0,Math.min(n,shown.length));
  const spansFor=cols=>{let pos=0;const sp=[...list,...(showPromo?[promo]:[])].map(p=>showPromo&&p===promo?cols:Math.min(sizeOf(p),cols));sp.forEach((span,i)=>{if(pos&&pos+span>cols){sp[i-1]+=cols-pos;pos=0}pos=(pos+span)%cols});if(pos&&sp.length)sp[sp.length-1]+=cols-pos;return sp};
  const card=(p,span,phone)=>{const st=String(p.status||'').toLowerCase(),tone=/google|скоро|вышл|доступ|релиз/.test(st)?'soon':/концепт|идея/.test(st)?'idea':'dev';
   const mark=p.icon?'<img class="pcard-icon" src="'+esc(p.icon)+'" alt="" loading="lazy">':'<span class="pcard-icon symbol-empty">'+esc((String(p.name).trim()[0]||'?').toUpperCase())+'</span>';
   const shots=[p.shot,p.shot2].filter(Boolean);
   return '<div class="pcard span-'+span+(phone?' is-phone':'')+'" data-size="'+sizeOf(p)+'"><button class="pcard-hit" type="button" aria-label="'+esc(p.name)+'"></button>'+(p.status&&tone!=='dev'?'<span class="pcard-status '+tone+'">'+esc(p.status)+'</span>':'')+'<div class="pcard-text">'+mark+'<h3>'+esc(p.name)+'</h3><p class="pcard-desc">'+esc(p.description)+'</p>'+(p.gplay?'<a class="store-btn" href="'+esc(p.gplay)+'" target="_blank" rel="noopener noreferrer" aria-label="'+(lang==='en'?'Get it on Google Play: ':'Скачать в Google Play: ')+esc(p.name)+'"><span>Google Play</span></a>':'')+'</div>'+(shots.length?'<span class="pcard-shots" aria-hidden="true">'+shots.map(u=>'<img src="'+esc(u)+'" alt="" loading="lazy">').join('')+'</span>':'')+'</div>'};
const promoCard=(span,phone)=>'<div class="pcard is-game span-'+span+(phone?' is-phone':'')+'" data-size="3"><button class="pcard-hit" type="button" aria-label="'+esc(promo.name)+'"></button><div class="pcard-text">'+(promo.icon?'<img class="pcard-icon" src="'+esc(promo.icon)+'" alt="" loading="lazy">':'<span class="pcard-icon symbol-empty">'+esc((String(promo.name).trim()[0]||'?').toUpperCase())+'</span>')+'<h3>'+esc(promo.name)+'</h3><p class="pcard-desc">'+esc(promo.description)+'</p><a class="store-btn play-btn" href="/projects/'+esc(promo.slug||'zaperto')+'">'+(lang==='en'?'Play it right here':'Сыграйте прямо на сайте')+'</a></div></div>';
  const grid=(cols,cls)=>{const sp=spansFor(cols);return '<div class="project-grid '+cls+'">'+list.map((p,i)=>card(p,sp[i],cols===2)).join('')+(showPromo?promoCard(sp[list.length],cols===2):'')+'</div>'};
  html=html.replace(/(<[a-z]+ [^>]*id="cms-projects"[^>]*>)(<\/[a-z]+>)/,(m,a,b)=>a+grid(3,'ssr-wide')+grid(2,'ssr-phone')+b);
 }
 // что автор скрыл в настройках — скрыто сразу, как это делает cms.js
 const vis=c.visibility||{},hide=(tag,cond)=>{if(cond)html=html.replace(tag,tag.replace(/>$/,' hidden>'))};
 hide('<section class="profile-header">',vis.profile===false);hide('<p class="personal-description">',vis.quote===false||!c.quote);
 hide('<div class="badge">',vis.badge===false);hide('<section class="panel" id="profile-projects">',vis.projects===false);hide('<div class="friends">',vis.friends===false);
 if(c.quote)html=html.replace('<p class="personal-description"></p>','<p class="personal-description">'+esc(c.quote)+'</p>');
 return html;
}

// Страница приложения: название, описание и «Сказ» сразу в HTML
// Свежая весть на главной — сразу в HTML: плашка видна с первого кадра и ничего не сдвигает, когда загрузится скрипт
export function newsExcerpt(body){return String(body||'').split('\n').filter(l=>l.trim()&&!/^#{2,3}\s/.test(l))[0]||''}
export function injectNews(html,post,lang='ru'){
 if(!post||!post.id||!post.title)return html;
 if(lang==='en'&&post.title_en)post={...post,title:post.title_en,body:post.body_en||post.body};
 const d=new Date(post.created_at).toLocaleDateString(lang==='en'?'en-GB':'ru-RU',{day:'numeric',month:'short'});
 return html.replace(/<a class="home-news" id="home-news" href="\/news" hidden>/,'<a class="home-news" id="home-news" href="/news/'+esc(post.id)+'">')
  .replace(/(<span class="hn-date">)(<\/span>)/,'$1 · '+esc(d)+'$2')
  .replace(/(<b class="hn-title">)(<\/b>)/,(m,a,b)=>a+esc(post.title)+b)
  .replace(/(<span class="hn-text">)(<\/span>)/,(m,a,b)=>a+esc(newsExcerpt(post.body))+b);
}
export function injectApp(html,c,slug,lang){
 const p=(c&&c.projects||[]).find(x=>projectSlug(x.name)===slug);if(!p)return html;
 const t=(cls,v,tag)=>{html=html.replace(new RegExp('(<'+tag+' class="'+cls+'">)(</'+tag+'>)'),(m,a,b)=>a+esc(v)+b)};
 /* живая витрина с телефонами: место под неё занято сразу, текст под ней не прыгает, когда она загрузится */
 if(APP_DEMO_PAGES.includes(p.page))html=html.replace('<div class="sw-stage"></div>','<div class="sw-stage is-demo"></div>');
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
const PAGE_BG={projects:'assets/izba-rukoblud-365533f5e7.webp',app:'assets/izba-rukoblud-365533f5e7.webp',blog:'assets/izba-gornica-0abbe43056.webp',drawings:'assets/izba-gornica-0abbe43056.webp',article:'assets/izba-gornica-0abbe43056.webp'};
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
