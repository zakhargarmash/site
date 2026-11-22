(()=>{
// Управление сайтом: разделы слева, правки копятся и сохраняются кнопкой внизу.
let settings,dirty=false,editorBusy=false,current=sessionStorage.getItem('adm-pane')||'quote';
const host=$('#cms-admin'),nav=$('#adm-nav');
const packaged=['assets/profile-photo.webp','assets/logo-love-80-53c31664e9.webp','assets/photo-logo-32-565ae3de25.png','assets/profile-video-poster-c61ba73d8d.webp','assets/profile-coast.webp','assets/profile-coast-mobile.webp','assets/profile-frame.webp','assets/prichal-home-b9b5369ff4.webp','assets/dalshe-home-9230f7e7e8.webp','assets/dalshe-card-6c9b6849e1.webp','assets/dalshe-courses-8d5d1b0135.webp','assets/dalshe-icon-292b76f986.webp','assets/prichal-stats-3b77b49762.webp','assets/prichal-focus-bf882e1e0f.webp',...['again','done','slow','next','pier','savings','lock','guest','word','phone','coffee','badge'].map(n=>'assets/'+n+'.png')];
const ICONS={profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',bg:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/>',quote:'<path d="M5 7h5v5H7c0 2 1 3 3 4M14 7h5v5h-3c0 2 1 3 3 4"/>',status:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',friends:'<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M15 15.5c2.5 0 4.5 1.5 5.5 4.5"/>',ach:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>',proj:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-8 7"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',blog:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',comments:'<path d="M4 5h16v11H9l-5 4z"/>',support:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 17h.01"/>'};
const svgNS='http://www.w3.org/2000/svg';
function icon(name,size=18){const s=document.createElementNS(svgNS,'svg');s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');const tmp=new DOMParser().parseFromString('<svg xmlns="'+svgNS+'">'+ICONS[name]+'</svg>','image/svg+xml').documentElement;s.append(...tmp.childNodes);return s}
const button=(text,cls,onClick)=>{const b=el('button',text,cls);b.type='button';if(onClick)b.onclick=onClick;return b};

function changed(){dirty=true;syncBar()}
function syncBar(text){const state=$('#cms-state');state.textContent=text||(dirty?'Есть несохранённые изменения':'Изменений нет');state.classList.toggle('is-dirty',dirty);for(const id of ['#adm-save','#adm-cancel'])$(id).disabled=!dirty||editorBusy}

// ---------- поля ----------
let fieldIndex=0;
function field(parent,obj,key,label,type='text',options){const wrap=el('label','','adm-field'),id='adm-f'+fieldIndex++;wrap.append(el('span',label,'adm-label'));let control;
 if(options){control=el('select');for(const [value,name] of options){const o=el('option',name);o.value=value;control.append(o)}}
 else{control=el(type==='textarea'?'textarea':'input');if(type!=='textarea')control.type=type;if(type==='number'){control.min=0;control.max=99999;control.inputMode='numeric'}}
 control.id=id;wrap.htmlFor=id;control.value=obj[key]??'';control.oninput=()=>{obj[key]=type==='number'?Number(control.value):control.value;changed()};wrap.append(control);parent.append(wrap);return control}
function media(parent,obj,key,label,hint){const control=field(parent,obj,key,label,'text',[['','Без изображения'],...settings.media.map(m=>['/api/media/'+m.id,m.name]),...packaged.map(p=>[p,p.split('/').pop()])]);if(hint)control.closest('label').append(el('small',hint,'adm-hint'));return control}
function switchControl(parent,label,get,set){const wrap=el('label','','adm-switch'),box=el('input');box.type='checkbox';box.role='switch';box.checked=get();box.onchange=()=>{set(box.checked);changed()};wrap.append(el('span',label),box,el('i'));parent.append(wrap);return box}
function visibility(parent,key,label='Показывать на сайте'){const c=settings.content;c.visibility||={};return switchControl(parent,label,()=>c.visibility[key]!==false,v=>{c.visibility[key]=v})}
function segmented(parent,items,active,onPick,label){const wrap=el('div','','adm-seg');wrap.setAttribute('role','radiogroup');if(label)wrap.setAttribute('aria-label',label);const draw=value=>{wrap.replaceChildren();for(const [v,text,dot] of items){const b=button('',v===value?'is-on':'',()=>{onPick(v);draw(v)});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v===value));if(dot){const d=el('i','','adm-dot '+dot);b.append(d)}b.append(document.createTextNode(text));wrap.append(b)}};draw(active);parent.append(wrap);return wrap}
function stepper(parent,obj,key,label,min,max,suffix){const wrap=el('div','','adm-stepper');wrap.append(el('span',label,'adm-label'));const box=el('div','','adm-step'),value=el('output',String(obj[key]));const set=v=>{obj[key]=Math.max(min,Math.min(max,v));value.value=String(obj[key]);changed()};const minus=button('−','',()=>set(obj[key]-1)),plus=button('+','',()=>set(obj[key]+1));minus.setAttribute('aria-label','Меньше');plus.setAttribute('aria-label','Больше');box.append(minus,value,plus);wrap.append(box);if(suffix)wrap.append(el('span',suffix,'adm-hint'));parent.append(wrap)}

// подсказка с размерами и счётчик знаков
function sizeHint(control,onSite,upload){const h=el('small','','adm-hint adm-size');h.append('На сайте ',el('b',onSite),' · загружай ',el('b',upload));control.closest('label').append(h)}
function limit(control,max){const label=control.closest('label').querySelector('.adm-label'),count=el('em','','adm-count');label.append(count);const sync=()=>{const n=[...control.value].length;count.textContent=n+' / '+max;count.classList.toggle('is-over',n>max)};control.addEventListener('input',sync);sync();return control}
const CARD_SIZES={3:{name:'Большая',pc:'628 × 200',phone:'318 × 180',title:20,text:110,shots:2,lines:2},2:{name:'Средняя',pc:'414 × 200',phone:'318 × 180',title:20,text:70,shots:1,lines:2},1:{name:'Маленькая',pc:'201 × 200',phone:'154 × 180',title:16,text:55,shots:0,lines:3}};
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
function rowList(parent,obj,key,addLabel,placeholder,max=100){const list=el('div','','adm-rows');parent.append(list);
 const draw=(focusIndex)=>{list.replaceChildren();obj[key].forEach((value,index)=>{const row=el('div','','adm-row');row.dataset.index=index;const input=el('input');input.value=value;input.placeholder=placeholder;input.setAttribute('aria-label',placeholder+' '+(index+1));input.maxLength=2000;input.oninput=()=>{obj[key][index]=input.value;changed()};input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();if(obj[key].length>=max)return;obj[key].splice(index+1,0,'');changed();draw(index+1)}else if(event.key==='Backspace'&&!input.value&&obj[key].length>1){event.preventDefault();obj[key].splice(index,1);changed();draw(Math.max(0,index-1))}};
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
const SECTIONS=[['profile','Профиль'],['bg','Фон'],['quote','Фразы'],['status','Статус'],['friends','Друзья'],['ach','Достижения'],['proj','Проекты'],['img','Картинки'],['hist','История'],['blog','Блог'],['comments','Комментарии'],['support','Поддержка']];
function counts(){const c=settings.content;return {quote:c.quotes.length,status:c.playing.length+c.nightLines.length+c.morningLines.length,friends:c.friends.items.length,ach:c.achievements.length,proj:c.projects.length,img:settings.media.length}}
function drawNav(){nav.replaceChildren();const n=counts();for(const [key,title] of SECTIONS){if(key==='blog')nav.append(el('span','','adm-nav-sep'));const b=button('','adm-nav-item'+(key===current?' is-on':''),()=>show(key));b.setAttribute('aria-current',key===current?'page':'false');b.append(icon(key),el('span',title));if(n[key]!==undefined)b.append(el('small',String(n[key])));nav.append(b)}}
function show(key){current=key;sessionStorage.setItem('adm-pane',key);for(const p of $('#admin-workspace').querySelectorAll('.adm-pane'))p.hidden=p.dataset.pane!==key;drawNav();$('.adm-main').scrollTop=0;$('#adm-savebar').hidden=['blog','comments','support'].includes(key)}

function render(){host.replaceChildren();fieldIndex=0;const c=settings.content,p=c.profile;c.visibility||={};
 c.nightLines||=[];c.morningLines||=[];c.layout||={enabled:false,columns:3,rowHeight:146,gap:12};c.projects.forEach((project,i)=>{project.width??=i?1:3;project.height??=i?146:204;project.page??=''});

 // Профиль
 const profile=pane('profile','Профиль','Шапка профиля: фото, имя, описание, уровень и значок.');
 const vis=el('div','','adm-switches');visibility(vis,'profile','Шапка профиля');visibility(vis,'badge','Значок под уровнем');visibility(vis,'counts','Счётчики');profile.append(vis);
 const pg=el('div','','adm-grid');profile.append(pg);limit(field(pg,p,'name','Ник'),24);field(pg,p,'level','Уровень','number');
 const desc=el('div','','adm-wide');profile.append(desc);field(desc,p,'description','Описание под ником','textarea');
 const nums=el('div','','adm-grid adm-grid-4');profile.append(nums);for(const [k,l] of [['apps','Приложений'],['games','Игр'],['badges','Достижений'],['returns','Возвратов']])field(nums,p,k,l,'number');
 const badge=el('div','','adm-grid');profile.append(badge);limit(field(badge,p,'badgeTitle','Название значка'),28);limit(field(badge,p,'badgeText','Подпись значка'),40);
 const pics=el('div','','adm-grid');profile.append(pics);sizeHint(media(pics,p,'avatar','Фото'),'166 × 166, на телефоне 80 × 80','512 × 512, квадрат');sizeHint(media(pics,p,'logo','Картинка значка под уровнем'),'44 × 44','256 × 256, квадрат');sizeHint(media(pics,p,'favicon','Иконка вкладки'),'32 × 32','256 × 256, простой рисунок');
 profile.append(el('h4','Другие имена','adm-h4'));rowList(profile,p,'aliases','Добавить имя','Имя',20);

 // Фон
 const bg=pane('bg','Фон','Видео за профилем, картинка до его загрузки и затемнение.');const bgrid=el('div','','adm-grid');bg.append(bgrid);
 field(bgrid,c.appearance,'background','Видеофон','text',[['assets/profile-background-255cd2ea10.webm','Текущий фон']]);field(bgrid,c.appearance,'shade','Затемнение, 0–80','number');sizeHint(media(bgrid,c.appearance,'poster','Картинка до загрузки видео'),'весь экран','1920 × 1080');sizeHint(media(bgrid,c.appearance,'frame','Рамка поверх фото'),'166 × 166 поверх фото','1024 × 1024, прозрачная середина');

 // Фразы
 const quote=pane('quote','Фразы','Под профилем. При каждом заходе показывается одна случайная.','quote');rowList(quote,c,'quotes','Добавить фразу','Фраза');
 quote.append(el('p','Enter — новая строка, Backspace в пустой строке — удалить, Alt+↑/↓ — переставить.','adm-hint'));

 // Статус
 const status=pane('status','Статус','Справа на профиле. Зависит от московского времени.','playing');let slot='playing';const lists=el('div');
 const preview=el('div','','adm-preview');const lines={playing:['Сейчас в игре','playing'],nightLines:['Сейчас в сети','online'],morningLines:['Сейчас не в сети','offline']};
 const drawStatus=()=>{lists.replaceChildren();const [title,tone]=lines[slot];preview.className='adm-preview '+tone;preview.replaceChildren(el('small','Так это видно на сайте'),el('b',title),el('span',c[slot].find(v=>v.trim())||'—'));rowList(lists,c,slot,slot==='playing'?'Добавить игру':'Добавить строку',slot==='playing'?'Игра':'Подпись')};
 segmented(status,[['playing','Днём · 9–24','playing'],['nightLines','Ночью · 0–6','online'],['morningLines','Утром · 6–9','offline']],slot,v=>{slot=v;drawStatus()},'Время суток');status.append(preview,lists);drawStatus();

 // Друзья
 const friends=pane('friends','Друзья','Справа на профиле. Каждый заход — случайные друзья и статусы.','friends');stepper(friends,c.friends,'count','Показывать по',1,15,'из '+c.friends.items.length);
 const stateNames=[['online','В сети','online'],['playing','В игре','playing'],['offline','Не в сети','offline']];
 accordion(friends,c.friends.items,{addLabel:'Добавить персонажа',max:15,create:()=>({name:'',state:'online',statuses:['']}),
  head:(h,f)=>{h.append(el('i','','adm-ava '+f.state),el('span',f.name||'Новый персонаж','adm-acc-title '+f.state),el('small',f.statuses.filter(s=>s.trim()).length+' стат.','adm-meta'))},
  body:(b,f,i,redraw)=>{const g=el('div','','adm-grid');b.append(g);const name=field(g,f,'name','Имя');name.addEventListener('change',redraw);const sw=el('div','','adm-field');sw.append(el('span','Цвет статуса','adm-label'));segmented(sw,stateNames,f.state,v=>{f.state=v;changed();redraw()},'Цвет статуса');g.append(sw);b.append(el('span','Статусы — при каждом заходе выбирается один','adm-label'));rowList(b,f,'statuses','Добавить статус','Статус',10)}});

 // Достижения
 const ach=pane('ach','Достижения','Витрина достижений: показываются случайные.','achievements');stepper(ach,c,'achievementCount','Показывать по',1,20,'из '+c.achievements.length);
 accordion(ach,c.achievements,{addLabel:'Добавить достижение',max:60,create:()=>({name:'',joke:'',icon:''}),
  head:(h,a)=>{h.append(el('span',a.name||'Новое достижение','adm-acc-title'),el('small',a.joke||'','adm-meta'))},
  body:(b,a,i,redraw)=>{const g=el('div','','adm-grid');b.append(g);limit(field(g,a,'name','Название'),22).addEventListener('change',redraw);field(g,a,'joke','Шутка при нажатии');sizeHint(media(g,a,'icon','Значок'),'64 × 64, на телефоне 56 × 56','256 × 256, квадрат')}});

 // Проекты
 const proj=pane('proj','Проекты','Карточки ниже — точно как на сайте. Перетаскивай их, меняй размер кнопками − и +, нажми на карточку, чтобы изменить текст и картинки.','projects');
 const counter=el('div','','adm-count-bar');proj.append(counter);const countShown=()=>{const list=c.projects.filter(x=>x.visible&&x.kind!=='game'),f=fitRows(list.map(cardSize));counter.replaceChildren(el('span','На витрине '),el('b',f.n+' '+plural(f.n,'карточка','карточки','карточек')),el('span',' · занято рядов: '),el('b',f.rows+' из 3'));if(list.length>f.n)counter.append(el('em',' · ещё '+(list.length-f.n)+(list.length-f.n===1?' не помещается':' не помещаются')+' — уменьши карточки или скрой лишние'))};countShown();window.__admCount=countShown;
 // Живая витрина: как на сайте, в настоящем размере. Перетаскивай карточки, нажми — откроется редактор.
 const boardWrap=el('div','','adm-board'),boardTop=el('div','','adm-board-top');boardTop.append(el('b','Так витрина выглядит на сайте'));let boardMode='pc';
 segmented(boardTop,[['pc','Компьютер'],['phone','Телефон']],boardMode,v=>{boardMode=v;drawBoard()},'Как показать витрину');
 const board=el('div','','adm-showcase'),rest=el('div','','adm-board-rest');boardWrap.append(boardTop,board,rest,el('h4','Все проекты','adm-h4'));proj.append(boardWrap);
 let drawProjects;
 const drawBoard=()=>{const cols=boardMode==='phone'?2:3,list=c.projects.filter(x=>x.visible&&x.kind!=='game'),f=fitRows(list.map(cardSize)),shown=list.slice(0,f.n);
  board.className='adm-showcase'+(cols===2?' is-phone':'');const grid=el('div','','project-grid');
  let pos=0;const spans=shown.map(x=>Math.min(cardSize(x),cols));spans.forEach((span,i)=>{if(pos&&pos+span>cols){spans[i-1]+=cols-pos;pos=0}pos=(pos+span)%cols});if(pos&&spans.length)spans[spans.length-1]+=cols-pos;
  shown.forEach((pr,i)=>{const card=el('div','','pcard span-'+spans[i]+(cols===2?' is-phone':''));card.dataset.index=c.projects.indexOf(pr);card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label','Изменить «'+(pr.name||'без названия')+'»');
   const text=el('div','','pcard-text'),icon=pr.icon?el('img','','pcard-icon'):el('span',(pr.name.trim()[0]||'?').toUpperCase(),'pcard-icon symbol-empty');if(pr.icon){icon.src=pr.icon;icon.alt=''}
   text.append(icon,el('h3',pr.name||'Без названия'),el('p',pr.description,'pcard-desc'),el('span','Открыть →','pcard-open'));card.append(text);
   const shots=[pr.shot,pr.shot2].filter(Boolean);if(shots.length){const fan=el('span','','pcard-shots');for(const src of shots){const im=el('img');im.src=src;im.alt='';fan.append(im)}card.append(fan)}
   const sz=cardSize(pr),ctl=el('span','','adm-board-size'),less=button('−','',null),more=button('+','',null);less.dataset.step='-1';more.dataset.step='1';less.disabled=sz===1;more.disabled=sz===3;less.setAttribute('aria-label','Сделать карточку меньше');more.setAttribute('aria-label','Сделать карточку больше');ctl.append(less,el('span',CARD_SIZES[sz].name),more);card.append(ctl);
   card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();drawProjects.open(pr)}};grid.append(card)});
  if(!shown.length)grid.append(el('p','На витрине пока пусто: включи «Показывать на витрине» у проекта.','adm-hint'));
  board.replaceChildren(grid);rest.replaceChildren();const hidden=list.slice(f.n);if(hidden.length){rest.append(el('span','Не поместились: '));hidden.forEach((pr,i)=>{const b=button(pr.name||'без названия','adm-link',()=>drawProjects.open(pr));rest.append(b);if(i<hidden.length-1)rest.append(', ')})}
  countShown()};
 // перетаскивание карточек на витрине
 let drag=null;
 board.addEventListener('click',e=>{const step=e.target.closest('.adm-board-size button');if(!step||step.disabled)return;const pr=c.projects[Number(step.closest('.pcard').dataset.index)];pr.size=Math.max(1,Math.min(3,cardSize(pr)+Number(step.dataset.step)));changed();drawProjects()});
 board.addEventListener('pointerdown',e=>{if(e.target.closest('.adm-board-size'))return;const card=e.target.closest('.pcard');if(!card||e.button>0)return;drag={card,x:e.clientX,y:e.clientY,moved:false,target:null,after:false};card.setPointerCapture(e.pointerId)});
 board.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.moved=true;drag.card.classList.add('is-dragging');
  drag.card.style.setProperty('--dx',(e.clientX-drag.x)+'px');drag.card.style.setProperty('--dy',(e.clientY-drag.y)+'px');
  const under=document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest&&n.closest('.adm-showcase .pcard')).find(n=>n&&n!==drag.card);
  board.querySelectorAll('.is-target-before,.is-target-after').forEach(n=>n.classList.remove('is-target-before','is-target-after'));
  if(under){const r=under.getBoundingClientRect();drag.after=e.clientX>r.left+r.width/2;drag.target=under;under.classList.add(drag.after?'is-target-after':'is-target-before')}else drag.target=null});
 const drop=()=>{if(!drag)return;const d=drag;drag=null;d.card.classList.remove('is-dragging');d.card.style.removeProperty('--dx');d.card.style.removeProperty('--dy');
  if(!d.moved){drawProjects.open(c.projects[Number(d.card.dataset.index)]);return}
  if(d.target){const item=c.projects[Number(d.card.dataset.index)],target=c.projects[Number(d.target.dataset.index)];c.projects.splice(c.projects.indexOf(item),1);c.projects.splice(c.projects.indexOf(target)+(d.after?1:0),0,item);changed();drawProjects()}else drawBoard()};
 board.addEventListener('pointerup',drop);board.addEventListener('pointercancel',drop);
 let boardTimer;proj.addEventListener('input',()=>{clearTimeout(boardTimer);boardTimer=setTimeout(drawBoard,150)});
 const colors=[['','Обычный'],['orange','Коричневый'],['beige','Бежевый'],['green','Зелёный'],['gold','Золотистый']];
 drawProjects=accordion(proj,c.projects,{afterDraw:()=>drawBoard(),addLabel:'Добавить проект',max:200,create:()=>({name:'',kind:'app',description:'',status:'Концепт',detail:'',icon:'',color:'',url:'',page:'',visible:true,size:1,shot:'',shot2:'',width:1,height:146}),
  head:(h,pr,i)=>{const sz=cardSize(pr);h.append(el('span',pr.name||'Новый проект','adm-acc-title'+(pr.visible?'':' is-muted')));if(pr.kind!=='game')h.append(el('span',CARD_SIZES[sz].name,'adm-chip gold'));h.append(el('span','','adm-grow'),el('span',pr.kind==='game'?'Игра':'Приложение','adm-chip '+(pr.kind==='game'?'violet':'blue')));if(!pr.visible)h.append(el('span','скрыт','adm-meta'))},
  body:(b,pr,i,redraw)=>{const size=cardSize(pr),S=CARD_SIZES[size],game=pr.kind==='game';switchControl(b,'Показывать на витрине',()=>pr.visible,v=>{pr.visible=v;countShown();redraw()});const split=el('div','','adm-split'),form=el('div','','adm-split-form');split.append(form);b.append(split);
   if(!game)sizePicker(form,pr,redraw);
   const g=el('div','','adm-grid');form.append(g);const nm=field(g,pr,'name','Название');nm.addEventListener('change',redraw);if(!game)limit(nm,S.title);field(g,pr,'status','Статус разработки');
   const d=el('div','','adm-wide');form.append(d);const desc=field(d,pr,'description',game?'Описание':'Описание — видно на карточке и в окне','textarea');if(!game)limit(desc,S.text);
   const g2=el('div','','adm-grid');form.append(g2);sizeHint(media(g2,pr,'icon','Иконка'),'56 × 56','256 × 256, квадрат');
   if(!game&&S.shots){sizeHint(media(g2,pr,'shot',S.shots===2?'Скриншот справа':'Скриншот'),'104 × 226','720 × 1600, вертикальный');if(S.shots===2)sizeHint(media(g2,pr,'shot2','Скриншот слева'),'104 × 226','720 × 1600, вертикальный')}
   field(g2,pr,'kind','Тип','text',[['app','Приложение'],['game','Игра']]).addEventListener('change',redraw);field(g2,pr,'page','Окно проекта','text',[['','Обычное окно'],['prichal','Своё окно: Причал'],['dalshe','Своё окно: Дальше']]);
   field(g2,pr,'url','Ссылка на проект (https://)','url');
   if(!game){sizeMap(split,size);promptBox(form,pr)}else split.append(el('p','Игры на витрине не показываются — только в списке игр.','adm-hint adm-map'));}});


 // Картинки
 const img=pane('img','Картинки','PNG, JPEG или WebP. Большие картинки уменьшаются без обрезки и сохраняются в WebP до 500 КБ.');const up=el('div','','adm-grid');img.append(up);
 const purpose={value:'avatar'};field(up,purpose,'value','Назначение','text',[['avatar','Фото — до 512 px'],['icon','Значок — до 256 px'],['frame','Прозрачная рамка — до 1024 px'],['background','Фоновая картинка — до 1920 px']]).oninput=e=>{purpose.value=e.target.value};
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

