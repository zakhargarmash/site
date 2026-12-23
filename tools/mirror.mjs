// Копия сайта для России: готовые страницы и файлы в Яндекс Object Storage (ru.zakhargarmash.com).
// Зачем: российские провайдеры пропускают с Cloudflare только первые 16 КБ, а с Яндекса файлы идут целиком.
//   node tools/mirror.mjs build dist-ru   — собрать копию в папку
//   node tools/mirror.mjs push dist-ru    — собрать и залить изменившееся (нужны YC_KEY_ID и YC_SECRET)
// Адрес на Яндексе = имя файла: /projects/pier лежит под именем projects/pier. Английские страницы — в /en/…
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash,createHmac} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const TYPES={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',txt:'text/plain; charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif',woff2:'font/woff2',mp4:'video/mp4',webm:'video/webm',ico:'image/x-icon'};
const SCRIPTS=['v2.css','v2.js','oak.css','oak.js','viktor.css','viktor.js','guests.css','guests.js','zaperto.css','zaperto.js'];

// страница Cloudflare → страница копии: /адрес?lang=en становится /en/адрес
export const mirrorHtml=h=>h.replace(/<html /,'<html data-mirror ').replace(/="(\/[^"?#]*)\?lang=en/g,(_,p)=>'="/en'+(p==='/'?'':p));

export async function collect(from){
 const get=async(p,codes=[200])=>{for(let i=0;;i++){try{const r=await fetch(from+p,{headers:{'User-Agent':'zakhargarmash-mirror'},redirect:'manual',signal:AbortSignal.timeout(30000)});if(!codes.includes(r.status))throw new Error(p+': ответ '+r.status);return r}catch(e){if(i>=2)throw e;await new Promise(ok=>setTimeout(ok,2000))}}};
 const files=new Map(),media=new Set();
 const put=(key,body,type,cache)=>files.set(key,{body:Buffer.from(body),type,cache});
 const pages=[...(await(await get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 if(!pages.includes('/')||pages.length<4)throw new Error('Карта сайта подозрительно пустая, копию не трогаю');
 const page=async(p,key,codes)=>{const h=mirrorHtml(await(await get(p,codes)).text());for(const m of h.matchAll(/\/api\/media\/[A-Za-z0-9._-]+/g))media.add(m[0]);put(key,h,TYPES.html,'no-cache')};
 for(const p of pages){await page(p,p==='/'?'index.html':p.slice(1));await page(p+'?lang=en','en'+(p==='/'?'':p))}
 await page('/takoj-stranicy-net','404.html',[404]);
 for(const f of SCRIPTS)put(f,await(await get('/'+f)).text(),TYPES[f.split('.').pop()],'no-cache');
 for(const m of media){const r=await get(m);put(m.slice(1),Buffer.from(await r.arrayBuffer()),r.headers.get('content-type'),'public, max-age=86400')}
 for(const f of await readdir(path.join(root,'assets'))){const t=TYPES[f.split('.').pop().toLowerCase()];if(t)put('assets/'+f,await readFile(path.join(root,'assets',f)),t,'public, max-age=31536000, immutable')}
 // картинка есть на странице, но не в папке assets — берём её с сайта
 const need=new Set();for(const f of [...files.values()])if(f.type===TYPES.html)for(const m of f.body.toString().matchAll(/="\/(assets\/[A-Za-z0-9._-]+)"/g))if(!files.has(m[1]))need.add(m[1]);
 for(const k of need){const r=await get('/'+k,[200,404]);if(r.ok)put(k,Buffer.from(await r.arrayBuffer()),r.headers.get('content-type'),'public, max-age=31536000, immutable');else console.warn('Нет картинки: /'+k)}
 put('robots.txt','User-agent: *\nAllow: /\n',TYPES.txt,'public, max-age=3600');
 return files;
}

// ---- Яндекс Object Storage говорит на языке S3: подпись запроса AWS Signature V4
const sha=v=>createHash('sha256').update(v).digest('hex'),hm=(k,v)=>createHmac('sha256',k).update(v).digest();
const enc=s=>encodeURIComponent(s).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
export function sign({method,host,key='',query={},headers={},body='',id,secret,region='ru-central1',date=new Date()}){
 const stamp=date.toISOString().replace(/[-:]|\.\d{3}/g,''),day=stamp.slice(0,8),hash=sha(body);
 const h=Object.fromEntries(Object.entries({...headers,host,'x-amz-content-sha256':hash,'x-amz-date':stamp}).map(([k,v])=>[k.toLowerCase(),String(v).trim()])),names=Object.keys(h).sort();
 const uri='/'+key.split('/').map(enc).join('/'),qs=Object.keys(query).sort().map(k=>enc(k)+'='+enc(query[k])).join('&');
 const canon=[method,uri,qs,...names.map(n=>n+':'+h[n]),'',names.join(';'),hash].join('\n'),scope=`${day}/${region}/s3/aws4_request`;
 const k=['s3','aws4_request'].reduce((a,v)=>hm(a,v),hm(hm('AWS4'+secret,day),region));
 h.authorization=`AWS4-HMAC-SHA256 Credential=${id}/${scope}, SignedHeaders=${names.join(';')}, Signature=${createHmac('sha256',k).update(['AWS4-HMAC-SHA256',stamp,scope,sha(canon)].join('\n')).digest('hex')}`;
 delete h.host;return {url:`https://${host}${uri}${qs?'?'+qs:''}`,headers:h};
}

async function push(files,{id,secret,bucket}){
 const host='storage.yandexcloud.net';
 const call=async(method,key,o={})=>{const s=sign({method,host,key:bucket+(key?'/'+key:''),id,secret,...o});const r=await fetch(s.url,{method,headers:s.headers,body:o.body,signal:AbortSignal.timeout(120000)});const t=await r.text();if(!r.ok)throw new Error(`${method} ${key}: ${r.status} ${t.slice(0,300)}`);return t};
 const have=new Map();
 for(let token='';;){const x=await call('GET','',{query:{'list-type':'2',...(token?{'continuation-token':token}:{})}});
  for(const m of x.matchAll(/<Contents>[\s\S]*?<\/Contents>/g))have.set(m[0].match(/<Key>([^<]*)/)[1],m[0].match(/<ETag>(?:&quot;|&#34;|")?([a-f0-9]+)/i)?.[1]);
  token=x.match(/<NextContinuationToken>([^<]*)/)?.[1];if(!token)break}
 // сначала картинки и скрипты, потом страницы: страница никогда не ссылается на то, чего ещё нет
 let n=0;for(const [key,f] of [...files].sort((a,b)=>(a[1].type===TYPES.html)-(b[1].type===TYPES.html))){
  const zip=/^(text\/|application\/json|image\/svg)/.test(f.type),body=zip?gzipSync(f.body,{level:9}):f.body;
  if(have.get(key)===createHash('md5').update(body).digest('hex'))continue;
  await call('PUT',key,{body,headers:{'content-type':f.type,'cache-control':f.cache,...(zip?{'content-encoding':'gzip'}:{})}});n++}
 // снятые с сайта страницы убираем и из копии; картинки не трогаем
 let d=0;for(const key of have.keys())if(!files.has(key)&&/^(en\/)?(projects|news|privacy|terms)\//.test(key)){await call('DELETE',key);d++}
 console.log(`Копия обновлена: залито ${n}, убрано ${d}, без изменений ${files.size-n}.`);
}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [,,mode,dir='dist-ru']=process.argv,files=await collect(process.env.MIRROR_FROM||'https://zakhargarmash.com');
 if(mode==='push'){const {YC_KEY_ID:id,YC_SECRET:secret,YC_BUCKET:bucket='ru.zakhargarmash.com'}=process.env;if(!id||!secret)throw new Error('Нет ключей YC_KEY_ID и YC_SECRET');await push(files,{id,secret,bucket})}
 else{// в папке /projects и /projects/pier не ужились бы рядом, поэтому страницы кладём с окончанием .html
  for(const [key,f] of files){const p=path.join(dir,f.type===TYPES.html&&!key.endsWith('.html')?key+'.html':key);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,f.body)}
  console.log(`Собрано файлов: ${files.size}, ${Math.round([...files.values()].reduce((a,f)=>a+f.body.length,0)/1048576)} МБ → ${dir}`)}
}
