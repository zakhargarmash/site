// Сторож выкладки: ловит то, из-за чего Cloudflare молча отказывается публиковать сайт,
// и не даёт копиться мусору в assets/. Падает до слияния, а не на живом сайте.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>readFile(path.join(root,f),'utf8');
// файлы, которые попадают на сайт или задают его содержимое (cloudflare/prepare.mjs копирует их + assets/)
const CODE=['site-ru.webmanifest','site-en.webmanifest','v2.css','v2.js','v2-admin.css','v2-admin.js','oak.css','oak.js','viktor.css','viktor.js','guests.css','guests.js','zaperto.css','zaperto.js','server/v2.mjs','server/v2-icons.mjs','server/pages.mjs','server/content.mjs','server/start-content.mjs','server/api.mjs','cloudflare/worker.mjs'];
const migrations=async()=>(await readdir(path.join(root,'migrations'))).map(f=>'migrations/'+f);
const allCode=async()=>(await Promise.all([...CODE,...await migrations()].map(read))).join('\n');

test('_headers: не больше 100 правил — иначе Cloudflare отклоняет выкладку',async()=>{
  const rules=(await read('_headers')).split('\n').filter(l=>l.startsWith('/'));
  assert.ok(rules.length<=100,`правил ${rules.length}, лимит Cloudflare — 100`);
});

test('_headers: картинки кешируются одним правилом на папку, без правил на каждый файл',async()=>{
  const rules=(await read('_headers')).split('\n').filter(l=>l.startsWith('/'));
  assert.ok(rules.includes('/assets/*'),'нет общего правила /assets/*');
  assert.deepEqual(rules.filter(r=>r.startsWith('/assets/')&&r!=='/assets/*'),[],'правила для отдельных файлов не нужны');
});

test('assets: каждый файл меньше 25 МиБ — лимит Cloudflare на один файл',async()=>{
  for(const f of await readdir(path.join(root,'assets'))){
    const {size}=await stat(path.join(root,'assets',f));
    assert.ok(size<25*1024*1024,`${f}: ${(size/1048576).toFixed(1)} МиБ`);
  }
});

test('assets: нет файлов, на которые ничего не ссылается',async()=>{
  const code=await allCode();
  const unused=(await readdir(path.join(root,'assets'))).filter(f=>!code.includes(f));
  assert.deepEqual(unused,[],'лишние файлы в assets — удалите их или подключите');
});

test('assets: все упомянутые в коде картинки существуют',async()=>{
  const code=await allCode();
  const have=new Set(await readdir(path.join(root,'assets')));
  // первая запись базы (0003) упоминает картинки старого сайта: при чтении она целиком заменяется на start-content.mjs
  for(const f of ['profile-background-255cd2ea10.webm','profile-video-poster-c61ba73d8d.webp'])have.add(f);
  const refs=new Set([...code.matchAll(/assets\/([A-Za-z0-9._-]+\.(?:png|webp|gif|jpg|jpeg|svg|mp4|webm|woff2?|ico))/g)].map(m=>m[1]));
  assert.deepEqual([...refs].filter(f=>!have.has(f)),[],'ссылки на несуществующие файлы');
});

test('assets: новые файлы с хешем в имени — тогда вечный кеш безопасен',async()=>{
  // эти файлы без хеша уже лежат в базе сайта; новые так называть нельзя — замена застрянет в кеше на год
  const legacy=new Set(['again.png','coffee.png','done.png','guest.png','lock.png','next.png','phone.png','pier.png','profile-photo.webp','savings.png','slow.png','word.png']);
  const bad=(await readdir(path.join(root,'assets'))).filter(f=>!legacy.has(f)&&!/-[0-9a-f]{10}\.[a-z0-9]+$/.test(f));
  assert.deepEqual(bad,[],'добавьте в имя 10 знаков хеша содержимого: name-0123456789.png');
});
