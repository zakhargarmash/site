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
function vkBlur(f,r){const W=107,H=189,t=new Float32Array(W*H);for(let y=0;y<H;y++){let a=0;for(let x=-r;x<=r;x++)a+=f[y*W+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){t[y*W+x]=a/(2*r+1);a+=f[y*W+Math.min(W-1,x+r+1)]-f[y*W+Math.max(0,x-r)]}}for(let x=0;x<W;x++){let a=0;for(let y=-r;y<=r;y++)a+=t[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){f[y*W+x]=a/(2*r+1);a+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}}
function vkLight(fl,closed){const out=window.FXS&&FXS.out.desk;const a=(closed?VKS.b:VKS.o).data,d=new ImageData(107,189),o=d.data,c=SCN.desk.vk,cd=SCN.desk.cd,k=c[2]/189,X0=c[0]-c[2]*107/189/2,Y0=c[1]-c[2];
 if(!VKS.edg){const A=(x,y)=>x<0||y<0||x>=107||y>=189?0:VKS.o.data[(y*107+x)*4+3];const L=new Float32Array(107*189),R=new Float32Array(107*189),S=new Float32Array(107*189);for(let y=0;y<189;y++)for(let x=0;x<107;x++){if(!A(x,y))continue;let l=0,r=0;for(let q=1;q<=10;q++){const w=1-(q-1)/10,ww=w*w*(3-2*w);if(!A(x-q,y)||!A(x-q,y-(q>>1)))l=Math.max(l,ww);if(!A(x+q,y)||!A(x,y-q)||!A(x+q,y-(q>>1)))r=Math.max(r,ww)}L[y*107+x]=l;R[y*107+x]=r*Math.max(.15,1-y/150)}
  for(let y=0;y<189;y++)for(let x=0;x<107;x++){const ax=X0+x*k,ay=Y0+y*k,dd=Math.hypot(ax-cd[0],ay-cd[1]-3);S[y*107+x]=Math.min(1,(70/dd)**1.6)*(.55+.45*Math.max(0,1-x/150))}
  vkBlur(L,3);vkBlur(L,3);vkBlur(R,2);vkBlur(R,2);vkBlur(S,4);VKS.edg={L,R,S}}
 const E=VKS.edg;for(let y=0;y<189;y++)for(let x=0;x<107;x++){const p=(y*107+x)*4;if(!a[p+3])continue;const q=y*107+x,lo=y<118?1:1-.62*Math.min(1,(y-118)/60)**1.3,f=out?0:fl*E.S[q]*lo,W=f*(.38+.9*E.L[q]),fb=Math.max(0,(y-150)/39),B=E.R[q]+.55*fb*fb*(.4+.6*E.R[q]+.4*E.L[q]),amb=.18;
  o[p]=Math.min(255,a[p]*(amb+1.05*W)+18*B);o[p+1]=Math.min(255,a[p+1]*(amb*.92+.7*W)+40*B);o[p+2]=Math.min(255,a[p+2]*(amb*1.1+.3*W)+85*B);o[p+3]=a[p+3]}
 VKS.lit.getContext('2d').putImageData(d,0,0);const g=VKS.px.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.clearRect(0,0,VKS.px.width,VKS.px.height);g.drawImage(VKS.lit,0,0,VKS.px.width,VKS.px.height)}
function vkTick(t){let ch=0;{const nf=window.FXS&&FXS.out.desk?1:FXS.f*1.08;if(Math.abs(nf-VKS.fl)>.012){VKS.fl=nf;ch=1}}const bl=t>VKS.nb&&t<VKS.nb+130?1:0;if(t>=VKS.nb+130)VKS.nb=t+2600+Math.random()*4200;if(bl!==VKS.bl){VKS.bl=bl;ch=1}VKS.br=Math.sin(t/1900)>.5?1:0;if(ch||!VKS.did){VKS.did=1;vkLight(VKS.fl,VKS.bl)}}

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
 
 if(GST.peeking&&peepImg.complete){const[p,q,w,h]=c.peep;cx.drawImage(peepImg,ox+(p-w/2)*u,oy+(q-h/2)*u,w*u,h*u)}}
