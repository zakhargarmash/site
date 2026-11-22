const $=selector=>document.querySelector(selector);
let currentArticle=null,routeVersion=0;
let session={authenticated:false},adminData={posts:[],comments:[]},busy=false;
const date=value=>new Date(value).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function el(tag,text='',cls=''){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
function toast(text,title,mark,tone){const box=$('#toast');box.replaceChildren();box.classList.toggle('rich',!!title);if(title){const body=el('span');body.append(el('small',title),el('b',text));box.append(el('span',mark||'!','toast-icon '+(tone||'')),body)}else box.textContent=text;box.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,5000)}
async function api(path,method='GET',data){
 if(location.protocol==='file:')throw new Error('Откройте сайт через сервер: http://127.0.0.1:4173');
 const response=await fetch('/api'+path,{method,credentials:'same-origin',headers:method==='GET'?{}:{'Content-Type':'application/json','X-SPM-Request':'1'},body:data===undefined?undefined:JSON.stringify(data)});
 let result;try{result=await response.json()}catch{throw new Error('Сервер вернул неожиданный ответ.')}
 if(!response.ok){const error=new Error(result.error||'Запрос не выполнен.');error.status=response.status;throw error}return result;
}
function showError(target,error){target.textContent=error.message;target.classList.add('error')}
function renderComments(comments){const list=$('#comment-list');list.replaceChildren();$('#comment-count').textContent=comments.length;if(!comments.length)list.append(el('p','Пока нет комментариев.','empty'));for(const c of comments){const row=el('article','','comment'),body=el('div');row.append(el('span',c.name.slice(0,1).toUpperCase(),'comment-icon'));const head=el('div');head.append(el('b',c.name),el('small',' '+date(c.created_at)));body.append(head,el('p',c.body));row.append(body);list.append(row)}}
function renderPosts(posts){
 for(const selector of ['#published-posts','#blog-posts']){const list=$(selector);if(!list)continue;list.replaceChildren();if(!posts.length)list.append(el('p','Пока нет публикаций.','empty panel-body'));for(const post of posts){const row=el('article','','published-post blog-preview');const title=el('h3',post.title),link=el('a','Читать запись');link.href='#post/'+post.id;row.append(el('small',date(post.created_at)),title,el('p',post.body.length>220?post.body.slice(0,220)+'…':post.body),link);list.append(row)}}
}
async function refreshPublic(){const results=await Promise.allSettled([api('/comments'),api('/posts')]);if(results[0].status==='fulfilled')renderComments(results[0].value.comments);else showError($('#comment-status'),results[0].reason);if(results[1].status==='fulfilled')renderPosts(results[1].value.posts);else{for(const selector of ['#published-posts','#blog-posts'])$(selector).replaceChildren(el('p',results[1].reason.message,'empty panel-body'))}}
$('#message').addEventListener('input',()=>$('#send').disabled=busy||!$('#message').value.trim());
$('#comment-form').onsubmit=async event=>{event.preventDefault();if(busy||!$('#message').value.trim())return;busy=true;$('#send').disabled=true;const status=$('#comment-status');status.classList.remove('error');status.textContent='Отправка…';try{const result=await api('/comments','POST',{name:$('#name').value.trim()||anonName,body:$('#message').value.trim()});event.target.reset();status.textContent=result.message;toast(result.message)}catch(error){showError(status,error)}finally{busy=false;$('#send').disabled=!$('#message').value.trim()}};
async function syncSession(){session=await api('/session');$('#login-form').hidden=session.authenticated;$('#admin-workspace').hidden=!session.authenticated;$('#admin-dialog').classList.toggle('adm-wide',!!session.authenticated);$('.adm-user').hidden=!session.authenticated;$('#signed-in-name').textContent=session.name||'';$('#admin-password').minLength=session.setupRequired?12:1;$('#admin-password').autocomplete=session.setupRequired?'new-password':'current-password';$('#setup-key-row').hidden=!session.setupRequired||location.hostname==='127.0.0.1'||location.hostname==='localhost';$('#login-submit').textContent=session.setupRequired?'Создать администратора':'Войти';$('#login-help').textContent=session.setupRequired?'Первоначальная настройка. Задайте имя и пароль от 12 символов.':'Войдите, чтобы управлять публикациями и комментариями.';if(session.setupRequired&&!session.setupAllowed){$('#login-form').hidden=true;$('#admin-status').textContent='Первоначальная настройка ещё не разрешена на сервере.'}if(session.authenticated)await loadAdmin()}
const openAdmin=async event=>{event?.preventDefault();if(!$('#admin-dialog').open)$('#admin-dialog').showModal();$('#admin-status').textContent='Подключение…';$('#admin-status').classList.remove('error');try{await syncSession();if(session.setupAllowed||!session.setupRequired)$('#admin-status').textContent=''}catch(error){showError($('#admin-status'),error)}};
$('#login-form').onsubmit=async event=>{event.preventDefault();const button=$('#login-submit');button.disabled=true;$('#admin-status').classList.remove('error');$('#admin-status').textContent='Подключение…';const data={name:$('#admin-name').value.trim(),password:$('#admin-password').value,setupKey:$('#setup-key').value};try{if(session.setupRequired)await api('/setup','POST',data);await api('/login','POST',data);$('#admin-password').value='';$('#setup-key').value='';await syncSession();$('#admin-status').textContent='Вход выполнен.'}catch(error){showError($('#admin-status'),error)}finally{button.disabled=false}};
$('#logout').onclick=async()=>{try{await api('/logout','POST',{});adminData={posts:[],comments:[]};$('#moderation').replaceChildren();$('#admin-posts').replaceChildren();resetPost();await syncSession();$('#admin-status').textContent='Вы вышли.'}catch(error){showError($('#admin-status'),error)}};
const statusNames={draft:'Черновик',published:'Опубликовано',pending:'Ожидает проверки',approved:'Одобрен',hidden:'Скрыт'};
function resetPost(){$('#post-form').reset();$('#post-id').value=''}
$('#post-reset').onclick=resetPost;
async function adminChange(path,data){await api(path,'PATCH',data);await Promise.all([loadAdmin(),refreshPublic()]);if(currentArticle)await loadArticle(currentArticle)}
async function loadAdmin(){
 adminData=await api('/admin/content');const posts=$('#admin-posts'),comments=$('#moderation');posts.replaceChildren();comments.replaceChildren();
 if(!adminData.posts.length)posts.append(el('p','Публикаций пока нет.','empty'));
 for(const post of adminData.posts){const item=el('article','','moderation-item'),edit=el('button','Редактировать','secondary');edit.type='button';edit.onclick=()=>{$('#post-id').value=post.id;$('#post-title').value=post.title;$('#post-body').value=post.body;$('#post-state').value=post.status;$('#post-title').focus()};item.append(el('b',post.title),el('small',statusNames[post.status]),edit);posts.append(item)}
 if(!adminData.comments.length)comments.append(el('p','Комментариев пока нет.','empty'));
 for(const comment of adminData.comments){const item=el('article','','moderation-item'),actions=el('div','','admin-actions');item.append(el('b',comment.name),el('small',date(comment.created_at)+' · '+statusNames[comment.status]+(comment.post_id?' · К записи':' · На профиле')),el('p',comment.body));for(const [status,label] of [['approved','Одобрить'],['hidden','Скрыть'],['pending','На проверку']]){if(comment.status===status)continue;const button=el('button',label,'secondary');button.type='button';button.onclick=async()=>{button.disabled=true;try{await adminChange('/admin/comments/'+comment.id,{status});$('#admin-status').textContent='Статус комментария изменён.'}catch(error){showError($('#admin-status'),error);button.disabled=false}};actions.append(button)}item.append(actions);comments.append(item)}
 renderSupport();
}
$('#post-form').onsubmit=async event=>{event.preventDefault();const button=event.target.querySelector('button');button.disabled=true;$('#admin-status').classList.remove('error');try{const id=$('#post-id').value,data={title:$('#post-title').value.trim(),body:$('#post-body').value.trim(),status:$('#post-state').value};await api('/admin/posts'+(id?'/'+id:''),id?'PATCH':'POST',data);resetPost();await Promise.all([loadAdmin(),refreshPublic()]);if(currentArticle)await loadArticle(currentArticle);$('#admin-status').textContent='Запись сохранена.';toast('Запись сохранена')}catch(error){showError($('#admin-status'),error)}finally{button.disabled=false}};
function markFriendSent(){const button=$('#friend');button.textContent='Заявка отправлена…';button.disabled=true;button.classList.add('sent')}
try{if(localStorage.getItem('spm-friend'))markFriendSent()}catch{}
$('#friend').onclick=()=>{markFriendSent();try{localStorage.setItem('spm-friend','1')}catch{}closeMenu();friendLinks.hidden=false;toast('Zakhar рассматривает. Среднее время ответа: 3–5 лет.','Заявка в друзья','?')};
document.querySelectorAll('[data-close-dialog]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
refreshPublic();

const projectCopy={};
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
 $('#project-title').textContent=button.dataset.project;
 $('#project-description').textContent=projectCopy[button.dataset.project];
 $('#project-dialog').showModal();
}));
document.querySelectorAll('#project-dialog button').forEach(button=>button.onclick=()=>$('#project-dialog').close());
const menu=$('#profile-menu');
const friendLinks=$('#friend-links');
function closeMenu(){menu.hidden=true;$('#more').setAttribute('aria-expanded','false')}
function closePopups(){closeMenu();friendLinks.hidden=true}
$('#more').onclick=()=>{friendLinks.hidden=true;menu.hidden=!menu.hidden;$('#more').setAttribute('aria-expanded',String(!menu.hidden))};
const menuJokes={report:['Я тоже на себя жалуюсь. Рассмотрим вместе.','Жалоба принята','!','red'],block:['Я всё ещё здесь. Как и ты.','Попытка засчитана','×','grey']};
menu.querySelectorAll('[data-menu-joke]').forEach(button=>button.onclick=()=>{closeMenu();toast(...menuJokes[button.dataset.menuJoke])});
document.addEventListener('click',event=>{if(!event.target.closest('.friend-actions'))closePopups()});
document.querySelectorAll('#profile-menu a,#friend-links a').forEach(a=>a.addEventListener('click',closePopups));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closePopups()});
const catalogData=[];
function renderCatalog(filter='all'){
 const catalog=$('#catalog');catalog.replaceChildren();for(const project of catalogData.filter(p=>filter==='all'||p.kind===filter)){
  if(project.name==='Помнишь?'){const feature=el('div','','featured');feature.append(el('span','','project-mark target'));const text=el('div');text.append(el('small','ИЗ МАКЕТА · ГЛАВНЫЙ ПРОЕКТ','mint'),el('h3',project.name),el('p',project.description),el('span','Приложение','tag'),el('span',project.status,'tag'));feature.append(text);catalog.append(feature);continue}
  const row=el('article','','catalog-item'),icon=el('span',project.kind==='game'?'◈':'','catalog-icon');if(project.icon){const image=document.createElement('img');image.src='assets/'+project.icon+'.png';image.alt='';icon.append(image)}const text=el('div');text.append(el('h3',project.name),el('p',project.description),el('span',project.kind==='app'?'Приложение':'Игра','tag'),el('span',project.status,'tag'));const details=document.createElement('details');details.append(el('summary','Краткое описание'),el('p','Проект перенесён из дизайн-макета. Описание, материалы и ссылка на релиз появятся после добавления автором.'));row.append(icon,text,details);catalog.append(row)
 }
}
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));renderCatalog(button.dataset.filter)});renderCatalog();
document.querySelectorAll('[data-admin-open]').forEach(link=>link.onclick=openAdmin);
function renderSupport(){const list=$('#admin-support');list.replaceChildren();if(!adminData.support?.length){list.append(el('p','Обращений пока нет.','empty'));return}for(const message of adminData.support){const row=el('article','','support-item'),button=el('button',message.status==='open'?'Отметить обработанным':'Вернуть в открытые','secondary');row.append(el('b',message.topic+' · '+message.project),el('small',date(message.created_at)+' · '+(message.status==='open'?'Открыто':'Обработано')),el('p',message.body),el('small',message.contact?'Контакт: '+message.contact:'Контакт для ответа не указан'));button.onclick=async()=>{button.disabled=true;try{await api('/admin/support/'+message.id,'PATCH',{status:message.status==='open'?'handled':'open'});await loadAdmin();$('#admin-status').textContent='Статус обращения изменён.'}catch(error){showError($('#admin-status'),error);button.disabled=false}};row.append(button);list.append(row)}}
let supportBusy=false;
$('#support-form').onsubmit=async event=>{event.preventDefault();if(supportBusy)return;supportBusy=true;const button=event.target.querySelector('button'),status=$('#support-status');button.disabled=true;status.classList.remove('error');status.textContent='Отправка…';try{const result=await api('/support','POST',{topic:$('#support-topic').value,project:$('#support-project').value,contact:$('#support-contact').value.trim(),body:$('#support-message').value.trim()});event.target.reset();status.textContent=result.message;toast('Сообщение отправлено')}catch(error){showError(status,error)}finally{supportBusy=false;button.disabled=false}};
function renderArticleComments(comments){const list=$('#article-comment-list');list.replaceChildren();$('#article-comment-count').textContent=comments.length;if(!comments.length)list.append(el('p','Пока нет комментариев.','empty'));for(const comment of comments){const row=el('article','','comment'),body=el('div');body.append(el('b',comment.name),el('small',' '+date(comment.created_at)),el('p',comment.body));row.append(el('span',comment.name.slice(0,1).toUpperCase(),'comment-icon'),body);list.append(row)}}
async function loadArticle(id){const version=++routeVersion;$('#article-title').textContent='Загрузка записи…';$('#article-date').textContent='';$('#article-body').textContent='';$('#article-comments-panel').hidden=true;try{const result=await api('/posts/'+encodeURIComponent(id));if(version!==routeVersion||currentArticle!==id)return;$('#article-title').textContent=result.post.title;$('#article-date').textContent=date(result.post.created_at);$('#article-body').textContent=result.post.body;document.title=result.post.title+' · Zakhar Garmash';$('#article-comments-panel').hidden=false;const comments=await api('/comments?post='+encodeURIComponent(id));if(version!==routeVersion||currentArticle!==id)return;renderArticleComments(comments.comments)}catch(error){if(version===routeVersion&&currentArticle===id){$('#article-title').textContent='Запись недоступна';$('#article-body').textContent=error.message}}}
let articleBusy=false;
$('#article-message').oninput=()=>$('#article-send').disabled=articleBusy||!$('#article-message').value.trim();
$('#article-comment-form').onsubmit=async event=>{event.preventDefault();if(articleBusy||!currentArticle)return;const postId=currentArticle,status=$('#article-comment-status');articleBusy=true;$('#article-send').disabled=true;status.classList.remove('error');status.textContent='Отправка…';try{const result=await api('/comments','POST',{name:$('#article-name').value.trim()||anonName,body:$('#article-message').value.trim(),postId});if(currentArticle===postId){event.target.reset();status.textContent=result.message}toast(result.message)}catch(error){if(currentArticle===postId)showError(status,error)}finally{articleBusy=false;$('#article-send').disabled=!$('#article-message').value.trim()}};
const sectionTitles={profile:'Профиль',projects:'Мои проекты',blog:'Блог',support:'Поддержка'};
function route(){
 const hash=location.hash.slice(1),postMatch=hash.match(/^post\/([a-f0-9-]{36})$/);let screen=postMatch?'article':Object.hasOwn(sectionTitles,hash)?hash:'profile';const previous=currentArticle;currentArticle=postMatch?postMatch[1]:null;
 document.querySelectorAll('[data-screen]').forEach(element=>element.hidden=element.dataset.screen!==screen);document.body.classList.toggle('inner-page',screen!=='profile');document.title=(sectionTitles[screen]||'Запись')+' · Zakhar Garmash';document.querySelectorAll('nav a').forEach(a=>{const selected=a.hash==='#'+(screen==='article'?'blog':screen);a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 closeMenu();if(currentArticle){if(currentArticle!==previous){$('#article-comment-form').reset();$('#article-send').disabled=true;$('#article-comment-status').textContent='';$('#article-comment-list').replaceChildren()}loadArticle(currentArticle)}else routeVersion++;window.scrollTo(0,0);
}
addEventListener('hashchange',route);route();
document.querySelectorAll('[data-joke]').forEach(button=>button.onclick=()=>toast(button.dataset.joke));

// Decorative background: silent loop; respect the visitor's reduced-motion preference.
const backgroundVideo=document.querySelector('.profile-background');
const motionToggle=document.querySelector('.motion-toggle');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let backgroundPaused=false; // фон включён по умолчанию; посетитель может поставить его на паузу кнопкой
function syncBackground(){
 const profileVisible=!document.body.classList.contains('inner-page');
 if(!backgroundPaused&&profileVisible){
  if(!backgroundVideo.getAttribute('src'))backgroundVideo.src=videoSource(backgroundVideo.dataset.src);
  backgroundVideo.muted=true;
  backgroundVideo.play().catch(error=>{if(error.name==='NotAllowedError'){backgroundPaused=true;syncBackground()}});
 }else backgroundVideo.pause();
 motionToggle.textContent=backgroundPaused?'Включить фон':'Приостановить фон';
 motionToggle.setAttribute('aria-pressed',String(backgroundPaused));
}
motionToggle.onclick=()=>{backgroundPaused=!backgroundPaused;syncBackground()};
addEventListener('hashchange',syncBackground);
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundVideo.pause();else syncBackground()});
syncBackground();


