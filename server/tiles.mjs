// Витрина главной: сетка 3×3, плитка проекта занимает w×h клеток.
// Плитки встают по порядку, каждая — в первое свободное место (слева направо, сверху вниз); что не влезло — только на странице «Проекты».
// ТА ЖЕ логика лежит в cms.js (homeTiles/tileMarkup) — сайт без сборки, браузер модуль не грузит. Меняешь здесь — поменяй и там.
const n13=v=>[1,2,3].includes(Number(v))?Number(v):0;
export function homeTiles(projects){
 projects=projects||[];const legacy=!projects.some(p=>n13(p.w));
 // старые настройки (до плиток): карточки в один ряд разной ширины, недобранный ряд растягивает последнюю; «Заперто» — полоса на всю ширину
 let list=legacy?projects.filter(p=>p.visible!==false&&(p.kind!=='game'||p.page==='zaperto')).map(p=>({p,w:p.page==='zaperto'?3:(n13(p.size)||1),h:1})):projects.filter(p=>p.home&&n13(p.w)&&n13(p.h)).map(p=>({p,w:n13(p.w),h:n13(p.h)}));
 if(legacy){let pos=0;list.forEach((t,i)=>{if(pos&&pos+t.w>3){list[i-1].w+=3-pos;pos=0}pos=(pos+t.w)%3});if(pos&&list.length)list[list.length-1].w+=3-pos}
 const g=[[0,0,0],[0,0,0],[0,0,0]],tiles=[],over=[];
 for(const t of list){let done=false;for(let r=0;r<3&&!done;r++)for(let c=0;c<3&&!done;c++){if(c+t.w>3||r+t.h>3)continue;let free=true;for(let y=r;y<r+t.h;y++)for(let x=c;x<c+t.w;x++)if(g[y][x])free=false;if(!free)continue;for(let y=r;y<r+t.h;y++)for(let x=c;x<c+t.w;x++)g[y][x]=1;tiles.push({...t,r,c});done=true}if(!done)over.push(t.p)}
 const rows=Math.max(1,...tiles.map(t=>t.r+t.h));
 return {tiles,over,rows,used:tiles.reduce((a,t)=>a+t.w*t.h,0)};
}
export function tileParts(p){const t=p.tile&&typeof p.tile==='object'?p.tile:{};return {icon:t.icon!==false,name:t.name!==false,desc:[1,2,3,'off'].includes(t.desc)?t.desc:'auto',btn:typeof t.btn==='boolean'?t.btn:(p.page==='zaperto'||!!p.gplay),btnAt:['bottom','right','head'].includes(t.btnAt)?t.btnAt:(p.page==='zaperto'?'right':'bottom'),media:['shots','cover','off'].includes(t.media)?t.media:'auto'}}
const TILE_LABEL={ru:{play:'Сыграйте прямо на сайте',gp:'Google Play',more:'Подробнее'},en:{play:'Play it right here',gp:'Google Play',more:'Learn more'}};
export function tileMarkup({p,w,h,r,c},lang,slug){
 const e=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const t=tileParts(p),L=TILE_LABEL[lang==='en'?'en':'ru'],shots=[p.shot,p.shot2].filter(Boolean),cover=p.capsule||'';
 const media=t.media==='off'?false:t.media==='cover'?!!cover:t.media==='shots'?shots.length>0:!!(cover||shots.length);
 const st=String(p.status||'').toLowerCase(),tone=/google|скоро|вышл|доступ|релиз/.test(st)?'soon':/концепт|идея/.test(st)?'idea':'dev';
 const ext=!!p.gplay&&p.page!=='zaperto',href=ext?p.gplay:'/projects/'+slug,label=p.btn||(p.page==='zaperto'?L.play:p.gplay?L.gp:L.more);
 const cls=['tl','tr-'+(r+1),'tc-'+(c+1),'w-'+w,'h-'+h,'m-'+t.media,t.icon?'':'no-icon',t.name?'':'no-name',t.desc==='off'?'no-desc':t.desc==='auto'?'':'d'+t.desc,t.btn?'btn-'+t.btnAt:'no-btn',media?'':'no-media',cover?'has-cover':'',shots.length?'has-shots':''].filter(Boolean).join(' ');
 const icon=p.icon?'<img class="tl-icon" src="'+e(p.icon)+'" alt="" loading="lazy">':'<span class="tl-icon symbol-empty">'+e((String(p.name||'').trim()[0]||'?').toUpperCase())+'</span>';
 return '<div class="'+cls+'" data-proj="'+e(slug)+'"><button class="pcard-hit" type="button" aria-label="'+e(p.name)+'"></button><div class="tl-in"><div class="tl-head">'+icon+'<h3>'+e(p.name)+'</h3></div><p class="tl-desc">'+e(p.description)+'</p>'
  +(media?'<span class="tl-media" aria-hidden="true">'+(cover?'<img class="tl-cover" src="'+e(cover)+'" alt="" loading="lazy">':'')+shots.map(u=>'<img class="tl-shot" src="'+e(u)+'" alt="" loading="lazy">').join('')+'</span>':'')
  +(t.btn?'<a class="release-btn tl-btn" href="'+e(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+e(label)+'</a>':'')+'</div>'
  +(p.status&&tone!=='dev'?'<span class="pcard-status '+tone+'">'+e(p.status)+'</span>':'')+'</div>';
}
