// Управление сайтом v2: редактор (проекты, профиль, записи) и предпросмотр сайта на разной ширине и на готовых устройствах.
// Всё общение с сервером — через существующие /api/…; inline-стили запрещены CSP, размеры задаются через CSSOM.
(()=>{
const $=(s,r=document)=>r.querySelector(s);
const abs=u=>!u?'':/^(\/|https?:)/.test(u)?u:'/'+u;  // адреса картинок в данных — «assets/…», от корня сайта
function h(tag,props,...kids){const e=document.createElement(tag);for(const [k,v] of Object.entries(props||{})){if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
async function api(path,method='GET',data){
 const r=await fetch('/api'+path,{method,credentials:'same-origin',headers:method==='GET'?{}:{'Content-Type':'application/json','X-SPM-Request':'1'},body:data===undefined?undefined:JSON.stringify(data)});
 let j;try{j=await r.json()}catch{throw new Error('Сервер вернул неожиданный ответ.')}
 if(!r.ok){const e=new Error(j.error||'Запрос не выполнен.');e.status=r.status;throw e}return j}
const root=$('#adm-root');
let legalDocs=null,legalSlugs=[],settings=null,posts=[],dirty=false,tab='projects',lang='ru',cur=0,curPost=null,mobile='ed',session=null;
const L=k=>lang==='en'?k+'_en':k;           // поле на выбранном языке
let stateEl,saveBtn,pane,frame,pv={w:1445,h:876,name:'1445',route:'/',en:false,phone:false};

// ---------- вход
async function start(){
 try{session=await api('/session')}catch(e){root.replaceChildren(h('p',{class:'msg'},e.message));return}
 if(!session.authenticated)return loginView();
 try{settings=await api('/admin/settings');posts=(await api('/admin/content')).posts||[]}catch(e){root.replaceChildren(h('p',{class:'msg'},e.message));return}
 shell();draw();loadPreview()}
function loginView(){
 const setup=session.setupRequired,msg=h('p',{class:'state',role:'status'});
 const name=h('input',{id:'admin-name',autocomplete:'username',required:true}),pass=h('input',{id:'admin-password',type:'password',autocomplete:setup?'new-password':'current-password',required:true,minLength:setup?12:1}),key=setup?h('input',{id:'admin-key',autocomplete:'off'}):null;
 const form=h('form',{class:'login-form'},h('h1',{},setup?'Первая настройка':'Управление сайтом'),
  h('label',{class:'f'},'Имя',name),h('label',{class:'f'},'Пароль'+(setup?' (не короче 12 знаков)':''),pass),key&&h('label',{class:'f'},'Ключ настройки (если задан)',key),
  h('button',{class:'btn pri',type:'submit',id:'login-submit'},setup?'Создать администратора':'Войти'),msg);
 form.onsubmit=async ev=>{ev.preventDefault();msg.className='state';msg.textContent='Подключение…';
  try{if(setup)await api('/setup','POST',{name:name.value.trim(),password:pass.value,setupKey:key.value});await api('/login','POST',{name:name.value.trim(),password:pass.value});location.reload()}
  catch(e){msg.className='state err';msg.textContent=e.message}};
 root.replaceChildren(h('div',{class:'login'},form))}

// ---------- каркас
function shell(){
 stateEl=h('span',{class:'state',role:'status'},'Сохранено');saveBtn=h('button',{class:'btn pri',type:'button',disabled:true,onclick:save},'Сохранить');
 const out=h('button',{class:'btn sm',type:'button',onclick:async()=>{await api('/logout','POST',{});location.reload()}},'Выйти');
 pane=h('div',{class:'pane'});
 const tabs=h('div',{class:'tabs',role:'tablist'},...[['projects','Проекты'],['profile','Профиль'],['posts','Записи'],['stats','Посещения']].map(([k,t])=>h('button',{type:'button',role:'tab','data-t':k,class:k===tab?'on':'',onclick:()=>{tab=k;draw()}},t)),
  h('span',{class:'lang',role:'group','aria-label':'Язык полей'},...['ru','en'].map(l=>h('button',{type:'button','data-l':l,class:l===lang?'on':'',onclick:()=>{lang=l;draw();if(pv.en!==(l==='en')){pv.en=l==='en';const sel=root.querySelector('.pvt select[aria-label="Язык сайта"]');if(sel)sel.value=l;loadPreview()}}},l.toUpperCase()))));
 frame=h('iframe',{title:'Предпросмотр сайта'});
 const ed=h('section',{class:'ed'},tabs,pane);
 const pvs=h('section',{class:'pv'},previewBar(),devicesBar(),h('div',{class:'stage'},h('div',{class:'frame',id:'frame'},frame)));
 root.replaceChildren(h('div',{class:'adm','data-m':'ed'},
  h('header',{class:'top'},h('h1',{},'Управление сайтом'),h('a',{href:'/',target:'_blank',rel:'noopener'},'Открыть сайт'),h('span',{class:'sp'}),stateEl,saveBtn,h('span',{class:'who'},session.name||''),out),
  h('div',{class:'mobtabs'},h('button',{class:'btn sm',type:'button',onclick:()=>{$('.adm').dataset.m='ed'}},'Редактор'),h('button',{class:'btn sm',type:'button',onclick:()=>{$('.adm').dataset.m='pv';fitFrame()}},'Предпросмотр')),
  h('div',{class:'body'},ed,pvs)));
 addEventListener('resize',fitFrame);
 addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})}
function setState(t,cls){stateEl.textContent=t;stateEl.className='state '+(cls||'')}
// телевизор у строк состояния: «Загрузка» пока сохраняется, «Готово» после, «Ошибка» если не вышло
const TV={d:null,p:null,img:null};
const tvData=()=>TV.p||(TV.p=fetch(document.documentElement.dataset.tv).then(r=>r.json()).then(d=>TV.d=d).catch(()=>null));
function tvPlay(el,key,loop){const D=TV.d,q=D&&D.seq[key];if(!q)return;clearTimeout(el._t);const tok=el._k=(el._k||0)+1;
 (TV.img||(TV.img=new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=D.src}))).then(()=>{if(el._k!==tok)return;const w=el.clientWidth;el.style.backgroundImage='url('+D.src+')';el.style.backgroundSize=D.cols*w+'px '+D.rows*w+'px';let i=0;
  const step=()=>{if(el._k!==tok)return;const [f,d]=q[i];el.style.backgroundPosition=-(f%D.cols)*w+'px '+-Math.floor(f/D.cols)*w+'px';if(++i>=q.length){if(!loop)return;i=0}el._t=setTimeout(step,d)};step()})}