function frame(t){if(!start)start=t;const k=(t-start)/260;cx.clearRect(0,0,W,H);cx.imageSmoothingEnabled=false;cx.drawImage(img,ox,oy,GW*s,GH*s);fxLayers();if(FXS.lay&&FXS.lay.floor&&FXD[SC]&&FXD[SC].floor){cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(FXS.lay.floor,ox,oy,336*K*s,189*K*s);cx.restore()}izSpill();izFx(t);if(SC==='desk'&&VKS.ready){vkTick(t);const c=SCN.desk.vk,u=K*s,hh=c[2]*u,w=hh*107/189,x=ox+c[0]*u-w/2,yb=oy+c[1]*u,kk=hh/189,cut=150,lo=(189-cut)*kk;cx.fillStyle='rgba(0,0,0,.16)';cx.beginPath();cx.ellipse(ox+c[0]*u,yb-1*u,26*u,4.5*u,0,0,7);cx.fill();vkWall(x,yb,w,hh,u);vkShadow(x,yb,w,hh,u);cx.save();if(SCN.desk.cd[0]>c[0]){cx.translate(2*(ox+c[0]*u),0);cx.scale(-1,1)}{const P=VKS.px,ph=P.height,pw=P.width,cp=Math.round(ph*.79),kp=hh/ph,lp=(ph-cp)*kp;cx.drawImage(P,0,cp,pw,ph-cp,x,yb-lp,w,lp);cx.drawImage(P,0,0,pw,cp,x,yb-lp-cp*kp-VKS.br*u*.5,w,cp*kp+VKS.br*u*.5)}cx.restore();}if(SC==='door')drawGuest();if(ox>0){const fw=Math.min(GW*s*.25,160*(devicePixelRatio||1)),g=cx.createLinearGradient(ox,0,ox+fw,0);g.addColorStop(0,'#050505');g.addColorStop(1,'rgba(5,5,5,0)');cx.fillStyle=g;cx.fillRect(ox-1,oy,fw+1,GH*s)}
 if(k<1.2){cx.fillStyle='#0a0a0b';const bs=B*(devicePixelRatio||1);for(const b of blocks)if(b[2]>k)cx.fillRect(b[0],b[1],bs+1,bs+1)}
 requestAnimationFrame(frame)}
// подписи-точки на сцене стоят там, где предмет, при любом размере окна
function tags(){const dpr=devicePixelRatio||1;$$('.hs').forEach(t=>{const r=t.dataset.r.split(',').map(Number),[x0,y0]=G2S(r[0],r[1]),[x1,y1]=G2S(r[2],r[3]);Object.assign(t.style,{left:x0/dpr+'px',top:y0/dpr+'px',width:(x1-x0)/dpr+'px',height:(y1-y0)/dpr+'px',visibility:(x0+x1)/2<VL+8||(x0+x1)/2>W?'hidden':''})})}
$$('[data-hs]').forEach(el=>{el.addEventListener('mouseenter',()=>$$('[data-hs='+el.dataset.hs+']').forEach(x=>x.classList.add('lit')));el.addEventListener('mouseleave',()=>$$('.lit').forEach(x=>x.classList.remove('lit')))});
// ---- жизнь избы: огонь, свет, снег, тени под дверью, отклик предметов (координаты в пикселях арта 336×189)
const FXD={
 door:{lights:[{x:247,y:31,r:150,a:.18}],flames:[{x:246,y:34,f:'lamp'}],spill:{x0:266,x1:313,y:146,h:26},
  hov:[],clk:[],big:[]},
 desk:{lights:[{x:246.5,y:109,r:120,a:.14,c:1}],flames:[{x:245,y:112,f:'cd',c:1,patch:[243,102,251,112]}],panes:[[287,42,302,62],[305,42,320,62],[287,65,302,87],[305,65,320,87]],
  floor:{r:[230,146,336,189],y0:88,f0:150,k:.72,sk:0,c:303.5,per:.045},table:{r:[250,111,336,130],f0:114,k:.26,per:.03},moonFill:{x:303,y:64,r:150},hov:[],clk:[],big:['vk']},
 win:{lights:[{x:185.5,y:101,r:130,a:.16,c:1}],flames:[{x:184,y:103,f:'cd',c:1,patch:[182,95,190,103]}],panes:[[252,44,270,65],[273,44,289,65],[252,68,270,92],[273,68,289,92]],
  steam:[137,79],wheel:[34.5,140.5,11.5],post:[32,35],hov:[],clk:[],big:[]}};
