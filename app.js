const $=selector=>document.querySelector(selector);
let currentArticle=null,routeVersion=0;
let session={authenticated:false},adminData={posts:[],comments:[]},busy=false;
const date=value=>new Date(value).toLocaleString(typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'?'en-GB':'ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function el(tag,text='',cls=''){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
function toast(text,title,mark,tone){const box=$('#toast');box.replaceChildren();box.classList.toggle('rich',!!title);if(title){const body=el('span');body.append(el('small',title),el('b',text));box.append(el('span',mark||'!','toast-icon '+(tone||'')),body)}else box.textContent=text;box.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,5000)}
async function api(path,method='GET',data){
 if(location.protocol==='file:')throw new Error('Откройте сайт через сервер: http://127.0.0.1:4173');
 const response=await fetch('/api'+path,{method,credentials:'same-origin',headers:method==='GET'?{}:{'Content-Type':'application/json','X-SPM-Request':'1'},body:data===undefined?undefined:JSON.stringify(data)});
 let result;try{result=await response.json()}catch{throw new Error('Сервер вернул неожиданный ответ.')}
 if(!response.ok){const error=new Error(result.error||'Запрос не выполнен.');error.status=response.status;throw error}return result;
}
function showError(target,error){target.textContent=error.message;target.classList.add('error')}
// Кривотолки: на стене пять свежих, новый сдвигает старый вниз; старые раскрываются по три
const rtf=(()=>{try{return new Intl.RelativeTimeFormat(typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'?'en':'ru',{numeric:'auto'})}catch{return null}})();
const ago=v=>{const d=(new Date(v)-Date.now())/1000,a=Math.abs(d);if(!rtf||a>30*86400)return new Date(v).toLocaleDateString(typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'?'en-GB':'ru-RU',{day:'numeric',month:'long'});for(const [u,s] of [['day',86400],['hour',3600],['minute',60]])if(a>=s)return rtf.format(Math.round(d/s),u);return rtf.format(0,'minute')};
let wallAll=[],wallShown=5;
function renderComments(comments){if(comments)wallAll=comments,wallShown=5;const list=$('#comment-list');list.replaceChildren();$('#comment-count').textContent=wallAll.length;if(!wallAll.length)list.append(el('p','Пока нет комментариев.','empty'));
 wallAll.slice(0,wallShown).forEach((c,k)=>{if(k===5)list.append(el('div','Старые','wall-old'));const row=el('article','','comment'),body=el('div');const en=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en';const av=el('span','','wall-ava');if(c.avatar)av.style.backgroundImage='url('+c.avatar+')';row.append(av);const head=el('div','','comment-head');head.append(el('b',en&&c.name_en||c.name),el('small',ago(c.created_at)));const tx=el('p',en&&c.body_en||c.body);if(c.link&&/^https:\/\//.test(c.link.href)){const ln=el('a',en&&c.link.text_en||c.link.text,'wall-link');ln.href=c.link.href;ln.target='_blank';ln.rel='noopener noreferrer';tx.append(document.createElement('br'),ln)}body.append(head,tx);row.append(body);list.append(row)});
 const more=$('#wall-more'),less=$('#wall-less');if(more){const rest=wallAll.length-wallShown;more.hidden=rest<=0;more.textContent=(wallShown===5?'Раскрыть старые кривотолки':'Ещё')+' · '+rest;less.hidden=wallShown<=5}}
$('#wall-more')?.addEventListener('click',()=>{wallShown+=3;renderComments()});$('#wall-less')?.addEventListener('click',()=>{wallShown=5;renderComments()});
function renderPosts(posts){
 for(const selector of ['#published-posts','#blog-posts']){const list=$(selector);if(!list)continue;list.replaceChildren();if(!posts.length)list.append(el('p','Пока нет публикаций.','empty panel-body'));for(const post of posts){const row=el('article','','published-post blog-preview');const title=el('h3',post.title),link=el('a','Читать запись');link.href='#post/'+post.id;row.append(el('small',date(post.created_at)),title,el('p',post.body.length>220?post.body.slice(0,220)+'…':post.body),link);list.append(row)}}
}
async function refreshPublic(){const results=await Promise.allSettled([api('/comments'),api('/posts')]);if(results[0].status==='fulfilled')renderComments(results[0].value.comments);else showError($('#comment-status'),results[0].reason);if(results[1].status==='fulfilled')renderPosts(results[1].value.posts);else{for(const selector of ['#published-posts','#blog-posts'])$(selector).replaceChildren(el('p',results[1].reason.message,'empty panel-body'))}}
$('#message').addEventListener('input',()=>$('#send').disabled=busy||!$('#message').value.trim());
$('#comment-form').onsubmit=async event=>{event.preventDefault();if(busy||!$('#message').value.trim())return;if(document.querySelector('.comments-panel')?.classList.contains('is-locked')){window.__zatAsk?.();return}busy=true;$('#send').disabled=true;const status=$('#comment-status');status.classList.remove('error');status.textContent='Отправка…';try{const result=await api('/comments','POST',{name:$('#name').value.trim()||anonName,body:$('#message').value.trim(),password:window.__wallPass||''});event.target.reset();status.textContent=result.message;toast(result.message);window.__zatDone?.()}catch(error){showError(status,error)}finally{busy=false;$('#send').disabled=!$('#message').value.trim()}};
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

}
$('#post-form').onsubmit=async event=>{event.preventDefault();const button=event.target.querySelector('button');button.disabled=true;$('#admin-status').classList.remove('error');try{const id=$('#post-id').value,data={title:$('#post-title').value.trim(),body:$('#post-body').value.trim(),status:$('#post-state').value};await api('/admin/posts'+(id?'/'+id:''),id?'PATCH':'POST',data);resetPost();await Promise.all([loadAdmin(),refreshPublic()]);if(currentArticle)await loadArticle(currentArticle);$('#admin-status').textContent='Запись сохранена.';toast('Запись сохранена')}catch(error){showError($('#admin-status'),error)}finally{button.disabled=false}};
document.querySelectorAll('[data-close-dialog]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
refreshPublic();

const catalogData=[];
document.querySelectorAll('[data-admin-open]').forEach(link=>link.onclick=openAdmin);
function renderArticleComments(comments){const list=$('#article-comment-list');list.replaceChildren();$('#article-comment-count').textContent=comments.length;if(!comments.length)list.append(el('p','Пока нет комментариев.','empty'));for(const comment of comments){const row=el('article','','comment'),body=el('div');body.append(el('b',comment.name),el('small',' '+date(comment.created_at)),el('p',comment.body));row.append(el('span',comment.name.slice(0,1).toUpperCase(),'comment-icon'),body);list.append(row)}}
async function loadArticle(id){const version=++routeVersion;$('#article-title').textContent='Загрузка записи…';$('#article-date').textContent='';$('#article-body').textContent='';$('#article-comments-panel').hidden=true;try{const result=await api('/posts/'+encodeURIComponent(id));if(version!==routeVersion||currentArticle!==id)return;$('#article-title').textContent=result.post.title;$('#article-date').textContent=date(result.post.created_at);$('#article-body').textContent=result.post.body;document.title=result.post.title+' · Zakhar Garmash';$('#article-comments-panel').hidden=false;const comments=await api('/comments?post='+encodeURIComponent(id));if(version!==routeVersion||currentArticle!==id)return;renderArticleComments(comments.comments)}catch(error){if(version===routeVersion&&currentArticle===id){$('#article-title').textContent='Запись недоступна';$('#article-body').textContent=error.message}}}
let articleBusy=false;
$('#article-message').oninput=()=>$('#article-send').disabled=articleBusy||!$('#article-message').value.trim();
$('#article-comment-form').onsubmit=async event=>{event.preventDefault();if(articleBusy||!currentArticle)return;const postId=currentArticle,status=$('#article-comment-status');articleBusy=true;$('#article-send').disabled=true;status.classList.remove('error');status.textContent='Отправка…';try{const result=await api('/comments','POST',{name:$('#article-name').value.trim()||anonName,body:$('#article-message').value.trim(),postId});if(currentArticle===postId){event.target.reset();status.textContent=result.message}toast(result.message)}catch(error){if(currentArticle===postId)showError(status,error)}finally{articleBusy=false;$('#article-send').disabled=!$('#article-message').value.trim()}};
const sectionTitles={profile:'Профиль',projects:'Мои проекты',blog:'Блог',gallery:'Галерея'};
// два экрана с масштабом — только на широких экранах; планшеты и узкие окна листают обычную страницу с читаемым текстом
const SNAP_MQ=matchMedia('(min-width:1101px)');SNAP_MQ.addEventListener?.('change',()=>document.documentElement.classList.toggle('snap',!document.body.classList.contains('inner-page')&&SNAP_MQ.matches));
function route(){
 const hash=location.hash.slice(1),postMatch=hash.match(/^post\/([a-f0-9-]{36})$/),appMatch=hash.match(/^app\/([a-z0-9-]+)$/);let screen=postMatch?'article':appMatch?'app':Object.hasOwn(sectionTitles,hash)?hash:'profile';const previous=currentArticle;currentArticle=postMatch?postMatch[1]:null;
 document.querySelectorAll('[data-screen]').forEach(element=>element.hidden=element.dataset.screen!==screen);document.body.classList.toggle('inner-page',screen!=='profile');document.body.classList.toggle('screen-projects',screen==='projects'||screen==='app');document.body.classList.toggle('screen-catalog',screen==='projects');document.documentElement.classList.toggle('snap',screen==='profile'&&SNAP_MQ.matches);document.title=(typeof tr==='function'?tr(sectionTitles[screen]||'Запись'):(sectionTitles[screen]||'Запись'))+' · Zakhar Garmash';document.querySelectorAll('nav a').forEach(a=>{const selected=a.hash==='#'+(screen==='article'?'blog':screen==='app'?'projects':screen);a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(currentArticle){if(currentArticle!==previous){$('#article-comment-form').reset();$('#article-send').disabled=true;$('#article-comment-status').textContent='';$('#article-comment-list').replaceChildren()}loadArticle(currentArticle)}else routeVersion++;if(appMatch)window.__renderApp?.(appMatch[1]);window.scrollTo(0,0);
}
addEventListener('hashchange',route);route();
document.querySelectorAll('[data-joke]').forEach(button=>button.onclick=()=>toast(button.dataset.joke));

const nameHistoryToggle=document.querySelector('#name-history-toggle');
const nameHistory=document.querySelector('#name-history');
function closeNameHistory(){nameHistory.hidden=true;nameHistoryToggle.setAttribute('aria-expanded','false')}
nameHistoryToggle.onclick=()=>{nameHistory.hidden=!nameHistory.hidden;nameHistoryToggle.setAttribute('aria-expanded',String(!nameHistory.hidden))};
document.addEventListener('click',event=>{if(!event.target.closest('.name-line'))closeNameHistory()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!nameHistory.hidden){closeNameHistory();nameHistoryToggle.focus()}});
addEventListener('hashchange',closeNameHistory);

// One random anonymous name per visitor, shown before sending.
const anonName=(()=>{const make=()=>'Аноним'+(1000+crypto.getRandomValues(new Uint16Array(1))[0]%9000);try{let name=localStorage.getItem('spm-anon');if(!/^Аноним\d{4}$/.test(name||'')){name=make();localStorage.setItem('spm-anon',name)}return name}catch{return make()}})();
document.querySelectorAll('#name,#article-name').forEach(input=>input.placeholder=anonName);
// The admin login is not linked publicly: open it with /#admin.
function adminFromHash(){if(location.hash!=='#admin')return;history.replaceState(null,'',location.pathname+location.search);openAdmin()}
addEventListener('hashchange',adminFromHash);
// Окна проектов со своим дизайном («Причал», «Дальше»)
for(const win of document.querySelectorAll('dialog.pw')){const more=win.querySelector('.pw-more'),menu=win.querySelector('.pw-menu');
 const closeStores=()=>{menu.hidden=true;more.setAttribute('aria-expanded','false')};
 more.onclick=()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))};
 win.querySelector('.pw-close').onclick=()=>win.close();
 win.addEventListener('click',event=>{if(event.target===win)win.close();else if(!event.target.closest('.pw-stores'))closeStores()});
 win.addEventListener('close',closeStores)}

// Достижение «Зашёл на этот сайт» — один раз на браузер.
(()=>{let seen=false;try{seen=!!localStorage.getItem('spm-visit');localStorage.setItem('spm-visit','1')}catch{seen=true}if(seen||new URLSearchParams(location.search).has('preview'))return;const box=$('#visit-ach');let gone=false;const off=()=>{if(gone)return;gone=true;box.classList.remove('is-on');setTimeout(()=>box.hidden=true,400)};setTimeout(()=>{if(gone||scrollY>innerHeight*.3)return;box.hidden=false;requestAnimationFrame(()=>box.classList.add('is-on'))},1200);setTimeout(off,7200);
 // плашка живёт только на первом экране: ушёл ниже или в другой раздел — убираем, чтобы не закрывала призывы
 addEventListener('scroll',()=>{if(scrollY>innerHeight*.3)off()},{passive:true});addEventListener('hashchange',off)})();
// Подсветка текущего раздела в верхней полосе.
function syncTopNav(){const key=(location.hash.replace('#','')||'profile').split('/')[0];const map={article:'blog',app:'projects'};const cur=map[key]||key;document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('is-on',a.dataset.nav===cur||(cur!=='projects'&&cur!=='blog'&&cur!=='gallery'&&a.dataset.nav==='profile')))}
addEventListener('hashchange',syncTopNav);syncTopNav();

// Кривотолки начинаются на втором экране: открыл сайт — видишь профиль и витрину, без нагромождения.


// Гость. Приходит один раз за заход: в первые 30 секунд, уходит не позже чем через минуту.
// Стучит каждый раз по-разному. Не подошёл к глазку — он так и не узнает.
// Гости. Какие приходят и в каком порядке — в управлении («Гости»). Можно без ожидания: тогда гость сразу у двери.
const SPM_GUESTS=[{key:'long',name:'Длинный',sheet:'assets/peep-long-anim-e30a521fc8.png',frames:165,loop:35,clips:{intro:[0,35],idle0:[35,55],talk0:[55,63],close:[63,71],idleC:[71,87],talkC:[87,95],grow:[95,103],idleH:[103,119],talkH:[119,127],leave:[127,139],leaveC:[139,152],leaveH:[152,163],idleF:[163,164],idleS:[164,165]},talk:'long'},{key:'cloak',name:'Гардеробщица',sheet:'assets/peep-cloak-anim-aabc087eb2.png',frames:142,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],idle1:[70,86],talk1:[86,94],idle2:[94,106],talk2:[106,114],leave:[114,127],leave2:[127,140],idleF:[140,141],idleS:[141,142]},talk:'cloak'},{key:'post',name:'Почтальон',sheet:'assets/peep-post-anim-14f25002cd.png',frames:141,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],idle1:[70,90],talk1:[90,98],idle2:[98,106],talk2:[106,114],leave:[114,127],leaveB:[127,139],idleF:[139,140],idleS:[140,141]},talk:'post'},{key:'listener',name:'Слушатель',sheet:'assets/peep-listener-anim-813239a070.png',frames:141,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],turn:[70,74],idle1:[74,94],talk1:[94,102],idle2:[102,118],talk2:[118,126],leave:[126,139],idleF:[139,140],idleS:[140,141]},talk:'listener'},{key:'quartal',name:'Квартальный',sheet:'assets/peep-quartal-anim-ca4acb8d9b.png',frames:169,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],look:[70,80],idleL:[80,96],talkL:[96,104],idle1:[104,124],talk1:[124,132],idle2:[132,140],talk2:[140,148],leave:[148,161],vanish:[161,167],idleF:[167,168],idleS:[168,169]},talk:'quartal'},{key:'salesman',name:'Коммивояжёр',sheet:'assets/peep-salesman-anim-f01591aeeb.png',frames:140,loop:44,clips:{intro:[0,44],idle0:[44,64],talk0:[64,72],idle1:[72,88],talk1:[88,96],idle2:[96,104],talk2:[104,112],leave:[112,125],leave2:[125,138],idleF:[138,139],idleS:[139,140]},talk:'salesman'},{key:'tall',name:'Высокий',sheet:'assets/peep-tall-anim-d8e4044a71.png',frames:115,loop:24,clips:{intro:[0,24],idleF:[24,40],talkF:[40,48],lower:[48,62],idleU:[62,82],talkU:[82,90],leave:[90,102],leaveU:[102,114],idleS:[114,115]},talk:'tall'},{key:'guide',name:'Экскурсовод',sheet:'assets/peep-guide-anim-ee0f6f47d2.png',frames:147,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],turnG:[70,75],idleG:[75,87],talkG:[87,95],idle1:[95,111],talk1:[111,119],leave:[119,132],leave1:[132,145],idleF:[145,146],idleS:[146,147]},talk:'guide'},{key:'jug',name:'Бледный',sheet:'assets/peep-jug-anim-56293515b1.png',frames:105,loop:54,clips:{intro:[0,54],idleF:[54,78],talkF:[78,86],idleT:[86,90],leave:[90,104],idleS:[104,105]},talk:'jug'},{key:'qu',name:'Ку',sheet:'assets/peep-qu-anim-9fc3d3f5e4.png',frames:162,loop:42,clips:{intro:[0,42],tap:[42,64],idle0:[64,80],talk0:[80,88],press:[88,94],idle1:[94,106],talk1:[106,114],tap1:[114,132],leave:[132,146],leave1:[146,160],idleF:[160,161],idleS:[161,162]},talk:'qu'},{key:'uriel',name:'Урил',sheet:'assets/peep-uriel-anim-9d85577181.png',frames:172,loop:50,clips:{intro:[0,60],idle0:[60,80],talk0:[80,88],crack:[88,101],idle1:[101,121],talk1:[121,129],open:[129,132],idle2:[132,152],talk2:[152,160],leave:[160,170],idleF:[170,171],idleS:[171,172]},talk:'uriel'},{key:'curly',name:'Керли',sheet:'assets/peep-curly-anim-0c0ecee29b.png',frames:117,loop:45,clips:{intro:[0,45],struggle:[45,61],idle0:[61,79],talk0:[79,89],blink:[89,98],leave:[98,115],idleF:[115,116],idleS:[116,117]},talk:'curly'},{key:'coin',name:'Монетчик',sheet:'assets/peep-coin-anim-bee70e2728.png',frames:130,loop:61,clips:{intro:[0,36],idleF:[36,60],turn:[60,61],idleS:[61,85],talkS:[85,93],flip:[93,117],leave:[117,130]},talk:'coin'},{key:'mama',name:'Мама',sheet:'assets/peep-mama-anim-06341e8a1a.png',frames:159,loop:32,clips:{intro:[0,32],idle0:[32,52],talk0:[52,60],idle1:[60,80],talk1:[80,88],idle2:[88,108],talk2:[108,116],idle3:[116,136],talk3:[136,144],leave:[144,157],idleF:[157,158],idleS:[158,159]},talk:'mama'},{key:'krol',name:'Крол',sheet:'assets/peep-krol-anim-8a8f28b4ac.png',frames:114,loop:56,clips:{intro:[0,36],idleF:[36,52],turn:[52,56],idleS:[56,80],talkS:[80,88],leave:[88,100],hop:[100,114]},talk:'krol'},{"key":"judge","name":"Судья","sheet":"assets/peep-judge-anim-15b7792f17.png","frames":97,"loop":22,"clips":{"intro":[0,22],"idleF":[22,30],"talkF":[30,38],"dance":[38,53],"glint":[53,63],"laugh":[63,72],"nod":[72,77],"leave":[77,97]},"talk":"judge"},{"key":"beast","fly":true,"name":"Одноглазый зверь","sheet":"assets/peep-beast-anim-5f9ba20e02.png","frames":105,"loop":19,"clips":{"intro":[0,19],"idleF":[19,29],"talkF":[29,39],"blink":[39,43],"look":[43,56],"black":[56,67],"wink":[67,73],"spin":[73,85],"leave":[85,105]},"talk":"beast"},{"key":"dog","name":"Трусливый пёс","sheet":"assets/peep-dog-anim-136d1f62af.png","frames":99,"loop":25,"clips":{"intro":[0,25],"idleF":[25,41],"talkF":[41,49],"blink":[49,53],"tilt":[53,64],"ears":[64,70],"sniff":[70,79],"leave":[79,99]},"talk":"dog"},{"key": "krikun", "name": "Крикун", "sheet": "assets/peep-krikun-anim-9b46508349.png", "frames": 79, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 35], "talkF": [35, 43], "blink": [43, 49], "scream": [49, 63], "leave": [63, 79]}, "talk": "krikun"},{"key": "orga", "fly": true, "name": "Апчхоргалорг", "sheet": "assets/peep-orga-anim-c34042060d.png", "frames": 61, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 29], "talkF": [29, 37], "glint": [37, 45], "leave": [45, 61]}, "talk": "orga"},{"key": "hun", "name": "Владыка", "sheet": "assets/peep-hun-anim-0d27ac964e.png", "frames": 72, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 33], "talkF": [33, 41], "blink": [41, 47], "glow": [47, 56], "leave": [56, 72]}, "talk": "hun"},{"key": "skips", "name": "Скакун", "sheet": "assets/peep-skips-anim-f885e87c31.png", "frames": 80, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 33], "talkF": [33, 41], "blink": [41, 47], "skip": [47, 64], "leave": [64, 80]}, "talk": "skips"},{"key": "griff", "name": "Тимлид", "sheet": "assets/peep-griff-anim-a08e253e4b.png", "frames": 75, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 33], "talkF": [33, 41], "blink": [41, 47], "narrow": [47, 59], "leave": [59, 75]}, "talk": "griff"},{"key": "hater", "fly": true, "name": "Злыдень", "sheet": "assets/peep-hater-anim-b0e4c14d9a.png", "frames": 73, "loop": 17, "clips": {"intro": [0, 17], "idleF": [17, 33], "talkF": [33, 41], "blink": [41, 47], "rage": [47, 57], "leave": [57, 73]}, "talk": "hater"}];window.SPM_GUEST_LIST=SPM_GUESTS.map(g=>({key:g.key,name:g.name}));
// Разговоры через глазок: шаг → реплика гостя и ответы. «act» — что делает гость, «go» — следующий шаг, «leave» — уходит.
const TALKS={qu:{pose:'0',start:{pre:'tap',say:'Вы — последние?',choices:[{text:'Последние кто?',say:[{t:'Люди. Мы пришли посмотреть, как вы выглядели.',pause:700},{act:'press',pose:'1'},{t:'Мы тоже когда-то были вами.',pause:1200}],leave:'leave1'},{text:'Нет',say:[{t:'Хорошо. Значит, ещё есть кого спасать.',pause:600},{act:'tap1'},{t:'Или кого доделать.',pause:1200}],leave:true}]}},
uriel:{pose:'0',start:{say:'Вы бы впустили ангела?',choices:[{text:'Ангелов не бывает',say:[{t:'Поэтому мы и стучим, а не входим.',pause:500},{act:'crack',pose:'1'},{t:'Проверка окончена. За вами не придут.',pause:700},{act:'open',pose:'2',pause:1000}],leave:true},{text:'Смотря какого',say:'Того, у кого нет лица.',go:'perm'}]},
 perm:{choices:[{text:'…',say:[{act:'open',pose:'2'},{t:'Мне не нужно разрешение. Я проверял, ответите ли вы.',fx:'lamp',pause:1100}],leave:true}]}},
curly:{pose:'0',start:{pre:'struggle',say:'Ты не видел капитана?',choices:[{text:'Нет',say:[{t:'Он сказал, что мы все уже мертвы.',pause:1000},{t:'Я тоже ему не поверила.',pause:1100}],leave:true},{text:'Какого капитана?',say:[{act:'blink'},{t:'Нашего. Того, кто увёл корабль в никуда.',pause:700},{t:'Ты здесь тоже по его вине.',fx:'lamp',pause:1100}],leave:true}]}},
cloak:{pose:'0',start:{say:'Ваш номерок.',choices:[{text:'Какой номерок?',say:[{t:'Вы сдали мне пальто. Давно.',pause:900},{t:'Пальто до сих пор тёплое. А вы?',pose:'1',pause:1100}],leave:true},{text:'У меня его нет',say:[{t:'Тогда я заберу то, что вы сдавали.',pose:'1',pause:600},{t:'Голос у вас уже не тот, кстати.',pose:'2',fx:'lamp',pause:1100}],leave:'leave2'}]}},
long:{pose:'0',start:{say:'Ты меня звал.',choices:[{text:'Нет',say:[{t:'Звал.',pause:700},{act:'close',pose:'C'},{t:'Ты три ночи подряд смотрел в эту дверь. Так зовут.',pause:1100}],leave:'leaveC'},{text:'Кто ты?',say:'Я ждал тебя.',go:'wait'}]},
 wait:{choices:[{text:'…',say:[{act:'grow',pose:'H',fx:'lamp'},{t:'Я вырос, пока ждал.',pause:1200}],leave:'leaveH'}]}},
guide:{pose:'0',start:{say:'А здесь, дорогие гости, жил человек. Обратите внимание на дверь — он до сих пор думает, что она его защищает.',choices:[{text:'Я ещё живу здесь',say:[{t:'Ещё.',pause:900},{act:'turnG',pose:'G'},{t:'Проходим, проходим. Следующий зал — его спальня.',pause:900}],leave:true},{text:'Сколько вас там?',say:[{t:'Сегодня группа небольшая.',pause:600},{t:'Но все хотят посмотреть, как вы спите.',pose:'1',fx:'lamp',pause:1100}],leave:'leave1'}]}},
tall:{pose:'F',start:{say:'Подними глаза.',choices:[{text:'Зачем?',say:[{t:'Я хочу, чтобы ты запомнил, какой я высокий.',pause:600},{act:'lower',pose:'U'},{t:'Чтобы узнал меня, когда я буду у тебя под кроватью.',pause:1200}],leave:'leaveU'},{text:'Не буду',say:[{t:'Правильно.',pause:1600},{t:'Ты бы не выдержал.',pause:900}],leave:true}]}},
salesman:{pose:'0',start:{say:'Добрый вечер! Не желаете обменять что-нибудь ненужное?',choices:[{text:'Что, например?',say:'Лицо. Вы им всё равно не пользуетесь, когда спите.',go:'face'},{text:'У меня ничего нет',say:[{t:'Есть.',pose:'1',pause:500},{t:'Я слышал, как оно ходит у вас по дому.',pose:'2',fx:'lamp',pause:1200}],leave:'leave2'}]},
 face:{choices:[{text:'…',say:[{t:'Я зайду ночью. Оценю.',pose:'1',pause:1000}],leave:true}]}},
jug:{pose:'F',start:{say:'Ты… один?',choices:[{text:'Нет',say:[{pose:'T',pause:2600},{t:'Ладно.',pose:'F',pause:900}],leave:true},{text:'Да',say:[{t:'Ложь.',pause:700},{t:'Там кто-то ещё.',pause:1000}],leave:true}]}},
quartal:{pose:'0',start:{say:'Поквартирный обход. Проверка жильцов. У меня записано, что вас тут двое.',choices:[{text:'Я тут один',say:[{t:'Хе-хе. Совсем дурной.',pose:'1'}],go:'fool'},{text:'Тебя не смущает, что это хижина?',act:'look',pose:'L',say:[{t:'Не знаю.',pause:700},{t:'У нас ваша кожа. Но не ваша память.',pose:'2',fx:'lamp',pause:1300}],leave:'vanish'}]},
 fool:{choices:[{text:'Нет, сам такой',say:[{t:'В любом случае…',pause:500},{t:'Бледный спросит — не говори ему.',pause:400},{t:'Не говори, что ты один.',pause:900}],leave:true}]}},
listener:{pose:'0',start:{say:'Тише. Я слушаю.',choices:[{text:'Уходи',act:'turn',pose:'1',say:'Не кричи. Он проснётся.',go:'who'}]},
 who:{choices:[{text:'Кто?',say:[{t:'Не знаю. Я просто слышу, что ты не один.',pose:'2',fx:'lamp',pause:1400}],leave:true}]}},
post:{pose:'0',start:{say:'Вам письмо. Нужно расписаться.',choices:[{text:'От кого?',say:'От вас. Отправлено завтра.',go:'what'},{text:'Просуньте под дверь',say:'Не пролезет. Она дышит.',go:'breath'}]},
 what:{choices:[{text:'Что там написано?',say:[{t:'«Не открывай ему».',pause:900},{t:'Распишитесь.',pose:'1'}],go:'sign'}]},
 sign:{choices:[{text:'…',say:[{t:'Ты всё равно выйдешь.',pause:700},{pose:'0',pause:900}],leave:true}]},
 breath:{choices:[{text:'…',say:[{t:'ПОСЛЕДНЯЯ ДОСТАВКА. ПОСЛЕДНЯЯ!',pose:'2',fx:'rage',pause:1200}],leave:'leaveB'}]}},
mama:{pose:'0',start:{say:'Сынок, открой. Это мама.',choices:[{text:'У тебя же есть ключ',say:[{t:'Я его потеряла. Вместе с пальцами.',pose:'1'}],go:'prove'},{text:'Докажи, что это ты',say:'Ты в детстве боялся темноты.',go:'fear'}]},
 prove:{choices:[{text:'Докажи, что это ты',say:'Ты в детстве боялся темноты.',go:'fear'}]},
 fear:{choices:[{text:'Все боялись',say:[{t:'Правильно.',pose:'2',fx:'lamp'}],go:'end'},{text:'Я и сейчас боюсь',say:[{t:'Правильно.',pose:'2',fx:'lamp'}],go:'end'}]},
 end:{choices:[{text:'…',say:[{t:'ОТКРОЙ.',pose:'3',pause:700},{t:'Ладно. Зайду завтра.',pose:'0'}],leave:true}]}},
coin:{start:{say:'Решка — я ухожу. Орёл — выходишь ты.',choices:[{text:'Решка',act:'flip',say:'Тебе сегодня повезло.',leave:true},{text:'Орёл',act:'flip',say:'Тебе сегодня повезло.',leave:true}]}},
judge:{pose:'F',start:{say:'Встать. Суд идёт.',choices:[{text:'За что?',say:[{act:'glint'},{t:'За то, что не танцевал.',pause:500},{act:'dance'}],leave:true},{text:'Я ничего не сделал',say:[{t:'Вот именно.',pause:400},{act:'laugh'},{t:'Приговор — жить дальше. С этим.',pause:900}],leave:true},{text:'Ваша честь…',say:[{act:'nod'},{t:'Наконец-то вежливый.',pause:500},{t:'Суд удаляется. Подумать о вас.',pause:900}],leave:true}]}},
beast:{pose:'F',start:{say:'Привет-привет! Сделка простая: ты не открываешь — я не захожу.',choices:[{text:'А в чём подвох?',say:[{act:'black'},{t:'Подвох в том, что я уже знаю, как тебя зовут.',pause:500},{act:'wink'}],leave:true},{text:'Договорились',say:[{act:'spin'},{t:'Обожаю честных!',pause:400},{t:'Увидимся в другом измерении.',pause:900}],leave:true}]}},
dog:{pose:'F',start:{pre:'sniff',say:'Гав…?',choices:[{text:'Ты чей?',say:[{act:'tilt'},{t:'Ничей. Я живу посреди Нигде.',pause:500},{act:'blink'}],leave:true},{text:'Заходи, не бойся',say:[{act:'ears'},{t:'Там темно. И ты там.',pause:500},{t:'Я лучше тут посижу.',pause:900}],leave:true}]}},
krikun:{pose:'F',start:{say:'Открывай! Тут холодно!',choices:[{text:'Кто там?',say:[{act:'scream'},{t:'НЕПРИЕМЛЕМО! Ты меня не узнал!',pause:700},{act:'blink'},{t:'Я ухожу. Обиженный.',pause:900}],leave:true},{text:'Не открою',say:[{act:'blink'},{t:'Логично.',pause:500},{act:'scream'},{t:'НО НЕПРИЕМЛЕМО!',pause:900}],leave:true}]}},
orga:{pose:'F',start:{say:'Венк.',choices:[{text:'Ты пингвин?',say:[{act:'glint'},{t:'Конечно. Самый обычный пингвин.',pause:700},{t:'Венк.',pause:900}],leave:true},{text:'Как тебя зовут?',say:[{t:'Апчхоргалорг.',pause:600},{act:'glint'},{t:'…Спасибо, я здоров.',pause:900}],leave:true}]}},
hun:{pose:'F',start:{say:'Добрый вечер. Я по поводу вашей души.',choices:[{text:'У меня её нет',say:[{act:'glow'},{t:'Все так говорят.',pause:600},{t:'Зайду позже. С договором.',pause:900}],leave:true},{text:'Вы чей-то папа?',say:[{act:'blink'},{t:'Да. Дочь со мной не разговаривает.',pause:700},{t:'Передайте, что я заходил.',pause:900}],leave:true}]}},
skips:{pose:'F',start:{say:'Можно у вас переждать вечность?',choices:[{text:'Заходи',say:[{act:'blink'},{t:'Шучу. Я её уже переждал.',pause:900}],leave:true},{text:'Нет',say:[{t:'Ладно. Пропущу.',pause:500},{act:'skip'}],leave:true}]}},
griff:{pose:'F',start:{say:'Вступай в мой отряд. У нас дружная команда.',choices:[{text:'А где прошлая команда?',say:[{act:'narrow'},{t:'Ушла на повышение.',pause:700},{t:'Вакансия открыта.',pause:900}],leave:true},{text:'Не открою',say:[{act:'blink'},{t:'Правильно. Я бы себе тоже не открыл.',pause:900}],leave:true}]}},
hater:{pose:'F',start:{say:'ВНИМАНИЕ! Перед вами ВЕЛИЧАЙШИЙ ЗЛОДЕЙ ГАЛАКТИКИ!',choices:[{text:'Тише, соседи спят',say:[{act:'rage'},{t:'Я НЕ БУДУ ТИШЕ! Я ЗЛОДЕЙ!',pause:600},{act:'blink'},{t:'…извините.',pause:900}],leave:true},{text:'Ты вообще кто?',say:[{t:'КАК КТО?! У меня концерты! Фанаты! Футболки!',pause:700},{act:'blink'},{t:'Футболок, правда, две. Обе на мне.',pause:900}],leave:true},{text:'Обнимашки?',say:[{t:'Ч-что?',pause:500},{act:'rage'},{t:'НИКАКИХ ОБНИМАШЕК!',pause:600},{t:'…а ты тёплый?',pause:900}],leave:true}]}},
krol:{start:{choices:[{text:'Что с тобой?',act:'turn',say:'НЕ ПОНЯЛ',go:'react'}]},
 react:{choices:[{text:'Ахренеть',say:'ДАБ ДАБ ДАБ',leave:'hop'},{text:'Ты…',say:'ДА, ДА, Я',leave:'leave'}]}},};
