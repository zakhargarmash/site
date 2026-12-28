import {withLegal} from './legal.mjs';
import {withSlugs} from './posts.mjs';
import {readContent,publicContent,validateContent,saveContent,projectSlug,OLDEST} from './content.mjs';
const encoder=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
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
 if(method==='GET'&&path==='/api/site'){const settings=await readContent(db);return json({content:publicContent(settings.content,url.searchParams.get('lang')==='en'?'en':'ru')})}
 const mediaMatch=path.match(/^\/api\/media\/([a-f0-9-]{36})$/);
 if(method==='GET'&&mediaMatch){const file=await query('SELECT mime,data FROM media WHERE id=?',mediaMatch[1]).first();if(!file)throw new HttpError(404,'Файл не найден.');return new Response(Uint8Array.from(atob(file.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':file.mime,'Cache-Control':'public, max-age=31536000, immutable'}})}
 /* теги записей — в отдельной таблице post_meta, создаётся при первом обращении */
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
 const POST_COLS="p.id,p.title,p.body,p.created_at,p.updated_at,COALESCE(m.tags,'') AS tags,COALESCE(m.title_en,'') AS title_en,COALESCE(m.body_en,'') AS body_en,COALESCE(m.tags_en,'') AS tags_en";
 if(method==='GET'&&path==='/api/posts'){await ensureMeta();return json({posts:(await query(`SELECT ${POST_COLS} FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.status='published' ORDER BY p.created_at DESC LIMIT 100`).all()).results})}
 const publicPostMatch=path.match(/^\/api\/posts\/([a-f0-9-]{36})$/);
 if(method==='GET'&&publicPostMatch){await ensureMeta();const post=await query(`SELECT ${POST_COLS} FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id WHERE p.id=? AND p.status='published'`,publicPostMatch[1]).first();if(!post)throw new HttpError(404,'Запись не найдена или снята с публикации.');return json({post})}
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
 if(!path.startsWith('/api/admin/'))throw new HttpError(404,'Не найдено.');
 if(!session)throw new HttpError(401,'Войдите как администратор.');
 if(method==='POST'&&path==='/api/admin/preview'){const data=await body(request);return json({content:publicContent(validateContent(data.content))})}
 if(method==='GET'&&path==='/api/admin/settings')return json({...await readContent(db),versions:(await query('SELECT revision,created_at FROM content_versions ORDER BY revision DESC LIMIT 20').all()).results,media:(await query('SELECT id,name,mime FROM media ORDER BY created_at DESC LIMIT 100').all()).results});
 if(method==='PATCH'&&path==='/api/admin/settings'){const data=await body(request);let content;if(data.restore){const version=await query('SELECT body FROM content_versions WHERE revision=?',data.restore).first();if(!version)throw new HttpError(404,'Версия не найдена.');content=JSON.parse(version.body);if((content.demoStore||0)<OLDEST)throw new HttpError(409,'Это сохранение старого сайта, вернуть его нельзя.')}else content=validateContent(data.content);return json({ok:true,revision:await saveContent(db,data.revision,content)})}
 if(method==='POST'&&path==='/api/admin/media'){const data=await body(request),name=field(data,'name',1,120);if(!['image/png','image/jpeg','image/webp'].includes(data.mime)||typeof data.data!=='string'||data.data.length>700000||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(data.data))throw new HttpError(400,'Загрузите PNG, JPEG или WebP до 500 КБ.');const bytes=Uint8Array.from(atob(data.data),c=>c.charCodeAt(0));const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71,jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,webp=String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';if(bytes.length>512000||!(data.mime==='image/png'&&png||data.mime==='image/jpeg'&&jpeg||data.mime==='image/webp'&&webp))throw new HttpError(400,'Формат или размер файла не подходит.');const id=crypto.randomUUID();await query('INSERT INTO media VALUES(?,?,?,?,?)',id,name,data.mime,data.data,now()).run();return json({ok:true,id},201)}
 if(method==='GET'&&path==='/api/admin/stats'){
  const days=[7,30,90].includes(Number(url.searchParams.get('days')))?Number(url.searchParams.get('days')):30,since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);await ensureHits();
  const by=async(col,extra='')=>(await query(`SELECT ${col} AS k,SUM(views) AS views,SUM(visits) AS visits FROM hits WHERE day>=? ${extra} GROUP BY ${col} ORDER BY ${col==='path'?'views':'visits'} DESC,views DESC LIMIT 20`,since).all()).results||[];
  return json({days,since,total:await query('SELECT COALESCE(SUM(views),0) AS views,COALESCE(SUM(visits),0) AS visits FROM hits WHERE day>=?',since).first(),
   byDay:(await query('SELECT day AS k,SUM(views) AS views,SUM(visits) AS visits FROM hits WHERE day>=? GROUP BY day ORDER BY day',since).all()).results||[],pages:await by('path'),sources:await by('src',"AND src<>''"),countries:await by('country'),devices:await by('device')})}
 if(method==='GET'&&path==='/api/admin/content'){await ensureMeta();const slugs=new Map((await slugsOf()).map(p=>[p.id,p.slug]));return json({posts:(await query("SELECT p.*,COALESCE(m.tags,'') AS tags FROM posts p LEFT JOIN post_meta m ON m.post_id=p.id ORDER BY p.created_at DESC LIMIT 200").all()).results.map(p=>({...p,slug:slugs.get(p.id)||''}))})}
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
 throw new HttpError(404,'Не найдено.');
 }catch(error){if(!(error instanceof HttpError))console.error('API error:',error.message);return json({error:error instanceof HttpError||[400,409].includes(error.status)?error.message:'Ошибка сервера. Попробуйте позже.'},error.status||500)}
}

