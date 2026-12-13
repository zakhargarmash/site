// Виктор Корнеплод (из app.js сайта v1, строки 590–666): дыхание, борода, моргание, взгляд на свечу, разговор. Нужны: .gl-vk/.gl-hit/#vk-view, oak-viktor.css, картинки из assets/.
// Виктор Корнеплод в горнице «Записок»: дышит, качает бородой, моргает, косится на свечу; нажатие — разговор
(()=>{const vk=document.querySelector('.gl-vk'),fl=document.querySelector('.gl-flame'),hit=document.querySelector('.gl-hit'),dlg=document.getElementById('vk-view');if(!vk||!hit||!dlg)return;
 const EN=typeof SITE_LANG!=='undefined'&&SITE_LANG==='en',shot=dlg.querySelector('.vk-shot'),line=dlg.querySelector('.vk-line span'),box=dlg.querySelector('.vk-choices');
 const T=[[0,900],[2,500],[4,1100],[2,400],[0,500],[3,700],[0,500],[1,1100],[0,300],[5,110],[0,700],[6,1400],[7,1100],[8,110],[6,600],[0,800],[2,500],[4,1000],[2,400],[0,600],[3,700]];
 let k=0,look=0,lt=0;const setF=f=>{vk.dataset.f=f};
 // пока с ним говорят — чуть поворачивает голову и смотрит на зрителя, изредка моргает
 const step=()=>{if(look){setTimeout(step,200);return}const[f,ms]=T[k];setF(f);k=(k+1)%T.length;setTimeout(step,ms)};step();
 const gaze=()=>{if(!look)return;setF(10);lt=setTimeout(()=>{if(look)setF(9);lt=setTimeout(gaze,2500+Math.random()*2500)},110)};
 const turn=on=>{clearTimeout(lt);look=on?1:0;setF(11);lt=setTimeout(()=>{if(on){setF(9);lt=setTimeout(gaze,2500)}else{k=0;setF(0)}},140)};
 if(fl){const fs=[0,1,0,2,0,3,1,0];let n=0;const flick=()=>{fl.dataset.f=fs[n=(n+1)%fs.length];setTimeout(flick,90+Math.random()*160)};flick()}
 const L=EN?{
  hi:"Be well, youth. Sit, since thou camest: standing in a hut brings a draught into the head. Ask while the candle burns.",
  q:[["What's where here, grandpa?","Hearken. In “Profile” — the master and his holy fools. In “Projects” — what he made with his hands. Here, in “News” — what he made but finished not, and what he drew when words failed him. Lost? Come to me. I have not left this place in a long while."],
   ["How do I leave a word under a post?","Under every post there is room for thy word. Write thy name, not a nickname — I am old, 'tis easier for me. The master reads each word before hanging it on the wall. Curses he hangs not. Praise he hangs faster. This is an observation, not advice."],
   ["When is there new news?","When the master writes them. And he will write them when he finishes. And he will finish when he starts. This wisdom is round as a wheel: grab it from any side — it rolls."]],
  more:"Give me wisdom",bye:"Farewell, grandpa",byeT:"Go. Thou wilt find the door thyself: it is where it was when thou camest.",
  W:["I am three hundred years old, youth. Two hundred and ninety-nine of them I was a draft.","They drew me grey, then coloured me in. Now my eyes match. I rejoice like a babe.","Youth, why starest thou at me so long? The news is there, to the left. Left, I say.","Blow not out the candle. Blow it out — the master will draw it anew, and I shall sit in the dark till the next update.","Reload the page — grandpa will say the same. That is not old age. That is code.","On a narrow screen I hide beneath the news. Seek me not. When needed, I shall come out myself."]}
 :{hi:"Здрав будь, отрок. Садись, коли пришёл: в избе стоять — к сквозняку в голове. Спрашивай, пока свеча горит.",
  q:[["Что тут где, дед?","Слушай. В «Профиле» — мастер и его юродивые. В «Проектах» — что он руками наделал. Тут, в «Вестях», — что наделал, да не доделал, и что нарисовал, коли словами не смог. Заблудишься — ко мне. Я отсюда давно не выхожу."],
   ["Как оставить слово под вестью?","Под каждой вестью место есть для твоего слова. Имя пиши, а не кличку — я старый, мне так проще. Мастер слово прочтёт, прежде чем на стену повесить. Ругань не вешает. Похвалу вешает быстрее. Сие наблюдение, а не совет."],
   ["Когда новые вести?","Когда мастер напишет. А напишет, когда допишет. А допишет, когда начнёт. Мудрость сия круглая, как колесо: с какой стороны ни возьмись — едет."]],
  more:"Дай мудрость",bye:"Бывай, дед",byeT:"Ступай. Дверь сам найдёшь: она там же, где была, когда ты пришёл.",
  W:["Мне триста лет, отрок. Из них двести девяносто девять я был черновиком.","Нарисовали меня серым, потом раскрасили. Теперь вот глаза одинаковые. Радуюсь, как дитё.","Отрок, чего ты на меня так долго смотришь? Вести — там, левее. Левее, говорю.","Свечу не задувай. Задуешь — мастер дорисует, а мне сидеть в темноте до следующего обновления.","Обновишь страницу — дед скажет то же самое. Сие не старость. Сие код.","На узком экране я под вестями прячусь. Не ищи. Надо будет — сам выйду.","Не возжелай лешего, отрок: ярлык дуболожца местного не стоит дупла древесного."]};
 // крупный план. Кадр головы = глаза (0 открыты, 1 прикрыты, 2 закрыты, 3 влево, 4 вправо) × брови (0, 1 вверх, 2 вниз) × рот (0..2) × борода (0, вправо, влево)
 const head=dlg.querySelector('.vk-phead'),light=dlg.querySelector('.vk-plight'),por=(()=>{let e=0,br=0,m=0,s=0,talking=false,on=false,tm=[],mt=0,busy=0,idleT=0,dozing=false,lastAct=0;
  const draw=()=>{head.style.backgroundPosition=((m*3+s)/8*100)+'% '+((e*3+br)/14*100)+'%'};
  const at=(f,ms)=>{const t=setTimeout(f,ms);tm.push(t);return t};
  const seq=(steps)=>{busy++;let t=0;for(const[ms,f]of steps){at(f,t);t+=ms}at(()=>{busy--},t);return t};
  const set=(o)=>{if('e'in o)e=o.e;if('br'in o)br=o.br;if('nod'in o)shot.dataset.nod=o.nod;draw()};
  const blink=()=>{if(!on)return;if(!busy&&!dozing&&e===0)seq([[60,()=>set({e:1})],[90,()=>set({e:2})],[60,()=>set({e:1})],[0,()=>set({e:0})]]);at(blink,3200+Math.random()*3800)};
  const breathe=()=>{if(!on)return;const k=dozing?2:1.25;shot.dataset.up=1;at(()=>{shot.dataset.up=2},350*k);at(()=>{s=1;draw()},700*k);at(()=>{shot.dataset.up=1},1700*k);at(()=>{shot.dataset.up=0;s=0;draw()},2000*k);at(()=>{s=2;draw()},2600*k);at(()=>{s=0;draw()},3200*k);at(breathe,3900*k)};
  // сценки, пока дед молчит
  const ACTS={
   left:()=>seq([[1600,()=>set({e:3})],[0,()=>set({e:0})]]),
   right:()=>seq([[1600,()=>set({e:4})],[0,()=>set({e:0})]]),
   shifty:()=>seq([[900,()=>set({e:3})],[900,()=>set({e:4})],[0,()=>set({e:0})]]),
   brow:()=>seq([[1100,()=>set({br:1})],[0,()=>set({br:0})]]),
   squint:()=>seq([[1600,()=>set({e:1,br:2})],[0,()=>set({e:0,br:0})]]),
   nod:()=>seq([[260,()=>set({nod:1})],[0,()=>set({nod:0})]]),
   hmm:()=>seq([[900,()=>set({br:2})],[1200,()=>set({e:4,br:2})],[0,()=>set({e:0,br:0})]]),
   rest:()=>seq([[2200,()=>set({e:1})],[0,()=>set({e:0})]])};
  const idle=()=>{if(!on)return;if(!talking&&!busy&&!dozing){if(performance.now()-lastAct>22000){doze();}else{const k=['left','right','rest','rest','brow','hmm','left','right'];ACTS[k[Math.floor(Math.random()*k.length)]]()}}idleT=at(idle,5500+Math.random()*5000)};
  // задремал: глаза закрываются, голова клонится, дыхание медленнее; просыпается от движения мыши или нажатия
  const doze=()=>{dozing=true;busy++;set({e:1});at(()=>set({e:2,nod:1}),500);at(()=>{shot.dataset.doze=1},1200)};
  const wake=()=>{lastAct=performance.now();if(!dozing)return;dozing=false;busy--;shot.dataset.doze=0;seq([[700,()=>set({e:0,br:1,nod:0})],[0,()=>set({br:0})]])};
  // свеча слева: свет на лице дрожит
  const flick=()=>{if(!on)return;light.style.opacity=(.45+Math.random()*.35).toFixed(2);at(flick,90+Math.random()*170)};
  const mouth=()=>{if(!talking||!on)return;m=m?0:(Math.random()<.55?1:2);draw();mt=setTimeout(mouth,m?180+Math.random()*90:120+Math.random()*80)};
  ['pointermove','keydown','pointerdown'].forEach(t=>dlg.addEventListener(t,wake));
  return{start(){on=true;e=br=m=s=0;busy=0;dozing=false;lastAct=performance.now();shot.dataset.up=0;shot.dataset.nod=0;shot.dataset.doze=0;draw();at(blink,1500);at(breathe,400);at(idle,3000);flick()},
   stop(){on=false;tm.forEach(clearTimeout);tm=[];clearTimeout(mt);talking=false;dozing=false;m=0;draw()},
   act(n){wake();if(ACTS[n])ACTS[n]()},
   talk(v){talking=v;clearTimeout(mt);if(v){wake();mouth()}else{m=0;draw()}},
   hold(ms){clearTimeout(mt);m=0;draw();mt=setTimeout(mouth,ms)}}})();
 let w=Math.floor(Math.random()*L.W.length),typing=0,after='';
 let cur='',busyT=false;
 const say=t=>{clearTimeout(typing);cur=t;busyT=true;line.textContent='';let c=0;por.talk(true);
  // речь деда: по букве раз в 26 мс (рот ходит в своём спокойном ритме), на запятых и точках — пауза, рот в паузе закрыт
  const tick=()=>{const ch=t[c];line.textContent=t.slice(0,++c);if(c>=t.length){busyT=false;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}return}
   const pause=/[.!?…]/.test(ch)?300:/[,—:;]/.test(ch)?150:0;if(pause){por.hold(pause)}typing=setTimeout(tick,26+pause)};tick()};
 const btn=(t,f,primary)=>{const b=document.createElement('button');b.type='button';b.className='peep-choice'+(primary?' primary':'');b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f()});return b};
 const menu=()=>{box.replaceChildren(...L.q.map(([q,a],i)=>btn(q,()=>{por.act(i===2?'shifty':'nod');say(a)})),btn(L.more,()=>{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after='squint'},true),btn(L.bye,()=>{say(L.byeT);box.replaceChildren();setTimeout(close,L.byeT.length*30+1600)}))};
 /* плашка высотой с самую длинную реплику: невидимые копии всех реплик в той же ячейке сетки (ghost-stack), без замеров */
 {const p=line.parentElement,flow=document.createElement('span'),nm=p.querySelector('b');flow.append(...p.childNodes);p.replaceChildren(flow,...ghostLines([L.hi,L.byeT,...L.q.map(x=>x[1]),...L.W],nm));p.classList.add('ghost-stack')}
 const reserve=()=>{};
 /* портрет из трёх слоёв (фон, тело, голова): грузим их заранее, а показываем только все вместе — иначе тело появлялось без головы */
 const layers=[...shot.querySelectorAll('.vk-pbg,.vk-pbody,.vk-phead')].map(i=>(getComputedStyle(i).backgroundImage.match(/url\("?([^")]+)"?\)/)||[])[1]).filter(Boolean);
 let ready=null;const warm=()=>ready||(ready=Promise.all(layers.map(u=>{const im=new Image();im.src=u;return im.decode().catch(()=>{})})));
 const onBlog=()=>{if(document.body.classList.contains('screen-blog'))(window.requestIdleCallback||setTimeout)(warm,{timeout:3000})};onBlog();addEventListener('sitenav',onBlog);hit.addEventListener('pointerenter',warm,{once:true});hit.addEventListener('focus',warm,{once:true});
 const open=()=>{if(dlg.open)return;shot.classList.add('is-wait');warm().then(()=>shot.classList.remove('is-wait'));turn(1);dlg.showModal();por.start();menu();reserve();say(L.hi);box.querySelector('button')?.focus()};
 const close=()=>{clearTimeout(typing);por.stop();if(dlg.open)dlg.close();turn(0);hit.focus({preventScroll:true})};
 hit.addEventListener('click',e=>{e.stopPropagation();open()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('vk-hint'))close()});
 const vkStep=e=>{e.stopPropagation();if(!dlg.open)return;if(busyT){clearTimeout(typing);busyT=false;line.textContent=cur;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}}else{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after='squint'}};
 dlg.querySelector('.vk-frame').addEventListener('click',vkStep);dlg.querySelector('.vk-line').addEventListener('click',vkStep);dlg.addEventListener('close',()=>{if(look)turn(0)});
 addEventListener('sitenav',()=>{if(dlg.open)close()});addEventListener('resize',()=>{if(dlg.open){const t=line.textContent;reserve();line.textContent=t}})})();