(()=>{const scene=document.querySelector('.scene'),feet=document.querySelector('.visitor-feet'),hit=document.querySelector('.peep-hit'),view=document.querySelector('#peep-view'),art=document.querySelector('.scene-art');
 if(!scene||!feet||!hit||!view||!art)return;
 const params=new URLSearchParams(location.search),sheet=new Image();let GUEST=null,cfg={order:[],off:[],mode:'random',instant:false};
 const settingsReady=new Promise(done=>{const take=()=>{if(window.SPM_GUESTS)cfg={...cfg,...window.SPM_GUESTS};done()};if(window.SPM_GUESTS)take();else{addEventListener('spm-guests',take,{once:true});setTimeout(done,3000)}});
 function choose(){const want=params.get('guest');if(want)return SPM_GUESTS.find(g=>g.key===want)||null;
  const order=[...cfg.order.filter(k=>SPM_GUESTS.some(g=>g.key===k)),...SPM_GUESTS.map(g=>g.key).filter(k=>!cfg.order.includes(k))];
  const pool=order.filter(k=>!cfg.off.includes(k)).map(k=>SPM_GUESTS.find(g=>g.key===k));if(!pool.length)return null;
  if(cfg.mode==='order'){const sig=pool.map(g=>g.key).join();let i=0;try{const q=JSON.parse(localStorage.getItem('spm-guest-q')||'{}');i=q.sig===sig?q.i||0:0;localStorage.setItem('spm-guest-q',JSON.stringify({sig,i:i+1}))}catch{}return pool[i%pool.length]}
  return pool[Math.floor(Math.random()*pool.length)]}
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],wait=ms=>new Promise(r=>setTimeout(r,ms));
 let state='off',talking=false,gone=false;const set=s=>{state=s;scene.classList.toggle('v-here',s==='here')};
 const pos=(fx,fo)=>{feet.style.setProperty('--fx',fx+'cqw');feet.style.setProperty('--fo',fo)};
 async function walk(from,to,o0,o1,steps=6,ms=2400){const fly=GUEST&&GUEST.fly,f=fly?24:6,n=steps*f;for(let i=0;i<=n;i++){const s=Math.floor(i/f),k=(i%f)/f;const p=fly?i/f:Math.min(steps,s+Math.min(1,k*1.8));/* кто летает — подплывает ровно, без шагов */pos(from+(to-from)*p/steps,1);await wait(ms/n)}if(o1===0)pos(to,0)}
 async function knock(){if(window.__spmQuiet)return;const n=1+Math.floor(Math.random()*5),rhythm=pick([[300],[170],[650,240],[420,420,900]]),power=pick([1,2,2,3]);
  for(let i=0;i<n;i++){const p=Math.max(1,Math.min(3,power+(Math.random()<.3?1:0)-(Math.random()<.2?1:0)));scene.classList.add('hit-'+p);if(p===3){scene.classList.remove('dusting');void scene.offsetWidth;scene.classList.add('dusting')}
   await wait(110);scene.classList.remove('hit-1','hit-2','hit-3');await wait(rhythm[i%rhythm.length]+rnd(-40,40))}}
 async function run(){await settingsReady;GUEST=choose();if(!GUEST)return;
  const instant=cfg.instant||params.has('guest'),arrive=instant?400:rnd(5,28)*1000,t0=performance.now(),leave=Math.min(instant?36000:58000,arrive+rnd(22000,30000));
  await wait(arrive);while(window.__spmQuiet)await wait(1500);sheet.src=GUEST.sheet;feet.classList.add('is-'+GUEST.key);set('walk');pos(14,1);await walk(14,0,1,1,instant?3:6,instant?1200:2400);set('here');
  // разговор не прерываем: гость уходит, когда договорили (или сразу после ответа)
  const until=t=>gone?false:talking||performance.now()-t0<leave-t;
  await wait(rnd(800,1800));await knock();
  let second=Math.random()<.6,peeked=false;
  while(until(2500)){await wait(rnd(2500,5500));if(!until(2500))break;if(talking)continue;
   const r=Math.random();
   if(second&&r<.35){second=false;await knock()}
   else if(!peeked&&r<.6){peeked=true;scene.classList.add('v-peeking');await wait(rnd(2500,4000));scene.classList.remove('v-peeking')}
   else if(r<.8){const d=pick([-.5,.5]);pos(d,1);await wait(rnd(900,1800));pos(0,1)}
   else{await walk(0,-2.5,1,1,2,900);await wait(rnd(1200,2500));await walk(-2.5,0,1,1,2,900)}}
  scene.classList.remove('v-peeking');set('walk');await walk(0,-14,1,0);set('off')}
 if(!params.has('preview'))run();
 // Глазок
 const img=view.querySelector('.peep-img'),cv=view.querySelector('.peep-canvas'),ctx=cv.getContext('2d'),talk=view.querySelector('.peep-talk'),lineEl=view.querySelector('.peep-line'),choicesEl=view.querySelector('.peep-choices');
 const place=()=>{const r=art.getBoundingClientRect();hit.classList.toggle('is-on',!!document.querySelector('.scene.is-izba')&&r.width>0);hit.style.left=(r.left+r.width*.9153)+'px';hit.style.top=(r.top+r.height*.5115)+'px'};
 let timer=0,f=0,clip=null,onEnd=null;
 const draw=()=>{if(sheet.complete&&sheet.naturalWidth){ctx.clearRect(0,0,112,112);ctx.drawImage(sheet,f*112,0,112,112,0,0,112,112)}};
 const tick=()=>{if(!clip){draw();return}const [a,b,loop]=clip;if(f<b-1)f++;else if(loop)f=a;else if(onEnd){const cb=onEnd;onEnd=null;cb()}draw()};
 const play=(name,loop,then)=>new Promise(done=>{const c=GUEST.clips[name];clip=[c[0],c[1],loop];f=c[0];onEnd=()=>{then?.();done()};draw();if(loop)done()});
 // диалог: что сейчас на экране — реплика и кнопки
 const dlg={step:'start',line:'',busy:false,started:false,over:false,pose:'F'};
 const has=n=>!!GUEST.clips[n],idleClip=()=>['idle'+dlg.pose,'idleS','idleF'].find(has),talkClip=()=>['talk'+dlg.pose,'talkS','talkF'].find(has)||idleClip();
 const fx=k=>{if(k==='rage'){view.classList.add('is-rage');fx('lamp');return}if(k!=='lamp')return;view.classList.remove('is-flicker');scene.classList.remove('v-lamp');void view.offsetWidth;view.classList.add('is-flicker');scene.classList.add('v-lamp');setTimeout(()=>{view.classList.remove('is-flicker');scene.classList.remove('v-lamp')},1300)};
 const showTalk=()=>{const sc=TALKS[GUEST?.talk];talk.hidden=!sc||dlg.over&&!dlg.line;view.classList.toggle('is-talk',!talk.hidden);if(!sc)return;
  lineEl.hidden=!dlg.line;lineEl.textContent=dlg.line;choicesEl.replaceChildren();if(dlg.busy||dlg.over)return;
  for(const ch of sc[dlg.step].choices){const b=document.createElement('button');b.type='button';b.className='primary peep-choice';b.textContent=ch.text;b.onclick=()=>answer(ch);choicesEl.append(b)}};
 async function say(text){dlg.line='';showTalk();play(talkClip(),true);for(let i=1;i<=text.length;i++){dlg.line=text.slice(0,i);lineEl.hidden=false;lineEl.textContent=dlg.line;await wait(/[.,!?…]/.test(text[i-1])?220:45)}await wait(350);play(idleClip(),true)}
 async function answer(ch){if(dlg.busy)return;dlg.busy=true;talking=true;showTalk();
  if(ch.act){await play(ch.act,false);dlg.pose=ch.pose||'S';play(idleClip(),true)}
  for(const l of Array.isArray(ch.say)?ch.say:ch.say?[{t:ch.say}]:[]){if(l.act){dlg.line='';showTalk();if(l.fx)fx(l.fx);await play(l.act,false)}if(l.pose){dlg.pose=l.pose;play(idleClip(),true)}if(l.fx)fx(l.fx);if(l.t)await say(l.t);if(l.pause)await wait(l.pause)}
  if(ch.leave){await wait(1600);await play(typeof ch.leave==='string'?ch.leave:'leave',false);view.classList.remove('is-rage');dlg.over=true;dlg.busy=false;gone=true;talking=false;await wait(900);dlg.line='';showTalk();img.hidden=false;cv.hidden=true;clearInterval(timer);return}
  dlg.step=ch.go;dlg.busy=false;showTalk()}
 hit.onclick=()=>{clearInterval(timer);const guest=state!=='off'&&GUEST&&!dlg.over;img.hidden=guest;cv.hidden=!guest;talk.hidden=true;view.classList.remove('is-talk');
  if(guest){if(!sheet.src)sheet.src=GUEST.sheet;ctx.imageSmoothingEnabled=false;
   if(GUEST.clips){timer=setInterval(tick,125);if(TALKS[GUEST.talk]&&!dlg.over){talk.hidden=false;lineEl.hidden=true;choicesEl.replaceChildren();view.classList.add('is-talk')}
    if(!dlg.started){dlg.started=true;talking=true;dlg.pose=TALKS[GUEST.talk]?.pose||'F';play('intro',false,async()=>{play(idleClip(),true);const st=TALKS[GUEST.talk]?.start,first=st?.say;if(st?.pre){dlg.busy=true;showTalk();await play(st.pre,false);play(idleClip(),true)}if(first){dlg.busy=true;showTalk();await say(first)}dlg.busy=false;showTalk()})}
    else{if(!clip||!clip[2]&&!dlg.busy)play(idleClip(),true);showTalk()}}
   else{f=0;clip=null;let dir=1;const last=GUEST.frames-1,loop=GUEST.loop;draw();timer=setInterval(()=>{if(f>=last)dir=-1;else if(f<=loop&&dir<0)dir=1;f+=dir;draw()},125)}}
  view.showModal()};
 view.addEventListener('click',e=>{if(!e.composedPath().some(n=>n.classList?.contains('peep-talk')))view.close()});view.addEventListener('close',()=>{clearInterval(timer);if(!dlg.busy)talking=false});
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true});addEventListener('hashchange',()=>requestAnimationFrame(place));setInterval(place,1000);place()})();
// Демо: разговор с Килькой. Сначала она смотрит в пол; при первом взгляде на экран поднимает глаза и заговаривает.
// Дерево реплик: [тип, текст, дети]. K — Килька, P — ответ, A — действие в [скобках], L — переход на общую ветку, R — общая ветка.
const KILKA_TREE={"start":["K","Давно здесь не было новых лиц. Ты кто?",[["P","А ты кто?",[["K","Рыба… В этом море жизни, как и все мы. [косится]",[["P","Кстати о рыбе, пахнет морем",[["K","Море было давно, не будем об этом. [смотрит в пол]",[["P","Эмм… ладно",[["L","СКАЗКА"]]],["P","Чтобы это ни значило…",[["K","Значит, что я помню соль. А ты помнишь, когда в последний раз что-то помнил? [прищур]",[["P","Нет",[["K","Вот и хорошо. Так спокойнее. [смотрит в пол]",[["L","СКАЗКА"]]]]],["P","Помню",[["K","Счастливый. Тогда скажи…",[["L","СКАЗКА"]]]]]]]]]]]]],["P","Ути, какой философ нашёлся",[["K","Философ — это тот, кто долго сидит в банке и думает. Я сижу давно. [закатывает глаза]",[["P","И до чего додумалась?",[["K","Что крышка — это небо. Его можно открыть ключом.",[["L","КОНСЕРВА"]]]]],["P","Звучит грустно",[["K","Грустно — это когда ключ сломался.",[["L","СКАЗКА"]]]]],["P","Скучная ты",[["K","Зато ты весёлый. Иди веселись в другом месте. [злится]",[["A","[отворачивается] [уходит]"]]]]]]]]]]]]],["P","Я ищу одного человека, странного…",[["K","А-а, ты, видимо, про хозяина. Занят он сейчас, я вместо него. [удивлена]",[["P","А давно вы знакомы?",[["K","Слишком. [смотрит в пол]",[["K","Он нашёл меня в банке на распродаже. Сказал: «Будешь первым гостем». А потом сделал дверь.",[["P","Он тебя запер?",[["K","Нет. Я сама не выхожу. Мне нет места среди людей.",[["L","СКАЗКА"]]]]],["P","Звучит как дружба",[["K","Дружба — это когда тебя не съели. Да, дружба.",[["L","ДРУЖБА"]]]]]]]]]]],["P","Ты его знаешь? Да ну…",[["K","Да. Иногда, когда нету дел, мы мечтаем. Или мне так кажется.",[["P","О чём?",[["K","Он — сделать игру. Я — чтобы в ней не было рыбалки.",[["L","ДРУЖБА"]]]]],["P","Тебе кажется",[["K","Возможно. В банке многое кажется. [косится]",[["L","КОНСЕРВА"]]]]]]]]],["P","*промолчать*",[["L","КОНСЕРВА"]]]]]]],["P","Странник",[["K","Странникам здесь не место. Шёл бы ты обратно подобру-поздорову. [прищур]",[["P","Это угроза?",[["K","Предупреждение. А если ты ещё и смел, то, возможно, и приглашение. [косится]",[["P","Приглашение к чему? На танец?",[["K","На ужин. Ты — гость, я — повод.",[["P","Звучит жутко",[["K","Звучит честно.",[["A","[уходит]"]]]]],["P","Я согласен",[["K","Смелый. Таких давно не было. Садись.",[["L","СКАЗКА"]]]]]]]]]]]]],["P","Это ты сейчас к чему сказала?",[["K","К тому, что дорога назад короче, чем кажется.",[["P","А вперёд?",[["K","Вперёд — это за дверью. Туда не ходят.",[["L","КОНСЕРВА"]]]]],["P","Понял, ухожу",[["K","Умный. Таких тоже давно не было.",[["A","[отворачивается]"]]]]]]]]],["P","Я сам решу, где мне место, поняла?",[["K","Поняла. А я решу, где мне. Не здесь. [злится]",[["A","[отворачивается] [уходит]"]]]]]]]]],["P","Ну и рожа у тебя, на кой чёрт ты люд простой пугаешь?",[["K","Мне нет места среди людей. [злится]",[["P","Ммм…",[["K","Молчишь, как рыба в воде. [прищур]",[["P","Не знаю, что ответить",[["K","Тогда лучше уж молчи, за умного сойдёшь. [закатывает глаза]",[["P","*промолчать*",[["K","Вот. Уже лучше. Ещё немного, и я поверю.",[["L","КОНСЕРВА"]]]]],["P","Сама молчи",[["K","Я и молчу. Это ты разговариваешь. [закатывает глаза]",[["A","[уходит]"]]]]]]]]]]]]],["P","Извини, да я так пошутил…",[["K","Вот как? Не смешно. Впрочем, я тоже шутку могу рассказать, хочешь? [злится]",[["P","Валяй",[["K","Что делает ребёнок, воспитанный воблой, когда видит баночку пенного?",[["P","Что?",[["K","Бьётся головой об стол.",[["P","Ха-ха",[["K","Видишь, у меня смешно. [косится]",[["L","ДРУЖБА"]]]]],["P","Не смешно",[["K","Вот и у тебя было не смешно. Мы квиты.",[["L","КОНСЕРВА"]]]]]]]]]]]]],["P","Не хочу",[["K","А свою хуйню без спроса рассказываешь… [злится]",[["A","[отворачивается] [уходит]"]]]]]]]]],["P","С такой-то харей, неудивительно",[["K","Харя у меня от отца. Он был щукой. Ты своего хоть помнишь? [злится]",[["P","Помню",[["K","Тогда не дразни чужих отцов. [злится]",[["A","[уходит]"]]]]],["P","Нет",[["K","Вот видишь. А ещё про харю говоришь.",[["L","СКАЗКА"]]]]]]]]],["P","Почему?",[["K","Ты сам ответил на этот вопрос. [смотрит в пол]",[["P","Да брось ты, шутка, да и только. Садись уж ко мне",[["K","Сесть рядом? Ко мне давно никто не садился… [удивлена]",[["L","СКАЗКА"]]]]]]]]]]]]]]],"СКАЗКА":["R","СКАЗКА",[["K","Какая у тебя любимая сказка?",[["P","Кот Леопольд",[["K","Ненавижу её. [злится]",[["K","«Ребята, давайте жить дружно»… А мышей так никто и не наказал.",[["P","Ты на стороне мышей?",[["K","Я на стороне тех, кого не зовут в мультики. [отворачивается]",[["P","А я бы тебя позвал",[["L","ДРУЖБА"]]],["P","Ну и правильно не зовут",[["A","[уходит]"]]]]]]],["P","Тогда какая твоя?",[["K","«Русалочка». Только я её не люблю. Я её помню. [смотрит в пол]",[["L","РУСАЛКА"]]]]]]]]]]],["P","Русалка",[["K","Да ну, и что же тебе в ней нравится? [удивлена]",[["L","РУСАЛКА"]]]]],["P","Я не люблю сказки.",[["K","Почему?",[["P","Они не реалистичные",[["K","А я, по-твоему, реалистичная? [прищур]",[["P","Ты — нет",[["K","Вот и сказки так же. Их не спрашивают.",[["L","РУСАЛКА"]]]]],["P","Ты — вполне",[["K","Спасибо. Мне редко такое говорят. [смотрит в пол]",[["L","ДРУЖБА"]]]]]]]]],["P","Не знаю, мне всегда нравились хорроры больше",[["K","Хочешь увидеть один? [прищур]",[["P","Давай",[["A","[долгая пауза] [поворачивается]",[["K","Страшно?",[["P","Нет",[["K","Значит, ты тоже не отсюда.",[["A","[грамота: Видевший Кильку]",[["K","Ах да. Пароль — «килька». Если вдруг захочешь что-то написать.",[["A","[отворачивается]"]]]]]]]]],["P","Да",[["K","Вот и люди так же.",[["A","[уходит]"]]]]]]]]]]],["P","Нет, спасибо",[["K","Правильно. Некоторые вещи лучше не видеть. [смотрит в пол]",[["L","КОНСЕРВА"]]]]]]]]],["P","Не знаю, не люблю всё",[["K","Всё — это слишком много. Начни с малого. [закатывает глаза]",[["L","КОНСЕРВА"]]]]]]]]]]]]],"РУСАЛКА":["R","РУСАЛКА",[["P","Это красивая сказка о любви и о том, что она побеждает вообще всё",[["K","Нет, так не происходит в жизни. Люди убивают друг друга за цвет кожи, разрез глаз… Никакой человек не принял бы её. Её бы убили. Или хуже. [злится]",[["P","Тебе-то откуда знать",[["A","[долгая пауза] [поворачивается]",[["K","Потому что я тоже когда-то выбралась на берег.",[["P","Ты… рыба?",[["K","А ты думал, сказки пишут про людей?",[["L","ПОСЛЕ ЛИЦА"]]]]],["P","…",[["K","Нет слов. Так лучше. Я слышала всё, многое не нравилось.",[["L","ПОСЛЕ ЛИЦА"]]]]]]]]]]],["P","Ты права",[["K","Я всегда права. Это и грустно. [закатывает глаза]",[["P","Почему грустно?",[["K","Правым не с кем спорить.",[["L","ДРУЖБА"]]]]],["P","Не грусти",[["K","Я не грущу. Я маринуюсь.",[["A","[уходит]"]]]]]]]]],["P","Ну это же сказка",[["K","Сказки пишут те, кто не видел берега. [смотрит в пол]",[["P","Странный ты",[["K","Сколько раз я это уже слышала.",[["A","[уходит]"]]]]],["P","Не понимаю",[["K","А ты и не поймёшь, никто из вас.",[["A","[уходит]"]]]]],["P","Сказка и сказка, тебе-то что",[["K","То, что многие верили этой сказке и умерли.",[["A","[уходит]"]]]]]]]]]]]]]]],"ПОСЛЕ ЛИЦА":["R","ПОСЛЕ ЛИЦА",[["P","Я лучше пойду",[["K","Прощай.",[["K","Ах да. Пароль — «килька». Если вдруг захочешь что-то написать.",[["A","[отворачивается]"]]]]]]],["P","Как такое возможно?",[["K","Никак. Бухай меньше.",[["A","[уходит]"]]]]],["P","Я и не заметил, сколько боли в глазах",[["K","Я и не хотела этого.",[["P","Что я могу для тебя сделать?",[["K","Закрой за собой дверь. И никому не рассказывай, что видел.",[["A","[грамота: Видевший Кильку]",[["K","Ах да. Пароль — «килька». Если вдруг захочешь что-то написать.",[["A","[отворачивается]"]]]]]]]]],["P","Мне жаль",[["K","Не надо меня жалеть, я об этом не просила.",[["A","[грамота: Видевший Кильку]",[["K","Ах да. Пароль — «килька». Если вдруг захочешь что-то написать.",[["A","[отворачивается]"]]]]]]]]],["P","Я-я-я…",[["K","Прощай, человек. Понравился ты мне. Не открывай дверь — тут встречаются существа и похуже.",[["A","[грамота: Видевший Кильку]",[["K","Ах да. Пароль — «килька». Если вдруг захочешь что-то написать.",[["A","[отворачивается]"]]]]]]]]]]]]]]],"КОНСЕРВА":["R","КОНСЕРВА",[["K","Какая консерва лучше? С ключом или без?",[["P","Что?",[["K","Консерва. Банка. С ключом или без. Ты что, ни разу не ел? [закатывает глаза]",[["L","КОНСЕРВА"]]]]],["P","С ключом",[["K","Правильно. Без ключа это не консерва, а тюрьма.",[["K","Ладно. Передам хозяину, что заходил нормальный.",[["L","ДРУЖБА"]]]]]]],["P","Без",[["K","Ты из тех, кто открывает ножом. Я таких помню. [прищур]",[["A","[отворачивается]",[["P","Я пошутил",[["K","С ножом не шутят. [злится]",[["A","[уходит]"]]]]],["P","Эй, ты куда?",[["K","За ножом.",[["A","[уходит]"]]]]]]]]]]]]]]],"ДРУЖБА":["R","ДРУЖБА",[["K","Знаешь, ты первый, кто не спросил, как такое возможно. [смотрит в пол]",[["K","Угостишься? [протягивает банку]",[["P","Давай",[["K","Это была моя тётя.",[["A","[пауза]",[["K","Шучу. Дядя. [косится]",[["L","ДРУЖБА — КОНЕЦ"]]]]]]]]],["P","Нет, спасибо",[["K","Правильно. Своих не едят.",[["L","ДРУЖБА — КОНЕЦ"]]]]]]]]]]],"ДРУЖБА — КОНЕЦ":["R","ДРУЖБА — КОНЕЦ",[["A","[грамота: Рыбий любимец]",[["K","Заходи ещё. И в следующий раз спроси меня про сказки.",[["A","[снова смотрит в пол]"]]]]]]]};
(()=>{const box=document.querySelector('#kilka-demo');if(!box)return;
 if(typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'){box.hidden=true;return} // перевод появится, когда текст устоится
 const cv=box.querySelector('#demo-canvas'),ctx=cv.getContext('2d'),line=box.querySelector('#demo-line'),choices=box.querySelector('#demo-choices'),lead=box.querySelector('#demo-lead');
 
 const sheet=new Image();sheet.src='assets/peep-kilka-hood-cae9ae12d4.png';ctx.imageSmoothingEnabled=false;
 const R=(a,b)=>Array.from({length:b-a},(_,k)=>a+k),E={neutral:104,right:105,left:106,down:107,half:108,closed:109,up:110,upleft:111,upright:112,angry:113,angryR:114,angryL:115,wide:116,jaw:117};
 const SEQ={intro:R(0,36),turn:R(52,56),idleS:R(56,80),talkS:R(80,90),leave:R(90,104),leaveF:R(0,36).reverse(),blink:[E.half,E.closed,E.half,E.neutral],sway:[36,42,45,48,36],talkF:[104,117,104,117,117,104,104]};
 // эмоции до поворота: кадры и сколько держать последний
 const EMO={'косится':[[E.right,E.right,E.right,E.right,E.left,E.left,E.left,E.neutral],0],'смотрит в пол':[[E.down],3500],'закатывает глаза':[[E.upleft,E.up,E.up,E.upright,E.up,E.half,E.neutral],0],
  'злится':[[E.angry,E.angryR,E.angryL,E.angryR,E.angryL,E.angry],3000],'удивлена':[[E.wide],2500],'прищур':[[E.half],3000]};
 let cur={f:[E.down],i:0,loop:true,end:null},pose='F',acting=false;const reduce=false;// анимации всегда — по решению автора, даже при «меньше движения» в системе
 // свет лампы на складках плаща: редко и едва заметно вспыхивает и гаснет
 const glow=new Image();glow.src='assets/peep-kilka-glow-b92939ffd4.png';let light=0;
 const draw=()=>{if(!(sheet.complete&&sheet.naturalWidth))return;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,112,112);ctx.drawImage(sheet,cur.f[cur.i]*112,0,112,112,0,0,112,112);
  if(light&&glow.complete&&pose==='F'&&cur.f[cur.i]>=104){ctx.globalCompositeOperation=light>0?'lighter':'destination-out';ctx.globalAlpha=Math.abs(light);ctx.drawImage(glow,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}};sheet.onload=draw;
 (async function lamp(){for(;;){await new Promise(r=>setTimeout(r,30000+Math.random()*30000));if(pose!=='F'||acting)continue;for(const v of [.04,.08,.1,.05,0,-.05,-.08,-.04,0]){light=v;draw();await new Promise(r=>setTimeout(r,140))}light=0;draw()}})();
 setInterval(()=>{if(cur.i<cur.f.length-1)cur.i++;else if(cur.loop)cur.i=0;else if(cur.end){const cb=cur.end;cur.end=null;cb()}draw()},140);
 let tok=0;const play=(frames,loop)=>new Promise(done=>{const prev=cur.end;tok++;cur={f:frames,i:0,loop,end:loop?null:done};draw();if(loop)done();prev?.()});
 const still=()=>play(pose==='S'?SEQ.idleS:[E.neutral],true);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function emote(name){if(pose!=='F')return;const e=EMO[name];if(!e)return;acting=true;await play(e[0],false);const my=tok;if(e[1])await wait(e[1]);if(tok===my&&pose==='F')still();acting=false}
 // сама по себе: почти всегда неподвижна, изредка моргает и переминается
 (async function life(){for(;;){await wait(4000+Math.random()*4000);if(pose!=='F'||acting||cur.f===SEQ.talkF||cur.f[0]===E.down&&!started)continue;acting=true;await play(Math.random()<.22?SEQ.sway:SEQ.blink,false);still();acting=false}})();
 const show=t=>{line.hidden=!t;line.textContent=t||''};
 const buttons=list=>{choices.replaceChildren();for(const [label,fn] of list){const b=document.createElement('button');b.type='button';b.className='primary peep-choice';b.textContent=label;b.onclick=fn;choices.append(b)}};
 let skip=null;line.addEventListener('click',()=>skip?.());
 async function say(text,hold){const mouth=pose==='F'&&!acting;if(pose==='S')play(SEQ.talkS,true);else if(mouth)play(SEQ.talkF,true);let fast=false;skip=()=>fast=true;
  if(reduce)show(text);else for(let i=1;i<=text.length;i++){if(fast){show(text);break}show(text.slice(0,i));await wait(/[.,!?…—]/.test(text[i-1])?260:55)}
  skip=null;if(pose==='S'||mouth&&!acting&&cur.f===SEQ.talkF)still();if(!hold)return;
  await new Promise(go=>{const done=()=>{skip=null;go()};skip=done;buttons([['Дальше ▸',done]])});choices.replaceChildren()}
 window.__grant=(t,s)=>grant(t,s);function grant(title,sub){try{const got=JSON.parse(localStorage.getItem('spm-ach')||'[]');if(!got.includes(title))localStorage.setItem('spm-ach',JSON.stringify([...got,title]))}catch{}achCount();document.dispatchEvent(new Event('spm-ach'));
  const a=document.querySelector('#visit-ach');if(!a)return;const s=a.querySelector('span');s.replaceChildren();const sm=document.createElement('small'),b=document.createElement('b'),em=document.createElement('em');
  sm.textContent='Грамота пожалована';b.textContent=title;em.textContent=sub;s.append(sm,b,em);a.hidden=false;requestAnimationFrame(()=>a.classList.add('is-on'));setTimeout(()=>{a.classList.remove('is-on');setTimeout(()=>a.hidden=true,400)},6500)}
 // сколько грамот демо уже есть — без названий, чтобы не выдать, кто за дверью
 const achCount=()=>{let n=0;try{const got=JSON.parse(localStorage.getItem('spm-ach')||'[]');n=Object.keys(SUBS).filter(t=>got.includes(t)).length}catch{}const el=document.querySelector('#demo-ach');if(el)el.textContent=n+' из '+Object.keys(SUBS).length;
  // второе демо открывается только тому, кто увидел Кильку в первом
  let seen=false;try{seen=JSON.parse(localStorage.getItem('spm-ach')||'[]').includes('Видевший Кильку')}catch{}const th=document.querySelector('#demo2-th');if(th){th.classList.toggle('lock',!seen);th.querySelector('span').textContent=seen?'Скоро':'Пройди демо'}};
 const SUBS={'Рыбий любимец':'Килька тебя запомнила','Видевший Кильку':'Мало кто видел её лицо'};
 achCount();
 let gone=false,started=false;
 const tags=text=>[...text.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1].trim());
 async function act(list){for(const raw of list){const x=raw.toLowerCase();
  if(EMO[x]){emote(x);continue}
  if(x.startsWith('грамота:')){const t=raw.split(':').slice(1).join(':').trim();grant(t,SUBS[t]||'')}
  else if(x.includes('долгая пауза'))await wait(2600);else if(x.includes('пауза'))await wait(1300);
  else if(x.includes('поворачивается')){acting=true;await play(SEQ.turn,false);pose='S';still();acting=false}
  else if(x.includes('отворачивается')||x.includes('в пол')){if(pose==='F'){acting=true;await play([E.down],false);await wait(1800);still();acting=false}}
  else if(x.includes('уходит')){show('');acting=true;await play(pose==='S'?SEQ.leave:SEQ.leaveF,false);gone=true;acting=false}}}
 const isOptions=list=>!!list&&list.length>0&&list.every(n=>n[0]==='P');
 async function run(list){
  if(!list||!list.length||gone)return end();
  if(isOptions(list)){buttons(list.map(n=>[n[1].replace(/^\*(.+)\*$/,'($1)'),()=>{choices.replaceChildren();run(n[2])}]));return}
  const [type,text,kids]=list[0];
  if(type==='L')return run(KILKA_TREE[text][2]);
  if(type==='A'){await act(tags(text));return run(kids)}
  const words=text.replace(/\s*\[[^\]]+\]\s*/g,' ').trim(),t=tags(text),emo=t.filter(x=>EMO[x.toLowerCase()]),rest=t.filter(x=>!EMO[x.toLowerCase()]);
  const nx=kids&&kids.length===1&&kids[0][0]==='L'?KILKA_TREE[kids[0][1]][2]:kids,hold=!isOptions(nx)&&!!(kids&&kids.length)&&!rest.length;
  if(emo.length)act(emo); // эмоция играет вместе с репликой
  if(words)await say(words,hold);if(rest.length)await act(rest);
  return run(kids)}
 // после демо нижняя кнопка — второй шанс подписаться: прямо говорит, зачем она
 const liked=()=>{const c=box.querySelector('.st-act a.primary');if(c)c.textContent='Понравилось? Следить в обозе'};try{if(localStorage.getItem('spm-demo-done'))liked()}catch{}
 function end(){window.__spmQuiet=false;skip=null;try{localStorage.setItem('spm-demo-done','1')}catch{}liked();
  lead.textContent=gone?'Гость ушёл.':pose==='S'?'Гость отвернулся.':'Гость снова смотрит в пол.';if(gone)show('');
  if(!gone&&pose==='F')play([E.down],true);
  buttons([[gone?'Позвать обратно':'Поговорить ещё раз',restart]])}
 async function restart(){choices.replaceChildren();show('');gone=false;pose='F';lead.textContent='';acting=true;await play(SEQ.intro,false);await play([E.down],true);acting=false;await wait(1500);begin()}
 async function begin(){window.__spmQuiet=true;lead.textContent='';acting=true;await play([E.down,E.half,E.neutral],false);still();acting=false;await wait(400);run([KILKA_TREE.start])}
 lead.textContent='';play([E.down],true);
 // первый взгляд на экран: пару секунд смотрит в пол, потом поднимает глаза на тебя
 const io=new IntersectionObserver(es=>{if(started||!es.some(e=>e.isIntersecting&&e.intersectionRatio>.55))return;started=true;io.disconnect();setTimeout(begin,reduce?600:2600)},{threshold:[.55,.8]});io.observe(box)})();

