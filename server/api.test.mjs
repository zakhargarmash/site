import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase} from './database.mjs';
import {handleApi} from './api.mjs';
const origin='http://localhost:4173';
function fixture(){const DB=openDatabase(':memory:');let session='';const env={DB,ALLOW_LOCAL_SETUP:true,clientIP:'test'};return {DB,env,async call(path,method='GET',data,options={}){const headers={};if(method!=='GET')Object.assign(headers,{'Content-Type':'application/json','Origin':origin,'X-SPM-Request':'1'});if(session&&!options.anonymous)headers.Cookie=session;Object.assign(headers,options.headers);const response=await handleApi(new Request(origin+'/api'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data)}),env);if(response.headers.get('set-cookie'))session=response.headers.get('set-cookie').split(';')[0];return {status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')}}}}
const account={name:'test-owner',password:'temporary-test-password-123'};
test('setup, authentication, publication lifecycle and logout',async()=>{
 const f=fixture();try{
 assert.equal((await f.call('/session')).data.setupRequired,true);
 assert.equal((await f.call('/admin/content')).status,401);
 assert.equal((await f.call('/setup','POST',{...account,password:'short'})).status,400);
 assert.equal((await f.call('/setup','POST',account)).status,201);
 assert.equal((await f.call('/setup','POST',account)).status,409);
 assert.equal((await f.call('/login','POST',{...account,password:'incorrect'})).status,401);
 const login=await f.call('/login','POST',account);assert.equal(login.status,200);assert.match(login.cookie,/HttpOnly/);assert.match(login.cookie,/SameSite=Strict/);
 assert.equal((await f.call('/session')).data.authenticated,true);
 const created=await f.call('/admin/posts','POST',{title:'Draft',body:'<script>alert(1)</script>',status:'draft'});assert.equal(created.status,201);
 assert.equal((await f.call('/posts')).data.posts.length,0);
 assert.equal((await f.call('/admin/posts/'+created.data.id,'PATCH',{title:'Published',body:'Real text',status:'published'})).status,200);
 assert.equal((await f.call('/posts')).data.posts[0].title,'Published');
 assert.equal((await f.call('/admin/content','GET',undefined,{anonymous:true})).status,401);
 assert.equal((await f.call('/admin/posts/'+created.data.id,'PATCH',{title:'hijack',body:'x',status:'published'},{anonymous:true})).status,401);
 await f.call('/admin/posts/'+created.data.id,'PATCH',{title:'Hidden draft',body:'x',status:'draft'});assert.equal((await f.call('/posts')).data.posts.length,0);
 assert.equal((await f.call('/logout','POST',{})).status,200);assert.equal((await f.call('/session')).data.authenticated,false);
 }finally{f.DB.close()}
});
test('cross-origin requests and public setup lock',async()=>{
 const f=fixture();try{
 assert.equal((await f.call('/login','POST',account,{headers:{Origin:'https://foreign.example'}})).status,403);
 assert.equal((await f.call('/login','POST',account,{headers:{'X-SPM-Request':''}})).status,403);
 f.env.ALLOW_LOCAL_SETUP=false;assert.equal((await f.call('/setup','POST',account)).status,403);
 f.env.SETUP_KEY='test-only-key';assert.equal((await f.call('/setup','POST',{...account,setupKey:'wrong'})).status,403);
 assert.equal((await f.call('/setup','POST',{...account,setupKey:'test-only-key'})).status,201);
 }finally{f.DB.close()}
});
test('data persists across database connection restarts',async()=>{
 const {mkdtemp,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const dir=await mkdtemp(join(tmpdir(),'spm-db-'));const file=join(dir,'test.sqlite');
 let db=openDatabase(file);await db.prepare("INSERT INTO posts(id,title,body,status,created_at,updated_at) VALUES(?,?,?,?,?,?)").bind('persist-test','Saved','Body','published','2026-11-21','2026-11-21').run();db.close();db=openDatabase(file);try{assert.equal((await db.prepare('SELECT title FROM posts WHERE id=?').bind('persist-test').first()).title,'Saved')}finally{db.close();await rm(dir,{recursive:true,force:true})}
});
test('Логово управляет сайтом по закрытому ключу и только по нему',async()=>{
 const DB=openDatabase(':memory:');const token='a'.repeat(40);
 const call=(path,method='GET',data,auth)=>handleApi(new Request('https://site.test/api'+path,{method,headers:{...(data?{'Content-Type':'application/json'}:{}),...(auth?{Authorization:'Bearer '+auth}:{})},body:data?JSON.stringify(data):undefined}),{DB,LOGOVO_TOKEN:token,clientIP:'test'});
 try{
  assert.equal((await call('/admin/settings')).status,401);
  assert.equal((await call('/admin/settings','GET',undefined,'b'.repeat(40))).status,401);
  const settings=await call('/admin/settings','GET',undefined,token);assert.equal(settings.status,200);
  const {content}=await settings.json();
  // без заголовков источника: запрос идёт с сервера Логова
  const preview=await call('/admin/preview','POST',{content},token);assert.equal(preview.status,200);
  assert.ok(Array.isArray((await preview.json()).content.projects));
  assert.equal((await call('/admin/preview','POST',{content})).status,403);
 }finally{DB.close()}
});
test('без LOGOVO_TOKEN ключ не работает',async()=>{
 const DB=openDatabase(':memory:');
 try{const r=await handleApi(new Request('https://site.test/api/admin/settings',{headers:{Authorization:'Bearer '+'a'.repeat(40)}}),{DB,clientIP:'test'});assert.equal(r.status,401)}finally{DB.close()}
});
