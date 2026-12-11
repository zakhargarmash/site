// Язык видимой части сайта. Управление сайтом всегда на русском.
// Порядок выбора: ?lang=… → выбор посетителя → язык браузера.
const SITE_LANG=(()=>{const q=new URLSearchParams(location.search).get('lang');let saved='';try{saved=localStorage.getItem('spm-lang')||''}catch{}
 const pick=q==='en'||q==='ru'?q:saved==='en'||saved==='ru'?saved:((navigator.languages||[navigator.language||'']).some(l=>/^(ru|uk|be|kk)/i.test(l))?'ru':'en');
 if(q===pick){try{localStorage.setItem('spm-lang',pick)}catch{}}return pick})();
/* сервер собрал страницу на одном языке, а посетитель выбрал другой (сохранённый выбор, язык браузера) — открываем нужную версию */
/* если язык уже стоит в адресе, а сервер собрал другую версию (так бывает у страницы 404) — не перезагружаем, иначе зациклится */
{const built=document.documentElement.dataset.built;if(built&&built!==SITE_LANG&&new URLSearchParams(location.search).get('lang')!==SITE_LANG){const u=new URL(location.href);u.searchParams.set('lang',SITE_LANG);location.replace(u.toString())}}
document.documentElement.lang=SITE_LANG;
/* имя автора: в русской версии по-русски, в английской — латиницей */
const SITE_NAME=SITE_LANG==='en'?'Zakhar Garmash':'Захар Гармаш';
const EN={'Об этой игре':'About this game','Следить в обозе':'Follow on Telegram',' принёс весть':' brought news','принёс весть':'brought news','Читать →':'Read →','Опубликовано':'Published','Читать':'Reading','Просмотры':'Views','Ещё вести':'More posts','Телеграм-канал':'Telegram channel','Новые записи и всё, что не влезло в блог, — сначала там.':'New posts and everything that didn’t fit in the blog land there first.','‹ Все вести':'‹ All posts','Написать мне':'Message me','Поделиться':'Share','Скопировать ссылку':'Copy link','Новые записи и всё, что не влезло в блог, — сначала в Телеграме.':'New posts and everything that didn’t fit in the blog land in Telegram first.','Содержание':'Contents','Записи с тегом':'Posts tagged','все записи':'all posts','Нашли баг, есть идея или просто хочется высказаться — пишите. Читаю всё, отвечаю на почту.':'Found a bug, have an idea or just want to speak your mind? Write. I read everything and reply by email.','Тема':'Topic','Баг':'Bug','Идея':'Idea','Сотрудничество':'Collaboration','Другое':'Other','Почта для ответа':'Email for a reply','по желанию':'optional','например, ivan@mail.ru':'e.g. ivan@mail.com','Сообщение':'Message','Что случилось или что придумали':'What happened or what you came up with','Без почты ответить не смогу, но прочитаю.':'Without an email I can’t reply, but I’ll read it.','Отправить сообщение':'Send message','Отправлено':'Sent','Прочитаю. Если оставили почту — отвечу туда.':'I’ll read it. If you left an email, I’ll reply there.',
'Пока пишу в своей группе в Telegram. Там не только о разработке — и там меня всегда можно найти.':'For now I post in my Telegram group. It’s not only about development — and you can always find me there.','Моя группа в Telegram':'My Telegram group',
'Паръ':'Steamed',

'Отзывы':'Reviews','Ранний доступ':'Early access','Языки':'Languages','Интерфейс':'Interface','Озвучка':'Audio','Особое предложение мастера. Действует всегда.':'A special offer from the master. Always on.','Заглянуть в глазок':'Look through the peephole','Глазок':'Peephole','Кликни или нажми Esc, чтобы отойти':'Click or press Esc to step away','тук… тук-тук':'knock… knock-knock','Скриншоты появятся позже':'Screenshots coming later','Google Play — скоро':'Google Play — soon','Очень положительные':'Very positive','В основном положительные':'Mostly positive','Смешанные':'Mixed','Крайне тревожные':'Overwhelmingly unsettling','Особенности':'Features','Документы':'Documents','Политика конфиденциальности':'Privacy policy','Условия использования':'Terms of use','← Все проекты':'← All projects','Дата выхода':'Release date','Разработчик':'Developer','Издатель':'Publisher','Он же':'Same guy','Метки':'Tags','Бесплатно':'Free','Скоро':'Soon','Об этом приложении':'About this app','Системные требования':'System requirements','Рекомендую':'Recommended','Не рекомендую':'Not recommended','Ещё от автора':'More from the developer','Скачать в':'Get it on','Путь':'Breadcrumbs','Открыть':'Open','Закрыть':'Close','Гость':'Guest',
'К содержимому':'Skip to content','Разделы сайта':'Site sections','Разделы сайта внизу':'Site sections (footer)','Соцсети внизу':'Social links (footer)','Профиль':'Profile','Витрина':'Projects','Блог':'News','Соцсети':'Social links','Почта':'Email',
'Фото автора':'Author photo','Другие имена пользователя':'Other names','Другие имена пользователя:':'Other names:','Уровень':'Level',
'Витрина приложений':'App Showcase','Друзья':'Friends','Узнать о релизе первым':'Be first to hear about releases','Новости в Telegram':'News on Telegram',
'Комментарии':'Comments','Грамоты':'Achievements','Недавняя возня':'Recent activity','Рисунки':'Drawings','Карандаш, бумага, между делом.':'Pencil and paper, in between.','Пока ни одного рисунка. Захар ещё не дорисовал.':'No drawings yet. Zakhar hasn’t finished one.','Твои грамоты':'Your achievements','Имя (можно не писать)':'Name (optional)','Аноним':'Anonymous','Задуть свечу':'Blow out the candle','Зажечь свечу':'Light the candle','Постучать в окно':'Knock on the window','Поговорить с Виктором Корнеплодом':'Talk to Viktor Korneplod','Виктор Корнеплод':'Viktor Korneplod','Кликни мимо или нажми Esc, чтобы отойти':'Click outside or press Esc to step away','Ещё мудрость':'More wisdom','Окно':'Window','Кликни мимо или нажми Esc, чтобы отойти от окна':'Click outside or press Esc to step away from the window','Отправишь — в окошко выглянет затворник':'Send it and the hermit peeks out of the hatch','Комментарий':'Comment','Напишите что-нибудь на стене…':'Write something on the wall…','Подпишешься как':'Posting as','Оставь кривотолк…':'Leave a comment…','сменить имя':'change name','Без имени вы будете':'Without a name you will be','Отправить':'Post',
'Пока нет комментариев.':'No comments yet.','Отправка…':'Sending…','Комментарий отправлен на модерацию.':'Comment sent for moderation.','Ошибка сервера. Попробуйте позже.':'Server error. Please try again later.',
'Сейчас в игре':'Currently In-Game','Сейчас в сети':'Currently Online','Сейчас не в сети':'Currently Offline',
'← На главную':'← Back to profile','Мои проекты':'Projects','Приложения, игры и то, что пока не помещается ни в одну категорию.':'Apps, games and things that don’t fit any category yet.',
'Категории проектов':'Project categories','Все проекты':'All projects','Приложения':'Apps','Игры':'Games','Витрина проектов':'Project showcase','Делаю приложения, которые напоминают, пугают, учат и копят.':'I make apps that remind, scare, teach and save.',
'СТАТУСЫ ПРОЕКТОВ':'PROJECT STATUSES','Концепт':'Concept','В разработке':'In development','Доступно':'Available','Скоро в Google Play':'Coming to Google Play','Дневник разработки':'Dev diary','Основная навигация':'Main navigation',
'Разработка, обновления и мысли между делом.':'Development, updates and thoughts in between.','Последние записи':'Latest posts','Загрузка публикаций…':'Loading posts…','Пока нет публикаций.':'No posts yet.','О блоге':'About the news',
'Дневник разработки Zakhar Garmash.':'Zakhar Garmash’s dev diary.','Здесь появляются опубликованные автором записи.':'Published posts appear here.','Посмотреть проекты':'See projects','Все записи':'All posts','Такой избы нет':'No such hut','Ссылка ведёт в никуда: может, её переименовали, а может, леший унёс. Адрес:':'This link leads nowhere: maybe it was renamed, maybe the wood goblin took it. Address:','В профиль':'To profile','Запись':'Post','Загрузка записи…':'Loading post…',
'Читать запись':'Read post','Запись недоступна':'Post unavailable','Запись':'Post','Запись не найдена или снята с публикации.':'Post not found or unpublished.','Запись не найдена.':'Post not found.',
'Напишите что-нибудь…':'Write something…','После отправки комментарий проходит модерацию.':'Comments are moderated before they appear.','Автор':'Author','Приложения, игры и щитпостинг.':'Apps, games and shitposting.',

'Проект':'Project','Помнишь?':'Remember?',






'Связаться':'Contact',
'Достижение получено':'Achievement unlocked','Зашёл на этот сайт':'Visited this website','Ты первый за месяц':'First one this month',
'Открыть →':'Open →','Открыть проект':'Open project','Приложение':'App','Игра':'Game','Понятно':'Got it','МОИ ПРОЕКТЫ':'MY PROJECTS',
'Карточка из дизайн-макета. Ссылки на релиз и материалы автор пока не добавил.':'Release links and materials are not added yet.','Краткое описание':'Short description',
'Не удалось загрузить настройки сайта. Обновите страницу.':'Couldn’t load the site. Please refresh the page.','Сервер вернул неожиданный ответ.':'The server returned an unexpected response.','Запрос не выполнен.':'Request failed.',
'Слишком много попыток. Попробуйте позже.':'Too many attempts. Please try again later.','Некорректный запрос.':'Invalid request.','Слишком большой запрос.':'Request is too large.',
'Запрос должен быть отправлен с этого сайта.':'The request must come from this website.','Не найдено.':'Not found.','Проверьте длину текста.':'Please check the text length.',
// окна проектов
'Причал':'Pier','Дальше':'Dalshe','Закрыть окно проекта':'Close project window','ЭКРАННОЕ ВРЕМЯ · ANDROID 8+':'SCREEN TIME · ANDROID 8+','Берег.':'Shore.','Знакомо?':'Sound familiar?',
'Лимиты на приложения, сайты, Reels и Shorts. Фокус-режим и честная статистика —':'Limits for apps, sites, Reels and Shorts. Focus mode and honest stats —','спокойно, но твёрдо':'calm, but firm',
'скоро в':'coming to','Другие магазины':'Other stores','скоро':'soon','Скачать APK':'Download APK','Главный экран Причала':'Prichal home screen','Экран «Итоги»':'Summary screen','Экран «Фокус»':'Focus screen',
'АНГЛИЙСКИЙ · ANDROID 8+':'ENGLISH · ANDROID 8+','Английский по методу,':'English vocabulary,','проверенному исследованиями.':'the research-backed way.',
'Каждое слово проходит три шага: узнал, вспомнил, применил. Повторы приходят ровно тогда, когда слово начинает забываться. 10 000 слов, фразовые глаголы и грамматика —':'Every word goes through three steps: learn, recall, use. Reviews arrive right when a word starts to fade. 10,000 words, phrasal verbs and grammar —',
'и всё работает без интернета':'and it all works offline','слово':'word','перевод':'translation','хотя':'хотя','Экран «Что учим»':'“What to learn” screen','Главный экран Дальше':'Dalshe home screen','Карточка с проверенным ответом':'Card with a checked answer'
};
// Русская версия говорит по-старорусски: подменяем подписи интерфейса. Тексты, которые пишет автор, не трогаем.
const SLAV={
'Пока пишу в своей группе в Telegram. Там не только о разработке — и там меня всегда можно найти.':'Покуда пишу в своей ватаге в Телеграме. Там не токмо о ремесле — и там меня завсегда сыщешь.',
// навигация — простыми словами (её читают без подсказок вокруг); характер живёт в блоках и подписях
'Витрина':'Проекты','Блог':'Вести',

'Витрина приложений':'Проекты','Витрина проектов':'Проекты','Мои проекты':'Проекты','МОИ ПРОЕКТЫ':'ПРОЕКТЫ','Посмотреть проекты':'Все проекты',
'СТАТУСЫ ПРОЕКТОВ':'СОСТОЯНИЯ ПРОЕКТОВ',

'Уровень':'Опытъ','Сейчас в игре':'Ныне забавляется','Сейчас в сети':'Ныне бодрствует','Сейчас не в сети':'Ныне почивает','Друзья':'Юродивые',
'Узнать о релизе первым':'Прознать о выходе прежде всех','Новости в Telegram':'Обозъ съ дураками',
'Комментарии':'Кривотолки','Имя (можно не писать)':'Как величать (можно смолчать)','Комментарий':'Твоё слово','Напишите что-нибудь на стене…':'Начертай что-нибудь на бересте…',
'Без имени вы будете':'Без имени наречём тебя','Отправить':'Возопить','Отправка…':'Гонец в пути…','Пока нет комментариев.':'Кривотолков пока нет.','Комментариев пока нет.':'Кривотолков пока нет.',
'Комментарий отправлен на модерацию.':'Слово ушло к хозяину на прочтение.',
'Открыть →':'Отворить →','Концепт':'Замысел','В разработке':'В трудах','Доступно':'На торгу','Скоро в Google Play':'Вскорости в Google Play',
'Связаться':'Где сыскать',
'Достижение получено':'Грамота пожалована','Зашёл на этот сайт':'Заглянул на огонёк','Ты первый за месяц':'Первый гость за луну',






'Последние записи':'Свежие вести','Все записи':'Все вести','Разработка, обновления и мысли между делом.':'Труды, обновы и думы промеж дел.','О блоге':'О вестях','Дневник разработки':'Вести мастера','Читать запись':'Читать весть',
'Пока нет публикаций.':'Записок пока нет.','Публикаций пока нет.':'Записок пока нет.','Загрузка публикаций…':'Разворачиваем свитки…','Загрузка записи…':'Разворачиваем свиток…',

'Отзывы':'Что люди бают','Дата выхода':'Явится на свет','Разработчик':'Мастер','Издатель':'Издатель','Он же':'Он же','Метки':'Приметы','Бесплатно':'Даром','Скоро':'Вскорости',
'Об этом приложении':'Сказ о приложении','Об этой игре':'Сказ об игре','Возможности':'Что умеет','Системные требования':'Что потребно','Рекомендую':'Одобряю','Не рекомендую':'Не одобряю','Ещё от автора':'Иные проекты мастера','Скачать в':'Добыть в','Скриншоты появятся позже':'Лубки нарисуем позже','Google Play — скоро':'Google Play — вскорости','Очень положительные':'Весьма одобряют','В основном положительные':'Больше хвалят','Смешанные':'Кто во что горазд','Крайне тревожные':'Крайне тревожные','Особенности':'Чем богата','Документы':'Грамоты','Открыть':'Отворить','Гость':'Гость'};
// Статусы ватаги: меняем только начало строки, остальное пишет автор.
const SLAV_STATUS=[['Не в сети','Почивает на печи'],['Был в сети','Бодрствовал'],['Нет на месте','Ушёл по воду'],['В сети','Бодрствует'],['В игре','Забавляется'],['Отошёл','Ушёл по воду'],['Занят','Пашет']];
const ruPlural=(n,one,few,many)=>{const a=n%10,b=n%100;return a===1&&b!==11?one:a>=2&&a<=4&&(b<12||b>14)?few:many};
function slav(text,parent){const key=text.trim();if(!key)return text;if(SLAV[key]!==undefined)return text.replace(key,SLAV[key]);
 let m=key.match(/^Аноним(\d{4})$/);if(m)return text.replace(key,'Отрок'+m[1]);
 m=key.match(/^(\d+) приложени\S* · (\d+) игр\S*$/);if(m)return text.replace(key,m[1]+' '+ruPlural(+m[1],'приложение','приложения','приложений')+' · '+m[2]+' '+ruPlural(+m[2],'игра','игры','игр'));
 m=key.match(/^Скачать «(.+)»$/);if(m)return text.replace(key,'Добыть «'+m[1]+'»');
 m=key.match(/^(.+) \((\d+)\)$/);if(m&&SLAV[m[1]])return text.replace(key,SLAV[m[1]]+' ('+m[2]+')');
 if(parent?.closest?.('.friends,.playing'))for(const [a,b] of SLAV_STATUS)if(key===a||key.startsWith(a+' ')||key.startsWith(a+':')||key.startsWith(a+' ·'))return text.replace(a,b);
 return text}
