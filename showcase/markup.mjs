import { products, seller } from './catalog.mjs';

const esc = (value) => String(value).replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const phone = /^62[1-9]\d{7,11}$/.test(seller.whatsapp) ? seller.whatsapp : '';
const pathIcons = {
  home:'<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  qurban:'<path d="M6 8 3 5v4l3 3m12-4 3-3v4l-3 3M6 10c0-2 3-4 6-4s6 2 6 4v5a6 6 0 0 1-12 0zM10 16h4m-5-4h.01m6 0h.01"/>',
  aqiqah:'<path d="M3 14h18m-16 0a7 7 0 0 1 14 0M12 5V3M5 18h14"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  arrow:'<path d="M5 12h13m-5-5 5 5-5 5"/>',
  moon:'<path d="M20.4 14a8.6 8.6 0 0 1-10.9-10.6A8.7 8.7 0 1 0 20.4 14Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathIcons[name]}</svg>`;
const nav = [
  ['home','/','Beranda'],
  ['qurban','/qurban','Qurban'],
  ['aqiqah','/aqiqah','Aqiqah'],
  ['info','/info','Info'],
];
const groups = {
  qurban:{ label:'Katalog hewan', title:'Qurban', intro:'Kenali pilihan hewan sebelum menanyakan ketersediaan.' },
  aqiqah:{ label:'Katalog paket', title:'Aqiqah', intro:'Siapkan tanggal dan jumlah tamu sebelum menanyakan paket.' },
};
const notice = phone
  ? 'Harga, stok, dan jadwal dikonfirmasi langsung oleh penjual.'
  : 'Harga, stok, dan pemesanan belum dibuka.';
function order(p) {
  const ask = p ? 'Assalamu’alaikum, saya ingin menanyakan harga, ketersediaan, dan jadwal untuk '+p.name+'.' : 'Assalamu’alaikum, saya ingin bertanya tentang pilihan qurban dan aqiqah di Qurbi.';
  return phone ? `<a class="primary" href="https://wa.me/${phone}?text=${encodeURIComponent(ask)}" target="_blank" rel="noopener noreferrer">Tanya via WhatsApp ${icon('arrow')}</a>` : '';
}
function menu(active,mobile) {
  return `<nav class="${mobile?'dock':'desktop-nav'}" aria-label="${mobile?'Navigasi ponsel':'Navigasi utama'}">${nav.map(([id,href,label])=>`<a href="${href}"${active===id?' aria-current="page"':''}>${mobile?`<span class="nav-icon">${icon(id)}</span>`:''}<span>${label}</span></a>`).join('')}</nav>`;
}
const photo = (p,detail=false) => `<div class="photo"><img src="/${p.id}.webp" width="850" height="423" alt="Ilustrasi foto AI ${p.type.toLowerCase()}" ${detail?'fetchpriority="high"':'loading="lazy"'}><span>Ilustrasi AI</span></div>`;
const card = (p) => `<a class="item" href="/${p.group}/${p.id}">${photo(p)}<div class="item-copy"><h2>${p.name}</h2><span>Lihat detail ${icon('arrow')}</span></div></a>`;
const home = () => `<section class="hero"><div class="hero-copy"><p class="eyebrow">Katalog qurban &amp; aqiqah</p><h1>Niat baik,<br>lebih dekat.</h1><p>Temukan pilihan hewan qurban dan paket aqiqah dalam satu tempat.</p></div><div class="sun" aria-hidden="true"></div><svg class="hills" viewBox="0 0 720 320" preserveAspectRatio="none" aria-hidden="true"><path d="M0 285C145 184 230 47 370 100c132 48 165 135 350 55v165H0Z" fill="var(--hill-back)"/><path d="M0 313c149-65 236 25 367-25s204-45 353-90v122H0Z" fill="var(--hill-front)"/></svg><img class="herd" src="/herd.webp" width="960" height="640" alt="" fetchpriority="high"></section>
<section id="katalog" class="choices" aria-labelledby="choice-title"><h2 id="choice-title">Mau lihat yang mana?</h2><div class="choice-grid">${Object.entries(groups).map(([id,g])=>`<a class="choice" href="/${id}"><span class="tile-icon ${id}">${icon(id)}</span><span><strong>${g.title}</strong><small>${g.label}</small></span>${icon('arrow')}</a>`).join('')}</div></section>
<p class="status">${icon('info')} <span>${notice}</span><a href="/info">Info</a></p>`;
const groupPage = (id) => `<section class="intro"><p class="eyebrow">${groups[id].label}</p><h1>${groups[id].title}</h1><p>${groups[id].intro}</p></section><div class="items">${products.filter(p=>p.group===id).map(card).join('')}</div><p class="status">${icon('info')} <span>${notice}</span><a href="/info">Info</a></p>`;
const product = (p) => `<article class="detail"><a class="return" href="/${p.group}">‹&nbsp; Kembali ke ${groups[p.group].title}</a>${photo(p,true)}<div class="detail-copy"><p class="eyebrow">${groups[p.group].title}</p><h1>${p.name}</h1><p>${p.lead}</p><details><summary>Yang perlu dikonfirmasi</summary><p>${p.questions}</p></details><p class="status">${icon('info')} <span>${notice}</span></p>${order(p)}</div></article>`;
const info = () => `<section class="intro"><p class="eyebrow">Qurbi</p><h1>Informasi</h1><p>Yang perlu diketahui sebelum memesan.</p></section>
<div class="info-list"><details open><summary>Ketersediaan dan harga</summary><p>${notice} ${seller.area? 'Wilayah layanan: '+esc(seller.area)+'.' : 'Wilayah layanan belum diumumkan.'}</p>${order()}</details><details><summary>Cara memesan</summary><p>${phone?'Pilih kategori, buka detail, lalu hubungi penjual melalui WhatsApp. Penjual akan mengonfirmasi harga, ketersediaan, dan jadwal.':'Katalog sudah bisa dilihat. Kontak penjual belum tersedia, jadi Qurbi belum bisa menerima pesanan.'} Qurbi tidak menerima pembayaran online.</p></details><details><summary>Tentang foto katalog</summary><p>Foto hewan adalah ilustrasi hasil AI, bukan foto stok. Minta foto hewan aktual kepada penjual sebelum menyepakati transaksi.</p></details></div>`;

export const pages = new Map([['/', ['home','Beranda',home()]], ...Object.keys(groups).map(id=>['/'+id,[id,groups[id].title,groupPage(id)]]), ...products.map(p=>['/'+p.group+'/'+p.id,[p.group,p.name,product(p)]]), ['/info',['info','Informasi',info()]]]);
export function render([active,title,body], crawlers=true) {
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="Katalog Qurbi untuk melihat pilihan hewan qurban dan paket aqiqah."><meta name="theme-color" content="#f7f4e7">${crawlers?'':'<meta name="robots" content="noindex, nofollow">'}<title>${title} | Qurbi</title><link rel="icon" href="/qubi.svg" type="image/svg+xml"><script src="/app.js"></script><link rel="stylesheet" href="/style.css"></head>
<body><a class="skip" href="#main">Lewati ke konten</a><header class="header"><div class="bar wrap"><a class="brand" href="/" aria-label="Qurbi, beranda"><img src="/qubi.svg" width="34" height="34" alt="">qurbi<span>.</span></a>${menu(active,false)}<span class="screen-title">${active==='home'?'':title}</span><button id="theme" class="theme" type="button" aria-label="Tema gelap" aria-pressed="false" hidden>${icon('moon')}${icon('sun')}</button></div></header>
<main id="main" class="wrap" tabindex="-1">${body}</main>
<footer class="footer wrap"><span>Qurbi · Katalog qurban &amp; aqiqah</span></footer>${menu(active,true)}
</body></html>`;
}
