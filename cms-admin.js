(()=>{
// Управление сайтом: разделы слева, правки копятся и сохраняются кнопкой внизу.
let settings,dirty=false,editorBusy=false,current=sessionStorage.getItem('adm-pane')||'quote';
const host=$('#cms-admin'),nav=$('#adm-nav');
const packaged=['assets/drawing-girl-52c9e0e042.webp','assets/profile-photo-b41eb04ad6.webp','assets/logo-love-80-53c31664e9.webp','assets/photo-logo-32-565ae3de25.png','assets/profile-frame-0c5700ea3d.webp','assets/prichal-home-b9b5369ff4.webp','assets/dalshe-home-9230f7e7e8.webp','assets/dalshe-card-6c9b6849e1.webp','assets/dalshe-courses-8d5d1b0135.webp','assets/dalshe-icon-292b76f986.webp','assets/prichal-stats-3b77b49762.webp','assets/prichal-focus-bf882e1e0f.webp',...['again','done','slow','next','pier','savings','lock','guest','word','phone','coffee','badge'].map(n=>'assets/'+n+'.png')];
const ICONS={pages:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',guests:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="14.5" cy="12" r="1"/><circle cx="12" cy="7" r="1.6"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',bg:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/>',quote:'<path d="M5 7h5v5H7c0 2 1 3 3 4M14 7h5v5h-3c0 2 1 3 3 4"/>',status:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',friends:'<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M15 15.5c2.5 0 4.5 1.5 5.5 4.5"/>',ach:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>',proj:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-8 7"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',blog:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',comments:'<path d="M4 5h16v11H9l-5 4z"/>'};
const svgNS='http://www.w3.org/2000/svg';
function icon(name,size=18){const s=document.createElementNS(svgNS,'svg');s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');const tmp=new DOMParser().parseFromString('<svg xmlns="'+svgNS+'">'+ICONS[name]+'</svg>','image/svg+xml').documentElement;s.append(...tmp.childNodes);return s}
const button=(text,cls,onClick)=>{const b=el('button',text,cls);b.type='button';if(onClick)b.onclick=onClick;return b};

function changed(){dirty=true;syncBar()}
function syncBar(text){const state=$('#cms-state');state.textContent=text||(dirty?'Есть несохранённые изменения':'Изменений нет');state.classList.toggle('is-dirty',dirty);for(const id of ['#adm-save','#adm-cancel'])$(id).disabled=!dirty||editorBusy}

// ---------- поля ----------
let fieldIndex=0;
// Тексты сайта на английском: тот же редактор, поля «_en». Пустое поле — на сайте показывается русский текст.
let editLang='ru';const TR=new Set(['btn','cap','description','badgeTitle','badgeText','name','status','statuses','quotes','playing','nightLines','morningLines','tags','about','features','specs','reviews','release','traits']);
function field(parent,obj,key,label,type='text',options){const en=editLang==='en'&&TR.has(key)&&!options&&type!=='number'&&obj!==settings.content.profile||editLang==='en'&&obj===settings.content.profile&&['description','badgeTitle','badgeText'].includes(key);const ruKey=key;if(en)key=key+'_en';
 const wrap=el('label','','adm-field'+(en?' is-en':'')),id='adm-f'+fieldIndex++;wrap.append(el('span',en?label+' · English':label,'adm-label'));let control;
 if(options){control=el('select');for(const [value,name] of options){const o=el('option',name);o.value=value;control.append(o)}}
 else{control=el(type==='textarea'?'textarea':'input');if(type!=='textarea')control.type=type;if(type==='number'){control.min=0;control.max=99999;control.inputMode='numeric'}}
 control.id=id;wrap.htmlFor=id;control.value=obj[key]??'';if(en)control.placeholder=obj[ruKey]||'';control.oninput=()=>{obj[key]=type==='number'?Number(control.value):control.value;changed()};wrap.append(control);parent.append(wrap);return control}
// Поля страницы «как в Steam». Пустые разделы на сайте не показываются.
function storeFields(side,pr,cardShots){const box=el('div','','adm-store');box.append(el('h4','Страница как в Steam','adm-store-title'),el('p','Что не заполнено — на странице не появится.','adm-hint'));side.append(box);
 const hint=(control,text)=>{control.closest('label').append(el('small',text,'adm-hint'));return control};
 hint(field(box,pr,'gplay','Ссылка на Google Play (https://)','url'),'Пока пусто — на странице будет «Google Play — скоро».');
 field(box,pr,'rustore','Ссылка на RuStore (https://)','url');
 field(box,pr,'privacy','Политика конфиденциальности (https://)','url');field(box,pr,'terms','Условия использования (https://)','url');
 hint(limit(field(box,pr,'release','Дата выхода'),30,true),'Например: 12 марта 2027. Пусто — покажем статус.');
 hint(limit(field(box,pr,'tags','Метки'),120,true),'Через запятую: Хоррор, Напоминания, Пиксель-арт. На странице — первые пять.');
 hint(limit(field(box,pr,'traits','Особенности'),160,true),'Через запятую, справа на странице: Виджеты, Работает без интернета, Достижения');
 hint(limit(field(box,pr,'about','Подробно о приложении','textarea'),900,true),'Каждый абзац с новой строки.');
 hint(limit(field(box,pr,'features','Возможности','textarea'),700,true),'Каждая возможность с новой строки.');
 hint(limit(field(box,pr,'specs','Системные требования','textarea'),400,true),'Каждая строка — «Что: значение». Например: Нервы: крепкие');
 hint(limit(field(box,pr,'reviews','Отзывы','textarea'),1500,true),'Каждый отзыв с новой строки — «Имя: текст». Минус в начале — «Не рекомендую».');
 const shotHint='720 × 1600, вертикальный';
 if(cardShots<1)sizeHint(media(box,pr,'shot','Скриншот 1'),'до 360 × 640',shotHint);
 if(cardShots<2)sizeHint(media(box,pr,'shot2','Скриншот 2'),'до 360 × 640',shotHint);
 sizeHint(media(box,pr,'shot3','Скриншот 3'),'до 360 × 640',shotHint);sizeHint(media(box,pr,'shot4','Скриншот 4'),'до 360 × 640',shotHint);
 if(cardShots)box.append(el('small','Скриншоты 1–2 — те же, что на карточке.','adm-hint'))}
function media(parent,obj,key,label,hint){const control=field(parent,obj,key,label,'text',[['','Без изображения'],...settings.media.map(m=>['/api/media/'+m.id,m.name]),...packaged.map(p=>[p,p.split('/').pop()])]);if(hint)control.closest('label').append(el('small',hint,'adm-hint'));return control}
function switchControl(parent,label,get,set){const wrap=el('label','','adm-switch'),box=el('input');box.type='checkbox';box.role='switch';box.checked=get();box.onchange=()=>{set(box.checked);changed()};wrap.append(el('span',label),box,el('i'));parent.append(wrap);return box}
function visibility(parent,key,label='Показывать на сайте'){const c=settings.content;c.visibility||={};return switchControl(parent,label,()=>c.visibility[key]!==false,v=>{c.visibility[key]=v})}
function segmented(parent,items,active,onPick,label){const wrap=el('div','','adm-seg');wrap.setAttribute('role','radiogroup');if(label)wrap.setAttribute('aria-label',label);const draw=value=>{wrap.replaceChildren();for(const [v,text,dot] of items){const b=button('',v===value?'is-on':'',()=>{onPick(v);draw(v)});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v===value));if(dot){const d=el('i','','adm-dot '+dot);b.append(d)}b.append(document.createTextNode(text));wrap.append(b)}};draw(active);parent.append(wrap);return wrap}
function stepper(parent,obj,key,label,min,max,suffix){const wrap=el('div','','adm-stepper');wrap.append(el('span',label,'adm-label'));const box=el('div','','adm-step'),value=el('output',String(obj[key]));const set=v=>{obj[key]=Math.max(min,Math.min(max,v));value.value=String(obj[key]);changed()};const minus=button('−','',()=>set(obj[key]-1)),plus=button('+','',()=>set(obj[key]+1));minus.setAttribute('aria-label','Меньше');plus.setAttribute('aria-label','Больше');box.append(minus,value,plus);wrap.append(box);if(suffix)wrap.append(el('span',suffix,'adm-hint'));parent.append(wrap)}

// подсказка с размерами и счётчик знаков
function sizeHint(control,onSite,upload){const h=el('small','','adm-hint adm-size');h.append('На сайте ',el('b',onSite),' · загружай ',el('b',upload));control.closest('label').append(h)}
/* размеры рисунков всегда берутся из самого файла перед сохранением: по ним сайт ставит рисунок ровно и знает, горизонтальный он или вертикальный */
async function drawingUpload(d,blob,name,w,h){const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob)});const result=await api('/admin/media','POST',{name,mime:blob.type,data});settings.media.unshift({id:result.id,name,mime:blob.type});d.src='/api/media/'+result.id;d.w=w;d.h=h;changed()}
async function drawingSizes(c){for(const d of c.drawings||[]){if(!d.src)continue;try{const i=new Image();i.src=d.src;await i.decode();if(i.naturalWidth&&i.naturalHeight){d.w=i.naturalWidth;d.h=i.naturalHeight}}catch{}}}
function limit(control,max,hard){if(hard)control.maxLength=max;const label=control.closest('label').querySelector('.adm-label'),count=el('em','','adm-count');label.append(count);const sync=()=>{const n=[...control.value].length;count.textContent=n+' / '+max;count.classList.toggle('is-over',n>max)};control.addEventListener('input',sync);sync();return control}
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<10||h>=20)?b:c};

