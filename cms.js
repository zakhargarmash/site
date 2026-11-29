// Public renderer. The editor is loaded only for an authenticated administrator.
// Plait на странице проекта: вместо скриншотов — маленький живой телефон. Показывает по кругу,
// как приложение работает: пишешь «Кино с Олей в 19» → поле само понимает, что это событие, и строка встаёт в «Весь день»;
// дело отмечается, привычка добирает серию, чипы фильтруют разделы. Цвета разделов: дела — зелёный, события — синий, привычки — оранжевый.
function plaitDemo(en){const T=en?{date:'November 23',day:'Monday',all:'All day',tasks:'Tasks',events:'Events',habits:'Habits',no:'No time',ph:'A task, a meeting or a habit',typed:'Movie with Olya at 7 pm',ev:'Event · 19:00',rows:[['h','9:00','Morning workout','done · 30 days',1],['e','10:00','Meeting with Anya','10:00–11:00',1],['t','14:30','Pick up photos','Home'],['e','16:00','Dentist','16:00–17:00'],['h','21:00','Read 20 minutes','dots'],['t','','Pay the fine','Since yesterday',0,1],['t','','Call mom','']],newRow:['e','19:00','Movie with Olya','19:00–21:00'],streak:'done · 8 days'}
 :{date:'23 ноября',day:'Понедельник',all:'Весь день',tasks:'Дела',events:'События',habits:'Привычки',no:'Без времени',ph:'Дело, встреча или привычка',typed:'Кино с Олей в 19',ev:'Событие · 19:00',rows:[['h','9:00','Зарядка','сделано · 30 дней',1],['e','10:00','Встреча с Аней','10:00–11:00',1],['t','14:30','Забрать фото','Дом'],['e','16:00','Стоматолог','16:00–17:00'],['h','21:00','Читать 20 минут','dots'],['t','','Оплатить штраф','Со вчера',0,1],['t','','Позвонить маме','']],newRow:['e','19:00','Кино с Олей','19:00–21:00'],streak:'сделано · 8 дней'};
 const mk=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const root=mk('div','pd');root.setAttribute('role','img');root.setAttribute('aria-label',en?'Plait in action: one input understands whether you wrote a task, an event or a habit and puts it into “All day”':'Plait в работе: одно поле понимает, дело это, встреча или привычка, и ставит запись в «Весь день»');
 const ph=mk('div','pd-phone');root.append(ph);
 const head=mk('div','pd-head');head.append(mk('b','',T.date),mk('span','',T.day));
 const chips=mk('div','pd-chips');const C={};[['all',T.all],['t',T.tasks],['e',T.events],['h',T.habits]].forEach(([k,s],i)=>{const c=mk('span','pd-chip'+(i?'':' is-on'));if(!i){const d=mk('i','pd-dots');d.append(mk('i','k-t'),mk('i','k-e'),mk('i','k-h'));c.append(d)}c.append(s);C[k]=c;chips.append(c)});
 const list=mk('div','pd-list');
 const row=([k,time,title,sub,done,late])=>{const r=mk('div','pd-row k-'+k+(done?' is-done':''));r.dataset.k=k;const t=mk('span','pd-time',time);const m=mk('span','pd-mark');
  const body=mk('span','pd-body');body.append(mk('span','pd-title',title));
  if(sub==='dots'){const ds=mk('span','pd-hdots');for(let i=0;i<7;i++)ds.append(mk('i',i===3?'':'on'));body.append(ds)}else if(sub)body.append(mk('span','pd-sub'+(late?' is-late':''),sub));
  r.append(t,m,body);return r};
 const rows=T.rows.map(row);rows.splice(5,0,mk('div','pd-sep',T.no));rows[5].dataset.k='sep';
 list.append(...rows);
 const bar=mk('div','pd-input');const field=mk('span','pd-field',T.ph);const send=mk('span','pd-send');bar.append(field,send);
 const hint=mk('div','pd-hint');hint.append(mk('i','k-e'),T.ev);
 ph.append(head,chips,list,hint,bar);
 const timers=[];const at=(ms,f)=>timers.push(setTimeout(()=>{if(!root.isConnected){timers.forEach(clearTimeout);return}f()},ms));
 const pick=k=>{Object.entries(C).forEach(([key,c])=>c.classList.toggle('is-on',key===k));list.querySelectorAll('[data-k]').forEach(r=>r.classList.toggle('is-hide',k!=='all'&&r.dataset.k!==k))};
 let newEl=null;
 const run=()=>{timers.length=0;
  // сброс
  pick('all');newEl?.remove();newEl=null;field.textContent=T.ph;field.classList.remove('is-typing');hint.classList.remove('is-on');send.className='pd-send';
  rows[2].classList.remove('is-done');const hd=rows[4].querySelector('.pd-hdots i:nth-child(4)');hd.className='';rows[4].classList.remove('is-done');
  let t=1200;
  // 1. пишем — поле понимает, что это событие
  at(t,()=>{field.textContent='';field.classList.add('is-typing')});
  [...T.typed].forEach((ch,i)=>at(t+=70,()=>{field.textContent=T.typed.slice(0,i+1);if(i===T.typed.length-3){hint.classList.add('is-on');send.classList.add('k-e')}}));
  at(t+=700,()=>send.classList.add('is-press'));
  at(t+=250,()=>{hint.classList.remove('is-on');field.textContent=T.ph;field.classList.remove('is-typing');send.className='pd-send';newEl=row(T.newRow);newEl.classList.add('is-new');list.insertBefore(newEl,rows[4])});
  // 2. дело отмечено
  at(t+=1600,()=>rows[2].classList.add('is-tap'));
  at(t+=220,()=>{rows[2].classList.remove('is-tap');rows[2].classList.add('is-done')});
  // 3. привычка добирает серию
  at(t+=1300,()=>rows[4].classList.add('is-tap'));
  at(t+=220,()=>{rows[4].classList.remove('is-tap');rows[4].classList.add('is-done');hd.className='on';const s=rows[4].querySelector('.pd-hdots');s.classList.add('is-pop')});
  // 4. чипы: только дела, только события, только привычки, снова весь день
  at(t+=1500,()=>pick('t'));at(t+=1500,()=>pick('e'));at(t+=1500,()=>pick('h'));at(t+=1500,()=>pick('all'));
  at(t+=2200,run)};
 run();return root}