function tr(text,parent){if(!text)return text;if(SITE_LANG!=='en')return slav(text,parent).replace(/Zakhar Garmash/g,SITE_NAME);const key=text.trim();if(EN[key]!==undefined)return text.replace(key,EN[key]);const anon=key.match(/^Аноним(\d{4})$/);if(anon)return text.replace(key,'Anonymous'+anon[1]);const open=key.match(/^Открыть «(.+)»$/);if(open)return 'Open “'+open[1]+'”';const cnt=key.match(/^(.+) \((\d+)\)$/);if(cnt&&EN[cnt[1]])return text.replace(key,EN[cnt[1]]+' ('+cnt[2]+')');const dl=key.match(/^Скачать «(.+)»$/);if(dl)return text.replace(key,'Get “'+dl[1]+'”');const rv=key.match(/^(\d+) из (\d+) одобряют$/);if(rv)return text.replace(key,rv[1]+' of '+rv[2]+' recommend');const kid=key.match(/^Скриншот (\d+)$/);if(kid)return text.replace(key,'Screenshot '+kid[1]);return text}
function translateTree(root){const skip=n=>n.closest?.('#admin-dialog,[data-no-i18n]');
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);
 for(const t of texts){if(skip(t.parentElement))continue;const v=tr(t.nodeValue,t.parentElement);if(v!==t.nodeValue)t.nodeValue=v}
 const els=root.querySelectorAll?[root,...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')]:[];
 for(const el of els){if(!el.getAttribute||skip(el))continue;for(const a of ['placeholder','aria-label','alt','title']){const v=el.getAttribute(a);if(v){const n=tr(v);if(n!==v)el.setAttribute(a,n)}}}}
{const run=()=>{translateTree(document.body);new MutationObserver(list=>{for(const m of list){if(m.type==='characterData'){if(m.target.parentElement?.closest('#admin-dialog,[data-no-i18n]'))continue;const v=tr(m.target.nodeValue,m.target.parentElement);if(v!==m.target.nodeValue)m.target.nodeValue=v}else for(const n of m.addedNodes){if(n.nodeType===3){if(!n.parentElement?.closest('#admin-dialog,[data-no-i18n]')){const v=tr(n.nodeValue,n.parentElement);if(v!==n.nodeValue)n.nodeValue=v}}else if(n.nodeType===1)translateTree(n)}}}).observe(document.body,{childList:true,subtree:true,characterData:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()}
document.addEventListener('DOMContentLoaded',()=>{if(SITE_LANG!=='en'){const brand=document.querySelector('.topbar-brand');const n=brand?.querySelector('.topbar-name');if(n)n.textContent=SITE_NAME;document.title=document.title.replace(/Zakhar Garmash/g,SITE_NAME)}const b=document.querySelector('.lang-switch');if(!b)return;b.textContent=SITE_LANG==='en'?'RU':'EN';b.setAttribute('aria-label',SITE_LANG==='en'?'RU — читать на русском':'EN — read in English');
 b.onclick=()=>{const next=SITE_LANG==='en'?'ru':'en';try{localStorage.setItem('spm-lang',next)}catch{}const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.delete('lang');location.replace(u.toString())}else location.reload()}});
// В английской версии новости о релизах — в X, а не в Telegram.
document.addEventListener('DOMContentLoaded',()=>{if(SITE_LANG!=='en')return;const a=document.querySelector('.release-btn:not(.tl-btn)');if(!a)return;a.href='https://x.com/zakhargarmash';a.replaceChildren();const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('width','18');svg.setAttribute('height','18');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d','M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z');path.setAttribute('fill','currentColor');svg.append(path);a.append(svg,document.createTextNode('Follow on X'))});