const FXS=window.FXS={out:{},an:[],hx:-1,hy:-1,ca:0,cb:null,lay:null,lk:'',nf:0,f:1,sn:{},sm:[],st:[],spin:0,spv:0};
const FL={cd:[[' o ',' Y ','oYo','YWY','YWY'],[' o ','oY ','YWo','YWY','YWY'],['  o',' Yo','YWY','YWY',' W '],['   ',' o ','oYo','YWY','YWY']],lamp:[[' o ','oYo','YWY'],[' Y ','YWo','YWY'],[' o ','YYo','WWY']]},FC={W:'#fff3c4',Y:'#ffc94a',o:'#e8722a'};
function fxLayers(){sprLoad();const k=SC+img.src;if(FXS.lk===k)return;FXS.lk=k;const D=FXD[SC]||{},w=336,h=189,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,0,0,w,h);const a=g.getImageData(0,0,w,h),warm=new ImageData(w,h),blue=new ImageData(w,h),glass=new ImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4,r=a.data[p],gg=a.data[p+1],b=a.data[p+2];let wv=0;for(const L of D.lights||[]){const d=Math.hypot(x-L.x,y-L.y);if(d<L.r)wv=Math.max(wv,(1-d/L.r)**2)}
  if(wv&&r>b){warm.data[p]=r;warm.data[p+1]=gg*.75;warm.data[p+2]=b*.45;warm.data[p+3]=255*wv}
  if(b>r+28&&b>70){blue.data[p]=r*.6;blue.data[p+1]=gg*.85;blue.data[p+2]=b;blue.data[p+3]=255}if(b>r+30&&b>45)glass.data[p+3]=255}
 if(D.floor&&D.panes){const F=D.floor,[x0,y0,x1,y1]=F.r,fd=new ImageData(w,h),fd0=new ImageData(w,h),inP=(X,Y)=>D.panes.some(p=>X>=p[0]&&X<p[2]&&Y>=p[1]&&Y<p[3]),RW=x1-x0,RH=y1-y0,LF=new Float32Array(RW*RH);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let lit=0;for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const fy=y+(sy+.5)/4,fx=x+(sx+.5)/4,dy=fy-F.f0;if(dy<0)continue;const wy=F.y0-dy/F.k,wx=F.c+(fx-F.c-dy*F.sk)/(1+F.per*dy);if(inP(wx,wy))lit++}LF[(y-y0)*RW+x-x0]=lit/16}
  // полутень: чем дальше от окна, тем шире размытие края (как у настоящего света)
  const bl=(src,r)=>{const t=new Float32Array(src.length),o2=new Float32Array(src.length);for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){let a=0,n=0;for(let q=-r;q<=r;q++){const xx=x+q;if(xx>=0&&xx<RW){a+=src[y*RW+xx];n++}}t[y*RW+x]=a/n}for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){let a=0,n=0;for(let q=-r;q<=r;q++){const yy=y+q;if(yy>=0&&yy<RH){a+=t[yy*RW+x];n++}}o2[y*RW+x]=a/n}return o2};
  const B1=bl(LF,1),B2=bl(bl(LF,3),3),B3=bl(bl(LF,6),5);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=(y*w+x)*4,q=(y-y0)*RW+x-x0,r=a.data[p],gg=a.data[p+1],b=a.data[p+2];let R=r,G=gg,B=b;if(b>r+20){const l=(r*.3+gg*.5+b*.2);R=l*.62;G=l*.36;B=l*.22}
   const dy=Math.max(0,y-F.f0),m=Math.min(1,dy/26),lit=dy<1?B1[q]:(m<.5?B1[q]*(1-m*2)+B2[q]*m*2:B2[q]*(2-m*2)+B3[q]*(m*2-1)),fade=Math.max(0,1-dy/60),glow=B3[q]*.18,L=Math.min(1,lit*(.55+.6*fade)+glow);
   fd0.data[p]=R;fd0.data[p+1]=G;fd0.data[p+2]=B;fd0.data[p+3]=255;R=R*(1+.15*L)+4*L;G=G*(1+.85*L)+30*L;B=B*(1+2.2*L)+78*L;fd.data[p]=Math.min(255,R);fd.data[p+1]=Math.min(255,G);fd.data[p+2]=Math.min(255,B);fd.data[p+3]=255;
   glass.data[p+3]=Math.round(255*Math.min(1,L*2.2));blue.data[p+3]=0;if(L>.08){blue.data[p]=fd.data[p]*.6;blue.data[p+1]=fd.data[p+1]*.85;blue.data[p+2]=fd.data[p+2];blue.data[p+3]=Math.round(255*Math.min(1,L*2))}}
  
  // стол под окном: на столешницу падает тот же свет окна, короче (стол выше пола)
  if(D.table){const T=D.table,[tx0,ty0,tx1,ty1]=T.r;for(let y=ty0;y<ty1;y++)for(let x=tx0;x<tx1;x++){let lit=0;for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const fy=y+(sy+.5)/4-T.f0,fx=x+(sx+.5)/4;if(fy<0)continue;const wy=F.y0-fy/T.k,wx=F.c+(fx-F.c)/(1+T.per*fy);if(inP(wx,wy))lit++}lit/=16;const p=(y*w+x)*4,L=Math.min(1,lit*.7),r=a.data[p],gg=a.data[p+1],b=a.data[p+2];fd.data[p]=Math.min(255,r*(1+.1*L)+4*L);fd.data[p+1]=Math.min(255,gg*(1+.7*L)+26*L);fd.data[p+2]=Math.min(255,b*(1+2*L)+70*L);fd.data[p+3]=255;fd0.data[p]=r;fd0.data[p+1]=gg;fd0.data[p+2]=b;fd0.data[p+3]=255}}
  FXS.floorD=fd;FXS.floor0=fd0}else FXS.floorD=FXS.floor0=null;
 // рассеянный лунный свет от окна: стены, шторы, стол, пол — слабо и мягко
 if(D.moonFill){const M=D.moonFill,am=new ImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=Math.hypot((x-M.x)*.85,y-M.y),v=Math.max(0,1-d/M.r)**2;if(v<=0)continue;const p=(y*w+x)*4,l=(a.data[p]+a.data[p+1]+a.data[p+2])/765;am.data[p]=30;am.data[p+1]=55;am.data[p+2]=120;am.data[p+3]=Math.round(255*v*(.35+.65*Math.min(1,l*2.2)))}FXS.ambD=am}else FXS.ambD=null;
 const mk=d=>{const q=document.createElement('canvas');q.width=w;q.height=h;q.getContext('2d').putImageData(d,0,0);return q};FXS.lay={amb:FXS.ambD?mk(FXS.ambD):null,floor:FXS.floorD?mk(FXS.floorD):null,floor0:FXS.floor0?mk(FXS.floor0):null,warm:mk(warm),blue:mk(blue),glass:mk(glass),sp:document.createElement('canvas'),sn:document.createElement('canvas')};FXS.lay.sp.width=FXS.lay.sn.width=w;FXS.lay.sp.height=FXS.lay.sn.height=h;FXS.lay.patch=(D.flames||[]).map(F=>{if(!F.patch)return null;const[x0,y0,x1,y1]=F.patch,q=document.createElement('canvas');q.width=w;q.height=h;const qd=new ImageData(w,h);for(let y=y0;y<y1;y++){const pl=(y*w+x0-1)*4,pr=(y*w+x1)*4,c=[0,1,2].map(k=>Math.min(a.data[pl+k],a.data[pr+k]));for(let x=x0;x<x1;x++){const o=(y*w+x)*4;qd.data[o]=c[0];qd.data[o+1]=c[1];qd.data[o+2]=c[2];qd.data[o+3]=255}}q.getContext('2d').putImageData(qd,0,0);return q});
 FXS.sn={};(D.panes||[]).forEach((p,i)=>{for(let j=0;j<4;j++)(FXS.sn[i]=FXS.sn[i]||[]).push(flake(p,1))})}
