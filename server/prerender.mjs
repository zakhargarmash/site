// Готовый текст страницы ещё до скрипта (только Node: сборка в cloudflare/prepare.mjs и локальный сервер).
// index.html написан обычными русскими словами, а i18n.js в браузере переводит подписи на старорусский или английский.
// Раньше браузер сначала рисовал исходные слова, потом подменял — мелькала «старая» версия, а поисковики видели только её.
// Здесь тот же перевод из i18n.js применяется к HTML заранее: index.html → русская версия, index.en → английская.
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const noop=()=>{};
async function loadTr(root,lang){
 const src=await readFile(new URL('i18n.js',root),'utf8');
 const el={setAttribute:noop,getAttribute:()=>null,classList:{add:noop,remove:noop,toggle:noop},style:{}};
 const ctx={location:{search:'?lang='+lang,href:'https://zakhargarmash.com/?lang='+lang},localStorage:{getItem:()=>null,setItem:noop},
  navigator:{language:lang,languages:[lang]},URLSearchParams,console,
  document:{documentElement:{...el,lang:'ru',dataset:{}},readyState:'loading',addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],createTreeWalker:()=>({nextNode:()=>false}),body:el},
  addEventListener:noop,setTimeout:noop,requestAnimationFrame:noop,NodeFilter:{SHOW_TEXT:4},MutationObserver:class{observe(){}}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(src+'\n;globalThis.__tr=tr;',ctx);
 return ctx.__tr;
}

// Переводит текст между тегами и подписи (placeholder, aria-label, alt, title). Не трогает скрипты, стили,
// окно управления сайтом и всё, что помечено data-no-i18n — как translateTree в браузере
const VOID=new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
export async function prerender(html,lang,root=new URL('../',import.meta.url)){
 const tr=await loadTr(root,lang);
 // разбор по тегам: глубина внутри data-no-i18n, скриптов, стилей и окна управления — там ничего не переводим
 const out=[];let skip=0;const stack=[];
 const re=/<!--[\s\S]*?-->|<![^>]*>|<(script|style)\b[\s\S]*?<\/\1>|<\/?([a-zA-Z][\w-]*)\b[^>]*>|[^<]+/g;let m;
 while((m=re.exec(html))){
  const tok=m[0];
  if(tok.startsWith('<!')||m[1]){out.push(tok);continue}
  if(m[2]){
   const name=m[2].toLowerCase();
   if(tok.startsWith('</')){const top=stack.pop();if(top&&top.skip)skip--;out.push(tok);continue}
   const self=VOID.has(name)||tok.endsWith('/>');
   const mark=/\sdata-no-i18n\b/.test(tok)||/\sid="admin-dialog"/.test(tok);
   let t=tok;
   if(!skip&&!mark)t=tok.replace(/ (placeholder|aria-label|alt|title)="([^"]+)"/g,(x,a,v)=>' '+a+'="'+String(tr(v)).replace(/"/g,'&quot;')+'"');
   if(!self){stack.push({name,skip:mark});if(mark)skip++}
   out.push(t);continue}
  out.push(!skip&&/\S/.test(tok)?tr(tok):tok);
 }
 html=out.join('');
 // имя в шапке: по-русски в русской версии (в браузере его ставит i18n.js)
 if(lang!=='en')html=html.replace(/(<span class="topbar-name">)Zakhar Garmash(<)/,'$1Захар Гармаш$2');
 if(lang==='en')html=html.replace('<button type="button" class="lang-switch" aria-label="EN — read in English">EN','<button type="button" class="lang-switch" aria-label="RU — читать на русском">RU');
 // язык, на котором собрана страница: i18n.js сверяет его с выбором посетителя
 html=html.replace('<html lang="ru"','<html lang="'+lang+'" data-built="'+lang+'"');
 return html;
}
