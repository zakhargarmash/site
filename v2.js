// Сайт v2: сцена-изба, пиксельный переход, окна проектов, вкладки. Разметку и данные отдаёт сервер (server/v2.mjs).
// Скрипт только переключает экраны и рисует; inline-стили запрещены CSP, поэтому позиции задаются через CSSOM (el.style.x=).
(()=>{
const BASE='',$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// ---- сцена: горница, свеча, снег в окне, искры, проявление по пикселям
const cv=$('#scene'),cx=cv.getContext('2d');let GW=+cv.dataset.w,GH=+cv.dataset.h,img=new Image(),SC=cv.dataset.sc;img.src=cv.dataset.img;
const SCN=JSON.parse(cv.dataset.scn||'{}'),K=6;let W,H,s,ox,oy=0,VL=0,start=0,blocks=[],snow=[],sparks=[];const B=12;
// Виктор: кадры диалога ведёт viktor.js через VK.vk.dataset.f / VK.fl.dataset.f (в сцене его больше не рисуем)
const VK=window.VK={vk:{dataset:{f:0}},fl:{dataset:{f:0}}},vkImg=new Image(),VKS={lx:33,ly:29,ready:0,fl:1,br:0,bl:0,nf:0,nb:3000,did:0};
// Виктор в сцене: свет от свечи слева (подсветка + мерцание), дыхание, моргание, тень под табуреткой
vkImg.onload=()=>{const c=document.createElement('canvas');c.width=107;c.height=189;const g=c.getContext('2d');g.drawImage(vkImg,0,0);VKS.o=g.getImageData(0,0,107,189);const b=new ImageData(new Uint8ClampedArray(VKS.o.data),107,189);[[46,23,7,4],[56,23,8,4]].forEach(([x,y,w,h])=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=((y+j)*107+x+i)*4,l=j===2;b.data[p]=l?70:223;b.data[p+1]=l?38:151;b.data[p+2]=l?28:108}});VKS.b=b;VKS.px=document.createElement('canvas');{const h=2*Math.round((SCN.desk&&SCN.desk.vk||[0,0,56])[2]);VKS.px.height=h;VKS.px.width=Math.round(h*107/189)}VKS.lit=document.createElement('canvas');VKS.lit.width=107;VKS.lit.height=189;VKS.ready=1};
{const c=SCN.desk;if(c&&c.vk&&c.cd){const k=189/c.vk[2];VKS.lx=53.5-Math.abs(c.cd[0]-c.vk[0])*k;VKS.ly=189-(c.vk[1]-c.cd[1])*k}}vkImg.src='/assets/vk-seat-074dd7b1db.png';
function vkLight(fl,closed){const a=(closed?VKS.b:VKS.o).data,d=new ImageData(107,189),o=d.data;for(let y=0;y<189;y++)for(let x=0;x<107;x++){const p=(y*107+x)*4;if(!a[p+3])continue;const L=Math.exp(-((x-VKS.lx)**2+(y-VKS.ly)**2)/70000)*fl,M=.35*Math.max(0,(x-60)/47)*Math.max(0,1-y/120);o[p]=Math.min(255,a[p]*(.36+1.15*L)+22*L+10*M);o[p+1]=Math.min(255,a[p+1]*(.3+.72*L)+8*L+26*M);o[p+2]=Math.min(255,a[p+2]*(.3+.26*L)+80*M);o[p+3]=a[p+3]}VKS.lit.getContext('2d').putImageData(d,0,0);const g=VKS.px.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.clearRect(0,0,VKS.px.width,VKS.px.height);g.drawImage(VKS.lit,0,0,VKS.px.width,VKS.px.height)}
function vkTick(t){let ch=0;if(t>VKS.nf){VKS.nf=t+90+Math.random()*170;VKS.fl=.88+Math.random()*.24;ch=1}const bl=t>VKS.nb&&t<VKS.nb+130?1:0;if(t>=VKS.nb+130)VKS.nb=t+2600+Math.random()*4200;if(bl!==VKS.bl){VKS.bl=bl;ch=1}VKS.br=Math.sin(t/1900)>.5?1:0;if(ch||!VKS.did){VKS.did=1;vkLight(VKS.fl,VKS.bl)}}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.dlg-x');if(b)b.closest('dialog').close()});
const GST=window.GST={fx:14,fo:0,hit:0,peeking:0,here:false,shadow:null,setShadow(k){const u=(window.GST_SHADOWS||{})[k];if(!u)return;const i=new Image();i.src=u;GST.shadow=i}},peepImg=new Image();peepImg.src='/assets/peep-dark-3329fe1242.png';
let gsLoaded=0;function loadGuests(){if(gsLoaded)return;gsLoaded=1;const l=document.createElement('link');l.rel='stylesheet';l.href='/guests.css';document.head.appendChild(l);const e=document.createElement('script');e.src='/guests.js';document.body.appendChild(e)}
let vkLoaded=0;function loadVk(){if(vkLoaded)return;vkLoaded=1;const l=document.createElement('link');l.rel='stylesheet';l.href='/viktor.css';document.head.appendChild(l);const e=document.createElement('script');e.src='/viktor.js';document.body.appendChild(e)}

