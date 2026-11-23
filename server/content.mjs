const fail=message=>{throw Object.assign(new Error(message),{status:400})};
const text=(v,max=2000)=>typeof v==='string'&&v.length<=max?v:fail('Проверьте длину текста.');
const number=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max?v:fail('Число вне допустимого диапазона.');
const list=(v,max)=>Array.isArray(v)&&v.length<=max?v:fail('Слишком много элементов.');
const asset=v=>{text(v,160);if(v&&!/^\/?assets\/[a-z0-9-]+\.(webp|png|jpg|jpeg|ico)$/.test(v)&&!/^\/api\/media\/[a-f0-9-]{36}$/.test(v))fail('Выберите файл из библиотеки.');return v};
const link=v=>{text(v,500);if(v){try{if(new URL(v).protocol!=='https:')fail('Ссылка должна начинаться с https://')}catch{fail('Проверьте ссылку.')}}return v};
export function validateContent(data){
 const p=data.profile,a=data.appearance;
 if(!p||!a)fail('Настройки неполные.');
 const visibility=Object.fromEntries(['profile','quote','playing','badge','projects','achievements','friends','counts'].map(k=>[k,data.visibility?.[k]!==false]));
 const layout=data.layout||{enabled:false,columns:3,rowHeight:146,gap:12};
 return {visibility,layout:{enabled:!!layout.enabled,columns:number(layout.columns,1,3),rowHeight:number(layout.rowHeight,100,204),gap:number(layout.gap,4,32)},profile:{name:text(p.name,100),aliases:list(p.aliases,20).map(v=>text(v,100)),description:text(p.description),level:number(p.level,0,99999),apps:number(p.apps,0,99999),games:number(p.games,0,99999),badges:number(p.badges,0,99999),returns:number(p.returns,0,99999),badgeTitle:text(p.badgeTitle,100),badgeText:text(p.badgeText,200),description_en:text(p.description_en||''),badgeTitle_en:text(p.badgeTitle_en||'',100),badgeText_en:text(p.badgeText_en||'',200),avatar:asset(p.avatar),logo:asset(p.logo),favicon:asset(p.favicon)},
 appearance:{background:asset(a.background),frame:asset(a.frame),shade:number(a.shade,0,80),v:6},
 friends:{random:!!data.friends?.random,count:number(data.friends?.count,1,15),items:list(data.friends?.items,60).map(f=>({name:text(f.name,100),name_en:text(f.name_en||'',100),statuses_en:list(f.statuses_en||[],10).map(v=>text(v,200)),state:['online','playing','offline'].includes(f.state)?f.state:'offline',statuses:list(f.statuses,10).map(v=>text(v,200))})).filter(f=>f.name.trim())},
 projects:list(data.projects,200).map((p,i)=>({name:text(p.name,100),name_en:text(p.name_en||'',100),description_en:text(p.description_en||''),status_en:text(p.status_en||'',100),kind:p.kind==='game'?'game':'app',description:text(p.description),status:text(p.status,100),detail:text(p.detail,100),icon:asset(p.icon),color:['','orange','beige','green','gold'].includes(p.color)?p.color:'',url:link(p.url),page:['prichal','dalshe'].includes(p.page)?p.page:'',size:[1,2,3].includes(Number(p.size))?Number(p.size):1,shot:asset(p.shot||''),shot2:asset(p.shot2||''),shotLeft:asset(p.shotLeft||''),shotRight:asset(p.shotRight||''),shot3:asset(p.shot3||''),shot4:asset(p.shot4||''),tags:text(p.tags||'',200),tags_en:text(p.tags_en||'',200),about:text(p.about||'',3000),about_en:text(p.about_en||'',3000),features:text(p.features||'',1500),features_en:text(p.features_en||'',1500),specs:text(p.specs||'',1500),specs_en:text(p.specs_en||'',1500),reviews:text(p.reviews||'',2000),reviews_en:text(p.reviews_en||'',2000),release:text(p.release||'',60),release_en:text(p.release_en||'',60),gplay:link(p.gplay||''),rustore:link(p.rustore||''),traits:text(p.traits||'',300),traits_en:text(p.traits_en||'',300),privacy:link(p.privacy||''),terms:link(p.terms||''),visible:p.visible!==false,width:number(p.width??(i?1:3),1,3),height:number(p.height??(i?146:204),100,204)})),
 quotes:list(data.quotes,100).map(v=>text(v,2000)),quotes_en:list(data.quotes_en||[],100).map(v=>text(v,2000)),playing_en:list(data.playing_en||[],100).map(v=>text(v,200)),nightLines_en:list(data.nightLines_en||[],100).map(v=>text(v,200)),morningLines_en:list(data.morningLines_en||[],100).map(v=>text(v,200)),nightLines:list(data.nightLines||[],100).map(v=>text(v,200)).filter(v=>v.trim()),morningLines:list(data.morningLines||[],100).map(v=>text(v,200)).filter(v=>v.trim()),playing:list(data.playing,100).map(v=>text(v,200)),achievementCount:number(data.achievementCount,1,20),achievements:list(data.achievements,60).map(a=>({name:text(a.name,100),joke:text(a.joke,500),icon:asset(a.icon)}))};
}
// Известные фразы: английский текст подставляется сам, пока в управлении не задан свой.
const EN_TEXT={'Причал':'Prichal','Дальше':'Dalshe','Помнишь?':'Remember?','Опять?':'Again?','Сделал?':'Done?','Потихоньку':'Slowly','Улли Копилка':'Ulli Piggy Bank',
 'Лимиты на приложения, сайты, Reels и Shorts. Спокойно, но твёрдо.':'Limits for apps, sites, Reels and Shorts. Calm, but firm.','Английский по методу, проверенному исследованиями.':'English vocabulary, the research-backed way.',
 'Английский по методу, проверенному исследованиями: узнал, вспомнил, применил.':'English vocabulary, the research-backed way: learn, recall, use.','Закрой дверь. Или он зайдёт сам.':'Close the door. Or he’ll come in himself.',
 'Приложение из витрины профиля.':'An app from the profile showcase.','Концепт':'Concept','В разработке':'In development','Скоро в Google Play':'Coming to Google Play','Доступно':'Available',
 'Шитпост-машина':'Shitpost Machine','7 приложений · 2 игры':'7 apps · 2 games',
 'Разработчик Художник Дизайнер Писатель Скромный П*зддабол\nДелаю всё, но очень плохо, хотя я всё же лучший из дешёвых.':'Developer Artist Designer Writer Humble Bullsh*tter\nI do everything, just badly — but I’m still the best of the cheap ones.',
 'Высокий':'Tall One','Почтальон':'Postman','Улли':'Ulli','Отец':'Dad','Длинный':'Long One','Рыбак с причала':'Fisherman from the Pier',
 'В сети · стоит за дверью':'Online · standing behind the door','стоит за дверью':'standing behind the door','В игре: смотрит в окно':'In-game: staring out the window','смотрит в окно':'staring out the window',
 'В сети · копит':'Online · saving up','копит':'saving up','Не в сети · висит':'Offline · hanging','висит':'hanging','Нет на месте · клюёт':'Away · fish are biting','клюёт':'fish are biting',
 'Был в сети 3 этажа назад':'Last online 3 floors ago',
 'Хоррор по мотивам «Помнишь?»':'Horror based on “Remember?”','Ходишь по квартире, гости приходят по-настоящему.':'Walk around the apartment — the guests come for real.','Прототип · Godot':'Prototype · Godot',
 'Игра про мимиков':'A game about mimics','Ветвящийся сюжет — каждый выбор имеет последствия.':'Branching story — every choice has consequences.','Пишется сюжет · RPG Maker':'Writing the story · RPG Maker',
 'лучше бы спал':'should be sleeping','смотрит в потолок':'staring at the ceiling','думает о жизни. зря':'thinking about life. bad idea','придумал гениальную идею. забудет к утру':'had a genius idea. will forget by morning',
 'листает ленту третий час':'scrolling the feed for hour three','«ещё одно видео и спать»':'“one more video and then bed”','слушает, как гудит холодильник':'listening to the fridge hum','проверяет, закрыта ли дверь':'checking if the door is locked',
 'спит наконец':'finally asleep','видит сны про баги':'dreaming about bugs','перезагружается':'rebooting','не беспокоить: заряжается':'do not disturb: charging','спит. дверь, кажется, закрыта':'asleep. the door seems locked','выключен до 9:00':'off until 9:00'};
