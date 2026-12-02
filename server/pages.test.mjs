// Адреса страниц без решётки: /, /projects/<проект>, /news/<запись> — и старые адреса, которые должны вести на новые
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageRoute,pageResponse,renderPage,PAGE_PATHS} from './pages.mjs';

const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const db=(projects=[],post=null)=>({prepare:sql=>({bind:()=>({first:async()=>sql.includes('site_content')?{revision:1,body:JSON.stringify({projects})}:post})})});
const get=(path,d=db(),host='https://zakhargarmash.com')=>pageResponse(new URL(host+path),d,async()=>html);

test('адреса страниц узнаются, лишнее — нет',()=>{
  assert.deepEqual(pageRoute('/'),{page:'profile'});
  assert.deepEqual(pageRoute('/projects'),{page:'projects'});
  assert.deepEqual(pageRoute('/projects/apps'),{page:'projects'});
  assert.deepEqual(pageRoute('/projects/pier'),{page:'app',slug:'pier'});
  assert.deepEqual(pageRoute('/news'),{page:'news'});
  assert.equal(pageRoute('/news/00000000-0000-0000-0000-000000000000').page,'post');
  assert.deepEqual(pageRoute('/profile'),{redirect:'/'});
  assert.deepEqual(pageRoute('/news/'),{redirect:'/news'});
  assert.equal(pageRoute('/foo'),null);
  assert.equal(pageRoute('/style.css'),null);
});

test('страница проекта: свой заголовок, описание, картинка превью и канонический адрес',async()=>{
  const r=await get('/projects/pier',db([{name:'Pier',description:'Лимиты на приложения',capsule:'assets/pier-capsule-4198fbad74.png',page:'prichal'}]));
  assert.equal(r.status,200);const t=await r.text();
  assert.match(t,/<title>Pier · Zakhar Garmash<\/title>/);
  assert.match(t,/og:description" content="Лимиты на приложения/);
  assert.match(t,/og:image" content="https:\/\/zakhargarmash\.com\/assets\/pier-capsule-4198fbad74\.png"/);
  assert.match(t,/rel="canonical" href="https:\/\/zakhargarmash\.com\/projects\/pier"/);
});

test('старое имя проекта ведёт на новое, неизвестный проект — в «Проекты»',async()=>{
  const d=db([{name:'Pier',page:'prichal'}]);
  let r=await get('/projects/prichal',d);assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'/projects/pier');
  r=await get('/projects/nosuch',d);assert.equal(r.status,302);assert.equal(r.headers.get('Location'),'/projects');
});

test('несуществующая запись — 404, но со страницей сайта',async()=>{
  const r=await get('/news/00000000-0000-0000-0000-000000000000');
  assert.equal(r.status,404);assert.match(await r.text(),/data-screen="notfound"/);
});

test('заголовок записи экранируется',()=>{
  const t=renderPage(html,{status:200,title:'<script>x</script>',description:'"'},'/news/x');
  assert.ok(!t.includes('<script>x</script>'));assert.match(t,/&lt;script&gt;/);
});

test('страница работает с любого адреса: <base href="/"> и политика base-uri это разрешает',async()=>{
  assert.match(html,/<base href="\/">/);
  const headers=await readFile(new URL('./headers.mjs',import.meta.url),'utf8');
  assert.match(headers,/base-uri 'self'/);
  assert.match(await readFile(new URL('../_headers',import.meta.url),'utf8'),/base-uri 'self'/);
});

test('ссылки разделов — обычные адреса, без решётки',()=>{
  for(const old of ['href="#profile"','href="#projects"','href="#news"','href="#blog"'])assert.ok(!html.includes(old),old);
});

test('воркер Cloudflare сам обрабатывает адреса страниц',async()=>{
  const prep=await readFile(new URL('../cloudflare/prepare.mjs',import.meta.url),'utf8');
  assert.match(prep,/run_worker_first:\['\/api\/\*',\.\.\.PAGE_PATHS\]/);
  for(const p of ['/','/projects','/projects/*','/news','/news/*'])assert.ok(PAGE_PATHS.includes(p),p);
});

test('старый адрес на workers.dev и www навсегда ведут на zakhargarmash.com, на ту же страницу',async()=>{
  for(const host of ['https://zakhar.garmash.workers.dev','https://www.zakhargarmash.com']){
    const r=await get('/projects/pier?lang=en',db(),host);
    assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'https://zakhargarmash.com/projects/pier?lang=en');
  }
  assert.equal((await get('/news')).status,200);
});

test('robots.txt и карта сайта: все проекты и только опубликованные вести, на своём домене',async()=>{
  const d={prepare:sql=>({bind:()=>({first:async()=>({revision:1,body:JSON.stringify({projects:[{name:'Pier',page:'prichal'},{name:'Plait'}]})})}),
    all:async()=>({results:sql.includes("status='published'")?[{id:'11111111-1111-1111-1111-111111111111',updated_at:'2026-11-30T10:00:00.000Z'}]:[]})})};
  const r=await get('/robots.txt',d);assert.equal(r.status,200);
  const robots=await r.text();assert.match(robots,/Sitemap: https:\/\/zakhargarmash\.com\/sitemap\.xml/);assert.match(robots,/Disallow: \/api\//);
  const m=await get('/sitemap.xml',d);assert.equal(m.status,200);assert.match(m.headers.get('Content-Type'),/xml/);
  const xml=await m.text();
  for(const p of ['/','/projects','/news','/projects/pier','/projects/plait','/news/11111111-1111-1111-1111-111111111111'])assert.ok(xml.includes('<loc>https://zakhargarmash.com'+p+'</loc>'),p);
  assert.match(xml,/<lastmod>2026-11-30<\/lastmod>/);assert.match(xml,/hreflang="en" href="https:\/\/zakhargarmash\.com\/projects\/pier\?lang=en"/);
  assert.equal((await get('/sitemap.xml',d,'https://zakhar.garmash.workers.dev')).status,301);
  assert.ok(PAGE_PATHS.includes('/sitemap.xml')&&PAGE_PATHS.includes('/robots.txt'));
});

test('нужный экран открыт уже в самой странице — без прыжка с профиля',async()=>{
  const t=await (await get('/news')).text();
  assert.match(t,/<div data-screen="profile" hidden>/);assert.match(t,/<section data-screen="blog" class="page-screen">/);assert.match(t,/<body class="inner-page screen-blog">/);
  const pr=await (await get('/projects')).text();assert.match(pr,/<section data-screen="projects" class="page-screen">/);assert.match(pr,/screen-catalog/);
  const home=await (await get('/')).text();assert.match(home,/<div data-screen="profile">/);assert.match(home,/<body>/);
});
