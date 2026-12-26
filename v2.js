const acc=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
// Сайт v2: сцена-изба, пиксельный переход, окна проектов, вкладки. Разметку и данные отдаёт сервер (server/v2.mjs).
// Скрипт только переключает экраны и рисует; inline-стили запрещены CSP, поэтому позиции задаются через CSSOM (el.style.x=).
(()=>{
// data-mirror — копия для России на Яндексе: там английские страницы лежат в /en/…, а не за ?lang=en
const MIR='mirror' in document.documentElement.dataset,BASE=MIR&&document.documentElement.lang==='en'?'/en':'',$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// ---- сцена: горница, свеча, снег в окне, искры, проявление по пикселям
const cv=$('#scene'),cx=cv.getContext('2d');let GW=+cv.dataset.w,GH=+cv.dataset.h,img=new Image(),SC=cv.dataset.sc;
// избы нет на телефонах и планшетах — там её картинки и персонажей не грузим; появится место — загрузим
const ST=matchMedia('(min-width:1150px) and (min-height:540px)'),whenStage=f=>ST.matches?f():ST.addEventListener('change',f,{once:true});whenStage(()=>{img.src=cv.dataset.img});
const SCN=JSON.parse(cv.dataset.scn||'{}'),K=6;let W,H,s,ox,oy=0,VL=0,start=0,blocks=[],snow=[],sparks=[];const B=12;
// Виктор: разговор и его анимации ведёт viktor.js
const vkImg=new Image(),VKS={lx:33,ly:29,ready:0,fl:1,br:0,bl:0,nf:0,nb:3000,did:0};
// Виктор в сцене: свет от свечи слева (подсветка + мерцание), дыхание, моргание, тень под табуреткой
vkImg.onload=()=>{const c=document.createElement('canvas');c.width=107;c.height=189;const g=c.getContext('2d');g.drawImage(vkImg,0,0);VKS.o=g.getImageData(0,0,107,189);const b=new ImageData(new Uint8ClampedArray(VKS.o.data),107,189);[[46,23,7,4],[56,23,8,4]].forEach(([x,y,w,h])=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=((y+j)*107+x+i)*4,l=j===2;b.data[p]=l?70:223;b.data[p+1]=l?38:151;b.data[p+2]=l?28:108}});VKS.b=b;VKS.px=document.createElement('canvas');{const h=2*Math.round((SCN.desk&&SCN.desk.vk||[0,0,56])[2]);VKS.px.height=h;VKS.px.width=Math.round(h*107/189)}VKS.lit=document.createElement('canvas');VKS.lit.width=107;VKS.lit.height=189;VKS.ready=1};
{const c=SCN.desk;if(c&&c.vk&&c.cd){const k=189/c.vk[2];VKS.lx=53.5-Math.abs(c.cd[0]-c.vk[0])*k;VKS.ly=189-(c.vk[1]-c.cd[1])*k}}whenStage(()=>{vkImg.src='/assets/vk-seat-074dd7b1db.png'});
function vkBlur(f,r){const W=107,H=189,t=new Float32Array(W*H);for(let y=0;y<H;y++){let a=0;for(let x=-r;x<=r;x++)a+=f[y*W+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){t[y*W+x]=a/(2*r+1);a+=f[y*W+Math.min(W-1,x+r+1)]-f[y*W+Math.max(0,x-r)]}}for(let x=0;x<W;x++){let a=0;for(let y=-r;y<=r;y++)a+=t[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){f[y*W+x]=a/(2*r+1);a+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}}
// мягкий предел яркости: светлое сжимается, а не срезается в белый, — рисунок ткани, бумаги и волос остаётся виден
const soft=(m,T=132,X=236)=>m<=T?1:(T+(X-T)*(1-Math.exp(-(m-T)/(X-T))))/m;
function vkLight(fl,closed){const tp=TOD.P[TOD.k],rm=tp?tp.rim:[18,40,85];const out=window.FXS&&FXS.out.desk;const a=(closed?VKS.b:VKS.o).data,d=new ImageData(107,189),o=d.data,c=SCN.desk.vk,cd=SCN.desk.cd,k=c[2]/189,X0=c[0]-c[2]*107/189/2,Y0=c[1]-c[2];
 if(!VKS.edg){const A=(x,y)=>x<0||y<0||x>=107||y>=189?0:VKS.o.data[(y*107+x)*4+3];const L=new Float32Array(107*189),R=new Float32Array(107*189),S=new Float32Array(107*189);for(let y=0;y<189;y++)for(let x=0;x<107;x++){if(!A(x,y))continue;let l=0,r=0;for(let q=1;q<=10;q++){const w=1-(q-1)/10,ww=w*w*(3-2*w);if(!A(x-q,y)||!A(x-q,y-(q>>1)))l=Math.max(l,ww);if(!A(x+q,y)||!A(x,y-q)||!A(x+q,y-(q>>1)))r=Math.max(r,ww)}L[y*107+x]=l;R[y*107+x]=r*Math.max(.15,1-y/150)}
  for(let y=0;y<189;y++)for(let x=0;x<107;x++){const ax=X0+x*k,ay=Y0+y*k,dd=Math.hypot(ax-cd[0],ay-cd[1]-3);S[y*107+x]=Math.min(1,(70/dd)**1.6)*(.55+.45*Math.max(0,1-x/150))}
  vkBlur(L,3);vkBlur(L,3);vkBlur(R,2);vkBlur(R,2);vkBlur(S,4);VKS.edg={L,R,S}}
 const E=VKS.edg;for(let y=0;y<189;y++)for(let x=0;x<107;x++){const p=(y*107+x)*4;if(!a[p+3])continue;const q=y*107+x,lo=y<118?1:1-.62*Math.min(1,(y-118)/60)**1.3,f=out?0:fl*E.S[q]*lo,W=f*(.38+.9*E.L[q]),B=E.R[q],amb=tp?tp.vk[out?2:0]:.18,cw=tp?tp.vk[1]:1,ct=tp?tp.vt:[1,.92,1.1];
  const w=W*cw;let r=a[p]*(amb*ct[0]+1.05*w)+rm[0]*B,gg=a[p+1]*(amb*ct[1]+.7*w)+rm[1]*B,b=a[p+2]*(amb*ct[2]+.3*w)+rm[2]*B;if(tp){const m=soft(Math.max(r,gg,b));r*=m;gg*=m;b*=m}o[p]=Math.min(255,r);o[p+1]=Math.min(255,gg);o[p+2]=Math.min(255,b);o[p+3]=a[p+3]}
 VKS.lit.getContext('2d').putImageData(d,0,0);const g=VKS.px.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.clearRect(0,0,VKS.px.width,VKS.px.height);g.drawImage(VKS.lit,0,0,VKS.px.width,VKS.px.height)}
function vkTick(t){let ch=0;{const nf=window.FXS&&FXS.out.desk?1:FXS.f*1.08;if(Math.abs(nf-VKS.fl)>.012){VKS.fl=nf;ch=1}}const bl=t>VKS.nb&&t<VKS.nb+130?1:0;if(t>=VKS.nb+130)VKS.nb=t+2600+Math.random()*4200;if(bl!==VKS.bl){VKS.bl=bl;ch=1}VKS.br=Math.sin(t/1900)>.5?1:0;if(ch||!VKS.did){VKS.did=1;vkLight(VKS.fl,VKS.bl)}}

// части сайта грузятся по надобности; имя с отпечатком могло устареть (вкладка открыта с прошлой выкладки) — тогда берём обычное
const FILES=JSON.parse(document.documentElement.dataset.files||'{}');
function part(n){const add=(tag,key,f,attrs)=>{const e=document.createElement(tag);Object.assign(e,attrs);e[key]=FILES[f]||'/'+f;if(FILES[f])e.onerror=()=>{e.remove();delete FILES[f];add(tag,key,f,attrs)};(tag==='link'?document.head:document.body).appendChild(e)};
 add('link','href',n+'.css',{rel:'stylesheet'});add('script','src',n+'.js',{})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.dlg-x');if(b)b.closest('dialog').close()});
const GST=window.GST={fx:14,fo:0,hit:0,peeking:0,here:false,shadow:null,setShadow(k){const u=(window.GST_SHADOWS||{})[k];if(!u)return;const i=new Image();i.src=u;GST.shadow=i}},peepImg=new Image();whenStage(()=>{peepImg.src='/assets/peep-dark-3329fe1242.png'});
let zdLoaded=0;function loadZd(){if(zdLoaded||!document.getElementById('zdemo'))return;zdLoaded=1;part('zaperto')}let gsLoaded=0;function loadGuests(){if(gsLoaded)return;gsLoaded=1;part('guests')}
let vkLoaded=0;function loadVk(){if(vkLoaded)return;vkLoaded=1;part('viktor')}

function fit(){const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);s=H/GH;const sd=$('.side'),vl=Math.max(0,Math.min(W,((sd?sd.getBoundingClientRect().right:0)-r.left)*dpr)),vw=W-vl,c=SCN[SC]||{},wv=vw/s,L=Math.max(0,Math.min(GW-wv,(c.L0||0)*K-(c.b==null?1:c.b)*(wv-.63*GH)));ox=wv>=GW?vl+(vw-GW*s)/2:vl-L*s;oy=0;VL=vl;document.documentElement.style.setProperty('--iw',(Math.min(vw,.63*H)/dpr)+'px');cx.imageSmoothingEnabled=s<1;cx.imageSmoothingQuality='high';
 blocks=[];const nx=Math.ceil(W/(B*dpr)),ny=Math.ceil(H/(B*dpr));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)blocks.push([x*B*dpr,y*B*dpr,Math.random()*0.9+(1-y/ny)*0.25])}