function fit(){const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);s=H/GH;const sd=$('.side'),vl=Math.max(0,Math.min(W,((sd?sd.getBoundingClientRect().right:0)-r.left)*dpr)),vw=W-vl,c=SCN[SC]||{},wv=vw/s,L=Math.max(0,Math.min(GW-wv,(c.L0||0)*K-(c.b==null?1:c.b)*(wv-.63*GH)));ox=wv>=GW?vl+(vw-GW*s)/2:vl-L*s;oy=0;VL=vl;document.documentElement.style.setProperty('--iw',(Math.min(vw,.63*H)/dpr)+'px');cx.imageSmoothingEnabled=s<1;cx.imageSmoothingQuality='high';
 blocks=[];const nx=Math.ceil(W/(B*dpr)),ny=Math.ceil(H/(B*dpr));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)blocks.push([x*B*dpr,y*B*dpr,Math.random()*0.9+(1-y/ny)*0.25])}
const G2S=(x,y)=>[ox+x*GW*s,oy+y*GH*s];
// гость за дверью: тень ног в полосе света, стук (дверь вздрагивает), тёмный глаз в глазке; координаты в пикселях картинки 184×292
function drawGuest(){const c=SCN.door;if(!c)return;const u=K*s;
 if(GST.hit){const dx=(GST.hit===1?0:GST.hit===2?.25:.5)*u,[kx,ky,kw,kh]=c.knock;if(dx)cx.drawImage(img,kx*K,ky*K,kw*K,kh*K,ox+kx*u+dx,oy+ky*u,kw*u,kh*u);cx.fillStyle='rgba(0,0,0,'+.07*GST.hit+')';cx.fillRect(ox,oy,GW*s,GH*s)}
 if(GST.fo>0&&GST.shadow&&GST.shadow.complete&&GST.shadow.naturalWidth){const[sx,sy,sw,sh]=c.strip,rx=ox+sx*u,ry=oy+sy*u,rw=sw*u,rh=sh*u;cx.save();cx.beginPath();cx.rect(rx,ry,rw,rh);cx.clip();cx.globalAlpha=GST.fo;cx.drawImage(GST.shadow,rx+GST.fx/13.882*rw,ry,rw,rh);cx.restore()}
 if(GST.peeking&&peepImg.complete){const[p,q,w,h]=c.peep;cx.drawImage(peepImg,ox+(p-w/2)*u,oy+(q-h/2)*u,w*u,h*u)}}
