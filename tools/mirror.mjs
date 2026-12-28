// Копия сайта для России: готовые страницы и файлы в Яндекс Object Storage (ru.zakhargarmash.com).
// Зачем: российские провайдеры пропускают с Cloudflare только первые 16 КБ, а с Яндекса файлы идут целиком.
//   node tools/mirror.mjs build dist-ru   — собрать копию в папку
//   node tools/mirror.mjs push dist-ru    — собрать и залить изменившееся (из GitHub Actions)
// Адрес на Яндексе = имя файла: /projects/pier лежит под именем projects/pier. Английские страницы — в /en/…
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const TYPES={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',txt:'text/plain; charset=utf-8',webmanifest:'application/manifest+json; charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif',woff2:'font/woff2',mp4:'video/mp4',webm:'video/webm',ico:'image/x-icon'};
const SCRIPTS=['v2.css','v2.js','oak.css','oak.js','viktor.css','viktor.js','guests.css','guests.js','zaperto.css','zaperto.js'];

// страница Cloudflare → страница копии: /адрес?lang=en становится /en/адрес
export const mirrorHtml=h=>h.replace(/<html /,'<html data-mirror ').replace(/="(\/[^"?#]*)\?lang=en/g,(_,p)=>'="/en'+(p==='/'?'':p));

export async function collect(from){
 const get=async(p,codes=[200])=>{for(let i=0;;i++){try{const r=await fetch(from+p,{headers:{'User-Agent':'zakhargarmash-mirror'},redirect:'manual',signal:AbortSignal.timeout(30000)});if(!codes.includes(r.status))throw new Error(p+': ответ '+r.status);return r}catch(e){if(i>=2)throw e;await new Promise(ok=>setTimeout(ok,2000))}}};
 const files=new Map(),media=new Set();
 const put=(key,body,type,cache)=>files.set(key,{body:Buffer.from(body),type,cache});
 const pages=[...new Set([...(await(await get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname))];
 if(!pages.includes('/')||pages.length<4)throw new Error('Карта сайта подозрительно пустая, копию не трогаю');
 const page=async(p,key,codes)=>{const h=mirrorHtml(await(await get(p,codes)).text());for(const m of h.matchAll(/\/api\/media\/[A-Za-z0-9._-]+/g))media.add(m[0]);put(key,h,TYPES.html,'no-cache')};
 for(const p of pages){await page(p,p==='/'?'index.html':p.slice(1));await page(p+'?lang=en','en'+(p==='/'?'':p))}
 // содержимое остальных экранов (см. начало server/v2.mjs) и старые адреса записей с номером: на них ведут уже разосланные ссылки
 await page('/rest','rest');await page('/rest?lang=en','en/rest');
 for(const [key,f] of [...files])if(/^(en\/)?news\//.test(key)){const id=f.body.toString().match(/<section class="view art" data-view="post" data-id="([a-f0-9-]{36})"[^>]*(?<! hidden)>/)?.[1];
  if(id&&!key.endsWith(id))put(key.replace(/[^/]+$/,id),`<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://zakhargarmash.com/${key.replace(/^en\//,'')}"><meta http-equiv="refresh" content="0;url=/${key}"></head><body><a href="/${key}">→</a></body></html>`,TYPES.html,'no-cache')}
 await page('/takoj-stranicy-net','404.html',[404]);
 for(const f of SCRIPTS)put(f,await(await get('/'+f)).text(),TYPES[f.split('.').pop()],'no-cache');
 for(const m of media){const r=await get(m);put(m.slice(1),Buffer.from(await r.arrayBuffer()),r.headers.get('content-type'),'public, max-age=86400')}
 for(const f of await readdir(path.join(root,'assets'))){const t=TYPES[f.split('.').pop().toLowerCase()];if(t)put('assets/'+f,await readFile(path.join(root,'assets',f)),t,'public, max-age=31536000, immutable')}
 // картинка есть на странице, но не в папке assets — берём её с сайта
 const need=new Set();for(const f of [...files.values()])if(f.type===TYPES.html)for(const m of f.body.toString().matchAll(/(?:="|&quot;)\/(assets\/[A-Za-z0-9._-]+)(?:"|&quot;)/g))if(!files.has(m[1]))need.add(m[1]);
 for(const k of need){const r=await get('/'+k,[200,404]);if(r.ok)put(k,Buffer.from(await r.arrayBuffer()),r.headers.get('content-type'),'public, max-age=31536000, immutable');else console.warn('Нет картинки: /'+k)}
 put('favicon.ico',await readFile(path.join(root,'favicon.ico')),TYPES.ico,'public, max-age=86400');
 for(const f of ['site-ru.webmanifest','site-en.webmanifest'])put(f,(await readFile(path.join(root,f),'utf8')).replace('/?lang=en','/en'),TYPES.webmanifest,'public, max-age=86400');
 put('robots.txt','User-agent: *\nAllow: /\nDisallow: /rest\nDisallow: /en/rest\n',TYPES.txt,'public, max-age=3600');
 return files;
}

// ---- Вход в Яндекс без ключей: GitHub выдаёт заданию подписанный пропуск, Яндекс меняет его на временный токен
// сервисного аккаунта. Яндекс верит только ветке main этого репозитория.
const SERVICE_ACCOUNT='ajennoj60at2gmjkm2sb'; // идентификатор сервисного аккаунта site-mirror, не секрет
async function yandexToken(){
 const {ACTIONS_ID_TOKEN_REQUEST_URL:u,ACTIONS_ID_TOKEN_REQUEST_TOKEN:t}=process.env;if(!u||!t)throw new Error('Заливка работает только из GitHub Actions');
 const g=await fetch(u,{headers:{Authorization:'Bearer '+t}});if(!g.ok)throw new Error('GitHub не выдал пропуск: '+g.status);
 const jwt=(await g.json()).value;
 const r=await fetch('https://auth.yandex.cloud/oauth/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:token-exchange',requested_token_type:'urn:ietf:params:oauth:token-type:access_token',audience:SERVICE_ACCOUNT,subject_token:jwt,subject_token_type:'urn:ietf:params:oauth:token-type:id_token'})});
 if(!r.ok)throw new Error('Яндекс не принял пропуск: '+r.status+' '+(await r.text()).slice(0,300)+'\nВ пропуске: '+JSON.parse(Buffer.from(jwt.split('.')[1],'base64url')).sub);return (await r.json()).access_token}
const md5=v=>createHash('md5').update(v).digest('hex'),enc=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());

