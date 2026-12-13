export const securityHeaders={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'same-origin',
 'X-Frame-Options':'SAMEORIGIN',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
};
// framer — адрес Логова: только ему можно показывать сайт внутри себя для предпросмотра
export function secure(response,framer){const headers=new Headers(response.headers);for(const [key,value] of Object.entries(securityHeaders))headers.set(key,value);
 if(framer&&(/^https:\/\/[a-z0-9.-]+$/i.test(framer)||/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(framer))){headers.delete('X-Frame-Options');headers.set('Content-Security-Policy',securityHeaders['Content-Security-Policy'].replace("frame-ancestors 'self'",'frame-ancestors '+framer))}
 return new Response(response.body,{status:response.status,headers})}
