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
 const counts=$('.sidebar dl').querySelectorAll('dd');[p.apps,p.games,p.badges].forEach((n,i)=>counts[i].textContent=n);
 const friends=$('.friends');friends.replaceChildren();for(const f of c.friends){const row=el('div','','person '+f.state),body=el('div');body.append(el('b',f.name),el('small',f.status));row.append(el('i'),body);friends.append(row)}$('.sidebar h3 span').textContent=c.friends.length;
 catalogData.splice(0,catalogData.length,...c.projects);renderCmsCatalog();
 const showcase=$('#cms-projects');showcase.replaceChildren();const shown=c.projects.filter(p=>p.kind!=='game');
 const openProject=p=>{if(p.page==='prichal'){$('#prichal-window').showModal();return}$('#project-title').textContent=p.name;$('#project-description').textContent=p.description;const status=$('#project-dialog .project-status');status.replaceChildren(el('span',p.status));if(p.url){const a=el('a','Открыть проект');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';status.append(el('br'),a)}$('#project-dialog').showModal()};
 const image=(src,cls)=>{const img=el('img','',cls);img.src=src;img.alt='';img.loading='lazy';return img};
 const grid=el('div','','project-grid');shown.forEach((p,i)=>{const b=el('button','',i?'project '+p.color:'featured');b.type='button';b.onclick=()=>openProject(p);if(!i){const body=el('div');body.append(el('span','ГЛАВНЫЙ ПРОЕКТ','mint'),el('h3',p.name),el('p',p.description));b.append(el('span',p.detail,'hours'),p.icon?image(p.icon,'symbol'):el('span','','project-mark target'),body);showcase.append(b)}else{if(p.icon)b.append(image(p.icon,'symbol'));b.append(el('b',p.name),el('small',p.detail));grid.append(b)}});showcase.append(grid);const totals=el('div','','totals');for(const [n,label] of [[p.apps,'приложений'],[p.games,'игры'],[p.returns,'возвратов']]){const s=el('span');s.append(el('b',String(n)),document.createTextNode(' '+label));totals.append(s)}showcase.append(totals);
 if(c.layout?.enabled){const layout=c.layout,board=el('div','','cms-custom-grid');board.style.setProperty('--cms-columns',layout.columns);board.style.setProperty('--cms-gap',layout.gap+'px');for(const [i,project] of shown.entries()){const card=i?grid.children[0]:showcase.querySelector('.featured');card.className='project cms-custom-card '+project.color;card.style.setProperty('--cms-width',Math.min(project.width||1,layout.columns));card.style.setProperty('--cms-height',(project.height||layout.rowHeight)+'px');board.append(card)}grid.remove();showcase.prepend(board)}
 const achievements=$('.achievement-grid');achievements.replaceChildren();for(const a of c.achievements){const b=el('button','','achievement-entry');b.type='button';if(a.icon)b.append(image(a.icon,'achievement'));b.append(el('span',a.name));b.onclick=()=>toast(a.joke);achievements.append(b)}
 let frame=$('.cms-avatar-frame');if(!frame){frame=image('','cms-avatar-frame');$('.avatar-slot').append(frame)}frame.hidden=!c.appearance.frame;if(c.appearance.frame)frame.src=c.appearance.frame;
 let shade=$('.cms-shade');if(!shade){shade=el('div','','cms-shade');$('.scene').append(shade)}shade.style.opacity=String(c.appearance.shade/100);
 const bg=c.appearance.background;if(backgroundVideo.dataset.src!==bg){backgroundVideo.pause();backgroundVideo.removeAttribute('src');backgroundVideo.dataset.src=bg;backgroundVideo.poster=c.appearance.poster;syncBackground()}else backgroundVideo.poster=c.appearance.poster;
 const visible=c.visibility||{};for(const [key,selector] of Object.entries({profile:'.profile-header',quote:'.personal-description',playing:'.sidebar>.playing',badge:'.badge',projects:'#profile-projects',achievements:'.achievements',friends:'.friends',counts:'.sidebar dl'}))$(selector).hidden=visible[key]===false||(key==='quote'&&!c.quote);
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
refreshSiteContent().catch(error=>{$('#cms-projects').textContent='Не удалось загрузить настройки сайта. Обновите страницу.';console.error(error.message)});
adminFromHash();