function stIcon(st){if(st._ic)return;const ic=document.createElement('span');ic.className='tv-s';ic.hidden=true;ic.setAttribute('aria-hidden','true');st.before(ic);st._ic=ic;let last='';
 const upd=()=>{const t=st.textContent.trim(),k=/\berr\b/.test(st.className)?'no':/\bok\b/.test(st.className)?'ok':/…$/.test(t)?'load':'';if(k===last)return;last=k;if(!k){ic.hidden=true;ic._k=(ic._k||0)+1;return}ic.hidden=false;tvData().then(()=>tvPlay(ic,k,k==='load'))};
 new MutationObserver(upd).observe(st,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});upd()}
new MutationObserver(()=>document.querySelectorAll('p.state,span.state,.state').forEach(stIcon)).observe(document.documentElement,{childList:true,subtree:true});document.querySelectorAll('.state').forEach(stIcon);
function markDirty(){if(!dirty){dirty=true;saveBtn.disabled=false;setState('Есть несохранённые изменения','dirty')}}

// ---------- поля
function fld(label,obj,key,o={}){
 const v=obj[key]??'',area=o.area,inp=h(area?'textarea':o.type==='select'?'select':'input',{type:o.type&&o.type!=='select'?o.type:area?undefined:'text',rows:o.rows||4,min:o.min,max:o.max,placeholder:o.ph});
 if(o.type==='select')for(const [val,t] of o.options)inp.append(h('option',{value:val},t));
 inp.value=v===null?'':v;inp.oninput=inp.onchange=()=>{let x=inp.value;if(o.type==='number')x=x===''?null:Number(x);obj[key]=x;markDirty();o.after&&o.after()};
 // рекомендуемая длина: счётчик желтеет за границами, сохранить можно всё равно
 let cnt=null;if(o.range){const [a,b]=o.range;cnt=h('small',{class:'cnt'});const upd=()=>{const n=inp.value.trim().length;cnt.textContent=n?`${n} зн. из ${a}–${b}${n<a?': коротковато':n>b?': длинновато':''}`:`Лучше ${a}–${b} знаков`;cnt.classList.toggle('off',!!n&&(n<a||n>b))};inp.addEventListener('input',upd);upd()}
 return h('label',{class:'f'},label,inp,cnt,o.hint&&h('small',{},o.hint))}
