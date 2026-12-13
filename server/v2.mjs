// Сайт («Главная v2», макет design/mock-v2): серверный рендер, адреса /, /projects, /projects/<проект>, /news, /news/<запись>, /admin.
// Все экраны лежат в одном HTML, нужный открыт сразу (классом и hidden): ничего не мелькает, пока грузится v2.js.
// Старые адреса /v2/… перенаправляются в pages.mjs.
import {readContent,publicContent} from './content.mjs';
import {ICONS} from './v2-icons.mjs';

export const BASE='';
export const V2_PATHS=['/v2.css','/v2.js','/oak.css','/oak.js','/viktor.css','/viktor.js','/v2-admin.css','/v2-admin.js'];
const SOCIAL=[['telegram','https://t.me/zakhargarmash',{ru:'Телеграм',en:'Telegram'}],['github','https://github.com/zakhargarmash',{ru:'GitHub',en:'GitHub'}],['instagram','https://www.instagram.com/zakhargarmash.dev/',{ru:'Инстаграм',en:'Instagram'}],['x','https://x.com/zakhargarmash',{ru:'X',en:'X'}],['mail','mailto:zakhargarmash@gmail.com',{ru:'Почта',en:'Email'}]];
const GORNICA={src:'assets/izba-gornica-0abbe43056.webp',w:1672,h:940};
const ROOM={src:'assets/room-window-v1.png',w:248,h:232};

// Подписи интерфейса. Тексты проектов, профиля и записей приходят из контента сайта уже на нужном языке
const T={
 ru:{site:'Захар Гармаш',home:'Главная',homeSub:'кто я и что делаю',projects:'Проекты',projectsSub:'все приложения и игры',blog:'Блог',blogSub:'записи и рисунки',
  langSwitch:'Сменить язык на английский',toHome:'Захар Гармаш, на главную',window:'Окно',close:'Закрыть',allInv:'Все →',all:'Все →',inv:'Инвентарь',invLead:n=>(['Ноль','Один','Два','Три','Четыре','Пять','Шесть','Семь','Восемь','Девять','Десять'][n]||n)+' '+(n%10===1&&n!==11?'предмет':n%10>1&&n%10<5&&(n<10||n>20)?'предмета':'предметов')+'. Нажми на предмет — откроется описание.',
  blogLead:'Ведёт Виктор Корнеплод.',empty:'пусто',emptyTile:'скоро тут будет новый проект',soon:'скоро',post:'весть',noPosts:'Записей пока нет.',
  app:'приложение',game:'игра',gameSite:'игра · на сайте',platAndroid:'Android',platBrowser:'Браузер',platPc:'ПК',
  status:'Статус',progress:'Прогресс',release:'Выйдет',ready:'ГОТОВНОСТЬ',ads:'РЕКЛАМА',noAds:'нет и не будет',
  gp:'Google Play',rs:'RuStore',gpSoon:'Google Play · скоро',rsSoon:'RuStore · скоро',pcSoon:'ПК · когда допилю',playWeb:'Сыграть в браузере',play:'Сыграть',openPage:'Открыть страницу',more:'Все подробности',back:'← Все проекты',
  hint:'Нажми на плитку — откроется страница',close:'Закрыть',shot:n=>'Скриншот '+n,
  about:'О проекте',aboutApp:'О приложении',aboutGame:'Об игре',langs:'Языки',features:'Что умеет',specs:'Характеристики',reviews:'Отзывы гостей избы',reviewsTab:'Отзывы',
  scene:'Горница: печь, свеча, Виктор Корнеплод у окна',write:'Написать',talk:'Поговорить',menu:'Разделы сайта',rights:'© {Y} Захар Гармаш · Все права защищены'},
 en:{site:'Zakhar Garmash',home:'Home',homeSub:'who I am and what I do',projects:'Projects',projectsSub:'all apps and games',blog:'Blog',blogSub:'posts and drawings',
  langSwitch:'Switch language to Russian',toHome:'Zakhar Garmash, home',window:'Window',close:'Close',allInv:'All →',all:'All →',inv:'Inventory',invLead:n=>n+(n===1?' item':' items')+'. Tap one to open its description.',
  blogLead:'Written by Viktor Korneplod.',empty:'empty',emptyTile:'a new project will be here soon',soon:'soon',post:'post',noPosts:'No posts yet.',
  app:'app',game:'game',gameSite:'game · on the site',platAndroid:'Android',platBrowser:'Browser',platPc:'PC',
  status:'Status',progress:'Progress',release:'Release',ready:'READINESS',ads:'ADS',noAds:'none, ever',
  gp:'Google Play',rs:'RuStore',gpSoon:'Google Play · soon',rsSoon:'RuStore · soon',pcSoon:'PC · when it’s done',playWeb:'Play in the browser',play:'Play',openPage:'Open the page',more:'All the details',back:'← All projects',
  hint:'Click a tile to open its page',close:'Close',shot:n=>'Screenshot '+n,
  about:'About',aboutApp:'About the app',aboutGame:'About the game',langs:'Languages',features:'What it does',specs:'Specs',reviews:'Reviews from the guests',reviewsTab:'Reviews',
  scene:'The attic room: stove, candle, Viktor Korneplod by the window',write:'Write',talk:'Talk',menu:'Site sections',rights:'© {Y} Zakhar Garmash · All rights reserved'}
};

