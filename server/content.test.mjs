import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase} from './database.mjs';
import {handleApi} from './api.mjs';
import {presenceAt} from './content.mjs';
test('content privacy, sampled variants, authenticated editing, conflicts, restore and media',async()=>{
 const DB=openDatabase(':memory:'),env={DB,ALLOW_LOCAL_SETUP:true};let cookie='';
 async function call(path,method='GET',data,anonymous=false){const headers={};if(method!=='GET')Object.assign(headers,{'content-type':'application/json',origin:'https://site.test','X-SPM-Request':'1'});if(cookie&&!anonymous)headers.cookie=cookie;const r=await handleApi(new Request('https://site.test/api'+path,{method,headers,body:data?JSON.stringify(data):undefined}),env);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {r,data:r.headers.get('content-type')?.startsWith('application/json')?await r.json():await r.arrayBuffer()}}
 try{
  assert.equal((await call('/admin/settings')).r.status,401);
  const account={name:'owner',password:'temporary-secure-password'};await call('/setup','POST',account);await call('/login','POST',account);
  const original=(await call('/admin/settings')).data,c=structuredClone(original.content),base=original.revision;
  c.profile.name='<script>safe text</script>';c.quotes=['SECRET_QUOTE_A','SECRET_QUOTE_B'];c.playing=['GAME_A','GAME_B'];c.achievementCount=2;
  c.friends.items=Array.from({length:15},(_,i)=>({name:'Friend '+i,state:'online',statuses:['A'+i,'B'+i,'C'+i]}));
  c.projects[1].visible=false;c.layout={enabled:true,columns:3,rowHeight:146,gap:12};c.projects[0].width=3;c.projects[0].height=204;
  const tooWide=structuredClone(c);tooWide.projects[0].width=4;assert.equal((await call("/admin/settings","PATCH",{revision:base,content:tooWide})).r.status,400);const tooTall=structuredClone(c);tooTall.projects[0].height=205;assert.equal((await call("/admin/settings","PATCH",{revision:base,content:tooTall})).r.status,400);
  assert.equal((await call('/admin/settings','PATCH',{revision:base,content:c},true)).r.status,401);
  const saved=await call('/admin/settings','PATCH',{revision:base,content:c});assert.equal(saved.data.revision,base+1);
  assert.equal((await call('/admin/settings','PATCH',{revision:base,content:c})).r.status,409);
  const observed=new Set();for(let i=0;i<12;i++){const publicResult=await call('/site', 'GET',undefined,true),p=publicResult.data.content;assert.equal(publicResult.r.headers.get('cache-control'),'no-store');assert.equal(p.friends.length,5);assert.equal(new Set(p.friends.map(f=>f.name)).size,5);assert.equal(p.achievements.length,2);assert.equal(p.quotes,undefined);assert.equal(p.friends[0].statuses,undefined);assert.equal(p.projects.length,c.projects.length-1);observed.add(JSON.stringify(p.friends))}assert.ok(observed.size>1);
  const invalid=structuredClone(c);invalid.profile.avatar='javascript:alert(1)';assert.equal((await call('/admin/settings','PATCH',{revision:base+1,content:invalid})).r.status,400);
  assert.equal((await call('/admin/settings','PATCH',{revision:base+1,restore:base})).data.revision,base+2);
  assert.equal((await call('/admin/settings')).data.content.profile.name,original.content.profile.name);
  assert.equal((await call('/admin/media','POST',{name:'bad.svg',mime:'image/svg+xml',data:'PHN2Zz4='})).r.status,400);
  const image=await call('/admin/media','POST',{name:'pixel.png',mime:'image/png',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII='});assert.equal(image.r.status,201);
  const file=await call('/media/'+image.data.id,'GET',undefined,true);assert.equal(file.r.status,200);assert.equal(file.r.headers.get('content-type'),'image/png');
 }finally{DB.close()}
});

test('status follows Moscow time of day',()=>{
 const at=h=>presenceAt('Очередь в МФЦ',new Date(Date.UTC(2026,10,22,(h-3+24)%24)));
 assert.equal(at(2).title,'Сейчас в сети');assert.equal(at(7).title,'Сейчас не в сети');assert.equal(at(11).title,'Сейчас не в сети');assert.equal(at(12).title,'Сейчас в игре');assert.ok(at(2).line.length>0);
 assert.equal(at(15).title,'Сейчас в игре');assert.equal(at(15).line,'Очередь в МФЦ');
});

test('custom night lines from the editor are used',()=>{
 const r=presenceAt('',new Date(Date.UTC(2026,10,22,23)),{night:['только эта строка']});
 assert.equal(r.title,'Сейчас в сети');assert.equal(r.line,'только эта строка');
});