const sw=(label,obj,key)=>{const c=h('input',{type:'checkbox',checked:obj[key]!==false&&!!obj[key]});c.onchange=()=>{obj[key]=c.checked;markDirty();draw(true)};return h('label',{class:'sw'},c,label)};

async function pickImage(file,{square=false,max=1600}={}){
 if(file.size>20*1024*1024)throw new Error('Исходная картинка слишком большая: предел 20 МБ.');
 const bmp=await createImageBitmap(file),side=Math.min(bmp.width,bmp.height),src=square?[(bmp.width-side)/2,(bmp.height-side)/2,side,side]:[0,0,bmp.width,bmp.height];
 let scale=Math.min(1,max/Math.max(src[2],src[3])),blob=null;const cv=document.createElement('canvas');
 for(let i=0;i<6&&!blob;i++){cv.width=Math.max(1,Math.round(src[2]*scale));cv.height=Math.max(1,Math.round(src[3]*scale));const c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(bmp,...src,0,0,cv.width,cv.height);
  const b=await new Promise(r=>cv.toBlob(r,'image/webp',Math.max(.6,.88-i*.06)));if(b&&b.size<=500000)blob=b;else scale*=.8}
 if(!blob)throw new Error('Не удалось уменьшить картинку до 500 КБ.');
 const data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(blob)});
 const res=await api('/admin/media','POST',{name:file.name.replace(/[^\w.-]+/g,'-').slice(0,100)||'image.webp',mime:'image/webp',data});return '/api/media/'+res.id}
function upload(label,onDone,o){const inp=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true});
 const b=h('button',{class:'btn sm',type:'button',onclick:()=>inp.click()},label);
 inp.onchange=async()=>{const f=inp.files[0];if(!f)return;b.disabled=true;try{onDone(await pickImage(f,o));if(!o.noDirty)markDirty()}catch(e){setState(e.message,'err')}finally{b.disabled=false;inp.value=''}};
 return h('span',{},b,inp)}

// ---------- вкладки
function draw(keep){
 for(const b of root.querySelectorAll('.tabs [data-t]'))b.classList.toggle('on',b.dataset.t===tab);
 for(const b of root.querySelectorAll('.tabs [data-l]'))b.classList.toggle('on',b.dataset.l===lang);
 const top=pane.scrollTop;pane.replaceChildren(tab==='projects'?projectsPane():tab==='profile'?profilePane():tab==='stats'?statsPane():postsPane());if(keep)pane.scrollTop=top}