// IndexNow: сообщаем Яндексу, какие страницы основного сайта изменились, чтобы он зашёл за ними сразу. Ключ не секрет, он лежит на сайте.
const INDEXNOW='7b2edd4055ca6970d7106c112f15a4f9';
async function tellSearch(keys){
 if(!keys.length)return;const host='zakhargarmash.com',urlList=keys.map(k=>k==='index.html'?'/':k==='en'?'/?lang=en':k.startsWith('en/')?k.slice(2)+'?lang=en':'/'+k).map(p=>'https://'+host+p);
 try{const r=await fetch('https://yandex.com/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key:INDEXNOW,keyLocation:`https://${host}/${INDEXNOW}.txt`,urlList}),signal:AbortSignal.timeout(30000)});console.log(`Яндексу сообщили о страницах: ${urlList.length}, ответ ${r.status} ${(await r.text()).slice(0,200)}`)}catch(e){console.warn('IndexNow не ответил: '+e.message)}}

async function push(files,bucket='ru.zakhargarmash.com'){
 const auth='Bearer '+await yandexToken();
 const call=async(method,key,{query,headers,body}={})=>{const r=await fetch('https://storage.yandexcloud.net/'+bucket+(key?'/'+key.split('/').map(enc).join('/'):'')+(query?'?'+new URLSearchParams(query):''),{method,headers:{...headers,Authorization:auth},body,signal:AbortSignal.timeout(120000)});const t=await r.text();if(!r.ok)throw new Error(`${method} ${key}: ${r.status} ${t.slice(0,300)}`);return t};
 const have=new Map();
 for(let token='';;){const x=await call('GET','',{query:{'list-type':'2',...(token?{'continuation-token':token}:{})}});
  for(const m of x.matchAll(/<Contents>[\s\S]*?<\/Contents>/g))have.set(m[0].match(/<Key>([^<]*)/)[1],m[0].match(/<ETag>(?:&quot;|&#34;|")?([a-f0-9]+)/i)?.[1]);
  token=x.match(/<NextContinuationToken>([^<]*)/)?.[1];if(!token)break}
 // сначала картинки и скрипты, потом страницы: страница никогда не ссылается на то, чего ещё нет
 let n=0;const fresh=[];for(const [key,f] of [...files].sort((a,b)=>(a[1].type===TYPES.html)-(b[1].type===TYPES.html))){
  const zip=/^(text\/|application\/json|image\/svg)/.test(f.type),body=zip?gzipSync(f.body,{level:9}):f.body;
  if(have.get(key)===md5(body))continue;
  await call('PUT',key,{body,headers:{'content-type':f.type,'cache-control':f.cache,...(zip?{'content-encoding':'gzip'}:{})}});n++;if(f.type===TYPES.html&&!/^(404\.html|(en\/)?rest|(en\/)?news\/[a-f0-9-]{36})$/.test(key))fresh.push(key)}
 // снятые с сайта страницы убираем и из копии; картинки не трогаем
 let d=0;for(const key of have.keys())if(!files.has(key)&&/^(en\/)?(projects|news|privacy|terms)\//.test(key)){await call('DELETE',key);d++}
 await tellSearch(fresh);
 console.log(`Копия обновлена: залито ${n}, убрано ${d}, без изменений ${files.size-n}.`);
}

if(import.meta.url.split('?')[0]===pathToFileURL(process.argv[1]||'').href){
 const [,,mode,dir='dist-ru']=process.argv;
 if(mode==='push'&&!SERVICE_ACCOUNT){console.log('Сервисный аккаунт ещё не указан, копию не трогаю.');process.exit()}
 const files=await collect(process.env.MIRROR_FROM||'https://zakhargarmash.com');
 if(mode==='push')await push(files);
 else{// в папке /projects и /projects/pier не ужились бы рядом, поэтому страницы кладём с окончанием .html
  for(const [key,f] of files){const p=path.join(dir,f.type===TYPES.html&&!key.endsWith('.html')?key+'.html':key);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,f.body)}
  console.log(`Собрано файлов: ${files.size}, ${Math.round([...files.values()].reduce((a,f)=>a+f.body.length,0)/1048576)} МБ → ${dir}`)}
}