// ---------- перетаскивание (мышь, палец, Alt+стрелки) ----------
function sortable(list,items,redraw){let drag=null;
 list.addEventListener('pointerdown',event=>{const handle=event.target.closest('.adm-handle');if(!handle||event.button>0)return;const row=handle.closest('[data-index]');event.preventDefault();drag={row,from:Number(row.dataset.index)};row.classList.add('is-dragging');handle.setPointerCapture(event.pointerId)});
 list.addEventListener('pointermove',event=>{if(!drag)return;const siblings=[...list.children].filter(n=>n.dataset.index!==undefined&&n!==drag.row);const after=siblings.find(n=>{const r=n.getBoundingClientRect();return event.clientY<r.top+r.height/2});list.insertBefore(drag.row,after||list.querySelector('.adm-add'))});
 const finish=()=>{if(!drag)return;drag.row.classList.remove('is-dragging');const to=[...list.children].filter(n=>n.dataset.index!==undefined).indexOf(drag.row);const from=drag.from;drag=null;if(to!==from&&to>=0){const [moved]=items.splice(from,1);items.splice(to,0,moved);changed()}redraw()};
 list.addEventListener('pointerup',finish);list.addEventListener('pointercancel',finish);
 list.addEventListener('keydown',event=>{if(!event.altKey||!['ArrowUp','ArrowDown'].includes(event.key))return;const row=event.target.closest('[data-index]');if(!row)return;event.preventDefault();const i=Number(row.dataset.index),j=i+(event.key==='ArrowUp'?-1:1);if(j<0||j>=items.length)return;[items[i],items[j]]=[items[j],items[i]];changed();redraw();list.querySelector('[data-index="'+j+'"] input, [data-index="'+j+'"] .adm-acc-head')?.focus()})}
const handle=()=>{const h=el('span','','adm-handle');h.title='Перетащить (или Alt+↑/↓)';h.setAttribute('aria-hidden','true');return h};

// ---------- список строк: каждая фраза — своя строка ----------
const FIT={statuses:32,statuses_en:32,playing:48,playing_en:48};// столько знаков влезает в строку на главной
function rowList(parent,obj,key,addLabel,placeholder,max=100){const list=el('div','','adm-rows'+(editLang==='en'&&TR.has(key)?' is-en':''));parent.append(list);let ru=null;if(editLang==='en'&&TR.has(key)){ru=obj[key]||[];key=key+'_en';obj[key]||=[];if(!obj[key].length)obj[key]=ru.map(()=>'')}
 const draw=(focusIndex)=>{list.replaceChildren();obj[key].forEach((value,index)=>{const row=el('div','','adm-row');row.dataset.index=index;const input=el('input');input.value=value;input.placeholder=ru?(ru[index]||placeholder):placeholder;input.setAttribute('aria-label',placeholder+' '+(index+1));input.maxLength=2000;const lim=FIT[key],warn=()=>{const long=lim&&input.value.length>lim;input.classList.toggle('is-long',!!long);input.title=long?'Длинно: на главной не влезет в отведённые строки — оставь до '+lim+' знаков':''};warn();input.oninput=()=>{obj[key][index]=input.value;warn();changed()};input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();if(obj[key].length>=max)return;obj[key].splice(index+1,0,'');changed();draw(index+1)}else if(event.key==='Backspace'&&!input.value&&obj[key].length>1){event.preventDefault();obj[key].splice(index,1);changed();draw(Math.max(0,index-1))}};
   const remove=button('✕','adm-x',()=>{obj[key].splice(index,1);changed();draw()});remove.setAttribute('aria-label','Удалить строку '+(index+1));row.append(handle(),input,remove);list.append(row)});
  const add=button('+ '+addLabel,'adm-add',()=>{if(obj[key].length>=max){toast('Предел: '+max);return}obj[key].push('');changed();draw(obj[key].length-1)});list.append(add);
  if(focusIndex!==undefined)list.querySelector('[data-index="'+focusIndex+'"] input')?.focus()};
 sortable(list,obj[key],()=>draw());draw();return list}

// ---------- раскрывающийся список карточек ----------
function accordion(parent,items,{head,body,create,addLabel,max=60,afterDraw}){const list=el('div','','adm-rows');parent.append(list);const open=new Set();
 const draw=()=>{list.replaceChildren();items.forEach((item,index)=>{const box=el('div','','adm-acc'+(open.has(item)?' is-open':''));box.dataset.index=index;
   const top=el('div','','adm-acc-top'),toggle=button('','adm-acc-head');toggle.setAttribute('aria-expanded',String(open.has(item)));head(toggle,item,index);toggle.append(el('span','⌄','adm-chev'));toggle.onclick=()=>{open.has(item)?open.delete(item):open.add(item);draw()};top.append(handle(),toggle);box.append(top);
   if(open.has(item)){const inner=el('div','','adm-acc-body');body(inner,item,index,()=>draw());const remove=button('Удалить','adm-danger',()=>{if(!confirm('Удалить «'+(item.name||'без названия')+'»?'))return;items.splice(index,1);open.delete(item);changed();draw()});inner.append(remove);box.append(inner)}
   list.append(box)});
  const add=button('+ '+addLabel,'adm-add',()=>{if(items.length>=max){toast('Предел: '+max);return}const item=create();items.push(item);open.add(item);changed();draw()});list.append(add);afterDraw&&afterDraw()};
 sortable(list,items,draw);draw.open=item=>{open.add(item);draw();list.children[items.indexOf(item)]?.scrollIntoView({behavior:'smooth',block:'start'})};draw();return draw}

