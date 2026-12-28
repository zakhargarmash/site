import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase} from './database.mjs';
import {handleApi} from './api.mjs';
test('content privacy, authenticated editing, conflicts, restore and media',async()=>{
 const DB=openDatabase(':memory:'),env={DB,ALLOW_LOCAL_SETUP:true};let cookie='';
 async function call(path,method='GET',data,anonymous=false){const headers={};if(method!=='GET')Object.assign(headers,{'content-type':'application/json',origin:'https://site.test','X-SPM-Request':'1'});if(cookie&&!anonymous)headers.cookie=cookie;const r=await handleApi(new Request('https://site.test/api'+path,{method,headers,body:data?JSON.stringify(data):undefined}),env);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {r,data:r.headers.get('content-type')?.startsWith('application/json')?await r.json():await r.arrayBuffer()}}
 try{
  assert.equal((await call('/admin/settings')).r.status,401);
  const account={name:'owner',password:'temporary-secure-password'};await call('/setup','POST',account);await call('/login','POST',account);
  const original=(await call('/admin/settings')).data,c=structuredClone(original.content),base=original.revision;
  c.profile.name='<script>safe text</script>';c.projects[1].visible=false;c.friends={items:[]};c.projects[0].specs='старое поле';
  assert.equal((await call('/admin/settings','PATCH',{revision:base,content:c},true)).r.status,401);
  const saved=await call('/admin/settings','PATCH',{revision:base,content:c});assert.equal(saved.data.revision,base+1);
  assert.equal((await call('/admin/settings','PATCH',{revision:base,content:c})).r.status,409);
  const stored=(await call('/admin/settings')).data.content;assert.equal(stored.friends,undefined);assert.equal(stored.projects[0].specs,undefined);
  const pub=await call('/site','GET',undefined,true);assert.equal(pub.r.headers.get('cache-control'),'no-store');assert.equal(pub.data.content.projects.length,c.projects.length-1);assert.equal(pub.data.content.profile.name,c.profile.name);
  const invalid=structuredClone(c);invalid.profile.avatar='javascript:alert(1)';assert.equal((await call('/admin/settings','PATCH',{revision:base+1,content:invalid})).r.status,400);
  assert.equal((await call('/admin/settings','PATCH',{revision:base+1,restore:base})).r.status,409,'сохранение старого сайта вернуть нельзя');
  assert.equal((await call('/admin/settings','PATCH',{revision:base+1,restore:base+1})).data.revision,base+2);
  assert.equal((await call('/admin/settings')).data.content.profile.name,c.profile.name);
  assert.equal((await call('/admin/media','POST',{name:'bad.svg',mime:'image/svg+xml',data:'PHN2Zz4='})).r.status,400);
  const image=await call('/admin/media','POST',{name:'pixel.png',mime:'image/png',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII='});assert.equal(image.r.status,201);
  const file=await call('/media/'+image.data.id,'GET',undefined,true);assert.equal(file.r.status,200);assert.equal(file.r.headers.get('content-type'),'image/png');
 }finally{DB.close()}
});