// Два экрана на главной: первый занимает ровно окно, колесо и свайп перелистывают к демо и обратно. Если первый экран выше окна — обычная прокрутка
{const one=()=>document.querySelector('.screen-one'),demo=()=>document.querySelector('#kilka-demo');
 const hdr=()=>{const o=one();if(o)document.documentElement.style.setProperty('--hdr',(o.getBoundingClientRect().top+scrollY)+'px')};addEventListener('resize',hdr);addEventListener('load',hdr);hdr();
 // первый экран всегда влезает в окно: если он выше окна, весь экран уменьшается целиком (zoom), ничего не прячем
 // Первый экран — одна композиция, рассчитанная на ширину колонки (976 px). Её целиком масштабируем под высоту окна:
 // в низком окне уменьшаем, в высоком увеличиваем (не шире окна). Внутренняя ширина всегда одна, поэтому переносы строк
 // и расстановка не меняются от экрана к экрану. Высоту меряем по следующему блоку — так одинаково в Chrome, Firefox и Safari.
 const fit=()=>{const root=document.documentElement,one=document.querySelector('.screen-one');if(!one)return;
  const set=(z,mx)=>{root.style.setProperty('--z',String(z));root.style.setProperty('--mx',mx+'px')};set(1,0);root.classList.remove('scene-locked');
  if(!root.classList.contains('snap')||innerWidth<=760)return;root.classList.add('measuring');root.style.setProperty('--sgap','0px');
  const par=one.parentElement,pw=par.clientWidth,gap=parseFloat(getComputedStyle(par).rowGap)||0;
  // следующий ВИДИМЫЙ блок: на английской версии демо «Заперто» скрыто, и замер по нему давал отрицательную высоту — первый экран сжимался до 0,6
  let next=one.nextElementSibling;while(next&&!next.getClientRects().length)next=next.nextElementSibling;
  const top=one.getBoundingClientRect().top+scrollY,avail=innerHeight-top-gap;root.style.setProperty('--avail',avail+'px');
  const H=()=>next?next.getBoundingClientRect().top-one.getBoundingClientRect().top-gap:one.getBoundingClientRect().height;
  // комната на фоне масштабируется вместе с блоком: блок всегда стоит между шкафом и дверью (на картинке 1700 px: x 340–1370),
  // поэтому шкаф и дверь видны одинаково на любом экране. Блок не шире, чем позволяет шкаф целиком в окне.
  // на низких широких экранах текст упирается в ширину (шкаф и дверь должны быть целиком), а по высоте остаётся запас:
  // тогда блок делается уже (до 82% ширины) и крупнее — пустая высота превращается в размер текста
  const vw=root.clientWidth;let W=pw,z=1;
  const apply=(zz,w)=>{set(zz,(pw-w*zz)/(2*zz));const k=w*zz/1030;root.style.setProperty('--scene-w',1700*k+'px');root.style.setProperty('--scene-l',(vw/2-855*k)+'px')};
  const solve=w=>{const zMax=Math.min(1.8,(vw-48)/w,(vw*1030/1680)/w);apply(1,w);let zz=Math.min(zMax,Math.max(.6,avail/H()));apply(zz,w);
   for(let i=0;i<4;i++){const h=H();if(h<=avail+.5||zz<=.6)break;zz=Math.max(.6,zz*avail/h-.002);apply(zz,w)}return zz};
  let best=solve(pw),bw=pw;
  if(best<.85)for(const f of [.94,.88,.82]){if(H()<avail-24){const zz=solve(pw*f);if(zz>best+.005){best=zz;bw=pw*f}else break}else break}
  W=bw;z=solve(W);
  // строки юродивых всегда на одном шаге (это один список); лишняя высота уходит в зазор между «Ныне забавляется» и списком (не больше 40 px), остальное забирают карточки
  const free=Math.max(0,avail-H());root.style.setProperty('--sgap',Math.min(40,free/z/2)+'px');
  root.classList.add('scene-locked');root.classList.remove('measuring');sizeThree()};
 // третий экран (кривотолки и грамоты) вместе с подвалом ровно в одно окно
 function sizeThree(){const s=document.querySelector('#screen-three'),root=document.documentElement;if(!s)return;s.style.minHeight='';s.style.zoom='';if(!root.classList.contains('snap')||innerWidth<=760)return;
  // тот же масштаб, что у первого экрана; если пять кривотолков с полем не влезают над подвалом — чуть мельче (не меньше 0.6)
  const z1=parseFloat(getComputedStyle(root).getPropertyValue('--z'))||1;s.style.zoom=z1;
  const tail=root.scrollHeight-(s.getBoundingClientRect().bottom+scrollY),avail=Math.max(200,innerHeight-tail),h=s.getBoundingClientRect().height;
  let z=h>avail?Math.max(.6,z1*avail/h):z1;s.style.zoom=z;
  for(let i=0;i<3;i++){const h2=s.getBoundingClientRect().height;if(h2<=avail+.5||z<=.6)break;z=Math.max(.6,z*avail/h2-.003);s.style.zoom=z}
  s.style.minHeight=(avail/z)+'px'}
 addEventListener('resize',()=>requestAnimationFrame(sizeThree));new MutationObserver(()=>requestAnimationFrame(sizeThree)).observe(document.querySelector('#comment-list')||document.body,{childList:true});
 // пересчёт после любого изменения первого экрана: статусы, «Ныне забавляется», карточки, шрифты приходят в разное время
 let fitT=0;const refit=()=>{cancelAnimationFrame(fitT);fitT=requestAnimationFrame(fit)};
 addEventListener('resize',refit);addEventListener('load',refit);document.fonts?.ready.then(refit);
 addEventListener('hashchange',()=>{for(const d of [0,120,500,1500])setTimeout(refit,d)});
 // возврат на «Лик»: пересчитать сразу, в том же кадре, когда страница становится главной, — иначе первый кадр рисуется без масштаба и юродивые прыгают
 {let was=document.documentElement.classList.contains('snap');new MutationObserver(()=>{const now=document.documentElement.classList.contains('snap');if(now!==was){was=now;fit()}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}
 {const o=document.querySelector('.screen-one');if(o)new MutationObserver(refit).observe(o,{childList:true,subtree:true,characterData:true});
  const img=o&&o.querySelectorAll('img');img&&img.forEach(i=>i.complete||i.addEventListener('load',refit,{once:true}))}
 const smooth=true;let lock=0;
 // перелистывание: сами ведём прокрутку плавной кривой — не зависит от настроек плавной прокрутки браузера.
 // Если в системе просят меньше движения — вместо проезда короткое затемнение
 const veil=document.createElement('div');veil.className='page-veil';document.body.append(veil);
 const glide=to=>{if(!smooth){veil.classList.add('on');setTimeout(()=>{scrollTo({top:to,behavior:'instant'});veil.classList.remove('on')},180);return}
  const from=scrollY,d=to-from,t0=performance.now(),T=560,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const step=now=>{const t=Math.min(1,(now-t0)/T);scrollTo({top:from+d*ease(t),behavior:'instant'});if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 const page=dir=>{const html=document.documentElement,d=demo();if(!html.classList.contains('snap')||innerWidth<=760||!d||document.querySelector('dialog[open]'))return false;
  if(performance.now()<lock)return true;const y=scrollY,top=d.getBoundingClientRect().top+y,vh=innerHeight;
  const end=Math.max(0,top-vh);
  // первый экран не влез в окно (низкое окно, зум, панель закладок) — листаем обычной прокруткой, без лишней остановки посередине
  if(end>2)return false;const bot=Math.max(top,document.documentElement.scrollHeight-vh);let to=null;if(dir>0){if(y<end-2)to=end;else if(y<top-2)to=top;else if(y<bot-2)to=bot}else{if(y>top+2&&y<=bot+2)to=top;else if(y>end+2&&y<=top+2)to=end;else if(y>2&&y<=end+2)to=0}
  if(to===null)return false;lock=performance.now()+800;glide(to);return true};
 addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<4||e.ctrlKey)return;if(page(Math.sign(e.deltaY)))e.preventDefault()},{passive:false});
 let ty=null;addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
 addEventListener('touchmove',e=>{if(ty===null)return;const dy=ty-e.touches[0].clientY;if(Math.abs(dy)>30){if(page(Math.sign(dy)))e.preventDefault();ty=null}},{passive:false});
 addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;const k={PageDown:1,ArrowDown:1,' ':1,PageUp:-1,ArrowUp:-1}[e.key];if(k&&page(e.shiftKey&&e.key===' '?-1:k))e.preventDefault()})}