// Запасные значения: цвет окна по полю page проекта; готовность, короткая строка плитки и шутка берутся из данных проекта (админка), а если там пусто — отсюда.
// Ключ — поле page проекта. Без записи проект получает нейтральное оформление
const X={
 prichal:{t:'pier',prog:72,short:{ru:'Приложение для телефона: лимиты на приложения и сайты',en:'Phone app: limits for apps and sites'},joke:{ru:'Телефон отложен — рыба клюёт.',en:'Phone down — the fish are biting.'}},
 dalshe:{t:'dal',prog:60,short:{ru:'Приложение для телефона: английский и испанский, 10 000 слов',en:'Phone app: English and Spanish, 10,000 words'},joke:{ru:'Десять тысяч слов. По одному в день — всего 27 лет.',en:'Ten thousand words. One a day — only 27 years.'}},
 plait:{t:'pla',prog:45,short:{ru:'Приложение для телефона: дела, встречи и привычки в одном дне',en:'Phone app: tasks, events and habits in one day'},joke:{ru:'Дела, встречи и привычки — одной лентой дня.',en:'Tasks, events and habits — one ribbon of the day.'}},
 zaperto:{t:'zap',prog:85,short:{ru:'Хоррор-игра про избу. Играется прямо на сайте',en:'A horror game about a hut. Playable right on the site'},joke:{ru:'Кто-то стучит. Ты точно закрыл дверь?',en:'Someone is knocking. Did you lock the door?'},shots:['assets/izba-night2-0fb18003f1.webp','assets/izba-gornica-0abbe43056.webp']},
 g2:{t:'sm',prog:20,short:{ru:'Пиксельная хоррор-игра про подопытного',en:'A pixel horror game about a test subject'},joke:{ru:'Стерильная лаборатория. Подопытный — ты.',en:'A sterile lab. The test subject is you.'}}
};

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=t=>Array.isArray(t)?t:String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
const csv=t=>String(t||'').split(',').map(x=>x.trim()).filter(Boolean);
// адреса картинок в данных — «assets/…»; на вложенных страницах (/v2/projects/pier) они должны быть от корня
const abs=u=>!u?'':/^(\/|https?:)/.test(u)?u:'/'+u;
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

export function v2Route(pathname){
 const p=pathname.replace(/\/+$/,'')||'/';
 if(p==='/')return {view:'home'};
 if(p==='/projects')return {view:'inv'};
 if(p==='/news')return {view:'news'};
 if(p==='/admin')return {view:'admin'};
 const n=p.match(/^\/news\/([a-f0-9-]{36})$/);if(n)return {view:'post',id:n[1]};
 const m=p.match(/^\/projects\/([a-z0-9-]+)$/);if(m)return {view:'p',slug:m[1]};
 return null;
}

