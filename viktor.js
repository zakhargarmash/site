// Виктор Корнеплод (из app.js сайта v1, строки 590–666): дыхание, борода, моргание, взгляд на свечу, разговор. Нужны: .gl-vk/.gl-hit/#vk-view, oak-viktor.css, картинки из assets/.
// Виктор Корнеплод в горнице «Записок»: дышит, качает бородой, моргает, косится на свечу; нажатие — разговор
(()=>{const vk=window.VK.vk,fl=window.VK.fl,hit=document.querySelector('.hs[data-hs=vik]'),dlg=document.getElementById('vk-view');if(!vk||!hit||!dlg)return;
 const ghostLines=(lines,lead)=>lines.map(t=>{const g=document.createElement('span');g.className='ghost-line';g.setAttribute('aria-hidden','true');if(lead)g.append(lead.cloneNode(true),' ');g.append(t);return g});
 const EN=window.SITE_LANG==='en',shot=dlg.querySelector('.vk-shot'),line=dlg.querySelector('.vk-line span'),box=dlg.querySelector('.vk-choices');
 const T=[[0,2200],[11,90],[2,110],[11,90],[0,1800],[3,1300],[0,1600],[4,1300],[0,1400],[6,900],[7,1100],[6,700],[0,1800],[8,1200],[0,1500],[5,1000]];
 let k=0,look=0,lt=0;const setF=f=>{vk.dataset.f=f};
 // пока с ним говорят — чуть поворачивает голову и смотрит на зрителя, изредка моргает
 const step=()=>{if(look){setTimeout(step,200);return}const[f,ms]=T[k];setF(f);k=(k+1)%T.length;setTimeout(step,ms)};step();
 const gaze=()=>{if(!look)return;setF(2);lt=setTimeout(()=>{if(look)setF(9);lt=setTimeout(gaze,2500+Math.random()*2500)},110)};
 const turn=on=>{clearTimeout(lt);look=on?1:0;setF(11);lt=setTimeout(()=>{if(on){setF(9);lt=setTimeout(gaze,2500)}else{k=0;setF(0)}},140)};
 if(fl){const fs=[0,1,0,2,0,3,1,0];let n=0;const flick=()=>{fl.dataset.f=fs[n=(n+1)%fs.length];setTimeout(flick,90+Math.random()*160)};flick()}
 const L=EN?{
  hi:"Be well, youth. Sit, since thou camest: standing in a hut brings a draught into the head. Ask while the candle burns.",
  q:[["What's where here, grandpa?","Hearken. On the main page — the master himself. In “Projects” — what he made with his hands. In “Blog” — what he made but finished not, and what he drew when words failed him. Lost? Come to me. I have not left this place in a long while."],
   ["When are there new posts?","When the master writes them. And he will write them when he finishes. And he will finish when he starts. This wisdom is round as a wheel: grab it from any side — it rolls."]],
  more:"Give me wisdom",bye:"Farewell, grandpa",byeT:"Go. Thou wilt find the door thyself: it is where it was when thou camest.",
  W:["I am three hundred years old, youth. Two hundred and ninety-nine of them I was a draft.","They drew me grey, then coloured me in. Now my eyes match. I rejoice like a babe.","Youth, why starest thou at me so long? The blog is in the window. In the window, I say.","Blow not out the candle. Blow it out — the master will draw it anew, and I shall sit in the dark till the next update.","Reload the page — grandpa will say the same. That is not old age. That is code.","On a narrow screen I hide beneath the blog. Seek me not. When needed, I shall come out myself."]}
 :{hi:"Здрав будь, отрок. Садись, коли пришёл: в избе стоять — к сквозняку в голове. Спрашивай, пока свеча горит.",
  q:[["Что тут где, дед?","Слушай. На главной — сам мастер. В «Проектах» — что он руками наделал. В «Блоге» — что наделал, да не доделал, и что нарисовал, коли словами не смог. Заблудишься — ко мне. Я отсюда давно не выхожу."],
   ["Когда новые записи?","Когда мастер напишет. А напишет, когда допишет. А допишет, когда начнёт. Мудрость сия круглая, как колесо: с какой стороны ни возьмись — едет."]],
  more:"Дай мудрость",bye:"Бывай, дед",byeT:"Ступай. Дверь сам найдёшь: она там же, где была, когда ты пришёл.",
  W:["Мне триста лет, отрок. Из них двести девяносто девять я был черновиком.","Нарисовали меня серым, потом раскрасили. Теперь вот глаза одинаковые. Радуюсь, как дитё.","Отрок, чего ты на меня так долго смотришь? Блог — вон, в окне. В окне, говорю.","Свечу не задувай. Задуешь — мастер дорисует, а мне сидеть в темноте до следующего обновления.","Обновишь страницу — дед скажет то же самое. Сие не старость. Сие код.","На узком экране я под блогом прячусь. Не ищи. Надо будет — сам выйду.","Не возжелай лешего, отрок: ярлык дуболожца местного не стоит дупла древесного."]};
 // крупный план. Кадр головы = глаза (0 открыты, 1 прикрыты, 2 закрыты, 3 влево, 4 вправо) × брови (0, 1 вверх, 2 вниз) × рот (0..2) × борода (0, вправо, влево)
 const head=dlg.querySelector('.vk-phead'),body=dlg.querySelector('.vk-pbody'),light=dlg.querySelector('.vk-plight'),por=(()=>{
  // e глаза (0 открыты, 1 прикрыты, 2 закрыты, 3 влево, 4 вправо), br брови, m рот, s борода; смещения в пикселях арта: голова hx/nd, вдох bb (грудь) и bh (голова), by — общий подскок
  let e=0,br=0,m=0,s=0,hx=0,nd=0,bb=0,bh=0,by=0,gz=0,on=false,talking=false,dozing=false,busy=0,tm=[],lastAct=0,ptrT=0,ptrG=0,gHold=0,mT=0,mQ=-1,mC=0,mHold=0,raf=0,aft=0;
  const EG=[0,3,4],now=()=>performance.now(),rnd=(a,b)=>a+Math.random()*(b-a);
  const draw=()=>{head.style.backgroundPosition=((m*3+s)/8*100)+'% '+((e*3+br)/14*100)+'%';head.style.translate=(hx*100/144)+'% '+((nd-bh+by)*100/197)+'%';body.style.translate='0 '+((by-bb)*100/272)+'%'};
  const at=(f,ms)=>{const t=setTimeout(f,ms);tm.push(t);return t};
  const seq=steps=>{busy++;let t=0;for(const[ms,f]of steps){at(()=>{f();draw()},t);t+=ms}at(()=>{busy--},t);return t};
  // взгляд переводится через прикрытые веки, как у человека
  const look=g=>{if(g===gz||busy||dozing)return;gz=g;seq([[70,()=>{e=1}],[0,()=>{e=EG[gz]}]])};
  const blink=()=>{if(!on)return;let next=rnd(2600,6200);if(!busy&&!dozing){seq([[50,()=>{e=1}],[70,()=>{e=2}],[50,()=>{e=1}],[0,()=>{e=EG[gz]}]]);if(Math.random()<.15)next=260}at(blink,next)};
  // дыхание: грудь поднимается, голова следом; выдох в том же порядке. Борода при дыхании не качается
  const breathe=()=>{if(!on)return;const k=dozing?1.7:1;bb=1;draw();at(()=>{bh=1;draw()},330*k);at(()=>{bb=0;draw()},2300*k);at(()=>{bh=0;draw()},2630*k);at(breathe,4700*k)};
  const ACTS={
   greet:()=>seq([[320,()=>{e=3;gz=0}],[70,()=>{e=1}],[260,()=>{e=0;br=1}],[70,()=>{nd=1}],[130,()=>{nd=2}],[80,()=>{nd=1;br=0}],[0,()=>{nd=0}]]),
   nod:()=>seq([[70,()=>{nd=1}],[140,()=>{nd=2}],[80,()=>{nd=1;s=1}],[110,()=>{nd=0}],[0,()=>{s=0}]]),
   shifty:()=>seq([[70,()=>{e=1}],[400,()=>{e=3;hx=-1;s=1}],[70,()=>{e=1;hx=0;s=0}],[400,()=>{e=4;hx=1;s=2}],[70,()=>{e=1;hx=0;s=0}],[0,()=>{e=EG[gz]}]]),
   brow:()=>seq([[900,()=>{br=1}],[0,()=>{br=0}]]),
   squint:()=>seq([[1400,()=>{e=1;br=2}],[0,()=>{e=EG[gz];br=0}]]),
   hmm:()=>seq([[500,()=>{br=2}],[70,()=>{e=1}],[1100,()=>{e=4}],[70,()=>{e=1}],[0,()=>{e=EG[gz];br=0}]]),
   rest:()=>seq([[220,()=>{e=1}],[700,()=>{e=2}],[220,()=>{e=1}],[0,()=>{e=EG[gz]}]]),
   candle:()=>seq([[70,()=>{e=1}],[rnd(1100,1900),()=>{e=3}],[70,()=>{e=1}],[0,()=>{e=EG[gz]}]]),
   window:()=>seq([[70,()=>{e=1}],[rnd(1000,1700),()=>{e=4}],[70,()=>{e=1}],[0,()=>{e=EG[gz]}]]),
   draft:()=>seq([[260,()=>{s=1}],[160,()=>{s=0}],[220,()=>{s=2}],[0,()=>{s=0}]]),
   chuckle:()=>seq([[120,()=>{e=1;m=1;br=1}],[110,()=>{by=-1;s=1}],[110,()=>{by=0;s=0}],[110,()=>{by=-1;s=2}],[110,()=>{by=0;s=0}],[110,()=>{by=-1;s=1}],[160,()=>{by=0;s=0;m=0}],[0,()=>{e=EG[gz];br=0}]]),
   bye:()=>seq([[120,()=>{nd=1}],[520,()=>{nd=2;e=2}],[150,()=>{nd=1;e=1}],[0,()=>{nd=0;e=EG[gz]}]])};
  const idle=()=>{if(!on)return;if(!talking&&!busy&&!dozing&&now()-ptrT>3000){if(now()-lastAct>26000)doze();else{const k=['candle','window','candle','rest','brow','hmm','draft'];ACTS[k[Math.floor(Math.random()*k.length)]]()}}at(idle,rnd(5000,9000))};
  // следит глазами за указателем, когда молчит
  const follow=()=>{if(!on)return;if(!talking&&!busy&&!dozing){const t=now();if(t-ptrT<3000){if(ptrG!==gz&&t>gHold){look(ptrG);gHold=t+450}}else if(gz)look(0)}at(follow,180)};
  const doze=()=>{dozing=true;busy++;gz=0;e=1;draw();at(()=>{e=2;nd=1;draw()},500);at(()=>{nd=2;draw();shot.dataset.doze=1},1300)};
  const wake=()=>{lastAct=now();if(!dozing)return;dozing=false;busy--;shot.dataset.doze=0;seq([[110,()=>{e=0;br=1;nd=0;by=-1}],[520,()=>{by=0}],[0,()=>{br=0}]])};
  // свет на лице — в одном ритме со свечой в избе; свеча погашена — тёплого света нет, фигура темнее
  const lightTick=()=>{if(!on)return;const F=window.FXS,out=!!(F&&F.out&&F.out.desk),f=F&&F.f?Math.min(1,Math.max(0,(F.f-.88)/.12)):1;light.style.opacity=out?0:(.45+.3*f).toFixed(3);if(shot.dataset.dark!==(out?'1':'0'))shot.dataset.dark=out?1:0;raf=requestAnimationFrame(lightTick)};
  // рот идёт за текстом: открытые гласные — шире, «м/б/п» и паузы — закрыт; не чаще ~11 раз в секунду
  const WIDE='аоэaoАОЭAO',MID='еёиуыюяeiuyЕЁИУЫЮЯEIUY',SHUT='мбпmbpМБПMBP';
  const mouth=()=>{if(!talking||!on)return;if(now()>=mHold){let o=mQ>=0?mQ:(mC?0:(m?m-1:0));if(o===m&&m>0)o=m-1;m=o;draw()}mQ=-1;mC=0;mT=setTimeout(mouth,88)};
  dlg.addEventListener('pointermove',ev=>{wake();ptrT=now();const r=head.getBoundingClientRect(),c=r.left+r.width/2,w=r.width*.3;ptrG=ev.clientX<c-w?1:ev.clientX>c+w?2:0});
  ['keydown','pointerdown'].forEach(t=>dlg.addEventListener(t,wake));
  return{start(){on=true;e=br=m=s=hx=nd=bb=bh=by=gz=0;busy=0;dozing=false;lastAct=now();ptrT=0;shot.dataset.doze=0;draw();at(blink,2200);at(breathe,500);at(idle,6000);at(follow,1500);lightTick()},
   stop(){on=false;tm.forEach(clearTimeout);tm=[];clearTimeout(mT);cancelAnimationFrame(raf);talking=false;dozing=false;busy=0;m=s=hx=nd=by=0;draw()},
   act(n){wake();if(!ACTS[n])return;if(!busy)ACTS[n]();else at(()=>{if(!busy&&on)ACTS[n]()},340)},
   talk(v){talking=v;clearTimeout(mT);if(v){wake();mQ=-1;mC=0;mHold=0;if(gz&&!busy)look(0);mT=setTimeout(mouth,40)}else{m=0;draw()}},
   ch(c){if(WIDE.includes(c))mQ=2;else if(MID.includes(c))mQ=Math.max(mQ,1);else if(SHUT.includes(c)||c===' ')mC=1},
   punct(c){if(busy)return;if(c==='?')ACTS.brow();else if(c==='!')ACTS.nod();else if((c==='.'||c==='…')&&Math.random()<.35)(aft^=1)?ACTS.nod():seq([[50,()=>{e=1}],[70,()=>{e=2}],[50,()=>{e=1}],[0,()=>{e=EG[gz]}]])},
   hold(ms){mHold=now()+ms;m=0;draw()}}})();
 let w=Math.floor(Math.random()*L.W.length),typing=0,after='',an=0;const AFT=['chuckle','squint','chuckle','brow','hmm'],nextAft=()=>AFT[an++%AFT.length];
 let cur='',busyT=false;
 const say=t=>{clearTimeout(typing);cur=t;busyT=true;line.textContent='';let c=0;por.talk(true);
  // речь деда: по букве раз в 26 мс (рот ходит в своём спокойном ритме), на запятых и точках — пауза, рот в паузе закрыт
  const tick=()=>{const ch=t[c];line.textContent=t.slice(0,++c);por.ch(ch);if(c>=t.length){busyT=false;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}return}
   const pause=/[.!?…]/.test(ch)?300:/[,—:;]/.test(ch)?150:0;if(pause){por.hold(pause);por.punct(ch)}typing=setTimeout(tick,26+pause)};tick()};
 const btn=(t,f,primary)=>{const b=document.createElement('button');b.type='button';b.className='peep-choice'+(primary?' primary':'');b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f()});return b};
 const menu=()=>{box.replaceChildren(...L.q.map(([q,a],i)=>btn(q,()=>{por.act(i===1?'shifty':'nod');say(a)})),btn(L.more,()=>{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()},true),btn(L.bye,()=>{say(L.byeT);after='bye';box.replaceChildren();setTimeout(close,L.byeT.length*30+1600)}))};
 /* плашка высотой с самую длинную реплику: невидимые копии всех реплик в той же ячейке сетки (ghost-stack), без замеров */
 {const p=line.parentElement,flow=document.createElement('span'),nm=p.querySelector('b');flow.append(...p.childNodes);p.replaceChildren(flow,...ghostLines([L.hi,L.byeT,...L.q.map(x=>x[1]),...L.W],nm));p.classList.add('ghost-stack')}
 const reserve=()=>{};
 /* портрет из трёх слоёв (фон, тело, голова): грузим их заранее, а показываем только все вместе — иначе тело появлялось без головы */
 const layers=[...shot.querySelectorAll('.vk-pbg,.vk-pbody,.vk-phead')].map(i=>(getComputedStyle(i).backgroundImage.match(/url\("?([^")]+)"?\)/)||[])[1]).filter(Boolean);
 let ready=null;const warm=()=>ready||(ready=Promise.all(layers.map(u=>{const im=new Image();im.src=u;return im.decode().catch(()=>{})})));
 hit.addEventListener('pointerenter',warm,{once:true});hit.addEventListener('focus',warm,{once:true});
 const open=()=>{if(dlg.open)return;shot.classList.add('is-wait');warm().then(()=>shot.classList.remove('is-wait'));turn(1);dlg.showModal();por.start();por.act('greet');menu();reserve();line.textContent='';clearTimeout(typing);typing=setTimeout(()=>{if(dlg.open)say(L.hi)},420);box.querySelector('button')?.focus()};
 const close=()=>{clearTimeout(typing);por.stop();if(dlg.open)dlg.close();turn(0);hit.focus({preventScroll:true})};
 hit.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('vk-hint'))close()});
 const vkStep=e=>{e.stopPropagation();if(!dlg.open)return;if(busyT){clearTimeout(typing);busyT=false;line.textContent=cur;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}}else{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()}};
 dlg.querySelector('.vk-frame').addEventListener('click',vkStep);dlg.querySelector('.vk-line').addEventListener('click',vkStep);dlg.addEventListener('close',()=>{if(look)turn(0)});
 addEventListener('sitenav',()=>{if(dlg.open)close()});addEventListener('resize',()=>{if(dlg.open){const t=line.textContent;reserve();line.textContent=t}})})();