// Грамоты гостя на третьем экране: считаются по его браузеру; скрытые не выдаём, пока не получены
(()=>{const list=$('#ach-list');if(!list)return;const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en',L=(ru,en)=>EN?en:ru;
 const box=(bg,stroke,inner)=>`<svg viewBox="0 0 52 52" aria-hidden="true"><rect width="52" height="52" fill="${bg}"/><rect x="3" y="3" width="46" height="46" fill="#0e0a08" stroke="${stroke}" stroke-width="2"/>${inner}</svg>`;
 const DOOR=box('#3a2a10','#c9a55a','<rect x="16" y="10" width="20" height="34" fill="#5a3a1e" stroke="#2a1a0c" stroke-width="2"/><circle cx="32" cy="28" r="1.8" fill="#e8c46a"/><circle cx="41" cy="12" r="3" fill="#ffd27a"/>');
 const FISH=box('#10302e','#5fc9b8','<path d="M12 26c6-8 18-8 24 0-6 8-18 8-24 0z" fill="#5fc9b8"/><path d="M36 26l8-6v12z" fill="#5fc9b8"/><circle cx="18" cy="24.5" r="1.6" fill="#0b1f22"/>');
 const EYE=box('#10302e','#5fc9b8','<path d="M10 26c8-10 24-10 32 0-8 10-24 10-32 0z" fill="none" stroke="#5fc9b8" stroke-width="2.5"/><circle cx="26" cy="26" r="5" fill="#5fc9b8"/>');
 const MOLD=box('#1e2a12','#9ac45a','<path d="M12 34c0-10 6-16 14-16s14 6 14 16z" fill="#8a6a3a"/><circle cx="20" cy="27" r="3" fill="#9ac45a"/><circle cx="30" cy="24" r="2.4" fill="#9ac45a"/><circle cx="33" cy="30" r="2" fill="#9ac45a"/>');
 const CANDLE=box('#3a2410','#e8a24a','<path d="M26 9c4 5 4 8 1.5 10.5h-3C22 17 22 14 26 9z" fill="#ffb347"/><rect x="21" y="21" width="10" height="18" fill="#efe3cf"/><rect x="15" y="39" width="22" height="4" fill="#c08a4e"/>');
 const LOCK=box('#16110d','#3a2e24','<rect x="18" y="24" width="16" height="13" rx="2" fill="#3a2e24"/><path d="M21 24v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#3a2e24" stroke-width="3"/>');
 const ALL=[{t:'Заглянул на огонёк',en:'Dropped by',sub:L('Первый гость за луну','First guest in a moon'),icon:DOOR,always:true},
  {t:'Рыбий любимец',en:'Fish favourite',sub:L('Пройди первое демо','Finish the first demo'),got:L('Килька тебя запомнила','She remembers you'),icon:FISH},
  {t:'Видевший Кильку',en:'Saw her face',secret:true,got:L('Мало кто видел её лицо','Few have seen her face'),icon:EYE},
  {t:'Плесень',en:'Mould',secret:true,got:L('Жизнь возвращается','Life finds a way'),icon:MOLD},
  {t:'Пламя детям не игрушка',en:'Fire is not a toy',secret:true,got:L('Задул свечу в шкафу','Blew out the cupboard candle'),icon:CANDLE}];
 const draw=()=>{let have=[];try{have=JSON.parse(localStorage.getItem('spm-ach')||'[]')}catch{}
  const on=ALL.map(a=>a.always||have.includes(a.t)),n=on.filter(Boolean).length;
  $('#ach-count').textContent=n+'/'+ALL.length;$('#ach-prog-n').textContent=n+L(' из ',' of ')+ALL.length;$('#ach-bar').style.width=(100*n/ALL.length)+'%';
  list.replaceChildren(...ALL.map((a,k)=>{const row=el('div','','ach-item'+(on[k]?' is-got':''));const ic=el('span','','ach-ic');ic.innerHTML=on[k]||!a.secret?a.icon:LOCK;const tx=el('div');
   tx.append(el('b',on[k]||!a.secret?L(a.t,a.en):'???'),el('small',on[k]?(a.got||a.sub):(a.secret?L('Скрыто, пока не увидишь','Hidden until you see it'):a.sub)));row.append(ic,tx);return row}))};
 draw();document.addEventListener('spm-ach',draw);addEventListener('storage',e=>{if(e.key==='spm-ach')draw()})})();