function frame(t){if(!start)start=t;const k=(t-start)/1400;cx.clearRect(0,0,W,H);cx.imageSmoothingEnabled=false;cx.drawImage(img,ox,oy,GW*s,GH*s);if(SC==='desk'&&VKS.ready){vkTick(t);const c=SCN.desk.vk,u=K*s,hh=c[2]*u,w=hh*107/189,x=ox+c[0]*u-w/2,yb=oy+c[1]*u,kk=hh/189,cut=150,lo=(189-cut)*kk;cx.fillStyle='rgba(0,0,0,.32)';cx.beginPath();cx.ellipse(ox+c[0]*u,yb-.5*u,27*u,4*u,0,0,7);cx.fill();cx.save();if(SCN.desk.cd[0]>c[0]){cx.translate(2*(ox+c[0]*u),0);cx.scale(-1,1)}{const P=VKS.px,ph=P.height,pw=P.width,cp=Math.round(ph*.79),kp=hh/ph,lp=(ph-cp)*kp;cx.drawImage(P,0,cp,pw,ph-cp,x,yb-lp,w,lp);cx.drawImage(P,0,0,pw,cp,x,yb-lp-cp*kp-VKS.br*u*.5,w,cp*kp+VKS.br*u*.5)}cx.restore();const cd=SCN.desk.cd,fx=ox+cd[0]*u,fy=oy+(cd[1]-2)*u,r=34*u,g=cx.createRadialGradient(fx,fy,0,fx,fy,r);g.addColorStop(0,'rgba(255,170,70,'+.16*VKS.fl+')');g.addColorStop(1,'rgba(255,140,40,0)');cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=g;cx.fillRect(fx-r,fy-r,2*r,2*r);cx.restore()}if(SC==='door')drawGuest();if(ox>0){const fw=Math.min(GW*s*.25,160*(devicePixelRatio||1)),g=cx.createLinearGradient(ox,0,ox+fw,0);g.addColorStop(0,'#050505');g.addColorStop(1,'rgba(5,5,5,0)');cx.fillStyle=g;cx.fillRect(ox-1,oy,fw+1,GH*s)}
 if(k<1.2){cx.fillStyle='#0a0a0b';const bs=B*(devicePixelRatio||1);for(const b of blocks)if(b[2]>k)cx.fillRect(b[0],b[1],bs+1,bs+1)}
 requestAnimationFrame(frame)}
// подписи-точки на сцене стоят там, где предмет, при любом размере окна
function tags(){const dpr=devicePixelRatio||1;$$('.hs').forEach(t=>{const r=t.dataset.r.split(',').map(Number),[x0,y0]=G2S(r[0],r[1]),[x1,y1]=G2S(r[2],r[3]);Object.assign(t.style,{left:x0/dpr+'px',top:y0/dpr+'px',width:(x1-x0)/dpr+'px',height:(y1-y0)/dpr+'px',visibility:(x0+x1)/2<VL+8||(x0+x1)/2>W?'hidden':''})})}
$$('[data-hs]').forEach(el=>{el.addEventListener('mouseenter',()=>$$('[data-hs='+el.dataset.hs+']').forEach(x=>x.classList.add('lit')));el.addEventListener('mouseleave',()=>$$('.lit').forEach(x=>x.classList.remove('lit')))});
const ready=()=>{fit();tags();requestAnimationFrame(frame);(window.requestIdleCallback||setTimeout)(loadVk,{timeout:1500});(window.requestIdleCallback||setTimeout)(loadGuests,{timeout:2500});if(SC==='win')setTimeout(loadOak,600)};img.complete&&img.naturalWidth?ready():img.onload=ready;
addEventListener('resize',()=>{fit();tags()});

// ---- адреса: /, /projects, /projects/<проект>, /news, /news/<запись>; сервер отдаёт нужный экран открытым, здесь только переключение
const parse=()=>{const p=location.pathname.replace(/\/+$/,'')||'/',r=p.slice(BASE.length);const m=r.match(/^\/projects\/([a-z0-9-]+)$/),n=r.match(/^\/news\/([a-f0-9-]{36})$/);
 return n?{view:'post',id:n[1]}:m?{view:'p',slug:m[1]}:r==='/projects'?{view:'inv'}:r==='/news'?{view:'news'}:{view:'home'}};