// Данные одного проекта для разметки: всё считается здесь, шаблоны ниже только вставляют
function model(p,lang,t){
 const x=X[p.page]||{};
 const plat=p.page==='zaperto'?t.platBrowser:p.kind==='game'?t.platPc:t.platAndroid;
 const kind=p.page==='zaperto'?t.gameSite:p.kind==='game'?t.game:t.app;
 const shots=(x.shots||['shot','shot2','shot3','shot4','shotLeft','shotRight'].map(k=>p[k]).filter(Boolean)).slice(0,p.kind==='game'?4:5);
 const pr=Number.isFinite(p.progress)?p.progress:x.prog,prog=Number.isFinite(pr)?Math.max(0,Math.min(100,Math.round(pr))):null;
 return {p,x,pc:p.kind==='game',plat,kind,shots:(shots.length?shots:[p.capsule||p.icon].filter(Boolean)).map(abs),prog,theme:x.t||'def',
  short:p.short||(x.short?x.short[lang]:clip(p.description,90)),joke:p.joke||(x.joke?x.joke[lang]:''),slug:p.slug};
}
const seg=(prog)=>prog==null?'':'<span class="seg">'+Array.from({length:10},(_,k)=>'<i'+(k<Math.floor(prog/10)?' class="on"':'')+'></i>').join('')+'</span>'+prog+'%';

