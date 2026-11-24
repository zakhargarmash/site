// Язык видимой части сайта. Управление сайтом всегда на русском.
// Порядок выбора: ?lang=… → выбор посетителя → язык браузера.
const SITE_LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');let saved='';try{saved=localStorage.getItem('spm-lang')||''}catch{}
 const pick=q==='en'||q==='ru'?q:saved==='en'||saved==='ru'?saved:((navigator.languages||[navigator.language||'']).some(l=>/^(ru|uk|be|kk)/i.test(l))?'ru':'en');
 if(q===pick){try{localStorage.setItem('spm-lang',pick)}catch{}}return pick})();
document.documentElement.lang=SITE_LANG;
const EN={
'Галерея':'Gallery','Рисунки появятся здесь.':'Drawings will appear here.','Пока ничего не нарисовано. Загляни позже.':'Nothing drawn yet. Check back later.',
'Отзывы':'Reviews','Заглянуть в глазок':'Look through the peephole','Глазок':'Peephole','Кликни или нажми Esc, чтобы отойти':'Click or press Esc to step away','тук… тук-тук':'knock… knock-knock','Скриншоты появятся позже':'Screenshots coming later','Google Play — скоро':'Google Play — soon','Очень положительные':'Very positive','В основном положительные':'Mostly positive','Смешанные':'Mixed','Крайне тревожные':'Overwhelmingly unsettling','Особенности':'Features','Документы':'Documents','Политика конфиденциальности':'Privacy policy','Условия использования':'Terms of use','← Все проекты':'← All projects','Дата выхода':'Release date','Разработчик':'Developer','Издатель':'Publisher','Он же':'Same guy','Метки':'Tags','Бесплатно':'Free','Скоро':'Soon','Об этом приложении':'About this app','Системные требования':'System requirements','Рекомендую':'Recommended','Не рекомендую':'Not recommended','Ещё от автора':'More from the developer','Скачать в':'Get it on','Путь':'Breadcrumbs','Открыть':'Open','Закрыть':'Close','Гость':'Guest',
'К содержимому':'Skip to content','Разделы сайта':'Site sections','Профиль':'Profile','Витрина':'Apps','Блог':'Blog','Поддержка':'Support','Соцсети':'Social links','Почта':'Email',
'Фото автора':'Author photo','Другие имена пользователя':'Other names','Другие имена пользователя:':'Other names:','Уровень':'Level',
'Витрина приложений':'App Showcase','Друзья':'Friends','Узнать о релизе первым':'Be first to hear about releases','Новости в Telegram':'News on Telegram',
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
// Русская версия говорит по-старорусски: подменяем подписи интерфейса. Тексты, которые пишет автор, не трогаем.
const SLAV={
'Профиль':'Чучело','Витрина':'Рукоблудие','Блог':'Словоблудие','Галерея':'Срамота вырвиглазная','Поддержка':'Челобитная',
'Рисунки появятся здесь.':'Тут будут вырвиглазные художества.','Пока ничего не нарисовано. Загляни позже.':'Пока ничего не намалёвано. Загляни позже.',
'Витрина приложений':'Рукоблудие','Витрина проектов':'Рукоблудие','Мои проекты':'Рукоблудие','МОИ ПРОЕКТЫ':'РУКОБЛУДИЕ','Все проекты':'Все диковины','Посмотреть проекты':'Глянуть диковины',
'Приложения':'Диковины','Игры':'Забавы','Приложение':'Диковина','Игра':'Забава','Категории проектов':'Разряды диковин','СТАТУСЫ ПРОЕКТОВ':'СОСТОЯНИЯ ДИКОВИН',
'Приложения, игры и то, что пока не помещается ни в одну категорию.':'Диковины, забавы и то, чему пока и названия нет.',
'Уровень':'Опытъ','Сейчас в игре':'Ныне забавляется','Сейчас в сети':'Ныне бодрствует','Сейчас не в сети':'Ныне почивает','Друзья':'Юродивые',
'Узнать о релизе первым':'Прознать о выходе прежде всех','Новости в Telegram':'Обозъ съ дураками',
'Комментарии':'Кривотолки','Имя (можно не писать)':'Как величать (можно смолчать)','Комментарий':'Твоё слово','Напишите что-нибудь на стене…':'Начертай что-нибудь на бересте…',
'Без имени вы будете':'Без имени наречём тебя','Отправить':'Возопить','Отправка…':'Гонец в пути…','Пока нет комментариев.':'Кривотолков пока нет.','Комментариев пока нет.':'Кривотолков пока нет.',
'Комментарий отправлен на модерацию.':'Слово ушло к хозяину на прочтение.','Комментарии появляются на сайте после проверки администратором.':'Слово появится, когда хозяин его прочтёт.',
'Открыть →':'Отворить →','Концепт':'Замысел','В разработке':'В трудах','Доступно':'На торгу','Скоро в Google Play':'Вскорости в Google Play',
'Связаться':'Где сыскать','© 2026 Zakhar Garmash. Все права защищены. Гости — сами по себе.':'© 2026 Zakhar Garmash. Все права под охраной домового. Гости — сами по себе.',
'Достижение получено':'Грамота пожалована','Зашёл на этот сайт':'Заглянул на огонёк','Ты первый за месяц':'Первый гость за луну',
'Написать автору':'Отправить челобитную','Отправить сообщение':'Отправить челобитную','Сообщение':'Суть челобитной','Тема':'О чём бьёшь челом','Проект':'Диковина',
'Сообщить о проблеме, задать вопрос или просто написать.':'Пожаловаться на напасть, вопросить али просто челом ударить.',
'Проблема с приложением':'Напасть с диковиной','Проблема с сайтом':'Напасть с теремом','Вопрос или предложение':'Вопрос али совет',
'Частые вопросы':'Что спрашивают люди добрые','Где скачать приложения?':'Где добыть диковины?','Почему комментарий не появился?':'Отчего моё слово не видно?',
'Контакты':'Где сыскать','Почта':'Голубятня','Что случилось? Как повторить проблему?':'Что стряслось? Как беду повторить?',
'Контакт для ответа (необязательно)':'Куда слать ответ (можно смолчать)','Сообщение увидит только администратор.':'Челобитную прочтёт лишь сам хозяин.','Сообщение отправлено':'Челобитная доставлена',
'Последние записи':'Свежие записки','Все записи':'Все записки','Разработка, обновления и мысли между делом.':'Труды, обновы и думы промеж дел.','О блоге':'О записках','Дневник разработки':'Записки мастера','Читать запись':'Читать записку',
'Пока нет публикаций.':'Записок пока нет.','Публикаций пока нет.':'Записок пока нет.','Загрузка публикаций…':'Разворачиваем свитки…','Загрузка записи…':'Разворачиваем свиток…',
'← На главную':'← В горницу','На главную':'В горницу',
'Отзывы':'Что люди бают','Дата выхода':'Явится на свет','Разработчик':'Мастер','Издатель':'Издатель','Он же':'Он же','Метки':'Приметы','Бесплатно':'Даром','Скоро':'Вскорости',
'Об этом приложении':'Сказ о диковине','Возможности':'Что умеет','Системные требования':'Что потребно','Рекомендую':'Одобряю','Не рекомендую':'Не одобряю','Ещё от автора':'Иные диковины мастера','Где скачать':'Где добыть','Скачать в':'Добыть в','Скриншоты появятся позже':'Лубки нарисуем позже','Google Play — скоро':'Google Play — вскорости','Очень положительные':'Весьма одобряют','В основном положительные':'Больше хвалят','Смешанные':'Кто во что горазд','Крайне тревожные':'Крайне тревожные','← Все проекты':'← Все диковины','Особенности':'Чем богата','Документы':'Грамоты','Открыть':'Отворить','Гость':'Гость'};
// Статусы ватаги: меняем только начало строки, остальное пишет автор.
const SLAV_STATUS=[['Не в сети','Почивает на печи'],['Был в сети','Бодрствовал'],['Нет на месте','Ушёл по воду'],['В сети','Бодрствует'],['В игре','Забавляется'],['Отошёл','Ушёл по воду'],['Занят','Пашет']];
const ruPlural=(n,one,few,many)=>{const a=n%10,b=n%100;return a===1&&b!==11?one:a>=2&&a<=4&&(b<12||b>14)?few:many};
function slav(text,parent){const key=text.trim();if(!key)return text;if(SLAV[key]!==undefined)return text.replace(key,SLAV[key]);
 let m=key.match(/^Аноним(\d{4})$/);if(m)return text.replace(key,'Отрок'+m[1]);
 m=key.match(/^(\d+) приложени\S* · (\d+) игр\S*$/);if(m)return text.replace(key,m[1]+' '+ruPlural(+m[1],'диковина','диковины','диковин')+' · '+m[2]+' '+ruPlural(+m[2],'забава','забавы','забав'));
 m=key.match(/^Скачать «(.+)»$/);if(m)return text.replace(key,'Добыть «'+m[1]+'» даром');
 m=key.match(/^(.+) \((\d+)\)$/);if(m&&SLAV[m[1]])return text.replace(key,SLAV[m[1]]+' ('+m[2]+')');
 if(parent?.closest?.('.friends,.playing'))for(const [a,b] of SLAV_STATUS)if(key===a||key.startsWith(a+' ')||key.startsWith(a+':')||key.startsWith(a+' ·'))return text.replace(a,b);
 return text}
function tr(text,parent){if(!text)return text;if(SITE_LANG!=='en')return slav(text,parent);const key=text.trim();if(EN[key]!==undefined)return text.replace(key,EN[key]);const anon=key.match(/^Аноним(\d{4})$/);if(anon)return text.replace(key,'Anonymous'+anon[1]);const open=key.match(/^Открыть «(.+)»$/);if(open)return 'Open “'+open[1]+'”';const cnt=key.match(/^(.+) \((\d+)\)$/);if(cnt&&EN[cnt[1]])return text.replace(key,EN[cnt[1]]+' ('+cnt[2]+')');const dl=key.match(/^Скачать «(.+)»$/);if(dl)return text.replace(key,'Get “'+dl[1]+'”');const rv=key.match(/^(\d+) из (\d+) одобряют$/);if(rv)return text.replace(key,rv[1]+' of '+rv[2]+' recommend');const kid=key.match(/^Скриншот (\d+)$/);if(kid)return text.replace(key,'Screenshot '+kid[1]);return text}
function translateTree(root){const skip=n=>n.closest?.('#admin-dialog,[data-no-i18n]');
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
 for(const t of texts){if(skip(t.parentElement))continue;const v=tr(t.nodeValue,t.parentElement);if(v!==t.nodeValue)t.nodeValue=v}
 const els=root.querySelectorAll?[root,...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')]:[];
 for(const el of els){if(!el.getAttribute||skip(el))continue;for(const a of ['placeholder','aria-label','alt','title']){const v=el.getAttribute(a);if(v){const n=tr(v);if(n!==v)el.setAttribute(a,n)}}}}
{const run=()=>{translateTree(document.body);new MutationObserver(list=>{for(const m of list){if(m.type==='characterData'){if(m.target.parentElement?.closest('#admin-dialog,[data-no-i18n]'))continue;const v=tr(m.target.nodeValue,m.target.parentElement);if(v!==m.target.nodeValue)m.target.nodeValue=v}else for(const n of m.addedNodes){if(n.nodeType===3){if(!n.parentElement?.closest('#admin-dialog,[data-no-i18n]')){const v=tr(n.nodeValue,n.parentElement);if(v!==n.nodeValue)n.nodeValue=v}}else if(n.nodeType===1)translateTree(n)}}}).observe(document.body,{childList:true,subtree:true,characterData:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()}
document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('.lang-switch');if(!b)return;b.textContent=SITE_LANG==='en'?'RU':'EN';b.setAttribute('aria-label',SITE_LANG==='en'?'Читать на русском':'Read in English');
 b.onclick=()=>{const next=SITE_LANG==='en'?'ru':'en';try{localStorage.setItem('spm-lang',next)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');location.href=u.toString()}});
// В английской версии новости о релизах — в X, а не в Telegram.
document.addEventListener('DOMContentLoaded',()=>{if(SITE_LANG!=='en')return;const a=document.querySelector('.release-btn');if(!a)return;a.href='https://x.com/zakhargarmash';a.replaceChildren();const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('width','18');svg.setAttribute('height','18');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d','M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z');path.setAttribute('fill','currentColor');svg.append(path);a.append(svg,document.createTextNode('Follow on X'))});