const G2S=(x,y)=>[ox+x*GW*s,oy+y*GH*s];
// гость за дверью: тень ног в полосе света, стук (дверь вздрагивает), тёмный глаз в глазке; координаты в пикселях картинки 184×292
function drawGuest(){const c=SCN.door;if(!c)return;const u=K*s;
 if(GST.hit){const dx=(GST.hit===1?0:GST.hit===2?.25:.5)*u,[kx,ky,kw,kh]=c.knock;if(dx)cx.drawImage(img,kx*K,ky*K,kw*K,kh*K,ox+kx*u+dx,oy+ky*u,kw*u,kh*u);cx.fillStyle='rgba(0,0,0,'+.07*GST.hit+')';cx.fillRect(ox,oy,GW*s,GH*s)}
 
 if(GST.peeking&&peepImg.complete){const[p,q,w,h]=c.peep;cx.drawImage(peepImg,ox+(p-w/2)*u,oy+(q-h/2)*u,w*u,h*u)}}
function frame(t){if(!start)start=t;const k=(t-start)/260;cx.clearRect(0,0,W,H);cx.imageSmoothingEnabled=false;cx.drawImage(img,ox,oy,GW*s,GH*s);fxLayers();{const M=FXD[SC]&&FXD[SC].moon;if(TOD.k==='night'&&M&&M.bi&&M.bi.complete&&M.bi.naturalWidth){cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(M.bi,ox,oy,336*K*s,189*K*s);cx.restore()}}izSpill();izFx(t);if(SC==='desk'&&VKS.ready&&!(VKS.dlg||(VKS.dlg=document.getElementById('vk-view'))||{}).open){vkTick(t);const c=SCN.desk.vk,u=K*s,hh=c[2]*u,w=hh*107/189,x=ox+c[0]*u-w/2,yb=oy+c[1]*u,kk=hh/189,cut=150,lo=(189-cut)*kk;vkWall(x,yb,w,hh,u);cx.save();if(SCN.desk.cd[0]>c[0]){cx.translate(2*(ox+c[0]*u),0);cx.scale(-1,1)}{const P=VKS.px,ph=P.height,pw=P.width,cp=Math.round(ph*.79),kp=hh/ph,lp=(ph-cp)*kp;cx.drawImage(P,0,cp,pw,ph-cp,x,yb-lp,w,lp);cx.drawImage(P,0,0,pw,cp,x,yb-lp-cp*kp-VKS.br*u*.5,w,cp*kp+VKS.br*u*.5)}cx.restore();}if(SC==='door')drawGuest();if(ox>0){const fw=Math.min(GW*s*.25,160*(devicePixelRatio||1)),g=cx.createLinearGradient(ox,0,ox+fw,0);g.addColorStop(0,'#050505');g.addColorStop(1,'rgba(5,5,5,0)');cx.fillStyle=g;cx.fillRect(ox-1,oy,fw+1,GH*s)}
 if(k<1.2){cx.fillStyle='#0a0a0b';const bs=B*(devicePixelRatio||1);for(const b of blocks)if(b[2]>k)cx.fillRect(b[0],b[1],bs+1,bs+1)}
 requestAnimationFrame(frame)}
// подписи-точки на сцене стоят там, где предмет, при любом размере окна
function tags(){const dpr=devicePixelRatio||1;$$('.hs').forEach(t=>{const r=t.dataset.r.split(',').map(Number),[x0,y0]=G2S(r[0],r[1]),[x1,y1]=G2S(r[2],r[3]);Object.assign(t.style,{left:x0/dpr+'px',top:y0/dpr+'px',width:(x1-x0)/dpr+'px',height:(y1-y0)/dpr+'px',visibility:(x0+x1)/2<VL+8||(x0+x1)/2>W?'hidden':''});
 // табличка целиком в сцене: не заходит под левый блок и за край окна
 const l=t.querySelector('.lb');if(!l)return;l.style.left='';const q=l.getBoundingClientRect();if(!q.width)return;const sx=cv.getBoundingClientRect().left,d=Math.max(0,sx+VL/dpr+12-q.left)||Math.min(0,sx+W/dpr-12-q.right);if(d)l.style.left='calc(50% + '+d/(parseFloat(getComputedStyle(l).zoom)||1)+'px)'})}
$$('[data-hs]').forEach(el=>{el.addEventListener('mouseenter',()=>$$('[data-hs='+el.dataset.hs+']').forEach(x=>x.classList.add('lit')));el.addEventListener('mouseleave',()=>$$('.lit').forEach(x=>x.classList.remove('lit')))});
// ---- жизнь избы: огонь, свет, снег, тени под дверью, отклик предметов (координаты в пикселях арта 336×189)
const FXD={
 door:{lights:[{x:247,y:31,r:150,a:.18}],flames:[{x:246,y:34,f:'lamp'}],spill:{x0:266,x1:313,y:146,h:26},
  big:[]},
 desk:{lights:[{x:246.5,y:109,r:120,a:.14,c:1}],flames:[{x:245,y:112,f:'cd',c:1,patch:[243,102,251,112]}],panes:[[287,42,302,62],[305,42,320,62],[287,65,302,87],[305,65,320,87]],
  moon:{base:'/assets/moon-desk-base-74e76d3e2a.png',light:'/assets/moon-desk-light-e9ab7372be.png'},noBlue:[270,150,336,189],big:['vk']},
 win:{lights:[{x:185.5,y:101,r:130,a:.16,c:1}],flames:[{x:184,y:103,f:'cd',c:1,patch:[182,95,190,103]}],panes:[[252,44,270,65],[273,44,289,65],[252,68,270,92],[273,68,289,92]],
  steam:[137,79],wheel:[34.5,140.5,11.5],post:[32,35],big:[]}};
