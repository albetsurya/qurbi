import { pages, render } from './markup.mjs';
import { style } from './style.mjs';
import { client } from './client.mjs';
import { mascot, logo } from './assets.mjs';
import { newPhotos } from './catalog-photos.mjs';
import { foodPhotos } from './food-photos.mjs';
import { animalPhotos } from './animal-assets.mjs';
import boerPhoto from './kambing-boer-photo.mjs';
import baliPhoto from './sapi-bali-photo.mjs';
import { livestockPhotoV3 } from './livestock-photo-v3.mjs';
const routes = new Map([
  ['/style.css',['text/css; charset=utf-8',style]],
  ['/app.js',['text/javascript; charset=utf-8',client]],
  ['/herd.webp',['image/webp',Uint8Array.from(atob(mascot),c=>c.charCodeAt(0))]],
  ['/qubi.svg',['image/svg+xml',logo]],
  ...Object.entries({...animalPhotos,...newPhotos,...foodPhotos,...livestockPhotoV3,'kambing-boer':boerPhoto,'sapi-bali':baliPhoto}).map(([name, data])=>['/'+name+'.webp',['image/webp',Uint8Array.from(atob(data),c=>c.charCodeAt(0))]]),
]);
const redirects = new Map([["/qurban","/catalog"],["/aqiqah","/services/aqiqah"],["/qurban/domba","/catalog"],["/qurban/sapi","/catalog"],["/aqiqah/kambing","/services/aqiqah/aqiqah-masakan"],["/qurban/kambing-kacang","/catalog/kambing-kacang"],["/qurban/kambing-jawa","/catalog/kambing-jawa"],["/qurban/kambing-pe","/catalog/kambing-pe"],["/qurban/kambing-pe-besar","/catalog/kambing-pe-besar"],["/qurban/sapi-lokal","/catalog/sapi-lokal"],["/qurban/sapi-po","/catalog/sapi-po"],["/qurban/sapi-simental","/catalog/sapi-simental"],["/aqiqah/aqiqah-masakan","/services/aqiqah/aqiqah-masakan"],["/aqiqah/aqiqah-nasi-kotak","/services/aqiqah/aqiqah-nasi-kotak"],["/aqiqah/aqiqah-keluarga","/services/aqiqah/aqiqah-keluarga"]]);
export default { fetch(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (['GET','HEAD'].includes(request.method) && redirects.has(path)) return new Response(null,{status:308,headers:{Location:redirects.get(path)}});
  const page = pages.get(path);
  const production = url.hostname === 'qurbi.askstudio.web.id';
  const item = page ? ['text/html; charset=utf-8', render(page,production)] : routes.get(path);
  const headers = new Headers({
    'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
    'Cache-Control':'no-cache',
  });
  if (!production) headers.set('X-Robots-Tag','noindex, nofollow');
  if (!['GET','HEAD'].includes(request.method)){headers.set('Allow','GET, HEAD');return new Response('Method not allowed',{status:405,headers});}
  if(!item)return new Response(request.method === 'HEAD' ? null : 'Halaman tidak ditemukan.',{status:404,headers});
  headers.set('Content-Type',item[0]);
  return new Response(request.method==='HEAD'?null:item[1],{headers});
}};