const SHOT_KEYS=['shot','shot2','shot3','shot4','shotLeft','shotRight'];
function projectsPane(){
 const ps=settings.content.projects;if(cur>=ps.length)cur=Math.max(0,ps.length-1);const p=ps[cur];
 const chips=h('div',{class:'chips'},...ps.map((x,i)=>h('button',{class:'chip'+(i===cur?' on':'')+(x.visible===false?' off':''),type:'button',onclick:()=>{cur=i;draw()}},x.name||'Без названия')),
  h('button',{class:'chip',type:'button',onclick:()=>{ps.push({name:'Новый проект',kind:'app',status:'В разработке',description:'',visible:true,icon:''});cur=ps.length-1;markDirty();draw()}},'+ Проект'));
 if(!p)return h('div',{},chips,h('p',{class:'note'},'Проектов пока нет.'));
 // скриншоты: общий список; старые поля shot…shotRight читаются по порядку и пишутся обратно только после правки
 if(!p._shots)p._shots=SHOT_KEYS.map(k=>p[k]).filter(Boolean);
 const maxShots=p.kind==='game'?4:5;
 const syncShots=()=>{SHOT_KEYS.forEach((k,i)=>p[k]=p._shots[i]||'');markDirty();draw(true)};
 const shots=h('div',{class:'shots'},...p._shots.map((u,i)=>h('div',{class:'shot'},h('img',{src:abs(u),alt:'Скриншот '+(i+1)}),h('div',{class:'bar'},
  h('button',{class:'btn',type:'button','aria-label':'Левее',disabled:i===0,onclick:()=>{[p._shots[i-1],p._shots[i]]=[p._shots[i],p._shots[i-1]];syncShots()}},'←'),
  h('button',{class:'btn',type:'button','aria-label':'Убрать',onclick:()=>{p._shots.splice(i,1);syncShots()}},'✕'),
  h('button',{class:'btn',type:'button','aria-label':'Правее',disabled:i===p._shots.length-1,onclick:()=>{[p._shots[i+1],p._shots[i]]=[p._shots[i],p._shots[i+1]];syncShots()}},'→')))));
 const add=p._shots.length<maxShots?upload('+ Скриншот',u=>{p._shots.push(u);syncShots()},{max:1600}):h('small',{class:'note'},p.kind==='game'?'У игры на сайте показываются 4 скриншота.':'У приложения на сайте показываются 5 скриншотов.');
 const move=d=>{const j=cur+d;if(j<0||j>=ps.length)return;[ps[cur],ps[j]]=[ps[j],ps[cur]];cur=j;markDirty();draw()};
 const T=(label,key,o)=>fld(label+(lang==='en'&&!o?.noTag?' (EN)':''),p,L(key),o);
 return h('div',{},chips,h('div',{class:'form'},
  h('div',{class:'bar'},h('img',{class:'ico',src:abs(p.icon),alt:'',hidden:!p.icon}),upload('Значок',u=>{p.icon=u;draw(true)},{square:true,max:256}),h('span',{class:'sp'}),
   h('button',{class:'btn sm',type:'button',onclick:()=>move(-1),disabled:cur===0},'Выше'),h('button',{class:'btn sm',type:'button',onclick:()=>move(1),disabled:cur===ps.length-1},'Ниже'),
   h('button',{class:'btn sm bad',type:'button',onclick:()=>{if(confirm('Убрать проект «'+p.name+'» с сайта? Сохранённые версии можно вернуть, но проект исчезнет из списка.')){ps.splice(cur,1);markDirty();draw()}}},'Удалить')),
  sw('Показывать на сайте',p,'visible'),
  T('Название','name'),
  h('div',{class:'row'},fld('Вид',p,'kind',{type:'select',options:[['app','Приложение'],['game','Игра']]})),
  T('Короткая строка для плитки','short',{range:[40,65],hint:'Одна фраза без точек, в плитке на главной и в «Проектах». Пусто — на сайте стоит запасная строка из кода или начало описания.'}),
  T('Описание','description',{area:true,rows:3}),
  T('Шутка','joke',{hint:'Цветная строка в окне проекта на главной. Пусто — запасная из кода.'}),
  T('Статус','status',{hint:'Точка на сайте красится по слову: «Вышло» — зелёная, «В разработке» — жёлтая, «Демо, судьба решается» — красная.'}),
  h('div',{class:'row'},fld('Цвет окна проекта',p,'theme',{type:'select',options:[['','Как раньше (по проекту)'],['pier','Pier — светлый, зелёный'],['dal','Дальше'],['pla','Многоточие'],['zap','Заперто'],['sm','Soft Meat'],['def','Нейтральный светлый']]})),
  h('h2',{class:'sec'},'Скриншоты'),shots,add,
  fld('Видео в окне проекта',p,'videos',{area:true,rows:2,ph:'assets/имя-видео.mp4',hint:'Играет при наведении на окно проекта. Только файл из папки assets; одна строка — одно видео.'}),
  h('h2',{class:'sec'},'Страница проекта'),
  T('О проекте','about',{area:true,rows:5,hint:'Абзацы — по строкам.'}),
  T('Что умеет','features',{area:true,rows:5,hint:'Одна строка — один пункт и подпись к скриншоту по порядку: до двоеточия — заголовок, после — пояснение. В окне проекта видны первые три.'}),
  T('Характеристики','facts',{area:true,rows:5,hint:'Одна строка — «Название: значение», лучше не больше пяти. Версию и размер обновляйте после каждого выпуска.'}),
  h('div',{class:'row'},fld('Google Play',p,'gplay',{ph:'https://play.google.com/…'}),fld('RuStore',p,'rustore',{ph:'https://www.rustore.ru/…'})),
  legalPane(p),
  h('p',{class:'note'},'Записи блога попадают в самый низ страницы проекта, если у записи есть тег с названием проекта.')))}

