(()=>{
// Управление сайтом: разделы слева, правки копятся и сохраняются кнопкой внизу.
let settings,dirty=false,editorBusy=false,current=sessionStorage.getItem('adm-pane')||'quote';
const host=$('#cms-admin'),nav=$('#adm-nav');
const packaged=['assets/drawing-girl-52c9e0e042.webp','assets/profile-photo-b41eb04ad6.webp','assets/logo-love-80-53c31664e9.webp','assets/photo-logo-32-565ae3de25.png','assets/profile-frame-0c5700ea3d.webp','assets/prichal-home-b9b5369ff4.webp','assets/dalshe-home-9230f7e7e8.webp','assets/dalshe-card-6c9b6849e1.webp','assets/dalshe-courses-8d5d1b0135.webp','assets/dalshe-icon-292b76f986.webp','assets/prichal-stats-3b77b49762.webp','assets/prichal-focus-bf882e1e0f.webp',...['again','done','slow','next','pier','savings','lock','guest','word','phone','coffee','badge'].map(n=>'assets/'+n+'.png')];
const ICONS={guests:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="14.5" cy="12" r="1"/><circle cx="12" cy="7" r="1.6"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',bg:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/>',quote:'<path d="M5 7h5v5H7c0 2 1 3 3 4M14 7h5v5h-3c0 2 1 3 3 4"/>',status:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',friends:'<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M15 15.5c2.5 0 4.5 1.5 5.5 4.5"/>',ach:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>',proj:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-8 7"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',blog:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',comments:'<path d="M4 5h16v11H9l-5 4z"/>'};
const svgNS='http://www.w3.org/2000/svg';
function icon(name,size=18){const s=document.createElementNS(svgNS,'svg');s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');const tmp=new DOMParser().parseFromString('<svg xmlns="'+svgNS+'">'+ICONS[name]+'</svg>','image/svg+xml').documentElement;s.append(...tmp.childNodes);return s}
const button=(text,cls,onClick)=>{const b=el('button',text,cls);b.type='button';if(onClick)b.onclick=onClick;return b};

function changed(){dirty=true;syncBar()}
function syncBar(text){const state=$('#cms-state');state.textContent=text||(dirty?'Есть несохранённые изменения':'Изменений нет');state.classList.toggle('is-dirty',dirty);for(const id of ['#adm-save','#adm-cancel'])$(id).disabled=!dirty||editorBusy}

// ---------- поля ----------
let fieldIndex=0;
// Тексты сайта на английском: тот же редактор, поля «_en». Пустое поле — на сайте показывается русский текст.
let editLang='ru';const TR=new Set(['cap','description','badgeTitle','badgeText','name','status','statuses','quotes','playing','nightLines','morningLines','tags','about','features','specs','reviews','release','traits']);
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
 hint(field(box,pr,'release','Дата выхода'),'Например: 12 марта 2027. Пусто — покажем статус.');
 hint(field(box,pr,'tags','Метки'),'Через запятую: Хоррор, Напоминания, Пиксель-арт');
 hint(field(box,pr,'traits','Особенности'),'Через запятую, справа на странице: Виджеты, Работает без интернета, Достижения');
 hint(field(box,pr,'about','Подробно о приложении','textarea'),'Каждый абзац с новой строки.');
 hint(field(box,pr,'features','Возможности','textarea'),'Каждая возможность с новой строки.');
 hint(field(box,pr,'specs','Системные требования','textarea'),'Каждая строка — «Что: значение». Например: Нервы: крепкие');
 hint(field(box,pr,'reviews','Отзывы','textarea'),'Каждый отзыв с новой строки — «Имя: текст». Минус в начале — «Не рекомендую».');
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
const CARD_SIZES={3:{name:'Большая',pc:'628 × 200',phone:'318 × 180',title:20,text:110,shots:2,lines:2},2:{name:'Средняя',pc:'414 × 200',phone:'318 × 180',title:20,text:80,shots:1,lines:2},1:{name:'Маленькая',pc:'201 × 200',phone:'154 × 180',title:16,text:60,shots:0,lines:3}};
const fitRows=(sizes,cols=3,maxRows=3)=>{let rows=0,pos=0,n=0;for(const size of sizes){const span=Math.min(size,cols);if(pos+span>cols){rows++;pos=0}if(rows>=maxRows)break;n++;pos+=span;if(pos===cols){rows++;pos=0}}return {n,rows:rows+(pos?1:0)}};
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<10||h>=20)?b:c};
const cardSize=pr=>[1,2,3].includes(Number(pr.size))?Number(pr.size):1;
const miniCells=v=>v===3?['x3 on']:v===2?['x2 on','']:['on','',''];
function sizeMap(parent,size){const s=CARD_SIZES[size],box=el('div','','adm-map');box.append(el('b','Где на сайте'));const mini=el('div','','adm-mini-grid');for(const c of miniCells(size))mini.append(el('i','',c.replace('on','is-on')));box.append(mini);
 const rows=[['Карточка, ПК',s.pc],['Карточка, телефон',s.phone],null,['Иконка','56 × 56']];if(s.shots)rows.push([s.shots===2?'Два скриншота':'Скриншот','104 × 226']);rows.push(null,['Название','до '+s.title+' знаков'],['Описание','до '+s.text+' знаков']);
 const list=el('dl');for(const r of rows){if(!r){list.append(el('hr'));continue}const d=el('div');d.append(el('dt',r[0]),el('dd',r[1]));list.append(d)}box.append(list);parent.append(box)}
function sizePicker(parent,pr,redraw){const wrap=el('div','','adm-field');wrap.append(el('span','Размер на витрине','adm-label'));const row=el('div','','adm-sizes');row.setAttribute('role','radiogroup');row.setAttribute('aria-label','Размер на витрине');
 for(const v of [3,2,1]){const s=CARD_SIZES[v],on=cardSize(pr)===v,b=button('','adm-size-opt'+(on?' is-on':''),()=>{pr.size=v;changed();redraw();window.__admCount&&window.__admCount()});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(on));const m=el('span','','adm-size-mini');for(const c of miniCells(v))m.append(el('i','',c));const t=el('span');t.append(el('b',s.name),el('small',s.pc));b.append(m,t);row.append(b)}
 wrap.append(row);parent.append(wrap)}
