import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {PAGE_PATHS,notFoundHtml} from '../server/pages.mjs';
import {prerender} from '../server/prerender.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const databaseId=process.argv[2];
if(!databaseId||! /^[a-f0-9-]{36}$/i.test(databaseId))throw new Error('Передайте настоящий database_id, полученный после создания D1.');
await mkdir(path.join(root,'dist'),{recursive:true});
for(const file of ['style.css','i18n.js','app.js','cms.js','cms-admin.js','v2.css','v2.js','v2-admin.css','v2-admin.js','_headers'])await cp(path.join(root,file),path.join(root,'dist',file));
// страница с готовым текстом: русская — index.html, английская — index-en.tpl (не .html, чтобы Cloudflare не переадресовывал адрес)
const source=await readFile(path.join(root,'index.html'),'utf8'),ru=await prerender(source,'ru');
await writeFile(path.join(root,'dist','index.html'),ru);await writeFile(path.join(root,'dist','index-en.tpl'),await prerender(source,'en'));
// неизвестный адрес: Cloudflare отдаёт 404.html с кодом 404, а сама страница показывает «Такой избы нет»
await writeFile(path.join(root,'dist','404.html'),notFoundHtml());
await cp(path.join(root,'assets'),path.join(root,'dist/assets'),{recursive:true});
const config={name:'zakhar',main:'cloudflare/worker.mjs',compatibility_date:'2026-11-21',workers_dev:true,routes:[{pattern:'zakhargarmash.com',custom_domain:true},{pattern:'www.zakhargarmash.com',custom_domain:true}],assets:{directory:'./dist',binding:'ASSETS',not_found_handling:'404-page',run_worker_first:['/api/*',...PAGE_PATHS]},d1_databases:[{binding:'DB',database_name:'shitpostmachine',database_id:databaseId,migrations_dir:'migrations'}],send_email:[{name:'FEEDBACK_MAIL'}]};
await writeFile(path.join(root,'wrangler.jsonc'),JSON.stringify(config,null,2)+'\n');
console.log('Подготовлены dist/ и wrangler.jsonc. Секреты и локальная база в dist не копируются.');