const FXS=window.FXS={out:{},hx:-1,hy:-1,ca:0,cb:null,lay:null,lk:'',nf:0,f:1,sn:{},sm:[],st:[],spin:0,spv:0};
const FL={cd:[[' o ',' Y ','oYo','YWY','YWY'],[' o ','oY ','YWo','YWY','YWY'],['  o',' Yo','YWY','YWY',' W '],['   ',' o ','oYo','YWY','YWY']],lamp:[[' o ','oYo','YWY'],[' Y ','YWo','YWY'],[' o ','YYo','WWY']]},FC={W:'#fff3c4',Y:'#ffc94a',o:'#e8722a'};
function fxLayers(){sprLoad();const k=SC+img.src;if(FXS.lk===k)return;FXS.lk=k;const D=FXD[SC]||{},w=336,h=189,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,0,0,w,h);const a=g.getImageData(0,0,w,h),N=img===raw?a:native(raw),warm=new ImageData(w,h),blue=new ImageData(w,h),glass=new ImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4,r=a.data[p],gg=a.data[p+1],b=a.data[p+2];let wv=0;for(const L of D.lights||[]){const d=Math.hypot(x-L.x,y-L.y);if(d<L.r)wv=Math.max(wv,(1-d/L.r)**2)}
  if(wv&&r>b){warm.data[p]=r;warm.data[p+1]=gg*.75;warm.data[p+2]=b*.45;warm.data[p+3]=255*wv}
  if(b>r+28&&b>70){blue.data[p]=r*.6;blue.data[p+1]=gg*.85;blue.data[p+2]=b;blue.data[p+3]=255}if(N.data[p+2]>N.data[p]+30&&N.data[p+2]>45)glass.data[p+3]=255}
 if(D.noBlue){const[x0,y0,x1,y1]=D.noBlue;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)blue.data[(y*w+x)*4+3]=0}
 if(D.moon&&!D.moon.bi&&TOD.k==='night'){D.moon.bi=new Image();D.moon.bi.src=D.moon.base;D.moon.li=new Image();D.moon.li.src=D.moon.light}
 const mk=d=>{const q=document.createElement('canvas');q.width=w;q.height=h;q.getContext('2d').putImageData(d,0,0);return q};FXS.lay={warm:mk(warm),blue:mk(blue),glass:mk(glass),sp:document.createElement('canvas'),sn:document.createElement('canvas')};FXS.lay.sp.width=FXS.lay.sn.width=w;FXS.lay.sp.height=FXS.lay.sn.height=h;FXS.lay.patch=(D.flames||[]).map(F=>{if(!F.patch)return null;const[x0,y0,x1,y1]=F.patch,q=document.createElement('canvas');q.width=w;q.height=h;const qd=new ImageData(w,h);for(let y=y0;y<y1;y++){const pl=(y*w+x0-1)*4,pr=(y*w+x1)*4,c=[0,1,2].map(k=>Math.min(a.data[pl+k],a.data[pr+k]));for(let x=x0;x<x1;x++){const o=(y*w+x)*4;qd.data[o]=c[0];qd.data[o+1]=c[1];qd.data[o+2]=c[2];qd.data[o+3]=255}}q.getContext('2d').putImageData(qd,0,0);return q});
 FXS.sn={};(D.panes||[]).forEach((p,i)=>{for(let j=0;j<4;j++)(FXS.sn[i]=FXS.sn[i]||[]).push(flake(p,1))})}
function flake(p,any){return{x:p[0]+Math.floor(Math.random()*(p[2]-p[0])),y:any?p[1]+Math.random()*(p[3]-p[1]):p[1]-1-Math.random()*6,v:.8+Math.random()*1.4,c:(TOD.k==='night'?['#1d3a78','#27498f','#3a62b4','#5a86d6']:TOD.P[TOD.k].fl)[Math.random()*4|0],s:Math.random()<.12?2:1}}
function corners(r,a,u){if(a<=0)return;const[x0,y0,x1,y1]=r,L=5*u,T=Math.max(1,Math.round(u*.6)),X0=ox+(x0-2)*u,Y0=oy+(y0-2)*u,X1=ox+(x1+2)*u,Y1=oy+(y1+2)*u;cx.fillStyle='rgba(245,225,200,'+(.42*a)+')';
 for(const[X,Y,sx,sy]of[[X0,Y0,1,1],[X1,Y0,-1,1],[X0,Y1,1,-1],[X1,Y1,-1,-1]]){cx.fillRect(sx>0?X:X-L,sy>0?Y:Y-T,L,T);cx.fillRect(sx>0?X:X-T,sy>0?Y:Y-L,T,L)}}
const SPR={"door": [{"box": [128, 61, 155, 116], "pv": [141, 64], "s": "/assets/spr-towel-d-904293d9f0.png", "u": "/assets/spr-towel-d-u-54facbf936.png"}], "desk": [{"box": [172, 40, 190, 69], "pv": [180, 42], "s": "/assets/spr-herbs-d1-77dbb94990.png", "u": "/assets/spr-herbs-d1-u-a14d515b6b.png"}, {"box": [172, 69, 190, 91], "pv": [180, 71], "s": "/assets/spr-herbs-d2-d9a3e35783.png", "u": "/assets/spr-herbs-d2-u-c5ebdea36d.png"}, {"box": [254, 38, 274, 74], "pv": [263, 40], "s": "/assets/spr-herbs-d3-dda08aac4a.png", "u": "/assets/spr-herbs-d3-u-04097d97b4.png"}], "win": [{"box": [58, 74, 83, 106], "pv": [70, 76], "s": "/assets/spr-herbs-w1-43b35275c9.png", "u": "/assets/spr-herbs-w1-u-1f649fa81f.png"}]},SW=[0,-6,4.4,-2.8,1.6,-.8,.3,0];for(const k in SPR)for(const o of SPR[k]){o.si=new Image();o.ui=new Image();o.t0=-1e9}
function sprLoad(){for(const o of SPR[SC]||[])if(!o.si.src){o.si.src=o.s;o.ui.src=o.u}}
function sprDraw(u){const now=performance.now();for(const o of SPR[SC]||[]){const k=(now-o.t0)/1700;if(k>=1||!o.si.complete||!o.ui.complete)continue;const[x0,y0,x1,y1]=o.box,w=x1-x0,h=y1-y0,f=k*(SW.length-1),i=Math.floor(f),e=f-i,ee=e*e*(3-2*e),ang=(SW[i]+(SW[i+1]-SW[i])*ee)*Math.PI/180,px=ox+o.pv[0]*u,py=oy+o.pv[1]*u;
 cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(sprTod(o,o.ui),ox+x0*u,oy+y0*u,w*u,h*u);cx.translate(px,py);cx.rotate(ang);cx.drawImage(sprTod(o,o.si),ox+x0*u-px,oy+y0*u-py,w*u,h*u);cx.restore()}}
