// Посетителей из России отправляем на копию сайта: с Cloudflare к ним доходят только первые 16 КБ.
// Адрес копии. Пусто — переадресация выключена. Если копия сломается, очистить: все снова пойдут на основной сайт.
export const RU_MIRROR='https://ru.zakhargarmash.com';
const PAGES=/^\/(?:$|projects(?:\/|$)|news(?:\/|$)|privacy\/|terms\/)/;
// не страницы сайта: файлы, API, админка, содержимое экранов и старые адреса, которые воркер сам переводит на новые
const NOT_PAGE=/\.[a-z0-9]+$|^\/(?:api\/|assets\/|admin(?:\/|$)|rest$|v2(?:\/|$)|drawings$|profile$)/i;
export function toMirror(request,mirror=RU_MIRROR){
 if(!mirror||!['GET','HEAD'].includes(request.method)||request.cf?.country!=='RU')return null;
 const url=new URL(request.url);
 // поисковики видят основной сайт, картинки и админка остаются на Cloudflare
 if(url.hostname!=='zakhargarmash.com'||!(PAGES.test(url.pathname)||!NOT_PAGE.test(url.pathname.replace(/\/+$/,'')))||/bot|crawl|spider|preview/i.test(request.headers.get('user-agent')||''))return null;
 const p=url.pathname.replace(/\/+$/,'');
 return new Response(null,{status:302,headers:{Location:mirror+(url.searchParams.get('lang')==='en'?'/en'+p:p||'/'),'Cache-Control':'no-store'}});
}
