import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {staticResponse} from './static.mjs';
import {fileURLToPath} from 'node:url';
const file=name=>fileURLToPath(new URL('../'+name,import.meta.url));
test('logo MIME and immutable cache; conditional request avoids body',async()=>{
 const response=await staticResponse(file('assets/logo-love-80-53c31664e9.webp'),new Request('http://localhost/logo'));
 assert.equal(response.headers.get('content-type'),'image/webp');assert.match(response.headers.get('cache-control'),/immutable/);assert.equal((await response.arrayBuffer()).byteLength,2192);
 const cached=await staticResponse(file('assets/logo-love-80-53c31664e9.webp'),new Request('http://localhost/logo',{headers:{'If-None-Match':response.headers.get('etag')}}));assert.equal(cached.status,304);assert.equal((await cached.arrayBuffer()).byteLength,0);
});
test('text compression preserves content; HTML revalidates and HEAD sends no body',async()=>{
 const plain=await staticResponse(file('index.html'),new Request('http://localhost/'));
 const zipped=await staticResponse(file('index.html'),new Request('http://localhost/',{headers:{'Accept-Encoding':'gzip'}}));
 assert.equal(zipped.headers.get('content-encoding'),'gzip');const bytes=Buffer.from(await zipped.arrayBuffer());const original=Buffer.from(await plain.arrayBuffer());assert.equal(gunzipSync(bytes).toString(),original.toString());assert.ok(bytes.length<original.length);assert.equal(plain.headers.get('cache-control'),'no-cache');
 const head=await staticResponse(file('index.html'),new Request('http://localhost/',{method:'HEAD'}));assert.equal((await head.arrayBuffer()).byteLength,0);
 console.log('HTML bytes:',original.length,'gzip:',bytes.length);
});