// сцена зависит от экрана: «Проекты» — комната с окном, остальные — горница; подсказки-точки показываются только своей сцены
function setScene(sc){if(sc===SC)return;const d=cv.dataset['sc'+sc[0].toUpperCase()+sc.slice(1)].split('|'),n=new Image();n.onload=()=>{img=n;GW=+d[1];GH=+d[2];SC=sc;start=0;fit();$$('.hs').forEach(t=>t.hidden=t.dataset.sc!==sc);tags();if(sc==='win')loadOak()};n.src=d[0]}
let oakLoaded=0;function loadOak(){if(oakLoaded)return;oakLoaded=1;const l=document.createElement('link');l.rel='stylesheet';l.href='/oak.css';document.head.appendChild(l);const e=document.createElement('script');e.src='/oak.js';document.body.appendChild(e)}
window.SITE_LANG=document.documentElement.lang;
function show(){const r=parse(),cur=r.view==='p'?'inv':r.view==='post'?'news':r.view;
 $$('.view').forEach(v=>v.hidden=r.view==='post'?!(v.dataset.view==='post'&&v.dataset.id===r.id):v.dataset.view!==cur);closePanel();setScene(cur==='inv'?'win':cur==='news'?'desk':'door');
 $$('.prj').forEach(p=>p.hidden=!(r.view==='p'&&p.dataset.slug===r.slug));document.body.classList.toggle('pp-open',r.view==='p');$$('.prj:not([hidden]) .cr').forEach(c=>c.reset&&c.reset());
 if(r.view==='p'){const sl=$('.slot[data-slug="'+r.slug+'"]');sl&&pick(+sl.dataset.i)}
 $$('.dd').forEach(dd=>{const a=$('.ddm a[data-k="'+cur+'"]',dd);$('.ddv',dd).textContent=$('b',a).textContent;$$('.ddm a',dd).forEach(x=>x.classList.toggle('cur',x===a))});
 pops.forEach(p=>p.classList.remove('on'));$$('.lgl').forEach(a=>a.href=location.pathname+(a.dataset.to==='en'?'?lang=en':''))}
function pick(i){$$('.slot[data-i]').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));$$('.det').forEach(d=>d.classList.toggle('on',+d.dataset.i===i))}
// описание проекта: закрыто, пока не нажали на предмет; открывается поверх экрана, закрывается нажатием мимо, крестиком или Esc
const panel=$('.inv-panel');
function openPanel(i){pick(i);panel.hidden=false;document.body.classList.add('pn-open');$('.pclose',panel).focus({preventScroll:true})}
function closePanel(){if(panel.hidden)return;panel.hidden=true;document.body.classList.remove('pn-open');$$('.slot.on').forEach(s=>s.classList.remove('on'))}
$$('.fc').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;$$('.fc').forEach(x=>x.classList.toggle('on',x===b));$$('.bn').forEach(s=>{s.hidden=f!=='all'&&s.dataset.kind!==f});$$('.slot.empty').forEach(s=>{s.hidden=f!=='all'})}));
panel.addEventListener('click',ev=>{if(ev.target===panel||ev.target.closest('.pclose'))closePanel()});
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.hidden)closePanel()});

// ---- пиксельный переход: только над левой колонкой (размер холста задаёт CSS), на малых экранах — над всей страницей
const tv=document.createElement('canvas');tv.className='pxt';document.body.appendChild(tv);const tx=tv.getContext('2d');let busy=false;
function pxt(swap){if(busy){swap();return}busy=true;const dpr=devicePixelRatio||1,C=10*dpr;tv.classList.add('on');const rc=tv.getBoundingClientRect();tv.width=Math.round(rc.width*dpr);tv.height=Math.round(rc.height*dpr);
 const nx=Math.ceil(tv.width/C),ny=Math.ceil(tv.height/C),cells=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)cells.push([x*C,y*C,Math.random()<.07?'#e8833f':'#0a0a0b']);
 const ord=a=>a.map(c=>[Math.random(),c]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);let A=ord(cells),t0=0;const D=320;
 function inn(t){if(!t0)t0=t;const k=Math.min(1,(t-t0)/D),n=Math.floor(k*A.length);tx.clearRect(0,0,tv.width,tv.height);for(let i=0;i<n;i++){tx.fillStyle=A[i][2];tx.fillRect(A[i][0],A[i][1],C,C)}
  if(k<1)requestAnimationFrame(inn);else{swap();scrollTo(0,0);A=ord(cells).map(c=>[c[0],c[1],'#0a0a0b']);t0=0;requestAnimationFrame(out)}}
 function out(t){if(!t0)t0=t;const k=Math.min(1,(t-t0)/D),n=Math.floor(k*A.length);tx.clearRect(0,0,tv.width,tv.height);tx.fillStyle='#0a0a0b';for(let i=n;i<A.length;i++)tx.fillRect(A[i][0],A[i][1],C,C);
  if(k<1)requestAnimationFrame(out);else{tv.classList.remove('on');busy=false}}
 requestAnimationFrame(inn)}
