import {withLegal} from './legal.mjs';
import {withSlugs} from './posts.mjs';
import {friendCard} from './friend-cards.mjs';
import {readContent,publicContent,validateContent,saveContent,projectSlug} from './content.mjs';
const encoder=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
// Кривотолки юродивых на стене главной: лежат в коде, а не в базе; новые от гостей ложатся сверху и сдвигают их вниз.
// «Свой» — самый старый, внизу: вечный «первый».
// Комментарии юродивых под записями «Вестей» (вшиты в сайт, у каждой записи свои; персонажи не повторяют стену на главной)
export const POST_SEED={
 'fd4be870-221e-43b1-ab3b-66dbd772c073':[
  {id:'pseed-hr',name:'Эйчар',name_en:'HR',avatar:'assets/ava-hr-6e90a43262.webp',body:'Ищем в команду недоразвитого человека. Опыт работы с ИИ обязателен.',body_en:'Hiring an underdeveloped person for the team. AI experience required.',created_at:'2026-12-05T10:40:00.000Z'},
  {id:'pseed-krikun',name:'Крикун',name_en:'Screamer',avatar:'assets/ava-krikun-dba33fe88f.png',body:'ОТСТУПЫ. ВЕСЬ ДЕНЬ. НЕПРИЕМЛЕМО.',body_en:'PADDINGS. ALL DAY. UNACCEPTABLE.',created_at:'2026-12-05T10:31:00.000Z'},
  {id:'pseed-flamebrow',name:'Огнебров',name_en:'Flamebrow',avatar:'assets/ava-flamebrow-60dc097204.webp',body:'Отправил самурая в будущее. Там тоже все вайбкодят.',body_en:'Sent the samurai to the future. Everyone vibe-codes there too.',created_at:'2026-12-05T10:24:00.000Z'},
  {id:'pseed-groom',name:'Женишок',name_en:'Forever Groom',avatar:'assets/ava-groom-bb790c1686.webp',body:'Тоже весь день правлю одно и то же. Только не отступы, а анкету.',body_en:'I also fix the same thing all day. Not paddings — my dating profile.',created_at:'2026-12-05T10:18:00.000Z'},
  {id:'pseed-sudya',name:'Судья',name_en:'The Judge',avatar:'assets/ava-sudya-1679da22d1.png',body:'Агитаторы произносят речи. Я пишу комментарии.',body_en:'Agitators make speeches. I write comments.',created_at:'2026-12-05T10:12:00.000Z'}
 ]
};
export const WALL_SEED=[
 {id:'seed-homie',name:'Свой',name_en:'The Friendly',avatar:'assets/ava-alien-896bfdf646.png',body:'Первый! Вылупился раньше всех.',body_en:'First! Hatched before everyone.',created_at:'2026-09-01T03:00:00.000Z'},
 {id:'seed-tyler',name:'Тайно Дергал',name_en:"Tyler Jerkin'",avatar:'assets/ava-tyler-344176dd8d.png',body:'Ставлю лайк одной рукой.',body_en:'Liking this one-handed.',created_at:'2026-11-20T23:40:00.000Z'},
 {id:'seed-quiet',name:'Тихоня',name_en:'The Quiet One',avatar:'assets/ava-quiet-0793c158f6.png',body:'Могу подержать вторую.',body_en:'I can hold the other one.',created_at:'2026-11-21T07:15:00.000Z'},
 {id:'seed-groom',name:'Женишок',name_en:'Forever Groom',avatar:'assets/ava-groom-bb790c1686.webp',body:'Принцессы тут есть? Спрашиваю для друга.',body_en:'Any princesses here? Asking for a friend.',created_at:'2026-11-23T21:10:00.000Z'},
 {id:'seed-ceo',name:'Гендир',name_en:'The CEO',avatar:'assets/ava-ceo-daef448499.webp',body:'Тайно Дергал, зайдите ко мне. Обе руки на стол.',body_en:'Tyler, my office. Both hands on the desk.',created_at:'2026-11-26T04:20:00.000Z'},
 // ссылка «на релиз» ведёт на рикролл
 {id:'seed-raptor',name:'Велоцирэппер',name_en:'Velocirapper',avatar:'assets/ava-raptor-7b0a2e7f95.png',body:'Зацените мой новый релиз',body_en:'Check out my new release',link:{href:'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=43s',text:'Велоцирэппер — На самом деле в перьях',text_en:'Velocirapper — Actually Has Feathers'},created_at:'2026-11-24T19:05:00.000Z'}];
