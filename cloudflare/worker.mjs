import {handleApi} from '../server/api.mjs';
import {secure} from '../server/headers.mjs';
import {toMirror} from '../server/mirror.mjs';
import {pageResponse} from '../server/pages.mjs';
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;
 const ru=toMirror(request);if(ru)return ru;
 if(path.startsWith('/api/'))return secure(await handleApi(request,env));
 // Страницы (/, /projects/…, /news/…) идут через воркер: свой заголовок и превью у каждой, и Логово может показать их в предпросмотре
 const page=await pageResponse(url,env.DB);
 if(page)return secure(page,env.LOGOVO_ORIGIN);
 return secure(await env.ASSETS.fetch(request));
}};
