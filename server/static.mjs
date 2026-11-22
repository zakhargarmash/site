import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
const cache=new Map();
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.webm':'video/webm','.mp4':'video/mp4','.woff2':'font/woff2'};
export async function staticResponse(target,request){
 const info=await stat(target);let asset=cache.get(target);
 if(!asset||asset.stamp!==info.mtimeMs||asset.size!==info.size){const data=await readFile(target);const compress=/\.(html|css|js)$/.test(target)&&data.length>1024;asset={stamp:info.mtimeMs,size:info.size,data,gzip:compress?gzipSync(data):null,etag:'W/"'+createHash('sha256').update(data).digest('hex').slice(0,24)+'"'};cache.set(target,asset)}
 const immutable=/-[a-f0-9]{10}\.(png|webp|ico|webm|mp4|woff2)$/.test(target);
 const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':immutable?'public, max-age=31536000, immutable':'no-cache','ETag':asset.etag};
 if(asset.gzip)headers.Vary='Accept-Encoding';
 if(request.headers.get('if-none-match')?.split(',').map(s=>s.trim()).some(value=>value===asset.etag||value==='*'))return new Response(null,{status:304,headers});
 const gzip=asset.gzip&&/\bgzip\b(?!\s*;\s*q=0(?:\.0*)?(?:\s*,|$))/.test(request.headers.get('accept-encoding')||'');
 if(['.webm','.mp4'].includes(path.extname(target))){
  headers['Accept-Ranges']='bytes';
  const range=request.headers.get('range');
  if(range&&(!request.headers.has('if-range')||request.headers.get('if-range')===asset.etag)){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(match&&(match[1]||match[2])){
    const start=match[1]?Number(match[1]):Math.max(0,asset.data.length-Number(match[2]));
    const end=match[1]?(match[2]?Math.min(Number(match[2]),asset.data.length-1):asset.data.length-1):asset.data.length-1;
    if(start>end||start>=asset.data.length){headers['Content-Range']='bytes */'+asset.data.length;return new Response(null,{status:416,headers})}
    const chunk=asset.data.subarray(start,end+1);headers['Content-Range']=`bytes ${start}-${end}/${asset.data.length}`;headers['Content-Length']=String(chunk.length);
    return new Response(request.method==='HEAD'?null:chunk,{status:206,headers});
   }
  }
 }
 const data=gzip?asset.gzip:asset.data;if(gzip)headers['Content-Encoding']='gzip';headers['Content-Length']=String(data.length);
 return new Response(request.method==='HEAD'?null:data,{headers});
}
