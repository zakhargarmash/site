// Страницы сайта: /, /projects, /projects/<проект>, /news, /news/<запись>, /admin — рисует server/v2.mjs.
// Здесь: адрес сайта, переадресации со старых адресов, robots.txt, sitemap.xml и ответ на адрес страницы.
import {readContent,projectSlug} from './content.mjs';
import {withLegal} from './legal.mjs';
import {v2Route,v2Page} from './v2.mjs';
import {withSlugs} from './posts.mjs';

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Адрес сайта — свой домен. Старый адрес на workers.dev и www ведут сюда же, на ту же страницу
export const ORIGIN='https://zakhargarmash.com';
const OLD_HOSTS=['zakhar.garmash.workers.dev','www.zakhargarmash.com'];
// пути, которые воркер Cloudflare обрабатывает сам (остальное — файлы из assets)
export const PAGE_PATHS=['/','/index.html','/profile','/projects','/projects/*','/news','/news/*','/privacy/*','/terms/*','/drawings','/robots.txt','/sitemap.xml','/rss.xml','/rest','/admin','/v2','/v2/*'];

// robots.txt и sitemap.xml — чтобы поисковики нашли все страницы на своём домене.
// Карта собирается из базы: проекты и опубликованные вести появляются в ней сами, без правки файлов.
export function robotsTxt(){return 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /rest\n\nSitemap: '+ORIGIN+'/sitemap.xml\n'}
// опубликованные записи с адресами; столбца slug в базе может ещё не быть — его добавляет первое сохранение в управлении
async function postRows(db,cols){for(const slug of [",COALESCE(m.slug,'') AS slug",''])try{return withSlugs((await db.prepare(`SELECT p.id,p.title,p.created_at,${cols}${slug} FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC`).all()).results||[])}catch{}
 try{return withSlugs((await db.prepare("SELECT id,title,created_at,updated_at FROM posts WHERE status='published' ORDER BY created_at DESC").all()).results||[])}catch{return []}}
export async function sitemapXml(db){
 let projects=[],posts=[];
 try{projects=(await readContent(db)).content.projects||[]}catch{}
 posts=await postRows(db,'p.updated_at');
 const day=v=>/^\d{4}-\d{2}-\d{2}/.test(v||'')?String(v).slice(0,10):'';
 // когда что менялось: по истории сохранений из админки. Версии идут от новой к старой, дата проекта — версия, после которой он перестал меняться
 const at={};let last='';
 try{const vs=((await db.prepare('SELECT body,created_at FROM content_versions ORDER BY revision DESC LIMIT 15').all()).results||[]).map(v=>({d:day(v.created_at),p:new Map((JSON.parse(v.body).projects||[]).map(p=>[projectSlug(p.name),JSON.stringify(p)]))}));
  last=vs[0]?.d||'';for(const p of projects){const s=projectSlug(p.name);for(let i=0;i+1<vs.length;i++)if(vs[i].p.get(s)!==vs[i+1].p.get(s)){at[s]=vs[i].d;break}}}catch{}
 const max=(...a)=>a.filter(Boolean).sort().pop()||'',newPost=max(...posts.map(p=>day(p.updated_at)));
 const urls=[['/',max(last,newPost)],['/projects',max(...Object.values(at))],['/news',newPost],...projects.filter(p=>p.visible!==false).map(p=>['/projects/'+projectSlug(p.name),at[projectSlug(p.name)]]),...posts.map(p=>['/news/'+p.slug,day(p.updated_at)])];
 let legal=[];try{legal=(await db.prepare('SELECT slug,kind,updated_at FROM legal').bind().all()).results||[]}catch{}
 for(const d of withLegal(legal))if(projects.some(p=>p.visible!==false&&projectSlug(p.name)===d.slug))urls.push(['/'+d.kind+'/'+d.slug,day(d.updated_at)]);
 const seen=new Set(),out=[];
 for(const [path,mod] of urls){if(seen.has(path))continue;seen.add(path);
  const loc=ORIGIN+path,en=loc+'?lang=en';
  // русская и английская страницы — отдельными строками, у каждой ссылки на обе (так просит Google)
  const alt='<xhtml:link rel="alternate" hreflang="ru" href="'+esc(loc)+'"/><xhtml:link rel="alternate" hreflang="en" href="'+esc(en)+'"/><xhtml:link rel="alternate" hreflang="x-default" href="'+esc(loc)+'"/>';
  for(const u of [loc,en])out.push(' <url><loc>'+esc(u)+'</loc>'+(mod?'<lastmod>'+mod+'</lastmod>':'')+alt+'</url>')}
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+out.join('\n')+'\n</urlset>\n';
}

// Лента блога: /rss.xml и /rss.xml?lang=en (английская — только записи с готовым переводом)
export async function rssXml(db,lang='ru'){
 const en=lang==='en',q=en?'?lang=en':'';let rows=[];
 const pick=meta=>`SELECT p.id,p.title,p.body,p.created_at${meta?",COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en":''} FROM posts p ${meta?'LEFT JOIN post_meta m ON m.post_id=p.id ':''}WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 30`;
 try{rows=(await db.prepare(pick(true)).all()).results||[]}catch{if(!en)try{rows=(await db.prepare(pick(false)).all()).results||[]}catch{}}
 const slugs=new Map((await postRows(db,'p.updated_at')).map(p=>[p.id,p.slug]));
 if(en)rows=rows.filter(r=>r.title_en&&r.body_en).map(r=>({...r,title:r.title_en,body:r.body_en}));
 const html=b=>String(b||'').replace(/\r/g,'').split(/\n{2,}/).map(x=>{const i=x.trim().match(/^!\[([^\]]*)\]\(\/?([^)\s]+)\)$/);return i?'<p><img src="'+esc(/^https:/.test(i[2])?i[2]:ORIGIN+'/'+i[2])+'" alt="'+esc(i[1])+'"></p>':/^#{2,3}\s/.test(x)?'<h2>'+esc(x.replace(/^#+\s+/,''))+'</h2>':'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>'}).join('');
 const date=v=>{const d=new Date(v);return isNaN(d)?'':'<pubDate>'+d.toUTCString()+'</pubDate>'};
 return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+(en?'Zakhar Garmash — blog':'Захар Гармаш — блог')+'</title><link>'+ORIGIN+'/news'+q+'</link><description>'+(en?'Apps, games and how they are made':'Приложения, игры и как они делаются')+'</description><language>'+(en?'en':'ru')+'</language><atom:link href="'+ORIGIN+'/rss.xml'+q+'" rel="self" type="application/rss+xml"/>\n'+
  rows.map(r=>{const u=ORIGIN+'/news/'+(slugs.get(r.id)||r.id)+q;/* guid прежний, чтобы читалки не показали старые записи как новые */return '<item><title>'+esc(r.title)+'</title><link>'+u+'</link><guid isPermaLink="false">'+ORIGIN+'/news/'+r.id+q+'</guid>'+date(r.created_at)+'<description>'+esc(html(r.body))+'</description></item>'}).join('\n')+'\n</channel></rss>\n';
}

// Общий ответ на адрес страницы: и для воркера Cloudflare, и для локального сервера
// opts.publicContent(lang) и opts.posts — готовые данные для предпросмотра «как на домене» (tools/live_preview.mjs)
export async function pageResponse(url,db,opts={}){
 // по http:// сайт отвечал той же страницей — для Гугла это вторая копия. Теперь всегда на https://
 if(url.protocol==='http:'&&[new URL(ORIGIN).hostname,...OLD_HOSTS].includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+url.pathname+url.search}});
 if(url.pathname==='/robots.txt'||url.pathname==='/sitemap.xml'){
  if(OLD_HOSTS.includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+url.pathname}});
  const robots=url.pathname==='/robots.txt';
  return new Response(robots?robotsTxt():await sitemapXml(db),{status:200,headers:{'Content-Type':robots?'text/plain; charset=utf-8':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}});
 }
 if(url.pathname==='/rss.xml'){if(OLD_HOSTS.includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+'/rss.xml'+url.search}});
  return new Response(await rssXml(db,url.searchParams.get('lang')==='en'?'en':'ru'),{status:200,headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'public, max-age=900'}})}
 // старые адреса: /v2/… → без префикса, /drawings, /index.html, /profile → главная
 const pth=url.pathname.replace(/\/+$/,'')||'/';
 const old=pth==='/v2'||pth.startsWith('/v2/')?pth.slice(3)||'/':['/drawings','/index.html','/profile'].includes(pth)?'/':null;
 if(old!==null)return new Response(null,{status:301,headers:{Location:(OLD_HOSTS.includes(url.hostname)?ORIGIN:'')+old+url.search}});
 // содержимое остальных экранов, см. начало v2.mjs
 if(pth==='/rest')return v2Page({url:new URL('/'+url.search,url),route:{view:'home'},db,opts,rest:true});
 const route=v2Route(pth);
 if(!route){// неизвестная запись или проект ведут в свой раздел, остальное — не страница сайта
  const sec=pth.match(/^\/(projects|news)\//);
  // файл с расширением — дело статики; остальное — своя страница 404 со знаком I AM
  return sec?new Response(null,{status:302,headers:{Location:'/'+sec[1]+url.search}}):/\.[a-z0-9]+$/i.test(pth)||pth.startsWith('/api/')?null:v2Page({url,route:{view:'nf'},db,opts})}
 if(OLD_HOSTS.includes(url.hostname))return new Response(null,{status:301,headers:{Location:ORIGIN+url.pathname+url.search}});
 if(url.pathname.length>1&&url.pathname.endsWith('/'))return new Response(null,{status:301,headers:{Location:pth+url.search}});
 return v2Page({url,route,db,opts});
}

// Неизвестный адрес (файла нет): сразу на главную. Код ответа остаётся 404 — поисковики не считают такие адреса страницами сайта
export function notFoundHtml(){return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/"><title>Захар Гармаш</title></head><body><a href="/">На главную</a></body></html>'}
