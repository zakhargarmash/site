const fail=message=>{throw Object.assign(new Error(message),{status:400})};
const text=(v,max=2000)=>typeof v==='string'&&v.length<=max?v:fail('Проверьте длину текста.');
const number=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max?v:fail('Число вне допустимого диапазона.');
const list=(v,max)=>Array.isArray(v)&&v.length<=max?v:fail('Слишком много элементов.');
const asset=v=>{text(v,160);if(v&&!/^\/?assets\/[a-z0-9-]+\.(webp|png|jpg|jpeg|ico|webm)$/.test(v)&&!/^\/api\/media\/[a-f0-9-]{36}$/.test(v))fail('Выберите файл из библиотеки.');return v};
const link=v=>{text(v,500);if(v){try{if(new URL(v).protocol!=='https:')fail('Ссылка должна начинаться с https://')}catch{fail('Проверьте ссылку.')}}return v};
export function validateContent(data){
 const p=data.profile,a=data.appearance;
 if(!p||!a)fail('Настройки неполные.');
 const visibility=Object.fromEntries(['profile','quote','playing','badge','projects','achievements','friends','counts'].map(k=>[k,data.visibility?.[k]!==false]));
 const layout=data.layout||{enabled:false,columns:3,rowHeight:146,gap:12};
 return {visibility,layout:{enabled:!!layout.enabled,columns:number(layout.columns,1,3),rowHeight:number(layout.rowHeight,100,204),gap:number(layout.gap,4,32)},profile:{name:text(p.name,100),aliases:list(p.aliases,20).map(v=>text(v,100)),description:text(p.description),level:number(p.level,0,99999),apps:number(p.apps,0,99999),games:number(p.games,0,99999),badges:number(p.badges,0,99999),returns:number(p.returns,0,99999),badgeTitle:text(p.badgeTitle,100),badgeText:text(p.badgeText,200),avatar:asset(p.avatar),logo:asset(p.logo),favicon:asset(p.favicon)},
 appearance:{background:asset(a.background),poster:asset(a.poster),frame:asset(a.frame),shade:number(a.shade,0,80),v:2},
 friends:{random:!!data.friends?.random,count:number(data.friends?.count,1,15),items:list(data.friends?.items,60).map(f=>({name:text(f.name,100),state:['online','playing','offline'].includes(f.state)?f.state:'offline',statuses:list(f.statuses,10).map(v=>text(v,200))})).filter(f=>f.name.trim())},
 projects:list(data.projects,200).map((p,i)=>({name:text(p.name,100),kind:p.kind==='game'?'game':'app',description:text(p.description),status:text(p.status,100),detail:text(p.detail,100),icon:asset(p.icon),color:['','orange','beige','green','gold'].includes(p.color)?p.color:'',url:link(p.url),page:['prichal','dalshe'].includes(p.page)?p.page:'',size:[1,2,3].includes(Number(p.size))?Number(p.size):1,shot:asset(p.shot||''),shot2:asset(p.shot2||''),shotLeft:asset(p.shotLeft||''),shotRight:asset(p.shotRight||''),visible:p.visible!==false,width:number(p.width??(i?1:3),1,3),height:number(p.height??(i?146:204),100,204)})),
 quotes:list(data.quotes,100).map(v=>text(v,2000)),nightLines:list(data.nightLines||[],100).map(v=>text(v,200)).filter(v=>v.trim()),morningLines:list(data.morningLines||[],100).map(v=>text(v,200)).filter(v=>v.trim()),playing:list(data.playing,100).map(v=>text(v,200)),achievementCount:number(data.achievementCount,1,20),achievements:list(data.achievements,60).map(a=>({name:text(a.name,100),joke:text(a.joke,500),icon:asset(a.icon)}))};
}
export async function readContent(db){const row=await db.prepare('SELECT revision,body FROM site_content WHERE id=1').bind().first();const content=JSON.parse(row.body);content.nightLines??=[...nightLines];if(content.appearance&&content.appearance.v!==2){content.appearance.background='assets/hallway-2152c94a7a.webp';content.appearance.shade=Math.min(content.appearance.shade??0,20);content.appearance.v=2;if(content.profile?.badgeTitle==='Zakhar Garmash')content.profile.badgeTitle='Шитпост-машина'}content.morningLines??=[...morningLines];for(const p of content.projects||[]){if(p.size===undefined){p.size=p.name==='Причал'?2:p.name==='Дальше'?1:0;p.shot=p.name==='Причал'?'assets/prichal-home-b9b5369ff4.webp':p.name==='Дальше'?'assets/dalshe-card-6c9b6849e1.webp':'';if(p.name==='Дальше'&&p.detail==='10 000 слов')p.detail='';if(p.description==='Английский по методу, проверенному исследованиями: узнал, вспомнил, применил.')p.description='Английский по методу, проверенному исследованиями.'}if(p.shot2===undefined){p.shot2=p.name==='Причал'?'assets/prichal-stats-3b77b49762.webp':p.name==='Дальше'?'assets/dalshe-home-9230f7e7e8.webp':'';if(!p.size)p.size=1}if(p.page===undefined&&p.name==='Причал')p.page='prichal';if(!p.page&&p.name==='Дальше'&&p.shotLeft===undefined)p.page='dalshe';if(p.page==='dalshe'&&p.shotLeft===undefined){p.shotLeft='assets/dalshe-home-9230f7e7e8.webp';p.shotRight='assets/dalshe-card-6c9b6849e1.webp'}if(p.page==='dalshe'&&p.description==='Приложение из витрины профиля.')p.description='Английский по методу, проверенному исследованиями: узнал, вспомнил, применил.';if(p.page==='prichal'&&p.shotLeft===undefined){p.shotLeft='assets/prichal-stats-3b77b49762.webp';p.shotRight='assets/prichal-home-b9b5369ff4.webp'}if(p.page==='prichal'&&p.description==='Приложение из витрины профиля.')p.description='Лимиты на приложения, сайты, Reels и Shorts. Спокойно, но твёрдо.'}return {revision:row.revision,content}}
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
export function publicContent(content,now=new Date()){
 const pool=content.friends.items.map(f=>({...f}));
 if(content.friends.random)for(let i=pool.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 const friends=pool.slice(0,content.friends.count).map(f=>({name:f.name,state:f.state,status:f.statuses.length?f.statuses[content.friends.random?crypto.getRandomValues(new Uint32Array(1))[0]%f.statuses.length:0]:''}));
 const choose=items=>items.length?items[crypto.getRandomValues(new Uint32Array(1))[0]%items.length]:'';
 const achievements=[...content.achievements];for(let i=achievements.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[achievements[i],achievements[j]]=[achievements[j],achievements[i]]}
 const {quotes,playing,achievementCount,nightLines:night,morningLines:morning,...publicFields}=content;
 const game=choose(playing);
 return {...publicFields,quote:choose(quotes),playing:game,presence:presenceAt(game,now,{night,morning}),friends,achievements:achievements.slice(0,achievementCount),projects:content.projects.filter(p=>p.visible)};
}
export async function saveContent(db,revision,content){
 const changed=await db.prepare('UPDATE site_content SET body=?,revision=revision+1 WHERE id=1 AND revision=? RETURNING revision').bind(JSON.stringify(content),revision).first();
 if(!changed)throw Object.assign(new Error('Настройки уже изменены в другой вкладке. Обновите редактор перед сохранением.'),{status:409});
 await db.prepare('INSERT INTO content_versions(revision,body,created_at) VALUES(?,?,?)').bind(changed.revision,JSON.stringify(content),new Date().toISOString()).run();
 return changed.revision;
}
