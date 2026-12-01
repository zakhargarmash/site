// Мини-профили «Юродивых»: открываются при наведении на аватар и по нажатию на строку.
// Ключ — русское имя. Формат: [уровень, описание, описание_en, игра, грамота]
// игра: [название, название_en, часы или null, подпись, подпись_en]; грамота: [название, название_en] — та, что он получил, без процентов
// Правило: в карточке одна забава и одна грамота; нет шуток, которые уже есть в статусах или в другой строке этой же карточки.
const C={
 "Крол":[3,"Уши слышат всё. Голова — частично.","The ears hear everything. The head, partially.",["Лабиринт","The Maze",900,"Вышел через стену","Exited through the wall"],["Посчитал до трёх","Counted to three"]],
 "Керли":[7,"Пять месяцев в космосе. Из еды остался только ополаскиватель.","Five months in space. The only food left is mouthwash.",["Ополаскиватель: Мятный","Mouthwash: Mint",900,"Свежее дыхание: да. Еда: нет","Fresh breath: yes. Food: no"],["Не глотать","Do not swallow"]],
 "Ку":[1,"Улучшает людей. Людей не спрашивает.","Improves people. Doesn't ask them.",["Spore","Spore",12000,"Эволюция? Слишком медленно","Evolution? Too slow"],["Человек 2.0","Human 2.0"]],
 "Бледный":[0,"Стоит в углу комнаты. Ты его уже видел.","Stands in the corner. You've seen him already.",["Гляделки","Staring Contest",11000,"Не моргнул ни разу","Never blinked"],["Его заметили","Got noticed"]],
 "Почтальон":[404,"Несёт письмо от вас. Вы его ещё не написали.","Bringing your letter. You haven't written it yet.",["Death Stranding","Death Stranding",4000,"",""],["Вы были дома","You were home"]],
 "Судья":[999,"Никогда не спит. Говорит, что никогда не умрёт. Пока не соврал.","Never sleeps. Says he'll never die. Hasn't lied yet.",["Ботаника","Botany",6000,"Знает каждый лист. Лично","Knows every leaf. Personally"],["Никогда не спал","Never slept"]],
 "Чигурчик":[1,"Стрижка под горшок. Точнее, под банку.","Bowl cut. Well, jar cut.",["Ставки","Betting",4000,"Самое дорогое, что ты проигрывал? Он знает","The most you ever lost? He knows"],["Назвал правильно","Called it"]],
 "Кувшин":[8,"Глиняный. Ухмылка — ручная работа.","Clay. The grin is handmade.",["Гончарный круг","Potter's Wheel",4000,"Сам себя вылепил","Self-made. Literally"],["Не разбился","Didn't break"]],
 "Пузан Моховой":[1,"Пустил корни в кресло. Кресло не против.","Rooted into the armchair. The armchair doesn't mind.",["Симулятор камня","Rock Simulator",8000,"Слишком динамично","Too fast-paced"],["Полили","Got watered"]],
 "Одноглазый зверь":[3,"Треугольник. Острый во всех смыслах.","A triangle. Sharp in every sense.",["Монополия","Monopoly",9999,"Владеет всем полем","Owns the whole board"],["Прочитал мелкий шрифт","Read the fine print"]],
 "Трусливый пёс":[1,"Самый храбрый трус на свете. Проверено на монстрах.","The bravest coward in the world. Tested on monsters.",["Хоррор","Horror",0.1,"Вышел на заставке","Quit at the title screen"],["Убежал","Ran away"]],
 "Отчизнаслав":[1,"Самый любимый. Сам проверял.","Most beloved. He checked himself.",["Опросы","Approval Polls",20000,"Одобряют все. Остальных нет","Everyone approves. Nobody else is left"],["Спас кого-то","Saved someone"]],
 "Сирена":[110,"Вместо головы — два рупора. Вместо мыслей — тоже.","Two horns instead of a head. Instead of thoughts too.",["Silent Hill","Silent Hill",1200,"Последний запуск: прямо сейчас","Last played: right now"],["Разбудил район","Woke the neighbourhood"]],
 "Гарри":[41,"Проснулся без ботинка. Расследование началось.","Woke up missing a shoe. The investigation has begun.",["Дискотека","Disco",2000,"Ким не одобряет","Kim disapproves"],["Пел караоке","Sang karaoke"]],
 "Крикун":[100,"Говорит только капслоком. Шёпотом — тоже.","Speaks in caps only. Whispers too.",["Медитация","Meditation",0.2,"Вышел на первом вдохе","Quit at the first breath"],["Сорвал голос","Lost his voice"]],
 "Женишок":[1000,"Король. Ледяной. Свободный.","A king. Of ice. Single.",["Симулятор свиданий","Dating Sim",4000,"Все концовки плохие","Every ending is bad"],["Растопил лёд","Broke the ice"]],
 "Апчхоргалорг":[4,"Четыре глаза. Видит тебя насквозь. Четырежды.","Four eyes. Sees right through you. Four times.",["Скажи моё имя","Say My Name",null,"Засчитано попыток: 0","Attempts accepted: 0"],["Снял маскировку","Dropped the disguise"]],
 "Огнебров":[999,"Брови горят. Шутки — нет.","Brows on fire. Jokes, not so much.",["Пожарная тревога","Fire Drill",300,"Причина — он","He's the cause"],["Посмеялись","Got a laugh"]],
 "Гендир":[5,"Совет директоров — пятеро. Решения — единогласно.","A board of five. Decisions unanimous.",["Шахматы","Chess",1,"Пожертвовал всеми фигурами. Выиграл","Sacrificed every piece. Won"],["Закрыл квартал","Closed the quarter"]],
 "Эйчар":[3,"Знает ответ на всё. Ответ — спрей.","Knows the answer to everything. The answer is a spray.",["LinkedIn","LinkedIn",9000,"Поздравил всех с годовщиной","Congratulated everyone on their work anniversary"],["Вернул время назад","Turned back time"]],
 "Обнимашкин":[7,"Дружит со всеми. Все пока не в курсе.","Friends with everyone. Everyone doesn't know yet.",["Банджо","Banjo",4000,"Играет в ответ на крики","Plays back when yelled at"],["Подружился с врагом","Befriended an enemy"]],
 "Тихоня":[5,"Тихий. Ходит на пальцах.","Quiet. Walks on his fingers.",["Пианино","Piano",3000,"Играет в четыре руки. Один","Plays four-handed. Alone"],["Дал пять","High five"]],
 "Шулер":[21,"Дал честное слово. Себе.","Gave his word of honour. To himself.",["Шахматы","Chess",4000,"Ферзей на доске: три","Queens on the board: three"],["Пойман за руку","Caught red-handed"]],
 "Потёмкин":[22,"Боится света. Свет боится его сильнее.","Afraid of light. Light is more afraid of him.",["Выключатель","Light Switch",40000,"Включал: 0 раз","Switched on: 0 times"],["Пережил полдень","Survived noon"]],
 "Пенсия":[75,"Всё знает про всех. С 1962 года.","Knows everything about everyone. Since 1962.",["Сериалы","Soap Operas",30000,"Сезон 4 812","Season 4,812"],["Сидела на лавочке","Sat on the bench"]],
 "Воран Гедзе":[1,"Ящерица с человеком внутри. Или наоборот.","A lizard with a man inside. Or the other way round.",["Кулинарное шоу","Cooking Show",3000,"Готовит из одного ингредиента","Cooks with one ingredient"],["Почистил зубы","Brushed his teeth"]],
 "Падчерица":[13,"Ходит к психологу. Психолог теперь тоже ходит к психологу.","Sees a therapist. Now her therapist sees one too.",["The Sims","The Sims",6000,"Убирает лестницы из бассейна","Removes the pool ladders"],["Красные флаги","Red flags collected"]],
 "Аномалокарась":[500,"Был на вершине пищевой цепи. Цепь с тех пор удлинилась.","Was top of the food chain. The chain has grown since.",["Эволюция","Evolution",0,"Пропустил","Skipped it"],["Был первым","Was first"]],
 "Велоцирэппер":[66,"Читает быстрее, чем бегает. А бегает 60 км/ч.","Raps faster than he runs. And he runs 40 mph.",["Парк юрского периода","Jurassic Park",10,"Открывает двери. Сам","Opens doors. By himself"],["Зарикроллил","Rickrolled someone"]],
 "Тайно Дергал":[1,"Продаёт мыло. Состав не спрашивайте.","Sells soap. Don't ask about the ingredients.",["Бессонница","Insomnia",6000,"Не спит. Или спит, но не он","Not sleeping. Or sleeping, but it's not him"],["Нарушил первое правило","Broke the first rule"]],
 "Джонни Белочка":[2077,"Живёт в чужой голове. Квартплату не платит.","Lives in someone else's head. Pays no rent.",["Cyberpunk 2077","Cyberpunk 2077",2077,"Играет за самого себя","Plays as himself"],["Спел на бис","Played an encore"]],
 "Гусёнок":[1,"Носит куртку со скорпионом. Скорпион доволен.","Wears a scorpion jacket. The scorpion approves.",["Drive","Drive",3000,"Только ночные смены","Night shifts only"],["Зубочистка","Toothpick"]],
 "Сигма Визиткин":[99,"Визитка лучше твоей.","His card's better than yours.",["Бронирование столиков","Table Booking",900,"Dorsia: мест нет","Dorsia: fully booked"],["Утренняя рутина","Morning routine"]],
 "Убранный":[1,"Видит код в обоях. Обои против.","Sees code in the wallpaper. The wallpaper objects.",["Матрица","The Matrix",1999,"Ложки нет","There is no spoon"],["Увернулся от пули","Dodged a bullet"]],
 "Чудик":[1,"Маленький. Пушистый. Задаёт вопросы, на которые нет ответа.","Small. Fluffy. Asks questions nobody can answer.",["Почемучка","Why? Simulator",9000,"Вопросов: все","Questions: all"],["Всех умилил","Made everyone go aww"]],
 "Свой":[1,"Вылупился раньше всех. Напоминает об этом всем.","Hatched before everyone. Reminds everyone.",["Чужой: Изоляция","Alien: Isolation",4000,"Играет за себя","Plays as himself"],["Первый","First"]],
 "Что-то с чем-то":[3,"Одно тело. Три мнения.","One body. Three opinions.",["Сплит-скрин","Split Screen",3000,"Играет втроём. Один","Three-player co-op. Solo"],["Проголосовал единогласно","Voted unanimously"]],
 "Ладушкин":[10,"Руки чистые. Остальное не спрашивайте.","Clean hands. Don't ask about the rest.",["Ладушки","Pat-a-Cake",5000,"Руки заняты","Hands busy"],["Хлопнул","Clapped"]]};
export function friendCard(name,lang){const d=C[name];if(!d)return null;const en=lang==='en',[lvl,bio,bioEn,g,a]=d;
 return {lvl,bio:en?bioEn:bio,games:[{t:en?g[1]:g[0],h:g[2],n:en?g[4]:g[3]}],ach:[{t:en?a[1]:a[0]}]}}
export const FRIEND_CARD_NAMES=Object.keys(C);
