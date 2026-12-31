// Виктор Корнеплод в горнице «Записок»: дышит, качает бородой, моргает, косится на свечу; нажатие — разговор
(()=>{const hit=document.querySelector('.hs[data-hs=vik]'),dlg=document.getElementById('vk-view');if(!hit||!dlg)return;
 const ghostLines=(lines,lead)=>lines.map(t=>{const g=document.createElement('span');g.className='ghost-line';g.setAttribute('aria-hidden','true');if(lead)g.append(lead.cloneNode(true),' ');g.append(t);return g});
 const EN=window.SITE_LANG==='en',shot=dlg.querySelector('.vk-shot'),line=dlg.querySelector('.vk-line span'),box=dlg.querySelector('.vk-choices');
 const L=EN?{
  hi:"Be well, youth. Sit, since thou camest: standing in a hut brings a draught into the head. Ask while the candle burns.",
  q:[["What's where here, grandpa?","Hearken. On the main page — the master himself. In “Projects” — what he made with his hands. In “Blog” — what he made but finished not, and what he drew when words failed him. Lost? Come to me. I have not left this place in a long while."],
   ["When are there new posts?","When the master writes them. And he will write them when he finishes. And he will finish when he starts. This wisdom is round as a wheel: grab it from any side — it rolls."]],
  more:"Give me wisdom",bye:"Farewell, grandpa",byeT:"Leaving? Go, then. Put thy hat on.",
  W:["I am three hundred years old, youth. Two hundred and ninety-nine of them I was a draft.","They drew me grey, then coloured me in. Now my eyes match. I rejoice like a babe.","Youth, why starest thou at me so long? The blog is in the window. In the window, I say.","Blow not out the candle. Blow it out — the master will draw it anew, and I shall sit in the dark till the next update.","Reload the page — grandpa will say the same. That is not old age. That is code.","On a narrow screen I hide beneath the blog. Seek me not. When needed, I shall come out myself.","A guest at the door said he was my grandson. Youth, I was drawn without children.","I looked through the peephole once. Someone was looking back. We nodded and went our ways.","This candle hath burned three winters and grows no shorter. I ask not. Ask not thou either.","My password is a strong one. I remember it not myself.","I grumble not from spite. ’Tis so thou wouldst stay longer.","I need not much to be happy. But there is a list.","At thine age I already sat upon this stool.","We had a man who knew everything. They asked him, “What for?” He wept.","Hast thou a bride? A hut? A shovel? Start with the shovel.","The stars say all shall go well for thee. They name no dates.","I cook cabbage soup by my grandmother’s recipe. It says: “Do not.”","An artist came to paint my portrait. Bade me sit still and went for paint. Youth, may I move now?","For thirty years an old woman across the way waved at me from her window. I waved back. Then they told me she was washing the glass. I regret nothing.","For forty years my neighbour kept my axe. Yesterday he brought it back. Now we have nothing to talk about.","The postman kept bringing me another man’s letters. I read them and wrote back. Now I have kin in that village.","A knight hath stood by the crossroads stone these three years. He cannot read, and is too shy to ask.","Ivan burned the frog’s skin, then sought his wife three years. Touch not what is not thine, youth.","The oak thinks I hear him not through the glass. I hear. He speaks well of me, so I keep quiet.","Koschei hid his death in an egg, the egg in a duck, the duck in a hare. The key to his house lies under the doormat.","The three-headed dragon plays cards with himself. One head cheats. The other two know and say nothing. Family.","The master asked if I am not bored in his blog. “Write more often,” said I. He asks no more.","They asked me where strength lies. In the knees, said I. It did.","The golden fish asked what I wished for. I was flustered and asked how she fared. She talked till morning.","I am but an NPC here. I give no quests: I have nothing to do myself.","Skip not the dialogue, youth. I spent three hundred years learning it.","An achievement for thee: “Heard Grandpa Out”. Earned by zero percent of players.","I have two hearts of health. One aches before rain.","Grandpa receives visitors from nine to nine. Break from nine to nine.","That night a pie went missing. Two suspects: me and my beard. The beard hath crumbs.","I ran an experiment: kept silent for a week. The neighbours asked me to repeat it.","Warm thyself, youth. And I shall pretend I care not.","I issue certificates of wisdom. Bring a certificate that thou needest one.","Sit not there, there is a draught. That is, I care not where thou sittest.","I am known in three villages. Two of them asked me not to come.","A ghoul asked if he might come in. “No,” said I. He stands there. Well-mannered.","I have no back. The master said none would see it. Now it itches.","I asked the master what lies behind the door. “Nothing yet,” said he. That “yet” troubles me.","Thou scrollest, and I sit. Thou wilt leave, and I shall sit. We are of different genres, youth.","The oak asked if thou hadst come. I said thou hadst. He rustled his leaves till evening.","If lost, stand still, youth. Thou wilt be found. By whom first, I know not.","Test a friend not by trouble. By moving house.","The accordion player asked me to say honestly how he played. I did. Now he is a cobbler. A good one.","The princess turned away three hundred suitors. I came in to ask the way. She turned me away too.","Snow falls outside, yet the drifts grow not. I tell the master nothing. He would be upset.","I wished to take the quill from the table. But it is drawn together with the table. I pretended I had changed my mind.","The master closes his laptop, and I dream that I am real. And I have a back.","My feet are not seen when we talk. And I, by the way, have polished my boots. Not good…","I know not how to say “come again”. So I say: I have oiled the door, it creaks not.","The master asked who my favourite guest is. “Nobody,” said I. Thou understandest, youth.","All shall go well for thee. And if not, come by. I shall say nothing. Well, almost.","What brought thee here? Nay, that is just how I rejoice.","If a goose is coming at thee, youth, thou art already in the wrong.","The oak is a day older than I. He recalls it in every quarrel.","This floorboard creaks when someone lies. It is quiet now. But then, thou hast said nothing.","Time heals. But it takes no appointments.","“The last fix,” said the master. The oak laughed so hard he dropped his snow."]}
 :{hi:"Здрав будь, отрок. Садись, коли пришёл: в избе стоять — к сквозняку в голове. Спрашивай, пока свеча горит.",
  q:[["Что тут где, дед?","Слушай. На главной — сам мастер. В «Проектах» — что он руками наделал. В «Блоге» — что наделал, да не доделал, и что нарисовал, коли словами не смог. Заблудишься — ко мне. Я отсюда давно не выхожу."],
   ["Когда новые записи?","Когда мастер напишет. А напишет, когда допишет. А допишет, когда начнёт. Мудрость сия круглая, как колесо: с какой стороны ни возьмись — едет."]],
  more:"Дай мудрость",bye:"Бывай, дед",byeT:"Уходишь? Ну и иди. Шапку надень.",
  W:["Мне триста лет, отрок. Из них двести девяносто девять я был черновиком.","Нарисовали меня серым, потом раскрасили. Теперь вот глаза одинаковые. Радуюсь, как дитё.","Отрок, чего ты на меня так долго смотришь? Блог — вон, в окне. В окне, говорю.","Свечу не задувай. Задуешь — мастер дорисует, а мне сидеть в темноте до следующего обновления.","Обновишь страницу — дед скажет то же самое. Сие не старость. Сие код.","На узком экране я под блогом прячусь. Не ищи. Надо будет — сам выйду.","Гость за дверью сказал, что он мой внук. Отрок, меня нарисовали без детей.","Глядел я раз в глазок. Оттуда тоже глядели. Кивнули и разошлись.","Свеча третью зиму горит и не убывает. Я не спрашиваю. И ты не спрашивай.","Пароль у меня надёжный. Я сам его не помню.","Ругаюсь я не со зла. Это чтоб ты подольше не уходил.","Для счастья мне много не надо. Но список есть.","Я в твои годы уже сидел на этом табурете.","Был у нас мужик, который знал всё. Спросили его: «Зачем?» Заплакал.","Невеста есть? А изба? А лопата? Начни с лопаты.","Звёзды говорят, всё у тебя получится. Сроков не называют.","Щи варю по бабкиному рецепту. Там написано: «Не вари».","Художник приходил, портрет мой писать. Велел не шевелиться и ушёл за краской. Отрок, мне уже можно?","Бабка из дома напротив тридцать лет махала мне в окно. Я махал в ответ. Потом сказали, она стекло мыла. Не жалею.","Сосед сорок лет не возвращал топор. Вчера принёс. Теперь нам и поговорить не о чем.","Почтальон носил мне чужие письма. Я читал и отвечал. Теперь у меня в той деревне родня.","Богатырь на распутье третий год у камня стоит. Читать не умеет, а спросить стесняется.","Иван сжёг лягушачью кожу и три года потом жену искал. Не трогай чужих вещей, отрок.","Дуб думает, что я его через стекло не слышу. Слышу. Он про меня хорошо говорит, потому и молчу.","Кощей спрятал смерть в яйце, яйцо в утке, утку в зайце. А ключ от дома у него под ковриком.","Змей Горыныч сам с собой в карты играет. Одна голова жульничает. Две другие знают и молчат. Семья.","Мастер спросил, не скучно ли мне в блоге. Я сказал: «Пиши чаще». Больше не спрашивает.","Спросили меня, в чём сила. Говорю: в коленях. Была.","Золотая рыбка спросила, чего мне надобно. Я растерялся и спросил, как у неё дела. До утра рассказывала.","Я тут непись. Заданий не дам, самому делать нечего.","Не пропускай диалог, отрок. Я его триста лет учил.","Достижение тебе: «Дослушал деда». Получили ноль процентов игроков.","Здоровья у меня два сердечка. Одно ноет к дождю.","Дед принимает с девяти до девяти. Перерыв с девяти до девяти.","Той ночью пропал пирог. Подозреваемых двое: я и борода. Борода в крошках.","Провёл я опыт: неделю молчал. Соседи просили повторить.","Ты грейся, отрок. А я сделаю вид, что мне всё равно.","Справку о мудрости выдаю. Принесите справку, что она вам нужна.","Туда не садись, там дует. То есть мне всё равно, где ты сядешь.","Меня в трёх деревнях знают. В двух просили не приходить.","Упырь спросил, можно ли войти. Я сказал: «Нет». Стоит. Воспитанный.","Спины у меня нет. Мастер сказал, никто не увидит. Теперь чешется.","Спросил я мастера, что за дверью. Говорит: «Пока ничего». Сие «пока» меня беспокоит.","Ты листаешь, а я сижу. Ты уйдёшь, а я сижу. Разный у нас, отрок, жанр.","Дуб спрашивал, приходил ли ты. Я сказал, приходил. До вечера листвой шумел.","Заблудился — стой на месте, отрок. Тебя найдут. Кто первый, не знаю.","Друга не бедой проверяй. Переездом.","Гармонист просил честно сказать, как он играет. Я сказал. Теперь он сапожник. Хороший.","Царевна триста женихов прогнала. Я зашёл дорогу спросить. Тоже прогнала.","Снег за окном идёт, а сугробы не растут. Мастеру я не говорю. Расстроится.","Хотел я взять перо со стола. А оно со столом нарисовано. Сделал вид, что передумал.","Мастер закроет ноутбук, и снится мне, что я настоящий. И спина есть.","В разговоре ног моих не видно. А я, между прочим, сапоги начистил. Нехорошо…","Не умею я говорить «приходи ещё». Поэтому говорю: дверь я смазал, не скрипит.","Мастер спросил, кто мой любимый гость. Я сказал: «Никто». Ты понял, отрок.","Всё у тебя выйдет. А не выйдет — заходи. Я ничего не скажу. Ну, почти.","Чего пришёл? Да нет, это я так радуюсь.","Если на тебя идёт гусь, отрок, ты уже неправ.","Дуб старше меня на день. Вспоминает при каждом споре.","Половица скрипит, когда врут. Сейчас тихо. Но ты и не говорил ничего.","Время лечит. Но записи к нему нет.","Сказал мастер: «Последняя правка». Дуб от смеха снег уронил.","Не возжелай лешего, отрок: ярлык дуболожца местного не стоит дупла древесного."]};
 // крупный план: дед рисуется на холсте из своих же пикселей. Каждый кадр пиксели сдвигаются целиком — челюсть, усы, брови, борода, поворот головы;
 // рот, глаза и брови — отдельные пиксельные рисунки в его палитре (vkCore ниже), сдвиги гладкие: холст втрое плотнее рисунка
 const light=dlg.querySelector('.vk-plight'),fig=dlg.querySelector('.vk-fig'),cv=document.createElement('canvas');cv.className='vk-cv';fig.replaceChildren(cv);const even=evenCanvas(cv,792,816);
 const por=(()=>{
  const g=even.off.getContext('2d'),HW=144,HH=197,BW=264,BH=272;
  const lids=[],bodyPx={d:null},out=g.createImageData(792,816),O=new Uint32Array(out.data.buffer);
  const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),px=(i,x,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(i,-x,0);return new Uint32Array(q.getImageData(0,0,w,h).data.buffer)};
  const ready=Promise.all([load('/assets/vk-por-body-a33f2f4cf1.webp'),load('/assets/vk-por-lids-661a2d1d0f.webp')]).then(([a,b])=>{bodyPx.d=px(a,0,BW,BH);for(let k=0;k<3;k++)lids[k]=px(b,k*HW,HW,HH)});
  const sm=t=>(t=t<0?0:t>1?1:t,t*t*(3-2*t)),R=Math.round;let core=null;
  // свет избы на фигуре: затемнение и цветные каёмки (лунная справа сверху, свечная слева) считаются прямо в кадре — фильтр поверх холста браузер без видеокарты тянул 7 кадров в секунду.
  // t: 0 — свеча горит, 1 — погашена; числа те же, что были в фильтре
  const wide=matchMedia('(min-width:1150px) and (min-height:540px)'),W=792,H=816,cl=v=>v<0?0:v>255?255:v;let lit=-1;
  const shade=(S,t)=>{const mix=(a,b)=>a+(b-a)*t,br=mix(.72,.46),s=mix(.92,.7),a1=mix(.3,.34),a2=mix(.22,0),z=W/(cv.clientWidth||W),dx=R(3*z),dy=R(2*z);
   const r0=.213+.787*s,r1=.715-.715*s,r2=.072-.072*s,g0=.213-.213*s,g1=.715+.285*s,b2=.072+.928*s,con=v=>cl((cl(v*br)-127.5)*1.04+127.5),T=Float32Array.from({length:256},(_,v)=>con(v));
   const px=(q,q2,q3,a)=>(R(a*255)<<24|R(q3)<<16|R(q2)<<8|R(q))>>>0,E=[0,0,0,0];
   for(const m of[0,1,2,3]){const a=m&1?a1:0,b=m&2?a2:0,A=a+b*(1-a);if(A>0)E[m]=px((110*a+255*b*(1-a))/A,(160*a+150*b*(1-a))/A,(255*a+70*b*(1-a))/A,A)}
   // каёмка от каёмки: свечной контур ложится и от лунного, ослабленный
   const b3=a2*a1,E3=b3>0?px(255,150,70,b3):0;let was=0,res=0;
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const c=S[i];
    if(c>>>24>127){if(c!==was){was=c;const q=T[c&255],w=T[c>>8&255],e=T[c>>16&255];res=(255<<24|R(cl(g0*q+r1*w+b2*e))<<16|R(cl(g0*q+g1*w+r2*e))<<8|R(cl(r0*q+r1*w+r2*e)))>>>0}O[i]=res;continue}
    const up=y+dy<H?i+dy*W:-1,m=(up>=0&&x>=dx&&S[up-dx]>>>24>127?1:0)|(x+dx<W&&S[i+dx]>>>24>127?2:0);
    O[i]=m?E[m]:E3&&up>=0&&S[up]>>>24>127?E3:0}};
  function draw(p){if(!lids[2])return;if(!core)core=vkCore(lids,bodyPx.d);const to=shot.dataset.dark==='1'?1:0;lit=lit<0?to:Math.max(0,Math.min(1,lit+(to>lit?.134:to<lit?-.134:0)));if(Math.abs(lit-to)<.01)lit=to;const S=core(p);if(wide.matches)shade(S,sm(lit));else O.set(S);g.putImageData(out,0,0);even.show()}
  // ---- поведение: 12,5 кадра в секунду, каждое движение — функция времени, поверх дыхания и взгляда
  const FR=80,now=()=>performance.now(),rnd=(a,b)=>a+Math.random()*(b-a),env=(i,a,b,c,d)=>Math.max(0,Math.min(1,(i-a)/Math.max(b-a,1),(d-i)/Math.max(d-c,1))),es=(...k)=>sm(env(...k));
  let on=false,timer=0,raf=0,k=0,act=null,next='',talking=false,doze=0,wakeT=0,lastAct=0,blink=20,dbl=false,idleAt=70,gaze=0,turn=0,ptrT=-9e9,ptr=0,m=0,mQ=-1,mC=0,mHold=0,bw=0,bwT=0,nd=0,ndT=0,aft=0;
  // [кадров, функция: (номер кадра, параметры)]
  const look=(d,n)=>[n,(i,p)=>{const e=es(i,0,5,n-6,n-1);p.turn+=d*4*e;p.look=d*2*e}],ACTS={
   greet:[16,(i,p)=>{const e=es(i,0,3,7,12);p.bl+=2.5*e;p.br+=2.5*e;p.nod+=3*es(i,6,9,10,14)}],
   nod:[10,(i,p)=>{p.nod+=3*es(i,0,3,4,8)}],
   shifty:[34,(i,p)=>{const d=-es(i,0,4,12,16)+es(i,15,19,28,33);p.turn+=4*d;p.look=2*d;p.ang+=1.2*es(i,0,4,28,33)}],
   brow:[16,(i,p)=>{const e=es(i,0,2,10,15);p.bl+=.8*e;p.br+=3*e}],
   squint:[24,(i,p)=>{const e=es(i,0,4,18,23);p.ang+=2.5*e;if(e>.4)p.lid=Math.max(p.lid,1)}],
   hmm:[26,(i,p)=>{const e=es(i,0,4,20,25);p.ang+=1.5*e;p.br+=2.5*e;p.turn+=2*e;p.look=2*e}],
   candle:look(-1,26),window:look(1,28),
   draft:[24,(i,p)=>{p.sway+=.33*es(i,0,5,14,23)}],
   chuckle:[52,(i,p)=>{const e=es(i,0,8,40,51),h=.5-.5*Math.cos(i*Math.PI/4);p.j=Math.max(p.j,e*(2.4+2.6*h));p.smile+=1.1*e;p.bl+=2*e;p.br+=2*e;p.happy=e>.45;p.by-=R(1.4*h*e);p.nod-=R(1.4*e);p.chest+=1.8*h*e;p.turn+=.5*Math.sin(i/8)*e}],
   angry:[48,(i,p)=>{const e=es(i,0,5,38,47);p.ang+=3*e;p.bl-=e;p.br-=e;p.nod+=3*e+(i%4<2&&i<28?1:0)*e;p.turn+=2*Math.sin(i/3)*e;p.chest+=2*e}],
   wow:[34,(i,p)=>{const e=es(i,0,3,22,32);p.big=e>.5;p.bl+=3.5*e;p.br+=3.5*e;p.j=Math.max(p.j,4.5*e);p.nod-=3*e;p.chest+=2*e}],
   yawn:[34,(i,p)=>{const e=es(i,0,12,20,32);p.j=Math.max(p.j,11*e);p.lid=e>.45?2:e>.15?Math.max(1,p.lid):p.lid;p.bl+=3*e;p.br+=3*e;p.nod-=4*e;p.chest+=3*e}],
   bye:[26,(i,p)=>{const e=es(i,0,5,14,24);p.nod+=7*e;if(e>.5)p.lid=2;p.smile+=.5*e}]};
  const run=n=>{if(ACTS[n]){act={n,i:0};next=''}};
  const step=()=>{if(!on)return;k++;const t=now(),p={j:0,smile:0,bl:0,br:0,ang:0,lid:0,gx:0,big:false,happy:false,turn:0,ph:k*.07,sway:.34,nod:0,by:0,chest:1.6*Math.sin(k*.13),look:null};
   p.nod=.7*Math.sin(k*.13-1);
   // рот за буквами: сам догоняет нужное раскрытие
   if(talking){const o=t<mHold?0:mQ>=0?mQ:mC?0:m*.6;m+=(o-m)*.72;mQ=-1;mC=0}else m*=.4;p.j=m<.8?0:m;
   if(talking){p.turn+=2.2*Math.sin(k*.09);p.nod+=.8*Math.sin(k*.21)}
   bw+=(bwT-bw)*.5;bwT*=.86;nd+=(ndT-nd)*.5;ndT*=.8;p.bl+=bw;p.br+=bw;p.nod+=nd;
   // моргает, иногда дважды
   if(--blink<=0){const b=-blink;p.lid=b===0||b===2?1:b===1?2:0;if(b>=3){blink=dbl?rnd(30,75):Math.random()<.18?3:rnd(30,75);dbl=!dbl&&blink===3}}
   // молчит: следит глазами и головой за мышью, иначе живёт сам
   const near=t-ptrT<3000&&!talking&&!doze;gaze+=((near?ptr:0)-gaze)*.35;turn+=((near?ptr*1.8:0)-turn)*.22;p.turn+=turn;p.look=gaze;
   if(!act&&!talking&&!doze&&!near&&k>=idleAt){idleAt=k+rnd(60,110);if(t-lastAct>26000){run('yawn');next='doze'}else run(['candle','window','candle','brow','hmm','draft','window'][Math.floor(Math.random()*7)])}
   if(act){const[n,f]=ACTS[act.n];f(act.i,p);if(++act.i>=n){act=null;if(next==='doze'){next='';doze=k;shot.dataset.doze=0}else if(next)run(next)}}
   if(doze){const e=sm((k-doze)/14);p.nod+=9*e;p.lid=e>.3?2:1;p.bl-=1.5*e;p.br-=1.5*e;if(k-doze===16)shot.dataset.doze=1}
   if(wakeT){const e=es(k-wakeT,0,1,6,13);p.big=e>.5;p.bl+=3*e;p.br+=3*e;p.nod-=2*e;p.j=Math.max(p.j,3*e);if(k-wakeT>13)wakeT=0}
   p.gx=Math.abs(p.look)<.6?0:R(p.look);p.turn=Math.max(-5,Math.min(5,p.turn));draw(p)};
  const wake=()=>{lastAct=now();if(next==='doze'&&act)next='';if(!doze)return;doze=0;shot.dataset.doze=0;wakeT=k};
  // свет на лице — в одном ритме со свечой в избе; свеча погашена — тёплого света нет, фигура темнее
  const lightTick=()=>{if(!on)return;const F=window.FXS,out=!!(F&&F.out&&F.out.desk),f=F&&F.f?Math.min(1,Math.max(0,(F.f-.88)/.12)):1;light.style.opacity=out?0:(.45+.3*f).toFixed(3);if(shot.dataset.dark!==(out?'1':'0'))shot.dataset.dark=out?1:0;raf=requestAnimationFrame(lightTick)};
  const WIDE='аоэaoАОЭAO',MID='еёиуыюяeiuyЕЁИУЫЮЯEIUY',SHUT='мбпmbpМБПMBP';
  dlg.addEventListener('pointermove',ev=>{wake();ptrT=now();const r=cv.getBoundingClientRect(),d=(ev.clientX-r.left-r.width/2)/(r.width*.5);ptr=Math.abs(d)<.3?0:Math.max(-2,Math.min(2,d*2.2))});
  ['keydown','pointerdown'].forEach(t=>dlg.addEventListener(t,wake));
  return{ready,start(){on=true;lit=-1;act=null;next='';talking=false;doze=wakeT=0;m=bw=bwT=nd=ndT=gaze=turn=0;blink=30;idleAt=k+80;lastAct=now();ptrT=-9e9;shot.dataset.doze=0;clearInterval(timer);timer=setInterval(step,FR);lightTick();step()},
   stop(){on=false;clearInterval(timer);cancelAnimationFrame(raf);talking=false;act=null;doze=0;shot.dataset.doze=0},
   act(n){wake();if(!ACTS[n])return;if(!act||act.i>ACTS[act.n][0]-8)run(n);else next=n},
   talk(v){talking=v;if(v)wake();mQ=-1;mC=0;mHold=0},
   ch(c){if(WIDE.includes(c))mQ=8.5;else if(MID.includes(c))mQ=Math.max(mQ,5);else if(SHUT.includes(c)||c===' ')mC=1;else mQ=Math.max(mQ,2)},
   punct(c){if(c==='?')bwT=3.2;else if(c==='!')ndT=3.5;else if(c==='.'||c==='…')(aft^=1)?ndT=2.6:bwT=1.8;else if(c==='—'||c===':')bwT=1.6},
   hold(ms){mHold=now()+ms}}})();
 let w=Math.floor(Math.random()*L.W.length),typing=0,after='';
 // после мудрости — подходящая сцена: про чего уставился и свечу сердится, про узкий экран удивляется, про внука хмыкает, про глазок щурится, про «не со зла» кивает, остальное ему смешно
 const nextAft=()=>['chuckle','chuckle','squint','angry','hmm','wow','hmm','squint','hmm','chuckle','nod','chuckle','brow','hmm','squint','nod','chuckle','brow','chuckle','hmm','chuckle','chuckle','squint','nod','chuckle','nod','squint','hmm','chuckle','hmm','squint','chuckle','hmm','nod','squint','chuckle','nod','squint','brow','chuckle','squint','hmm','brow','nod','nod','squint','nod','chuckle','chuckle','hmm','brow','hmm','squint','nod','brow','nod','chuckle','squint','hmm','squint','nod','chuckle','chuckle'][w];
 let cur='',busyT=false,byeW=0;
 // договорил: сцена к реплике; после прощания даёт дочитать и отпускает
 const fin=()=>{if(!after)return;const a=after;after='';setTimeout(()=>por.act(a),250);if(a==='bye')byeW=setTimeout(close,1500)};
 const say=t=>{clearTimeout(typing);cur=t;busyT=true;line.textContent='';let c=0;por.talk(true);
  // речь деда: по букве раз в 26 мс (рот ходит в своём спокойном ритме), на запятых и точках — пауза, рот в паузе закрыт
  const tick=()=>{const ch=t[c];line.textContent=t.slice(0,++c);por.ch(ch);if(c>=t.length){busyT=false;por.talk(false);fin();return}
   const pause=/[.!?…]/.test(ch)?300:/[,—:;]/.test(ch)?150:0;if(pause){por.hold(pause);por.punct(ch)}typing=setTimeout(tick,26+pause)};tick()};
 const btn=(t,f,primary)=>{const b=document.createElement('button');b.type='button';b.className='peep-choice'+(primary?' primary':'');b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f()});return b};
 const menu=()=>{box.replaceChildren(...L.q.map(([q,a],i)=>btn(q,()=>{por.act(i===1?'shifty':'nod');say(a)})),btn(L.more,()=>{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()},true),btn(L.bye,()=>{say(L.byeT);after='bye';box.replaceChildren()}))};
 /* плашка высотой с самую длинную реплику: невидимые копии всех реплик в той же ячейке сетки (ghost-stack), без замеров */
 {const p=line.parentElement,flow=document.createElement('span'),nm=p.querySelector('b');flow.append(...p.childNodes);p.replaceChildren(flow,...ghostLines([L.hi,L.byeT,...L.q.map(x=>x[1]),...L.W],nm));p.classList.add('ghost-stack')}
  /* портрет показываем только целиком: дед и комната за ним загружены */
 const warm=()=>por.ready.catch(()=>{});
 hit.addEventListener('pointerenter',warm,{once:true});hit.addEventListener('focus',warm,{once:true});
 const open=()=>{if(dlg.open)return;shot.classList.add('is-wait');warm().then(()=>shot.classList.remove('is-wait'));dlg.showModal();por.start();por.act('greet');menu();line.textContent='';clearTimeout(typing);typing=setTimeout(()=>{if(dlg.open)say(L.hi)},420);box.querySelector('button')?.focus()};
 const close=()=>{clearTimeout(typing);clearTimeout(byeW);after='';por.stop();if(dlg.open)dlg.close();hit.focus({preventScroll:true})};
 hit.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('vk-hint'))close()});
 const vkStep=e=>{e.stopPropagation();if(!dlg.open)return;if(busyT){clearTimeout(typing);busyT=false;line.textContent=cur;por.talk(false);fin()}else{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()}};
 dlg.querySelector('.vk-frame').addEventListener('click',vkStep);dlg.querySelector('.vk-line').addEventListener('click',vkStep);
 addEventListener('sitenav',()=>{if(dlg.open)close()});})();

