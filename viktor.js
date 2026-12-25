// Виктор Корнеплод в горнице «Записок»: дышит, качает бородой, моргает, косится на свечу; нажатие — разговор
(()=>{const hit=document.querySelector('.hs[data-hs=vik]'),dlg=document.getElementById('vk-view');if(!hit||!dlg)return;
 const ghostLines=(lines,lead)=>lines.map(t=>{const g=document.createElement('span');g.className='ghost-line';g.setAttribute('aria-hidden','true');if(lead)g.append(lead.cloneNode(true),' ');g.append(t);return g});
 const EN=window.SITE_LANG==='en',shot=dlg.querySelector('.vk-shot'),line=dlg.querySelector('.vk-line span'),box=dlg.querySelector('.vk-choices');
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
 // крупный план: дед рисуется на холсте из своих же пикселей. Каждый кадр пиксели сдвигаются целиком — челюсть, усы, брови, борода, поворот головы;
 // дорисованы только рот внутри и зрачки. Макет и те же формулы на питоне — tools/oakvik/moves.py
 const light=dlg.querySelector('.vk-plight'),fig=dlg.querySelector('.vk-fig'),cv=document.createElement('canvas');cv.width=264;cv.height=272;cv.className='vk-cv';fig.replaceChildren(cv);
 const por=(()=>{
  const g=cv.getContext('2d',{willReadFrequently:true}),HW=144,HH=197,BW=264,BH=272,rgb=(r,q,b)=>(255<<24|b<<16|q<<8|r)>>>0;
  const lids=[],bodyPx={d:null},buf=new Uint32Array(HW*HH),S=new Uint32Array(HW*HH),out=g.createImageData(BW,BH),O=new Uint32Array(out.data.buffer);
  const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),px=(i,x,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(i,-x,0);return new Uint32Array(q.getImageData(0,0,w,h).data.buffer)};
  const ready=Promise.all([load('/assets/vk-por-body-a33f2f4cf1.webp'),load('/assets/vk-por-lids-661a2d1d0f.webp')]).then(([a,b])=>{bodyPx.d=px(a,0,BW,BH);for(let k=0;k<3;k++)lids[k]=px(b,k*HW,HW,HH)});
  const sm=t=>(t=t<0?0:t>1?1:t,t*t*(3-2*t)),R=Math.round,box=(x0,x1,y0,y1,c)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)S[y*HW+x]=c};
  const SK=rgb(163,104,74),WH=rgb(196,199,214),GR=rgb(120,124,146),DK=rgb(43,8,8),BLK=rgb(8,5,6);
  // p: j челюсть 0..11, smile 0..1, bl/br брови вверх, ang брови к переносице, lid 0..2, gx −2..2, big глаза шире, happy смеющиеся глаза, turn −5..5, ph фаза бороды, sway размах
  function head(p){
   S.set(lids[p.happy?2:p.lid]);
   if(p.happy){for(const x0 of[58,78])for(let y=103;y<108;y++)for(let x=x0;x<x0+9;x++)S[y*HW+x]=lids[2][(y+5)*HW+x];const c=rgb(110,74,60);box(60,64,101,102,c);box(81,85,101,102,c)}
   else if(!p.lid&&p.big){for(const[x0,x1]of[[50,64],[81,97]])for(const y of[60,61])for(let x=x0;x<x1;x++)S[y*HW+x]=lids[0][(y+1)*HW+x]}
   else if(!p.lid&&p.gx)for(const[x0,x1]of[[52,61],[83,92]]){const c=((x0+x1)>>1)-1+p.gx;
    box(x0+2,x1-1,60,61,DK);box(x0-1,x1+2,61,65,SK);box(x0+1,x1,61,62,DK);box(x0,x1+1,62,64,WH);box(x0,x1+1,62,63,GR);for(const x of[x0,x1])box(x,x+1,62,64,rgb(84,60,62));
    box(x0+2,x1-1,64,65,WH);for(const x of[x0+1,x1-1])box(x,x+1,64,65,rgb(110,66,52));box(c+1,c+3,62,65,BLK);box(c,c+4,62,65,BLK);box(c+2,c+3,63,64,rgb(214,218,236))}
   const cx=72+R(p.turn*.95),sh=R(p.turn*.95);
   for(let x=0;x<HW;x++){const dx=x-72,ad=Math.abs(dx),gq=1-(dx/13)**2,gg=gq>0?Math.sqrt(gq):0,w=1-sm((ad-20)/24),inn=1-sm((ad-6)/20),tq=1-(dx/62)**2,tu=tq>0?p.turn*Math.sqrt(tq):0,
     sd=Math.exp(-(((ad-17)/9)**2)),sc=Math.exp(-(((ad-22)/12)**2)),side=sm((ad-36)/14),br=dx<0?p.bl:p.br,hp=p.happy&&ad<17?2.6*p.smile*Math.min(ad/12,1.2)**2:0,dk=x-sh,gd=dk-72,gm=1-(gd/13)**2,gap=gm>0?p.j*Math.sqrt(gm):0,mw=Math.abs(x-cx);
    for(let y=0;y<HH;y++){
     let v=0;
     if(y>80&&p.j)v=p.j*w*(1-.45*sm((y-100)/92))*(gg*(y>98?1:0)+(1-gg)*sm((y-88)/26));
     if(p.smile&&y>50&&y<130)v-=4*p.smile*sd*Math.exp(-(((y-95)/10)**2))+1.5*p.smile*sc*Math.exp(-(((y-74)/8)**2));
     if(hp)v-=hp*Math.exp(-(((y-100)/5)**2));
     if(ad<33&&y>41&&y<60)v+=sm((y-41)/12)*(1-sm((y-54)/5))*(-br+p.ang*(.35+inn));
     const u=tu*(1-.35*sm((y-110)/80))+p.sway*(2.6*Math.sin(p.ph+y/21)*sm((y-112)/70)+1.6*Math.sin(p.ph+y/15+1)*side*sm((y-58)/50));
     const X=R(x-u),Y=R(y-v);let c=X<0||X>=HW||Y<0||Y>=HH?0:S[Y*HW+X];
     if(p.j>=1&&y>98&&y<=98+R(gap)&&(!p.happy||mw<11)){c=y<=99?rgb(24,6,8):rgb(46,12,14);
      if(p.j>=4&&!p.happy&&y>=99&&y<=100+(p.j>7?1:0)&&mw<8)c=rgb(196,184,160);
      if(p.j>=5&&((x-cx)/8)**2+((y-98-p.j)/(p.j*.42))**2<1)c=rgb(142,58,54)}
     buf[y*HW+x]=c}}}
  // весь дед: chest — вдох, nod — голова вниз, by — подскок всей фигуры, shake — вбок
  function draw(p){if(!lids[2])return;head(p);const B=bodyPx.d;
   for(let y=0;y<BH;y++){const sy=R(y-p.by+p.chest*sm((190-(y-p.by))/70));for(let x=0;x<BW;x++)O[y*BW+x]=sy>=0&&sy<BH?B[sy*BW+x]:0}
   const oy=p.nod+p.by;for(let y=0;y<HH;y++){const Y=y+oy;if(Y<0||Y>=BH)continue;for(let x=0;x<HW;x++){const c=buf[y*HW+x];if(c>>>24>127)O[Y*BW+x+60]=c}}
   g.putImageData(out,0,0)}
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
   draft:[24,(i,p)=>{p.sway+=1.6*es(i,0,5,14,23)}],
   chuckle:[52,(i,p)=>{const e=es(i,0,8,40,51),h=.5-.5*Math.cos(i*Math.PI/4);p.j=Math.max(p.j,e*(2.4+2.6*h));p.smile+=1.1*e;p.bl+=2*e;p.br+=2*e;p.happy=e>.45;p.by-=R(1.4*h*e);p.nod-=R(1.4*e);p.chest+=1.8*h*e;p.turn+=1.6*Math.sin(i/8)*e}],
   angry:[48,(i,p)=>{const e=es(i,0,5,38,47);p.ang+=3*e;p.bl-=e;p.br-=e;p.nod+=3*e+(i%4<2&&i<28?1:0)*e;p.turn+=2*Math.sin(i/3)*e;p.chest+=2*e}],
   wow:[34,(i,p)=>{const e=es(i,0,3,22,32);p.big=e>.5;p.bl+=3.5*e;p.br+=3.5*e;p.j=Math.max(p.j,4.5*e);p.nod-=3*e;p.chest+=2*e}],
   yawn:[34,(i,p)=>{const e=es(i,0,12,20,32);p.j=Math.max(p.j,11*e);p.lid=e>.45?2:e>.15?Math.max(1,p.lid):p.lid;p.bl+=3*e;p.br+=3*e;p.nod-=4*e;p.chest+=3*e}],
   bye:[26,(i,p)=>{const e=es(i,0,5,14,24);p.nod+=7*e;if(e>.5)p.lid=2;p.smile+=.5*e}]};
  const run=n=>{if(ACTS[n]){act={n,i:0};next=''}};
  const step=()=>{if(!on)return;k++;const t=now(),p={j:0,smile:0,bl:0,br:0,ang:0,lid:0,gx:0,big:false,happy:false,turn:0,ph:k*.14,sway:1.1,nod:0,by:0,chest:1.6*Math.sin(k*.13),look:null};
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
   p.gx=Math.abs(p.look)<.6?0:R(p.look);p.nod=R(p.nod);p.by=R(p.by);p.turn=Math.max(-5,Math.min(5,p.turn));draw(p)};
  const wake=()=>{lastAct=now();if(next==='doze'&&act)next='';if(!doze)return;doze=0;shot.dataset.doze=0;wakeT=k};
  // свет на лице — в одном ритме со свечой в избе; свеча погашена — тёплого света нет, фигура темнее
  const lightTick=()=>{if(!on)return;const F=window.FXS,out=!!(F&&F.out&&F.out.desk),f=F&&F.f?Math.min(1,Math.max(0,(F.f-.88)/.12)):1;light.style.opacity=out?0:(.45+.3*f).toFixed(3);if(shot.dataset.dark!==(out?'1':'0'))shot.dataset.dark=out?1:0;raf=requestAnimationFrame(lightTick)};
  const WIDE='аоэaoАОЭAO',MID='еёиуыюяeiuyЕЁИУЫЮЯEIUY',SHUT='мбпmbpМБПMBP';
  dlg.addEventListener('pointermove',ev=>{wake();ptrT=now();const r=cv.getBoundingClientRect(),d=(ev.clientX-r.left-r.width/2)/(r.width*.5);ptr=Math.abs(d)<.3?0:Math.max(-2,Math.min(2,d*2.2))});
  ['keydown','pointerdown'].forEach(t=>dlg.addEventListener(t,wake));
  return{ready,start(){on=true;act=null;next='';talking=false;doze=wakeT=0;m=bw=bwT=nd=ndT=gaze=turn=0;blink=30;idleAt=k+80;lastAct=now();ptrT=-9e9;shot.dataset.doze=0;clearInterval(timer);timer=setInterval(step,FR);step();lightTick()},
   stop(){on=false;clearInterval(timer);cancelAnimationFrame(raf);talking=false;act=null;doze=0;shot.dataset.doze=0},
   act(n){wake();if(!ACTS[n])return;if(!act||act.i>ACTS[act.n][0]-8)run(n);else next=n},
   talk(v){talking=v;if(v)wake();mQ=-1;mC=0;mHold=0},
   ch(c){if(WIDE.includes(c))mQ=8.5;else if(MID.includes(c))mQ=Math.max(mQ,5);else if(SHUT.includes(c)||c===' ')mC=1;else mQ=Math.max(mQ,2)},
   punct(c){if(c==='?')bwT=3.2;else if(c==='!')ndT=3.5;else if(c==='.'||c==='…')(aft^=1)?ndT=2.6:bwT=1.8;else if(c==='—'||c===':')bwT=1.6},
   hold(ms){mHold=now()+ms}}})();
 let w=Math.floor(Math.random()*L.W.length),typing=0,after='';
 // после мудрости — подходящая сцена: про чего уставился и свечу сердится, про узкий экран удивляется, остальное ему смешно
 const nextAft=()=>['chuckle','chuckle','squint','angry','hmm','wow','chuckle'][w];
 let cur='',busyT=false;
 const say=t=>{clearTimeout(typing);cur=t;busyT=true;line.textContent='';let c=0;por.talk(true);
  // речь деда: по букве раз в 26 мс (рот ходит в своём спокойном ритме), на запятых и точках — пауза, рот в паузе закрыт
  const tick=()=>{const ch=t[c];line.textContent=t.slice(0,++c);por.ch(ch);if(c>=t.length){busyT=false;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}return}
   const pause=/[.!?…]/.test(ch)?300:/[,—:;]/.test(ch)?150:0;if(pause){por.hold(pause);por.punct(ch)}typing=setTimeout(tick,26+pause)};tick()};
 const btn=(t,f,primary)=>{const b=document.createElement('button');b.type='button';b.className='peep-choice'+(primary?' primary':'');b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f()});return b};
 const menu=()=>{box.replaceChildren(...L.q.map(([q,a],i)=>btn(q,()=>{por.act(i===1?'shifty':'nod');say(a)})),btn(L.more,()=>{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()},true),btn(L.bye,()=>{say(L.byeT);after='bye';box.replaceChildren();setTimeout(close,L.byeT.length*30+1600)}))};
 /* плашка высотой с самую длинную реплику: невидимые копии всех реплик в той же ячейке сетки (ghost-stack), без замеров */
 {const p=line.parentElement,flow=document.createElement('span'),nm=p.querySelector('b');flow.append(...p.childNodes);p.replaceChildren(flow,...ghostLines([L.hi,L.byeT,...L.q.map(x=>x[1]),...L.W],nm));p.classList.add('ghost-stack')}
  /* портрет показываем только целиком: дед и комната за ним загружены */
 const warm=()=>por.ready.catch(()=>{});
 hit.addEventListener('pointerenter',warm,{once:true});hit.addEventListener('focus',warm,{once:true});
 const open=()=>{if(dlg.open)return;shot.classList.add('is-wait');warm().then(()=>shot.classList.remove('is-wait'));dlg.showModal();por.start();por.act('greet');menu();line.textContent='';clearTimeout(typing);typing=setTimeout(()=>{if(dlg.open)say(L.hi)},420);box.querySelector('button')?.focus()};
 const close=()=>{clearTimeout(typing);por.stop();if(dlg.open)dlg.close();hit.focus({preventScroll:true})};
 hit.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.classList.contains('vk-hint'))close()});
 const vkStep=e=>{e.stopPropagation();if(!dlg.open)return;if(busyT){clearTimeout(typing);busyT=false;line.textContent=cur;por.talk(false);if(after){const a=after;after='';setTimeout(()=>por.act(a),250)}}else{por.act('brow');say(L.W[w=(w+1)%L.W.length]);after=nextAft()}};
 dlg.querySelector('.vk-frame').addEventListener('click',vkStep);dlg.querySelector('.vk-line').addEventListener('click',vkStep);
 addEventListener('sitenav',()=>{if(dlg.open)close()});})();