// ---------- документы проекта: свои страницы /privacy/… и /terms/… или внешние ссылки
function legalPane(p){
 const box=h('div',{},h('h2',{class:'sec'},'Документы'));
 if(legalDocs===null){api('/admin/legal').then(r=>{legalDocs=r.docs||[];legalSlugs=r.slugs||[];draw(true)}).catch(e=>{legalDocs=[];setState('Документы не загрузились: '+e.message,'err')});box.append(h('p',{class:'note'},'Загрузка…'));return box}
 const slug=legalSlugs[settings.content.projects.indexOf(p)];
 if(!slug){box.append(h('p',{class:'note'},'Сначала сохраните проект — тогда у него появится адрес для документов.'));return box}
 const msg=h('p',{class:'state',role:'status'});
 for(const [kind,label,ext] of [['privacy','Политика конфиденциальности','privacy'],['terms','Условия использования','terms']]){
  let d=legalDocs.find(x=>x.slug===slug&&x.kind===kind);if(!d){d={slug,kind,body:'',body_en:''};legalDocs.push(d)}
  const key=lang==='en'?'body_en':'body',ta=h('textarea',{rows:8,placeholder:'Текст документа. Абзацы — через пустую строку, «## Заголовок» — подзаголовок.'});ta.value=d[key]||'';ta.oninput=()=>{d[key]=ta.value;d._dirty=true};
  const addr='/'+kind+'/'+slug;
  box.append(h('div',{class:'legal-doc'},
   fld(label+' — внешняя ссылка',p,ext,{ph:'https://…',hint:'Если заполнено, на сайте ведёт сюда, а текст ниже не используется.'}),
   h('label',{class:'f'},label+' — текст для страницы на сайте'+(lang==='en'?' (EN)':''),ta,h('small',{},'Страница: ',h('a',{href:addr+(lang==='en'?'?lang=en':''),target:'_blank',rel:'noopener'},addr),'. Пустой текст на обоих языках — страницы нет, ссылки тоже.'))))}
 const go=async()=>{msg.className='state';msg.textContent='Сохранение…';try{for(const d of legalDocs.filter(x=>x.slug===slug&&x._dirty)){await api('/admin/legal/'+slug+'/'+d.kind,'PUT',{body:d.body||'',body_en:d.body_en||''});delete d._dirty}msg.className='state ok';msg.textContent='Документы сохранены.';reloadPreview()}catch(e){msg.className='state err';msg.textContent=e.message}};
 box.append(h('div',{class:'bar'},h('button',{class:'btn pri',type:'button',onclick:go},'Сохранить документы'),msg),h('small',{class:'note'},'Тексты документов сохраняются этой кнопкой, ссылки — общей «Сохранить» вверху.'));
 return box}

