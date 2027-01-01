// Содержимое сайта: профиль, гости у двери и проекты. Лежит в базе одной записью, правится в /admin.
// Здесь: проверка перед сохранением, чтение и английская версия.
import START from './start-content.mjs';
const fail=message=>{throw Object.assign(new Error(message),{status:400})};
const text=(v,max=2000)=>typeof v==='string'&&v.length<=max?v:fail('Проверьте длину текста.');
const number=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max?v:fail('Число вне допустимого диапазона.');
const list=(v,max)=>Array.isArray(v)&&v.length<=max?v:fail('Слишком много элементов.');
const asset=v=>{text(v,160);if(v&&!/^\/?assets\/[a-z0-9-]+\.(webp|png|jpg|jpeg|ico)$/.test(v)&&!/^\/api\/media\/[a-f0-9-]{36}$/.test(v))fail('Выберите файл из библиотеки.');return v};
const guestKey=v=>{text(v,20);if(!/^[a-z]+$/.test(v))fail('Неизвестный гость.');return v};
const guestsOf=g=>({order:list(g?.order||[],60).map(guestKey),off:list(g?.off||[],60).map(guestKey),mode:g?.mode==='order'?'order':'random',instant:!!g?.instant,v:18});
const link=v=>{text(v,500);if(v){try{if(new URL(v).protocol!=='https:')fail('Ссылка должна начинаться с https://')}catch{fail('Проверьте ссылку.')}}return v};
const mail=v=>{text(v,120);if(v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))fail('Проверьте адрес почты.');return v};
const shots=v=>list(String(v||'').split('\n').filter(Boolean),6).map(asset).join('\n');
const videos=v=>list(String(v||'').split('\n').filter(Boolean),6).map(l=>{const [file,poster]=l.split('|');if(!/^\/?assets\/[a-z0-9-]+\.mp4$/.test(file||''))fail('Видео — только из библиотеки.');asset(poster||'');return file+(poster?'|'+poster:'')}).join('\n');
// тексты проекта и их предельная длина; у каждого есть английская пара <поле>_en
const TEXTS={name:100,status:100,description:2000,short:160,joke:200,tags:200,about:3000,features:1500,facts:600};
const PICS=['icon','capsule','shot','shot2','shot3','shot4','shotLeft','shotRight'];
const LINKS=['gplay','rustore','privacy','terms'];
// оставляем только то, что сайт показывает: лишние поля из старых сохранений отбрасываются
function project(p){
 const out={kind:p.kind==='game'?'game':'app',page:['prichal','dalshe','plait','zaperto','g2'].includes(p.page)?p.page:'',visible:p.visible!==false,theme:['','pier','dal','pla','zap','sm','def'].includes(p.theme)?p.theme:''};
 for(const [k,max] of Object.entries(TEXTS)){out[k]=text(p[k]||'',max);out[k+'_en']=text(p[k+'_en']||'',max)}
 for(const k of PICS)out[k]=asset(p[k]||'');
 for(const k of LINKS)out[k]=link(p[k]||'');
 return {...out,shots_en:shots(p.shots_en),videos:videos(p.videos)};
}
// номер вида данных; растёт, когда готовый текст или картинку в базе надо заменить из кода
const VERSION=78;
// сохранения с меньшим номером сделаны старым сайтом, новый их не понимает
export const OLDEST=72;
export function validateContent(data){
 const p=data.profile;if(!p)fail('Настройки неполные.');
 return {demoStore:VERSION,
  profile:{name:text(p.name,100),description:text(p.description),description_en:text(p.description_en||''),avatar:asset(p.avatar),socials:Object.fromEntries(['telegram','github','instagram','x'].map(k=>[k,link(p.socials?.[k]||'')]).concat([['mail',mail(p.socials?.mail||'')]]))},
  guests:guestsOf(data.guests||START.guests),
  projects:list(data.projects,200).map(project)};
}