function flake(p,any){return{x:p[0]+Math.floor(Math.random()*(p[2]-p[0])),y:any?p[1]+Math.random()*(p[3]-p[1]):p[1]-1-Math.random()*6,v:.8+Math.random()*1.4,c:['#1d3a78','#27498f','#3a62b4','#5a86d6'][Math.random()*4|0],s:Math.random()<.12?2:1}}
function aStart(o){FXS.an=FXS.an.filter(a=>a.o!==o);FXS.an.push({o,t0:performance.now()})}
function region(r,dx,dy,u){const[x0,y0,x1,y1]=r;cx.drawImage(img,x0*K,y0*K,(x1-x0)*K,(y1-y0)*K,ox+(x0+dx)*u,oy+(y0+dy)*u,(x1-x0)*u,(y1-y0)*u)}
function sway(r,amp,u){const[x0,y0,x1,y1]=r,hgt=y1-y0;for(let y=y0;y<y1;y++){const dx=Math.round(amp*(y-y0)/hgt);if(dx)cx.drawImage(img,x0*K,y*K,(x1-x0)*K,K,ox+(x0+dx)*u,oy+y*u,(x1-x0)*u,u)}}
function corners(r,a,u){if(a<=0)return;const[x0,y0,x1,y1]=r,L=5*u,T=Math.max(1,Math.round(u*.6)),X0=ox+(x0-2)*u,Y0=oy+(y0-2)*u,X1=ox+(x1+2)*u,Y1=oy+(y1+2)*u;cx.fillStyle='rgba(245,225,200,'+(.42*a)+')';
 for(const[X,Y,sx,sy]of[[X0,Y0,1,1],[X1,Y0,-1,1],[X0,Y1,1,-1],[X1,Y1,-1,-1]]){cx.fillRect(sx>0?X:X-L,sy>0?Y:Y-T,L,T);cx.fillRect(sx>0?X:X-T,sy>0?Y:Y-L,T,L)}}