export const digest=async value=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
export async function passwordHash(password,salt=crypto.randomUUID()){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:100000},key,256);
 return `${salt}:${hex(bits)}`;
}
const now=()=>new Date().toISOString();
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
class HttpError extends Error{constructor(status,message){super(message);this.status=status}}
function field(data,key,min,max){const value=data[key];if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)throw new HttpError(400,`Проверьте поле «${key}» (${min}–${max} символов).`);return value.trim()}
async function body(request){if(!request.headers.get('content-type')?.startsWith('application/json'))throw new HttpError(415,'Ожидается JSON.');const text=await request.text();const p=new URL(request.url).pathname;if(encoder.encode(text).length>(p==='/api/admin/media'?750000:p==='/api/admin/settings'||p==='/api/admin/preview'?128000:p.startsWith('/api/admin/posts')?64000:p.startsWith('/api/admin/legal/')?96000:24000))throw new HttpError(413,'Слишком большой запрос.');try{const data=JSON.parse(text);if(!data||typeof data!=='object'||Array.isArray(data))throw new Error();return data}catch{throw new HttpError(400,'Некорректный запрос.')}}
function sameOrigin(request){if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('X-SPM-Request')!=='1')throw new HttpError(403,'Запрос должен быть отправлен с этого сайта.')}
// Логово управляет сайтом с сервера по закрытому ключу (секрет LOGOVO_TOKEN). Ключ сравниваем по хешу.
async function logovo(request,env){const header=request.headers.get('authorization')||'';if(!env.LOGOVO_TOKEN||env.LOGOVO_TOKEN.length<32||!header.startsWith('Bearer '))return false;return await digest(header.slice(7))===await digest(env.LOGOVO_TOKEN)}
function cookie(request){return request.headers.get('cookie')?.match(/(?:^|;\s*)spm_session=([a-f0-9]{64})(?:;|$)/)?.[1]}
const sessionCookie=(request,value,maxAge)=>`spm_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${new URL(request.url).protocol==='https:'?'; Secure':''}`;
async function authenticated(request,db){const token=cookie(request);if(!token)return false;const row=await db.prepare('SELECT expires_at FROM sessions WHERE token_hash=?').bind(await digest(token)).first();return !!row&&row.expires_at>Date.now()}
async function limit(db,key,max,seconds){if(crypto.getRandomValues(new Uint8Array(1))[0]<5)await db.prepare('DELETE FROM rate_limits WHERE expires_at<?').bind(Date.now()).run();const expires=Date.now()+seconds*1000;const row=await db.prepare('INSERT INTO rate_limits(key,count,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires_at<? THEN 1 ELSE count+1 END, expires_at=CASE WHEN expires_at<? THEN excluded.expires_at ELSE expires_at END RETURNING count').bind(key,expires,Date.now(),Date.now()).first();if(row.count>max)throw new HttpError(429,'Слишком много попыток. Попробуйте позже.')}
export async function handleApi(request,env){
 try{
 const db=env.DB,url=new URL(request.url),path=url.pathname,method=request.method;
 if(!db)throw new HttpError(503,'База данных ещё не подключена.');
 const query=(sql,...values)=>db.prepare(sql).bind(...values);
 const admin=await query('SELECT name FROM admins WHERE id=1').first();
 const viaLogovo=await logovo(request,env);const session=viaLogovo||await authenticated(request,db);
 const clientKey=await digest(`${env.RATE_SECRET||''}:${env.clientIP||request.headers.get('CF-Connecting-IP')||'unknown'}`);
 if(method==='GET'&&path==='/api/session')return json({authenticated:session,name:session?admin?.name:null,setupRequired:!admin,setupAllowed:!admin&&!!(env.ALLOW_LOCAL_SETUP||env.SETUP_KEY)});
 if(method==='GET'&&path==='/api/site'){const settings=await readContent(db);const lang=new URL(request.url).searchParams.get('lang')==='en'?'en':'ru';return json({content:publicContent(settings.content,new Date(),lang)})}
 const mediaMatch=path.match(/^\/api\/media\/([a-f0-9-]{36})$/);
 if(method==='GET'&&mediaMatch){const file=await query('SELECT mime,data FROM media WHERE id=?',mediaMatch[1]).first();if(!file)throw new HttpError(404,'Файл не найден.');return new Response(Uint8Array.from(atob(file.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':file.mime,'Cache-Control':'public, max-age=31536000, immutable'}})}
 /* теги и просмотры записей — в отдельной таблице post_meta, создаётся при первом обращении */
 const ensureMeta=async()=>{await query("CREATE TABLE IF NOT EXISTS post_meta(post_id TEXT PRIMARY KEY,tags TEXT NOT NULL DEFAULT '',views INTEGER NOT NULL DEFAULT 0)").run();
  // английский перевод записи: заполняется автоматически через Claude API (секрет ANTHROPIC_API_KEY), src — отпечаток русского текста, чтобы не переводить одно и то же дважды
  for(const col of ['title_en','body_en','tags_en','src','slug'])try{await query(`ALTER TABLE post_meta ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`).run()}catch{}};
 // адреса записей словами (posts.mjs). Перед правкой опубликованной записи закрепляем её адрес, чтобы новый заголовок не сломал ссылки
 const slugsOf=async()=>withSlugs((await query("SELECT p.id,p.title,p.created_at,COALESCE(m.slug,'') AS slug FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC").all()).results||[]);
 const keepSlug=async id=>{await ensureMeta();const x=(await slugsOf()).find(p=>p.id===id);if(x)await query('INSERT INTO post_meta(post_id,slug) VALUES(?,?) ON CONFLICT(post_id) DO UPDATE SET slug=excluded.slug',id,x.slug).run()};
 // Перевод записи на английский. Ошибка перевода не мешает сохранить запись — просто английской версии пока не будет
 const translatePost=async(id,force=false)=>{const key=env.ANTHROPIC_API_KEY;if(!key)return 'no-key';
  const p=await query("SELECT p.title,p.body,COALESCE(m.tags,'') AS tags,COALESCE(m.src,'') AS src FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.id=?",id).first();if(!p)return 'missing';
  const src=[...new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(p.title+'\n'+p.tags+'\n'+p.body)))].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
  if(!force&&src===p.src)return 'same';
  const prompt='Translate this Russian blog post into natural, idiomatic English for an English-speaking reader. It is the personal blog of a solo indie developer: keep his informal, ironic, sometimes crude voice; do not soften, censor or add anything. Keep the markup exactly: lines starting with "## " stay headings, keep lists, **bold** and links. Keep names of apps and games as they are. Translate the tags too (short, lowercase, comma-separated). Reply with JSON only: {"title":"…","body":"…","tags":"…"}\n\nTITLE: '+p.title+'\nTAGS: '+p.tags+'\nBODY:\n'+p.body;
  let out;try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:env.TRANSLATE_MODEL||'claude-sonnet-5-5',max_tokens:16000,messages:[{role:'user',content:prompt}]})});
   if(!r.ok)return 'api-'+r.status;const j=await r.json();const t=(j.content||[]).map(c=>c.text||'').join('');out=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch{return 'error'}
  if(!out||typeof out.title!=='string'||typeof out.body!=='string')return 'error';
  await query("INSERT INTO post_meta(post_id,title_en,body_en,tags_en,src) VALUES(?,?,?,?,?) ON CONFLICT(post_id) DO UPDATE SET title_en=excluded.title_en,body_en=excluded.body_en,tags_en=excluded.tags_en,src=excluded.src",id,out.title.slice(0,200),out.body.slice(0,40000),cleanTags(String(out.tags||'')),src).run();return 'ok'};
 const POST_COLS="p.id,p.title,p.body,p.created_at,p.updated_at,COALESCE(m.tags,'') AS tags,COALESCE(m.views,0) AS views,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en,COALESCE(m.tags_en,'') AS tags_en";
 if(method==='GET'&&path==='/api/posts'){await ensureMeta();return json({posts:(await query(`SELECT ${POST_COLS} FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 100`).all()).results})}
 const viewMatch=path.match(/^\/api\/posts\/([a-f0-9-]{36})\/view$/);
 if(method==='POST'&&viewMatch){await ensureMeta();const id=viewMatch[1];if(!await query("SELECT id FROM posts WHERE id=? AND status='published'",id).first())throw new HttpError(404,'Запись не найдена.');
  let fresh=true;try{await limit(db,`view:${id}:${clientKey}`,1,21600)}catch(e){if(e instanceof HttpError)fresh=false;else throw e}  // один человек — не чаще раза в 6 часов
  if(fresh)await query('INSERT INTO post_meta(post_id,views) VALUES(?,1) ON CONFLICT(post_id) DO UPDATE SET views=views+1',id).run();
  const row=await query('SELECT views FROM post_meta WHERE post_id=?',id).first();return json({views:row?.views||0})}
 const publicPostMatch=path.match(/^\/api\/posts\/([a-f0-9-]{36})$/);
 if(method==='GET'&&publicPostMatch){await ensureMeta();const post=await query(`SELECT ${POST_COLS} FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.id=? AND p.status='published'`,publicPostMatch[1]).first();if(!post)throw new HttpError(404,'Запись не найдена или снята с публикации.');return json({post})}
 if(method==='GET'&&path==='/api/comments'){
  const postId=url.searchParams.get('post');
  if(postId){if(!await query("SELECT id FROM posts WHERE id=? AND status='published'",postId).first())throw new HttpError(404,'Запись не найдена.');const real=(await query("SELECT id,name,body,created_at FROM comments WHERE status='approved' AND post_id=? ORDER BY created_at DESC LIMIT 200",postId).all()).results;return json({comments:[...real,...(POST_SEED[postId]||[])].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))})}
  const real=(await query("SELECT id,name,body,created_at FROM comments WHERE status='approved' AND post_id IS NULL ORDER BY created_at DESC LIMIT 200").all()).results;
  // авторы-юродивые: к комментарию — их мини-профиль (тот же, что в «Юродивых»), чтобы наведение на аватар открывало карточку
  let items=[];try{items=(await readContent(db)).content?.friends?.items||[]}catch{}
  const withCard=c=>{const ru=friendCard(c.name,'ru');if(!ru)return c;const f=items.find(x=>x.name===c.name)||{};return {...c,card:{ru,en:friendCard(c.name,'en')},state:f.state||'online',status:(f.statuses||[])[0]||'',status_en:(f.statuses_en||[])[0]||''}};
  return json({comments:[...real,...WALL_SEED.map(withCard)].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))});
 }
 // Счётчик посещений: только суммы за день — страница, откуда пришли, страна, телефон или компьютер. Без куки, без адресов и имён посетителей.
 const ensureHits=()=>query("CREATE TABLE IF NOT EXISTS hits(day TEXT NOT NULL,path TEXT NOT NULL,src TEXT NOT NULL,country TEXT NOT NULL,device TEXT NOT NULL,views INTEGER NOT NULL DEFAULT 0,visits INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(day,path,src,country,device))").run();
 if(method==='POST'&&path==='/api/hit'){
  const done=()=>new Response(null,{status:204}),from=request.headers.get('origin');
  // принимаем с самого сайта и с копии для России; себя и роботов не считаем
  if(![url.origin,'https://ru.zakhargarmash.com'].includes(from)||session||/bot|crawl|spider|preview|headless/i.test(request.headers.get('user-agent')||''))return done();
  let d;try{const raw=await request.text();if(raw.length>400)return done();d=JSON.parse(raw)}catch{return done()}
  const p=String(d?.p||''),known=/^\/(?:$|projects$|news$|projects\/[a-z0-9-]{1,40}$|news\/[a-f0-9-]{36}$|(?:privacy|terms)\/[a-z0-9-]{1,40}$)/;if(!known.test(p))return done();
  try{await limit(db,`hit:${clientKey}`,200,3600)}catch(e){if(e instanceof HttpError)return done();throw e}
  let src='';if(d.v===1){src='direct';try{if(d.r){const h=new URL(String(d.r)).hostname.replace(/^(?:www|m|l|lm)\./,'').toLowerCase();if(/^[a-z0-9.-]{3,60}$/.test(h))src=h}}catch{}}
  const c=request.cf?.country||request.headers.get('CF-IPCountry')||'',country=/^[A-Z]{2}$/.test(c)?c:'??';
  await ensureHits();
  await query('INSERT INTO hits(day,path,src,country,device,views,visits) VALUES(?,?,?,?,?,1,?) ON CONFLICT(day,path,src,country,device) DO UPDATE SET views=views+1,visits=visits+excluded.visits',now().slice(0,10),p,src,country,d.m===1?'phone':'desktop',d.v===1?1:0).run();
  return done()}
 if(!['POST','PATCH','DELETE'].includes(method)&&!path.startsWith('/api/admin/'))throw new HttpError(404,'Не найдено.');
 if(['POST','PATCH','DELETE'].includes(method)&&!viaLogovo)sameOrigin(request);
 if(method==='POST'&&path==='/api/setup'){
  if(admin)throw new HttpError(409,'Администратор уже настроен.');
  const data=await body(request);
  if(!env.ALLOW_LOCAL_SETUP&&(!env.SETUP_KEY||await digest(String(data.setupKey||''))!==await digest(env.SETUP_KEY)))throw new HttpError(403,'Нужен ключ первоначальной настройки.');
  await limit(db,`setup:${clientKey}`,10,900);
  const name=field(data,'name',1,60),password=field(data,'password',12,128);
  await query('INSERT INTO admins(id,name,password_hash) VALUES(1,?,?)',name,await passwordHash(password)).run();
  return json({ok:true},201);
 }
 if(method==='POST'&&path==='/api/login'){
  await limit(db,`login:${clientKey}`,10,900);const data=await body(request);
  const password=field(data,'password',1,128),name=field(data,'name',1,60);
  const record=await query('SELECT name,password_hash FROM admins WHERE id=1').first();
  const stored=record?.password_hash||'dummy:invalid';const computed=await passwordHash(password,stored.split(':')[0]);
  if(!record||computed!==stored||name!==record.name)throw new HttpError(401,'Неверное имя или пароль.');
  const token=hex(crypto.getRandomValues(new Uint8Array(32)));
  await query('DELETE FROM sessions WHERE expires_at<?',Date.now()).run();
  await query('INSERT INTO sessions(token_hash,expires_at) VALUES(?,?)',await digest(token),Date.now()+8*3600000).run();
  return json({ok:true},200,{'Set-Cookie':sessionCookie(request,token,8*3600)});
 }
 if(method==='POST'&&path==='/api/logout'){
  const token=cookie(request);if(token)await query('DELETE FROM sessions WHERE token_hash=?',await digest(token)).run();
  return json({ok:true},200,{'Set-Cookie':sessionCookie(request,'',0)});
 }
 // Кривотолки заперты: пароль знает тот, кто видел лицо Кильки. Один кривотолк на человека — навсегда.
 const wallPass=p=>{const n=s=>String(s||'').trim().toLowerCase().replace(/ё/g,'е');const v=n(p);return !!v&&String(env.WALL_PASSWORD||'').split(',').map(n).filter(Boolean).includes(v)}; // слова-пароли — в секрете WALL_PASSWORD через запятую; без секрета стена закрыта
 const wallUsed=async()=>!!await query('SELECT key FROM rate_limits WHERE key=? AND expires_at>?',`wall-once:${clientKey}`,Date.now()).first();
 if(method==='POST'&&path==='/api/wall-key'){
  const data=await body(request);await limit(db,`wall-try:${clientKey}`,12,600);
  if(await wallUsed())throw new HttpError(409,'Ты уже сказал своё.');
  if(!wallPass(data.password))throw new HttpError(403,'Не тот пароль.');
  return json({ok:true});
 }
 if(method==='POST'&&path==='/api/comments'){
  const data=await body(request),text=field(data,'body',1,2000),name=typeof data.name==='string'&&data.name.trim()?field(data,'name',1,60):'Аноним';
  const postId=data.postId||null;
  if(postId&&(typeof postId!=='string'||!await query("SELECT id FROM posts WHERE id=? AND status='published'",postId).first()))throw new HttpError(404,'Запись не найдена.');
  if(!postId){if(!wallPass(data.password))throw new HttpError(403,'Не тот пароль.');if(await wallUsed())throw new HttpError(409,'Ты уже сказал своё.')}
  await limit(db,`comment:${clientKey}`,5,600);
  if(!postId)await query('INSERT INTO rate_limits(key,count,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=1,expires_at=excluded.expires_at',`wall-once:${clientKey}`,Date.now()+3650*86400000).run();
  await query("INSERT INTO comments(id,name,body,status,created_at,post_id) VALUES(?,?,?,'pending',?,?)",crypto.randomUUID(),name,text,now(),postId).run();
  return json({ok:true,message:'Комментарий отправлен на модерацию.'},201);
 }
 // Корзина для фидбека: сначала записка в базу (не потеряется), потом письмо автору. Почта — через привязку Cloudflare Email (env.FEEDBACK_MAIL).
 if(method==='POST'&&path==='/api/feedback'){
  const data=await body(request),en=data.lang==='en',T=(ru,e)=>en?e:ru;
  if(typeof data.website==='string'&&data.website.trim())return json({ok:true},201); // ловушка для ботов: поле скрыто от людей
  const TOPICS={bug:'Баг',idea:'Идея',collab:'Сотрудничество',other:'Другое'},topic=TOPICS[data.topic]?data.topic:'other';
  const message=typeof data.message==='string'?data.message.trim():'';
  if(message.length<3||message.length>4000)throw new HttpError(400,T('Сообщение — от 3 до 4000 знаков.','The message must be 3–4000 characters.'));
  const email=typeof data.email==='string'?data.email.trim():'';
  if(email&&(email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw new HttpError(400,T('Проверьте почту: например, ivan@mail.ru','Check the email: e.g. ivan@mail.com'));
  try{await limit(db,`feedback:${clientKey}`,5,3600)}catch(e){if(e instanceof HttpError)throw new HttpError(429,T('Слишком много записок. Попробуйте через час.','Too many notes. Try again in an hour.'));throw e}
  const page=typeof data.page==='string'?data.page.slice(0,200):'';
  await query('CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY,topic TEXT NOT NULL,email TEXT,message TEXT NOT NULL,lang TEXT,page TEXT,created_at TEXT NOT NULL,mailed INTEGER NOT NULL DEFAULT 0)').run();
  const id=crypto.randomUUID();
  await query('INSERT INTO feedback(id,topic,email,message,lang,page,created_at) VALUES(?,?,?,?,?,?,?)',id,topic,email||null,message,en?'en':'ru',page,now()).run();
  if(env.FEEDBACK_MAIL?.send&&env.FEEDBACK_TO){ // адрес получателя — только в секрете FEEDBACK_TO
   try{
    await env.FEEDBACK_MAIL.send({to:env.FEEDBACK_TO,from:{email:env.FEEDBACK_FROM||'feedback@zakhargarmash.com',name:'Сайт zakhargarmash.com'},subject:`Фидбек: ${TOPICS[topic]}${email?' от '+email:''}`,
     text:`Тема: ${TOPICS[topic]}\nПочта для ответа: ${email||'не оставили'}\nЯзык: ${en?'английский':'русский'}\nСтраница: ${page||'—'}\n\n${message}\n`});
    await query('UPDATE feedback SET mailed=1 WHERE id=?',id).run();
   }catch(e){console.error('feedback mail',e?.code,e?.message)} // письмо не ушло — записка всё равно в базе
  }
  return json({ok:true},201);
 }
 if(!path.startsWith('/api/admin/'))throw new HttpError(404,'Не найдено.');
 if(!session)throw new HttpError(401,'Войдите как администратор.');
 if(method==='POST'&&path==='/api/admin/preview'){const data=await body(request);return json({content:publicContent(validateContent(data.content))})}
 if(method==='GET'&&path==='/api/admin/settings')return json({...await readContent(db),versions:(await query('SELECT revision,created_at FROM content_versions ORDER BY revision DESC LIMIT 20').all()).results,media:(await query('SELECT id,name,mime FROM media ORDER BY created_at DESC LIMIT 100').all()).results});
 if(method==='PATCH'&&path==='/api/admin/settings'){const data=await body(request);let content;if(data.restore){const version=await query('SELECT body FROM content_versions WHERE revision=?',data.restore).first();if(!version)throw new HttpError(404,'Версия не найдена.');content=JSON.parse(version.body)}else content=validateContent(data.content);return json({ok:true,revision:await saveContent(db,data.revision,content)})}
 if(method==='POST'&&path==='/api/admin/media'){const data=await body(request),name=field(data,'name',1,120);if(!['image/png','image/jpeg','image/webp'].includes(data.mime)||typeof data.data!=='string'||data.data.length>700000||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(data.data))throw new HttpError(400,'Загрузите PNG, JPEG или WebP до 500 КБ.');const bytes=Uint8Array.from(atob(data.data),c=>c.charCodeAt(0));const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71,jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,webp=String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';if(bytes.length>512000||!(data.mime==='image/png'&&png||data.mime==='image/jpeg'&&jpeg||data.mime==='image/webp'&&webp))throw new HttpError(400,'Формат или размер файла не подходит.');const id=crypto.randomUUID();await query('INSERT INTO media VALUES(?,?,?,?,?)',id,name,data.mime,data.data,now()).run();return json({ok:true,id},201)}
 if(method==='GET'&&path==='/api/admin/stats'){
  const days=[7,30,90].includes(Number(url.searchParams.get('days')))?Number(url.searchParams.get('days')):30,since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);await ensureHits();
  const by=async(col,extra='')=>(await query(`SELECT ${col} AS k,SUM(views) AS views,SUM(visits) AS visits FROM hits WHERE day>=? ${extra} GROUP BY ${col} ORDER BY ${col==='path'?'views':'visits'} DESC,views DESC LIMIT 20`,since).all()).results||[];
  return json({days,since,total:await query('SELECT COALESCE(SUM(views),0) AS views,COALESCE(SUM(visits),0) AS visits FROM hits WHERE day>=?',since).first(),
   byDay:(await query('SELECT day AS k,SUM(views) AS views,SUM(visits) AS visits FROM hits WHERE day>=? GROUP BY day ORDER BY day',since).all()).results||[],pages:await by('path'),sources:await by('src',"AND src<>''"),countries:await by('country'),devices:await by('device')})}
 if(method==='GET'&&path==='/api/admin/content'){await ensureMeta();const slugs=new Map((await slugsOf()).map(p=>[p.id,p.slug]));return json({posts:(await query("SELECT p.*,COALESCE(m.tags,'') AS tags,COALESCE(m.views,0) AS views FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id ORDER BY p.created_at DESC LIMIT 200").all()).results.map(p=>({...p,slug:slugs.get(p.id)||''})),comments:(await query('SELECT * FROM comments ORDER BY created_at DESC LIMIT 500').all()).results})}
 const cleanTags=v=>typeof v!=='string'?'':[...new Set(v.split(/[,#\n]+/).map(t=>t.trim().toLowerCase().replace(/\s+/g,' ')).filter(t=>t&&t.length<=30))].slice(0,8).join(', ');
 const saveTags=async(id,v)=>{await ensureMeta();await query("INSERT INTO post_meta(post_id,tags) VALUES(?,?) ON CONFLICT(post_id) DO UPDATE SET tags=excluded.tags",id,cleanTags(v)).run()};
 if(method==='POST'&&path==='/api/admin/posts'){
  const data=await body(request),title=field(data,'title',1,160),text=field(data,'body',1,20000),status=field(data,'status',1,20);if(!['draft','published'].includes(status))throw new HttpError(400,'Неизвестный статус.');
  const id=crypto.randomUUID(),stamp=now();await query('INSERT INTO posts(id,title,body,status,created_at,updated_at) VALUES(?,?,?,?,?,?)',id,title,text,status,stamp,stamp).run();await saveTags(id,data.tags);const translated=await translatePost(id);return json({ok:true,id,translated},201);
 }
 const postMatch=path.match(/^\/api\/admin\/posts\/([a-f0-9-]{36})$/);
 if(postMatch&&method==='PATCH'){
  const data=await body(request),title=field(data,'title',1,160),text=field(data,'body',1,20000),status=field(data,'status',1,20);if(!['draft','published'].includes(status))throw new HttpError(400,'Неизвестный статус.');
  if(!await query('SELECT id FROM posts WHERE id=?',postMatch[1]).first())throw new HttpError(404,'Запись не найдена.');
  await keepSlug(postMatch[1]);await query('UPDATE posts SET title=?,body=?,status=?,updated_at=? WHERE id=?',title,text,status,now(),postMatch[1]).run();await saveTags(postMatch[1],data.tags);const translated=await translatePost(postMatch[1]);return json({ok:true,translated});
 }
 if(postMatch&&method==='DELETE'){
  if(!await query('SELECT id FROM posts WHERE id=?',postMatch[1]).first())throw new HttpError(404,'Запись не найдена.');
  await query('DELETE FROM posts WHERE id=?',postMatch[1]).run();try{await query('DELETE FROM post_meta WHERE post_id=?',postMatch[1]).run()}catch{}return json({ok:true});
 }
 // документы проекта: политика конфиденциальности и условия — свои страницы на сайте (/privacy/…, /terms/…), отдельная таблица, чтобы не раздувать настройки
 const ensureLegal=async()=>{await query("CREATE TABLE IF NOT EXISTS legal(slug TEXT NOT NULL,kind TEXT NOT NULL,body TEXT NOT NULL DEFAULT '',body_en TEXT NOT NULL DEFAULT '',updated_at TEXT,PRIMARY KEY(slug,kind))").run()};
 if(method==='GET'&&path==='/api/admin/legal'){await ensureLegal();const c=(await readContent(db)).content||{};return json({slugs:(c.projects||[]).map(p=>projectSlug(p.name)),docs:withLegal((await query('SELECT slug,kind,body,body_en,updated_at FROM legal').all()).results||[])})}
 const legalMatch=path.match(/^\/api\/admin\/legal\/([a-z0-9-]{1,80})\/(privacy|terms)$/);
 if(legalMatch&&method==='PUT'){await ensureLegal();const data=await body(request);const b=typeof data.body==='string'?data.body:'',e=typeof data.body_en==='string'?data.body_en:'';if(b.length>20000||e.length>20000)throw new HttpError(400,'Текст документа длиннее 20 000 знаков.');
  if(!b.trim()&&!e.trim())await query('DELETE FROM legal WHERE slug=? AND kind=?',legalMatch[1],legalMatch[2]).run();
  else await query("INSERT INTO legal(slug,kind,body,body_en,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(slug,kind) DO UPDATE SET body=excluded.body,body_en=excluded.body_en,updated_at=excluded.updated_at",legalMatch[1],legalMatch[2],b,e,now()).run();
  return json({ok:true})}
 const trMatch=path.match(/^\/api\/admin\/posts\/([a-f0-9-]{36})\/translate$/);
 if(trMatch&&method==='POST'){await ensureMeta();return json({translated:await translatePost(trMatch[1],true)});
 }
 const commentMatch=path.match(/^\/api\/admin\/comments\/([a-f0-9-]{36})$/);
 if(commentMatch&&method==='PATCH'){
  const data=await body(request);if(!['approved','hidden','pending'].includes(data.status))throw new HttpError(400,'Неизвестный статус.');
  if(!await query('SELECT id FROM comments WHERE id=?',commentMatch[1]).first())throw new HttpError(404,'Комментарий не найден.');
  await query('UPDATE comments SET status=? WHERE id=?',data.status,commentMatch[1]).run();return json({ok:true});
 }
 throw new HttpError(404,'Не найдено.');
 }catch(error){if(!(error instanceof HttpError))console.error('API error:',error.message);return json({error:error instanceof HttpError||[400,409].includes(error.status)?error.message:'Ошибка сервера. Попробуйте позже.'},error.status||500)}
}

