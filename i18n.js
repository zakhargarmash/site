// Язык видимой части сайта. Управление сайтом всегда на русском.
// Порядок выбора: ?lang=… → выбор посетителя → язык браузера.
const SITE_LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');let saved='';try{saved=localStorage.getItem('spm-lang')||''}catch{}
 const pick=q==='en'||q==='ru'?q:saved==='en'||saved==='ru'?saved:((navigator.languages||[navigator.language||'']).some(l=>/^(ru|uk|be|kk)/i.test(l))?'ru':'en');
 if(q===pick){try{localStorage.setItem('spm-lang',pick)}catch{}}return pick})();
document.documentElement.lang=SITE_LANG;
const EN={
'К содержимому':'Skip to content','Разделы сайта':'Site sections','Профиль':'Profile','Витрина':'Apps','Блог':'Blog','Поддержка':'Support','Соцсети':'Social links','Почта':'Email',
'Фото автора':'Author photo','Другие имена пользователя':'Other names','Другие имена пользователя:':'Other names:','Уровень':'Level','VAC-банов: 0 · Релизов: скоро':'VAC bans: 0 · Releases: soon',
'Витрина приложений':'App Showcase','Друзья':'Friends','Узнать о релизе первым':'Be first to hear about releases','Новости в Telegram':'News on Telegram','Приостановить фон':'Pause background','Включить фон':'Play background',
'Комментарии':'Comments','Имя (можно не писать)':'Name (optional)','Аноним':'Anonymous','Комментарий':'Comment','Напишите что-нибудь на стене…':'Write something on the wall…','Без имени вы будете':'Without a name you will be','Отправить':'Post',
'Пока нет комментариев.':'No comments yet.','Отправка…':'Sending…','Комментарий отправлен на модерацию.':'Comment sent for moderation.','Ошибка сервера. Попробуйте позже.':'Server error. Please try again later.',
'Сейчас в игре':'Currently In-Game','Сейчас в сети':'Currently Online','Сейчас не в сети':'Currently Offline',
'← На главную':'← Back to profile','Мои проекты':'My projects','Приложения, игры и то, что пока не помещается ни в одну категорию.':'Apps, games and things that don’t fit any category yet.',
'Категории проектов':'Project categories','Все проекты':'All projects','Приложения':'Apps','Игры':'Games','Витрина проектов':'Project showcase','Делаю приложения, которые напоминают, пугают, учат и копят.':'I make apps that remind, scare, teach and save.',
'СТАТУСЫ ПРОЕКТОВ':'PROJECT STATUSES','Концепт':'Concept','В разработке':'In development','Доступно':'Available','Скоро в Google Play':'Coming to Google Play','Дневник разработки':'Dev diary','Основная навигация':'Main navigation',
'Разработка, обновления и мысли между делом.':'Development, updates and thoughts in between.','Последние записи':'Latest posts','Загрузка публикаций…':'Loading posts…','Пока нет публикаций.':'No posts yet.','О блоге':'About the blog',
'Дневник разработки Zakhar Garmash.':'Zakhar Garmash’s dev diary.','Здесь появляются опубликованные автором записи.':'Published posts appear here.','Посмотреть проекты':'See projects','Все записи':'All posts','Загрузка записи…':'Loading post…',
'Читать запись':'Read post','Запись недоступна':'Post unavailable','Запись':'Post','Запись не найдена или снята с публикации.':'Post not found or unpublished.','Запись не найдена.':'Post not found.',
'Напишите что-нибудь…':'Write something…','После отправки комментарий проходит модерацию.':'Comments are moderated before they appear.','Автор':'Author','Приложения, игры и щитпостинг.':'Apps, games and shitposting.',
'Сообщить о проблеме, задать вопрос или просто написать.':'Report a problem, ask a question or just say hi.','Написать автору':'Write to the author','Тема':'Topic','Проблема с приложением':'Problem with an app','Проблема с сайтом':'Problem with the website',
'Вопрос или предложение':'Question or suggestion','Проект':'Project','Сайт Zakhar Garmash':'Zakhar Garmash website','Помнишь?':'Remember?','Другой проект':'Another project','Контакт для ответа (необязательно)':'Contact for a reply (optional)',
'Почта или Telegram':'Email or Telegram','Сообщение':'Message','Что случилось? Как повторить проблему?':'What happened? How can I reproduce it?','Сообщение увидит только администратор.':'Only the admin will see your message.',
'Отправить сообщение':'Send message','Сообщение отправлено':'Message sent','Сообщение сохранено. Автор увидит его в разделе поддержки.':'Message saved. The author will see it in support.','Частые вопросы':'FAQ',
'Где скачать приложения?':'Where can I download the apps?','Ссылки на опубликованные версии появятся в разделе «Мои проекты», когда автор добавит их.':'Download links will appear in “My projects” once they are published.',
'Почему комментарий не появился?':'Why didn’t my comment appear?','Комментарии появляются на сайте после проверки администратором.':'Comments appear after the admin approves them.','Контакты':'Contacts',
'Прямой контакт автора пока не добавлен. Можно воспользоваться формой.':'Use the form or any of the social links.','Без обратного контакта автор сможет прочитать сообщение, но не сможет ответить.':'Without a contact the author can read your message but can’t reply.',
'Для сообщения об ошибке':'When reporting a bug','Название проекта':'Project name','Модель устройства и версия ОС':'Device model and OS version','Что произошло':'What happened','Как повторить':'How to reproduce',
'Связаться':'Contact','© 2026 Zakhar Garmash. Все права защищены. Гости — сами по себе.':'© 2026 Zakhar Garmash. All rights reserved. Guests are on their own.',
'Достижение получено':'Achievement unlocked','Зашёл на этот сайт':'Visited this website','Ты первый за месяц':'First one this month',
'Открыть →':'Open →','Открыть проект':'Open project','Приложение':'App','Игра':'Game','Понятно':'Got it','МОИ ПРОЕКТЫ':'MY PROJECTS',
'Карточка из дизайн-макета. Ссылки на релиз и материалы автор пока не добавил.':'Release links and materials are not added yet.','Краткое описание':'Short description',
'Не удалось загрузить настройки сайта. Обновите страницу.':'Couldn’t load the site. Please refresh the page.','Сервер вернул неожиданный ответ.':'The server returned an unexpected response.','Запрос не выполнен.':'Request failed.',
'Слишком много попыток. Попробуйте позже.':'Too many attempts. Please try again later.','Некорректный запрос.':'Invalid request.','Контакт слишком длинный.':'Contact is too long.','Слишком большой запрос.':'Request is too large.',
'Запрос должен быть отправлен с этого сайта.':'The request must come from this website.','Не найдено.':'Not found.','Проверьте длину текста.':'Please check the text length.',
// окна проектов
'Причал':'Prichal','Дальше':'Dalshe','Закрыть окно проекта':'Close project window','ЭКРАННОЕ ВРЕМЯ · ANDROID 8+':'SCREEN TIME · ANDROID 8+','Берег.':'Shore.','Знакомо?':'Sound familiar?',
'Лимиты на приложения, сайты, Reels и Shorts. Фокус-режим и честная статистика —':'Limits for apps, sites, Reels and Shorts. Focus mode and honest stats —','спокойно, но твёрдо':'calm, but firm',
'скоро в':'coming to','Другие магазины':'Other stores','скоро':'soon','Скачать APK':'Download APK','Главный экран Причала':'Prichal home screen','Экран «Итоги»':'Summary screen','Экран «Фокус»':'Focus screen',
'АНГЛИЙСКИЙ · ANDROID 8+':'ENGLISH · ANDROID 8+','Английский по методу,':'English vocabulary,','проверенному исследованиями.':'the research-backed way.',
'Каждое слово проходит три шага: узнал, вспомнил, применил. Повторы приходят ровно тогда, когда слово начинает забываться. 10 000 слов, фразовые глаголы и грамматика —':'Every word goes through three steps: learn, recall, use. Reviews arrive right when a word starts to fade. 10,000 words, phrasal verbs and grammar —',
'и всё работает без интернета':'and it all works offline','слово':'word','перевод':'translation','хотя':'хотя','Экран «Что учим»':'“What to learn” screen','Главный экран Дальше':'Dalshe home screen','Карточка с проверенным ответом':'Card with a checked answer'
};
function tr(text){if(SITE_LANG!=='en'||!text)return text;const key=text.trim();if(EN[key]!==undefined)return text.replace(key,EN[key]);const anon=key.match(/^Аноним(\d{4})$/);if(anon)return text.replace(key,'Anonymous'+anon[1]);const open=key.match(/^Открыть «(.+)»$/);if(open)return 'Open “'+open[1]+'”';return text}
function translateTree(root){if(SITE_LANG!=='en')return;const skip=n=>n.closest?.('#admin-dialog,[data-no-i18n]');
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
 for(const t of texts){if(skip(t.parentElement))continue;const v=tr(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v}
 const els=root.querySelectorAll?[root,...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')]:[];
 for(const el of els){if(!el.getAttribute||skip(el))continue;for(const a of ['placeholder','aria-label','alt','title']){const v=el.getAttribute(a);if(v){const n=tr(v);if(n!==v)el.setAttribute(a,n)}}}}
if(SITE_LANG==='en'){const run=()=>{translateTree(document.body);new MutationObserver(list=>{for(const m of list){if(m.type==='characterData'){const v=tr(m.target.nodeValue);if(v!==m.target.nodeValue)m.target.nodeValue=v}else for(const n of m.addedNodes){if(n.nodeType===3){if(!n.parentElement?.closest('#admin-dialog')){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}}else if(n.nodeType===1)translateTree(n)}}}).observe(document.body,{childList:true,subtree:true,characterData:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()}
document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('.lang-switch');if(!b)return;b.textContent=SITE_LANG==='en'?'RU':'EN';b.setAttribute('aria-label',SITE_LANG==='en'?'Читать на русском':'Read in English');
 b.onclick=()=>{const next=SITE_LANG==='en'?'ru':'en';try{localStorage.setItem('spm-lang',next)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');location.href=u.toString()}});
// В английской версии новости о релизах — в X, а не в Telegram.
document.addEventListener('DOMContentLoaded',()=>{if(SITE_LANG!=='en')return;const a=document.querySelector('.release-btn');if(!a)return;a.href='https://x.com/zakhargarmash';a.replaceChildren();const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('width','18');svg.setAttribute('height','18');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d','M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z');path.setAttribute('fill','currentColor');svg.append(path);a.append(svg,document.createTextNode('Follow on X'))});