const SPR={"door": [{"box": [128, 61, 155, 116], "pv": [141, 64], "s": "/assets/spr-towel-d-904293d9f0.png", "u": "/assets/spr-towel-d-u-54facbf936.png"}], "desk": [{"box": [172, 40, 190, 69], "pv": [180, 42], "s": "/assets/spr-herbs-d1-77dbb94990.png", "u": "/assets/spr-herbs-d1-u-a14d515b6b.png"}, {"box": [172, 69, 190, 91], "pv": [180, 71], "s": "/assets/spr-herbs-d2-d9a3e35783.png", "u": "/assets/spr-herbs-d2-u-c5ebdea36d.png"}, {"box": [254, 38, 274, 74], "pv": [263, 40], "s": "/assets/spr-herbs-d3-dda08aac4a.png", "u": "/assets/spr-herbs-d3-u-04097d97b4.png"}], "win": [{"box": [58, 74, 83, 106], "pv": [70, 76], "s": "/assets/spr-herbs-w1-43b35275c9.png", "u": "/assets/spr-herbs-w1-u-1f649fa81f.png"}]},SW=[0,-6,4.4,-2.8,1.6,-.8,.3,0];for(const k in SPR)for(const o of SPR[k]){o.si=new Image();o.ui=new Image();o.t0=-1e9}
function sprLoad(){for(const o of SPR[SC]||[])if(!o.si.src){o.si.src=o.s;o.ui.src=o.u}}
function sprDraw(u){const now=performance.now();for(const o of SPR[SC]||[]){const k=(now-o.t0)/1700;if(k>=1||!o.si.complete||!o.ui.complete)continue;const[x0,y0,x1,y1]=o.box,w=x1-x0,h=y1-y0,f=k*(SW.length-1),i=Math.floor(f),e=f-i,ee=e*e*(3-2*e),ang=(SW[i]+(SW[i+1]-SW[i])*ee)*Math.PI/180,px=ox+o.pv[0]*u,py=oy+o.pv[1]*u;
 cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(o.ui,ox+x0*u,oy+y0*u,w*u,h*u);cx.translate(px,py);cx.rotate(ang);cx.drawImage(o.si,ox+x0*u-px,oy+y0*u-py,w*u,h*u);cx.restore()}}
