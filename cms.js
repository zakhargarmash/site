// ---- витрина главной (копия server/tiles.mjs — меняй оба места) ----
const n13=v=>[1,2,3].includes(Number(v))?Number(v):0;
function homeTiles(projects){
 projects=projects||[];const legacy=!projects.some(p=>n13(p.w));
 // старые настройки (до плиток): карточки в один ряд разной ширины, недобранный ряд растягивает последнюю; «Заперто» — полоса на всю ширину
 let list=legacy?projects.filter(p=>p.visible!==false&&(p.kind!=='game'||p.page==='zaperto')).map(p=>({p,w:p.page==='zaperto'?3:(n13(p.size)||1),h:1})):projects.filter(p=>p.home&&n13(p.w)&&n13(p.h)).map(p=>({p,w:n13(p.w),h:n13(p.h)}));
 if(legacy){let pos=0;list.forEach((t,i)=>{if(pos&&pos+t.w>3){list[i-1].w+=3-pos;pos=0}pos=(pos+t.w)%3});if(pos&&list.length)list[list.length-1].w+=3-pos}
 const g=[[0,0,0],[0,0,0],[0,0,0]],tiles=[],over=[];
 for(const t of list){let done=false;for(let r=0;r<3&&!done;r++)for(let c=0;c<3&&!done;c++){if(c+t.w>3||r+t.h>3)continue;let free=true;for(let y=r;y<r+t.h;y++)for(let x=c;x<c+t.w;x++)if(g[y][x])free=false;if(!free)continue;for(let y=r;y<r+t.h;y++)for(let x=c;x<c+t.w;x++)g[y][x]=1;tiles.push({...t,r,c});done=true}if(!done)over.push(t.p)}
 const rows=Math.max(1,...tiles.map(t=>t.r+t.h));
 return {tiles,over,rows,used:tiles.reduce((a,t)=>a+t.w*t.h,0)};
}
function tileParts(p){const t=p.tile&&typeof p.tile==='object'?p.tile:{};return {icon:t.icon!==false,name:t.name!==false,desc:[1,2,3,'off'].includes(t.desc)?t.desc:'auto',btn:typeof t.btn==='boolean'?t.btn:(p.page==='zaperto'||!!p.gplay),btnAt:['bottom','right','head'].includes(t.btnAt)?t.btnAt:(p.page==='zaperto'?'right':'bottom'),media:['shots','cover','off'].includes(t.media)?t.media:'auto'}}
const TILE_LABEL={ru:{play:'Сыграйте прямо на сайте',gp:'Google Play',more:'Подробнее'},en:{play:'Play it right here',gp:'Google Play',more:'Learn more'}};
function tileMarkup({p,w,h,r,c},lang,slug){
 const e=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const t=tileParts(p),L=TILE_LABEL[lang==='en'?'en':'ru'],shots=[p.shot,p.shot2].filter(Boolean),cover=p.capsule||'';
 const media=t.media==='off'?false:t.media==='cover'?!!cover:t.media==='shots'?shots.length>0:!!(cover||shots.length);
 const st=String(p.status||'').toLowerCase(),tone=/google|скоро|вышл|доступ|релиз/.test(st)?'soon':/концепт|идея/.test(st)?'idea':'dev';
 const ext=!!p.gplay&&p.page!=='zaperto',href=ext?p.gplay:'/projects/'+slug,label=p.btn||(p.page==='zaperto'?L.play:p.gplay?L.gp:L.more);
 const cls=['tl','tr-'+(r+1),'tc-'+(c+1),'w-'+w,'h-'+h,'m-'+t.media,t.icon?'':'no-icon',t.name?'':'no-name',t.desc==='off'?'no-desc':t.desc==='auto'?'':'d'+t.desc,t.btn?'btn-'+t.btnAt:'no-btn',media?'':'no-media',cover?'has-cover':'',shots.length?'has-shots':''].filter(Boolean).join(' ');
 const icon=p.icon?'<img class="tl-icon" src="'+e(p.icon)+'" alt="" loading="lazy">':'<span class="tl-icon symbol-empty">'+e((String(p.name||'').trim()[0]||'?').toUpperCase())+'</span>';
 return '<div class="'+cls+'" data-proj="'+e(slug)+'"><button class="pcard-hit" type="button" aria-label="'+e(p.name)+'"></button><div class="tl-in"><div class="tl-head">'+icon+'<h3>'+e(p.name)+'</h3></div><p class="tl-desc">'+e(p.description)+'</p>'
  +(media?'<span class="tl-media" aria-hidden="true">'+(cover?'<img class="tl-cover" src="'+e(cover)+'" alt="" loading="lazy">':'')+shots.map(u=>'<img class="tl-shot" src="'+e(u)+'" alt="" loading="lazy">').join('')+'</span>':'')
  +(t.btn?'<a class="release-btn tl-btn" href="'+e(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+e(label)+'</a>':'')+'</div>'
  +(p.status&&tone!=='dev'?'<span class="pcard-status '+tone+'">'+e(p.status)+'</span>':'')+'</div>';
}
// Public renderer. The editor is loaded only for an authenticated administrator.
// Страницы приложений с видео (Plait, Дальше, Pier): вместо скриншотов — карусель настоящих роликов из приложения.
const APP_DEMOS={"plait": {"v": [["assets/plait-demo1-551847da56.mp4", "assets/plait-poster1-6441a4db34.webp"], ["assets/plait-demo2-28c360c9c6.mp4", "assets/plait-poster2-6441a4db34.webp"], ["assets/plait-demo3-c5d8da6a9c.mp4", "assets/plait-poster3-d82c189de8.webp"], ["assets/plait-demo4-3a7235f386.mp4", "assets/plait-poster4-6441a4db34.webp"]], "ru": ["Весь день", "Пишешь как есть", "Привычки", "Разделы"], "en": ["All day", "Just type it", "Habits", "Sections"]}, "dalshe": {"v": [["assets/dalshe-demo1-b7a30e30f2.mp4", "assets/dalshe-poster1-bde0c83c10.webp"], ["assets/dalshe-demo2-9c80013c1f.mp4", "assets/dalshe-poster2-4e17ea9fed.webp"], ["assets/dalshe-demo3-ea873b8f86.mp4", "assets/dalshe-poster3-12b237b92f.webp"], ["assets/dalshe-demo4-2bfffdbf23.mp4", "assets/dalshe-poster4-966d334c5f.webp"]], "ru": ["Сегодня", "Вписываешь слово", "Учебник", "Статистика"], "en": ["Today", "Type the word", "Textbook", "Stats"]}, "prichal": {"v": [["assets/pier-demo1-a6755d7708.mp4", "assets/pier-poster1-3c61587b4b.webp"], ["assets/pier-demo2-a4d734cc5b.mp4", "assets/pier-poster2-9bad323099.webp"], ["assets/pier-demo3-ec6fd65315.mp4", "assets/pier-poster3-ef76b5b233.webp"], ["assets/pier-demo4-3d77bf2852.mp4", "assets/pier-poster4-84ecc513d8.webp"]], "ru": ["Лимиты", "Новый лимит", "Время вышло", "Итоги"], "en": ["Limits", "New limit", "Time's up", "Stats"]}};
function appDemo(key,en){const D=APP_DEMOS[key],caps=en?D.en:D.ru,n=D.v.length;
 // карусель: в центре один телефон с видео, соседи по краям приглушены и стоят; ролик доиграл (12 с) — следующий, по клику на соседа или точку — сразу он
 const wall=document.createElement('div');wall.className='pd-wall';const figs=[],vids=[];let idx=0,timer=0;
 D.v.forEach(([src,poster],i)=>{const f=document.createElement('figure');f.className='pd-ph';/* телефон появляется, только когда готова его картинка, — без пустых белых рамок */{const im=new Image();im.onload=im.onerror=()=>f.classList.add('is-ready');im.src=poster;/* картинка уже в кэше (подгружена заранее) — телефон сразу на месте, без проявления */if(im.complete&&im.naturalWidth)f.classList.add('is-ready','no-fade');setTimeout(()=>f.classList.add('is-ready'),2500)}const v=document.createElement('video');v.src=src;v.poster=poster;/* под роликом та же картинка: пока видео не нарисовало кадр, видна она, а не серый прямоугольник */v.style.background=`url(${poster}) center/cover no-repeat`;v.muted=true;v.defaultMuted=true;v.loop=false;v.playsInline=true;v.preload=i===0?'auto':'metadata';/* при открытии качается только ролик в центре, соседи — когда до них дойдёт очередь */v.onended=()=>{if(i===idx&&root.isConnected)go(idx+1)};v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-label',caps[i]);
  const b=document.createElement('button');b.type='button';b.className='pd-hit';b.setAttribute('aria-label',caps[i]);b.onclick=()=>go(i);f.append(v,b);wall.append(f);figs.push(f);vids.push(v)});
 const cap=document.createElement('p');cap.className='pd-cap';const dots=document.createElement('div');dots.className='pd-dots';
 const dotEls=caps.map((c,i)=>{const d=document.createElement('button');d.type='button';d.setAttribute('aria-label',c);d.onclick=()=>go(i);dots.append(d);return d});
 const root=document.createElement('div');root.className='pd-car';root.append(wall,cap,dots);
 let inited=false;function go(k){/* первая расстановка — без анимации: иначе пока страница раскладывается, боковые телефоны «доезжают» на место */if(inited)root.classList.add('is-live');inited=true;idx=(k+n)%n;figs.forEach((f,i)=>{const d=(i-idx+n)%n,pos=d===0?'c':d===1?'r':d===n-1?'l':'h';f.dataset.pos=pos;f.querySelector('.pd-hit').tabIndex=pos==='l'||pos==='r'?0:-1;
   const v=vids[i];if(pos==='c'||pos==='r')v.preload='auto';if(pos==='c'){if(v.currentTime)v.currentTime=0;v.play?.().catch(()=>{})}else if(!v.paused)setTimeout(()=>{if(figs[i].dataset.pos!=='c'){v.pause();v.currentTime=0}},750)});
  cap.textContent=caps[idx];dotEls.forEach((d,i)=>d.classList.toggle('is-on',i===idx));clearTimeout(timer);timer=setTimeout(()=>{if(root.isConnected)go(idx+1)},14000)}
 go(0);return root}
let siteContent=null;
function applySiteContent(c){
 siteContent=c;const p=c.profile;window.SPM_GUESTS=c.guests||null;dispatchEvent(new Event('spm-guests'));
 $('.bio h1').textContent=p.name;$('.bio>p').textContent=p.description;$('.bio>p').classList.add('cms-lines');
 $('#name-history ul').replaceChildren(...p.aliases.map(n=>el('li',n)));$('.level').textContent=p.level;
 $('.avatar').hidden=!p.avatar;if(p.avatar)$('.avatar').src=p.avatar;$('.badge-love').hidden=!p.logo;if(p.logo)$('.badge-love').src=p.logo;$('.badge b').textContent=p.badgeTitle;$('.badge small').textContent=p.badgeText;
 if(p.favicon)document.querySelectorAll('link[rel*=icon]').forEach(icon=>{icon.href=p.favicon;icon.removeAttribute('sizes');icon.removeAttribute('type')});
 const phrase=$('.personal-description');if(phrase)phrase.textContent=c.quote||'';
 $('.profile-presence')?.remove();const presence=c.presence||{state:'playing',title:c.playing?'Сейчас в игре':'',line:c.playing||''};$('.sidebar>h2').textContent=presence.title;$('.sidebar>h2').className='presence-'+presence.state;$('.playing').textContent=presence.line;
 
 const friends=$('.friends');friends.replaceChildren();for(const f of c.friends){const row=el('div','','person '+f.state),body=el('div'),ava=el('i');if(f.avatar){const img=el('img');img.src=f.avatar;img.alt='';img.loading='lazy';img.width=img.height=48;ava.append(img)}const sm=el('small',f.status);sm.title=f.status;body.append(el('b',f.name),sm);row.append(ava,body);if(f.card){row._f=f;row.classList.add('has-card');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-expanded','false');row.setAttribute('aria-haspopup','dialog')}friends.append(row)}$('.sidebar h3 span').textContent=c.friends.length;
 catalogData.splice(0,catalogData.length,...c.projects);renderCmsCatalog(window.__projectsFilter||'all');
 {const m=location.pathname.match(/^\/projects\/([a-z0-9-]+)$/);if(m&&m[1]!=='apps'&&m[1]!=='games')renderAppPage(m[1])}
 const image=(src,cls)=>{const img=el('img','',cls);img.src=src;img.alt='';img.loading='lazy';return img};
 const showcase=$('#cms-projects');showcase.replaceChildren();const openProject=openProjectWindow;const shown=homeTiles(c.projects);
 const grid=el('div','','tl-grid rows-'+shown.rows);grid.innerHTML=shown.tiles.map(t=>tileMarkup(t,SITE_LANG,projectSlug(t.p))).join('');
 grid.querySelectorAll('.tl').forEach((b,i)=>{const p=shown.tiles[i].p;b.querySelector('.pcard-hit').onclick=()=>openProject(p);const a=b.querySelector('a.tl-btn');if(a&&!a.target)a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();openProject(p)})});
 showcase.append(grid);


 let frame=$('.cms-avatar-frame');if(!frame){frame=image('','cms-avatar-frame');$('.avatar-slot').append(frame)}frame.hidden=!c.appearance.frame;if(c.appearance.frame)frame.src=c.appearance.frame;
 let shade=$('.cms-shade');if(!shade){shade=el('div','','cms-shade');$('.scene').append(shade)}shade.style.opacity=String(c.appearance.shade/100);
 // Ночная изба: под каждое число рядов витрины свой фон — где карточек меньше, внизу видно больше обстановки.
 const NIGHT=['assets/izba-night1-0616ab1619.webp','assets/izba-night2-0fb18003f1.webp','assets/izba-night3-08dc1c286c.webp'],rows=c.visibility?.projects===false?1:Math.min(3,shown.rows);
 let bg=c.appearance.background||NIGHT[0];if(NIGHT.includes(bg))bg=NIGHT[rows-1];const pic=$('.profile-image-bg');if(pic.getAttribute('src')!==bg)pic.src=bg;$('.scene').classList.toggle('is-izba',NIGHT.includes(bg));window.__placeComments?.();
 const visible=c.visibility||{};for(const [key,selector] of Object.entries({profile:'.profile-header',quote:'.personal-description',playing:'.sidebar>.playing',badge:'.badge',projects:'#profile-projects',friends:'.friends'})){const node=$(selector);if(node)node.hidden=visible[key]===false||(key==='quote'&&!c.quote)}
 $('.sidebar>h2').hidden=visible.playing===false||!presence.title;$('.sidebar>.playing').hidden=visible.playing===false||!presence.line;$('.sidebar>h3').hidden=visible.friends===false||!c.friends.length;
}
// Окно проекта: своё (Причал, Дальше) или страница как в магазине Steam.
const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
const projectSlug=p=>p.slug||'app';
// Своё окно (Причал, Дальше) открывается поверх, остальные проекты — отдельной страницей как в магазине Steam.
function openProjectWindow(p){window.__go('/projects/'+projectSlug(p))}  // у каждого проекта — своя страница в духе магазина Steam, как у «Хоррора»
function renderAppPage(slug){const P=siteContent?.projects||[],p=P.find(x=>projectSlug(x)===slug)||P.find(x=>x.page===slug);/* старые ссылки (/projects/prichal, бывший #app/prichal) ведут на переименованное приложение */if(!siteContent)return;if(!p){window.__go('/projects',true);return}if(projectSlug(p)!==slug){window.__go('/projects/'+projectSlug(p),true);return}
 const w=$('[data-screen="app"]'),img=(src,cls)=>{const i=el('img','',cls);i.src=src;i.alt='';i.loading='lazy';return i};
 document.title=p.name+' · '+SITE_NAME;w.querySelector('.sw-crumb-kind').textContent=p.kind==='game'?'Игры':'Приложения';
 // «Приложения»/«Игры» в хлебных крошках ведут в «Проекты» с этим же фильтром
 {const ck=w.querySelector('.sw-crumb-kind');ck.onclick=null;ck.href=p.kind==='game'?'/projects/games':'/projects/apps';/* в английском раздел «Витрина» и так зовётся Apps — не повторяем одно слово дважды */const T=typeof tr==='function'?x=>tr(x):x=>x,same=(SITE_LANG==='en'&&p.kind!=='game'&&T('Витрина')===T('Приложения'))||/* раздел пока один — «Приложения» повторяли бы «Проекты» */new Set((typeof catalogData!=='undefined'?catalogData:[]).map(x=>x.kind)).size<2;ck.hidden=same;ck.previousElementSibling.hidden=same}w.querySelector('.sw-crumb-name').textContent=p.name;w.querySelector('.sw-title').textContent=p.name;
 const vids=String(p.videos||'').split('\n').filter(Boolean).map(l=>l.split('|')),shots=[...vids.map(v=>v[0]),p.shot,p.shot2,p.shot3,p.shot4,p.shotLeft,p.shotRight].filter((x,i,a)=>x&&a.indexOf(x)===i),poster=src=>(vids.find(v=>v[0]===src)||[])[1]||'',isVid=src=>/\.mp4$/.test(src),stage=w.querySelector('.sw-stage'),thumbs=w.querySelector('.sw-thumbs');
 // приложение для телефона: высокие экраны лентой (как в Google Play и App Store), у игр — широкий кадр и миниатюры, как в Стиме
 window.__demoHome?.(); const demo=!!APP_DEMOS[p.page],compact=demo||p.kind==='game';w.classList.toggle('is-compact',compact&&!!w.querySelector('.sw-name'));w.classList.toggle('is-game',p.kind==='game');/* страница приложения в два экрана: имя и значок в правой колонке, «Ранний доступ» и языки внизу её, без «Особенностей» и требований */{const nm=w.querySelector('.sw-name-icon'),nt=w.querySelector('.sw-name-text'),ft=w.querySelector('.sw-foot'),lb=w.querySelector('.sw-langs-box');/* старая разметка из кэша браузера не ломает страницу */if(nm){nm.hidden=!p.icon;if(p.icon)nm.src=p.icon}if(nt)nt.textContent=p.name;if(lb&&ft){if(compact)ft.append(lb);else w.querySelector('.sw-traits-box')?.after(lb)}}stage.classList.toggle('is-strip',!demo&&p.kind!=='game'&&shots.length>0);stage.classList.toggle('is-demo',demo);
 const live=p.page==='zaperto'&&document.querySelector('#kilka-demo .st-player');stage.classList.toggle('is-live-demo',!!live);
 if(live){thumbs.hidden=true;stage.replaceChildren(live);window.__demoLoad?.()}
 else if(demo){thumbs.hidden=true;stage.replaceChildren(appDemo(p.page,SITE_LANG==='en'))}
 else if(p.kind!=='game'&&shots.length){thumbs.hidden=true;const row=el('div','','sw-strip');row.tabIndex=0;row.setAttribute('role','region');row.setAttribute('aria-label','Скриншоты');shots.forEach((src,i)=>{const im=img(src,'sw-strip-shot');im.alt='Экран '+(i+1)+' из '+shots.length;im.loading='lazy';row.append(im)});
  const nav=(d,label)=>{const b=el('button',d<0?'‹':'›','sw-strip-nav '+(d<0?'is-prev':'is-next'));b.type='button';b.setAttribute('aria-label',label);b.onclick=()=>row.scrollBy({left:d*row.clientWidth*.8,behavior:'smooth'});return b};
  const prev=nav(-1,'Предыдущие экраны'),next=nav(1,'Следующие экраны');
  const upd=()=>{const over=row.scrollWidth>row.clientWidth+2;row.classList.toggle('is-over',over);prev.hidden=!over||row.scrollLeft<4;next.hidden=!over||row.scrollLeft>row.scrollWidth-row.clientWidth-4};
  row.addEventListener('scroll',upd,{passive:true});if(stage._upd)removeEventListener('resize',stage._upd);stage._upd=upd;addEventListener('resize',upd);row.querySelectorAll('img').forEach(im=>im.addEventListener('load',upd));
  row.classList.toggle('is-fit',shots.length<=3);row.style.setProperty('--n',shots.length);stage.replaceChildren(row,prev,next);requestAnimationFrame(upd)}
 else{const media=src=>{if(!isVid(src))return img(src,'sw-shot');const v=el('video','','sw-shot sw-video');v.src=src;v.poster=poster(src);v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-label','Геймплей');return v};const show=i=>{stage.replaceChildren(media(shots[i]));thumbs.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('is-on',i===j))};
 thumbs.replaceChildren(...shots.map((src,i)=>{const b=el('button','','sw-thumb');b.type='button';b.setAttribute('aria-label',isVid(src)?'Видео '+(i+1):'Скриншот '+(i+1));b.classList.toggle('is-video',isVid(src));b.append(img(isVid(src)?poster(src):src,''));b.onclick=()=>show(i);return b}));
 thumbs.hidden=shots.length<2;if(shots.length)show(0);else stage.replaceChildren(p.icon?img(p.icon,'sw-stage-icon'):el('span',(p.name.trim()[0]||'?').toUpperCase(),'sw-stage-letter'),el('span','Скриншоты появятся позже','sw-stage-note'))}
 const icon=w.querySelector('.sw-icon'),noIcon=w.querySelector('.sw-icon-empty');icon.hidden=!p.icon;noIcon.hidden=!!p.icon;if(p.icon)icon.src=p.icon;else noIcon.textContent=(p.name.trim()[0]||'?').toUpperCase();
 w.querySelector('.sw-capsule-name').textContent=p.name;
 // обложка капсулы, как в Стиме: своя картинка (p.capsule), у Причала — причал с рыбаком; без неё — значок и название
 const cap=w.querySelector('.sw-capsule'),art=p.capsule||({prichal:'assets/capsule-prichal-a03c6ec95b.png'})[p.page]||'';cap.classList.toggle('has-art',!!art);cap.classList.toggle('has-word',!!APP_DEMOS[p.page]);cap.style.backgroundImage=art?'url('+art+')':'';w.querySelector('.sw-desc').textContent=p.description||'';
 const reviews=lines(p.reviews).map(r=>{const bad=r.startsWith('-'),t=r.replace(/^[-+]\s*/,''),i=t.indexOf(':');return {bad,who:i>0?t.slice(0,i).trim():'Гость',text:i>0?t.slice(i+1).trim():t}});
 w.querySelector('.sw-row-reviews').hidden=!reviews.length;const good=reviews.filter(r=>!r.bad).length;const share=reviews.length?good/reviews.length:0,mood=share>=.8?['Очень положительные','good']:share>=.6?['В основном положительные','good']:share>=.4?['Смешанные','mixed']:['Крайне тревожные','bad'];const rc=w.querySelector('.sw-reviews-count');rc.textContent=reviews.length?mood[0]+' ('+reviews.length+')':'';rc.className='sw-reviews-count is-'+mood[1];
 w.querySelector('.sw-row-release').hidden=!p.release&&!p.status;w.querySelector('.sw-release').textContent=p.release||p.status||'';
 const tags=String(p.tags||'').split(',').map(x=>x.trim()).filter(Boolean);w.querySelector('.sw-tags').hidden=!tags.length;w.querySelector('.sw-tags').replaceChildren(...tags.map(t=>el('span',t,'sw-tag')));
 w.querySelector('.sw-buy-title').textContent='Скачать «'+p.name+'»';const stores=w.querySelector('.sw-stores');stores.replaceChildren();
 const storeLink=(href,label)=>{const a=el('a',label,'sw-store');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
 if(p.gplay)stores.append(storeLink(p.gplay,'Google Play'));if(p.rustore)stores.append(storeLink(p.rustore,'RuStore'));if(p.url&&!p.gplay&&!p.rustore){const a=el('a','Открыть','sw-store');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';stores.append(a)}
 if(!stores.children.length&&p.kind==='game')stores.append(storeLink('https://t.me/makimaidinaxyu','Следить в обозе'));
 if(!stores.children.length)stores.append(el('span','Google Play — скоро','sw-store is-soon'));
 // пока приложения нет в магазине — ранний доступ, как в Стиме; вышло — стимовская скидка-шутка −100%
 const out=!!(p.gplay||p.rustore||p.url),en=SITE_LANG==='en';const ea=w.querySelector('.sw-ea');ea.hidden=out;
 if(!out){const t=w.querySelector('.sw-ea-text');const build=({prichal:en?'is still being built: planks laid, piles driven.':'ещё строится: доски кладут, сваи вбивают.',dalshe:en?'is still learning its words.':'ещё сам учит слова.',plait:en?'is still being braided: three strands, almost one.':'ещё заплетается: три пряди почти в одну.'})[p.page]||(en?'is still being built.':'ещё в трудах.');
  const a=el('a',en?"master's news":'Вестях мастера');a.href='/news';t.replaceChildren('«'+p.name+'» '+build+(en?' What is ready and what is coming — in the ':' Что уже готово и что будет — в '),a,'.')}
 w.querySelector('.sw-disc').hidden=!out;w.querySelector('.sw-old').hidden=!out;w.querySelector('.sw-buy-sub').hidden=!out;
 {const h=w.querySelector('.sw-about>h2');if(h)h.textContent=p.kind==='game'?'Об этой игре':'Об этом приложении'}w.querySelector('.sw-about-text').replaceChildren(...lines(p.about||p.description).map(t=>el('p',t)));w.querySelector('.sw-features').replaceChildren(...lines(p.features).map(t=>el('li',t)));
 const specs=lines(p.specs).map(t=>{const i=t.indexOf(':');return i>0?[t.slice(0,i).trim(),t.slice(i+1).trim()]:['',t]});w.querySelector('.sw-specs-box').hidden=!specs.length;
 w.querySelector('.sw-specs').replaceChildren(...specs.map(([k,v])=>{const d=el('div');d.append(el('dt',k?k+':':''),el('dd',v));return d}));
 w.querySelector('.sw-reviews-box').hidden=!reviews.length;// отзыв как в Стиме: аватар и имя автора слева, оценка справа. Аватар — по имени юродивого; нет аватара — первая буква
 const AVA=Object.assign({},(siteContent||{}).avatars||{}),alias={'Ku':'Qu','Jug':'The Jug','Judge':'The Judge','Mossy Paunch':'Mossy Belly'};
 {const fr=(siteContent||{}).friends;for(const f of Array.isArray(fr)?fr:fr?.items||[])if(f&&f.avatar){AVA[f.name]=f.avatar;if(f.name_en)AVA[f.name_en]=f.avatar}}
 w.querySelector('.sw-reviews').replaceChildren(...reviews.map(r=>{const card=el('article','','sw-review'+(r.bad?' is-bad':'')),head=el('div','','sw-review-head');const parts=r.who.split('·'),name=parts[0].trim(),meta=parts.slice(1).join('·').trim();
  const src=AVA[name]||AVA[alias[name]];const ava=src?img(src,'sw-rev-ava'):el('span',(name[0]||'?').toUpperCase(),'sw-rev-ava is-letter');if(src)ava.alt='';
  const txt=el('div','','sw-rev-who');txt.append(el('b',name));if(meta)txt.append(el('small',meta));const verdict=el('span','','sw-verdict');verdict.append(el('span',r.bad?'👎':'👍','sw-thumbmark'),el('span',r.bad?'Не рекомендую':'Рекомендую'));
  head.append(ava,txt,verdict);card.append(head,el('p',r.text));return card}));
 const more=(siteContent?.projects||[]).filter(x=>x!==p&&x.name!==p.name&&x.visible!==false).slice(0,4);w.querySelector('.sw-more-box').hidden=!more.length;
 w.querySelector('.sw-more').replaceChildren(...more.map(x=>{const b=el('button','','sw-more-item');b.type='button';b.append(x.icon?img(x.icon,''):el('span',(x.name.trim()[0]||'?').toUpperCase(),'sw-more-letter'),el('span',x.name));b.dataset.proj=projectSlug(x);b.onclick=()=>openProjectWindow(x);return b}));
 const traits=String(p.traits||'').split(',').map(x=>x.trim()).filter(Boolean);w.querySelector('.sw-traits-box').hidden=!traits.length;// особенности как в Стиме: строка со значком
 const ICON=[[/фокус|focus/i,'◎'],[/итог|график|summary|chart/i,'▤'],[/рыбак|причал|fisher|pier/i,'⚓'],[/сери|заморозк|streak/i,'✷'],[/виджет|widget/i,'▣'],[/британ|американ|british/i,'⚑'],[/гост|guest|игра|game/i,'☗'],[/достижен|achiev/i,'★'],[/интернет|offline|internet/i,'☾']];
 w.querySelector('.sw-traits').replaceChildren(...traits.map(t=>{const li=el('li');li.append(el('i',(ICON.find(([r])=>r.test(t))||[0,'✦'])[1]),el('span',t));return li}));
 // языки таблицей: «Русский|1|0» — интерфейс, озвучка
 const langs=lines(SITE_LANG==='en'&&p.languages_en?p.languages_en:p.languages).map(l=>l.split('|').map(x=>x.trim()));w.querySelector('.sw-langs-box').hidden=!langs.length;
 w.querySelector('.sw-langs tbody').replaceChildren(...langs.map(([n,ui,au])=>{const tr=el('tr');tr.append(el('td',n),el('td',ui==='1'?'✔':'—'),el('td',au==='1'?'✔':'—'));return tr}));{const box=w.querySelector('.sw-langs-box'),line=langs.every(l=>l[2]!=='1');box.classList.toggle('is-line',line);let ln=box.querySelector('.sw-langs-line');if(line){if(!ln){ln=el('p','','sw-langs-line');box.append(ln)}ln.textContent=langs.filter(l=>l[1]==='1').map(l=>l[0]).join(' · ')}else ln?.remove()}
 const docs=[[p.privacy,'Политика конфиденциальности'],[p.terms,'Условия использования']].filter(d=>d[0]);w.querySelector('.sw-docs-box').hidden=!docs.length;
 w.querySelector('.sw-docs').replaceChildren(...docs.map(([href,label])=>{const a=el('a',label,'sw-doc');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}));
 w.querySelector('.sw-side').hidden=!traits.length&&!docs.length&&!more.length&&!specs.length}
window.__renderApp=renderAppPage;
const PINNED='zaperto',PINNED_CAP='assets/ava-long-b64a4d27f9.png';
function renderCmsCatalog(filter='all'){
 {const kinds=new Set(catalogData.map(p=>p.kind));document.querySelectorAll('[data-filter]').forEach(b=>b.hidden=b.dataset.filter!=='all'&&!kinds.has(b.dataset.filter));const bar=document.querySelector('.catalog-tabs');if(bar)bar.hidden=kinds.size<2;if(filter!=='all'&&!kinds.has(filter))filter='all'}
 /* «Заперто» закреплено сверху и крупнее: его демо можно пройти прямо на сайте (решение автора, 8 декабря) */const catalog=$('#catalog');catalog.replaceChildren();const EN=SITE_LANG==='en';for(const p of catalogData.filter(p=>filter==='all'||p.kind===filter).sort((x,y)=>(y.page===PINNED)-(x.page===PINNED))){const pin=p.page===PINNED,row=el('div','','catalog-item'+(pin?' is-pinned':'')),icon=el('span','','catalog-icon');if(pin){const img=el('img');img.src=PINNED_CAP;img.alt='';img.width=300;img.height=140;icon.append(img)}else if(p.icon){const img=el('img');img.src=p.icon;img.alt='';img.loading='lazy';img.width=img.height=48;icon.append(img)}const body=el('div');if(pin)body.append(el('span',EN?'Pinned':'Закреплено','pin-label'));body.append(el('h2',p.name),el('p',p.description),el('span',p.kind==='game'?'Игра':'Приложение','tag'),el('span',p.status,'tag'));if(pin)body.append(el('span',EN?'Play it right here':'Сыграйте прямо на сайте','pin-play'));row.append(icon,body);row.tabIndex=0;row.setAttribute('role','button');row.onclick=()=>openProjectWindow(p);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProjectWindow(p)}};catalog.append(row)}
}
/* вкладка «Проектов» живёт в адресе: /projects, /projects/apps, /projects/games — её можно прислать ссылкой, а крошка «Приложения» ведёт сюда */
const FILTER_HASH={all:'/projects',app:'/projects/apps',game:'/projects/games'};
window.__applyProjectsFilter=()=>{const f=window.__projectsFilter||'all';document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.filter===f)));if(siteContent)renderCmsCatalog(f)};
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{const h=FILTER_HASH[button.dataset.filter]||'/projects';if(location.pathname!==h)history.replaceState(null,'',h);window.__projectsFilter=button.dataset.filter;window.__applyProjectsFilter()});
let cmsEditorPromise;
const originalSyncSession=syncSession;
syncSession=async function(){await originalSyncSession();if(session.authenticated){if(!cmsEditorPromise)cmsEditorPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='cms-admin.js';s.onload=resolve;s.onerror=()=>{cmsEditorPromise=null;reject(new Error('Редактор не загрузился. Откройте управление ещё раз.'))};document.body.append(s)});await cmsEditorPromise;await window.loadSiteEditor()}};
async function refreshSiteContent(){const result=await api('/site'+(SITE_LANG==='en'?'?lang=en':''));applySiteContent(result.content)}
// Предпросмотр из Логова: страница открыта внутри Логова (?preview), правки приходят сообщением.
// Показать сайт в рамке может только Логово — это закреплено заголовком frame-ancestors.
const previewMode=new URLSearchParams(location.search).has('preview')&&window.parent!==window;
const PREVIEW_FOCUS={profile:'.profile-header',quote:'footer',projects:'#profile-projects',friends:'.sidebar',playing:'.sidebar'};
if(previewMode){
 document.documentElement.classList.add('is-preview');
 addEventListener('message',event=>{if(event.source!==window.parent||event.data?.type!=='logovo-preview')return;
  try{applySiteContent(event.data.content);// scrollIntoView прокрутил бы и само Логово — двигаем только страницу сайта
  const el=PREVIEW_FOCUS[event.data.focus]&&$(PREVIEW_FOCUS[event.data.focus]);scrollTo(0,el?el.getBoundingClientRect().top+scrollY-8:0);window.parent.postMessage({type:'logovo-preview-ready',height:document.documentElement.scrollHeight},'*')}catch(error){console.error(error.message)}});
 window.parent.postMessage({type:'logovo-preview-hello'},'*');
}
/* содержимое, которое сервер уже вложил в страницу, рисуем сразу; запрос — только если его нет или язык другой */
const preloaded=(()=>{try{const d=JSON.parse(document.getElementById('site-data')?.textContent||'null');return d&&d.lang===SITE_LANG?d.content:null}catch{return null}})();
if(!previewMode&&preloaded){try{applySiteContent(preloaded)}catch(error){console.error(error.message)}}
else if(!previewMode)refreshSiteContent().catch(error=>{$('#cms-projects').textContent='Не удалось загрузить настройки сайта. Обновите страницу.';console.error(error.message)});
if(!previewMode)adminFromHash();