function wheelDraw(u){const D=FXD[SC];if(!D||!D.wheel||FXS.spv<.002)return;FXS.spin+=FXS.spv;FXS.spv*=.982;const[wx,wy,wr]=D.wheel,X=ox+wx*u,Y=oy+wy*u;cx.save();cx.imageSmoothingEnabled=false;cx.beginPath();cx.arc(X,Y,wr*u,0,7);cx.clip();cx.translate(X,Y);cx.rotate(FXS.spin);cx.drawImage(img,(wx-wr)*K,(wy-wr)*K,2*wr*K,2*wr*K,-wr*u,-wr*u,2*wr*u,2*wr*u);cx.restore();const[a,b]=D.post;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(img,a*K,(wy-wr)*K,(b-a)*K,2*wr*K,ox+a*u,oy+(wy-wr)*u,(b-a)*u,2*wr*u);cx.restore()}
function izFx(t){const D=FXD[SC];if(!D||!FXS.lay)return;const u=K*s,lay=FXS.lay,now=performance.now();
 if(t>FXS.nf){FXS.nf=t+140+Math.random()*260;FXS.ft=.88+Math.random()*.12;FXS.fr=Math.random()*4|0}FXS.f+=((FXS.ft||1)-FXS.f)*.06;
 const out=!!FXS.out[SC];cx.save();cx.imageSmoothingEnabled=false;
 // тёплый свет дышит вместе с огнём; погашенная свеча — темнее
 if(!out){cx.globalCompositeOperation='lighter';cx.globalAlpha=(D.lights[0].a)*(TOD.k==='night'?1:TOD.P[TOD.k].cd)*(.7+.3*(FXS.f-.88)/.12);cx.drawImage(lay.warm,ox,oy,336*u,189*u)}
 else{if(lay.patch)for(const q of lay.patch)if(q)cx.drawImage(q,ox,oy,336*u,189*u);for(const L of D.lights){const X=ox+L.x*u,Y=oy+L.y*u,R=L.r*u,g=cx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(0,0,0,'+(TOD.k==='night'?.62:TOD.P[TOD.k].dk)+')');g.addColorStop(1,'rgba(0,0,0,0)');cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle=g;cx.fillRect(X-R,Y-R,2*R,2*R)}}
 // лунный свет медленно дышит (только ночью)
 cx.globalCompositeOperation='lighter';if(TOD.k==='night'){cx.globalAlpha=.07+.06*Math.sin(now/2300)+.02*Math.sin(now/530);cx.drawImage(lay.blue,ox,oy,336*u,189*u)}if(TOD.k==='night'&&D.moon&&D.moon.li&&D.moon.li.complete&&D.moon.li.naturalWidth){cx.globalAlpha=.92+.08*Math.sin(now/2300);cx.drawImage(D.moon.li,ox,oy,336*u,189*u)}cx.restore();
 // снег в проёмах окна, за рамой не виден
 if(D.panes){const g=lay.sn.getContext('2d');g.clearRect(0,0,336,189);g.globalCompositeOperation='source-over';D.panes.forEach((p,i)=>{for(const f of FXS.sn[i]||[]){f.y+=f.v*(1/60);if(f.y>p[3])Object.assign(f,flake(p,0));const y=Math.floor(f.y);if(y<p[1])continue;g.globalAlpha=.8;g.fillStyle=f.c;g.fillRect(f.x,y,f.s,f.s)}});g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(lay.glass,0,0);cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(lay.sn,ox,oy,336*u,189*u);cx.restore()}
 // огонь: пиксельное пламя по кадрам; погашенная свеча — закрыть пламя стеной и пустить дымок
 for(const[fi,F]of D.flames.entries()){if(F.c&&out)continue;
  const fr=FL[F.f][(FXS.fr||0)%FL[F.f].length];fr.forEach((row,j)=>{for(let i=0;i<3;i++){const ch=row[i];if(ch===' ')continue;cx.fillStyle=FC[ch];cx.globalAlpha=ch==='o'?.8:1;cx.fillRect(ox+(F.x+i)*u,oy+(F.y-fr.length+j)*u,u,u)}});cx.globalAlpha=1}
 FXS.sm=FXS.sm.filter(p=>now-p.t<2600);for(const p of FXS.sm){const k=(now-p.t)/2600;cx.fillStyle='rgba(150,140,135,'+(.55*(1-k))+')';cx.fillRect(ox+Math.round(p.x+Math.sin(k*6+p.p)*1.2)*u,oy+Math.round(p.y-k*14)*u,u,u)}
 // пар над самоваром
 if(D.steam){if(Math.random()<.04)FXS.st.push({t:now,p:Math.random()*6});FXS.st=FXS.st.filter(p=>now-p.t<3200);for(const p of FXS.st){const k=(now-p.t)/3200;cx.fillStyle='rgba(205,200,195,'+(.35*(1-k))+')';cx.fillRect(ox+Math.round(D.steam[0]+Math.sin(k*5+p.p)*1.5)*u,oy+Math.round(D.steam[1]-k*16)*u,u,u)}}
 sprDraw(u);wheelDraw(u);
 // пиксельные уголки у больших предметов
 let big=null;for(const b of D.big||[]){const r=b==='vk'?vkRect():b;if(r&&FXS.hx>=r[0]&&FXS.hx<=r[2]&&FXS.hy>=r[1]&&FXS.hy<=r[3])big=r}if(big)FXS.cb=big;FXS.ca+=((big?1:0)-FXS.ca)*.18;if(FXS.cb)corners(FXS.cb,FXS.ca,u)}
function vkWall(x,yb,w,hh,u){if(FXS.out.desk||TOD.k==='day')return;const T=VKS.wl||(VKS.wl=document.createElement('canvas'));T.width=Math.max(1,Math.round(w));T.height=Math.max(1,Math.round(hh));const g=T.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,T.width,T.height);g.drawImage(VKS.px,0,0,T.width,T.height);g.globalCompositeOperation='source-in';g.fillStyle='#0d0503';g.fillRect(0,0,T.width,T.height);g.globalCompositeOperation='source-over';const sc=1.28,dx=w*.32,top=yb-hh*sc-6*u;cx.save();cx.globalAlpha=.42*(VKS.fl||1);cx.beginPath();cx.rect(0,0,cv.width,oy+118*u);if(TOD.k!=='night')cx.rect(ox+274*u,oy+28*u,57*u,69*u);cx.clip('evenodd');cx.drawImage(T,x+dx-(w*sc-w)/2,top,w*sc,hh*sc);cx.restore()}
function vkRect(){const c=SCN.desk&&SCN.desk.vk;if(!c)return null;const w=c[2]*107/189;return[c[0]-w/2,c[1]-c[2],c[0]+w/2,c[1]]}
// свет из-под двери и тени гостей в нём
function izSpill(){const D=FXD.door,S=D.spill;if(SC!=='door'||!FXS.lay)return;const u=K*s,c=FXS.lay.sp,g=c.getContext('2d'),now=performance.now();g.clearRect(0,0,336,189);g.globalCompositeOperation='source-over';
 const tp=TOD.P[TOD.k],c1=tp?tp.line:'140,185,255',c2=tp?tp.spill:'70,120,225';g.fillStyle='rgba('+c1+',.85)';g.fillRect(S.x0,S.y,S.x1-S.x0,1);for(let j=1;j<=S.h;j++){const k=j/S.h,sp=Math.round(j*.75),al=.42*(1-k)**1.4;for(let x=S.x0-sp;x<S.x1+sp;x++){const e=Math.min(x-(S.x0-sp),S.x1+sp-1-x),fade=Math.min(1,e/4);if((x+j)%2&&k>.6)continue;g.fillStyle='rgba('+c2+','+(al*fade)+')';g.fillRect(x,S.y+j,1,1)}}
 if(GST.fo>0&&GST.shadow&&GST.shadow.complete&&GST.shadow.naturalWidth){g.globalCompositeOperation='destination-out';g.globalAlpha=GST.fo;const rw=S.x1-S.x0;g.drawImage(GST.shadow,S.x0+GST.fx/13.882*rw,S.y-1,rw,S.h+3);g.globalAlpha=1}
 cx.save();cx.imageSmoothingEnabled=false;cx.globalCompositeOperation='lighter';cx.globalAlpha=.85+.15*Math.sin(now/1900);cx.drawImage(c,ox,oy,336*u,189*u);cx.restore()}
{const st=$('.stage');const pos=e=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1,u=K*s;return[((e.clientX-r.left)*d-ox)/u,((e.clientY-r.top)*d-oy)/u]},inR=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 if(st){st.addEventListener('mousemove',e=>{[FXS.hx,FXS.hy]=pos(e);const D=FXD[SC]||{},x=FXS.hx,y=FXS.hy;let p=(SPR[SC]||[]).some(o=>inR(o.box,x,y))||(D.wheel&&Math.hypot(x-D.wheel[0],y-D.wheel[1])<D.wheel[2])||(D.flames||[]).some(F=>F.c&&inR([F.x-1,F.y-8,F.x+4,F.y+10],x,y));cv.style.cursor=p?'pointer':''});
  st.addEventListener('mouseleave',()=>{FXS.hx=FXS.hy=-1});
  st.addEventListener('click',e=>{if(e.target.closest('a,button,.hs,dialog'))return;const[x,y]=pos(e),D=FXD[SC]||{};
   for(const F of D.flames||[])if(F.c&&inR([F.x-1,F.y-8,F.x+4,F.y+10],x,y)){const o=FXS.out[SC]=!FXS.out[SC];todScene(SC);VKS.did=0;if(o)for(let i=0;i<6;i++)FXS.sm.push({t:performance.now()+i*180,x:F.x+1,y:F.y-5,p:i});if(SC==='desk')VKS.nf=0;return}
   for(const o of SPR[SC]||[])if(inR(o.box,x,y)){o.t0=performance.now();return}if(D.wheel&&Math.hypot(x-D.wheel[0],y-D.wheel[1])<D.wheel[2]){FXS.spv=.2;return}})}}