function gptPrompt(pr){const v=cardSize(pr),s=CARD_SIZES[v],kind=pr.kind==='game'?'игры':'приложения';
 const inside=v===3?'иконка 56 × 56, название, описание в 2 строки, справа два скриншота телефона':v===2?'иконка 56 × 56, название, описание в 2 строки, справа один скриншот телефона':'иконка 56 × 56, название, описание в 3 строки, скриншота нет';
 return 'Это карточка '+kind+' «'+(pr.name||'название')+'» на витрине сайта разработчика (стиль — профиль Steam, тёмно-синий фон, белый текст).\n'+
  'Карточка '+s.name.toLowerCase()+': '+s.pc+' px на компьютере, '+s.phone+' на телефоне. В карточке: '+inside+'.\n'+
  'Напиши 5 вариантов:\n— название: до '+s.title+' знаков;\n— описание: до '+s.text+' знаков с пробелами, без кавычек и эмодзи.\n'+
  'Пиши просто и по делу, без шуток: это карточка, по которой человек решает, открыть ли '+(pr.kind==='game'?'игру':'приложение')+'.'}
function promptBox(parent,pr){const box=el('div','','adm-prompt'),top=el('div','','adm-prompt-top'),text=gptPrompt(pr);top.append(el('b','Промпт для GPT — '+CARD_SIZES[cardSize(pr)].name.toLowerCase()+' карточка'));
 const copy=button('Скопировать','primary',async()=>{try{await navigator.clipboard.writeText(text);copy.textContent='Скопировано'}catch{const r=document.createRange();r.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);copy.textContent='Выделено — нажми Ctrl+C'}setTimeout(()=>copy.textContent='Скопировать',2000)});
 top.append(copy);const pre=el('pre',text);box.append(top,pre);parent.append(box)}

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
const SECTIONS=[['profile','Профиль'],['bg','Фон'],['quote','Фразы'],['status','Статус'],['friends','Друзья'],['guests','Гости'],['ach','Достижения'],['proj','Проекты'],['draw','Рисунки'],['img','Картинки'],['hist','История'],['blog','Блог'],['comments','Комментарии']];
function counts(){const c=settings.content;return {quote:c.quotes.length,status:c.playing.length+c.nightLines.length+c.morningLines.length,friends:c.friends.items.length,ach:c.achievements.length,proj:c.projects.length,draw:(c.drawings||[]).length,img:settings.media.length}}
function drawNav(){nav.replaceChildren();const langBox=el('div','','adm-lang');langBox.append(el('span','Тексты сайта','adm-label'));segmented(langBox,[['ru','Русский'],['en','English']],editLang,v=>{if(v===editLang)return;editLang=v;render()},'Язык текстов сайта');nav.append(langBox);const n=counts();for(const [key,title] of SECTIONS){if(key==='blog')nav.append(el('span','','adm-nav-sep'));const b=button('','adm-nav-item'+(key===current?' is-on':''),()=>show(key));b.setAttribute('aria-current',key===current?'page':'false');b.append(icon(key),el('span',title));if(n[key]!==undefined)b.append(el('small',String(n[key])));nav.append(b)}}
function show(key){current=key;sessionStorage.setItem('adm-pane',key);for(const p of $('#admin-workspace').querySelectorAll('.adm-pane'))p.hidden=p.dataset.pane!==key;drawNav();$('.adm-main').scrollTop=0;$('#adm-savebar').hidden=['blog','comments','support'].includes(key)}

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
 const proj=pane('proj','Проекты','Перетаскивай блоки и тяни за правый край, чтобы изменить размер. Нажми на блок — откроются его настройки.','projects');proj.classList.add('adm-pane-wide');
 const layout=el('div','','adm-blocks'),work=el('div','','adm-blocks-work'),side=el('div','','adm-blocks-side');layout.append(work,side);proj.append(layout);
 const addBtn=button('+ Новый проект','secondary adm-blocks-add',()=>{const item={name:'',kind:'app',description:'',status:'Концепт',detail:'',icon:'',color:'',url:'',page:'',visible:true,size:1,shot:'',shot2:'',width:1,height:146};c.projects.push(item);selected=item;changed();drawAll();side.querySelector('input')?.focus()});
 const board=el('div','','adm-board-grid'),info=el('p','','adm-blocks-info'),tray=el('div','','adm-tray');work.append(board,info,tray,addBtn);
 let selected=c.projects.find(x=>x.visible&&x.kind!=='game')||c.projects[0]||null,dragState=null,resizeState=null;
 const onBoard=()=>c.projects.filter(x=>x.visible&&x.kind!=='game');
 function spansFor(list){let pos=0;const spans=list.map(x=>cardSize(x));spans.forEach((span,i)=>{if(pos&&pos+span>3){spans[i-1]+=3-pos;pos=0}pos=(pos+span)%3});if(pos&&spans.length)spans[spans.length-1]+=3-pos;return spans}
 function blockEl(pr,span,extra=''){const b=el('div','','adm-blk span-'+span+extra);b.dataset.index=c.projects.indexOf(pr);
  const ic=pr.icon?el('img','','adm-blk-icon'):el('span',(pr.name.trim()[0]||'?').toUpperCase(),'adm-blk-icon is-empty');if(pr.icon){ic.src=pr.icon;ic.alt=''}
  const sz=cardSize(pr),note=span>sz?CARD_SIZES[sz].name+' · растянута':CARD_SIZES[sz].name+' · '+CARD_SIZES[sz].pc;
  const del=button('','adm-blk-del');del.title='Удалить проект';del.setAttribute('aria-label','Удалить «'+(pr.name||'без названия')+'»');del.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  b.append(ic,el('b',pr.name||'Без названия'),el('small',note),del);
  if(pr===selected){b.classList.add('is-selected');const h=el('span','','adm-blk-resize');h.title='Потяни, чтобы изменить размер';b.append(h)}
  b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label',(pr.name||'Без названия')+', '+CARD_SIZES[sz].name.toLowerCase()+' карточка');return b}
 function drawBoard(){let list=onBoard();if(dragState){list=list.filter(x=>x!==dragState.item);if(dragState.index!==null)list.splice(dragState.index,0,dragState.item)}
  const f=fitRows(list.map(cardSize)),shown=list.slice(0,f.n),spans=spansFor(shown),guides=el('div','','adm-board-guides'),items=el('div','','adm-board-items');for(let i=0;i<9;i++)guides.append(el('i','','adm-board-cell'));board.replaceChildren(guides,items);
  shown.forEach((pr,i)=>{const isDrag=dragState&&pr===dragState.item;items.append(isDrag?el('div','','adm-blk adm-blk-slot span-'+spans[i]):blockEl(pr,spans[i]))});
  const overflow=list.slice(f.n);const hidden=c.projects.filter(x=>!x.visible&&x.kind!=='game'),games=c.projects.filter(x=>x.kind==='game');
  info.replaceChildren(el('span','На витрине '),el('b',shown.length+' '+plural(shown.length,'карточка','карточки','карточек')),el('span',' · занято '),el('b',f.rows+' '+plural(f.rows,'ряд','ряда','рядов')+' из 3'),el('span',overflow.length?' · не поместились: '+overflow.map(x=>x.name||'без названия').join(', '):''));info.classList.toggle('is-over',!!overflow.length);
  tray.replaceChildren();const head=el('div','','adm-tray-head');head.append(el('span','Скрытые — перетащи сюда, чтобы убрать с витрины, или отсюда, чтобы вернуть'));tray.append(head);
  const chips=el('div','','adm-tray-chips');for(const pr of hidden){const ch=el('span',pr.name||'Без названия','adm-chipblk'+(pr===selected?' is-selected':''));ch.dataset.index=c.projects.indexOf(pr);ch.tabIndex=0;ch.setAttribute('role','button');chips.append(ch)}
  if(!hidden.length)chips.append(el('span','пусто','adm-tray-empty'));tray.append(chips);tray.classList.toggle('is-target',!!dragState&&dragState.overTray);
  if(games.length){const g=el('div','','adm-tray-games');g.append(el('span','Игры (на витрине не показываются): '));games.forEach((pr,i)=>{const b=button(pr.name||'без названия','adm-link',()=>{selected=pr;drawAll()});g.append(b);if(i<games.length-1)g.append(', ')});tray.append(g)}
  syncNav()}
 function syncNav(){const n=nav.querySelector('.adm-nav-item.is-on small');if(n)n.textContent=String(c.projects.length)}
 // ---- настройки выбранного блока
 function drawSide(){side.replaceChildren();const pr=selected;if(!pr||!c.projects.includes(pr)){side.append(el('p','Нажми на блок, чтобы изменить его.','adm-hint'));return}
  const size=cardSize(pr),S=CARD_SIZES[size],game=pr.kind==='game',boardList=onBoard(),pos=boardList.indexOf(pr);
  const head=el('div','','adm-side-head'),ic=pr.icon?el('img'):el('span',(pr.name.trim()[0]||'?').toUpperCase(),'is-empty');if(pr.icon){ic.src=pr.icon;ic.alt=''}const ht=el('div');
  ht.append(el('b',pr.name||'Без названия'),el('small',game?'Игра — на витрине не показывается':!pr.visible?'Скрыт с витрины':'Блок '+(pos+1)+' · '+S.name.toLowerCase()+' карточка'));head.append(ic,ht);side.append(head);
  if(!game){const sw=el('div','','adm-field');sw.append(el('span','Размер','adm-label'));segmented(sw,[[1,'Маленькая'],[2,'Средняя'],[3,'Большая']],size,v=>{pr.size=v;changed();drawAll()},'Размер карточки');side.append(sw)}
  if(!game)switchControl(side,'Показывать на витрине',()=>pr.visible,v=>{pr.visible=v;drawAll()});
  const nm=field(side,pr,'name','Название');if(!game)limit(nm,S.title);
  const desc=field(side,pr,'description','Описание','textarea');if(!game)limit(desc,S.text,true);
  sizeHint(media(side,pr,'icon','Иконка'),'56 × 56','256 × 256, квадрат');
  if(!game&&S.shots){sizeHint(media(side,pr,'shot',S.shots===2?'Скриншот справа':'Скриншот'),'104 × 226','720 × 1600, вертикальный');if(S.shots===2)sizeHint(media(side,pr,'shot2','Скриншот слева'),'104 × 226','720 × 1600, вертикальный')}
  field(side,pr,'page','Окно при нажатии','text',[['','Страница как в Steam'],['prichal','Своё окно: Причал'],['dalshe','Своё окно: Дальше']]).addEventListener('change',()=>drawSide());
  field(side,pr,'kind','Тип','text',[['app','Приложение'],['game','Игра']]).addEventListener('change',()=>drawAll());
  field(side,pr,'status','Статус разработки');field(side,pr,'url','Ссылка на проект (https://)','url');
  if(!pr.page)storeFields(side,pr,game?0:S.shots);
  if(!game)promptBox(side,pr);
  side.append(button('Удалить проект','adm-danger',()=>removeProject(pr)))}
 function drawAll(){drawBoard();drawSide()}
 let sideTimer;side.addEventListener('input',()=>{clearTimeout(sideTimer);sideTimer=setTimeout(()=>{drawBoard();const h=side.querySelector('.adm-side-head b');if(h&&selected)h.textContent=selected.name||'Без названия'},120)});
 // ---- перетаскивание и растягивание
 const pick=e=>{const b=e.target.closest('.adm-blk:not(.adm-blk-slot),.adm-chipblk');return b?c.projects[Number(b.dataset.index)]:null};
 function startDrag(e,item,fromEl){const r=fromEl.getBoundingClientRect();dragState={item,index:null,overTray:false,x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,w:r.width,h:r.height,moved:false,wasVisible:item.visible,ghost:null}}
 function moveDrag(e){const d=dragState;if(!d.moved){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.moved=true;d.index=d.wasVisible?onBoard().indexOf(d.item):null;
   d.ghost=blockEl(d.item,1,' adm-blk-ghost');d.ghost.classList.add('is-selected');document.body.append(d.ghost);d.ghost.style.width=Math.min(d.w,260)+'px';d.ghost.style.height=d.h+'px';document.body.classList.add('adm-dragging')}
  d.ghost.style.left=(e.clientX-Math.min(d.ox,120))+'px';d.ghost.style.top=(e.clientY-d.oy)+'px';
  const tr=tray.getBoundingClientRect(),overTray=e.clientX>=tr.left&&e.clientX<=tr.right&&e.clientY>=tr.top&&e.clientY<=tr.bottom;
  let index=d.index;if(overTray)index=null;else{const br=board.getBoundingClientRect();if(e.clientX>=br.left-30&&e.clientX<=br.right+30&&e.clientY>=br.top-30&&e.clientY<=br.bottom+30){
   const blocks=[...board.querySelectorAll('.adm-blk')];const others=onBoard().filter(x=>x!==d.item);let best=null;
   for(const b of blocks){if(b.classList.contains('adm-blk-slot'))continue;const r=b.getBoundingClientRect();if(e.clientY>=r.top&&e.clientY<=r.bottom&&e.clientX>=r.left&&e.clientX<=r.right){best={pr:c.projects[Number(b.dataset.index)],after:e.clientX>r.left+r.width/2};break}}
   if(best){index=others.indexOf(best.pr)+(best.after?1:0)}else if(!board.querySelector('.adm-blk-slot')||d.index===null){const last=blocks[blocks.length-1];if(!last||e.clientY>last.getBoundingClientRect().bottom||e.clientY>=last.getBoundingClientRect().top&&e.clientX>last.getBoundingClientRect().right)index=others.length}}}
  if(index!==d.index||overTray!==d.overTray){d.index=index;d.overTray=overTray;drawBoard()}}
 function endDrag(){const d=dragState;dragState=null;document.body.classList.remove('adm-dragging');d.ghost?.remove();
  if(!d.moved){selected=d.item;drawAll();return}
  if(d.overTray){if(d.item.visible){d.item.visible=false;changed()}}
  else if(d.index!==null){const order=onBoard().filter(x=>x!==d.item);order.splice(d.index,0,d.item);d.item.visible=true;const rest=c.projects.filter(x=>!order.includes(x));c.projects.splice(0,c.projects.length,...order,...rest);changed()}
  selected=d.item;drawAll()}
 function startResize(e,item,blk){const cell=board.querySelector('.adm-board-cell').getBoundingClientRect(),gap=parseFloat(getComputedStyle(board.querySelector('.adm-board-items')).columnGap)||10;resizeState={item,x:e.clientX,base:cardSize(item)*(cell.width+gap)-gap,cw:cell.width,gap,tip:null};
  const tip=el('span','','adm-resize-tip');document.body.append(tip);resizeState.tip=tip;moveResize(e)}
 function moveResize(e){const r=resizeState,w=r.base+(e.clientX-r.x),size=Math.max(1,Math.min(3,Math.round((w+r.gap)/(r.cw+r.gap))));
  r.tip.textContent=CARD_SIZES[size].name+' · '+CARD_SIZES[size].pc;r.tip.style.left=Math.min(e.clientX+14,innerWidth-r.tip.offsetWidth-8)+'px';r.tip.style.top=Math.max(8,e.clientY-34)+'px';
  if(size!==cardSize(r.item)){r.item.size=size;changed();drawBoard();drawSide()}}
 function endResize(){resizeState.tip.remove();resizeState=null;drawSide()}
 const removeProject=pr=>{if(!confirm('Удалить «'+(pr.name||'без названия')+'»? Его можно будет вернуть через «Отменить», пока не сохранишь.'))return;c.projects.splice(c.projects.indexOf(pr),1);if(selected===pr)selected=onBoard()[0]||c.projects[0]||null;changed();drawAll()};
 layout.addEventListener('click',e=>{const d=e.target.closest('.adm-blk-del');if(d){e.stopPropagation();removeProject(c.projects[Number(d.closest('.adm-blk').dataset.index)])}});
 layout.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.adm-blk-del'))return;if(e.target.closest('.adm-blk-resize')){const blk=e.target.closest('.adm-blk');e.preventDefault();startResize(e,c.projects[Number(blk.dataset.index)],blk);return}
  const item=pick(e);if(!item)return;e.preventDefault();startDrag(e,item,e.target.closest('.adm-blk,.adm-chipblk'))});
 addEventListener('pointermove',e=>{if(resizeState)moveResize(e);else if(dragState)moveDrag(e)});
 addEventListener('pointerup',()=>{if(resizeState)endResize();else if(dragState)endDrag()});
 addEventListener('pointercancel',()=>{if(resizeState)endResize();else if(dragState){dragState.moved=false;dragState.ghost?.remove();dragState=null;document.body.classList.remove('adm-dragging');drawBoard()}});
 layout.addEventListener('keydown',e=>{const item=(e.key==='Enter'||e.key===' ')&&pick(e);if(item){e.preventDefault();selected=item;drawAll();side.querySelector('input,select,button')?.focus()}});
 drawAll();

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