let siteContent=null;
function applySiteContent(c){
 siteContent=c;const p=c.profile;window.SPM_GUESTS=c.guests||null;dispatchEvent(new Event('spm-guests'));
 $('.bio h1').textContent=p.name;$('.bio>p').textContent=p.description;$('.bio>p').classList.add('cms-lines');
 $('#name-history ul').replaceChildren(...p.aliases.map(n=>el('li',n)));$('.level').textContent=p.level;
 $('.avatar').hidden=!p.avatar;if(p.avatar)$('.avatar').src=p.avatar;$('.badge-love').hidden=!p.logo;if(p.logo)$('.badge-love').src=p.logo;$('.badge b').textContent=p.badgeTitle;$('.badge small').textContent=p.badgeText;
 if(p.favicon)document.querySelectorAll('link[rel*=icon]').forEach(icon=>{icon.href=p.favicon;icon.removeAttribute('sizes');icon.removeAttribute('type')});
 const phrase=$('.personal-description');phrase.textContent=c.quote||'';
 $('.profile-presence')?.remove();const presence=c.presence||{state:'playing',title:c.playing?'Сейчас в игре':'',line:c.playing||''};$('.sidebar>h2').textContent=presence.title;$('.sidebar>h2').className='presence-'+presence.state;$('.playing').textContent=presence.line;
 
 const friends=$('.friends');friends.replaceChildren();for(const f of c.friends){const row=el('div','','person '+f.state),body=el('div'),ava=el('i');if(f.avatar){const img=el('img');img.src=f.avatar;img.alt='';img.loading='lazy';ava.append(img)}const sm=el('small',f.status);sm.title=f.status;body.append(el('b',f.name),sm);row.append(ava,body);if(f.card){row._f=f;row.classList.add('has-card');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-expanded','false');row.setAttribute('aria-label',f.name+(typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'?' — profile':' — профиль'))}friends.append(row)}$('.sidebar h3 span').textContent=c.friends.length;
 catalogData.splice(0,catalogData.length,...c.projects);renderCmsCatalog();
 {const m=location.hash.match(/^#app\/([a-z0-9-]+)$/);if(m)renderAppPage(m[1])}
 const showcase=$('#cms-projects');showcase.replaceChildren();const shown=c.projects.filter(p=>p.kind!=='game');
 const openProject=openProjectWindow;
 const image=(src,cls)=>{const img=el('img','',cls);img.src=src;img.alt='';img.loading='lazy';return img};
 const grid=el('div','','project-grid');const mark=(p,cls)=>p.icon?image(p.icon,cls):el('span',(p.name.trim()[0]||'?').toUpperCase(),cls+' symbol-empty');
 const fitRows=(sizes,cols=3,maxRows=3)=>{let rows=0,pos=0,n=0;for(const size of sizes){const span=Math.min(size,cols);if(pos+span>cols){rows++;pos=0}if(rows>=maxRows)break;n++;pos+=span;if(pos===cols){rows++;pos=0}}return {n,rows:rows+(pos?1:0)}};
 const sizeOf=p=>[1,2,3].includes(Number(p.size))?Number(p.size):1;const cards=shown.slice(0,fitRows(shown.map(sizeOf)).n).map(p=>{const size=sizeOf(p),b=el('button','','pcard');b.type='button';b.dataset.size=size;b.onclick=()=>openProject(p);b.setAttribute('aria-label','Открыть «'+p.name+'»');
  const text=el('div','','pcard-text');if(p.status){const st=p.status.toLowerCase(),tone=/google|скоро|вышл|доступ|релиз/.test(st)?'soon':/концепт|идея/.test(st)?'idea':'dev';b.append(el('span',p.status,'pcard-status '+tone))}text.append(mark(p,'pcard-icon'),el('h3',p.name),el('p',p.description,'pcard-desc'),el('span','Открыть →','pcard-open'));b.append(text);
  const shots=[p.shot,p.shot2].filter(Boolean);if(shots.length){const fan=el('span','','pcard-shots');fan.setAttribute('aria-hidden','true');for(const src of shots)fan.append(image(src,''));b.append(fan)}return b});
 // Карточка занимает столько клеток, сколько выбрано; если ряд не добран, последняя в нём растягивается до конца.
 const arrange=()=>{const cols=matchMedia('(max-width:760px)').matches?2:3;let pos=0;const spans=cards.map(b=>Math.min(Number(b.dataset.size),cols));
  spans.forEach((span,i)=>{if(pos&&pos+span>cols){spans[i-1]+=cols-pos;pos=0}pos=(pos+span)%cols});if(pos&&spans.length)spans[spans.length-1]+=cols-pos;
  cards.forEach((b,i)=>{b.className='pcard span-'+spans[i]+(cols===2?' is-phone':'')})};
 arrange();grid.append(...cards);window.__arrangeShowcase=arrange;
 showcase.append(grid);


 let frame=$('.cms-avatar-frame');if(!frame){frame=image('','cms-avatar-frame');$('.avatar-slot').append(frame)}frame.hidden=!c.appearance.frame;if(c.appearance.frame)frame.src=c.appearance.frame;
 let shade=$('.cms-shade');if(!shade){shade=el('div','','cms-shade');$('.scene').append(shade)}shade.style.opacity=String(c.appearance.shade/100);
 // Ночная изба: под каждое число рядов витрины свой фон — где карточек меньше, внизу видно больше обстановки.
 const NIGHT=['assets/izba-night1-9eb7326466.webp','assets/izba-night2-0c2d2c66da.webp','assets/izba-night3-1856bca17c.webp'],rows=c.visibility?.projects===false?1:Math.min(3,Math.max(1,fitRows(shown.map(sizeOf)).rows));
 let bg=c.appearance.background||NIGHT[0];if(NIGHT.includes(bg))bg=NIGHT[rows-1];const pic=$('.profile-image-bg');if(pic.getAttribute('src')!==bg)pic.src=bg;$('.scene').classList.toggle('is-izba',NIGHT.includes(bg));window.__placeComments?.();
 const visible=c.visibility||{};for(const [key,selector] of Object.entries({profile:'.profile-header',quote:'.personal-description',playing:'.sidebar>.playing',badge:'.badge',projects:'#profile-projects',friends:'.friends'})){const node=$(selector);if(node)node.hidden=visible[key]===false||(key==='quote'&&!c.quote)}
 $('.sidebar>h2').hidden=visible.playing===false||!presence.title;$('.sidebar>.playing').hidden=visible.playing===false||!presence.line;$('.sidebar>h3').hidden=visible.friends===false||!c.friends.length;
}
// Окно проекта: своё (Причал, Дальше) или страница как в магазине Steam.
const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
const projectSlug=p=>p.slug||'app';
// Своё окно (Причал, Дальше) открывается поверх, остальные проекты — отдельной страницей как в магазине Steam.
function openProjectWindow(p){location.hash='#app/'+projectSlug(p)}  // у каждой диковины — своя страница в духе магазина Steam, как у «Хоррора»
function renderAppPage(slug){const p=(siteContent?.projects||[]).find(x=>projectSlug(x)===slug);if(!siteContent)return;if(!p){location.replace('#projects');return}
 const w=$('[data-screen="app"]'),img=(src,cls)=>{const i=el('img','',cls);i.src=src;i.alt='';i.loading='lazy';return i};
 document.title=p.name+' · Zakhar Garmash';w.querySelector('.sw-crumb-kind').textContent=p.kind==='game'?'Игры':'Приложения';
 // «Диковины»/«Забавы» в хлебных крошках ведут в Рукоблудие с этим же фильтром
 w.querySelector('.sw-crumb-kind').onclick=()=>{const k=p.kind==='game'?'game':'app';setTimeout(()=>document.querySelector('.catalog-tabs [data-filter="'+k+'"]')?.click(),0)};w.querySelector('.sw-crumb-name').textContent=p.name;w.querySelector('.sw-title').textContent=p.name;
 const shots=[p.shot,p.shot2,p.shot3,p.shot4,p.shotLeft,p.shotRight].filter((x,i,a)=>x&&a.indexOf(x)===i),stage=w.querySelector('.sw-stage'),thumbs=w.querySelector('.sw-thumbs');
 // приложение для телефона: высокие экраны лентой (как в Google Play и App Store), у игр — широкий кадр и миниатюры, как в Стиме
 const demo=p.page==='plait';stage.classList.toggle('is-strip',!demo&&p.kind!=='game'&&shots.length>0);stage.classList.toggle('is-demo',demo);
 if(demo){thumbs.hidden=true;stage.replaceChildren(plaitDemo(SITE_LANG==='en'))}
 else if(p.kind!=='game'&&shots.length){thumbs.hidden=true;const row=el('div','','sw-strip');row.tabIndex=0;row.setAttribute('role','region');row.setAttribute('aria-label','Скриншоты');shots.forEach((src,i)=>{const im=img(src,'sw-strip-shot');im.alt='Экран '+(i+1)+' из '+shots.length;im.loading='lazy';row.append(im)});
  const nav=(d,label)=>{const b=el('button',d<0?'‹':'›','sw-strip-nav '+(d<0?'is-prev':'is-next'));b.type='button';b.setAttribute('aria-label',label);b.onclick=()=>row.scrollBy({left:d*row.clientWidth*.8,behavior:'smooth'});return b};
  const prev=nav(-1,'Предыдущие экраны'),next=nav(1,'Следующие экраны');
  const upd=()=>{const over=row.scrollWidth>row.clientWidth+2;row.classList.toggle('is-over',over);prev.hidden=!over||row.scrollLeft<4;next.hidden=!over||row.scrollLeft>row.scrollWidth-row.clientWidth-4};
  row.addEventListener('scroll',upd,{passive:true});if(stage._upd)removeEventListener('resize',stage._upd);stage._upd=upd;addEventListener('resize',upd);row.querySelectorAll('img').forEach(im=>im.addEventListener('load',upd));
  row.classList.toggle('is-fit',shots.length<=3);row.style.setProperty('--n',shots.length);stage.replaceChildren(row,prev,next);requestAnimationFrame(upd)}
 else{const show=i=>{stage.replaceChildren(img(shots[i],'sw-shot'));thumbs.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('is-on',i===j))};
 thumbs.replaceChildren(...shots.map((src,i)=>{const b=el('button','','sw-thumb');b.type='button';b.setAttribute('aria-label','Скриншот '+(i+1));b.append(img(src,''));b.onclick=()=>show(i);return b}));
 thumbs.hidden=shots.length<2;if(shots.length)show(0);else stage.replaceChildren(p.icon?img(p.icon,'sw-stage-icon'):el('span',(p.name.trim()[0]||'?').toUpperCase(),'sw-stage-letter'),el('span','Скриншоты появятся позже','sw-stage-note'))}
 const icon=w.querySelector('.sw-icon'),noIcon=w.querySelector('.sw-icon-empty');icon.hidden=!p.icon;noIcon.hidden=!!p.icon;if(p.icon)icon.src=p.icon;else noIcon.textContent=(p.name.trim()[0]||'?').toUpperCase();
 w.querySelector('.sw-capsule-name').textContent=p.name;
 // обложка капсулы, как в Стиме: своя картинка (p.capsule), у Причала — причал с рыбаком; без неё — значок и название
 const cap=w.querySelector('.sw-capsule'),art=p.capsule||({prichal:'assets/capsule-prichal-a03c6ec95b.png'})[p.page]||'';cap.classList.toggle('has-art',!!art);cap.style.backgroundImage=art?'url('+art+')':'';w.querySelector('.sw-desc').textContent=p.description||'';
 const reviews=lines(p.reviews).map(r=>{const bad=r.startsWith('-'),t=r.replace(/^[-+]\s*/,''),i=t.indexOf(':');return {bad,who:i>0?t.slice(0,i).trim():'Гость',text:i>0?t.slice(i+1).trim():t}});
 w.querySelector('.sw-row-reviews').hidden=!reviews.length;const good=reviews.filter(r=>!r.bad).length;const share=reviews.length?good/reviews.length:0,mood=share>=.8?['Очень положительные','good']:share>=.6?['В основном положительные','good']:share>=.4?['Смешанные','mixed']:['Крайне тревожные','bad'];const rc=w.querySelector('.sw-reviews-count');rc.textContent=reviews.length?mood[0]+' ('+reviews.length+')':'';rc.className='sw-reviews-count is-'+mood[1];
 w.querySelector('.sw-row-release').hidden=!p.release&&!p.status;w.querySelector('.sw-release').textContent=p.release||p.status||'';
 const tags=String(p.tags||'').split(',').map(x=>x.trim()).filter(Boolean);w.querySelector('.sw-tags').hidden=!tags.length;w.querySelector('.sw-tags').replaceChildren(...tags.map(t=>el('span',t,'sw-tag')));
 w.querySelector('.sw-buy-title').textContent='Скачать «'+p.name+'»';const stores=w.querySelector('.sw-stores');stores.replaceChildren();
 const storeLink=(href,label)=>{const a=el('a',label,'sw-store');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
 if(p.gplay)stores.append(storeLink(p.gplay,'Google Play'));if(p.rustore)stores.append(storeLink(p.rustore,'RuStore'));if(p.url&&!p.gplay&&!p.rustore){const a=el('a','Открыть','sw-store');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';stores.append(a)}
 if(!stores.children.length)stores.append(el('span','Google Play — скоро','sw-store is-soon'));
 // пока приложения нет в магазине — ранний доступ, как в Стиме; вышло — стимовская скидка-шутка −100%
 const out=!!(p.gplay||p.rustore||p.url),en=SITE_LANG==='en';const ea=w.querySelector('.sw-ea');ea.hidden=out;
 if(!out){const t=w.querySelector('.sw-ea-text');const build=({prichal:en?'is still being built: planks laid, piles driven.':'ещё строится: доски кладут, сваи вбивают.',dalshe:en?'is still learning its words.':'ещё сам учит слова.',plait:en?'is still being braided: three strands, almost one.':'ещё заплетается: три пряди почти в одну.'})[p.page]||(en?'is still being built.':'ещё в трудах.');
  const a=el('a',en?"master's notes":'Записках мастера');a.href='#blog';t.replaceChildren('«'+p.name+'» '+build+(en?' What is ready and what is coming — in the ':' Что уже готово и что будет — в '),a,'.')}
 w.querySelector('.sw-disc').hidden=!out;w.querySelector('.sw-old').hidden=!out;w.querySelector('.sw-buy-sub').hidden=!out;
 w.querySelector('.sw-about-text').replaceChildren(...lines(p.about||p.description).map(t=>el('p',t)));w.querySelector('.sw-features').replaceChildren(...lines(p.features).map(t=>el('li',t)));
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
 w.querySelector('.sw-more').replaceChildren(...more.map(x=>{const b=el('button','','sw-more-item');b.type='button';b.append(x.icon?img(x.icon,''):el('span',(x.name.trim()[0]||'?').toUpperCase(),'sw-more-letter'),el('span',x.name));b.onclick=()=>openProjectWindow(x);return b}));
 const traits=String(p.traits||'').split(',').map(x=>x.trim()).filter(Boolean);w.querySelector('.sw-traits-box').hidden=!traits.length;// особенности как в Стиме: строка со значком
 const ICON=[[/фокус|focus/i,'◎'],[/итог|график|summary|chart/i,'▤'],[/рыбак|причал|fisher|pier/i,'⚓'],[/сери|заморозк|streak/i,'✷'],[/виджет|widget/i,'▣'],[/британ|американ|british/i,'⚑'],[/гост|guest|игра|game/i,'☗'],[/достижен|achiev/i,'★'],[/интернет|offline|internet/i,'☾']];
 w.querySelector('.sw-traits').replaceChildren(...traits.map(t=>{const li=el('li');li.append(el('i',(ICON.find(([r])=>r.test(t))||[0,'✦'])[1]),el('span',t));return li}));
 // языки таблицей: «Русский|1|0» — интерфейс, озвучка
 const langs=lines(SITE_LANG==='en'&&p.languages_en?p.languages_en:p.languages).map(l=>l.split('|').map(x=>x.trim()));w.querySelector('.sw-langs-box').hidden=!langs.length;
 w.querySelector('.sw-langs tbody').replaceChildren(...langs.map(([n,ui,au])=>{const tr=el('tr');tr.append(el('td',n),el('td',ui==='1'?'✔':'—'),el('td',au==='1'?'✔':'—'));return tr}));
 const docs=[[p.privacy,'Политика конфиденциальности'],[p.terms,'Условия использования']].filter(d=>d[0]);w.querySelector('.sw-docs-box').hidden=!docs.length;
 w.querySelector('.sw-docs').replaceChildren(...docs.map(([href,label])=>{const a=el('a',label,'sw-doc');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}));
 w.querySelector('.sw-side').hidden=!traits.length&&!docs.length&&!more.length&&!specs.length}
window.__renderApp=renderAppPage;
function renderCmsCatalog(filter='all'){
 const catalog=$('#catalog');catalog.replaceChildren();for(const p of catalogData.filter(p=>filter==='all'||p.kind===filter)){const row=el('article','','catalog-item'),icon=el('span','','catalog-icon');if(p.icon){const img=el('img');img.src=p.icon;img.alt='';img.loading='lazy';icon.append(img)}const body=el('div');body.append(el('h3',p.name),el('p',p.description),el('span',p.kind==='game'?'Игра':'Приложение','tag'),el('span',p.status,'tag'));row.append(icon,body);row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-label','Открыть «'+p.name+'»');row.onclick=()=>openProjectWindow(p);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProjectWindow(p)}};catalog.append(row)}
}
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));renderCmsCatalog(button.dataset.filter)});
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
if(!previewMode)refreshSiteContent().catch(error=>{$('#cms-projects').textContent='Не удалось загрузить настройки сайта. Обновите страницу.';console.error(error.message)});
if(!previewMode)adminFromHash();
matchMedia('(max-width:760px)').addEventListener('change',()=>window.__arrangeShowcase&&window.__arrangeShowcase());
