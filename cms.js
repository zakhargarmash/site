// Public renderer. The editor is loaded only for an authenticated administrator.
let siteContent=null;
function applySiteContent(c){
 siteContent=c;const p=c.profile;
 $('.bio h1').textContent=p.name;$('.bio>p').textContent=p.description;$('.bio>p').classList.add('cms-lines');
 $('#name-history ul').replaceChildren(...p.aliases.map(n=>el('li',n)));$('.level').textContent=p.level;
 $('.avatar').hidden=!p.avatar;if(p.avatar)$('.avatar').src=p.avatar;$('.badge-love').hidden=!p.logo;if(p.logo)$('.badge-love').src=p.logo;$('.badge b').textContent=p.badgeTitle;$('.badge small').textContent=p.badgeText;
 if(p.favicon)document.querySelectorAll('link[rel*=icon]').forEach(icon=>{icon.href=p.favicon;icon.removeAttribute('sizes');icon.removeAttribute('type')});
 const phrase=$('.personal-description');phrase.replaceChildren(el('h2',c.quote||''));phrase.hidden=!c.quote;
 $('.profile-presence')?.remove();const presence=c.presence||{state:'playing',title:c.playing?'Сейчас в игре':'',line:c.playing||''};$('.sidebar>h2').textContent=presence.title;$('.sidebar>h2').className='presence-'+presence.state;$('.playing').textContent=presence.line;
 
 const friends=$('.friends');friends.replaceChildren();for(const f of c.friends){const row=el('div','','person '+f.state),body=el('div');body.append(el('b',f.name),el('small',f.status));row.append(el('i'),body);friends.append(row)}$('.sidebar h3 span').textContent=c.friends.length;
 catalogData.splice(0,catalogData.length,...c.projects);renderCmsCatalog();
 const showcase=$('#cms-projects');showcase.replaceChildren();const shown=c.projects.filter(p=>p.kind!=='game');
 const openProject=p=>{const own=p.page&&$('#'+p.page+'-window');if(own){own.showModal();return}$('#project-title').textContent=p.name;$('#project-description').textContent=p.description;const status=$('#project-dialog .project-status');status.replaceChildren(el('span',p.status));if(p.url){const a=el('a','Открыть проект');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';status.append(el('br'),a)}$('#project-dialog').showModal()};
 const image=(src,cls)=>{const img=el('img','',cls);img.src=src;img.alt='';img.loading='lazy';return img};
 const grid=el('div','','project-grid');const mark=(p,cls)=>p.icon?image(p.icon,cls):el('span',(p.name.trim()[0]||'?').toUpperCase(),cls+' symbol-empty');
 const fitRows=(sizes,cols=3,maxRows=3)=>{let rows=0,pos=0,n=0;for(const size of sizes){const span=Math.min(size,cols);if(pos+span>cols){rows++;pos=0}if(rows>=maxRows)break;n++;pos+=span;if(pos===cols){rows++;pos=0}}return {n,rows:rows+(pos?1:0)}};
 const sizeOf=p=>[1,2,3].includes(Number(p.size))?Number(p.size):1;const cards=shown.slice(0,fitRows(shown.map(sizeOf)).n).map(p=>{const size=sizeOf(p),b=el('button','','pcard');b.type='button';b.dataset.size=size;b.onclick=()=>openProject(p);b.setAttribute('aria-label','Открыть «'+p.name+'»');
  const text=el('div','','pcard-text');text.append(mark(p,'pcard-icon'),el('h3',p.name),el('p',p.description,'pcard-desc'),el('span','Открыть →','pcard-open'));b.append(text);
  const shots=[p.shot,p.shot2].filter(Boolean);if(shots.length){const fan=el('span','','pcard-shots');fan.setAttribute('aria-hidden','true');for(const src of shots)fan.append(image(src,''));b.append(fan)}return b});
 // Карточка занимает столько клеток, сколько выбрано; если ряд не добран, последняя в нём растягивается до конца.
 const arrange=()=>{const cols=matchMedia('(max-width:760px)').matches?2:3;let pos=0;const spans=cards.map(b=>Math.min(Number(b.dataset.size),cols));
  spans.forEach((span,i)=>{if(pos&&pos+span>cols){spans[i-1]+=cols-pos;pos=0}pos=(pos+span)%cols});if(pos&&spans.length)spans[spans.length-1]+=cols-pos;
  cards.forEach((b,i)=>{b.className='pcard span-'+spans[i]+(cols===2?' is-phone':'')})};
 arrange();grid.append(...cards);window.__arrangeShowcase=arrange;
 showcase.append(grid);const totals=el('div','','totals');for(const [n,label] of [[p.apps,'приложений'],[p.games,'игры'],[p.returns,'возвратов']]){const s=el('span');s.append(el('b',String(n)),document.createTextNode(' '+label));totals.append(s)}showcase.append(totals);

 const achievements=$('.achievement-grid');achievements.replaceChildren();for(const a of c.achievements){const b=el('button','','achievement-entry');b.type='button';if(a.icon)b.append(image(a.icon,'achievement'));b.append(el('span',a.name));b.onclick=()=>toast(a.joke);achievements.append(b)}
 let frame=$('.cms-avatar-frame');if(!frame){frame=image('','cms-avatar-frame');$('.avatar-slot').append(frame)}frame.hidden=!c.appearance.frame;if(c.appearance.frame)frame.src=c.appearance.frame;
 let shade=$('.cms-shade');if(!shade){shade=el('div','','cms-shade');$('.scene').append(shade)}shade.style.opacity=String(c.appearance.shade/100);
 const bg=c.appearance.background;if(backgroundVideo.dataset.src!==bg){backgroundVideo.pause();backgroundVideo.removeAttribute('src');backgroundVideo.dataset.src=bg;backgroundVideo.poster=c.appearance.poster;syncBackground()}else backgroundVideo.poster=c.appearance.poster;
 const visible=c.visibility||{};for(const [key,selector] of Object.entries({profile:'.profile-header',quote:'.personal-description',playing:'.sidebar>.playing',badge:'.badge',projects:'#profile-projects',achievements:'.achievements',friends:'.friends'}))$(selector).hidden=visible[key]===false||(key==='quote'&&!c.quote);
 $('.sidebar>h2').hidden=visible.playing===false||!presence.title;$('.sidebar>.playing').hidden=visible.playing===false||!presence.line;$('.sidebar>h3').hidden=visible.friends===false||!c.friends.length;$('.totals').hidden=visible.counts===false;
}
function renderCmsCatalog(filter='all'){
 const catalog=$('#catalog');catalog.replaceChildren();for(const p of catalogData.filter(p=>filter==='all'||p.kind===filter)){const row=el('article','','catalog-item'),icon=el('span','','catalog-icon');if(p.icon){const img=el('img');img.src=p.icon;img.alt='';img.loading='lazy';icon.append(img)}const body=el('div');body.append(el('h3',p.name),el('p',p.description),el('span',p.kind==='game'?'Игра':'Приложение','tag'),el('span',p.status,'tag'));if(p.url){const a=el('a','Открыть проект');a.href=p.url;a.rel='noopener noreferrer';a.target='_blank';body.append(el('br'),a)}row.append(icon,body);catalog.append(row)}
}
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));renderCmsCatalog(button.dataset.filter)});
let cmsEditorPromise;
const originalSyncSession=syncSession;
syncSession=async function(){await originalSyncSession();if(session.authenticated){if(!cmsEditorPromise)cmsEditorPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='cms-admin.js';s.onload=resolve;s.onerror=()=>{cmsEditorPromise=null;reject(new Error('Редактор не загрузился. Откройте управление ещё раз.'))};document.body.append(s)});await cmsEditorPromise;await window.loadSiteEditor()}};
async function refreshSiteContent(){const result=await api('/site');applySiteContent(result.content)}
// Предпросмотр из Логова: страница открыта внутри Логова (?preview), правки приходят сообщением.
// Показать сайт в рамке может только Логово — это закреплено заголовком frame-ancestors.
const previewMode=new URLSearchParams(location.search).has('preview')&&window.parent!==window;
const PREVIEW_FOCUS={profile:'.profile-header',quote:'.personal-description',projects:'#profile-projects',achievements:'.achievements',friends:'.sidebar',playing:'.sidebar'};
if(previewMode){
 document.documentElement.classList.add('is-preview');
 addEventListener('message',event=>{if(event.source!==window.parent||event.data?.type!=='logovo-preview')return;
  try{applySiteContent(event.data.content);// scrollIntoView прокрутил бы и само Логово — двигаем только страницу сайта
  const el=PREVIEW_FOCUS[event.data.focus]&&$(PREVIEW_FOCUS[event.data.focus]);scrollTo(0,el?el.getBoundingClientRect().top+scrollY-8:0);window.parent.postMessage({type:'logovo-preview-ready',height:document.documentElement.scrollHeight},'*')}catch(error){console.error(error.message)}});
 window.parent.postMessage({type:'logovo-preview-hello'},'*');
}
if(!previewMode)refreshSiteContent().catch(error=>{$('#cms-projects').textContent='Не удалось загрузить настройки сайта. Обновите страницу.';console.error(error.message)});
if(!previewMode)adminFromHash();
matchMedia('(max-width:760px)').addEventListener('change',()=>window.__arrangeShowcase&&window.__arrangeShowcase());