const nameHistoryToggle=document.querySelector('#name-history-toggle');
const nameHistory=document.querySelector('#name-history');
function closeNameHistory(){nameHistory.hidden=true;nameHistoryToggle.setAttribute('aria-expanded','false')}
nameHistoryToggle.onclick=()=>{nameHistory.hidden=!nameHistory.hidden;nameHistoryToggle.setAttribute('aria-expanded',String(!nameHistory.hidden))};
document.addEventListener('click',event=>{if(!event.target.closest('.name-line'))closeNameHistory()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!nameHistory.hidden){closeNameHistory();nameHistoryToggle.focus()}});
addEventListener('hashchange',closeNameHistory);

// Old Safari/iPhone can't play VP9 WebM: fall back to the H.264 copy that sits next to packaged backgrounds.
function videoSource(src){return /^\/?assets\/[a-z0-9-]+\.webm$/.test(src)&&!backgroundVideo.canPlayType('video/webm; codecs="vp9"')?src.replace(/\.webm$/,'.mp4'):src}
// One random anonymous name per visitor, shown before sending.
const anonName=(()=>{const make=()=>'Аноним'+(1000+crypto.getRandomValues(new Uint16Array(1))[0]%9000);try{let name=localStorage.getItem('spm-anon');if(!/^Аноним\d{4}$/.test(name||'')){name=make();localStorage.setItem('spm-anon',name)}return name}catch{return make()}})();
document.querySelectorAll('#name,#article-name').forEach(input=>input.placeholder=anonName);$('#anon-name').textContent=anonName;
// The admin login is not linked publicly: open it with /#admin.
function adminFromHash(){if(location.hash!=='#admin')return;history.replaceState(null,'',location.pathname+location.search);openAdmin()}
addEventListener('hashchange',adminFromHash);
// If the browser claims WebM support but can't decode it, retry once with the MP4 copy.
backgroundVideo.addEventListener('error',()=>{const src=backgroundVideo.getAttribute('src')||'';if(/^\/?assets\/[a-z0-9-]+\.webm$/.test(src)){backgroundVideo.src=src.replace(/\.webm$/,'.mp4');if(!backgroundPaused&&!document.body.classList.contains('inner-page'))backgroundVideo.play().catch(()=>{})}});
// Окна проектов со своим дизайном («Причал», «Дальше»)
// Когда приложение вышло, Логово сообщает версию и ссылки — «скоро» сменяется на настоящие кнопки
const STORE_NAMES={gp:'Google Play',rs:'RuStore',sg:'Galaxy Store',hw:'AppGallery',mi:'Xiaomi GetApps',as:'App Store'};
fetch('/api/releases').then(r=>r.ok?r.json():{apps:[]}).then(({apps})=>{
 for(const win of document.querySelectorAll('dialog.pw')){
  const title=win.querySelector('.pw-title'),name=(title.getAttribute('aria-label')||title.textContent).trim().toLowerCase();
  const app=apps.find(a=>String(a.name||'').trim().toLowerCase()===name);if(!app)continue;
  const link=(href,cls,html)=>{const a=document.createElement('a');a.className=cls;a.href=href;a.target='_blank';a.rel='noopener';a.innerHTML=html;return a};
  const safe=u=>/^https:\/\//.test(u||'');
  const main=['gp','as','rs'].find(s=>safe(app.stores[s]));
  const badge=win.querySelector('.pw-badge');
  if(main&&badge)badge.replaceWith(link(app.stores[main],'pw-badge live','доступно в<b>'+STORE_NAMES[main]+'</b>'));
  const menu=win.querySelector('.pw-menu');if(!menu)continue;
  for(const item of menu.querySelectorAll('.pw-soon')){
   const label=item.firstChild.textContent.trim(),key=Object.keys(STORE_NAMES).find(k=>STORE_NAMES[k]===label);
   if(key&&safe(app.stores[key]))item.replaceWith(link(app.stores[key],'pw-soon live',label+'<small>открыть</small>'));
   if(label==='Скачать APK'&&safe(app.apk))item.replaceWith(link(app.apk,'pw-soon live','Скачать APK<small>'+String(app.version).replace(/[<>&"]/g,'')+'</small>'));
  }
  if(safe(app.stores.as)&&main!=='as'){const hr=menu.querySelector('hr');menu.insertBefore(link(app.stores.as,'pw-soon live','App Store<small>открыть</small>'),hr)}
 }
}).catch(()=>{});
for(const win of document.querySelectorAll('dialog.pw')){const more=win.querySelector('.pw-more'),menu=win.querySelector('.pw-menu');
 const closeStores=()=>{menu.hidden=true;more.setAttribute('aria-expanded','false')};
 more.onclick=()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))};
 win.querySelector('.pw-close').onclick=()=>win.close();
 win.addEventListener('click',event=>{if(event.target===win)win.close();else if(!event.target.closest('.pw-stores'))closeStores()});
 win.addEventListener('close',closeStores)}
