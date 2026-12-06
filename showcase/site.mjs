import { html } from './markup.mjs';
import { style } from './style.mjs';
import { client } from './client.mjs';
import { mascot, logo } from './assets.mjs';
import { animalPhotos } from './animal-assets.mjs';
const routes = new Map([
  ['/', ['text/html; charset=utf-8', html]],
  ['/style.css',['text/css; charset=utf-8',style]],
  ['/app.js',['text/javascript; charset=utf-8',client]],
  ['/herd.webp',['image/webp',Uint8Array.from(atob(mascot),c=>c.charCodeAt(0))]],
  ['/qubi.svg',['image/svg+xml',logo]],
  ...Object.entries(animalPhotos).map(([name, data])=>['/'+name+'.webp',['image/webp',Uint8Array.from(atob(data),c=>c.charCodeAt(0))]]),
]);
export default { fetch(request) {
  const item = routes.get(new URL(request.url).pathname);
  const headers = new Headers({
    'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
    'Cache-Control':'no-cache',
  });
  if (!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response('Method not allowed',{status:405,headers});}
  if(!item)return new Response(request.method === 'HEAD' ? null : 'Halaman tidak ditemukan.',{status:404,headers});
  headers.set('Content-Type',item[0]);
  return new Response(request.method==='HEAD'?null:item[1],{headers});
}};