// ---- время суток: по часам посетителя (6–10 утро, 10–17 день, 17–21 вечер, иначе ночь) или кнопкой в углу избы.
// Исходные рисунки ночные; остальное перекрашивается здесь же: синие «уличные» пиксели и общий свет комнаты. Глазок красит guests.js.
const TOD=window.TOD={k:'night',P:{
 morning:{top:[108,124,176],low:[246,178,138],wood:[74,72,112],mid:[150,138,176],snow:[255,226,206],beam:[255,178,116],gain:1.65,gamma:.84,cool:[1,.97,1],disc:[255,214,150],sun:[262,70,4.8],cd:.55,off:.75,dk:.1,vk:[.5,.5,.42],vt:[1.04,.96,.98],line:'255,206,170',spill:'214,128,84',fl:['#fff0e6','#f6d9cc','#e9c3bd','#ffffff'],rim:[70,44,34]},
 day:{top:[118,178,226],low:[206,228,240],wood:[92,116,140],mid:[158,188,212],snow:[250,253,255],beam:[240,226,190],gain:2.25,gamma:.7,cool:[.93,1,1.08],disc:[255,250,224],sun:[280.5,50,4.2],cd:.25,off:1,dk:0,vk:[.74,.3,.68],vt:[1,.98,.96],line:'250,244,224',spill:'176,168,146',fl:['#ffffff','#f4f9ff','#e6f0fa','#ffffff'],rim:[72,74,70]},
 evening:{top:[66,48,104],low:[236,108,66],wood:[40,28,62],mid:[122,72,118],snow:[255,172,128],beam:[236,104,60],gain:1.25,gamma:.93,cool:[1.03,.97,.97],disc:[255,190,110],sun:[277,73,4.8],cd:.8,off:.5,dk:.25,vk:[.34,.8,.25],vt:[1.08,.92,1],line:'255,170,110',spill:'214,88,44',fl:['#ffc9a0','#f0a184','#c97a86','#ffd9b8'],rim:[74,30,14]}},
 auto(){const h=new Date().getHours();return h<6||h>=21?'night':h<10?'morning':h<17?'day':'evening'}};
const TWIN={win:[271,90,90,70],desk:[302,62,95,75],door:[289,120,150,110]};
let raw=img; // исходный (ночной) рисунок сцены; img — то, что рисуется
const native=i=>{const c=document.createElement('canvas');c.width=336;c.height=189;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(i,0,0,336,189);return g.getImageData(0,0,336,189)};
const lerp=(st,v,k)=>{if(v<=st[0][0])return st[0][1][k];for(let i=1;i<st.length;i++)if(v<=st[i][0]){const a=st[i-1],b=st[i],t=(v-a[0])/(b[0]-a[0]||1);return a[1][k]+(b[1][k]-a[1][k])*t}return st[st.length-1][1][k]};
// перекрасить кусок комнаты: d — пиксели, x0,y0 — где он стоит в сцене
function tint(d,w,h,x0,y0,sc){const P=TOD.P[TOD.k],p=sc==='door'&&P.gain>1.5?{...P,gain:1.3,gamma:.84}:P,o=d.data,n=TWIN[sc],D=FXD[sc]||{},C=(D.lights||[]).find(l=>l.c),gone=C&&FXS.out[sc],sat=p.gain>1.5?.82:.95,det=[[14,p.wood],[40,p.mid],[70,p.mid],[120,p.snow],[200,p.snow]],Y0=sc==='win'?44:32;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4;if(!o[q+3])continue;const x=x0+i,y=y0+j,r=o[q],g=o[q+1],b=o[q+2],L=.3*r+.59*g+.11*b,blue=b>r+6;if(sc==='door'&&blue){const v=Math.min(1,L/125);for(let k=0;k<3;k++)o[q+k]=(p.top[k]*.35+p.low[k]*.65)*v;continue}
  const near=Math.min(1,Math.max(.35,1.25-Math.hypot((x-n[0])/n[2],(y-n[1])/n[3])*.55)),cl=C?Math.max(0,1-Math.hypot((x-C.x)*.8,y-C.y)/C.r)**1.3:0,/* сколько здесь света свечи: он уже нарисован на ночной картинке, при дневном его убавляем, у погашенной свечи — убираем */m=(1+(p.gain-1)*near)*255/(1+cl*(gone?1.5:1.25*(1-p.cd))+(gone?cl**4*2.5:0)),c=[(r/255)**p.gamma*m,(g/255)**p.gamma*m,(b/255)**p.gamma*m],l=.3*c[0]+.59*c[1]+.11*c[2];
  for(let k=0;k<3;k++)c[k]=(l+(c[k]-l)*sat)*(p.cool[k]*near+1-near);
  let pane=false,sky=false,moon=false;
  if(sc==='win'){pane=(x>=252&&x<=268||x>=271&&x<=288)&&y>=44&&y<=92&&(blue||L<26)&&!(y>=65&&y<=66)&&!(y>=85&&x>=273&&x<=286&&!blue)||blue&&x>=251&&x<=290&&y>=39&&y<=42;moon=Math.hypot(x-280.5,y-50)<4.7;sky=pane&&(b>=60&&L<46&&y<79||moon)}
  else if(sc==='desk'){pane=blue&&x>=274&&x<=331&&y>=28&&y<=97;sky=pane&&b>=60&&L<46&&y<82}
  if(sky){const e=Math.round(Math.min(1,Math.max(0,(y-Y0)/(80-Y0)))*7)/7,S=p.sun,dsc=sc==='win'&&Math.hypot(x-S[0],y-S[1])<S[2]&&!(x>268&&x<272);for(let k=0;k<3;k++)c[k]=dsc?p.disc[k]:p.top[k]*(1-e)+p.low[k]*e}
  else if(pane)for(let k=0;k<3;k++)c[k]=lerp(det,L,k);
  else if(blue){const v=Math.min(1,Math.max(.35,L/120));for(let k=0;k<3;k++)c[k]=p.beam[k]*v+c[k]*.12}
  if(!sky&&!pane){if(gone&&!blue){const t=Math.min(1,cl*1.5)*.7*p.off,e=.3*c[0]+.59*c[1]+.11*c[2];c[0]+=(e*1.13-c[0])*t;c[1]+=(e*.96-c[1])*t;c[2]+=(e*.84-c[2])*t}const m=soft(Math.max(c[0],c[1],c[2]));c[0]*=m;c[1]*=m;c[2]*=m}
  o[q]=c[0];o[q+1]=c[1];o[q+2]=c[2]}return d}
function todScene(sc){if(TOD.k==='night'){img=raw;return}
 const c=document.createElement('canvas');c.width=336;c.height=189;const g=c.getContext('2d',{willReadFrequently:true});g.putImageData(tint(native(raw),336,189,0,0,sc),0,0);const b=document.createElement('canvas');b.width=336*K;b.height=189*K;const q=b.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,0,0,b.width,b.height);b.src=raw.src+'#'+TOD.k+(FXS.out[sc]?'-':'');img=b}