// Затворник: кривотолки заперты, в окошке спрашивают пароль. Один кривотолк на человека — дальше окошко не открывается.
(()=>{const box=$('#zat'),panel=document.querySelector('.comments-panel');if(!box||!panel)return;const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en',L=(ru,en)=>EN?en:ru;
 const cv=$('#zat-canvas'),ctx=cv.getContext('2d'),line=$('#zat-line'),form=$('#zat-form'),pass=$('#zat-pass'),knock=$('#zat-knock'),say=$('#zat-say');
 pass.placeholder=L('Шепни пароль','Whisper the password');say.textContent=L('Шепнуть','Whisper');knock.textContent=L('Постучать','Knock');
 const sheet=new Image();sheet.src='assets/zatvornik-54fb2d1877.png';ctx.imageSmoothingEnabled=false;
 let f=0,clip=[0,1,true],rev=false,onEnd=null,mood=null,dx=0;const HOLE='#060403',px=(x,y,w,h,c)=>{ctx.fillStyle=c||'#57cbde';ctx.fillRect(x,y,w,h)};
 const eyes=()=>{if(mood==='look'){px(26+dx,23,3,2);px(35+dx,23,3,2)}else if(mood==='slit'){px(26,22,3,1);px(35,22,3,1)}else if(mood==='angry'){px(26,21,3,2);px(35,21,3,2);px(25,18,2,1);px(27,19,2,1);px(37,18,2,1);px(35,19,2,1)}else if(mood==='wide'){px(26,20,3,4);px(35,20,3,4);px(26,20,1,1,'#fff');px(35,20,1,1,'#fff')}};
 const draw=()=>{if(sheet.complete&&sheet.naturalWidth){ctx.clearRect(0,0,64,48);if(mood&&f>=7){ctx.drawImage(sheet,10*64,0,64,48,0,0,64,48);px(24,18,16,8,HOLE);eyes()}else ctx.drawImage(sheet,f*64,0,64,48,0,0,64,48)}};sheet.onload=draw;
 setInterval(()=>{const [a,b,loop]=clip;if(rev){if(f>a)f--;else if(onEnd){const cb=onEnd;onEnd=null;cb()}}else if(f<b-1)f++;else if(loop)f=a;else if(onEnd){const cb=onEnd;onEnd=null;cb()}draw()},140);
 const play=(a,b,loop,back=false)=>new Promise(done=>{rev=back;clip=[a,b,loop];f=back?b-1:a;if(loop)done();else onEnd=done});
 const open=async()=>{mood=null;await play(0,6,false);await play(6,7,false);play(7,17,true)},close=async()=>{mood=null;await play(0,6,false,true);play(0,1,true)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));let hideT=0;const hide=(ms=0)=>{clearTimeout(hideT);hideT=setTimeout(()=>{box.hidden=true},ms)};
 let done=false;try{done=localStorage.getItem('spm-wall-done')==='1'}catch{}
 const set=(t)=>{line.textContent=t};
 if(done){knock.hidden=true;set(L('Окошко заколочено. Ты своё уже сказал.','The hatch is nailed shut. You have had your say.'))}else set(L('Кривотолки заперты.','The wall is locked.'));
 knock.onclick=async()=>{knock.hidden=true;set('');await open();set(L('Кто там?','Who’s there?'));form.hidden=false;pass.value='';pass.focus()};
 pass.oninput=()=>{if(!pass.value){mood=null;return}if(mood!=='look')set(L('Ну-ну.','Go on.'));mood='look';dx=Math.max(-3,Math.min(3,Math.round(pass.value.length/2)-3));draw()};
 let miss=0;try{miss=+localStorage.getItem('spm-zat-miss')||0}catch{}
 const MISS=[[ 'slit',L('Не тот.','Wrong.')],['slit',L('Опять ты.','You again.')],['angry',L('Не тот. Я тебя запомнил.','Wrong. I’ll remember you.')],['norm',L('Не знаешь — поспрашивай у народа. Кто-нибудь да проболтается.','Don’t know it? Ask around. Someone always blabs.')]];
 form.onsubmit=async e=>{e.preventDefault();const p=pass.value.trim();if(!p)return;say.disabled=true;
  try{await api('/wall-key','POST',{password:p});window.__wallPass=p;form.hidden=true;mood='wide';draw();set(L('Ишь ты. Проходи.','Well, well. Come in.'));try{localStorage.removeItem('spm-zat-miss')}catch{}panel.classList.remove('is-locked');const cf=$('#comment-form');if($('#message')?.value.trim())cf?.requestSubmit();else{await wait(900);await close();hide();$('#message')?.focus()}}
  catch(err){form.hidden=true;if(err.status===409){done=true;try{localStorage.setItem('spm-wall-done','1')}catch{}set(L('Ты уже говорил. Больше не пущу.','You already spoke. Not letting you in again.'));await wait(900);await close();hide(1200)}
   else{if(err.status===429){mood='angry';set(L('Хватит стучать. Приходи позже.','Stop knocking. Come back later.'))}else{const [m,t]=MISS[Math.min(miss,MISS.length-1)];miss++;try{localStorage.setItem('spm-zat-miss',miss)}catch{}mood=m==='norm'?null:m;draw();set(t)}await wait(miss>=4?2600:1400);await close();hide();knock.hidden=false;knock.textContent=L('Постучать снова','Knock again')}}
  finally{say.disabled=false}};
 // нажали «Отправить» на запертой стене — затворник выглядывает и спрашивает пароль
 window.__zatAsk=()=>{clearTimeout(hideT);box.hidden=false;if(done){hide(2200);return}if(!form.hidden){pass.focus();return}if(!knock.hidden)knock.onclick()};
 window.__zatDone=async()=>{box.hidden=false;done=true;window.__wallPass='';try{localStorage.setItem('spm-wall-done','1')}catch{}panel.classList.add('is-locked');set(L('Сказал своё. Больше не пущу.','You have said your piece. Not letting you in again.'));await wait(700);await close();hide(1200)};
 pass.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();form.hidden=true;knock.hidden=false;close().then(()=>hide());$('#message')?.focus()}};
})();
// телефон: меню прокручивается вбок — активный раздел всегда виден
(()=>{const show=()=>{const a=document.querySelector('header nav [aria-current="page"]'),n=a&&a.closest('nav');if(n&&n.scrollWidth>n.clientWidth)n.scrollLeft=Math.max(0,a.offsetLeft-n.offsetLeft-16)};addEventListener('hashchange',()=>setTimeout(show,0));addEventListener('load',show)})();

