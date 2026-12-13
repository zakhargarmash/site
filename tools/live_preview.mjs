// Предпросмотр «как будет на домене»: новый код сервера и файлы из рабочей папки + настоящий контент живого сайта.
// Так проверки видят ровно то, что увидит посетитель после выкладки, а не демо-данные локальной базы.
// Запуск: node tools/live_preview.mjs <порт> <content-ru.json> [content-en.json]
//   content-*.json — то, что лежит в <script id="site-data"> живой страницы (его достаёт tools/audit_check.py)
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pageResponse,notFoundHtml} from '../server/pages.mjs';
import {prerender} from '../server/prerender.mjs';
import {staticResponse} from '../server/static.mjs';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [port,ruFile,enFile]=process.argv.slice(2);
const pub={ru:JSON.parse(await readFile(ruFile,'utf8')).content,en:JSON.parse(await readFile(enFile||ruFile,'utf8')).content};
// база-заглушка: отдаёт живой контент вместо локального; записей в «Вестях» нет
let latestPost=null,allPosts=[];try{allPosts=JSON.parse(await readFile('/tmp/live-api-posts.json','utf8')).posts||[];latestPost=allPosts[0]||null}catch{}
const fakeDb=lang=>({prepare:()=>({bind:()=>({first:async()=>({revision:1,body:JSON.stringify(pub[lang])}),all:async()=>({results:[]})}),all:async()=>({results:[]})})});

http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');const lang=url.searchParams.get('lang')==='en'?'en':'ru';
  let response=await pageResponse(url,fakeDb(lang),async l=>prerender(await readFile(path.join(root,'index.html'),'utf8'),l),{publicContent:l=>pub[l],latestPost,posts:allPosts});
  if(!response){
   const p=url.pathname;
   if(/^\/(style\.css|i18n\.js|app\.js|cms\.js|cms-admin\.js|v2\.css|v2\.js|v2-admin\.css|v2-admin\.js)$/.test(p)||/^\/assets\/[a-z0-9.-]+$/.test(p))response=await staticResponse(path.join(root,p),new Request(url,{method:req.method,headers:req.headers}));
   else if(p.startsWith('/api/')){
    // GET /api/comments и /api/posts — настоящие ответы домена, если audit_check их скачал; иначе пусто
    let body=JSON.stringify({posts:[],comments:[],items:[]});
    const m=/^\/api\/(comments|posts)$/.exec(p);
    if(m&&req.method==='GET'&&!url.search)try{body=await readFile(`/tmp/live-api-${m[1]}.json`,'utf8')}catch{}
    response=new Response(body,{status:200,headers:{'Content-Type':'application/json'}});
   }
   else response=new Response(notFoundHtml(),{status:404,headers:{'Content-Type':'text/html; charset=utf-8'}});
  }
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(String(e&&e.stack||e))}
}).listen(+port,'127.0.0.1',()=>console.log('live preview on',port));