async function prepareImage(file,purpose){if(file.size>20*1024*1024)throw new Error('Исходная картинка слишком большая: предел 20 МБ.');const bitmap=await createImageBitmap(file);try{if(bitmap.width*bitmap.height>40000000)throw new Error('Слишком большое разрешение: используйте картинку до 40 мегапикселей.');const limit={avatar:512,icon:256,frame:1024,background:1920}[purpose]||512;let scale=Math.min(1,limit/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');for(let attempt=0;attempt<5;attempt++){canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',Math.max(.62,.86-attempt*.06)));if(!blob)throw new Error('Не удалось обработать картинку.');if(blob.size<=512000)return {blob,width:canvas.width,height:canvas.height};scale*=.8}throw new Error('Не удалось уменьшить файл до 500 КБ.')}finally{bitmap.close()}}

async function saveSettings(restore){if(editorBusy)return;editorBusy=true;syncBar('Сохранение…');$('#adm-save').disabled=true;
 try{if(!restore)cleanLists(settings.content);await api('/admin/settings','PATCH',{revision:settings.revision,...(restore?{restore}:{content:settings.content})});dirty=false;settings=null;await window.loadSiteEditor();await refreshSiteContent();syncBar('Сохранено на сайте');toast('Настройки сохранены')}
 catch(e){syncBar('Не сохранилось: '+(e.message||'ошибка'))}finally{editorBusy=false;syncBar($('#cms-state').textContent)}}

$('#adm-save').onclick=()=>saveSettings();
$('#adm-cancel').onclick=async()=>{if(dirty&&!confirm('Отменить несохранённые изменения?'))return;dirty=false;settings=null;await window.loadSiteEditor();await refreshSiteContent()};
$('#adm-preview').onclick=()=>{const c=structuredClone(settings.content);cleanLists(c);applySiteContent({...c,quote:c.quotes[0]||'',playing:c.playing[0]||'',friends:c.friends.items.slice(0,c.friends.count).map(f=>({name:f.name,state:f.state,status:f.statuses[0]||''})),achievements:c.achievements.slice(0,c.achievementCount),projects:c.projects.filter(p=>p.visible)});$('#admin-dialog').close();toast('Это предпросмотр, он не сохранён. Открой управление, чтобы сохранить или отменить.')};

window.loadSiteEditor=async()=>{if(!settings){host.replaceChildren(el('p','Загрузка настроек…','adm-hint'));settings=await api('/admin/settings');render()}else show(current)};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
})();