// Мини-профиль юродивого, как в Стиме: наведение на аватар показывает, уход — прячет; нажатие на строку закрепляет. На телефоне раскрывается под строкой
(()=>{const list=document.querySelector('.friends');if(!list)return;const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en',L=(ru,en)=>EN?en:ru,loc=EN?'en-US':'ru-RU';
 const WIDE=matchMedia('(hover:hover) and (min-width:761px)');let card=null,cur=null,pinned=false,tShow=0,tHide=0;
 const mk=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
 const fmt=n=>Number(n).toLocaleString(loc,{maximumFractionDigits:2});
 function build(f){const c=f.card,box=mk('div','fcard '+f.state);box.id='fcard';box.setAttribute('role','dialog');box.setAttribute('aria-label',f.name);
  const top=mk('div','fcard-top'),img=mk('img');img.src=f.avatar||'';img.alt='';const who=mk('div','fcard-who'),nm=mk('div','fcard-name');nm.append(mk('b','',f.name),mk('span','fcard-lvl',String(c.lvl)));who.append(nm,mk('div','fcard-status',f.status));top.append(img,who);
  const body=mk('div','fcard-body');body.append(mk('p','fcard-bio',c.bio));
  if(c.games?.length){body.append(mk('div','fcard-h',L('Последние забавы','Recently played')));for(const g of c.games){const r=mk('div','fcard-game'),ic=mk('span','fcard-gi',g.t.slice(0,1)),tx=mk('div');tx.append(mk('div','fcard-gt',g.t));if(g.h!=null)tx.append(mk('div','fcard-gh',EN?fmt(g.h)+' hrs on record':fmt(g.h)+' ч в игре'));if(g.n)tx.append(mk('div','fcard-gn',g.n));r.append(ic,tx);body.append(r)}}
  if(c.ach?.length){body.append(mk('div','fcard-h',L('Грамоты','Achievements')));for(const x of c.ach){const r=mk('div','fcard-ach');r.append(mk('b','',x.t),mk('small','',EN?fmt(x.p)+'% of guests have it':'есть у '+fmt(x.p)+'% гостей'));body.append(r)}}
  const foot=mk('div','fcard-from',c.door?L('Стучится в дверь в «Заперто»','Knocks on the door in Zaperto'):L('Гость избы','Guest of the hut'));body.append(foot);
  {const a=mk('a','fcard-btn',L('Следить за «Заперто»','Follow Zaperto'));a.href='https://t.me/makimaidinaxyu';a.target='_blank';a.rel='noopener noreferrer';body.append(a)}
  box.append(top,body);box.addEventListener('mouseenter',()=>clearTimeout(tHide));box.addEventListener('mouseleave',()=>{if(!pinned)hideSoon()});return box}
 function place(row){if(WIDE.matches){card.classList.add('is-float');document.body.append(card);const r=row.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;let x=r.left-w-14;if(x<8)x=Math.min(r.right+14,innerWidth-w-8);const y=Math.max(8,Math.min(r.top-10,innerHeight-h-8));card.style.left=x+'px';card.style.top=y+'px'}else{card.classList.remove('is-float');card.style.left=card.style.top='';row.after(card)}}
 function show(row,pin){clearTimeout(tHide);clearTimeout(tShow);if(cur===row&&card){pinned=pinned||pin;return}hide();cur=row;pinned=pin;card=build(row._f);place(row);row.classList.add('is-open');row.setAttribute('aria-expanded','true')}
 function hide(){clearTimeout(tHide);if(card)card.remove();if(cur){cur.classList.remove('is-open');cur.setAttribute('aria-expanded','false')}card=null;cur=null;pinned=false}
 const hideSoon=()=>{clearTimeout(tHide);tHide=setTimeout(hide,150)};
 list.addEventListener('mouseover',e=>{if(!WIDE.matches)return;const av=e.target.closest('.person.has-card>i');if(!av)return;const row=av.parentElement;clearTimeout(tHide);clearTimeout(tShow);if(cur!==row)tShow=setTimeout(()=>show(row,false),250)});
 list.addEventListener('mouseout',e=>{if(!WIDE.matches)return;const av=e.target.closest('.person.has-card>i');if(!av||av.contains(e.relatedTarget))return;clearTimeout(tShow);if(!pinned&&!(card&&card.contains(e.relatedTarget)))hideSoon()});
 const toggle=row=>{if(cur===row&&pinned)hide();else show(row,true)};
 list.addEventListener('click',e=>{const row=e.target.closest('.person.has-card');if(row)toggle(row)});
 list.addEventListener('keydown',e=>{const row=e.target.closest('.person.has-card');if(row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle(row)}});
 document.addEventListener('click',e=>{if(card&&!card.contains(e.target)&&!e.target.closest('.person.has-card'))hide()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&card){const r=cur;hide();r?.focus()}});
 addEventListener('scroll',()=>{if(card&&WIDE.matches)hide()},{passive:true});addEventListener('hashchange',hide);addEventListener('resize',hide);
 new MutationObserver(()=>{if(cur&&!cur.isConnected)hide()}).observe(list,{childList:true})})();