// Страница управления: пустой каркас, всё остальное рисует v2-admin.js (нужен вход)
function adminPage(){
 const html='<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Управление · Захар Гармаш</title><meta name="theme-color" content="#0a0a0b"><link rel="icon" type="image/png" sizes="32x32" href="/assets/photo-logo-32-565ae3de25.png"><link rel="stylesheet" href="/v2-admin.css"></head><body><div id="adm-root"></div><script src="/v2-admin.js" defer></script></body></html>';
 return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
export async function v2Page({url,route,db,opts={}}){
 if(route.view==='admin')return adminPage();
 const lang=url.searchParams.get('lang')==='en'?'en':'ru',t={...T[lang],rights:T[lang].rights.replace('{Y}',new Date().getFullYear())},q=lang==='en'?'?lang=en':'';
 const U=path=>(BASE+path||'/')+q,U0=path=>BASE+path||'/';
 const pub=opts.publicContent?opts.publicContent(lang):publicContent((await readContent(db)).content,new Date(),lang);
 // тексты проекта на английском лежат рядом, в полях <поле>_en: их публичный контент сам не подставляет
 const loc=p=>{if(lang!=='en')return p;const o={...p};for(const k of ['name','description','status','release','traits','tags','about','features','specs','reviews','languages','joke','short'])if(p[k+'_en'])o[k]=p[k+'_en'];return o};
 const projects=(pub.projects||[]).filter(p=>p.visible!==false).map(p=>({...loc(p),icon:abs(p.icon)}));
 let posts=[];
 if('posts' in opts)posts=opts.posts||[];
 else try{posts=(await db.prepare("SELECT p.id,p.title,p.body,p.created_at,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en,COALESCE(m.tags,'') AS tags,COALESCE(m.tags_en,'') AS tags_en FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 40").bind().all()).results||[]}catch{try{posts=(await db.prepare("SELECT id,title,body,created_at FROM posts WHERE status='published' ORDER BY created_at DESC LIMIT 40").bind().all()).results||[]}catch{}}
 if(lang==='en')posts=posts.map(x=>({...x,title:x.title_en||x.title,body:x.body_en||x.body,tags:x.tags_en||x.tags}));
 if(route.view==='post'&&!posts.some(x=>x.id===route.id))return new Response(null,{status:302,headers:{Location:U0('/news')+q}});
 if(route.view==='p'&&!projects.some(p=>p.slug===route.slug))return new Response(null,{status:302,headers:{Location:U0('/projects')+q}});
 const M=projects.map(p=>model(p,lang,t));
 const cur=route.view==='p'?'inv':route.view==='post'?'news':route.view;
 const curLabel={home:t.home,inv:t.projects,news:t.blog}[cur];
 const nm=v=>lang==='en'?v:String(v??'').replace(/Zakhar Garmash/g,T.ru.site);
 const prof=pub.profile||{};
 const photo=esc(abs(prof.avatar||'assets/profile-photo.webp'));
 const dateOf=v=>{const d=new Date(v);return isNaN(d)?'':String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0')};

 const logo='<span class="zg4 zs">'+'<i></i>'.repeat(31)+'</span>';
 const logoBig='<span class="zg4">'+'<i></i>'.repeat(31)+'</span>';
 const chev='<svg class="chev" viewBox="0 0 7 4" width="14" height="8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">'+[[0,0],[1,1],[2,2],[3,3],[4,2],[5,1],[6,0]].map(([a,b])=>'<rect x="'+a+'" y="'+b+'" width="1" height="1"/>').join('')+'</svg>';
 const header=`<header class="lh"><a class="zgl2" href="${U('')}" data-nav aria-label="${esc(t.toHome)}">${logo}</a><div class="dd"><button class="ddb" type="button" aria-haspopup="true" aria-expanded="false"><span class="ddv">${esc(curLabel)}</span>${chev}</button><div class="ddm" role="menu" hidden>`+
  [['home',U(''),t.home,t.homeSub],['inv',U('/projects'),t.projects,t.projectsSub],['news',U('/news'),t.blog,t.blogSub]].map(([k,h,a,b])=>`<a role="menuitem" href="${h}" data-nav data-k="${k}"${k===cur?' class="cur"':''}><b>${esc(a)}</b><small>${esc(b)}</small></a>`).join('')+
  `</div></div><span class="soc2">`+SOCIAL.map(([k,h,n])=>`<a class="ib" href="${esc(h)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(n[lang])}" title="${esc(n[lang])}">${ICONS[k]}</a>`).join('')+`<a class="lgl" href="${esc(url.pathname+(lang==='ru'?'?lang=en':''))}" data-to="${lang==='ru'?'en':'ru'}" hreflang="${lang==='ru'?'en':'ru'}" lang="${lang==='ru'?'en':'ru'}" aria-label="${esc(t.langSwitch)}">${lang.toUpperCase()}</a></span></header>`;

 // плитки главной и пустые клетки до шести
 const homeM=M.slice(0,6);
 const sqs=homeM.map((m,i)=>`<a class="sq" href="${U('/projects/'+m.slug)}" data-nav data-i="${i}"><img src="${esc(m.p.icon)}" alt="" width="48" height="48" decoding="async"><b>${esc(m.p.name)}</b><span>${esc(m.short)}</span></a>`).join('')
  +Array.from({length:Math.max(0,6-homeM.length)},()=>`<div class="sq empty"><b>${esc(t.empty)}</b><span>${esc(t.emptyTile)}</span></div>`).join('');
 const rowOf=x=>`<a class="nr" href="${U('/news/'+x.id)}" data-nav><time class="mono">${esc(dateOf(x.created_at))}</time><span class="tg mono">${esc(t.post)}</span><b>${esc(x.title)}</b></a>`;
 const last=posts.slice(0,3).map(rowOf).join('')||`<p class="nr-empty">${esc(t.noPosts)}</p>`;

 const stores=m=>{
  const p=m.p;if(p.page==='zaperto')return `<a class="st st-main" href="/projects/zaperto">${esc(t.playWeb)}</a>`;
  if(p.kind==='game')return `<span class="st st-off" aria-disabled="true">${esc(t.pcSoon)}</span>`;
  const one=(href,name,soon)=>href?`<a class="st st-main" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`:`<span class="st st-off" aria-disabled="true">${esc(soon)}</span>`;
  return one(p.gplay,t.gp,t.gpSoon)+one(p.rustore,t.rs,t.rsSoon);
 };
 const phone=(src,cls)=>`<div class="phn ${cls}"><img src="${esc(src)}" alt="" loading="lazy"></div>`;
 const monitor=(src,cls)=>`<div class="mon ${cls}"><div class="scr"><img src="${esc(src)}" alt="" loading="lazy"></div><i class="stand"></i></div>`;
 const fl=(m,n)=>{const f=lines(m.p.features).slice(0,n);return f.length?'<ul class="fl2">'+f.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':lines(m.p.about).slice(0,2).map(x=>`<p class="ab2">${esc(x)}</p>`).join('')};
 const head3=m=>`<div class="ph3"><img src="${esc(m.p.icon)}" alt=""><div><b>${esc(m.p.name)}</b><small>${esc(m.kind)} · ${esc(m.plat)}</small></div></div>`;

 // окна при наведении на плитку
 const pops=homeM.map((m,i)=>`<div class="pop2 t-${m.theme} ${m.pc?'is-pc':'is-mob'}" data-i="${i}"><div class="gal"><img class="gm" src="${esc(m.shots[0])}" alt="${esc(t.shot(1))}"><div class="gt">${m.shots.map((s,k)=>`<button class="g2${k?'':' on'}" type="button" data-src="${esc(s)}" aria-label="${esc(t.shot(k+1))}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join('')}</div></div><div class="pb">${head3(m)}<p class="sd">${esc(m.p.description)}</p>${m.joke?`<p class="joke">${esc(m.joke)}</p>`:''}<div class="chips">${csv(m.p.traits).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div>${fl(m,m.pc?3:6)}<dl><dt>${esc(t.status)}</dt><dd>${esc(m.p.status)}</dd>${m.prog==null?'':`<dt>${esc(t.progress)}</dt><dd>${seg(m.prog)}</dd>`}</dl><div class="stores">${stores(m)}</div><p class="hint">${esc(t.hint)}</p></div></div>`).join('');

 // «Проекты»: сетка предметов и описание справа
 const slots=M.map((m,i)=>`<a class="slot" href="${U('/projects/'+m.slug)}" data-nav data-i="${i}" data-slug="${esc(m.slug)}"><img src="${esc(m.p.icon)}" alt=""><span>${esc(m.p.name)}</span></a>`).join('')+Array.from({length:Math.max(0,12-M.length)},()=>`<div class="slot empty"><span>${esc(t.empty)}</span></div>`).join('');
 const details=M.map((m,i)=>`<div class="det${i?'':' on'}" data-i="${i}"><div class="dh"><img src="${esc(m.p.icon)}" alt=""><div><b>${esc(m.p.name)}</b><small class="mono">${esc(m.kind)}</small></div></div><p>${esc(m.p.description)}</p><dl class="mono">${m.prog==null?'':`<dt>${esc(t.ready)}</dt><dd><span class="bar"><s class="pw${m.prog}"></s></span> ${m.prog}%</dd>`}<dt>${esc(t.ads)}</dt><dd>${esc(t.noAds)}</dd><dt>${esc(t.status)}</dt><dd>${esc(m.p.status)}</dd></dl><div class="dsh">${m.shots.slice(0,2).map(s=>`<img src="${esc(s)}" alt="" loading="lazy">`).join('')}</div><a class="btn btn-w" href="${U('/projects/'+m.slug)}" data-nav>${esc(m.p.page==='zaperto'?t.play:t.openPage)}</a></div>`).join('');

 // страницы проектов
 const pages=M.map((m,i)=>{
  const p=m.p,sh=m.shots,about=lines(p.about).map(x=>`<p>${esc(x)}</p>`).join('');
  const langsH=lines(p.languages).map(x=>`<span class="chip">${esc(x.split('|')[0])}</span>`).join('');
  const feats=lines(p.features).map(x=>`<li>${esc(x)}</li>`).join('');
  const specs=lines(p.specs).map(x=>{const k=x.indexOf(':');return k<0?`<dt>${esc(x)}</dt><dd></dd>`:`<dt>${esc(x.slice(0,k))}</dt><dd>${esc(x.slice(k+1).trim())}</dd>`}).join('');
  const revs=lines(p.reviews).slice(0,3).map(x=>{x=x.replace(/^[-+]/,'');const k=x.indexOf(':');return `<figure class="rv"><blockquote>${esc(k<0?x:x.slice(k+1).trim())}</blockquote><figcaption>${esc(k<0?'':x.slice(0,k).trim())}</figcaption></figure>`}).join('');
  const tp=[[t.about,`<h2>${esc(m.pc?t.aboutGame:t.aboutApp)}</h2>${about}${langsH?`<h2>${esc(t.langs)}</h2><div class="chips">${langsH}</div>`:''}`]];
  if(feats)tp.push([t.features,`<h2>${esc(t.features)}</h2><ul class="fl">${feats}</ul>`]);
  if(specs)tp.push([t.specs,`<h2>${esc(t.specs)}</h2><dl class="facts">${specs}</dl>`]);
  if(revs)tp.push([t.reviewsTab,`<h2>${esc(t.reviews)}</h2>${revs}`]);
  const tabs='<div class="tabs" role="tablist">'+tp.map(([a],k)=>`<button class="tb${k?'':' on'}" type="button" role="tab" data-t="${k}">${esc(a)}</button>`).join('')+'</div>'+tp.map(([,b],k)=>`<div class="tp${k?'':' on'}" data-t="${k}" role="tabpanel">${b}</div>`).join('');
  const show=m.pc?monitor(sh[0],'big'):phone(sh[1]||sh[0],'p1')+phone(sh[0],'p0')+phone(sh[2]||sh[0],'p2');
  const cta=p.page==='zaperto'?`<a class="bt bt-p" href="/projects/zaperto">${esc(t.play)}</a>`:p.gplay?`<a class="bt bt-p" href="${esc(p.gplay)}" target="_blank" rel="noopener noreferrer">${esc(t.gp)}</a>`:`<span class="soon">${esc(t.release)}: ${esc(String(p.release||t.soon).toLowerCase())}</span>`;
  const open=route.view==='p'&&route.slug===m.slug;
  return `<section class="prj t-${m.theme} ${m.pc?'is-pc':'is-mob'}" data-i="${i}" data-slug="${esc(m.slug)}"${open?'':' hidden'}><div class="prl"><div class="plh">${header}</div><a class="back" href="${U('/projects')}" data-nav>${esc(t.back)}</a>${head3(m).replace(/<b>([^<]*)<\/b>/,'<h1>$1</h1>')}<p class="lead">${esc(p.description)}</p><div class="acts">${cta}</div><div class="chips">${csv(p.traits).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div><dl class="facts"><dt>${esc(t.status)}</dt><dd>${esc(p.status)}</dd>${m.prog==null?'':`<dt>${esc(t.progress)}</dt><dd>${seg(m.prog)}</dd>`}<dt>${esc(t.release)}</dt><dd>${esc(p.release||'—')}</dd></dl>${tabs}<div class="tags">${csv(p.tags).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div></div><div class="prr"><div class="show">${show}</div><div class="ths">${sh.map((s,k)=>`<button class="th${k?'':' on'}" type="button" data-src="${esc(s)}"><img src="${esc(s)}" alt="${esc(t.shot(k+1))}" loading="lazy"></button>`).join('')}</div>${m.joke?`<p class="joke2">${esc(m.joke)}</p>`:''}</div></section>`;
 }).join('');

 const hsRow=(sc,k,h,r,n,extra='')=>{const vis=cur===(sc==='room'?'inv':'x')||(sc==='gor'&&cur!=='inv')?'':' hidden',lb=`<span class="lb mono">${esc(k==='win'&&cur==='news'?t.home:n)}</span>`;return k==='vik'?`<button type="button" class="hs" data-sc="${sc}" data-hs="${k}" data-r="${r.join(',')}"${vis}>${lb}</button>`:`<a class="hs" data-sc="${sc}" data-hs="${k}" href="${esc(k==='win'&&cur==='news'?U(''):h)}"${h.startsWith('/')?' data-nav':''} data-r="${r.join(',')}"${vis}${extra}>${lb}</a>`};
 const hs=[['polka',U('/projects'),[.675,.33,.83,.43],t.projects],['win',U('/news'),[.855,.28,.965,.49],t.blog,` data-alt-href="${U('')}" data-alt-label="${esc(t.home)}"`],['vik','#',[.86,.5,.995,.97],t.talk],['stol','mailto:zakhargarmash@gmail.com',[.6,.5,.78,.65],t.write]].map(([k,h,r,n,x])=>hsRow('gor',k,h,r,n,x||'')).join('')
 +[['rhome',U(''),[.15,.26,.50,.57],t.home],['rblog',U('/news'),[.17,.69,.41,.87],t.blog],['rmail','mailto:zakhargarmash@gmail.com',[.50,.63,.94,.88],t.write]].map(([k,h,r,n])=>hsRow('room',k,h,r,n)).join('')
 +`<button class="hs rl-win-hit" type="button" data-sc="room" data-hs="rwin" data-r=".58,.20,.92,.64" aria-label="${esc(t.window)}"${cur==='inv'?'':' hidden'}><span class="lb mono">${esc(t.window.toUpperCase())}</span></button>`;
 const nrows=posts.map(rowOf).join('')||`<p class="nr-empty">${esc(t.noPosts)}</p>`;

 const dfull=v=>{try{return new Date(v).toLocaleDateString(lang==='en'?'en-GB':'ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}catch{return ''}};
 const articles=posts.map(x=>{
  const blocks=String(x.body||'').replace(/\r/g,'').split(/\n{2,}/);let html='';
  for(const b of blocks){let para=[];const flush=()=>{if(para.length){html+='<p>'+para.map(esc).join('<br>')+'</p>';para=[]}};for(const line of b.split('\n')){const m=line.match(/^#{2,3}\s+(.+)$/);if(m){flush();html+='<h2>'+esc(m[1].trim())+'</h2>'}else para.push(line)}flush()}
  const words=String(x.body||'').split(/\s+/).filter(Boolean).length,min=Math.max(1,Math.round(words/180));
  const tags=csv(x.tags).map(c=>'<span class="chip">#'+esc(c)+'</span>').join('');
  const open=route.view==='post'&&route.id===x.id;
  return `<section class="view art" data-view="post" data-id="${esc(x.id)}"${open?'':' hidden'}><div class="ttl"><span class="k mono"><a href="${U('')}" data-nav>${esc(t.home.toUpperCase())}</a> › <a href="${U('/news')}" data-nav>${esc(t.blog.toUpperCase())}</a></span><h1>${esc(x.title)}</h1><p class="meta mono">${esc(dfull(x.created_at))} · ≈ ${min} ${lang==='en'?'min':'мин'}</p></div><div class="artb">${html}</div>${tags?`<div class="chips">${tags}</div>`:''}</section>`}).join('');
 const sec=(v,extra='')=>`<section class="view${extra}" data-view="${v}"${cur===v&&route.view!=='post'?'':' hidden'}>`;
 const meBio=nm(prof.description||'');
 const body=`<body${route.view==='p'?' class="pp-open"':''}><div class="app"><aside class="side">${header}
${sec('home')}<div class="me2"><img class="ph" src="${photo}" alt="${esc(nm(prof.name||t.site))}" width="80" height="80"><div><h1>${esc(nm(prof.name||t.site))}</h1><p>${esc(meBio)}</p></div></div>
<div class="blk"><div class="bh"><span class="k mono">${esc(t.projects.toUpperCase())}</span><a href="${U('/projects')}" data-nav class="mono">${esc(t.allInv)}</a></div><div class="sqs">${sqs}</div></div>
<div class="blk"><div class="bh"><span class="k mono">${esc(t.blog.toUpperCase())}</span><a href="${U('/news')}" data-nav class="mono">${esc(t.all)}</a></div>${last}</div></section>
${sec('inv')}<div class="ttl"><span class="k mono"><a href="${U('')}" data-nav>${esc(t.home.toUpperCase())}</a> › ${esc(t.projects.toUpperCase())}</span><h1>${esc(t.inv)}</h1><p>${esc(t.invLead(M.length))}</p></div><div class="grid">${slots}</div></section>
${sec('news')}<div class="ttl"><span class="k mono"><a href="${U('')}" data-nav>${esc(t.home.toUpperCase())}</a> › ${esc(t.blog.toUpperCase())}</span><h1>${esc(t.blog)}</h1><p>${esc(t.blogLead)}</p></div><div class="blk">${nrows}</div></section>
${articles}<footer class="sfoot"><span>${esc(t.rights)}</span><a href="mailto:zakhargarmash@gmail.com">zakhargarmash@gmail.com</a></footer></aside>
<main class="stage"><canvas id="scene" data-img="/${(cur==='inv'?ROOM:GORNICA).src}" data-w="${(cur==='inv'?ROOM:GORNICA).w}" data-h="${(cur==='inv'?ROOM:GORNICA).h}" data-sc="${cur==='inv'?'room':'gor'}" data-sc-gor="/${GORNICA.src}|${GORNICA.w}|${GORNICA.h}" data-sc-room="/${ROOM.src}|${ROOM.w}|${ROOM.h}" aria-label="${esc(t.scene)}"></canvas>${hs}<div class="pops">${pops}</div><div class="inv-panel" hidden><button class="pclose" type="button" aria-label="${esc(t.close)}">×</button>${details}</div></main></div>
${pages}<dialog id="vk-view" class="vk-view" aria-label="Виктор Корнеплод"><div class="vk-frame"><div class="vk-shot" role="img" aria-label="Виктор Корнеплод"><i class="vk-pbg"></i><i class="vk-pbody"></i><i class="vk-phead"></i><i class="vk-plight"></i><b class="vk-zz" aria-hidden="true">z z</b></div></div><div class="vk-talk"><p class="vk-line" aria-live="polite"><b>Виктор Корнеплод</b><span></span></p><div class="vk-choices"></div></div><p class="vk-hint">${lang==='en'?'Click outside or press Esc to step away':'Кликни мимо или нажми Esc, чтобы отойти'}</p></dialog><dialog id="oak-view" class="oak-view" aria-label="Окно"><div class="oak-frame"><div class="oak-scene"><img loading="lazy" class="oak-bg" src="assets/oak-scene-ccce5fe4e7.webp" alt="" width="1672" height="941" decoding="async"><i class="oak-moon"></i><i class="oak-cloud"></i><i class="oak-star"></i><canvas class="oak-snow oak-snow-back"></canvas><div class="oak-tree" role="img" aria-label="Мудрый дуб"><i></i></div><canvas class="oak-snow oak-snow-front"></canvas><img loading="lazy" class="oak-glass" src="assets/oak-front-81f0bf5905.webp" alt="" width="1672" height="941" decoding="async"><i class="oak-fog"></i></div></div><div class="oak-talk"><p class="oak-line" aria-live="polite"><b>Мудрый дуб</b><span></span></p><button class="primary peep-choice oak-more" type="button">Ещё мудрость</button></div><p class="peep-hint oak-hint">Кликни мимо или нажми Esc, чтобы отойти от окна</p></dialog><script src="/v2.js" defer></script></body>`;
 const title=(route.view==='post'?(posts.find(x=>x.id===route.id)?.title||t.site)+' · ':route.view==='p'?(M.find(m=>m.slug===route.slug)?.p.name||t.site)+' · ':route.view==='inv'?t.projects+' · ':route.view==='news'?t.blog+' · ':'')+t.site;
 const html=`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="alternate" hreflang="ru" href="${esc(url.pathname)}"><link rel="alternate" hreflang="en" href="${esc(url.pathname+'?lang=en')}"><title>${esc(title)}</title><meta name="description" content="${esc(clip(meBio,160))}"><meta name="theme-color" content="#0a0a0b"><link rel="icon" type="image/png" sizes="32x32" href="/assets/photo-logo-32-565ae3de25.png"><link rel="apple-touch-icon" sizes="180x180" href="/assets/photo-logo-180-e62b32b9be.png"><link rel="preload" as="image" href="/${(route.view==='inv'||route.view==='p'?ROOM:GORNICA).src}" fetchpriority="high"><link rel="preload" as="font" type="font/woff2" href="/assets/v2-onest-cyr-400.woff2" crossorigin><link rel="stylesheet" href="/v2.css"></head>${body}</html>`;
 return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
}