// ---------- разделы ----------
function pane(key,title,sub,visKey){const section=el('section','','adm-pane');section.dataset.pane=key;section.hidden=true;const top=el('div','','adm-pane-head'),text=el('div');text.append(el('h3',title),el('p',sub,'adm-sub'));top.append(text);if(visKey)visibility(top,visKey);section.append(top);host.append(section);return section}
const SECTIONS=[['profile','Профиль'],['bg','Фон'],['quote','Фразы'],['status','Статус'],['friends','Друзья'],['guests','Гости'],['ach','Достижения'],['proj','Витрина'],['pages','Страницы проектов'],['draw','Рисунки'],['img','Картинки'],['hist','История'],['blog','Блог'],['comments','Комментарии']];
function counts(){const c=settings.content;return {quote:c.quotes.length,status:c.playing.length+c.nightLines.length+c.morningLines.length,friends:c.friends.items.length,ach:c.achievements.length,proj:c.projects.filter(x=>x.home).length,pages:c.projects.length,draw:(c.drawings||[]).length,img:settings.media.length}}
function drawNav(){nav.replaceChildren();const langBox=el('div','','adm-lang');langBox.append(el('span','Тексты сайта','adm-label'));segmented(langBox,[['ru','Русский'],['en','English']],editLang,v=>{if(v===editLang)return;editLang=v;render()},'Язык текстов сайта');nav.append(langBox);const n=counts();for(const [key,title] of SECTIONS){if(key==='blog')nav.append(el('span','','adm-nav-sep'));const b=button('','adm-nav-item'+(key===current?' is-on':''),()=>show(key));b.setAttribute('aria-current',key===current?'page':'false');b.append(icon(key),el('span',title));if(n[key]!==undefined)b.append(el('small',String(n[key])));nav.append(b)}}
function show(key){current=key;sessionStorage.setItem('adm-pane',key);for(const p of $('#admin-workspace').querySelectorAll('.adm-pane'))p.hidden=p.dataset.pane!==key;drawNav();$('.adm-main').scrollTop=0;$('#adm-savebar').hidden=['blog','comments','support'].includes(key);if(key==='proj')window.__admTilesDraw?.();if(key==='pages')window.__admPagesDraw?.()}