// качающиеся вещи красятся так же, как стена за ними
function sprTod(o,i){if(TOD.k==='night')return i;const c=o.tc||(o.tc={}),key=TOD.k+(i===o.si?'s':'u')+(FXS.out[SC]?'-':'');if(c[key])return c[key];const[x0,y0,x1,y1]=o.box,w=x1-x0,h=y1-y0,q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d');g.drawImage(i,0,0,w,h);g.putImageData(tint(g.getImageData(0,0,w,h),w,h,x0,y0,SC),0,0);return c[key]=q}
async function setTod(k,anim){if(!(k==='night'||TOD.P[k])||k===TOD.k)return;if(anim&&k==='night'){const my=setTod.n=(setTod.n||0)+1;await Promise.race([Promise.all(moonLoad(SC)),new Promise(r=>setTimeout(r,4000))]);if(my!==setTod.n)return}else setTod.n=(setTod.n||0)+1;TOD.k=k;document.documentElement.dataset.tod=k;$$('.tods button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tod===k)));VKS.did=0;if(raw.naturalWidth){todScene(SC);if(anim)start=0}}
{let m='';try{m=sessionStorage.getItem('tod')||''}catch{}setTod(m||TOD.auto());setInterval(()=>{if(!TOD.man)setTod(TOD.auto(),1)},60000);TOD.man=!!m;
 $$('.tods button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.tod===TOD.k));b.addEventListener('click',()=>{TOD.man=true;try{sessionStorage.setItem('tod',b.dataset.tod)}catch{}setTod(b.dataset.tod,1)})})}

// сцена открывается целиком: ждём картинку комнаты и всё, что в ней стоит (Виктора, луну, пучки трав, полотенце, шрифт табличек), и только потом показываем разом
const stg=$('.stage'),got=i=>i.complete&&i.naturalWidth?Promise.resolve():new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}).then(()=>{}),moonLoad=sc=>{const M=(FXD[sc]||{}).moon;if(!M)return[];if(!M.bi){M.bi=new Image();M.bi.src=M.base;M.li=new Image();M.li.src=M.light}return[got(M.bi),got(M.li)]};
const partsOf=sc=>{const L=[];for(const o of SPR[sc]||[]){if(!o.si.src){o.si.src=o.s;o.ui.src=o.u}L.push(got(o.si),got(o.ui))}if(sc==='desk'){if(!vkImg.src)vkImg.src='/assets/vk-seat-074dd7b1db.png';L.push(got(vkImg))}if(TOD.k==='night')L.push(...moonLoad(sc));if(document.fonts)L.push(document.fonts.ready);return Promise.race([Promise.all(L),new Promise(r=>setTimeout(r,6000))])};
const opened=()=>stg&&stg.classList.remove('is-load');
const ready=async()=>{await partsOf(SC);opened();todScene(SC);fit();tags();requestAnimationFrame(frame);setTimeout(()=>{for(const k of['door','win','desk'])if(k!==SC&&ST.matches){const d=cv.dataset['sc'+k[0].toUpperCase()+k.slice(1)];if(d)new Image().src=d.split('|')[0];partsOf(k)}},1200);(window.requestIdleCallback||setTimeout)(loadVk,{timeout:1500});(window.requestIdleCallback||setTimeout)(loadGuests,{timeout:2500});if(SC==='win')setTimeout(loadOak,600)};raw.complete&&raw.naturalWidth?ready():raw.onload=ready;
addEventListener('resize',()=>{fit();tags()});

// ---- адреса: /, /projects, /projects/<проект>, /news, /news/<запись>; сервер отдаёт нужный экран открытым, здесь только переключение
const parse=()=>{const p=location.pathname.replace(/\/+$/,'')||'/',r=p.slice(BASE.length);const m=r.match(/^\/projects\/([a-z0-9-]+)$/),n=r.match(/^\/news\/([a-f0-9-]{36})$/),d=r.match(/^\/(privacy|terms)\/([a-z0-9-]+)$/);
 if($('.view.nf:not([hidden])')&&!d&&!n&&!m&&!['/','/projects','/news'].includes(r||'/'))return {view:'nf'};
 return d?{view:'legal',id:d[1]+'-'+d[2]}:n?{view:'post',id:n[1]}:m?{view:'p',slug:m[1]}:r==='/projects'?{view:'inv'}:r==='/news'?{view:'news'}:{view:'home'}};

// сцена зависит от экрана: «Проекты» — комната с окном, остальные — горница; подсказки-точки показываются только своей сцены
function setScene(sc){if(sc===SC)return;const d=cv.dataset['sc'+sc[0].toUpperCase()+sc.slice(1)].split('|');if(!ST.matches){SC=sc;GW=+d[1];GH=+d[2];cv.dataset.img=d[0];$$('.hs').forEach(t=>t.hidden=t.dataset.sc!==sc);return}const n=new Image(),my=setScene.n=(setScene.n||0)+1;n.onload=async()=>{await partsOf(sc);if(my!==setScene.n)return;/* успели перейти дальше */opened();raw=n;GW=+d[1];GH=+d[2];SC=sc;todScene(sc);start=0;fit();$$('.hs').forEach(t=>t.hidden=t.dataset.sc!==sc);tags();if(sc==='win')loadOak()};n.src=d[0]}
let oakLoaded=0;function loadOak(){if(oakLoaded)return;oakLoaded=1;part('oak')}
window.SITE_LANG=document.documentElement.lang;
function show(){const r=parse(),cur=r.view==='p'||r.view==='legal'?'inv':r.view==='post'?'news':r.view;
 $$('.view').forEach(v=>v.hidden=r.view==='post'||r.view==='legal'?!(v.dataset.view===r.view&&v.dataset.id===r.id):v.dataset.view!==cur);closePanel();setScene(cur==='inv'?'win':cur==='news'?'desk':'door');
 $$('.prj').forEach(p=>p.hidden=!(r.view==='p'&&p.dataset.slug===r.slug));document.body.classList.toggle('pp-open',r.view==='p');$$('.prj:not([hidden]) .cr').forEach(c=>c.reset&&c.reset());
 if(r.view==='p'){const sl=$('.sqp .sq[data-slug="'+r.slug+'"]');sl&&pick(+sl.dataset.i)}else $$('.sqp .sq.on').forEach(s=>s.classList.remove('on'));/* закрыл проект — плитка снова обычная */
 $$('.dd').forEach(dd=>{const a=$('.ddm a[data-k="'+cur+'"]',dd);if(!a){$('.ddv',dd).textContent='404';$$('.ddm a',dd).forEach(x=>x.classList.remove('cur'));return}$('.ddv',dd).textContent=$('b',a).textContent;$$('.ddm a',dd).forEach(x=>x.classList.toggle('cur',x===a))});
 pops.forEach(p=>p.classList.remove('on'));hbar();heads();waitView();$$('.lgl').forEach(a=>a.href=MIR?a.dataset.to==='en'?'/en'+(location.pathname==='/'?'':location.pathname):location.pathname.slice(3)||'/':location.pathname+(a.dataset.to==='en'?'?lang=en':''))}
const SITE=document.documentElement.dataset.site,HT=document.documentElement.dataset.ht;
// телевизор-логотип: кадры и тайминги в assets/tv-data-*.json (tools/tv/tv.py), один лист картинок на все места
const TV={d:null,p:null};
const tvData=()=>TV.p||(TV.p=fetch(document.documentElement.dataset.tv).then(r=>r.json()).then(d=>new Promise(ok=>{const i=new Image();i.onload=()=>{TV.d=d;ok(d)};i.onerror=()=>ok(null);i.src=d.src})).catch(()=>null));
function tvShow(el,f){const D=TV.d;if(!D||el._f===f)return;const w=el.clientWidth;if(!w)return;if(el._w!==w){el._w=w;el.style.backgroundImage='url('+D.src+')';el.style.backgroundSize=D.cols*w+'px '+D.rows*w+'px'}el._f=f;el.style.backgroundPosition=-(f%D.cols)*w+'px '+-Math.floor(f/D.cols)*w+'px'}
function tvLoop(el,key){let i=0,on=true;tvData().then(D=>{if(!D)return;const q=D.seq[key];(function step(){if(!on)return;tvShow(el,q[i][0]);const d=q[i][1];i=(i+1)%q.length;setTimeout(step,d)})()});return()=>{on=false}}
// шапка: сам моргает и смотрит по сторонам, следит за близким курсором, раз в полминуты показывает AM;
// двойной клик — сердце, долгое нажатие — говорит, как любит щитпост, обычный клик — на главную
tvData().then(D=>{const el=$('.zgl2 .tvl');if(!D||!el)return;const a=el.closest('a'),R=200,rnd=(p,q)=>p+Math.random()*(q-p),lim=n=>Math.max(-1,Math.min(1,n));
 let mx=null,my=0,x=0,y=0,gx=0,gy=0,q=null,i=0,left=0,last=Date.now(),blink=last+1500,look=last+2500,am=last+rnd(25e3,35e3),held=false,touch=false,hold=0,keep=false;
 const run=(s)=>{q=s;i=0;left=q[0][1];tvShow(el,q[0][0])},play=(k,skip)=>{keep=false;run(D.seq[k].slice(skip||0))};
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{mx=null});
 setInterval(()=>{const now=Date.now(),dt=now-last;last=now;if(document.hidden)return;
  if(q){left-=dt;while(left<=0){if(++i>=q.length){q=null;break}left+=q[i][1]}if(q){tvShow(el,q[i][0]);return}if(!keep)x=y=0;keep=false}
  let p=null;if(mx!==null){const r=el.getBoundingClientRect(),dx=mx-r.left-r.width*.4,dy=my-r.top-r.height*.48;if(Math.hypot(dx,dy)<R+r.width/2)p={dx,dy,w:r.width}}
  if(p){look=now+1200;if(Math.abs(p.dx)<p.w*.2&&Math.abs(p.dy)<p.w*.3){x=y=gx=gy=0;tvShow(el,D.cross[p.dy<-p.w*.1?0:p.dy>p.w*.1?2:1]);return}
   gx=Math.round(3*lim(p.dx/(p.w*.5+30)));gy=Math.round(4*lim(p.dy/(p.w*.5+30)))}
  else if(now>look){[gx,gy]=[[0,0],[-3,0],[3,1],[0,0],[2,-2],[-2,2]][Math.floor(Math.random()*6)];look=now+rnd(1200,3400)}
  x+=Math.sign(gx-x);y+=Math.sign(gy-y);tvShow(el,D.gaze[y+4][x+3]);
  if(now>blink&&x===gx&&y===gy){const gz=D.gaze[y+4][x+3],b=D.seq.idle.slice(1,4);run(x||y?[b[1],[gz,40]]:b);keep=true;blink=now+rnd(2200,5700)}
  else if(now>am){if(!p)play('am',4);am=now+rnd(25e3,35e3)}},33);
 a.addEventListener('dblclick',e=>{e.preventDefault();play('heart',2)});
 a.addEventListener('pointerdown',e=>{if(e.button)return;held=false;touch=e.pointerType==='touch';hold=setTimeout(()=>{held=true;play('talk')},480)});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>a.addEventListener(t,()=>clearTimeout(hold)));
 a.addEventListener('click',e=>{if(held){e.preventDefault();e.stopImmediatePropagation();held=false}},true);
 a.addEventListener('contextmenu',e=>{if(held||touch)e.preventDefault()});a.addEventListener('dragstart',e=>e.preventDefault());
 addEventListener('sitenav',()=>play('chan',1));addEventListener('popstate',()=>play('chan',1));addEventListener('peepopen',()=>play('door',1));
 let first=false;try{first=!sessionStorage.getItem('tv');sessionStorage.setItem('tv','1')}catch{}if(first)play('on',1)});
// загрузка: если у открытого раздела картинки грузятся дольше 0,4 с — телевизор с точками поверх колонки
function waitView(){const act=$('.prj:not([hidden])')||$('.view:not([hidden])');if(!act)return;const imgs=[...act.querySelectorAll('img')].filter(i=>!i.complete&&i.loading!=='lazy');if(!imgs.length)return;
 const t=setTimeout(()=>{if(imgs.every(i=>i.complete))return;const box=document.createElement('div');box.className='tv-load';box.setAttribute('role','status');const an=document.createElement('span');an.className='tva';const tx=document.createElement('small');tx.textContent=document.documentElement.lang==='en'?'Loading…':'Загружаю…';box.append(an,tx);
  const host=act.matches('.prj')?act.querySelector('.pnl')||act:act;if(getComputedStyle(host).position==='static')host.style.position='relative';host.append(box);const stop=tvLoop(an,'load');
  const end=()=>{clearTimeout(cap);stop();box.remove()};const cap=setTimeout(end,6000);Promise.all(imgs.map(i=>i.complete?0:new Promise(ok=>{i.addEventListener('load',ok,{once:true});i.addEventListener('error',ok,{once:true})}))).then(end)},400);
 Promise.all(imgs.map(i=>new Promise(ok=>{i.addEventListener('load',ok,{once:true});i.addEventListener('error',ok,{once:true})}))).then(()=>clearTimeout(t))}
// 404: телевизор ищет страницу и показывает «404»
const nfA=$('.nf .tva');if(nfA)tvLoop(nfA,'e404');
function hbar(){const h=$('.lh');if(!h)return;const z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1;document.documentElement.style.setProperty('--hb',Math.round(h.getBoundingClientRect().bottom+(innerWidth>=1150?18:10)*z)+'px')}
addEventListener('resize',hbar);hbar();
function heads(){const act=$('.prj:not([hidden])')||$('.view:not([hidden])');let main=null;
 $$('.hx').forEach(e=>{const want=act&&act.contains(e)?'H1':'H2';if(want==='H1')main=e;if(e.tagName===want)return;const n=document.createElement(want);for(const a of e.attributes)n.setAttribute(a.name,a.value);n.append(...e.childNodes);e.replaceWith(n);if(want==='H1')main=n});
 const home=act&&act.dataset.view==='home';document.title=act&&act.dataset.title?act.dataset.title:main&&!home?main.textContent.trim()+' · '+SITE:HT;
 // под открытой страницей проекта ничего не ловит клавиатуру
 const pj=$('.prj:not([hidden])');$$('.view,.sfoot,.stage').forEach(e=>{e.inert=!!pj});if(pj&&pj.dataset.slug==='zaperto')loadZd()}
heads();
$('.skip')&&$('.skip').addEventListener('click',e=>{e.preventDefault();const h=$('h1.hx');h&&(h.tabIndex=-1,h.focus())});
function pick(i){$$('.sqp .sq[data-i]').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));$$('.det').forEach(d=>d.classList.toggle('on',+d.dataset.i===i))}
// описание проекта: закрыто, пока не нажали на предмет; открывается поверх экрана, закрывается нажатием мимо, крестиком или Esc
const panel=$('.inv-panel');
function closePanel(){if(panel.hidden)return;panel.hidden=true;document.body.classList.remove('pn-open');$$('.sqp .sq.on').forEach(s=>s.classList.remove('on'))}
const allTiles=$$('.sqp .sq');
$$('.fc').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;$$('.fc').forEach(x=>x.classList.toggle('on',x===b));$('.sqp').replaceChildren(...allTiles.filter(s=>f==='all'||s.dataset.kind===f))}));
panel.addEventListener('click',ev=>{if(ev.target===panel||ev.target.closest('.pclose'))closePanel()});
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!panel.hidden)closePanel()});

