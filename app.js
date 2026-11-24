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
function renderComments(comments){const list=$('#comment-list');list.replaceChildren();$('#comment-count').textContent=comments.length;if(!comments.length)list.append(el('p','Пока нет комментариев.','empty'));for(const c of comments){const row=el('article','','comment'),body=el('div');row.append(el('span',c.name.slice(0,1).toUpperCase(),'comment-icon'));const head=el('div');head.append(el('b',c.name),el('small',' '+date(c.created_at)));body.append(head,el('p',c.body));row.append(body);list.append(row)}}
function renderPosts(posts){
 for(const selector of ['#published-posts','#blog-posts']){const list=$(selector);if(!list)continue;list.replaceChildren();if(!posts.length)list.append(el('p','Пока нет публикаций.','empty panel-body'));for(const post of posts){const row=el('article','','published-post blog-preview');const title=el('h3',post.title),link=el('a','Читать запись');link.href='#post/'+post.id;row.append(el('small',date(post.created_at)),title,el('p',post.body.length>220?post.body.slice(0,220)+'…':post.body),link);list.append(row)}}
}
async function refreshPublic(){const results=await Promise.allSettled([api('/comments'),api('/posts')]);if(results[0].status==='fulfilled')renderComments(results[0].value.comments);else showError($('#comment-status'),results[0].reason);if(results[1].status==='fulfilled')renderPosts(results[1].value.posts);else{for(const selector of ['#published-posts','#blog-posts'])$(selector).replaceChildren(el('p',results[1].reason.message,'empty panel-body'))}}
$('#message').addEventListener('input',()=>$('#send').disabled=busy||!$('#message').value.trim());
// Кривотолки свёрнуты в одно поле: имя и кнопка появляются, когда человек начал писать.
{const f=$('#comment-form'),m=$('#message'),sync=()=>f.classList.toggle('is-open',document.activeElement===m||!!m.value.trim()||f.contains(document.activeElement)&&document.activeElement!==document.body);m.addEventListener('focus',sync);m.addEventListener('input',sync);f.addEventListener('focusout',()=>setTimeout(sync,0));f.addEventListener('reset',()=>setTimeout(sync,0));sync()}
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
function route(){
 const hash=location.hash.slice(1),postMatch=hash.match(/^post\/([a-f0-9-]{36})$/),appMatch=hash.match(/^app\/([a-z0-9-]+)$/);let screen=postMatch?'article':appMatch?'app':Object.hasOwn(sectionTitles,hash)?hash:'profile';const previous=currentArticle;currentArticle=postMatch?postMatch[1]:null;
 document.querySelectorAll('[data-screen]').forEach(element=>element.hidden=element.dataset.screen!==screen);document.body.classList.toggle('inner-page',screen!=='profile');document.documentElement.classList.toggle('snap',screen==='profile');document.title=(sectionTitles[screen]||'Запись')+' · Zakhar Garmash';document.querySelectorAll('nav a').forEach(a=>{const selected=a.hash==='#'+(screen==='article'?'blog':screen==='app'?'projects':screen);a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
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
document.querySelectorAll('#name,#article-name').forEach(input=>input.placeholder=anonName);$('#anon-name').textContent=anonName;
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
(()=>{let seen=false;try{seen=!!localStorage.getItem('spm-visit');localStorage.setItem('spm-visit','1')}catch{seen=true}if(seen||new URLSearchParams(location.search).has('preview'))return;const box=$('#visit-ach');setTimeout(()=>{box.hidden=false;requestAnimationFrame(()=>box.classList.add('is-on'))},1200);setTimeout(()=>{box.classList.remove('is-on');setTimeout(()=>box.hidden=true,400)},7200)})();
// Подсветка текущего раздела в верхней полосе.
function syncTopNav(){const key=(location.hash.replace('#','')||'profile').split('/')[0];const map={article:'blog',app:'projects'};const cur=map[key]||key;document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('is-on',a.dataset.nav===cur||(cur!=='projects'&&cur!=='blog'&&cur!=='gallery'&&a.dataset.nav==='profile')))}
addEventListener('hashchange',syncTopNav);syncTopNav();

// Кривотолки начинаются на втором экране: открыл сайт — видишь профиль и витрину, без нагромождения.


// Гость. Приходит один раз за заход: в первые 30 секунд, уходит не позже чем через минуту.
// Стучит каждый раз по-разному. Не подошёл к глазку — он так и не узнает.
// Гости. Какие приходят и в каком порядке — в управлении («Гости»). Можно без ожидания: тогда гость сразу у двери.
const SPM_GUESTS=[{key:'long',name:'Длинный',sheet:'assets/peep-long-anim-e30a521fc8.png',frames:165,loop:35,clips:{intro:[0,35],idle0:[35,55],talk0:[55,63],close:[63,71],idleC:[71,87],talkC:[87,95],grow:[95,103],idleH:[103,119],talkH:[119,127],leave:[127,139],leaveC:[139,152],leaveH:[152,163],idleF:[163,164],idleS:[164,165]},talk:'long'},{key:'cloak',name:'Гардеробщица',sheet:'assets/peep-cloak-anim-aabc087eb2.png',frames:142,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],idle1:[70,86],talk1:[86,94],idle2:[94,106],talk2:[106,114],leave:[114,127],leave2:[127,140],idleF:[140,141],idleS:[141,142]},talk:'cloak'},{key:'post',name:'Почтальон',sheet:'assets/peep-post-anim-14f25002cd.png',frames:141,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],idle1:[70,90],talk1:[90,98],idle2:[98,106],talk2:[106,114],leave:[114,127],leaveB:[127,139],idleF:[139,140],idleS:[140,141]},talk:'post'},{key:'listener',name:'Слушатель',sheet:'assets/peep-listener-anim-813239a070.png',frames:141,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],turn:[70,74],idle1:[74,94],talk1:[94,102],idle2:[102,118],talk2:[118,126],leave:[126,139],idleF:[139,140],idleS:[140,141]},talk:'listener'},{key:'quartal',name:'Квартальный',sheet:'assets/peep-quartal-anim-ca4acb8d9b.png',frames:169,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],look:[70,80],idleL:[80,96],talkL:[96,104],idle1:[104,124],talk1:[124,132],idle2:[132,140],talk2:[140,148],leave:[148,161],vanish:[161,167],idleF:[167,168],idleS:[168,169]},talk:'quartal'},{key:'salesman',name:'Коммивояжёр',sheet:'assets/peep-salesman-anim-f01591aeeb.png',frames:140,loop:44,clips:{intro:[0,44],idle0:[44,64],talk0:[64,72],idle1:[72,88],talk1:[88,96],idle2:[96,104],talk2:[104,112],leave:[112,125],leave2:[125,138],idleF:[138,139],idleS:[139,140]},talk:'salesman'},{key:'tall',name:'Высокий',sheet:'assets/peep-tall-anim-d8e4044a71.png',frames:115,loop:24,clips:{intro:[0,24],idleF:[24,40],talkF:[40,48],lower:[48,62],idleU:[62,82],talkU:[82,90],leave:[90,102],leaveU:[102,114],idleS:[114,115]},talk:'tall'},{key:'guide',name:'Экскурсовод',sheet:'assets/peep-guide-anim-ee0f6f47d2.png',frames:147,loop:42,clips:{intro:[0,42],idle0:[42,62],talk0:[62,70],turnG:[70,75],idleG:[75,87],talkG:[87,95],idle1:[95,111],talk1:[111,119],leave:[119,132],leave1:[132,145],idleF:[145,146],idleS:[146,147]},talk:'guide'},{key:'jug',name:'Бледный',sheet:'assets/peep-jug-anim-56293515b1.png',frames:105,loop:54,clips:{intro:[0,54],idleF:[54,78],talkF:[78,86],idleT:[86,90],leave:[90,104],idleS:[104,105]},talk:'jug'},{key:'qu',name:'Ку',sheet:'assets/peep-qu-anim-9fc3d3f5e4.png',frames:162,loop:42,clips:{intro:[0,42],tap:[42,64],idle0:[64,80],talk0:[80,88],press:[88,94],idle1:[94,106],talk1:[106,114],tap1:[114,132],leave:[132,146],leave1:[146,160],idleF:[160,161],idleS:[161,162]},talk:'qu'},{key:'uriel',name:'Урил',sheet:'assets/peep-uriel-anim-9d85577181.png',frames:172,loop:50,clips:{intro:[0,60],idle0:[60,80],talk0:[80,88],crack:[88,101],idle1:[101,121],talk1:[121,129],open:[129,132],idle2:[132,152],talk2:[152,160],leave:[160,170],idleF:[170,171],idleS:[171,172]},talk:'uriel'},{key:'lich',name:'Лич',sheet:'assets/peep-lich-anim-85d4c59ec4.png',frames:114,loop:42,clips:{intro:[0,42],idle0:[42,58],talk0:[58,66],idle1:[66,78],talk1:[78,86],leave:[86,99],leave1:[99,112],idleF:[112,113],idleS:[113,114]},talk:'lich'},{key:'curly',name:'Керли',sheet:'assets/peep-curly-anim-0c0ecee29b.png',frames:117,loop:45,clips:{intro:[0,45],struggle:[45,61],idle0:[61,79],talk0:[79,89],blink:[89,98],leave:[98,115],idleF:[115,116],idleS:[116,117]},talk:'curly'},{key:'coin',name:'Монетчик',sheet:'assets/peep-coin-anim-bee70e2728.png',frames:130,loop:61,clips:{intro:[0,36],idleF:[36,60],turn:[60,61],idleS:[61,85],talkS:[85,93],flip:[93,117],leave:[117,130]},talk:'coin'},{key:'mama',name:'Мама',sheet:'assets/peep-mama-anim-06341e8a1a.png',frames:159,loop:32,clips:{intro:[0,32],idle0:[32,52],talk0:[52,60],idle1:[60,80],talk1:[80,88],idle2:[88,108],talk2:[108,116],idle3:[116,136],talk3:[136,144],leave:[144,157],idleF:[157,158],idleS:[158,159]},talk:'mama'},{key:'krol',name:'Крол',sheet:'assets/peep-krol-anim-8a8f28b4ac.png',frames:114,loop:56,clips:{intro:[0,36],idleF:[36,52],turn:[52,56],idleS:[56,80],talkS:[80,88],leave:[88,100],hop:[100,114]},talk:'krol'}];window.SPM_GUEST_LIST=SPM_GUESTS.map(g=>({key:g.key,name:g.name}));
// Разговоры через глазок: шаг → реплика гостя и ответы. «act» — что делает гость, «go» — следующий шаг, «leave» — уходит.
const TALKS={qu:{pose:'0',start:{pre:'tap',say:'Вы — последние?',choices:[{text:'Последние кто?',say:[{t:'Люди. Мы пришли посмотреть, как вы выглядели.',pause:700},{act:'press',pose:'1'},{t:'Мы тоже когда-то были вами.',pause:1200}],leave:'leave1'},{text:'Нет',say:[{t:'Хорошо. Значит, ещё есть кого спасать.',pause:600},{act:'tap1'},{t:'Или кого доделать.',pause:1200}],leave:true}]}},
uriel:{pose:'0',start:{say:'Вы бы впустили ангела?',choices:[{text:'Ангелов не бывает',say:[{t:'Поэтому мы и стучим, а не входим.',pause:500},{act:'crack',pose:'1'},{t:'Проверка окончена. За вами не придут.',pause:700},{act:'open',pose:'2',pause:1000}],leave:true},{text:'Смотря какого',say:'Того, у кого нет лица.',go:'perm'}]},
 perm:{choices:[{text:'…',say:[{act:'open',pose:'2'},{t:'Мне не нужно разрешение. Я проверял, ответите ли вы.',fx:'lamp',pause:1100}],leave:true}]}},
curly:{pose:'0',start:{pre:'struggle',say:'Ты не видел капитана?',choices:[{text:'Нет',say:[{t:'Он сказал, что мы все уже мертвы.',pause:1000},{t:'Я тоже ему не поверила.',pause:1100}],leave:true},{text:'Какого капитана?',say:[{act:'blink'},{t:'Нашего. Того, кто увёл корабль в никуда.',pause:700},{t:'Ты здесь тоже по его вине.',fx:'lamp',pause:1100}],leave:true}]}},
lich:{pose:'0',start:{say:'Ты напоминаешь мне одного парня… с собакой.',choices:[{text:'…',say:[{t:'Он храбро сражался.',pause:800},{t:'Очень храбро.',pause:700}],go:'mem'},{text:'Да мне-то какая разница',say:[{pose:'1',pause:900},{t:'Какая разница?',pause:600},{t:'На единственного, кто мог спасти ваш мир?',pause:1400},{t:'Нет. Ты не он.',pose:'0',pause:700},{t:'Просто показалось.',pause:1100}],leave:true}]},
 mem:{choices:[{text:'…',say:[{t:'Я оставлю тебя в живых.',pause:600},{t:'В память о нём.',pause:1200}],leave:true}]}},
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
 async function walk(from,to,o0,o1,steps=6,ms=2400){const n=steps*6;for(let i=0;i<=n;i++){const s=Math.floor(i/6),k=(i%6)/6;const p=Math.min(steps,s+Math.min(1,k*1.8));pos(from+(to-from)*p/steps,1);await wait(ms/n)}if(o1===0)pos(to,0)}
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
// Демо: разговор с Килькой. Хорошо поговорил — грамота «Рыбий любимец».
(()=>{const box=document.querySelector('#kilka-demo');if(!box)return;
 const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en',L=(ru,en)=>EN?en:ru;
 const cv=box.querySelector('#demo-canvas'),ctx=cv.getContext('2d'),line=box.querySelector('#demo-line'),choices=box.querySelector('#demo-choices'),lead=box.querySelector('#demo-lead');
 box.querySelector('#demo-title').textContent=L('Демо · Поговори с Килькой','Demo · Talk to the Sprat');
 const sheet=new Image();sheet.src='assets/peep-kilka-anim-10abd45172.png';ctx.imageSmoothingEnabled=false;
 const CL={intro:[0,36],idleF:[36,52],turn:[52,56],idleS:[56,80],talkS:[80,90],leave:[90,104]};
 let f=36,clip=[36,52,true],onEnd=null;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=()=>{if(sheet.complete&&sheet.naturalWidth){ctx.clearRect(0,0,112,112);ctx.drawImage(sheet,f*112,0,112,112,0,0,112,112)}};
 setInterval(()=>{const [a,b,loop]=clip;if(f<b-1)f++;else if(loop)f=a;else if(onEnd){const cb=onEnd;onEnd=null;cb()}draw()},125);sheet.onload=draw;
 const play=(n,loop)=>new Promise(done=>{const c=CL[n];clip=[c[0],c[1],loop];f=c[0];if(loop)done();else onEnd=done});
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 // Реплики: [рус, англ]. Очки: насколько ответ ей по душе.
 const T={
  n1:{say:[['…','…'],['Ну. Чего тебе?','Well. What do you want?']],ch:[
   {t:['Ты… килька?','Are you… a sprat?'],p:1,r:[['Верно. Килька. Спасибо, что не начал с «как такое возможно».','Correct. A sprat. Thanks for not starting with “how is that possible”.']]},
   {t:['Как такое возможно?','How is that possible?'],p:-1,r:[['Никак. Бухай меньше.','It isn’t. Drink less.']]},
   {t:['Ты пахнешь морем','You smell of the sea'],p:0,r:[['Я пахну томатом. Море было давно.','I smell of tomato. The sea was a long time ago.']]}],go:'n2'},
  n2:{say:[['Меня посадили в демку. Говорят, тут показывают, на что способен хозяин.','They put me in a demo. Apparently it shows what the owner can do.']],ch:[
   {t:['И на что он способен?','And what can he do?'],p:1,r:[['На всё. Но очень плохо. Зато дёшево.','Everything. Badly. But cheap.']]},
   {t:['Скучно тут у тебя','It’s boring here'],p:-1,r:[['Скучно — это в банке. Тут хотя бы окно.','Boring is inside a tin. Here at least there’s a window.']]},
   {t:['А ты на что способна?','And what can you do?'],p:1,r:[['Плавать. Раньше. Сейчас — лежать в томате с достоинством.','Swim. Used to. Now I lie in tomato with dignity.']]}],go:'n3'},
  n3:{say:[['Знаешь, почему мне нет места среди людей?','Do you know why there’s no place for me among people?']],ch:[
   {t:['Потому что ты рыба','Because you’re a fish'],p:0,r:[['Это вторая причина.','That’s the second reason.']]},
   {t:['Почему?','Why?'],p:1,r:[['Люди всё время спрашивают «почему». А я просто килька.','People always ask “why”. I’m just a sprat.']]},
   {t:['Есть. Садись рядом','There is. Sit with me'],p:2,r:[['…','…'],['Мне никто раньше не предлагал сесть. Я посижу. Мысленно.','Nobody ever offered me a seat. I’ll sit. In spirit.']]}],go:'n4'},
  n4:{say:[['Вопрос. Только честно.','A question. Be honest.'],['Какая банка лучше: с ключом или без?','Which tin is better: with a key or without?']],ch:[
   {t:['С ключом','With a key'],p:1,r:[['Правильно. Без ключа — это не банка, это тюрьма.','Right. Without a key it’s not a tin, it’s a prison.']]},
   {t:['Без ключа','Without'],p:-1,r:[['Ты из тех, кто открывает ножом. Я таких помню.','You’re one of those who open it with a knife. I remember your kind.']]},
   {t:['Я тебя не съем','I won’t eat you'],p:2,r:[['Это самое доброе, что мне говорили в этом году.','That’s the kindest thing anyone said to me this year.']]}],go:'n5'},
  n5:{say:[['Хозяин иногда заходит. Сидим. Молчим.','The owner drops by sometimes. We sit. We’re silent.'],['Как думаешь, о чём молчит килька?','What do you think a sprat is silent about?']],ch:[
   {t:['О море','The sea'],p:1,r:[['О море. И о том, что надо было сворачивать направо.','The sea. And that I should have turned right.']]},
   {t:['О томате','Tomato'],p:0,r:[['Томат — не тема. Томат — обстоятельство.','Tomato isn’t a topic. Tomato is a circumstance.']]},
   {t:['…','…'],p:1,r:[['Да. Именно об этом.','Yes. Exactly that.']]}],go:'n6'},
  n6:{say:[['Меня звали стоять за дверью. Стучать, пугать.','They wanted me behind the door. Knocking, scaring.'],['Но я не люблю пугать. Люблю, когда сами пугаются.','But I don’t like scaring. I like it when people scare themselves.']],ch:[
   {t:['Ты страшная','You’re scary'],p:-1,r:[['Спасибо. Но это было лишнее.','Thanks. But that was unnecessary.']]},
   {t:['Ты милая','You’re cute'],p:1,r:[['Тише. Шпроты услышат.','Quiet. The sprats in oil will hear.']]},
   {t:['Ты лучшая в избе','You’re the best in the hut'],p:2,r:[['Крол бы поспорил. Но Крол ничего не понял.','Krol would argue. But Krol didn’t get it.']]}],go:'n7'},
  n7:{say:[['Последний вопрос. Если бы ты был рыбой — какой?','Last question. If you were a fish — which one?']],ch:[
   {t:['Килькой','A sprat'],p:2,r:[['Нас мало. Но мы в томате.','There are few of us. But we’re in tomato.']]},
   {t:['Акулой','A shark'],p:-1,r:[['Все хотят быть акулой. Поэтому их и ловят.','Everyone wants to be a shark. That’s why they get caught.']]},
   {t:['Я был бы банкой','I’d be a tin'],p:1,r:[['Банкой… Чтобы кого-то хранить. Хм.','A tin… To keep someone safe. Hm.']]}],go:'end'}};
 let score=0,busy=false;
 const show=t=>{line.hidden=!t;line.textContent=t||''};
 // Реплика печатается, потом ждёт нажатия «Дальше» (кроме последней перед выбором ответа)
 let skip=null;line.addEventListener('click',()=>skip?.());
 async function say(text,hold=true){play('talkS',true);let fast=false;skip=()=>fast=true;
  if(reduce)show(text);else for(let i=1;i<=text.length;i++){if(fast){show(text);break}show(text.slice(0,i));await wait(/[.,!?…]/.test(text[i-1])?260:55)}
  skip=null;play('idleS',true);if(!hold)return;
  await new Promise(go=>{const done=()=>{skip=null;go()};skip=done;buttons([[L('Дальше ▸','Next ▸'),done]])});choices.replaceChildren()}
 const buttons=list=>{choices.replaceChildren();for(const [label,fn] of list){const b=document.createElement('button');b.type='button';b.className='primary peep-choice';b.textContent=label;b.onclick=()=>{if(busy&&!b.dataset.next)return;fn()};if(/▸/.test(label))b.dataset.next='1';choices.append(b)}};
 async function node(k){busy=true;choices.replaceChildren();const n=T[k];for(const [i,s] of n.say.entries())await say(L(...s),i<n.say.length-1);busy=false;
  buttons(n.ch.map(c=>[L(...c.t),async()=>{busy=true;choices.replaceChildren();score+=c.p;for(const s of c.r)await say(L(...s));c.go=n.go;n.go==='end'?finish():node(n.go)}]))}
 function grant(){let had=false;try{had=localStorage.getItem('spm-ach-fish')==='1';localStorage.setItem('spm-ach-fish','1')}catch{}
  const a=document.querySelector('#visit-ach');if(!a)return;const s=a.querySelector('span');s.innerHTML='';const sm=document.createElement('small'),b=document.createElement('b'),em=document.createElement('em');
  sm.textContent=L('Грамота пожалована','Achievement unlocked');b.textContent=L('Рыбий любимец','Fish’s Favourite');em.textContent=had?L('Килька снова тебе рада','The sprat is happy to see you again'):L('Килька тебя запомнила','The sprat will remember you');s.append(sm,b,em);
  a.hidden=false;requestAnimationFrame(()=>a.classList.add('is-on'));setTimeout(()=>{a.classList.remove('is-on');setTimeout(()=>a.hidden=true,400)},6500)}
 async function finish(){busy=true;
  if(score>=7){await say(L('Знаешь… ты нормальный. Для человека.','You know… you’re alright. For a human.'));await say(L('Держи. Это от всей банки.','Here. This is from the whole tin.'));grant();window.__spmQuiet=false;buttons([[L('Поговорить ещё раз','Talk again'),restart]])}
  else{await say(score>=3?L('Ну, бывало и хуже. Бухай меньше.','Well, I’ve had worse. Drink less.'):L('Мне нет места среди людей. Особенно рядом с тобой.','There’s no place for me among people. Especially next to you.'));await play('leave',false);show('');lead.textContent=L('Килька ушла. Может, в другой раз ответишь ей теплее.','The sprat left. Maybe next time be a little warmer.');window.__spmQuiet=false;buttons([[L('Позвать обратно','Call her back'),restart]])}
  busy=false}
 async function restart(){score=0;choices.replaceChildren();show('');lead.textContent=L('Ответь Кильке так, чтобы она тебя запомнила. Минуты на три.','Answer the sprat so she remembers you. About three minutes.');await play('intro',false);play('idleF',true);start()}
 function start(){window.__spmQuiet=false;buttons([[L('Заговорить','Say hello'),async()=>{window.__spmQuiet=true;busy=true;choices.replaceChildren();await play('turn',false);play('idleS',true);node('n1')}]])}
 lead.textContent=L('Ответь Кильке так, чтобы она тебя запомнила. Минуты на три.','Answer the sprat so she remembers you. About three minutes.');start()})();

// Два экрана на главной: первый занимает ровно окно, колесо и свайп перелистывают к демо и обратно
{const one=()=>document.querySelector('.screen-one'),demo=()=>document.querySelector('#kilka-demo');
 const hdr=()=>{const o=one();if(o)document.documentElement.style.setProperty('--hdr',(o.getBoundingClientRect().top+scrollY)+'px')};addEventListener('resize',hdr);addEventListener('load',hdr);hdr();
 const smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches;let lock=0;
 const page=dir=>{const html=document.documentElement,d=demo();if(!html.classList.contains('snap')||innerWidth<=760||!d||document.querySelector('dialog[open]'))return false;
  if(performance.now()<lock)return true;const y=scrollY,top=d.getBoundingClientRect().top+y,vh=innerHeight;
  const end=Math.max(0,top-vh);let to=null;if(dir>0){if(y>=end-2&&y<top-2)to=top;else if(y<end-2&&y+140>end)to=end}else if(y>end+2&&y<=top+2)to=end;
  if(to===null)return false;lock=performance.now()+700;scrollTo({top:to,behavior:smooth?'smooth':'auto'});return true};
 addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<4||e.ctrlKey)return;if(page(Math.sign(e.deltaY)))e.preventDefault()},{passive:false});
 let ty=null;addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
 addEventListener('touchmove',e=>{if(ty===null)return;const dy=ty-e.touches[0].clientY;if(Math.abs(dy)>30){if(page(Math.sign(dy)))e.preventDefault();ty=null}},{passive:false});
 addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;const k={PageDown:1,ArrowDown:1,' ':1,PageUp:-1,ArrowUp:-1}[e.key];if(k&&page(e.shiftKey&&e.key===' '?-1:k))e.preventDefault()})}