function profilePane(){
 const p=settings.content.profile;
 return h('div',{class:'form'},
  h('div',{class:'bar'},h('img',{class:'ico',src:abs(p.avatar)||'/assets/profile-photo.webp',alt:''}),upload('Другое фото',u=>{p.avatar=u;draw(true)},{square:true,max:512})),
  fld('Имя',p,'name'),
  fld('О себе'+(lang==='en'?' (EN)':''),p,L('description'),{area:true,rows:6,hint:'Этот текст стоит рядом с фото на главной. Строка со звёздочкой в начале станет сноской в подвале главной.'}),
  h('h2',{class:'sec'},'Соцсети в шапке'),
  ...(()=>{p.socials=p.socials||{};return [['telegram','Телеграм','https://t.me/…'],['github','GitHub','https://github.com/…'],['instagram','Инстаграм','https://www.instagram.com/…'],['x','X','https://x.com/…'],['mail','Почта','name@example.com']].map(([k,l,ph])=>fld(l,p.socials,k,{ph,type:k==='mail'?'email':'url'}))})(),
  h('small',{class:'note'},'Пустое поле — остаётся ссылка, которая стоит сейчас.'),
  h('p',{class:'note'},'Гости у двери, их реплики и разговоры Виктора и дуба пока задаются в коде, форм для них нет.'))}

// ---------- посещения: суммы за период, без данных о людях
let stDays=30;
function statsPane(){
 const box=h('div',{class:'form'}),pick=h('div',{class:'chips'},...[7,30,90].map(d=>h('button',{class:'chip'+(d===stDays?' on':''),type:'button',onclick:()=>{stDays=d;draw()}},d+' дней')));
 box.append(pick,h('p',{class:'state'},'Загрузка…'));
 const page=k=>{const m=k.match(/^\/(projects|news|privacy|terms)\/(.+)$/);if(k==='/')return 'Главная';if(k==='/projects')return 'Проекты';if(k==='/news')return 'Блог';if(!m)return k;
  if(m[1]==='news')return 'Запись: '+((posts.find(x=>(x.id===m[2]||x.slug===m[2]))||{}).title||'удалена');return (m[1]==='privacy'?'Политика: ':m[1]==='terms'?'Условия: ':'')+m[2]};
 const names=(()=>{try{return new Intl.DisplayNames(['ru'],{type:'region'})}catch{return null}})(),land=k=>{if(k==='??')return 'Неизвестно';try{return names?names.of(k):k}catch{return k}};
 const list=(title,rows,name,key)=>{const max=Math.max(1,...rows.map(r=>r[key]));return h('div',{},h('h2',{class:'sec'},title),rows.length?h('ol',{class:'st-l'},...rows.map(r=>h('li',{},h('span',{},name(r.k)),h('meter',{min:0,max,value:r[key],'aria-hidden':'true'}),h('b',{},String(r[key]))))):h('p',{class:'note'},'Пока пусто.'))};
 api('/admin/stats?days='+stDays).then(d=>{if(tab!=='stats'||d.days!==stDays)return;
  box.replaceChildren(pick,h('div',{class:'st-n'},h('p',{},h('b',{},String(d.total.visits)),' заходов'),h('p',{},h('b',{},String(d.total.views)),' просмотров')),
   list('По дням, заходы',d.byDay.slice().reverse(),k=>k.slice(8)+'.'+k.slice(5,7),'visits'),list('Откуда пришли',d.sources,k=>k==='direct'?'Напрямую':k,'visits'),list('Страницы, просмотры',d.pages,page,'views'),
   list('Страны, заходы',d.countries,land,'visits'),list('Устройства, заходы',d.devices,k=>k==='phone'?'Телефон':'Планшет и компьютер','visits'),
   h('p',{class:'note'},'Заход — открыл сайт, просмотр — каждая страница. Считаются только суммы за день: без куки, адресов и имён. Пока вы вошли в управление, ваши заходы на основной сайт не считаются.'))
 }).catch(e=>box.replaceChildren(pick,h('p',{class:'state err'},e.message)));
 return box}

