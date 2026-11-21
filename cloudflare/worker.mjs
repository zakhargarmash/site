import {handleApi} from '../server/api.mjs';
import {secure} from '../server/headers.mjs';
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 return secure(path.startsWith('/api/')?await handleApi(request,env):await env.ASSETS.fetch(request));
}};
