import {handleApi} from '../server/api.mjs';
import {secure} from '../server/headers.mjs';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path.startsWith('/api/'))return secure(await handleApi(request,env));
 // Главная страница идёт через воркер, чтобы Логово могло показать её в предпросмотре
 return secure(await env.ASSETS.fetch(request),path==='/'||path==='/index.html'?env.LOGOVO_ORIGIN:undefined);
}};