function postsPane(){
 const list=h('div',{class:'chips'},...posts.map(x=>h('button',{class:'chip'+(curPost===x.id?' on':'')+(x.status!=='published'?' off':''),type:'button',onclick:()=>{curPost=x.id;draw()}},(x.status==='published'?'':'черновик · ')+x.title)),
  h('button',{class:'chip',type:'button',onclick:()=>{curPost='new';draw()}},'+ Запись'));
 if(!curPost)return h('div',{},list,h('p',{class:'note'},'Выберите запись или создайте новую.'));
 const isNew=curPost==='new',x=isNew?(posts._new||(posts._new={title:'',body:'',tags:'',status:'draft'})):posts.find(p=>p.id===curPost);
 if(!x){curPost=null;return draw()}
 const msg=h('p',{class:'state',role:'status'});
 let bodyArea;const f={title:fld('Заголовок',x,'title'),tags:fld('Теги (через запятую)',x,'tags'),status:fld('Статус',x,'status',{type:'select',options:[['draft','Черновик'],['published','Опубликовано']]}),body:fld('Текст',x,'body',{area:true,rows:18,hint:'Абзацы — через пустую строку, «## Заголовок» — подзаголовок, «![подпись](assets/…)» — картинка. Английский перевод делается сам при сохранении.'})};
 bodyArea=f.body.querySelector('textarea');
 const addPic=upload('+ Картинка в текст',u=>{const t=bodyArea,pos=t.selectionStart??t.value.length,line='\n\n![Подпись](' + u + ')\n\n';t.value=t.value.slice(0,pos)+line+t.value.slice(pos);x.body=t.value;t.focus()},{max:1600,noDirty:true});
 const del=!isNew&&h('button',{class:'btn sm bad',type:'button',onclick:async()=>{if(!confirm('Удалить запись «'+x.title+'» навсегда? Вернуть её будет нельзя.'))return;try{await api('/admin/posts/'+x.id,'DELETE');posts=(await api('/admin/content')).posts||[];curPost=null;draw();setState('Запись удалена.','ok');reloadPreview()}catch(e){msg.className='state err';msg.textContent=e.message}}},'Удалить запись');
 const go=async()=>{msg.className='state';msg.textContent='Сохранение…';try{
   const data={title:x.title,body:x.body,tags:x.tags||'',status:x.status};
   const r=isNew?await api('/admin/posts','POST',data):await api('/admin/posts/'+x.id,'PATCH',data);
   posts=(await api('/admin/content')).posts||[];delete posts._new;curPost=isNew?r.id:x.id;
   const tr={ok:'Перевод обновлён.',same:'Перевод актуален.','no-key':'Перевод не сделан: на сервере нет ключа.'}[r.translated]||(r.translated?'Перевод не удался ('+r.translated+').':'');
   draw();setState('Запись сохранена. '+tr,'ok');reloadPreview()}catch(e){msg.className='state err';msg.textContent=e.message}};
 return h('div',{},list,h('div',{class:'form'},f.title,h('div',{class:'row'},f.status,f.tags),f.body,h('div',{class:'bar'},addPic,h('small',{class:'note'},'Ссылки в тексте становятся кликабельными сами.')),h('div',{class:'bar'},h('button',{class:'btn pri',type:'button',onclick:go},'Сохранить запись'),msg,h('span',{class:'sp'}),del),
  h('p',{class:'note'},'Записи сохраняются сразу, отдельно от кнопки «Сохранить» вверху.')))}

// ---------- сохранение проектов и профиля
async function save(){
 saveBtn.disabled=true;setState('Сохранение…');
 try{
  const c=structuredClone(settings.content);
  for(const p of c.projects){delete p._shots;delete p.progress}
  await api('/admin/settings','PATCH',{revision:settings.revision,content:c});
  settings=await api('/admin/settings');dirty=false;setState('Сохранено на сайте','ok');draw(true);reloadPreview();
 }catch(e){saveBtn.disabled=false;setState('Не сохранилось: '+e.message,'err')}}

