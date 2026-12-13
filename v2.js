// Сайт v2: сцена-изба, пиксельный переход, окна проектов, вкладки. Разметку и данные отдаёт сервер (server/v2.mjs).
// Скрипт только переключает экраны и рисует; inline-стили запрещены CSP, поэтому позиции задаются через CSSOM (el.style.x=).
(()=>{
const BASE='',$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// ---- сцена: горница, свеча, снег в окне, искры, проявление по пикселям
const cv=$('#scene'),cx=cv.getContext('2d'),GW=+cv.dataset.w,GH=+cv.dataset.h,img=new Image();img.src=cv.dataset.img;
let W,H,s,ox,oy,start=0,blocks=[],snow=[],sparks=[];const B=12;
function fit(){const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);s=Math.max(W/GW,H/GH);ox=W-GW*s;oy=(H-GH*s)*.8;cx.imageSmoothingEnabled=false;
 blocks=[];const nx=Math.ceil(W/(B*dpr)),ny=Math.ceil(H/(B*dpr));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)blocks.push([x*B*dpr,y*B*dpr,Math.random()*0.9+(1-y/ny)*0.25])}
const G2S=(x,y)=>[ox+x*GW*s,oy+y*GH*s];
function frame(t){if(!start)start=t;const k=(t-start)/1400;cx.clearRect(0,0,W,H);cx.drawImage(img,ox,oy,GW*s,GH*s);
 if(k<1.2){cx.fillStyle='#0a0a0b';const bs=B*(devicePixelRatio||1);for(const b of blocks)if(b[2]>k)cx.fillRect(b[0],b[1],bs+1,bs+1)}
 const [cx1,cy1]=G2S(.695,.57),f=.75+.25*Math.sin(t/140)*Math.sin(t/57),R=GH*s*.22*f,g=cx.createRadialGradient(cx1,cy1,0,cx1,cy1,R);g.addColorStop(0,'rgba(255,190,100,.35)');g.addColorStop(1,'rgba(255,150,60,0)');cx.fillStyle=g;cx.fillRect(cx1-R,cy1-R,R*2,R*2);
 const [wx0,wy0]=G2S(.868,.315),[wx1,wy1]=G2S(.955,.62),ps=Math.max(2,Math.round(s*3));
 if(snow.length<40)snow.push({x:Math.random(),y:0,v:.0006+Math.random()*.0008,w:Math.random()*6});
 cx.fillStyle='rgba(235,240,255,.85)';snow=snow.filter(f=>(f.y+=f.v*16)<1);for(const f of snow){const x=wx0+(f.x+Math.sin(t/900+f.w)*.03)*(wx1-wx0),y=wy0+f.y*(wy1-wy0);cx.fillRect(Math.round(x/ps)*ps,Math.round(y/ps)*ps,ps,ps)}
 if(Math.random()<.08)sparks.push({x:Math.random()*W,y:Math.random()*H*.8,a:1});cx.fillStyle='#ffd9a0';sparks=sparks.filter(p=>(p.a-=.02)>0);for(const p of sparks){cx.globalAlpha=p.a*.6;cx.fillRect(Math.round(p.x/ps)*ps,Math.round(p.y/ps)*ps,ps,ps)}cx.globalAlpha=1;
 requestAnimationFrame(frame)}
// подписи-точки на сцене стоят там, где предмет, при любом размере окна
function tags(){const dpr=devicePixelRatio||1;$$('.hs').forEach(t=>{const r=t.dataset.r.split(',').map(Number),[x0,y0]=G2S(r[0],r[1]),[x1,y1]=G2S(r[2],r[3]);Object.assign(t.style,{left:x0/dpr+'px',top:y0/dpr+'px',width:(x1-x0)/dpr+'px',height:(y1-y0)/dpr+'px'})})}
$$('[data-hs]').forEach(el=>{el.addEventListener('mouseenter',()=>$$('[data-hs='+el.dataset.hs+']').forEach(x=>x.classList.add('lit')));el.addEventListener('mouseleave',()=>$$('.lit').forEach(x=>x.classList.remove('lit')))});
const ready=()=>{fit();tags();requestAnimationFrame(frame)};img.complete&&img.naturalWidth?ready():img.onload=ready;
addEventListener('resize',()=>{fit();tags()});

// ---- адреса: /, /projects, /projects/<проект>, /news, /news/<запись>; сервер отдаёт нужный экран открытым, здесь только переключение
const parse=()=>{const p=location.pathname.replace(/\/+$/,'')||'/',r=p.slice(BASE.length);const m=r.match(/^\/projects\/([a-z0-9-]+)$/),n=r.match(/^\/news\/([a-f0-9-]{36})$/);
 return n?{view:'post',id:n[1]}:m?{view:'p',slug:m[1]}:r==='/projects'?{view:'inv'}:r==='/news'?{view:'news'}:{view:'home'}};