function wheelDraw(u){const D=FXD[SC];if(!D||!D.wheel||FXS.spv<.002)return;FXS.spin+=FXS.spv;FXS.spv*=.982;const[wx,wy,wr]=D.wheel,X=ox+wx*u,Y=oy+wy*u;cx.save();cx.imageSmoothingEnabled=false;cx.beginPath();cx.arc(X,Y,wr*u,0,7);cx.clip();cx.translate(X,Y);cx.rotate(FXS.spin);cx.drawImage(img,(wx-wr)*K,(wy-wr)*K,2*wr*K,2*wr*K,-wr*u,-wr*u,2*wr*u,2*wr*u);cx.restore();const[a,b]=D.post;cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(img,a*K,(wy-wr)*K,(b-a)*K,2*wr*K,ox+a*u,oy+(wy-wr)*u,(b-a)*u,2*wr*u);cx.restore()}
function izFx(t){const D=FXD[SC];if(!D||!FXS.lay)return;const u=K*s,lay=FXS.lay,now=performance.now();
 if(t>FXS.nf){FXS.nf=t+140+Math.random()*260;FXS.ft=.88+Math.random()*.12;FXS.fr=Math.random()*4|0}FXS.f+=((FXS.ft||1)-FXS.f)*.06;
 const out=!!FXS.out[SC];cx.save();cx.imageSmoothingEnabled=false;
 // тёплый свет дышит вместе с огнём; погашенная свеча — темнее
 if(!out){cx.globalCompositeOperation='lighter';cx.globalAlpha=(D.lights[0].a)*(.7+.3*(FXS.f-.88)/.12);cx.drawImage(lay.warm,ox,oy,336*u,189*u)}
 else{if(lay.patch)for(const q of lay.patch)if(q)cx.drawImage(q,ox,oy,336*u,189*u);for(const L of D.lights){const X=ox+L.x*u,Y=oy+L.y*u,R=L.r*u,g=cx.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle=g;cx.fillRect(X-R,Y-R,2*R,2*R)}}
 // лунный свет медленно дышит
 cx.globalCompositeOperation='lighter';cx.globalAlpha=.07+.06*Math.sin(now/2300)+.02*Math.sin(now/530);cx.drawImage(lay.blue,ox,oy,336*u,189*u);if(lay.amb){cx.globalAlpha=.55+.08*Math.sin(now/2300);cx.drawImage(lay.amb,ox,oy,336*u,189*u)}cx.restore();
 // снег в проёмах окна, за рамой не виден
 if(D.panes){const g=lay.sn.getContext('2d');g.clearRect(0,0,336,189);g.globalCompositeOperation='source-over';D.panes.forEach((p,i)=>{for(const f of FXS.sn[i]||[]){f.y+=f.v*(1/60);if(f.y>p[3])Object.assign(f,flake(p,0));const y=Math.floor(f.y);if(y<p[1])continue;g.globalAlpha=.8;g.fillStyle=f.c;g.fillRect(f.x,y,f.s,f.s)}});g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(lay.glass,0,0);cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(lay.sn,ox,oy,336*u,189*u);cx.restore()}
 // огонь: пиксельное пламя по кадрам; погашенная свеча — закрыть пламя стеной и пустить дымок
 for(const[fi,F]of D.flames.entries()){if(F.c&&out)continue;
  const fr=FL[F.f][(FXS.fr||0)%FL[F.f].length];fr.forEach((row,j)=>{for(let i=0;i<3;i++){const ch=row[i];if(ch===' ')continue;cx.fillStyle=FC[ch];cx.globalAlpha=ch==='o'?.8:1;cx.fillRect(ox+(F.x+i)*u,oy+(F.y-fr.length+j)*u,u,u)}});cx.globalAlpha=1}
 FXS.sm=FXS.sm.filter(p=>now-p.t<2600);for(const p of FXS.sm){const k=(now-p.t)/2600;cx.fillStyle='rgba(150,140,135,'+(.55*(1-k))+')';cx.fillRect(ox+Math.round(p.x+Math.sin(k*6+p.p)*1.2)*u,oy+Math.round(p.y-k*14)*u,u,u)}
 // пар над самоваром
 if(D.steam){if(Math.random()<.04)FXS.st.push({t:now,p:Math.random()*6});FXS.st=FXS.st.filter(p=>now-p.t<3200);for(const p of FXS.st){const k=(now-p.t)/3200;cx.fillStyle='rgba(205,200,195,'+(.35*(1-k))+')';cx.fillRect(ox+Math.round(D.steam[0]+Math.sin(k*5+p.p)*1.5)*u,oy+Math.round(D.steam[1]-k*16)*u,u,u)}}
 // прялка: колесо крутится и замедляется
 
 // отклик предметов: наведение и клик
 for(const o of D.hov||[]){const on=FXS.hx>=o.r[0]&&FXS.hx<=o.r[2]&&FXS.hy>=o.r[1]&&FXS.hy<=o.r[3];if(o.t==='sway'&&on)sway(o.r,Math.round(Math.sin(now/260)*1.4),u);if(o.t==='lift'&&on)region(o.r,0,-1,u)}
 FXS.an=FXS.an.filter(a=>now-a.t0<700);for(const a of FXS.an){const k=(now-a.t0)/700,o=a.o,e=Math.sin(k*Math.PI*5)*(1-k);if(o.t==='sway')sway(o.r,Math.round(e*2),u);else if(o.t==='shake')region(o.r,Math.round(e*1.4)*.5,0,u);else if(o.t==='jump')region(o.r,0,-Math.round(Math.abs(Math.sin(k*Math.PI*2))*(1-k)*3),u);else if(o.t==='roll')region(o.r,Math.round(Math.sin(k*Math.PI)*4),0,u)}
 sprDraw(u);wheelDraw(u);
 // пиксельные уголки у больших предметов
 let big=null;for(const b of D.big||[]){const r=b==='vk'?vkRect():b;if(r&&FXS.hx>=r[0]&&FXS.hx<=r[2]&&FXS.hy>=r[1]&&FXS.hy<=r[3])big=r}if(big)FXS.cb=big;FXS.ca+=((big?1:0)-FXS.ca)*.18;if(FXS.cb)corners(FXS.cb,FXS.ca,u)}