const enFor=v=>EN_TEXT[v]??EN_TEXT[String(v).trim()]??'';
function fillEnglish(c){const p=c.profile||{};for(const k of ['description','badgeTitle','badgeText'])if(!p[k+'_en'])p[k+'_en']=enFor(p[k]);
 for(const pr of c.projects||[]){for(const k of ['name','description','status'])if(!pr[k+'_en'])pr[k+'_en']=enFor(pr[k])}
 for(const f of c.friends?.items||[]){if(!f.name_en)f.name_en=enFor(f.name);if(!f.statuses_en?.some(v=>v.trim()))f.statuses_en=(f.statuses||[]).map(enFor)}
 for(const k of ['quotes','playing','nightLines','morningLines'])if(!c[k+'_en']?.some(v=>String(v).trim()))c[k+'_en']=(c[k]||[]).map(v=>enFor(v)||(/[А-Яа-яЁё]/.test(v)?'':v));
 return c}
export async function readContent(db){const row=await db.prepare('SELECT revision,body FROM site_content WHERE id=1').bind().first();const content=JSON.parse(row.body);content.nightLines??=[...nightLines];if(content.appearance&&content.appearance.v!==2){content.appearance.background='assets/hallway-2152c94a7a.webp';content.appearance.shade=Math.min(content.appearance.shade??0,20);content.appearance.v=2;if(content.profile?.badgeTitle==='Zakhar Garmash')content.profile.badgeTitle='Шитпост-машина'}if(content.appearance&&content.appearance.v===2){const old=content.appearance.background||'';if(!old||/hallway-|\.(webm|mp4)$/.test(old))content.appearance.background='assets/izba-f2c94fe160.webp';delete content.appearance.poster;content.appearance.v=3}if(content.appearance&&content.appearance.v===3){if(content.appearance.background==='assets/izba-f2c94fe160.webp')content.appearance.background='assets/izba-c2f884da1e.webp';content.appearance.v=4}if(content.appearance&&content.appearance.v===4){if(/^assets\/izba-(f2c94fe160|c2f884da1e)\.webp$/.test(content.appearance.background||''))content.appearance.background='assets/izba-night1-162bca8b21.webp';content.appearance.v=5}if(content.appearance&&content.appearance.v===5){if(/^assets\/izba-night\d-[a-f0-9]{10}\.webp$/.test(content.appearance.background||''))content.appearance.background='assets/izba-night1-162bca8b21.webp';content.appearance.v=6}content.morningLines??=[...morningLines];for(const p of content.projects||[]){if(p.size===undefined){p.size=p.name==='Причал'?2:p.name==='Дальше'?1:0;p.shot=p.name==='Причал'?'assets/prichal-home-b9b5369ff4.webp':p.name==='Дальше'?'assets/dalshe-card-6c9b6849e1.webp':'';if(p.name==='Дальше'&&p.detail==='10 000 слов')p.detail='';if(p.description==='Английский по методу, проверенному исследованиями: узнал, вспомнил, применил.')p.description='Английский по методу, проверенному исследованиями.'}if(p.shot2===undefined){p.shot2=p.name==='Причал'?'assets/prichal-stats-3b77b49762.webp':p.name==='Дальше'?'assets/dalshe-home-9230f7e7e8.webp':'';if(!p.size)p.size=1}if(p.page===undefined&&p.name==='Причал')p.page='prichal';if(!p.page&&p.name==='Дальше'&&p.shotLeft===undefined)p.page='dalshe';if(p.page==='dalshe'&&p.shotLeft===undefined){p.shotLeft='assets/dalshe-home-9230f7e7e8.webp';p.shotRight='assets/dalshe-card-6c9b6849e1.webp'}if(p.page==='dalshe'&&p.description==='Приложение из витрины профиля.')p.description='Английский по методу, проверенному исследованиями: узнал, вспомнил, применил.';if(p.page==='prichal'&&p.shotLeft===undefined){p.shotLeft='assets/prichal-stats-3b77b49762.webp';p.shotRight='assets/prichal-home-b9b5369ff4.webp'}if(p.page==='prichal'&&p.description==='Приложение из витрины профиля.')p.description='Лимиты на приложения, сайты, Reels и Shorts. Спокойно, но твёрдо.'}if(content.appearance&&/^assets\/izba-night\d-[a-f0-9]{10}\.webp$/.test(content.appearance.background||'')&&content.appearance.background!=='assets/izba-night1-162bca8b21.webp')content.appearance.background='assets/izba-night1-162bca8b21.webp';fillEnglish(content);return {revision:row.revision,content}}
const nightLines=['лучше бы спал','смотрит в потолок','думает о жизни. зря','придумал гениальную идею. забудет к утру','листает ленту третий час','«ещё одно видео и спать»','слушает, как гудит холодильник','проверяет, закрыта ли дверь'];
const morningLines=['спит наконец','видит сны про баги','перезагружается','не беспокоить: заряжается','спит. дверь, кажется, закрыта','выключен до 9:00'];
const pick=items=>items[crypto.getRandomValues(new Uint32Array(1))[0]%items.length];
export function presenceAt(playing,now=new Date(),custom={}){
 const night=custom.night?.length?custom.night:nightLines,morning=custom.morning?.length?custom.morning:morningLines;
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'numeric',hourCycle:'h23'}).format(now));
 if(hour<6)return {state:'online',title:'Сейчас в сети',line:pick(night)};
 if(hour<9)return {state:'offline',title:'Сейчас не в сети',line:pick(morning)};
 return {state:'playing',title:playing?'Сейчас в игре':'',line:playing||''};
}
const pickText=(ru,en)=>en&&String(en).trim()?en:ru;
const pickList=(ru,en)=>{const list=(en||[]).filter(v=>String(v).trim());return list.length?list:ru};
function localize(content,lang){if(lang!=='en')return content;const c=fillEnglish(structuredClone(content));const p=c.profile;
 for(const k of ['description','badgeTitle','badgeText'])p[k]=pickText(p[k],p[k+'_en']);
 for(const pr of c.projects){for(const k of ['name','description','status','tags','about','features','specs','reviews','release','traits'])pr[k]=pickText(pr[k],pr[k+'_en'])}
 for(const f of c.friends.items){f.name=pickText(f.name,f.name_en);const st=(f.statuses_en||[]).map((v,i)=>pickText(f.statuses[i]??'',v));if(st.some(v=>v.trim()))f.statuses=st.length>=f.statuses.length?st:[...st,...f.statuses.slice(st.length)]}
 for(const k of ['quotes','playing','nightLines','morningLines'])c[k]=pickList(c[k],c[k+'_en']);
 return c}