// ---- пиксельный переход: только над левой колонкой (размер холста задаёт CSS), на малых экранах — над всей страницей
const tv=document.createElement('canvas');tv.className='pxt';document.body.appendChild(tv);const tx=tv.getContext('2d');let busy=false;
function pxt(swap){if(busy){swap();return}busy=true;const dpr=devicePixelRatio||1,C=10*dpr;tv.classList.add('on');const rc=tv.getBoundingClientRect();tv.width=Math.round(rc.width*dpr);tv.height=Math.round(rc.height*dpr);
 const nx=Math.ceil(tv.width/C),ny=Math.ceil(tv.height/C),cells=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)cells.push([x*C,y*C,Math.random()<.07?acc('--a'):'#0a0a0b']);
 const ord=a=>a.map(c=>[Math.random(),c]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);let A=ord(cells),t0=0;const D=70;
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
// первый кадр страницы проекта начинает грузиться, как только мышь или палец на ссылке
const warm=slug=>{const i=$('.prj[data-slug="'+slug+'"] .cf');if(i&&i.loading==='lazy')i.loading='eager'};
['pointerover','pointerdown','focusin'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest&&e.target.closest('a[data-nav]'),m=a&&a.pathname.match(/\/projects\/([a-z0-9-]+)$/);if(m)warm(m[1])},{passive:true}));