function vkWall(x,yb,w,hh,u){if(FXS.out.desk)return;const T=VKS.wl||(VKS.wl=document.createElement('canvas'));T.width=Math.max(1,Math.round(w));T.height=Math.max(1,Math.round(hh));const g=T.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,T.width,T.height);g.drawImage(VKS.px,0,0,T.width,T.height);g.globalCompositeOperation='source-in';g.fillStyle='#0d0503';g.fillRect(0,0,T.width,T.height);g.globalCompositeOperation='source-over';const sc=1.28,dx=w*.32,top=yb-hh*sc-6*u;cx.save();cx.globalAlpha=.42*(VKS.fl||1);cx.beginPath();cx.rect(0,0,cv.width,oy+118*u);cx.clip();cx.drawImage(T,x+dx-(w*sc-w)/2,top,w*sc,hh*sc);cx.restore()}
function vkFeet(){if(VKS.feet)return VKS.feet;const A=(x,y)=>VKS.o.data[(y*107+x)*4+3];const segs=[];let st=-1;for(let x=0;x<=107;x++){let on=0;if(x<107)for(let y=176;y<189;y++)if(A(x,y)){on=1;break}if(on&&st<0)st=x;if(!on&&st>=0){let bot=0;for(let xx=st;xx<x;xx++)for(let y=188;y>=150;y--)if(A(xx,y)){bot=Math.max(bot,y);break}segs.push([st,x,bot]);st=-1}}return VKS.feet=segs}
function vkShadow(x,yb,w,hh,u){const L=FXS.lay;if(!L||!L.glass)return;const F=FXD.desk.floor,sh=F?F.sk:0,k=hh/189,T=VKS.sh||(VKS.sh=document.createElement('canvas')),up=Math.round(hh*.2),dn=Math.round(hh*.12),pad=Math.ceil(dn*Math.abs(sh));T.width=Math.max(1,Math.round(w)+pad);T.height=up+dn;const g=T.getContext('2d');g.clearRect(0,0,T.width,T.height);g.imageSmoothingEnabled=false;
 {g.save();g.translate(pad+w*.52,up*.78);g.scale(1,.42);const gr=g.createRadialGradient(0,0,0,0,0,w*.56);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,w*.56,0,7);g.fill();g.restore()}
 g.save();g.translate(pad,up);g.transform(1,0,sh,1,0,0);g.translate(0,dn);g.scale(1,-dn/hh);g.drawImage(VKS.px,0,0,w,hh);g.restore();
 g.globalCompositeOperation='source-in';const ax0=(x-pad-ox)/u,ay0=(yb-up-oy)/u;if(L.floor0)g.drawImage(L.floor0,ax0,ay0,T.width/u,T.height/u,0,0,T.width,T.height);else{g.fillStyle='#120a06';g.fillRect(0,0,T.width,T.height)}
 g.globalCompositeOperation='destination-in';const ax=(x-pad-ox)/u,ay=(yb-up-oy)/u;g.drawImage(L.glass,ax,ay,T.width/u,T.height/u,0,0,T.width,T.height);g.globalCompositeOperation='source-over';
 cx.save();{const T2=VKS.sh2||(VKS.sh2=document.createElement('canvas'));T2.width=T.width;T2.height=T.height;const h2=T2.getContext('2d');h2.clearRect(0,0,T2.width,T2.height);h2.filter='blur('+(u*1.6).toFixed(1)+'px)';h2.drawImage(T,0,0);h2.filter='none';const mg=h2.createLinearGradient(0,up,0,up+dn*.5);mg.addColorStop(0,'rgba(0,0,0,0)');mg.addColorStop(1,'rgba(0,0,0,1)');h2.globalCompositeOperation='destination-in';h2.fillStyle=mg;h2.fillRect(0,0,T2.width,T2.height);h2.globalCompositeOperation='source-over';const fg=g.createLinearGradient(0,0,0,up+dn);fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(up/(up+dn),'rgba(0,0,0,1)');fg.addColorStop((up+dn*.5)/(up+dn),'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=fg;g.fillRect(0,0,T.width,up+dn);g.globalCompositeOperation='source-over';cx.drawImage(T,x-pad,yb-up);cx.drawImage(T2,x-pad,yb-up)}
 for(const[a,b,bot]of vkFeet()){const cxp=x+(a+b)/2*k,by=yb-(188-bot)*k,rw=(b-a)*k*.75+u*1.2,gr=cx.createRadialGradient(cxp,by,0,cxp,by,rw);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.55,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.save();cx.translate(cxp,by);cx.scale(1,.32);cx.translate(-cxp,-by);cx.beginPath();cx.arc(cxp,by,rw,0,7);cx.fill();cx.restore()}cx.restore()}
function vkRect(){const c=SCN.desk&&SCN.desk.vk;if(!c)return null;const w=c[2]*107/189;return[c[0]-w/2,c[1]-c[2],c[0]+w/2,c[1]]}
// свет из-под двери и тени гостей в нём
function izSpill(){const D=FXD.door,S=D.spill;if(SC!=='door'||!FXS.lay)return;const u=K*s,c=FXS.lay.sp,g=c.getContext('2d'),now=performance.now();g.clearRect(0,0,336,189);g.globalCompositeOperation='source-over';
 g.fillStyle='rgba(140,185,255,.85)';g.fillRect(S.x0,S.y,S.x1-S.x0,1);for(let j=1;j<=S.h;j++){const k=j/S.h,sp=Math.round(j*.75),al=.42*(1-k)**1.4;for(let x=S.x0-sp;x<S.x1+sp;x++){const e=Math.min(x-(S.x0-sp),S.x1+sp-1-x),fade=Math.min(1,e/4);if((x+j)%2&&k>.6)continue;g.fillStyle='rgba(70,120,225,'+(al*fade)+')';g.fillRect(x,S.y+j,1,1)}}
 if(GST.fo>0&&GST.shadow&&GST.shadow.complete&&GST.shadow.naturalWidth){g.globalCompositeOperation='destination-out';g.globalAlpha=GST.fo;const rw=S.x1-S.x0;g.drawImage(GST.shadow,S.x0+GST.fx/13.882*rw,S.y-1,rw,S.h+3);g.globalAlpha=1}
 cx.save();cx.imageSmoothingEnabled=false;cx.globalCompositeOperation='lighter';cx.globalAlpha=.85+.15*Math.sin(now/1900);cx.drawImage(c,ox,oy,336*u,189*u);cx.restore()}
{const st=$('.stage');const pos=e=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1,u=K*s;return[((e.clientX-r.left)*d-ox)/u,((e.clientY-r.top)*d-oy)/u]},inR=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 if(st){st.addEventListener('mousemove',e=>{[FXS.hx,FXS.hy]=pos(e);const D=FXD[SC]||{},x=FXS.hx,y=FXS.hy;let p=(SPR[SC]||[]).some(o=>inR(o.box,x,y))||(D.wheel&&Math.hypot(x-D.wheel[0],y-D.wheel[1])<D.wheel[2])||(D.flames||[]).some(F=>F.c&&inR([F.x-1,F.y-8,F.x+4,F.y+10],x,y));cv.style.cursor=p?'pointer':''});
  st.addEventListener('mouseleave',()=>{FXS.hx=FXS.hy=-1});
  st.addEventListener('click',e=>{if(e.target.closest('a,button,.hs,dialog'))return;const[x,y]=pos(e),D=FXD[SC]||{};
   for(const F of D.flames||[])if(F.c&&inR([F.x-1,F.y-8,F.x+4,F.y+10],x,y)){const o=FXS.out[SC]=!FXS.out[SC];if(o)for(let i=0;i<6;i++)FXS.sm.push({t:performance.now()+i*180,x:F.x+1,y:F.y-5,p:i});if(SC==='desk')VKS.nf=0;return}
   for(const o of SPR[SC]||[])if(inR(o.box,x,y)){o.t0=performance.now();return}if(D.wheel&&Math.hypot(x-D.wheel[0],y-D.wheel[1])<D.wheel[2]){FXS.spv=.2;return}})}}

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