// Адрес страницы проекта строится из русского названия, поэтому одинаков в обеих версиях сайта.
const TRANSLIT={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
export const projectSlug=name=>String(name||'').toLowerCase().split('').map(ch=>TRANSLIT[ch]??ch).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'app';
export function publicContent(raw,now=new Date(),lang='ru'){raw={...raw,projects:(raw.projects||[]).map(p=>({...p,slug:projectSlug(p.name)}))};const content=localize(raw,lang);
 const pool=content.friends.items.map(f=>({...f}));
 if(content.friends.random)for(let i=pool.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 const friends=pool.slice(0,content.friends.count).map(f=>({name:f.name,state:f.state,status:f.statuses.length?f.statuses[content.friends.random?crypto.getRandomValues(new Uint32Array(1))[0]%f.statuses.length:0]:''}));
 const choose=items=>items.length?items[crypto.getRandomValues(new Uint32Array(1))[0]%items.length]:'';
 const achievements=[...content.achievements];for(let i=achievements.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[achievements[i],achievements[j]]=[achievements[j],achievements[i]]}
 const {quotes,playing,achievementCount,nightLines:night,morningLines:morning,...publicFields}=content;
 const game=choose(playing);
 const presence=presenceAt(game,now,{night,morning});if(lang==='en')presence.title={'Сейчас в сети':'Currently Online','Сейчас не в сети':'Currently Offline','Сейчас в игре':'Currently In-Game'}[presence.title]??presence.title;
 return {...publicFields,quote:choose(quotes),playing:game,presence,friends,achievements:achievements.slice(0,achievementCount),projects:content.projects.filter(p=>p.visible)};
}
export async function saveContent(db,revision,content){
 const changed=await db.prepare('UPDATE site_content SET body=?,revision=revision+1 WHERE id=1 AND revision=? RETURNING revision').bind(JSON.stringify(content),revision).first();
 if(!changed)throw Object.assign(new Error('Настройки уже изменены в другой вкладке. Обновите редактор перед сохранением.'),{status:409});
 await db.prepare('INSERT INTO content_versions(revision,body,created_at) VALUES(?,?,?)').bind(changed.revision,JSON.stringify(content),new Date().toISOString()).run();
 return changed.revision;
}