/* Заранее подгружаем то, что понадобится при переходе: обложки роликов приложений (лёгкие, ~180 КБ) — когда страница уже загрузилась и простаивает,
   фон «Проектов» — когда человек навёл или нажал на ссылку туда. Тогда при переходе не видно пустых телефонов и чёрного фона */
(()=>{const warm=src=>{const i=new Image();i.src=src};
 let bg=false;const intent=e=>{if(bg)return;const a=e.target.closest?.('a[href^="/projects"],.catalog-item,.pcard');if(!a)return;bg=true;warm('assets/izba-rukoblud-365533f5e7.webp')};
 document.addEventListener('pointerover',intent,{passive:true});document.addEventListener('touchstart',intent,{passive:true});document.addEventListener('focusin',intent)})();
/* Переход на страницу проекта без мигания и задержки (5 дек.): раньше фон комнаты и скриншоты начинали грузиться только
   в момент перехода — полсекунды пустого фона, потом всё «всплывало». Теперь фон комнаты подгружается заранее, когда страница
   отдохнула, а картинки проекта — при наведении на ссылку (или касании); при «экономии трафика» — только по наведению. */
(()=>{const warm=new Set();const pre=src=>{if(!src||warm.has(src))return;warm.add(src);const i=new Image();i.decoding='async';i.src=src;i.decode?.().catch(()=>{})};
 const ROOM='assets/izba-rukoblud-365533f5e7.webp';
 const imgs=p=>['icon','capsule','shot','shot2','shot3','shot4','shotLeft','shotRight'].map(k=>p[k]).concat((APP_DEMOS[p.page]?.v||[]).map(v=>v[1])).filter(Boolean);
 const bySlug=slug=>(siteContent?.projects||[]).find(p=>projectSlug(p)===slug||p.page===slug);
 const intent=e=>{const card=e.target.closest?.('[data-proj]');if(card){pre(ROOM);const p=bySlug(card.dataset.proj);if(p)imgs(p).forEach(pre);return}const a=e.target.closest?.('a[href]');if(!a)return;const m=new URL(a.href,location.href).pathname.match(/^\/projects(?:\/([a-z0-9-]+))?\/?$/);if(!m)return;pre(ROOM);const p=m[1]&&bySlug(m[1]);if(p)imgs(p).forEach(pre)};
 document.addEventListener('pointerover',intent,{passive:true});document.addEventListener('focusin',intent);document.addEventListener('touchstart',intent,{passive:true});
 const idle=window.requestIdleCallback||(f=>setTimeout(f,1200));
 /* 8 дек.: скриншоты и постеры всех проектов больше не качаются «про запас» (~1 МБ на медленном канале); только фон комнаты, остальное — при наведении/касании */addEventListener('load',()=>idle(()=>{pre(ROOM)}))})();