// Портрет Виктора: рот, глаза и брови — пиксельные рисунки в сетке и палитре самого деда; сдвиги гладкие, на треть точки
function vkCore(lids,B){
 const HW=144,HH=197,BW=264,BH=272,N=3,W3=HW*N,H3=HH*N,BW3=BW*N,BH3=BH*N,O=new Uint32Array(BW3*BH3),S=new Uint32Array(HW*HH),BR=new Uint32Array(HW*HH);
 const rgb=(r,q,b)=>(255<<24|b<<16|q<<8|r)>>>0,R=Math.round,sm=t=>(t=t<0?0:t>1?1:t,t*t*(3-2*t));
 const P={k:[36,27,31],n:[85,48,33],m:[120,66,45],b:[142,84,58],t:[162,106,75],s:[188,126,92],l:[211,151,113],h:[233,187,144],0:[57,57,68],1:[69,69,82],2:[84,88,108],3:[108,113,133],4:[141,146,164],5:[159,164,180],6:[184,188,203],7:[221,224,234],
  e:[164,122,102],f:[156,138,138],D:[43,8,8],K:[14,5,7],C:[74,24,24],r:[112,44,40],R:[146,66,56],P:[172,90,74],y:[128,108,84],Y:[176,158,126],W:[206,192,160]};
 for(const c in P)P[c]=rgb(...P[c]);
 // рот: столбцы x=58..85, первая строка указана числом; low — на сколько опускается борода
 const top=["..00nDDKKKKKKKKKKKKKKDDn00.."],M={
 1:{y:98,low:2,r:["..00nnDDDDDDDDDDDDDDDDnn00..",".0nbDKKKKKKKKKKKKKKKKKKDbn0.",".nbtnDDKKKKKKKKKKKKKKDDntbn.",".mtssbbbttttttttttttbbbsstm.",".mtssslllllhhhllhhllllssstm.","..btssssslllllllllllsssstb..","...mbttbbbbbbbbbbbbbbttbm...","....2mm00000000000000mm2...."]},
 2:{y:98,low:6,r:[...top,".0nDDKnyYnYYYnYYYnYynKKDDn0.",".nmDKKKnynyyynyyynynKKKKDmn.",".nbnDKKKKKKKKKKKKKKKKKKDnbn.","..mbnDKKKCrrrrrrrrCKKKDnbm..","..mttnDDrrRRRRRRRRrrDDnttm..","...bssbnnnnrrrrrrnnnnbssb...","....bsslttttttttttttlssb....",".....bslllhhhllhhllllsb.....","......mbssssllllssssbm......",".......2nmbbbbbbbbmn2.......","........220000000022........"]},
 3:{y:98,low:9,r:[...top,".0nDDKyYYnYYWnWYYnYYyKKDDn0.",".nmDKKnyYnYYYnYYYnYynKKKDmn.",".nbDKKKnyKnyynyynKynKKKKDbn.",".mbnDKKKKKKKKKKKKKKKKKKDnbm.","..mbDKKKKKCrrrrrrCKKKKKDbm..","..mtnDKKCrRRRRRRRRrCKKDntm..","...btnDCrRRPPPrPPRRrCDntb...","...mstnDrRRPPPrPPRRrDntsm...","....bsstnnrrRRRRrrnntssb....",".....bsslttttttttttlssb.....","......bslllhhllhhlllsb......",".......mbsssslllssssbm......","........2nmbbbbbbbbmn2......",".........2200000000022......"]},
 4:{y:98,low:13,r:["...00nDDKKKKKKKKKKKKDDn00...","..0nDDKnyYYnYYYnYYynKKDDn0..","..nbDKKnyYynYYYnyYynKKKDbn..","..mbDKKKnynKnyynKnynKKKDbm..","..mbDKKKKKKKKKKKKKKKKKKDbm..","..mbDKKKKKKKKKKKKKKKKKKDbm..","..mtDKKKKKKKKKKKKKKKKKKDtm..","...bnDKKKKKKCCCCCCKKKKDnb...","...btDKKKKCrrrrrrrrCKKDtb...","...mtnDKKCrRRRRRRRRrCDntm...","....btnDCrRRPPrPPRRrDntb....","....bstnDrRRPPrPPRRrnstb....","....mbstnnrRRPPPRRrnntsb....",".....bssttnnrrrrnnnttssb....","......bsslttttttttlssb......",".......bslllhhllhlllsb......","........mbsssllllssbm.......",".........2nmbbbbbmn2........","..........2200000022........"]},
 5:{y:97,low:5,r:[".nn......................nn.", ".nmDn00000nnnnnnnn00000nDmn.", ".0bmDDnyYnYYYnYYYnYynKDDmb0.", "..mbnDKnYnYYYnYYYnYnKKDnbm..", "..mstnDKnynyynyynynKKDntsm..", "...estnDDKKKKKKKKKKDDntse...", "...4esstnnDDDDDDDDnntsse4...", "....4esslttttttttttlsse4....", ".....4fesllhhhllhhlsef4.....", "......44fetsslllsstef44.....", ".......454feteeteetf454.....", "........5f4ff5ff4f5f5.......", ".........4.54.45.4.........."]},
 6:{y:97,low:8,r:[".nn......................nn.", ".nmDn00000nnnnnnnn00000nDmn.", ".0bmDDnyYnYYYnYYYnYynKDDmb0.", "..mbnDKnYnYYYnYYYnYnKKDnbm..", "..mstnDKnynyynyynynKKDntsm..", "...bstnDKKKKKKKKKKKKDntsb...", "...mbstnDKCrrrrrrrCKDntsbm..", "....esstnDrRRRRRRRrDntsse...", "....4esstnrRRPPPRRrntsse4...", ".....4esslnnrrrrrnnlsse4....", "......4feslltttttllsef4.....", ".......44fesslhlssef44......", "........45feteeteef54.......", ".........5f4ff5ff4f5........", "..........4.54.45.4........."]}};
 for(const k in M){const m=M[k];m.h=m.r.length;m.d=new Uint32Array(28*m.h);m.r.forEach((s,y)=>{if(s.length!==28)throw k+':'+y+':'+s.length;for(let x=0;x<28;x++)m.d[y*28+x]=s[x]==='.'?0:P[s[x]]})}
 // усы нависают на рот отдельными волосками
 for(const k of[2,3,4,5,6])for(const[x,y,c]of[[5,98,'2'],[8,98,'3'],[9,98,'1'],[12,98,'2'],[17,98,'1'],[19,98,'3'],[22,98,'2'],[8,99,'2'],[19,99,'1']])M[k].d[(y-M[k].y)*28+x]=P[c];
 // без губы и без бровей: под ними борода и кожа, чтобы ничего не тянулось
 const cp=(l)=>{const a=l.slice();return a},set=(a,x,y,c)=>{a[y*HW+x]=P[c]};
 const brow=new Uint32Array(HW*HH);
 {const a=lids[0];for(let y=51;y<60;y++)for(let x=43;x<102;x++){if(x>65&&x<78)continue;const c=a[y*HW+x],r=c&255,b=c>>16&255;
   const hair=b>r&&(y<58||x<50||x>93)&&!(x<46&&y<55)&&!(x>99&&y<57),sh=(y===57||y===58)&&r<=90&&x>51&&x<93;if(hair||sh)brow[y*HW+x]=c}}
 const base=k=>{const a=cp(lids[k]);for(let y=51;y<60;y++)for(let x=43;x<102;x++)if(brow[y*HW+x])set(a,x,y,y<54?'l':y<56?((x+y)&3?'s':'l'):y<58?'s':(x>52&&x<62||x>80&&x<91)?'b':'t');return a};
 const F=[base(0),base(1),base(2)],nolip=a=>{for(let y=99;y<107;y++)for(let x=57;x<87;x++){const d=106-y;a[y*HW+x]=lids[0][(107+(d%6))*HW+x]}return a};
 // закрытые веки: мягкая дуга вместо щели с просветами
 const skin=(a,x0,x1,y0,y1,f)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)set(a,x,y,f(x,y))};
 const eye=(a,mx,rows,y0)=>rows.forEach((s,j)=>[...s].forEach((c,i)=>{if(c!=='.')set(a,mx?143-46-i+0:46+i,y0+j,c)}));
 // левый глаз x=46..63; правый — зеркально (x=97..80)
 const SHUT=["....btssssttbbn...","...bttsssssstbbn..","..mbtttttttttbmn..",".nDnmbbbbbbbmnDk..","..mbDDDDDDDDDDn...","...bssttttttssb..."];
 const HAPPY=["....bttssttbb....","...bmnDDDDDnmb...","..mnDDDDDDDDDnm..","m.nDDnbttttbnDDn.",".mmnbttssssttbnn.","..bttssllllsstb..","m.bttsllllllstb.."];
 for(const mx of[0,1]){eye(F[2],mx,SHUT,60)}
 const H=cp(F[2]);for(const mx of[0,1])eye(H,mx,HAPPY,60);
 // взгляд вбок: зрачок ходит внутри того же глаза, ресницы остаются его
 const G={};for(const g of[-2,-1,1,2]){const a=cp(F[0]);for(const[x0,ce]of[[51,55],[83,87]]){const c=ce+(g<0?Math.floor(g*1.2):Math.ceil(g*1.2));
   "0234543200".slice(0,10).split('').forEach((q,i)=>set(a,x0+i,62,q));"D345654320".split('').forEach((q,i)=>set(a,x0+i,63,q));"nbstttstbn".split('').forEach((q,i)=>set(a,x0+i,64,q));
   for(let x=x0;x<x0+10;x++)set(a,x,61,x===x0?'n':'D');
   set(a,c-1,62,'0');set(a,c+2,62,'0');set(a,c-1,63,'1');set(a,c+2,63,'1');for(const x of[c,c+1]){set(a,x,62,'K');set(a,x,63,'K');set(a,x,64,'D')}set(a,c,62,'4')}G[g]=a}
 const BIG=cp(F[0]);for(const[x0,x1]of[[50,64],[81,97]])for(const y of[60,61])for(let x=x0;x<x1;x++)BIG[y*HW+x]=F[0][(y+1)*HW+x];
 const UU=new Float32Array(HW*(HH+1)),VV=new Float32Array(HW*(HH+1)),VB=new Float32Array(HW),TU=new Float32Array(W3),SA=new Float32Array(HH+1),SB=new Float32Array(HH+1),SC=new Float32Array(HH+1),EX=new Float32Array(HH+1),buf=new Uint32Array(W3*H3);
 function head(p){
  S.set(p.happy?H:!p.lid&&p.big?BIG:!p.lid&&p.gx?G[Math.max(-2,Math.min(2,p.gx))]:F[p.lid]);
  if(p.ang>1.4)for(const[x,y,c]of[[69,52,'m'],[69,53,'n'],[69,54,'n'],[69,55,'n'],[69,56,'n'],[70,57,'n'],[74,52,'m'],[74,53,'n'],[74,54,'n'],[74,55,'n'],[74,56,'n'],[73,57,'n'],[71,58,'b'],[72,58,'b']])set(S,x,y,c);
  const J=p.j*1.18,lv=p.happy&&J>1.5?(J<4.6?5:6):J<1?0:J<4?1:J<7.6?2:J<11?3:4,ms=lv?M[lv]:null;if(ms)nolip(S);
  const tx=p.turn*.95,soft=p.happy?.35:1;
  for(let y=0;y<=HH;y++){SA[y]=1-.35*sm((y-110)/80);SB[y]=2.6*p.sway*Math.sin(p.ph+y/21)*sm((y-112)/70);SC[y]=1.6*p.sway*Math.sin(p.ph+y/15+1)*sm((y-58)/50);EX[y]=1-.4*sm((y-110)/86)}
  for(let x=0;x<HW;x++){const dx=x-72,ad=Math.abs(dx),w=1-sm((ad-20)/24),a=1-sm((ad-10)/10),inn=1-sm((ad-6)/20),tq=1-(dx/62)**2,tu=tq>0?p.turn*Math.sqrt(tq):0,sd=3.2*p.smile*Math.exp(-(((ad-17)/9)**2)),sc=1.5*p.smile*Math.exp(-(((ad-22)/12)**2)),side=sm((ad-36)/14),zz=0,br=dx<0?p.bl:p.br;
   VB[x]=ad<36?Math.min(3.2,-br+p.ang*(.35+inn)):0;
   for(let y=0,i=x;y<=HH;y++,i+=HW){let v=0;const yz=y+zz;
    if(J&&w&&y>80)v=J*soft*w*EX[y]*(a*sm((y-97)/(6+J))+(1-a)*sm((yz-88)/26));
    if(p.smile&&y>50&&y<130)v-=sd*Math.exp(-(((yz-93)/9)**2))+sc*Math.exp(-(((y-74)/8)**2));
    VV[i]=v;UU[i]=tu*SA[y]+SB[y]+SC[y]*side}}
  for(let y=0;y<HH;y++)for(let q=0;q<3;q++){const f=(q-1)/3,y2=f<0?(y?y-1:0):y+1,fa=f<0?-f:f,yy=y+f,r1=y*HW,r2=y2*HW,brows=y>40&&y<70,mth=ms&&y>=96&&y<118,my=mth?R(yy)-ms.y:0;let o=(y*3+q)*W3;
   for(let x=0;x<HW;x++){const u1=UU[r1+x],v1=VV[r1+x],u=u1+(UU[r2+x]-u1)*fa,Y=Math.floor(yy-v1-(VV[r2+x]-v1)*fa+.5),row=Y>=0&&Y<HH?Y*HW:-1,bq=brows&&x>36&&x<108?Math.floor(yy-VB[x]+.5)*HW:-1;
    for(let s=-1;s<2;s++){const xq=x+s/3,X=Math.floor(xq-u+.5);let c=0;
     if(X>=0&&X<HW){if(row>=0)c=S[row+X];if(bq>=0){const b=brow[bq+X];if(b)c=b}}
     if(mth&&my>=0&&my<ms.h){const mx=Math.floor(xq-tx+.5)-58;if(mx>=0&&mx<28){const m=ms.d[my*28+mx];if(m)c=m}}
     buf[o++]=c}}}}
 return p=>{head(p);let last=-1;
  for(let yi=0;yi<BH3;yi++){const y=(yi-1)/N,sy=R(y-p.by+p.chest*sm((190-(y-p.by))/70)),o=yi*BW3;if(sy<0||sy>=BH){O.fill(0,o,o+BW3);last=-1;continue}if(sy===last){O.copyWithin(o,o-BW3,o);continue}last=sy;for(let x=0,i=o,b=sy*BW;x<BW;x++,b++){const c=B[b];O[i++]=c;O[i++]=c;O[i++]=c}}
  const oy=R((p.nod+p.by)*N);for(let yi=0;yi<H3;yi++){const Y=yi+oy;if(Y<0||Y>=BH3)continue;for(let xi=0,i=yi*W3,o=Y*BW3+60*N;xi<W3;xi++,i++,o++){const c=buf[i];if(c>>>24>127)O[o]=c}}
  return O}}
