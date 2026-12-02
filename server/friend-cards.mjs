// Мини-профили «Юродивых»: открываются при наведении на аватар и по нажатию на строку.
// Ключ — русское имя. Формат: [уровень, [блок, …]]. У каждого свой набор блоков, как витрины в Стиме:
//  ['bio', ru, en] — описание;  ['quote', ru, en] — реплика от первого лица;  ['meta', ru, en] — строка вроде «Аккаунт создан: 1849»
//  ['game', вид, название, en, часы, en, подпись, en] — вид: last «Последняя забава», fav «Любимая игра», review «Рецензия» (подпись — текст рецензии)
//  ['badge', вид, название, en, пояснение, en] — вид: badge «Значок», rare «Редкий значок»
//  ['items', 'items', [[ru, en], …]] — «Витрина предметов»
// Правило: шутка — само название и цифры, без пояснений; нет шуток из статусов этого же юродивого.
const C={
 "Крол":[3,[["quote", "Морковь в шляпу не кладите. Я там живу.", "Don't put carrots in the hat. I live there."]]],
 "Керли":[7,[["bio","Улетел в космос. Обед забыл на Земле.","Flew to space. Left lunch on Earth."],["game","last","Ополаскиватель: Мятный","Mouthwash: Mint","900 ч в игре","900 hrs on record","Питательный. Если верить этикетке","Nutritious. If you trust the label"],["badge","badge","Растянул запасы на пять месяцев","Made supplies last five months","",""]]],
 "Бледный":[0,[["game", "last", "Гляделки", "Staring Contest", "11 000 ч в игре", "11,000 hrs on record", "", ""], ["meta", "Последний раз в сети: у тебя за спиной", "Last online: right behind you"]]],
 "Почтальон":[404,[["game", "review", "Death Stranding", "Death Stranding", "4 000 ч в игре", "4,000 hrs on record", "Слишком реалистично. Дома опять никого.", "Too realistic. Nobody home again."]]],
 "Судья":[999,[["badge","rare","Бессонница, ур. 999","Insomnia, Lvl 999","Получен: всегда","Earned: always"]]],
 "Чигурчик":[1,[["game","last","Coin Flip Simulator","Coin Flip Simulator","4 000 ч в игре","4,000 hrs on record","",""],["badge","badge","Стрижка года","Haircut of the Year","",""]]],
 "Кувшин":[8,[["game", "last", "Гончарный круг", "Potter's Wheel", "4 000 ч в игре", "4,000 hrs on record", "", ""], ["badge", "badge", "Сам себя вылепил", "Self-made. Literally", "", ""]]],
 "Пузан Моховой":[1,[["game","fav","Симулятор камня","Rock Simulator","8 760 ч · достижений 0 из 1","8,760 hrs · 0 of 1 achievements","Осталось: «Встать»","Remaining: “Stand Up”"]]],
 "Одноглазый зверь":[3,[["bio","Треугольник. Острый во всех смыслах.","A triangle. Sharp in every sense."],["game","last","Монополия","Monopoly","9 999 ч в игре","9,999 hrs on record","Владеет всем полем","Owns the whole board"],["badge","badge","Прочитал мелкий шрифт","Read the fine print","",""]]],
 "Трусливый пёс":[1,[["game", "last", "Хоррор", "Horror", "0,1 ч в игре", "0.1 hrs on record", "", ""], ["badge", "badge", "Убежал", "Ran away", "", ""]]],
 "Отчизнаслав":[1,[["quote", "Я лучший. Опрос это подтвердил. Я его и проводил.", "I'm the best. A poll confirmed it. I ran the poll."]]],
 "Сирена":[110,[["items", "items", [["Рупор левый", "Left horn"], ["Рупор правый", "Right horn"], ["Беруши (не её)", "Earplugs (not hers)"]]]]],
 "Гарри":[41,[["game", "last", "Дискотека", "Disco", "2 000 ч в игре", "2,000 hrs on record", "", ""], ["meta", "Ботинок: не найден", "Shoe: not found"]]],
 "Крикун":[100,[["bio","Говорит только капслоком. Шёпотом — тоже.","Speaks in caps only. Whispers too."],["game","last","Медитация","Meditation","0,2 ч в игре","0.2 hrs on record","Вышел на первом вдохе","Quit at the first breath"],["badge","badge","Сорвал голос","Lost his voice","",""]]],
 "Женишок":[1000,[["bio", "Король. Ледяной. Свободный.", "A king. Of ice. Single."], ["game", "last", "Симулятор свиданий", "Dating Sim", "4 000 ч в игре", "4,000 hrs on record", "Все концовки плохие", "Every ending is bad"]]],
 "Апчхоргалорг":[4,[["bio","Четыре глаза. Видит тебя насквозь. Четырежды.","Four eyes. Sees right through you. Four times."],["game","last","Скажи моё имя","Say My Name","","","Засчитано попыток: 0","Attempts accepted: 0"],["badge","badge","Снял маскировку","Dropped the disguise","",""]]],
 "Огнебров":[999,[["bio","Брови горят. Шутки — нет.","Brows on fire. Jokes, not so much."],["game","last","Пожарная тревога","Fire Drill","300 ч в игре","300 hrs on record","Причина — он","He's the cause"],["badge","badge","Посмеялись","Got a laugh","",""]]],
 "Гендир":[5,[["bio","Совет директоров — пятеро. Решения — единогласно.","A board of five. Decisions unanimous."],["game","last","Шахматы","Chess","1 ч в игре","1 hrs on record","Пожертвовал всеми фигурами. Выиграл","Sacrificed every piece. Won"],["badge","badge","Закрыл квартал","Closed the quarter","",""]]],
 "Эйчар":[3,[["items", "items", [["Спрей «Мотивация»", "“Motivation” spray"], ["Печеньки (не вам)", "Cookies (not for you)"], ["Бланк увольнения (заполнен)", "Termination form (filled in)"]]], ["badge", "badge", "Мы — семья", "We’re a family", "", ""]]],
 "Обнимашкин":[7,[["bio", "Дружит со всеми. Все пока не в курсе.", "Friends with everyone. Everyone doesn't know yet."], ["game", "last", "Банджо", "Banjo", "4 000 ч в игре", "4,000 hrs on record", "", ""], ["badge", "badge", "Подружился с врагом", "Befriended an enemy", "", ""]]],
 "Тихоня":[5,[["bio","Тихий. Ходит на пальцах.","Quiet. Walks on his fingers."],["game","last","Пианино","Piano","3 000 ч в игре","3,000 hrs on record","Играет в четыре руки. Один","Plays four-handed. Alone"],["badge","badge","Дал пять","High five","",""]]],
 "Шулер":[21,[["quote", "Я не жульничаю. Мне просто везёт. Всегда.", "I don’t cheat. I’m just lucky. Always."], ["items", "items", [["Туз пиков", "Ace of spades"], ["Туз пиков", "Ace of spades"], ["Туз пиков", "Ace of spades"]]]]],
 "Пенсия":[75,[["meta", "Аккаунт создан: до интернета", "Account created: before the internet"], ["game", "fav", "Поле чудес", "Wheel of Fortune", "35 000 ч в игре", "35,000 hrs on record", "Передаёт привет всем родным", "Says hi to the whole family"], ["badge", "badge", "Сидела на лавочке", "Sat on the bench", "", ""]]],
 "Воран Гедзе":[1,[["bio","Ящерица с человеком внутри. Или наоборот.","A lizard with a man inside. Or the other way round."],["game","last","Кулинарное шоу","Cooking Show","3 000 ч в игре","3,000 hrs on record","Готовит из одного ингредиента","Cooks with one ingredient"],["badge","badge","Почистил зубы","Brushed his teeth","",""]]],
 "Падчерица":[13,[["bio","Ходит к психологу. Психолог теперь тоже ходит к психологу.","Sees a therapist. Now her therapist sees one too."],["game","last","The Sims","The Sims","6 000 ч в игре","6,000 hrs on record","Убирает лестницы из бассейна","Removes the pool ladders"],["badge","badge","Красные флаги","Red flags collected","",""]]],
 "Аномалокарась":[500,[["bio", "Был на вершине пищевой цепи. Цепь с тех пор удлинилась.", "Was top of the food chain. The chain has grown since."], ["game", "last", "Эволюция", "Evolution", "0 ч в игре", "0 hrs on record", "", ""]]],
 "Велоцирэппер":[66,[["bio", "Читает быстрее, чем бегает. А бегает 60 км/ч.", "Raps faster than he runs. And he runs 40 mph."], ["game", "last", "Парк юрского периода", "Jurassic Park", "10 ч в игре", "10 hrs on record", "Открывает двери. Сам", "Opens doors. By himself"], ["badge", "badge", "Умная девочка", "Clever girl", "", ""]]],
 "Тайно Дергал":[1,[["bio","Продаёт мыло. Состав не спрашивайте.","Sells soap. Don't ask about the ingredients."],["game","last","Бессонница","Insomnia","6 000 ч в игре","6,000 hrs on record","Не спит. Или спит, но не он","Not sleeping. Or sleeping, but it's not him"],["badge","badge","Нарушил первое правило","Broke the first rule","",""]]],
 "Джонни Белочка":[2077,[["bio","Живёт в чужой голове. Квартплату не платит.","Lives in someone else's head. Pays no rent."],["game","last","Cyberpunk 2077","Cyberpunk 2077","2 077 ч в игре","2,077 hrs on record","Играет за самого себя","Plays as himself"],["badge","badge","Спел на бис","Played an encore","",""]]],
 "Гусёнок":[1,[["meta", "Слов за фильм: 9", "Words per movie: 9"], ["badge", "badge", "Настоящий герой", "A real hero", "", ""]]],
 "Сигма Визиткин":[99,[["game","last","Утренняя рутина","Morning Routine","2 ч в день, без выходных","2 hrs a day, no days off","",""],["badge","badge","Визитка лучше твоей","A better card than yours","",""]]],
 "Убранный":[1,[["bio","Видит код в обоях. Обои против.","Sees code in the wallpaper. The wallpaper objects."],["game","last","Матрица","The Matrix","1 999 ч в игре","1,999 hrs on record","Ложки нет","There is no spoon"],["badge","badge","Увернулся от пули","Dodged a bullet","",""]]],
 "Чудик":[1,[["game", "last", "Строим дом друзей", "Building a House of Friends", "5 000 ч в игре", "5,000 hrs on record", "Друзей: 1. Крокодил", "Friends: 1. A crocodile"], ["badge", "badge", "Неизвестный науке зверь", "Unknown to science", "", ""]]],
 "Свой":[1,[["bio","Вылупился раньше всех. Напоминает об этом всем.","Hatched before everyone. Reminds everyone."],["game","last","Чужой: Изоляция","Alien: Isolation","4 000 ч в игре","4,000 hrs on record","Играет за себя","Plays as himself"],["badge","badge","Первый","First","",""]]],
 "Что-то с чем-то":[3,[["game", "last", "Кто там?", "Who Goes There?", "3 000 ч в игре", "3,000 hrs on record", "Анализ крови не сдал", "Failed the blood test"], ["badge", "badge", "Сам себе компания", "His own company", "", ""]]],
 "Ладушкин":[10,[["bio","Руки чистые. Остальное не спрашивайте.","Clean hands. Don't ask about the rest."],["game","last","Ладушки","Pat-a-Cake","5 000 ч в игре","5,000 hrs on record","Руки заняты","Hands busy"],["badge","badge","Хлопнул","Clapped","",""]]],
 "Формовщик":[1,[["bio","Основатель клуба умелые рычки","Founder of the Handy Hands club"],["game","last","Spore","Spore","12 000 ч в игре","12,000 hrs on record","",""],["badge","badge","Человек 2.0","Human 2.0","",""]]]};
export function friendCard(name,lang){const d=C[name];if(!d)return null;const e=lang==='en'?1:0,[lvl,bl]=d;
 return {lvl,blocks:bl.map(b=>{const[k]=b;
  if(k==='bio'||k==='quote'||k==='meta')return{k,t:b[1+e]};
  if(k==='game')return{k,h:b[1],t:b[2+e],hrs:b[4+e],n:b[6+e]};
  if(k==='badge')return{k,h:b[1],t:b[2+e],sub:b[4+e]};
  if(k==='items')return{k,h:b[1],list:b[2].map(x=>x[e])};return null}).filter(Boolean)}}
export const FRIEND_CARD_NAMES=Object.keys(C);