// внутренние ссылки: меняем экран без перезагрузки, адрес и «назад» работают как обычно
document.addEventListener('click',ev=>{const a=ev.target.closest('a[data-nav]');if(!a||ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;ev.preventDefault();if(u.pathname+u.search===location.pathname+location.search)return;
 pxt(()=>{history.pushState(null,'',u.pathname+u.search);dispatchEvent(new Event('sitenav'));show()})});
addEventListener('popstate',()=>pxt(show));

// ---- окна проектов при наведении на плитку
const pops=$$('.pop2');
// Окно не пропадает, пока мышь идёт к его кнопкам: открывается через 120 мс, закрывается через 400 мс после ухода и с плитки, и с окна,
// а пока мышь движется к окну (внутри «безопасного треугольника» от курсора к краю окна), другие плитки его не меняют сразу
let openI=-1,closeT=0,intentT=0,mx=0,my=0,px=0,py=0;
const popOf=i=>pops.find(p=>+p.dataset.i===i);
const popShow=i=>{openI=i;pops.forEach(p=>p.classList.toggle('on',+p.dataset.i===i))};
const hideNow=()=>{clearTimeout(closeT);closeT=0;clearTimeout(intentT);openI=-1;pops.forEach(p=>p.classList.remove('on'))};
const hideSoon=()=>{clearTimeout(closeT);closeT=setTimeout(hideNow,400)};
addEventListener('mousemove',e=>{px=mx;py=my;mx=e.clientX;my=e.clientY;if(closeT&&openI>=0&&towardPop())hideSoon()},{passive:true});
const side=(a,b,c)=>(a[0]-c[0])*(b[1]-c[1])-(b[0]-c[0])*(a[1]-c[1]);
const inTri=(p,a,b,c)=>{const d1=side(p,a,b),d2=side(p,b,c),d3=side(p,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))};
// движется ли мышь к открытому окну: курсор (откуда пришёл) и две дальние вертикальные вершины края окна, ближнего к плиткам
const towardPop=()=>{const p=popOf(openI);if(!p)return false;const r=p.getBoundingClientRect(),x=(mx<r.left)?r.left:r.right;return inTri([mx,my],[px||mx,py||my],[x,r.top],[x,r.bottom])||inTri([mx,my],[px,py],[x,r.top],[x,r.bottom])};
pops.forEach(p=>{p.addEventListener('mouseenter',()=>{clearTimeout(closeT);closeT=0;clearTimeout(intentT)});p.addEventListener('mouseleave',hideSoon)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&openI>=0)hideNow()});
$$('.gal').forEach(g=>$$('.g2',g).forEach(b=>b.addEventListener('click',()=>{$('.gm',g).src=b.dataset.src;{const v=$('.gv',g);if(v){v.pause();g.classList.remove('vid')}}$$('.g2',g).forEach(x=>x.classList.toggle('on',x===b))})));
// пиксельная заливка плитки: сетка клеток запоминается и пересоздаётся, когда окно сменило размер
function pxfill(t,on){let c=$('canvas.pf',t);if(!c){c=document.createElement('canvas');c.className='pf';t.prepend(c)}const r=t.getBoundingClientRect(),dpr=devicePixelRatio||1,S=8*dpr;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');
 const nx=Math.ceil(c.width/S),ny=Math.ceil(c.height/S);if(!t._o||t._nx!==nx||t._ny!==ny){t._nx=nx;t._ny=ny;t._o=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)t._o.push([x,y,Math.random(),Math.random()])}
 cancelAnimationFrame(t._raf);const t0=performance.now(),from=t._k||0,D=260;
 (function step(n){const k=Math.min(1,(n-t0)/D);t._k=from+(on-from)*k;g.clearRect(0,0,c.width,c.height);for(const q of t._o)if(q[2]<t._k){g.fillStyle='rgba(232,131,63,'+(.07+q[3]*.13)+')';g.fillRect(q[0]*S,q[1]*S,S-dpr,S-dpr)}if(k<1)t._raf=requestAnimationFrame(step)})(t0)}