export async function readContent(db){
 const row=await db.prepare('SELECT revision,body FROM site_content WHERE id=1').bind().first();
 let content=JSON.parse(row.body);const v=content.demoStore||0;
 // новая база или сохранение старого сайта (до 24 декабря 2026): берём готовое содержимое из start-content.mjs
 if(v<OLDEST)content=structuredClone(START);
 // 73: Причал вышел в RuStore 27 декабря 2026
 else if(v<73){const pr=(content.projects||[]).find(p=>p.page==='prichal');if(pr)Object.assign(pr,{rustore:'https://www.rustore.ru/catalog/app/com.zakhargarmash.pier',status:'Вышло',status_en:'Released'})}
 // 74: описание «Дальше» короче, без рекламных фраз (одобрено 28 декабря)
 if(v<74){const pr=(content.projects||[]).find(p=>p.page==='dalshe');if(pr){
 pr.about=(pr.about||'').replace(/В его основе — интервальное повторение[^\n]*\nГлавное отличие от других приложений[^\n]*/,'В основе интервальное повторение. Алгоритм FSRS считает, когда вы начнёте забывать карточку, и показывает её как раз к этому моменту.\nУпражнений, которые не подкреплены наукой, здесь нет (привет сове и льву).');
 pr.about_en=(pr.about_en||'').replace(/It is built on spaced repetition[^\n]*\nThe main difference from other apps[^\n]*/,'It is built on spaced repetition. The FSRS algorithm works out when you will start forgetting a card and shows it right about then.\nThere are no exercises without science behind them (hi, owl and lion).')}}
 // 76: характеристики на странице проекта (одобрено 1 января 2027)
 if(v<76)for(const pr of content.projects||[]){const f=START.projects.find(x=>x.page===pr.page);if(f&&!pr.facts)Object.assign(pr,{facts:f.facts,facts_en:f.facts_en})}
 // 77: новый текст о себе (одобрен 1 января 2027); правленый руками не трогаем
 if(v<77&&content.profile){const pr=content.profile;if(/лучший из дешёвых\.$/.test((pr.description||'').trim()))pr.description=START.profile.description;if(/best of the cheap ones\.$/.test((pr.description_en||'').trim()))pr.description_en=START.profile.description_en}
 // 78: описания проектов — предложения с точкой в конце (в плитках точек нет)
 if(v<78)for(const pr of content.projects||[])for(const k of ['description','description_en'])if(/[\p{L}\d]$/u.test((pr[k]||'').trim()))pr[k]=pr[k].trim()+'.'
 // 75: от старого сайта ничего не осталось — юродивые лежат в legacy/yurodivye
 content.guests??=structuredClone(START.guests);
 content.profile={...START.profile,...content.profile};
 try{content=validateContent(content)}catch{}// странное значение в базе не должно ронять сайт
 return {revision:row.revision,content};
}

// Адрес страницы проекта строится из русского названия, поэтому одинаков в обеих версиях сайта.
const TRANSLIT={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
// Причал раньше назывался Pier, Многоточие — Plait: старые ссылки /projects/pier и /projects/plait живут дальше.
const OLD_SLUGS={'Причал':'pier','Многоточие':'plait'};
export const projectSlug=name=>OLD_SLUGS[String(name||'').trim()]||(String(name||'').toLowerCase().split('').map(ch=>TRANSLIT[ch]??ch).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'app');
const pickText=(ru,en)=>en&&String(en).trim()?en:ru;
// То, что видит посетитель: без скрытых проектов, на нужном языке
export function publicContent(raw,lang='ru'){
 const c=structuredClone(raw),en=lang==='en';
 c.projects=(c.projects||[]).filter(p=>p.visible!==false).map(p=>({...p,slug:projectSlug(p.name)}));
 if(en){c.profile.description=pickText(c.profile.description,c.profile.description_en);for(const p of c.projects)for(const k of Object.keys(TEXTS))p[k]=pickText(p[k],p[k+'_en'])}
 return c;
}
export async function saveContent(db,revision,content){
 const changed=await db.prepare('UPDATE site_content SET body=?,revision=revision+1 WHERE id=1 AND revision=? RETURNING revision').bind(JSON.stringify(content),revision).first();
 if(!changed)throw Object.assign(new Error('Настройки уже изменены в другой вкладке. Обновите редактор перед сохранением.'),{status:409});
 await db.prepare('INSERT INTO content_versions(revision,body,created_at) VALUES(?,?,?)').bind(changed.revision,JSON.stringify(content),new Date().toISOString()).run();
 return changed.revision;
}
