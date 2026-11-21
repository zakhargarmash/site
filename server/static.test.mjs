import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {staticResponse} from './static.mjs';
import {fileURLToPath} from 'node:url';
const file=name=>fileURLToPath(new URL('../'+name,import.meta.url));
test('logo MIME and immutable cache; conditional request avoids body',async()=>{
 const response=await staticResponse(file('assets/logo-love-40-71d07b0452.webp'),new Request('http://localhost/logo'));
 assert.equal(response.headers.get('content-type'),'image/webp');assert.match(response.headers.get('cache-control'),/immutable/);assert.equal((await response.arrayBuffer()).byteLength,712);
 const cached=await staticResponse(file('assets/logo-love-40-71d07b0452.webp'),new Request('http://localhost/logo',{headers:{'If-None-Match':response.headers.get('etag')}}));assert.equal(cached.status,304);assert.equal((await cached.arrayBuffer()).byteLength,0);
});
test('text compression preserves content; HTML revalidates and HEAD sends no body',async()=>{
 const plain=await staticResponse(file('index.html'),new Request('http://localhost/'));
 const zipped=await staticResponse(file('index.html'),new Request('http://localhost/',{headers:{'Accept-Encoding':'gzip'}}));
 assert.equal(zipped.headers.get('content-encoding'),'gzip');const bytes=Buffer.from(await zipped.arrayBuffer());const original=Buffer.from(await plain.arrayBuffer());assert.equal(gunzipSync(bytes).toString(),original.toString());assert.ok(bytes.length<original.length);assert.equal(plain.headers.get('cache-control'),'no-cache');
 const head=await staticResponse(file('index.html'),new Request('http://localhost/',{method:'HEAD'}));assert.equal((await head.arrayBuffer()).byteLength,0);
 console.log('HTML bytes:',original.length,'gzip:',bytes.length);
});

test('video supports partial ranges, suffix ranges and invalid range responses',async()=>{
 const request=headers=>new Request('http://localhost/video',{headers});
 const first=await staticResponse(file('assets/profile-background-255cd2ea10.webm'),request({Range:'bytes=0-31'}));
 assert.equal(first.status,206);assert.equal(first.headers.get('content-type'),'video/webm');assert.equal(first.headers.get('accept-ranges'),'bytes');assert.equal((await first.arrayBuffer()).byteLength,32);
 const suffix=await staticResponse(file('assets/profile-background-255cd2ea10.webm'),request({Range:'bytes=-20'}));assert.equal(suffix.status,206);assert.equal((await suffix.arrayBuffer()).byteLength,20);
 const invalid=await staticResponse(file('assets/profile-background-255cd2ea10.webm'),request({Range:'bytes=99999999-'}));assert.equal(invalid.status,416);assert.match(invalid.headers.get('content-range'),/^bytes \*\//);
});