// «Проекты»: свечу в шкафу можно задуть — гаснет, дымок, через 3 с загорается; в первый раз — скрытая грамота
(()=>{const bg=document.querySelector('.room-bg'),hit=bg?.querySelector('.rl-hit');if(!hit)return;let t=0;
 hit.addEventListener('click',()=>{if(bg.classList.contains('is-out'))return;bg.classList.remove('is-lit');bg.classList.add('is-out');clearTimeout(t);
  let had=[];try{had=JSON.parse(localStorage.getItem('spm-ach')||'[]')}catch{}
  if(!had.includes('Пламя детям не игрушка'))window.__grant?.('Пламя детям не игрушка',typeof SITE_LANG!=='undefined'&&SITE_LANG==='en'?'Blew out the cupboard candle':'Задул свечу в шкафу');
  t=setTimeout(()=>{bg.classList.remove('is-out');bg.classList.add('is-lit');setTimeout(()=>bg.classList.remove('is-lit'),600)},3000)})})();

// «Проекты»: окно нажимается — камера прижимается к стеклу, за ним стоит Мудрый дуб: дышит, моргает, говорит, стряхивает снег
(()=>{const hit=document.querySelector('.rl-win-hit'),dlg=document.getElementById('oak-view');if(!hit||!dlg)return;const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en';
 const W=EN?["Covet not the wood-goblin, youth: the title of village oak-fibber is worth less than a hollow in a tree.", "Not every twig sticketh out for good.", "Youth, ask not the kikimora about matchmaking. She will answer.", "Whoso bloweth out the candle, youth, gaineth darkness. And a badge. Unjust is this.", "Hearken to the voice of the wind, youth. The wind sayeth “ooo”. That is all it knoweth.", "The water-spirit inviteth thee not from kindness. From loneliness. That is worse.", "Take not mushrooms from the kikimora, for she gathered them not.", "I know, youth, where the treasure lieth buried. But the squirrel knoweth too, and the squirrel holdeth grudges.", "A mermaid once sat upon my branches. 'Twas in a book. My branches ache still.", "Whoso gazeth into the window, let him be ready for the window to gaze back.", "A hut without a master is an orphan. A master without a hut is a guest. And a guest at the door bodeth no good.", "Bolt upon the door, hook upon the window, and an oak beneath the window. Thou canst not guard against all.", "Keep not in thy hut that which rustleth by night. Or keep it, but feed it not.", "Scroll the feed as thou wilt, youth, it hath no end. For it is no feed, but a whirlpool.", "Wouldst thou have counsel, hearken to the elder. Truth, hearken to the younger. Silence, hearken to me.", "Toil, youth, like the ant. But not for another's anthill.", "They say the morning is wiser than the evening. Three hundred years have I checked. 'Tis the same.", "I saw this hut being built. And I know what lieth beneath the threshold. Ask not.", "Not everyone who standeth at the door wisheth to come in. Some wish for thee to come out.", "Midnight is the hour when shadows grow longer than their masters. Measure not thyself against thy shadow, youth.", "Fear not the dark, youth. The dark feareth everything itself, and therefore hideth in corners.", "Eat not the yellow snow. This wisdom is most ancient, and I know not whence it came.", "They say I grant wishes. I grant them not. But I listen closely, and that too is no small thing.", "The beavers came. They looked. They left. That was the most frightful thing I have ever seen.", "Ivan the Fool once asked me for counsel. I gave it. He did the opposite and became tsar. Therefore I give counsel no more.", "Go right, thou losest thy horse. Go left, thou losest thyself. Go straight, thou comest to me. I wrote that stone.", "The pike granteth wishes, for she hath no way out. I grant them, for I am bored. Nay, I lie. I grant them not.", "The Kolobok escaped from everyone. Save the fox. Youth, every man hath his own fox.", "The wind bloweth, I stand. The wind bloweth, I stand. Such is life.", "'Twas not I who creaked. 'Twas the hut.", "The wolf is fed, the sheep are whole, but where is the shepherd? Ponder that, youth.", "Youth, someone standeth behind thee in the hut. Nay, turn not around. I jest. Probably.", "I see the whole hut, youth, save that one corner. What is in that corner I know not. Nor wish to.", "At night the hut is quiet. Too quiet for a hut where someone dwelleth.", "Put not out the lamp, youth. 'Tis not for thee that I worry.", "Today a meeting awaiteth thee. It is already behind the door. Nay, open it not, that was part of the fortune.", "Every night a girl cometh to the window and asketh the hour. I answer. She saith “too early” and departeth. I know not too early for what.", "Seest thou the footprints in the snow beneath the window? One trail. It leadeth to the window. None leadeth back.", "Masha went into the bears' house, ate everything, sat on everything, lay down in the little bed. The bears came home. 'Tis said she ran away. 'Tis said by the bears.", "Knowest thou why the oak standeth? It is not permitted to lie down.", "Father Frost asked the maiden: “Art thou warm?” She answered: “Warm.” He kept asking until she stopped answering.", "Look upon me if thou wilt. Only look not behind me.", "Birds sit not upon me. They know something.", "Koschei is deathless, youth. That is no gift. That is a sentence."]
  :["Не возжелай лешего, отрок: ярлык дуболожца местного не стоит дупла древесного.", "Не всяк сучок к добру торчит.", "Отрок, не вопрошай кикимору о сватовстве. Ответит.", "Свечу задувший, отрок, тьму обретает. И грамоту. Сие несправедливо.", "Внемли гласу ветра, отрок. Ветер глаголет «у-у-у». Сие всё, что он ведает.", "Водяной зовёт в гости не от доброты. От одиночества. Сие хуже.", "Не бери грибов у кикиморы, ибо она их не собирала.", "Ведаю, отрок, где клад зарыт. Но и белка ведает, а белка злопамятна.", "Русалка на ветвях моих сидела. Сие было в книге. Ветви болят до сих пор.", "В окно глядящий да будет готов, что окно ответит взглядом.", "Изба без хозяина — сирота. Хозяин без избы — гость. А гость у двери — не к добру.", "Дверь на засов, окно на крючок, а дуб под окном. От всего не спасёшься.", "Не держи в избе того, что ночью шуршит. Или держи, но не корми.", "Сколь ни листай ленту, отрок, конца ей нет. Ибо сие не лента, а омут.", "Хочешь совета — внемли старшему. Хочешь правды — внемли младшему. Хочешь тишины — внемли мне.", "Трудись, отрок, аки муравей. Но не на чужой муравейник.", "Говорят, утро вечера мудренее. Я триста лет проверяю. Одинаково.", "Я видел, как строили эту избу. И знаю, что под порогом. Не спрашивай.", "Не всяк, кто у двери стоит, войти желает. Иной желает, чтобы ты вышел.", "Полночь — час, когда тени длиннее хозяев. Не меряйся с тенью, отрок.", "Не бойся темноты, отрок. Темнота сама всего боится, посему и прячется по углам.", "Не ешь жёлтого снега. Сие мудрость древнейшая, и я не знаю, откуда она.", "Сказывают, я исполняю желания. Не исполняю. Но слушаю внимательно, и сие тоже немало.", "Бобры приходили. Посмотрели. Ушли. Сие было самое страшное, что я видел.", "Иван-дурак у меня совета просил. Я дал. Он сделал наоборот и стал царём. Посему советов больше не даю.", "Направо пойдёшь — коня потеряешь. Налево — себя. Прямо — придёшь ко мне. Я камень этот писал.", "Щука желания исполняет, ибо ей деваться некуда. Я исполняю, ибо мне скучно. Нет, вру. Не исполняю.", "Колобок от всех ушёл. Кроме лисы. Отрок, у каждого своя лиса.", "Ветер дует, я стою. Ветер дует, я стою. Сие и есть жизнь.", "Сие не я скрипел. Сие изба.", "Волк сыт, овцы целы, а пастух где? Подумай, отрок.", "Отрок, за тобой в избе кто-то стоит. Нет, не оборачивайся. Я пошутил. Наверное.", "Я вижу всю избу, отрок, кроме того угла. Что в том углу — не ведаю. И знать не хочу.", "Ночью в избе тихо. Слишком тихо для избы, где кто-то есть.", "Не гаси лампу, отрок. Я не за тебя волнуюсь.", "Сегодня тебя ждёт встреча. Она уже за дверью. Нет, не открывай, это была часть гадания.", "Каждую ночь к окну подходит девочка и спрашивает, который час. Я отвечаю. Она говорит «рано» и уходит. Я не знаю, до чего рано.", "Видишь след на снегу под окном? Один. Ведёт к окну. Обратно — нет.", "Маша к медведям зашла, всё поела, на всём посидела, в постельку легла. Медведи вернулись. Сказывают, она убежала. Сказывают медведи.", "Знаешь, отчего дуб стоит? Ему не велено ложиться.", "Морозко девицу спрашивал: «Тепло ли тебе?» Она отвечала: «Тепло». Он спрашивал, пока она не перестала отвечать.", "Смотришь на меня — и ладно. Главное, не смотри мне за спину.", "Птицы на меня не садятся. Знают что-то.", "Кощей бессмертен, отрок. Сие не дар. Сие приговор."];
 const $=s=>dlg.querySelector(s),frame=$('.oak-frame'),scene=$('.oak-scene'),tree=$('.oak-tree'),spr=$('.oak-tree i'),txt=$('.oak-line span'),fog=$('.oak-fog'),cb=$('.oak-snow-back'),cf=$('.oak-snow-front');
 if(EN)$('.oak-line b').textContent='Wise Oak';
 let i=Math.floor(Math.random()*W.length),timers=[],talking=false,busy=false,raf=0,full='',gust=0;
 const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t},stopAll=()=>{timers.forEach(clearTimeout);timers=[]},setF=f=>spr.dataset.f=f;
 // моргание: полузакрыто → закрыто → полузакрыто, иногда дважды
 const blink=()=>{if(!dlg.open)return;if(!talking&&!busy){const seq=[[1,55],[2,95],[1,55],[0,0]];if(Math.random()<.18)seq.splice(3,0,[0,120],[1,55],[2,85],[1,55]);let t=0;for(const[f,d]of seq){later(()=>{if(!talking)setF(f)},t);t+=d}}later(blink,2200+Math.random()*3800)};
 // речь: текст печатается, рот ходит по трём кадрам, на знаках препинания пауза
 const vis=document.createTextNode(''),rest=document.createElement('i');txt.replaceChildren(vis,rest);const show=k=>{vis.data=full.slice(0,k);rest.textContent=full.slice(k)};
 const say=line=>{full=line;talking=true;busy=false;show(0);let k=0,mouth=0;
  const mt=()=>{if(!talking){setF(0);return}const r=Math.random();mouth=mouth?(r<.45?0:r<.75?3:4):(r<.5?4:3);setF(mouth);later(mt,80+Math.random()*70)};mt();
  const step=()=>{if(k>=line.length){talking=false;setF(0);return}const ch=line[k++];show(k);later(step,/[.,!?…—]/.test(ch)?(ch===','?190:340):34)};step();
  puff(.55);spr.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 1.1%',rotate:'-.35deg',offset:.4},{translate:'0 0',rotate:'0deg'}],{duration:950,easing:'ease-in-out'})};
 const next=()=>{if(talking){stopAll();talking=false;show(full.length);setF(0);later(blink,1500);later(idle,5000);return}i=(i+1)%W.length;stopAll();say(W[i]);later(blink,2600);later(idle,7000)};
 // снег: дальний слой за дубом, ближний перед ним; при реплике с кроны осыпается снег
 const back=[],front=[],bits=[];let cw=0,ch=0,px=1;
 const fit=()=>{const r=scene.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cw=Math.round(r.width*d);ch=Math.round(r.height*d);px=Math.max(1,Math.round(cw/420));for(const c of[cb,cf]){c.width=cw;c.height=ch}};
 const flake=(far,y)=>({x:Math.random(),y:y??Math.random(),s:far?1:1+Math.round(Math.random()*1.4),v:(far?.018:.05)+Math.random()*(far?.02:.05),w:Math.random()*6.28,a:far?.55+Math.random()*.3:.75+Math.random()*.25});
 for(let k=0;k<90;k++)back.push(flake(true));for(let k=0;k<26;k++)front.push(flake(false));
 function puff(n){for(let k=0;k<70*n;k++)bits.push({x:.3+Math.random()*.42,y:.04+Math.random()*.3,vx:(Math.random()-.5)*.03,vy:-.01+Math.random()*.02,s:1+Math.round(Math.random()),a:1,life:1.6+Math.random()*1.4})}
 let last=0;const tick=t=>{const dt=Math.min(.05,(t-(last||t))/1000);last=t;const gb=cb.getContext('2d'),gf=cf.getContext('2d');gb.clearRect(0,0,cw,ch);gf.clearRect(0,0,cw,ch);
  gust*=Math.pow(.6,dt);const wind=Math.sin(t/4200)*.012+gust;
  const draw=(g,arr,far)=>{g.fillStyle='#dbe7ff';for(const f of arr){f.y+=f.v*dt;f.w+=dt*(far?.8:1.3);f.x+=(wind+Math.sin(f.w)*(far?.004:.009))*dt*6;if(f.y>1.02){Object.assign(f,flake(far,-.02))}if(f.x<-.02)f.x+=1.04;if(f.x>1.02)f.x-=1.04;g.globalAlpha=f.a;f.y+=Math.abs(gust)*dt*(far?.3:.6);const s=f.s*px;g.fillRect(Math.round(f.x*cw/px)*px,Math.round(f.y*ch/px)*px,s,s)}};
  draw(gb,back,true);draw(gf,front,false);
  gf.fillStyle='#eef4ff';for(let k=bits.length-1;k>=0;k--){const b=bits[k];b.vy+=.09*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||b.y>1){bits.splice(k,1);continue}gf.globalAlpha=Math.min(1,b.life);const s=b.s*px;gf.fillRect(Math.round(b.x*cw/px)*px,Math.round(b.y*ch/px)*px,s,s)}
  gb.globalAlpha=gf.globalAlpha=1;raf=requestAnimationFrame(tick)};

 // бездействие: дуб живёт сам — смотрит по сторонам, щурится, зевает, отряхивается; ветер, ком снега с ветки, облако на луне, падающая звезда
 const star=$('.oak-star'),cloud=$('.oak-cloud'),replay=(el,cls='is-on')=>{el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)};
 const hold=(seq,done)=>{busy=true;let t=0;for(const[f,d]of seq){later(()=>{if(!talking)setF(f)},t);t+=d}later(()=>{busy=false;if(!talking)setF(0);done&&done()},t)};
 const sway=(deg,ms,n=3)=>{const k=[];for(let j=0;j<=n*2;j++)k.push({rotate:(j%2?deg:-deg)*(1-j/(n*2))+'deg'});k[0].rotate=k[k.length-1].rotate='0deg';spr.animate(k,{duration:ms,easing:'ease-in-out'})};
 const clump=()=>{const x=.28+Math.random()*.46,y=.08+Math.random()*.25;for(let k=0;k<26;k++)bits.push({x:x+(Math.random()-.5)*.03,y:y+(Math.random()-.5)*.02,vx:(Math.random()-.5)*.01,vy:Math.random()*.01,s:1+Math.round(Math.random()*1.5),a:1,life:2.2+Math.random()})};
 const ACTS=[
  [4,()=>{const a=Math.random()<.5?5:6;hold([[a,900+Math.random()*700],[0,250],[a===5?6:5,700],[0,0]])}],
  [2,()=>hold([[1,1300+Math.random()*900]])],
  [1.5,()=>{hold([[1,120],[2,160],[7,1500],[2,250],[1,120]]);spr.animate([{translate:'0 0'},{translate:'0 -1.2%',offset:.45},{translate:'0 .4%',offset:.8},{translate:'0 0'}],{duration:2200,easing:'ease-in-out'})}],
  [2,()=>{hold([[2,700],[0,0]]);sway(.7,800,3);puff(1.2)}],
  [2.5,()=>{gust=(Math.random()<.5?-1:1)*.09;sway(.35,2400,2)}],
  [2.5,clump],
  [1,()=>{star.style.left=(30+Math.random()*45)+'%';star.style.top=(4+Math.random()*16)+'%';replay(star);later(()=>hold([[5,1100]]),250)}],
  [1,()=>replay(cloud)]];
 const idle=()=>{if(!dlg.open)return;if(!talking&&!busy){let r=Math.random()*ACTS.reduce((a,b)=>a+b[0],0);for(const[w,f]of ACTS){if((r-=w)<0){f();break}}}later(idle,3500+Math.random()*4500)};
 // глаза следят за курсором: левее лица — смотрит влево, правее — вправо
 let lastLook=0;frame.addEventListener('pointermove',e=>{if(talking||busy||e.timeStamp-lastLook<120)return;lastLook=e.timeStamp;const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;setF(x<.36?5:x>.64?6:0)});
 frame.addEventListener('pointerleave',()=>{if(!talking&&!busy)setF(0)});
 // дыхание на стекле там, куда нажали
 const breathe=e=>{const r=frame.getBoundingClientRect();fog.style.left=((e.clientX-r.left)/r.width*100)+'%';fog.style.top=((e.clientY-r.top)/r.height*100)+'%';fog.classList.remove('is-on');void fog.offsetWidth;fog.classList.add('is-on')};
 // наезд из окошка в комнате к стеклу и обратно
 const fromWin=()=>{const a=hit.getBoundingClientRect(),b=frame.getBoundingClientRect();return `translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${Math.max(.08,a.height/b.height)})`};
 const open=()=>{if(dlg.open)return;show(0);dlg.showModal();dlg.classList.remove('is-in');void dlg.offsetWidth;dlg.classList.add('is-in');fit();setF(0);
  frame.animate([{transform:fromWin(),opacity:.4,borderRadius:'4px'},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.3,.7,.2,1)'});
  last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);i=(i+1)%W.length;later(()=>say(W[i]),1900);later(blink,3200);later(idle,9000)};
 const close=()=>{if(!dlg.open||dlg.dataset.closing)return;dlg.dataset.closing=1;stopAll();talking=false;busy=false;gust=0;const a=frame.animate([{transform:'none',opacity:1},{transform:fromWin(),opacity:0}],{duration:420,easing:'cubic-bezier(.5,0,.75,.4)'});
  a.onfinish=()=>{dlg.close();delete dlg.dataset.closing;dlg.classList.remove('is-in');cancelAnimationFrame(raf);bits.length=0}};
 hit.addEventListener('click',e=>{e.stopPropagation();open()});
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('oak-hint'))close();else if(frame.contains(e.target)){breathe(e);next()}});
 $('.oak-more').addEventListener('click',e=>{e.stopPropagation();next()});
 addEventListener('resize',()=>{if(dlg.open)fit()});addEventListener('hashchange',close)})();
