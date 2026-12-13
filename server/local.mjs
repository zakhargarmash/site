import http from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {handleApi} from './api.mjs';
import {openDatabase} from './database.mjs';
import {secure} from './headers.mjs';
import {staticResponse} from './static.mjs';
import {pageResponse,notFoundHtml} from './pages.mjs';
import {prerender} from './prerender.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const runtime=path.join(root,'.runtime');await mkdir(runtime,{recursive:true});
const env={DB:openDatabase(process.env.SPM_DB_PATH||path.join(runtime,'site.sqlite')),ALLOW_LOCAL_SETUP:true,LOGOVO_TOKEN:process.env.LOGOVO_TOKEN,LOGOVO_ORIGIN:process.env.LOGOVO_ORIGIN,WALL_PASSWORD:process.env.WALL_PASSWORD,FEEDBACK_TO:process.env.FEEDBACK_TO};
const port=Number(process.env.PORT||4173);

const server=http.createServer(async(req,res)=>{
 try{
 const hostname=req.headers.host;
 if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(hostname)){res.writeHead(403);res.end('Invalid host');return}
 const url=new URL(req.url,`http://${hostname}`);let response;
 if(url.pathname.startsWith('/api/')){
  const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>(url.pathname==='/api/admin/media'?750000:url.pathname==='/api/admin/settings'?128000:url.pathname.startsWith('/api/admin/posts')?64000:24000)){res.writeHead(413);res.end();return}chunks.push(chunk)}
  const headers=new Headers();for(const [k,v] of Object.entries(req.headers)){if(v)headers.set(k,Array.isArray(v)?v.join(','):v)}headers.delete('cf-connecting-ip');
  const request=new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
  response=await handleApi(request,{...env,clientIP:req.socket.remoteAddress});
 }else if(['GET','HEAD'].includes(req.method)&&(response=await pageResponse(url,env.DB,async lang=>prerender(await readFile(path.join(root,'index.html'),'utf8'),lang)))){
  /* страница сайта: /, /projects/…, /news/… */
 }else{
  const pathname=decodeURIComponent(url.pathname);
  const allowed=pathname==='/'||['/index.html','/style.css','/i18n.js','/app.js','/cms.js','/cms-admin.js','/v2.css','/v2.js','/v2-admin.css','/v2-admin.js'].includes(pathname)||/^\/assets\/[a-z0-9-]+\.(png|webp|jpg|ico|woff2|mp4)$/.test(pathname);
  if(!allowed||!['GET','HEAD'].includes(req.method))response=['GET','HEAD'].includes(req.method)&&!/\.[a-z0-9]+$/i.test(pathname)?new Response(notFoundHtml(),{status:404,headers:{'Content-Type':'text/html; charset=utf-8'}}):new Response('Не найдено',{status:404});
  else{const target=path.join(root,pathname==='/'?'index.html':pathname);response=await staticResponse(target,new Request(url,{method:req.method,headers:req.headers}))}
 }
 response=secure(response,response.headers.get('Content-Type')?.startsWith('text/html')?env.LOGOVO_ORIGIN:undefined);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(error){res.writeHead(error.code==='ENOENT'?404:500,{'Content-Type':'text/plain; charset=utf-8'});res.end(error.code==='ENOENT'?'Не найдено':'Ошибка сервера')}
});
server.listen(port,'127.0.0.1',()=>console.log(`Zakhar Garmash: http://127.0.0.1:${port}\nDatabase: .runtime/site.sqlite\nНастройте администратора через кнопку «Управление» на сайте.`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{env.DB.close();process.exit()}));