$$('.sq[data-i]').forEach(t=>{const i=+t.dataset.i;
 t.addEventListener('mouseenter',()=>{pxfill(t,1);clearTimeout(closeT);closeT=0;clearTimeout(intentT);
  if(openI===i)return;
  if(openI<0)intentT=setTimeout(()=>popShow(i),120);              // ничего не открыто: небольшая задержка, чтобы не мигать при пролёте мыши
  else if(towardPop())intentT=setTimeout(()=>popShow(i),300);      // мышь идёт к окну: чужая плитка не должна его заменить сразу
  else popShow(i)});                                               // обычный переход между плитками: сразу
 t.addEventListener('mouseleave',()=>{pxfill(t,0);clearTimeout(intentT);if(openI>=0)hideSoon()});
 t.addEventListener('focus',()=>{clearTimeout(closeT);closeT=0;clearTimeout(intentT);popShow(i)});t.addEventListener('blur',hideSoon);
 t.addEventListener('click',hideNow)});

// превью-видео в окне проекта, как в Steam: через 400 мс после показа окна появляется за 300 мс, при уходе — стоп и в начало
pops.forEach(pp=>{const v=$('.gv',pp);if(!v)return;const g=$('.gal',pp),m=$('.gm',pp);let t=0;
 new MutationObserver(()=>{clearTimeout(t);if(pp.classList.contains('on'))t=setTimeout(()=>{if(!v.src)v.src=v.dataset.src;v.style.cssText='left:'+m.offsetLeft+'px;top:'+m.offsetTop+'px;width:'+m.offsetWidth+'px;height:'+m.offsetHeight+'px';v.play().then(()=>g.classList.add('vid')).catch(()=>{})},400);else{g.classList.remove('vid');v.pause();v.currentTime=0}}).observe(pp,{attributes:true,attributeFilter:['class']})});

// ---- страница проекта: кадр с соседями, полоса заполняется 6 с и переключает кадр; один круг, потом стоп на первом
$$('.cr').forEach(cr=>{
 const n=+cr.dataset.n,im=$$('.cf',cr),sg=$$('.cs',cr);let a=0,steps=n,auto=n>1;
 const set=k=>{a=(k+n)%n;im.forEach((x,j)=>{const d=(j-a+n)%n;x.className='cf'+(j===a?' is-c':n>1&&d===1?' is-n':n>2&&d===n-1?' is-p':'')});
  sg.forEach((s,j)=>{s.classList.toggle('on',j===a);s.classList.toggle('done',auto&&j<a);const f=$('s',s);f.style.animation='none';void f.offsetWidth;f.style.animation=''});cr.classList.toggle('stop',!auto)};
 cr.reset=()=>{steps=n;auto=n>1;set(0)};
 sg.forEach((s,j)=>s.addEventListener('click',()=>{steps=n;set(j)}));
 const go=d=>()=>{steps=n;set(a+d)};
 $('.ca-p',cr)&&$('.ca-p',cr).addEventListener('click',go(-1));$('.ca-n',cr)&&$('.ca-n',cr).addEventListener('click',go(1));
 cr.addEventListener('animationend',ev=>{if(!auto||!ev.target.closest('.cs.on'))return;if(--steps>0)set(a+1);else{auto=false;set(0)}});
 cr.reset()});
// ---- выпадающий список страниц (есть и в шапке страниц проектов)
function ddset(dd,o){$('.ddm',dd).hidden=!o;$('.ddb',dd).setAttribute('aria-expanded',o);dd.classList.toggle('open',o)}
document.addEventListener('click',ev=>{const b=ev.target.closest('.ddb');$$('.dd').forEach(dd=>{if(b&&dd.contains(b))ddset(dd,$('.ddm',dd).hidden);else if(!dd.contains(ev.target)||ev.target.closest('.ddm a'))ddset(dd,false)})});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')$$('.dd').forEach(dd=>ddset(dd,false))});
show();
})();