// ---------- предпросмотр
const DEV=[['Компьютер',[['1024',1024,768],['1280',1280,720],['1445',1445,876],['1920',1920,1080]]],['Android',[['Galaxy S25',360,780],['Pixel 9',412,915]]],['iPhone',[['SE',375,667],['16',393,852],['16 Pro Max',440,956]]],['Планшет',[['iPad Air',820,1180]]]];
let wIn,hIn,rng,info,routeSel,devBtns=[];
function previewBar(){
 routeSel=h('select',{'aria-label':'Страница',onchange:()=>{pv.route=routeSel.value;loadPreview()}});
 const lg=h('select',{'aria-label':'Язык сайта',onchange:()=>{pv.en=lg.value==='en';loadPreview()}},h('option',{value:'ru'},'RU'),h('option',{value:'en'},'EN'));
 wIn=h('input',{type:'number',min:300,max:2560,'aria-label':'Ширина',oninput:()=>setSize(+wIn.value||pv.w,pv.h,'')});hIn=h('input',{type:'number',min:300,max:2560,'aria-label':'Высота',oninput:()=>setSize(pv.w,+hIn.value||pv.h,'')});
 rng=h('input',{type:'range',min:320,max:1920,step:1,'aria-label':'Ширина ползунком',oninput:()=>setSize(+rng.value,pv.h,'')});
 info=h('span',{class:'info'});
 const rot=h('button',{class:'btn sm',type:'button',onclick:()=>setSize(pv.h,pv.w,pv.name)},'Повернуть');
 const reload=h('button',{class:'btn sm',type:'button',onclick:()=>reloadPreview()},'Обновить');
 return h('div',{class:'pvt'},routeSel,lg,rng,wIn,'×',hIn,rot,reload,info)}
function devicesBar(){
 return h('div',{class:'devs'},...DEV.map(([g,items])=>h('span',{class:'grp'},h('b',{},g),...items.map(([n,w,hh])=>{const b=h('button',{class:'dev',type:'button','data-n':n,onclick:()=>setSize(w,hh,n,g!=='Компьютер')},n);devBtns.push(b);return b}))),
  h('span',{class:'grp'},h('b',{},'Fold 7'),...[['раскрытый',984,1092],['сложенный',412,960]].map(([n,w,hh])=>{const b=h('button',{class:'dev',type:'button','data-n':'Fold '+n,onclick:()=>setSize(w,hh,'Fold '+n,true)},n);devBtns.push(b);return b})))}
function setSize(w,hh,name,phone){pv.w=Math.max(300,Math.min(2560,Math.round(w)));pv.h=Math.max(300,Math.min(2560,Math.round(hh)));if(name!==undefined)pv.name=name;if(phone!==undefined)pv.phone=phone;fitFrame()}
function fitFrame(){
 const box=$('#frame');if(!box)return;const st=box.parentElement,aw=st.clientWidth-32,ah=st.clientHeight-32;if(aw<=0||ah<=0)return;
 const sc=Math.min(1,aw/pv.w,ah/pv.h);
 box.style.width=Math.round(pv.w*sc)+'px';box.style.height=Math.round(pv.h*sc)+'px';box.classList.toggle('phone',pv.phone&&pv.w<=900);
 frame.style.width=pv.w+'px';frame.style.height=pv.h+'px';frame.style.transform='scale('+sc+')';
 wIn.value=pv.w;hIn.value=pv.h;rng.value=Math.min(1920,Math.max(320,pv.w));info.textContent=pv.w+'×'+pv.h+' · '+Math.round(sc*100)+'%';
 devBtns.forEach(b=>b.classList.toggle('on',b.dataset.n===pv.name))}
function routes(){const c=settings.content;return [['/','Главная'],['/projects','Проекты'],...c.projects.filter(p=>p.visible!==false&&p.name).map(p=>['/projects/'+slug(p),'Проект: '+p.name]),['/news','Блог'],...posts.filter(p=>p.status==='published').slice(0,10).map(p=>['/news/'+(p.slug||p.id),'Запись: '+p.title])]}
// адрес проекта строится из названия так же, как на сервере (projectSlug в server/content.mjs)
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const slug=p=>p.name?.trim()==='Причал'?'pier':String(p.name||'').toLowerCase().split('').map(c=>TR[c]??c).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'app';
function loadPreview(){
 routeSel.replaceChildren(...routes().map(([v,t])=>h('option',{value:v},t)));if(![...routeSel.options].some(o=>o.value===pv.route))pv.route='/';routeSel.value=pv.route;
 frame.src=pv.route+(pv.en?'?lang=en':'');fitFrame()}
function reloadPreview(){const r=routes();routeSel.replaceChildren(...r.map(([v,t])=>h('option',{value:v},t)));routeSel.value=pv.route;try{frame.contentWindow.location.reload()}catch{frame.src=frame.src}}

start();
})();