function show(){const r=parse(),cur=r.view==='p'?'inv':r.view==='post'?'news':r.view;
 $$('.view').forEach(v=>v.hidden=r.view==='post'?!(v.dataset.view==='post'&&v.dataset.id===r.id):v.dataset.view!==cur);$('.inv-panel').hidden=cur!=='inv';$$('.hs').forEach(t=>t.hidden=cur==='inv');
 $$('.prj').forEach(p=>p.hidden=!(r.view==='p'&&p.dataset.slug===r.slug));document.body.classList.toggle('pp-open',r.view==='p');
 if(r.view==='p'){const sl=$('.slot[data-slug="'+r.slug+'"]');sl&&pick(+sl.dataset.i)}
 $$('.dd').forEach(dd=>{const a=$('.ddm a[data-k="'+cur+'"]',dd);$('.ddv',dd).textContent=$('b',a).textContent;$$('.ddm a',dd).forEach(x=>x.classList.toggle('cur',x===a))});
 pops.forEach(p=>p.classList.remove('on'));$$('.lgs a').forEach(a=>a.href=location.pathname+(a.hreflang==='en'?'?lang=en':''))}
function pick(i){$$('.slot[data-i]').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));$$('.det').forEach(d=>d.classList.toggle('on',+d.dataset.i===i))}
$$('.slot[data-i]').forEach(s=>{s.addEventListener('mouseenter',()=>pick(+s.dataset.i));s.addEventListener('focus',()=>pick(+s.dataset.i))});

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
 pxt(()=>{history.pushState(null,'',u.pathname+u.search);show()})});
addEventListener('popstate',()=>pxt(show));

// ---- окна проектов при наведении на плитку
const pops=$$('.pop2');let hideT=0;
const hideSoon=()=>{clearTimeout(hideT);hideT=setTimeout(()=>pops.forEach(p=>p.classList.remove('on')),220)};
pops.forEach(p=>{p.addEventListener('mouseenter',()=>clearTimeout(hideT));p.addEventListener('mouseleave',hideSoon)});
$$('.gal').forEach(g=>$$('.g2',g).forEach(b=>b.addEventListener('click',()=>{$('.gm',g).src=b.dataset.src;$$('.g2',g).forEach(x=>x.classList.toggle('on',x===b))})));
// пиксельная заливка плитки: сетка клеток запоминается и пересоздаётся, когда окно сменило размер
function pxfill(t,on){let c=$('canvas.pf',t);if(!c){c=document.createElement('canvas');c.className='pf';t.prepend(c)}const r=t.getBoundingClientRect(),dpr=devicePixelRatio||1,S=8*dpr;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');
 const nx=Math.ceil(c.width/S),ny=Math.ceil(c.height/S);if(!t._o||t._nx!==nx||t._ny!==ny){t._nx=nx;t._ny=ny;t._o=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)t._o.push([x,y,Math.random(),Math.random()])}
 cancelAnimationFrame(t._raf);const t0=performance.now(),from=t._k||0,D=260;
 (function step(n){const k=Math.min(1,(n-t0)/D);t._k=from+(on-from)*k;g.clearRect(0,0,c.width,c.height);for(const q of t._o)if(q[2]<t._k){g.fillStyle='rgba(232,131,63,'+(.07+q[3]*.13)+')';g.fillRect(q[0]*S,q[1]*S,S-dpr,S-dpr)}if(k<1)t._raf=requestAnimationFrame(step)})(t0)}
$$('.sq[data-i]').forEach(t=>{const i=+t.dataset.i,open=()=>pops.forEach(p=>p.classList.toggle('on',+p.dataset.i===i));
 t.addEventListener('mouseenter',()=>{clearTimeout(hideT);open();pxfill(t,1)});
 t.addEventListener('mouseleave',()=>{pxfill(t,0);hideSoon()});
 t.addEventListener('focus',open);t.addEventListener('blur',()=>pops.forEach(p=>p.classList.remove('on')));
 t.addEventListener('click',()=>pops.forEach(p=>p.classList.remove('on')))});

// ---- страница проекта: скриншоты и вкладки
$$('.prj').forEach(pp=>$$('.th',pp).forEach(b=>b.addEventListener('click',()=>{const im=$('.show .p0 img, .show .big img',pp);im.src=b.dataset.src;$$('.th',pp).forEach(x=>x.classList.toggle('on',x===b))})));
document.addEventListener('click',ev=>{const b=ev.target.closest('.tb');if(!b)return;const p=b.closest('.prl');$$('.tb',p).forEach(x=>x.classList.toggle('on',x===b));$$('.tp',p).forEach(x=>x.classList.toggle('on',x.dataset.t===b.dataset.t))});

// ---- выпадающий список страниц (есть и в шапке страниц проектов)
function ddset(dd,o){$('.ddm',dd).hidden=!o;$('.ddb',dd).setAttribute('aria-expanded',o);dd.classList.toggle('open',o)}
document.addEventListener('click',ev=>{const b=ev.target.closest('.ddb');$$('.dd').forEach(dd=>{if(b&&dd.contains(b))ddset(dd,$('.ddm',dd).hidden);else if(!dd.contains(ev.target)||ev.target.closest('.ddm a'))ddset(dd,false)})});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')$$('.dd').forEach(dd=>ddset(dd,false))});
show();
})();