// ---- окна проектов при наведении на плитку
const pops=$$('.pop2');
// Окно не пропадает, пока мышь идёт к его кнопкам: открывается через 120 мс, закрывается через 400 мс после ухода и с плитки, и с окна,
// а пока мышь движется к окну (внутри «безопасного треугольника» от курсора к краю окна), другие плитки его не меняют сразу
let openI=-1,closeT=0,intentT=0,mx=0,my=0,px=0,py=0;
const popOf=i=>pops.find(p=>+p.dataset.i===i);
// картинки окон грузятся, когда мышь дошла до плиток или когда окно открылось
const popImg=e=>{if(e&&!e.src&&e.dataset.src)e.src=e.dataset.src};
$('.sqs')&&['pointerenter','focusin'].forEach(t=>$('.sqs').addEventListener(t,()=>{if(ST.matches)$$('.pop2 .gm').forEach(popImg)},{once:true}));
const popShow=i=>{openI=i;if(ST.matches){const p=popOf(i);popImg($('.gm',p))}pops.forEach(p=>p.classList.toggle('on',+p.dataset.i===i))};
const hideNow=()=>{clearTimeout(closeT);closeT=0;clearTimeout(intentT);openI=-1;pops.forEach(p=>p.classList.remove('on'))};
const hideSoon=()=>{clearTimeout(closeT);closeT=setTimeout(hideNow,400)};
addEventListener('mousemove',e=>{px=mx;py=my;mx=e.clientX;my=e.clientY;if(closeT&&openI>=0&&towardPop())hideSoon()},{passive:true});
const side=(a,b,c)=>(a[0]-c[0])*(b[1]-c[1])-(b[0]-c[0])*(a[1]-c[1]);
const inTri=(p,a,b,c)=>{const d1=side(p,a,b),d2=side(p,b,c),d3=side(p,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))};
// движется ли мышь к открытому окну: курсор (откуда пришёл) и две дальние вертикальные вершины края окна, ближнего к плиткам
const towardPop=()=>{const p=popOf(openI);if(!p)return false;const r=p.getBoundingClientRect(),x=(mx<r.left)?r.left:r.right;return inTri([mx,my],[px||mx,py||my],[x,r.top],[x,r.bottom])||inTri([mx,my],[px,py],[x,r.top],[x,r.bottom])};
pops.forEach(p=>{p.addEventListener('mouseenter',()=>{clearTimeout(closeT);closeT=0;clearTimeout(intentT)});p.addEventListener('mouseleave',hideSoon)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&openI>=0)hideNow()});
// пиксельная заливка плитки: сетка клеток запоминается и пересоздаётся, когда окно сменило размер
function pxfill(t,on){let c=$('canvas.pf',t);if(!c){c=document.createElement('canvas');c.className='pf';t.prepend(c)}const r=t.getBoundingClientRect(),dpr=devicePixelRatio||1,S=8*dpr;c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');
 const nx=Math.ceil(c.width/S),ny=Math.ceil(c.height/S);if(!t._o||t._nx!==nx||t._ny!==ny){t._nx=nx;t._ny=ny;t._o=[];for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)t._o.push([x,y,Math.random(),Math.random()])}
 cancelAnimationFrame(t._raf);const t0=performance.now(),from=t._k||0,D=260;
 (function step(n){const k=Math.min(1,(n-t0)/D);t._k=from+(on-from)*k;g.clearRect(0,0,c.width,c.height);for(const q of t._o)if(q[2]<t._k){g.fillStyle=acc('--a')+Math.round((.07+q[3]*.13)*255).toString(16).padStart(2,'0');g.fillRect(q[0]*S,q[1]*S,S-dpr,S-dpr)}if(k<1)t._raf=requestAnimationFrame(step)})(t0)}
allTiles.forEach(t=>{t.addEventListener('mouseenter',()=>pxfill(t,1));t.addEventListener('mouseleave',()=>pxfill(t,0))});
$$('.sqs:not(.sqp) .sq').forEach(t=>{const i=+t.dataset.i;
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

// ---- страница проекта: кадр с соседями, полоса заполняется 6 с и переключает кадр; один круг, потом стоп на первом. Выбрал кадр сам — дальше не листаем
$$('.cr').forEach(cr=>{
 const n=+cr.dataset.n,im=$$('.cf',cr),sg=$$('.cs',cr);let a=0,steps=n,auto=n>1;
 const set=k=>{a=(k+n)%n;im.forEach((x,j)=>{const d=(j-a+n)%n;x.className='cf'+(j===a?' is-c':n>1&&d===1?' is-n':n>2&&d===n-1?' is-p':'')});
  cr.querySelectorAll('.crcap .cc').forEach((c,k)=>c.classList.toggle('on',k===a));
  sg.forEach((s,j)=>{s.classList.toggle('on',j===a);const f=$('s',s);f.style.animation='none';void f.offsetWidth;f.style.animation=''});cr.classList.toggle('stop',!auto)};
 cr.reset=()=>{steps=n;auto=n>1;set(0)};
 sg.forEach((s,j)=>s.addEventListener('click',()=>{auto=false;set(j)}));
 const go=d=>()=>{auto=false;set(a+d)};
 $('.ca-p',cr)&&$('.ca-p',cr).addEventListener('click',go(-1));$('.ca-n',cr)&&$('.ca-n',cr).addEventListener('click',go(1));
 cr.addEventListener('animationend',ev=>{if(!auto||!ev.target.closest('.cs.on'))return;if(--steps>0)set(a+1);else{auto=false;set(0)}});
 cr.reset()});
// ---- выпадающий список страниц (есть и в шапке страниц проектов)
function ddset(dd,o){$('.ddm',dd).hidden=!o;$('.ddb',dd).setAttribute('aria-expanded',o);dd.classList.toggle('open',o)}
document.addEventListener('click',ev=>{const b=ev.target.closest('.ddb');$$('.dd').forEach(dd=>{if(b&&dd.contains(b))ddset(dd,$('.ddm',dd).hidden);else if(!dd.contains(ev.target)||ev.target.closest('.ddm a'))ddset(dd,false)})});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')$$('.dd').forEach(dd=>ddset(dd,false))});
show();
// счётчик посещений: какая страница, откуда пришли и телефон ли это. Ни куки, ни номера посетителя; в предпросмотре управления не считаем
{const H=MIR?'https://zakhargarmash.com':'';let first=1;
 const hit=()=>{if(self!==top||navigator.webdriver||$('.view.nf:not([hidden])'))return;let p=location.pathname.replace(/\/+$/,'')||'/';if(MIR)p=p.replace(/^\/en(?=\/|$)/,'')||'/';
  let r=document.referrer;try{if(r&&/(^|\.)zakhargarmash\.com$/.test(new URL(r).hostname)){r='';if(first)first=0}}catch{r=''}
  const b=JSON.stringify({p,v:first,r:first?r.slice(0,200):'',m:innerWidth<700?1:0});first=0;try{navigator.sendBeacon(H+'/api/hit',b)}catch{}};
 hit();addEventListener('sitenav',()=>setTimeout(hit));addEventListener('popstate',()=>setTimeout(hit))}
})();
