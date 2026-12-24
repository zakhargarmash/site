import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {PAGE_PATHS,notFoundHtml} from '../server/pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const databaseId=process.argv[2];
if(!databaseId||! /^[a-f0-9-]{36}$/i.test(databaseId))throw new Error('Передайте настоящий database_id, полученный после создания D1.');
await mkdir(path.join(root,'dist'),{recursive:true});
for(const file of ['v2.css','v2.js','oak.css','oak.js','viktor.css','viktor.js','guests.css','guests.js','zaperto.css','zaperto.js','v2-admin.css','v2-admin.js','favicon.ico','7b2edd4055ca6970d7106c112f15a4f9.txt','site-ru.webmanifest','site-en.webmanifest','_headers'])await cp(path.join(root,file),path.join(root,'dist',file));
// неизвестный адрес: Cloudflare отдаёт 404.html с кодом 404, а сама страница показывает «Такой избы нет»
await writeFile(path.join(root,'dist','404.html'),notFoundHtml());
await cp(path.join(root,'assets'),path.join(root,'dist/assets'),{recursive:true});
// стили и скрипты под именем с отпечатком: в /assets/ они хранятся в браузере год. Обычные имена остаются для уже открытых вкладок
const files={};
for(const f of ['v2.css','v2.js','oak.css','oak.js','viktor.css','viktor.js','guests.css','guests.js','zaperto.css','zaperto.js']){
 const data=await readFile(path.join(root,f)),[name,ext]=f.split('.'),out=`assets/${name}-${createHash('sha256').update(data).digest('hex').slice(0,10)}.${ext}`;
 await writeFile(path.join(root,'dist',out),data);files[f]='/'+out}
const config={define:{__SITE_FILES__:JSON.stringify(JSON.stringify(files))},name:'zakhar',main:'cloudflare/worker.mjs',compatibility_date:'2026-11-21',workers_dev:true,routes:[{pattern:'zakhargarmash.com',custom_domain:true},{pattern:'www.zakhargarmash.com',custom_domain:true}],assets:{directory:'./dist',binding:'ASSETS',not_found_handling:'404-page',run_worker_first:['/api/*',...PAGE_PATHS]},d1_databases:[{binding:'DB',database_name:'shitpostmachine',database_id:databaseId,migrations_dir:'migrations'}],send_email:[{name:'FEEDBACK_MAIL'}]};
await writeFile(path.join(root,'wrangler.jsonc'),JSON.stringify(config,null,2)+'\n');
console.log('Подготовлены dist/ и wrangler.jsonc. Секреты и локальная база в dist не копируются.');