function render(){host.replaceChildren();fieldIndex=0;const c=settings.content,p=c.profile;c.visibility||={};
 c.nightLines||=[];c.morningLines||=[];c.layout||={enabled:false,columns:3,rowHeight:146,gap:12};c.projects.forEach((project,i)=>{project.width??=i?1:3;project.height??=i?146:204;project.page??=''});

 // Профиль
 const profile=pane('profile','Профиль','Шапка профиля: фото, имя, описание, уровень и значок.');
 const vis=el('div','','adm-switches');visibility(vis,'profile','Шапка профиля');visibility(vis,'badge','Значок под уровнем');profile.append(vis);
 const pg=el('div','','adm-grid');profile.append(pg);limit(field(pg,p,'name','Ник'),24);field(pg,p,'level','Уровень','number');
 const desc=el('div','','adm-wide');profile.append(desc);field(desc,p,'description','Описание под ником','textarea');
 const nums=el('div','','adm-grid adm-grid-4');profile.append(nums);for(const [k,l] of [['apps','Приложений'],['games','Игр'],['badges','Достижений'],['returns','Возвратов']])field(nums,p,k,l,'number');
 const badge=el('div','','adm-grid');profile.append(badge);limit(field(badge,p,'badgeTitle','Название значка'),28);limit(field(badge,p,'badgeText','Подпись значка'),40);
 const pics=el('div','','adm-grid');profile.append(pics);sizeHint(media(pics,p,'avatar','Фото'),'166 × 166, на телефоне 80 × 80','512 × 512, квадрат');sizeHint(media(pics,p,'logo','Картинка значка под уровнем'),'44 × 44','256 × 256, квадрат');sizeHint(media(pics,p,'favicon','Иконка вкладки'),'32 × 32','256 × 256, простой рисунок');
 profile.append(el('h4','Другие имена','adm-h4'));rowList(profile,p,'aliases','Добавить имя','Имя',20);

 // Фон
 const bg=pane('bg','Фон','Картинка за профилем и затемнение.');const bgrid=el('div','','adm-grid');bg.append(bgrid);
 field(bgrid,c.appearance,'background','Фон','text',[['assets/izba-night1-0616ab1619.webp','Изба ночью (сама подстраивается под число рядов витрины)'],...settings.media.map(m=>['/api/media/'+m.id,m.name+' (загруженная)'])]);field(bgrid,c.appearance,'shade','Затемнение, 0–80','number');sizeHint(media(bgrid,c.appearance,'frame','Рамка поверх фото'),'166 × 166 поверх фото','1024 × 1024, прозрачная середина');

 // Фразы
 const quote=pane('quote','Фразы','Под профилем. При каждом заходе показывается одна случайная.','quote');rowList(quote,c,'quotes','Добавить фразу','Фраза');
 quote.append(el('p','Enter — новая строка, Backspace в пустой строке — удалить, Alt+↑/↓ — переставить.','adm-hint'));

 // Статус
 const status=pane('status','Статус','Справа на профиле. Зависит от московского времени.','playing');let slot='playing';const lists=el('div');
 const preview=el('div','','adm-preview');const lines={playing:['Сейчас в игре','playing'],nightLines:['Сейчас в сети','online'],morningLines:['Сейчас не в сети','offline']};
 const drawStatus=()=>{lists.replaceChildren();const [title,tone]=lines[slot];preview.className='adm-preview '+tone;preview.replaceChildren(el('small','Так это видно на сайте'),el('b',title),el('span',c[slot].find(v=>v.trim())||'—'));rowList(lists,c,slot,slot==='playing'?'Добавить игру':'Добавить строку',slot==='playing'?'Игра':'Подпись')};
 segmented(status,[['playing','Днём · 12–24','playing'],['nightLines','Ночью · 0–6','online'],['morningLines','Утром · 6–12','offline']],slot,v=>{slot=v;drawStatus()},'Время суток');status.append(preview,lists);drawStatus();

 // Друзья
 const friends=pane('friends','Друзья','Справа на профиле. Каждый заход — случайные друзья и статусы.','friends');stepper(friends,c.friends,'count','Показывать по',1,15,'из '+c.friends.items.length);
 const stateNames=[['online','В сети','online'],['playing','В игре','playing'],['offline','Не в сети','offline']];
 accordion(friends,c.friends.items,{addLabel:'Добавить персонажа',max:40,create:()=>({name:'',state:'online',statuses:['']}),
  head:(h,f)=>{const av=el('i','','adm-ava '+f.state);if(f.avatar){const im=el('img');im.src=f.avatar;im.alt='';av.append(im)}h.append(av,el('span',f.name||'Новый персонаж','adm-acc-title '+f.state),el('small',f.statuses.filter(s=>s.trim()).length+' стат.','adm-meta'))},
  body:(b,f,i,redraw)=>{const g=el('div','','adm-grid');b.append(g);const name=field(g,f,'name','Имя');name.addEventListener('change',redraw);const sw=el('div','','adm-field');sw.append(el('span','Цвет статуса','adm-label'));segmented(sw,stateNames,f.state,v=>{f.state=v;changed();redraw()},'Цвет статуса');g.append(sw);const ava=field(g,f,'avatar','Аватар','text',[['','Без аватара'],...[["assets/ava-long-b64a4d27f9.png", "Гость: Длинный"], ["assets/ava-cloak-78a71604d4.png", "Гость: Гардеробщица"], ["assets/ava-post-4cecf5f714.png", "Гость: Почтальон"], ["assets/ava-listener-3bc5685e5e.png", "Гость: Слушатель"], ["assets/ava-quartal-9f4ee00b2c.png", "Гость: Квартальный"], ["assets/ava-salesman-cb89109066.png", "Гость: Коммивояжёр"], ["assets/ava-guide-e979f7d79b.png", "Гость: Экскурсовод"], ["assets/ava-jug-554fb56f21.png", "Гость: Бледный"], ["assets/ava-qu-0ac0fc8b68.png", "Гость: Ку"], ["assets/ava-uriel-c8a861ac1e.png", "Гость: Урил"], ["assets/ava-curly-fd3641b53b.png", "Гость: Керли"], ["assets/ava-coin-4c33b29d91.png", "Гость: Монетчик"], ["assets/ava-mama-ab934f008b.png", "Гость: Мама"], ["assets/ava-sudya-1679da22d1.png", "Юродивый: Судья"], ["assets/ava-chig-cfc0327406.png", "Юродивый: Чигурчик"], ["assets/ava-dub-dbfaa58bb1.png", "Картинка: Мудрый дуб"], ["assets/ava-kuvshin-e1debc6fcf.png", "Юродивый: Кувшин"], ["assets/ava-puzan-efe83b6bb8.png", "Юродивый: Пузан Моховой"], ["assets/ava-bill-d1e8809e36.png", "Юродивый: Одноглазый зверь"], ["assets/ava-courage-211a230dbd.png", "Юродивый: Трусливый пёс"], ["assets/ava-homelander-ade22cbf83.png", "Юродивый: Отчизнаслав"], ["assets/ava-siren-f4d7ec5661.png", "Юродивый: Сирена"], ["assets/ava-harry-fbffb799b0.png", "Юродивый: Гарри"], ["assets/ava-krol-14db8b39d5.png", "Гость: Крол"]],...settings.media.map(m=>['/api/media/'+m.id,m.name+' (загруженная)'])]);ava.addEventListener('change',redraw);b.append(el('span','Статусы — при каждом заходе выбирается один','adm-label'));rowList(b,f,'statuses','Добавить статус','Статус',10)}});

 // Рисунки: два первых — на главной под «Недавней возней», все — на странице /drawings
 {const dr=c.drawings||(c.drawings=[]);const dp=pane('draw','Рисунки','Сверху — самый новый. На главной: самый новый и предыдущий той же ориентации (горизонтальный или вертикальный — по размеру картинки). Все — на странице «Рисунки». Загрузи файл в «Картинках» (назначение «Рисунок») и выбери здесь.');
  accordion(dp,dr,{addLabel:'Добавить рисунок',max:24,create:()=>({src:'',title:'',title_en:'',cap:'',cap_en:'',tags:'',tags_en:'',date:new Date().toLocaleDateString('sv-SE')}),
   head:(h,d,i)=>{const th=el('i','','adm-ava');if(d.src){const im=el('img');im.src=d.src;im.alt='';th.append(im)}h.append(th,el('span',d.title||('Рисунок '+(i+1)),'adm-acc-title'),el('small','№ '+String(dr.length-i).padStart(2,'0')+(d.date?' · '+d.date:''),'adm-meta'))},
   body:(b,d,i,redraw)=>{const tools=el('div','','adm-draw-tools');const up=el('input');up.type='file';up.accept='image/*';up.className='adm-draw-file';up.id='adm-draw-up-'+i;const upl=el('label','Загрузить рисунок','secondary adm-draw-btn');upl.htmlFor=up.id;const rot=button('Повернуть ↻','secondary adm-draw-btn',async()=>{if(!d.src)return toast('Сначала выбери или загрузи рисунок.');rot.disabled=true;try{const i0=new Image();i0.src=d.src;await i0.decode();const c=document.createElement('canvas');c.width=i0.naturalHeight;c.height=i0.naturalWidth;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(i0,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/webp',.9));await drawingUpload(d,blob,'drawing-rotated.webp',c.width,c.height);redraw();toast('Повёрнуто. Не забудь сохранить.')}catch(e){toast(e.message||'Не удалось повернуть.')}finally{rot.disabled=false}});
    up.onchange=async()=>{const f=up.files[0];if(!f)return;upl.classList.add('is-busy');try{const o=await prepareImage(f,'drawing');await drawingUpload(d,o.blob,f.name.replace(/\.[^.]+$/,'')+'.webp',o.width,o.height);redraw();toast('Загружено. Не забудь сохранить.')}catch(e){toast(e.message)}finally{upl.classList.remove('is-busy');up.value=''}};
    tools.append(up,upl,rot);b.append(tools);const g=el('div','','adm-grid');b.append(g);media(g,d,'src','Файл');field(g,d,editLang==='en'?'title_en':'title','Название');limit(field(g,d,'cap','Подпись','textarea'),140,true);field(g,d,'tags','Теги через запятую');field(g,d,'date','Дата','date')}});
  dp.append(el('p','Перетаскивай, чтобы поменять порядок; номер «№» считается снизу: самый старый — № 01. Пустые поля на сайте просто не показываются.','adm-hint'))}
 // Гости — кто стучится в дверь избы
 {const all=window.SPM_GUEST_LIST||[];const gs=c.guests||(c.guests={order:[],off:[],mode:'random',instant:false});
  gs.order=[...gs.order.filter(k=>all.some(g=>g.key===k)),...all.map(g=>g.key).filter(k=>!gs.order.includes(k))];gs.off=gs.off.filter(k=>all.some(g=>g.key===k));
  const gp=pane('guests','Гости','Кто стучится в дверь избы. Перетащи, чтобы поменять порядок; выключи, чтобы гость не приходил.');
  const sw=el('div','','adm-switches');gp.append(sw);switchControl(sw,'Приходят сразу, без ожидания',()=>!!gs.instant,v=>{gs.instant=v});
  const mode=el('div','','adm-field');mode.append(el('span','Кто приходит','adm-label'));segmented(mode,[['order','По очереди'],['random','Случайно']],gs.mode,v=>{gs.mode=v;changed()},'Кто приходит');gp.append(mode);
  gp.append(el('p','По очереди — каждый новый заход приходит следующий включённый гость, начиная с первого.','adm-hint'));
  const list=el('div','','adm-rows adm-guests');gp.append(list);
  const draw=()=>{list.replaceChildren();gs.order.forEach((k,i)=>{const g=all.find(x=>x.key===k),row=el('div','','adm-row adm-guest'+(gs.off.includes(k)?' is-off':''));row.dataset.index=i;row.append(handle(),el('span',String(i+1),'adm-guest-n'),el('b',g.name,'adm-guest-name'));
   switchControl(row,'',()=>!gs.off.includes(k),v=>{gs.off=v?gs.off.filter(x=>x!==k):[...gs.off,k];row.classList.toggle('is-off',!v)});list.append(row)})};
  sortable(list,gs.order,draw);draw()}

 // Достижения
 const ach=pane('ach','Достижения','Витрина достижений: показываются случайные.','achievements');stepper(ach,c,'achievementCount','Показывать по',1,20,'из '+c.achievements.length);
 accordion(ach,c.achievements,{addLabel:'Добавить достижение',max:60,create:()=>({name:'',joke:'',icon:''}),
  head:(h,a)=>{h.append(el('span',a.name||'Новое достижение','adm-acc-title'),el('small',a.joke||'','adm-meta'))},
  body:(b,a,i,redraw)=>{const g=el('div','','adm-grid');b.append(g);limit(field(g,a,'name','Название'),22).addEventListener('change',redraw);field(g,a,'joke','Шутка при нажатии');sizeHint(media(g,a,'icon','Значок'),'64 × 64, на телефоне 56 × 56','256 × 256, квадрат')}});

 // Проекты: витрина из блоков. Перетаскивай, тяни за правый край, нажми — справа настройки.
 // ---- Витрина на главной: сетка 3×3, плитка w×h. Размеры, при которых другим плиткам не хватит места, выбрать нельзя.
 // Тексты проверяются на настоящем размере плиток (окно 1445×876) сразу на двух языках.
 const TLS={cw:211,rh:169,gap:8},LIM={name:24,description:140,btn:28};
 const SIZES=[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]];
 if(!c.projects.some(x=>x.w)){const {tiles}=homeTiles(c.projects);for(const x of c.projects){const t=tiles.find(t=>t.p===x);x.home=!!t;x.w=t?t.w:1;x.h=t?t.h:1}}
 for(const x of c.projects)x.tile=tileParts(x);
 const loc=(p,lang)=>lang==='en'?{...p,name:p.name_en||p.name,description:p.description_en||p.description,btn:p.btn_en||p.btn}:p;
 const defLabel=(p,lang)=>p.page==='zaperto'?(lang==='en'?'Play it right here':'Сыграйте прямо на сайте'):p.gplay?'Google Play':(lang==='en'?'Learn more':'Подробнее');
 const proj=pane('proj','Витрина на главной','Главная — сетка 3×3. Нажми плитку: справа её размер, из чего она собрана и тексты. Размеры, при которых другим плиткам не хватит места, выбрать нельзя.','projects');proj.classList.add('adm-pane-wide');
 const tlWrap=el('div','','adm-tl'),work=el('div','','adm-tl-work'),side=el('div','','adm-tl-side');tlWrap.append(work,side);proj.append(tlWrap);
 const board=el('div','','adm-tl-board'),meter=el('p','','adm-tl-meter'),tray=el('div','','adm-tl-tray');
 const newProject=()=>{const item={name:'',kind:'app',description:'',status:'Концепт',detail:'',icon:'',color:'',url:'',page:'',visible:true,home:false,w:1,h:1,btn:'',tile:{icon:true,name:true,desc:'auto',btn:false,btnAt:'bottom',media:'auto'},size:1,shot:'',shot2:'',capsule:'',width:1,height:146};c.projects.push(item);item.home=fits(item,1,1);selected=item;changed();show('proj');drawAll();side.querySelector('input')?.focus();if(!item.home)toast('На главной нет свободной клетки — проект пока только в «Проектах». Уменьши другую плитку, чтобы поставить его.')};
 work.append(board,meter,tray,button('+ Новый проект','secondary adm-tl-add',newProject));
 let selected=c.projects.find(x=>x.home)||c.projects[0]||null;
 function fits(pr,w,h){const o=[pr.w,pr.h,pr.home];pr.w=w;pr.h=h;pr.home=true;const ok=!homeTiles(c.projects).over.length;[pr.w,pr.h,pr.home]=o;return ok}
 // что обрезается в отрисованной плитке
 function clipped(t){const vis=n=>n&&n.offsetParent!==null&&getComputedStyle(n).display!=='none',out=[],box=t.getBoundingClientRect(),h3=t.querySelector('h3'),d=t.querySelector('.tl-desc'),b=t.querySelector('.tl-btn');
  if(vis(h3)&&h3.scrollWidth>h3.clientWidth+1)out.push('название');if(vis(d)&&d.scrollHeight>d.clientHeight+1)out.push('описание');
  if(vis(b)&&(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().bottom>box.bottom-1||b.getBoundingClientRect().right>box.right-1))out.push('кнопка');
  if(vis(h3)&&vis(b)&&t.classList.contains('btn-head')&&h3.getBoundingClientRect().right>b.getBoundingClientRect().left&&!out.includes('название'))out.push('название');return out}
 const probe=el('div','','adm-tl-probe');probe.setAttribute('aria-hidden','true');
 function check(pr){document.body.append(probe);probe.replaceChildren();const res={};
  for(const lang of ['ru','en'])for(const [w,h] of SIZES){const holder=el('div');holder.innerHTML=tileMarkup({p:loc(pr,lang),w,h,r:0,c:0},lang,'x');const t=holder.firstChild;t.style.setProperty('width',(w*TLS.cw+(w-1)*TLS.gap)+'px');t.style.setProperty('height',(h*TLS.rh+(h-1)*TLS.gap)+'px');probe.append(t);(res[w+'×'+h]||={})[lang]=t}
  for(const k in res)for(const lang in res[k])res[k][lang]=clipped(res[k][lang]);probe.remove();return res}
 function drawBoard(){const {tiles,used}=homeTiles(c.projects);
  const guides=el('div','','tl-grid rows-3 adm-tl-guides');for(let i=0;i<9;i++)guides.append(el('i'));
  const grid=el('div','','tl-grid rows-3 adm-tl-tiles');grid.innerHTML=tiles.map(t=>tileMarkup({...t,p:loc(t.p,editLang)},editLang,'x')).join('');board.replaceChildren(guides,grid);
  grid.querySelectorAll('.tl').forEach((b,i)=>{const pr=tiles[i].p;b.dataset.index=c.projects.indexOf(pr);b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',(pr.name||'Без названия')+', '+tiles[i].w+'×'+tiles[i].h);b.querySelector('.pcard-hit').remove();b.querySelector('a.tl-btn')?.removeAttribute('href');b.classList.toggle('is-sel',pr===selected);
   const bad=clipped(b),badge=el('span',bad.length?'обрезается':tiles[i].w+'×'+tiles[i].h,'adm-tl-badge'+(bad.length?' is-bad':''));if(bad.length)badge.title='Обрезается: '+bad.join(', ');b.append(badge)});
  meter.replaceChildren(el('span','Занято '),el('b',used+' из 9'),el('span',' клеток · '+(used<9?'внизу будет пусто — увеличь плитку или поставь ещё проект':'витрина заполнена ровно')));meter.classList.toggle('is-warn',used<9);
  tray.replaceChildren(el('span','Не на главной: ','adm-label'));const off=c.projects.filter(x=>!x.home);for(const pr of off){const b=button(pr.name||'Без названия','adm-chipblk'+(pr===selected?' is-selected':''),()=>{selected=pr;drawAll()});tray.append(b)}if(!off.length)tray.append(el('span','—','adm-hint'));syncNav()}
 function syncNav(){const n=nav.querySelector('.adm-nav-item.is-on small');if(n)n.textContent=String(c.projects.length)}
 const FIX={'название':[['Скрыть значок',T=>T.icon=false,T=>T.icon],['Кнопку — вниз',T=>T.btnAt='bottom',T=>T.btn&&T.btnAt==='head']],'описание':[['Скрыть кнопку',T=>T.btn=false,T=>T.btn],['Скрыть картинку',T=>T.media='off',(T,pr)=>T.media!=='off'&&pr.w*pr.h>1],['Описание в 1 строку',T=>T.desc=1,T=>T.desc!==1]],'кнопка':[['Кнопку — вниз',T=>T.btnAt='bottom',T=>T.btnAt==='head'],['Скрыть кнопку',T=>T.btn=false,T=>T.btn]]};
 function drawFit(){const pr=selected;if(!pr||!side.isConnected||!side.offsetParent)return;const res=check(pr),cur=pr.w+'×'+pr.h,T=pr.tile;
  for(const [what,key] of [['название','name'],['описание','description'],['кнопка','btn']]){const m=side.querySelector('[data-fit="'+key+'"]');if(!m)continue;m.replaceChildren();if(!pr.home){m.hidden=true;continue}m.hidden=false;
   const langs=['ru','en'].filter(l=>res[cur][l].includes(what));if(!langs.length){m.className='adm-fit is-ok';m.textContent='В размере '+cur+' влезает.';continue}
   if(what==='описание'&&typeof T.desc==='number'){m.className='adm-fit';m.textContent='Описание урезано до '+T.desc+' '+plural(T.desc,'строки','строк','строк')+' — так задано в сборке.';continue}
   m.className='adm-fit is-bad';m.append('В размере '+cur+' '+what+' обрежется'+(langs.length<2?(langs[0]==='en'?' (English)':' (русский)'):'')+'. Сократи текст, выбери плитку больше или поправь сборку:');const fx=el('span','','adm-fit-fix');for(const [t,fn,need] of FIX[what])if(need(T,pr))fx.append(button(t,'adm-link',()=>{fn(T);changed();drawAll()}));m.append(fx)}
  const list=side.querySelector('.adm-tl-sizes');if(list){list.replaceChildren();for(const [w,h] of SIZES){const k=w+'×'+h,bad=[...new Set([...res[k].ru,...res[k].en])],li=el('li','','');if(pr.home&&k===cur)li.className='is-cur';li.append(el('b',k),bad.length?el('span','обрежется: '+bad.join(', ')+(res[k].ru.length?'':' (English)')+(res[k].en.length?'':' (русский)'),'is-bad'):el('span','влезает целиком','is-ok'));list.append(li)}}}
 function drawSide(){side.replaceChildren();const pr=selected;if(!pr||!c.projects.includes(pr)){side.append(el('p','Нажми на плитку, чтобы изменить её.','adm-hint'));return}const T=pr.tile||(pr.tile=tileParts(pr));
  const head=el('div','','adm-side-head'),ic=pr.icon?el('img'):el('span',((pr.name||'').trim()[0]||'?').toUpperCase(),'is-empty');if(pr.icon){ic.src=pr.icon;ic.alt=''}const ht=el('div');ht.append(el('b',pr.name||'Без названия'),el('small',pr.home?'На главной · '+pr.w+'×'+pr.h:'Не на главной — только в «Проектах»'));head.append(ic,ht);side.append(head);
  const sz=el('div','','adm-field');sz.append(el('span','Размер на главной','adm-label'));const pk=el('div','','adm-tl-picker');
  for(let h=1;h<=3;h++)for(let w=1;w<=3;w++){const ok=fits(pr,w,h),b=button('','adm-tl-cell'+(pr.home&&w<=pr.w&&h<=pr.h?' is-in':''),()=>{pr.w=w;pr.h=h;pr.home=true;changed();drawAll()});b.disabled=!ok;b.dataset.w=w;b.dataset.h=h;b.setAttribute('aria-label',w+'×'+h+(ok?'':' — не влезет'));b.title=w+'×'+h+(ok?'':' — не влезет: другим плиткам не хватит места');pk.append(b)}
  pk.addEventListener('pointerover',e=>{const b=e.target.closest('.adm-tl-cell');if(!b||b.disabled)return;pk.querySelectorAll('.adm-tl-cell').forEach(x=>x.classList.toggle('is-hover',+x.dataset.w<=+b.dataset.w&&+x.dataset.h<=+b.dataset.h))});pk.addEventListener('pointerleave',()=>pk.querySelectorAll('.is-hover').forEach(x=>x.classList.remove('is-hover')));
  sz.append(pk,el('small','Нажми клетку — это правый нижний угол плитки. Заштрихованные не влезут: другим плиткам не хватит места, сначала уменьши соседнюю.','adm-hint'));side.append(sz);
  switchControl(side,'Показывать на главной',()=>!!pr.home,v=>{if(v&&!fits(pr,pr.w||1,pr.h||1)){if(fits(pr,1,1)){pr.w=1;pr.h=1}else{toast('На главной нет места даже для 1×1 — сначала уменьши другую плитку.');drawSide();return}}pr.home=v;drawAll()});
  const parts=el('div','','adm-field adm-tl-parts');parts.append(el('span','Из чего собрана плитка','adm-label'));
  const part=(label,key,items)=>{const row=el('div','','adm-tl-part');row.append(el('span',label));segmented(row,items,T[key],v=>{T[key]=v;changed();drawAll()},label);parts.append(row)};
  part('Значок','icon',[[true,'Показать'],[false,'Скрыть']]);part('Название','name',[[true,'Показать'],[false,'Скрыть']]);part('Описание','desc',[['auto','Авто'],[1,'1 строка'],[2,'2'],[3,'3'],['off','Скрыть']]);
  part('Кнопка','btn',[[true,'Показать'],[false,'Скрыть']]);if(T.btn)part('Где кнопка','btnAt',[['bottom','Внизу слева'],['right','Справа'],['head','У названия']]);part('Картинка','media',[['auto','Авто'],['shots','Скриншоты'],['cover','Обложка'],['off','Скрыть']]);
  parts.append(el('small','«Авто» — описание берёт столько строк, сколько влезает; картинка: в больших плитках обложка, в остальных скриншоты.','adm-hint'));side.append(parts);
  const fit=(ctl,key)=>{ctl.closest('label').append(el('small','','adm-fit'));ctl.closest('label').lastChild.dataset.fit=key;return ctl};
  fit(limit(field(side,pr,'name','Название'),LIM.name,true),'name');fit(limit(field(side,pr,'description','Описание в плитке','textarea'),LIM.description,true),'description');
  if(T.btn){const b=fit(limit(field(side,pr,'btn','Текст кнопки'),LIM.btn,true),'btn');b.placeholder=defLabel(pr,editLang)+' (так, если пусто)';b.closest('label').append(el('small',pr.gplay&&pr.page!=='zaperto'?'Ведёт в Google Play.':'Ведёт на страницу проекта.','adm-hint'))}
  const fl=el('div','','adm-tl-fit');fl.append(el('b','Влезает ли в каждом размере'),el('ul','','adm-tl-sizes'),el('small','Считается по настоящему размеру плиток на главной (окно 1445×876), русский и English. На окнах ниже плитки меньше.','adm-hint'));side.append(fl);
  sizeHint(media(side,pr,'icon','Значок'),'36 × 36','256 × 256, квадрат');
  sizeHint(media(side,pr,'shot','Скриншот 1'),'80 × 174','720 × 1600, вертикальный');sizeHint(media(side,pr,'shot2','Скриншот 2'),'80 × 174','720 × 1600, вертикальный');sizeHint(media(side,pr,'capsule','Обложка'),'до 650 × 300','1340 × 624, горизонтальная');
  side.append(button('Страница проекта →','secondary adm-tl-topage',()=>{pageSel=pr;show('pages')}),button('Удалить проект','adm-danger',()=>removeProject(pr)));
  requestAnimationFrame(drawFit)}
 function drawAll(){drawBoard();drawSide()}
 let sideTimer;side.addEventListener('input',()=>{clearTimeout(sideTimer);sideTimer=setTimeout(()=>{drawBoard();drawFit();const h=side.querySelector('.adm-side-head b');if(h&&selected)h.textContent=selected.name||'Без названия'},150)});
 const removeProject=pr=>{if(!confirm('Удалить «'+(pr.name||'без названия')+'»? Его можно будет вернуть через «Отменить», пока не сохранишь.'))return;c.projects.splice(c.projects.indexOf(pr),1);if(selected===pr)selected=c.projects.find(x=>x.home)||c.projects[0]||null;if(pageSel===pr)pageSel=selected;changed();drawAll()};
 board.addEventListener('click',e=>{const t=e.target.closest('.tl');if(!t)return;selected=c.projects[Number(t.dataset.index)];drawAll()});
 board.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest('.tl');if(!t)return;e.preventDefault();selected=c.projects[Number(t.dataset.index)];drawAll();side.querySelector('button,input')?.focus()});
 window.__admTilesDraw=()=>{drawAll()};

 // ---- Страницы проектов: отдельный раздел — наполнение страницы каждого проекта
 const pagesPane=pane('pages','Страницы проектов','Что видно, когда открываешь проект: кадр сверху, скриншоты, тексты, отзывы. Плитка на главной настраивается в «Витрине».');pagesPane.classList.add('adm-pane-wide');
 const pgWrap=el('div','','adm-pg'),plist=el('nav','','adm-pg-list'),pedit=el('div','','adm-pg-edit'),pprev=el('div','','adm-pg-prev');plist.setAttribute('aria-label','Проекты');pgWrap.append(plist,pedit,pprev);pagesPane.append(pgWrap);
 let pageSel=selected;
 function drawPages(){const pr=c.projects.includes(pageSel)?pageSel:(pageSel=c.projects[0]);plist.replaceChildren();
  for(const x of c.projects){const b=button('','adm-pg-item'+(x===pr?' is-on':''),()=>{pageSel=x;drawPages()});b.setAttribute('aria-current',String(x===pr));const ic=x.icon?el('img'):el('span',((x.name||'').trim()[0]||'?').toUpperCase(),'is-empty');if(x.icon){ic.src=x.icon;ic.alt=''}b.append(ic,el('span',x.name||'Без названия'));plist.append(b)}
  plist.append(button('+ Новый проект','secondary',()=>{newProject();pageSel=selected;show('pages')}));
  pedit.replaceChildren();pprev.replaceChildren();if(!pr)return;
  pedit.append(el('h4',pr.name||'Без названия','adm-store-title'),el('p','Адрес: /projects/'+(pr.slug||'…появится после сохранения'),'adm-hint'));
  limit(field(pedit,pr,'name','Название'),LIM.name,true);limit(field(pedit,pr,'description','Короткое описание (оно же в плитке)','textarea'),LIM.description,true);
  field(pedit,pr,'kind','Тип','text',[['app','Приложение'],['game','Игра']]);field(pedit,pr,'status','Статус разработки');
  field(pedit,pr,'page','Окно при нажатии','text',[['','Страница как в Steam'],['prichal','Своё окно: Причал'],['dalshe','Своё окно: Дальше']]).addEventListener('change',()=>drawPages());
  sizeHint(media(pedit,pr,'icon','Значок'),'56 × 56','256 × 256, квадрат');sizeHint(media(pedit,pr,'capsule','Обложка'),'670 × 312','1340 × 624, горизонтальная');
  field(pedit,pr,'url','Ссылка на проект (https://)','url');
  if(!pr.page)storeFields(pedit,pr,0);else pedit.append(el('p','У этого проекта своё окно — его наполнение задаётся в коде сайта.','adm-hint'));
  pedit.append(button('Удалить проект','adm-danger',()=>{removeProject(pr);drawPages()}));
  drawPreview()}
 function drawPreview(){const pr=pageSel;if(!pr)return;const L=p=>editLang==='en'?(k=>p[k+'_en']||p[k]):(k=>p[k]),g=L(pr),lines=k=>String(g(k)||'').split('\n').filter(Boolean),tags=String(g('tags')||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,5);
  pprev.replaceChildren(el('b','Как выглядит страница','adm-label'));const pp=el('div','','adm-pp'),hero=el('div','','adm-pp-hero'),frame=el('div','','adm-pp-frame');const shot=pr.capsule||pr.shot;if(shot){const im=el('img');im.src=shot;im.alt='';frame.append(im)}
  const info=el('div','','adm-pp-info');info.append(el('h4',g('name')||'Без названия'),el('p',g('description')||''));const tg=el('div','','adm-pp-tags');for(const t of tags)tg.append(el('span',t));info.append(tg,el('small',(editLang==='en'?'Release: ':'Выход: ')+(g('release')||g('status')||'—')),el('span',pr.gplay?'Google Play':editLang==='en'?'Follow in the camp':'Следить в обозе','adm-pp-store'));hero.append(frame,info);pp.append(hero);
  const blk=(t,node)=>{const b=el('div','','adm-pp-blk');b.append(el('b',t),node);pp.append(b)};
  if(g('about'))blk(editLang==='en'?'About':'Сказ',el('p',g('about')));if(lines('features').length){const u=el('ul');for(const l of lines('features'))u.append(el('li',l));blk(editLang==='en'?'Inside':'Что внутри',u)}
  if(lines('specs').length){const d=el('div');for(const l of lines('specs'))d.append(el('div',l));blk(editLang==='en'?'Specs':'Характеристики',d)}
  if(lines('reviews').length){const d=el('div');for(const l of lines('reviews').slice(0,5))d.append(el('div',l.replace(/^-/,''),'adm-pp-rev'+(l.startsWith('-')?' is-bad':'')));blk(editLang==='en'?'What people say':'Что люди бают',d)}
  pprev.append(pp,button('Открыть на сайте (предпросмотр)','secondary',()=>{$('#adm-preview').click();try{openProjectWindow(structuredClone(pr))}catch(e){console.error(e)}}))}
 let pgTimer;pedit.addEventListener('input',()=>{clearTimeout(pgTimer);pgTimer=setTimeout(()=>{drawPreview();const h=pedit.querySelector('.adm-store-title');if(h)h.textContent=pageSel.name||'Без названия';const cur=plist.querySelector('.is-on span:last-child');if(cur)cur.textContent=pageSel.name||'Без названия'},150)});
 window.__admPagesDraw=()=>drawPages();

 // Картинки
 const img=pane('img','Картинки','PNG, JPEG или WebP. Фото и значки сами обрезаются по центру до квадрата — под круглые и квадратные места на сайте. Большие картинки уменьшаются и сохраняются в WebP до 500 КБ.');const up=el('div','','adm-grid');img.append(up);
 const purpose={value:'avatar'};field(up,purpose,'value','Назначение','text',[['avatar','Фото — до 512 px'],['icon','Значок — до 256 px'],['frame','Прозрачная рамка — до 1024 px'],['background','Фоновая картинка — до 1920 px'],['drawing','Рисунок — до 1600 px']]).oninput=e=>{purpose.value=e.target.value};
 const upWrap=el('label','','adm-field adm-upload'),upload=el('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';upWrap.append(el('span','Файл','adm-label'),upload);up.append(upWrap);
 upload.onchange=async()=>{const file=upload.files[0];if(!file)return;upload.disabled=true;try{const optimized=await prepareImage(file,purpose.value);const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(optimized.blob)});const name=file.name.replace(/\.[^.]+$/,'')+'.webp';const result=await api('/admin/media','POST',{name,mime:optimized.blob.type,data});settings.media.unshift({id:result.id,name,mime:optimized.blob.type});render();show('img');toast('Готово: '+optimized.width+'×'+optimized.height+', '+Math.ceil(optimized.blob.size/1024)+' КБ. Теперь её можно выбрать в любом поле с картинкой.')}catch(e){toast(e.message)}finally{upload.disabled=false}};
 const gallery=el('div','','adm-gallery');img.append(gallery);for(const m of settings.media){const f=el('figure'),im=el('img');im.src='/api/media/'+m.id;im.alt='';im.loading='lazy';f.append(im,el('figcaption',m.name));gallery.append(f)}if(!settings.media.length)gallery.append(el('p','Загруженных картинок пока нет.','adm-hint'));

 // История
 const hist=pane('hist','История','Копия настроек и предыдущие версии. Публикации, комментарии и файлы в копию не входят.');
 const row1=el('div','','admin-actions');hist.append(row1);row1.append(button('Скачать настройки','secondary',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(settings.content,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='site-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));
 const fileWrap=el('label','','adm-field adm-upload'),file=el('input');file.type='file';file.accept='application/json';fileWrap.append(el('span','Восстановить из файла','adm-label'),file);hist.append(fileWrap);
 file.onchange=async()=>{try{const parsed=JSON.parse(await file.files[0].text());if(!parsed.profile||!parsed.friends||!Array.isArray(parsed.projects))throw new Error('Это не файл настроек сайта.');settings.content=parsed;changed();render();show('hist');syncBar('Копия открыта. Проверь и сохрани.')}catch(e){toast(e.message)}};
 const versions=el('div','','adm-rows');hist.append(el('h4','Предыдущие версии','adm-h4'),versions);for(const v of settings.versions){const r=el('div','','adm-row adm-version');r.append(el('span','Версия '+v.revision),el('small',date(v.created_at),'adm-meta'),el('span','','adm-grow'),button('Вернуть','secondary',()=>{if(confirm('Вернуть настройки версии '+v.revision+'? Текущая останется в истории.'))saveSettings(v.revision)}));versions.append(r)}if(!settings.versions.length)versions.append(el('p','Версий пока нет.','adm-hint'));

 show(SECTIONS.some(([k])=>k===current)?current:'quote');syncBar()}

function cleanLists(c){const clean=a=>a.filter(v=>String(v).trim());c.quotes=clean(c.quotes);c.playing=clean(c.playing);c.nightLines=clean(c.nightLines||[]);c.morningLines=clean(c.morningLines||[]);c.profile.aliases=clean(c.profile.aliases||[]);for(const f of c.friends.items){f.statuses=clean(f.statuses);if(!f.statuses.length)f.statuses=['']}}

async function prepareImage(file,purpose){if(file.size>20*1024*1024)throw new Error('Исходная картинка слишком большая: предел 20 МБ.');const bitmap=await createImageBitmap(file);try{if(bitmap.width*bitmap.height>40000000)throw new Error('Слишком большое разрешение: используйте картинку до 40 мегапикселей.');const limit={avatar:512,icon:256,frame:1024,background:1920,drawing:1600}[purpose]||512;/* фото и значок на сайте всегда квадратные — обрезаем по центру, чтобы картинка не сплющилась и не легла с полями */const square=purpose==='avatar'||purpose==='icon',side=Math.min(bitmap.width,bitmap.height),src=square?[(bitmap.width-side)/2,(bitmap.height-side)/2,side,side]:[0,0,bitmap.width,bitmap.height];let scale=Math.min(1,limit/Math.max(src[2],src[3]));const canvas=document.createElement('canvas');for(let attempt=0;attempt<5;attempt++){canvas.width=Math.max(1,Math.round(src[2]*scale));canvas.height=Math.max(1,Math.round(src[3]*scale));const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,...src,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',Math.max(.62,.86-attempt*.06)));if(!blob)throw new Error('Не удалось обработать картинку.');if(blob.size<=512000)return {blob,width:canvas.width,height:canvas.height};scale*=.8}throw new Error('Не удалось уменьшить файл до 500 КБ.')}finally{bitmap.close()}}

async function saveSettings(restore){if(editorBusy)return;editorBusy=true;syncBar('Сохранение…');$('#adm-save').disabled=true;
 try{if(!restore){cleanLists(settings.content);await drawingSizes(settings.content)}await api('/admin/settings','PATCH',{revision:settings.revision,...(restore?{restore}:{content:settings.content})});dirty=false;settings=null;await window.loadSiteEditor();await refreshSiteContent();syncBar('Сохранено на сайте');toast('Настройки сохранены')}
 catch(e){syncBar('Не сохранилось: '+(e.message||'ошибка'))}finally{editorBusy=false;syncBar($('#cms-state').textContent)}}

$('#adm-save').onclick=()=>saveSettings();
$('#adm-cancel').onclick=async()=>{if(dirty&&!confirm('Отменить несохранённые изменения?'))return;dirty=false;settings=null;await window.loadSiteEditor();await refreshSiteContent()};
$('#adm-preview').onclick=()=>{const c=structuredClone(settings.content);cleanLists(c);applySiteContent({...c,quote:c.quotes[0]||'',playing:c.playing[0]||'',friends:c.friends.items.slice(0,c.friends.count).map(f=>({name:f.name,state:f.state,status:f.statuses[0]||''})),achievements:c.achievements.slice(0,c.achievementCount),projects:c.projects.filter(p=>p.visible)});$('#admin-dialog').close();toast('Это предпросмотр, он не сохранён. Открой управление, чтобы сохранить или отменить.')};

window.loadSiteEditor=async()=>{if(!settings){host.replaceChildren(el('p','Загрузка настроек…','adm-hint'));settings=await api('/admin/settings');render()}else show(current)};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
})();
