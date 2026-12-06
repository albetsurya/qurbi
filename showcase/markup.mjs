import { products } from './catalog.mjs';

const pathIcons = {
  home:'<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  qurban:'<path d="M6 8 3 5v4l3 3m12-4 3-3v4l-3 3M6 10c0-2 3-4 6-4s6 2 6 4v5a6 6 0 0 1-12 0zM10 16h4m-5-4h.01m6 0h.01"/>',
  aqiqah:'<path d="M3 14h18m-16 0a7 7 0 0 1 14 0M12 5V3M5 18h14"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  phone:'<path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-1 2a13 13 0 0 1-8-8l2-1z"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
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
const rupiah = price => 'Rp'+new Intl.NumberFormat('id-ID').format(price);
const disclaimer = 'Harga dan spesifikasi contoh. Tidak menerima pesanan sungguhan.';
const contact = () => `<a class="primary contact-btn" href="/info#contact-demo" data-contact>${icon('phone')} Tanya via WhatsApp</a>`;
const chat = () => `<dialog class="chat-dialog" aria-labelledby="chat-title"><div class="chat-inner"><button class="dialog-x" type="button" data-close aria-label="Tutup">×</button><span class="contact-icon">${icon('phone')}</span><h2 id="chat-title">Kontak WhatsApp contoh</h2><p>Nomor WhatsApp di katalog ini hanya contoh dan tidak ditampilkan. Tidak ada chat, pesanan, atau pembayaran yang dikirim.</p><button class="primary" type="button" data-close>Oke, mengerti</button></div></dialog>`;
function menu(active,mobile) {
  return `<nav class="${mobile?'dock':'desktop-nav'}" aria-label="${mobile?'Navigasi ponsel':'Navigasi utama'}">${nav.map(([id,href,label])=>`<a href="${href}"${active===id?' aria-current="page"':''}>${mobile?`<span class="nav-icon">${icon(id)}</span>`:''}<span>${label}</span></a>`).join('')}</nav>`;
}
const photo = (p,detail=false) => `<div class="photo"><img src="/${p.image}.webp" width="384" height="512" alt="${p.type} di padang rumput" ${detail?'fetchpriority="high"':'loading="lazy"'}> </div>`;
const card = p => `<a class="item" href="/${p.group}/${p.id}" data-kind="${p.type.toLowerCase()}">${photo(p)}<div class="item-copy"><p class="item-measure">${p.measure}</p><h2>${p.name}</h2><p class="card-price">${rupiah(p.price)} <span>${p.group==='aqiqah'?'/ paket':'/ ekor'}</span></p><span>Lihat detail ${icon('arrow')}</span></div></a>`;
const home = () => `<section class="hero"><div class="hero-copy"><p class="eyebrow">Katalog qurban &amp; aqiqah</p><p class="tagline">Niat baik,<br>lebih dekat.</p><p>Temukan pilihan hewan qurban dan paket aqiqah dalam satu tempat.</p></div><div class="sun" aria-hidden="true"></div><svg class="hills" viewBox="0 0 720 320" preserveAspectRatio="none" aria-hidden="true"><path d="M0 285C145 184 230 47 370 100c132 48 165 135 350 55v165H0Z" fill="var(--hill-back)"/><path d="M0 313c149-65 236 25 367-25s204-45 353-90v122H0Z" fill="var(--hill-front)"/></svg><img class="herd" src="/herd.webp" width="960" height="640" alt="" fetchpriority="high"></section>
<section id="katalog" class="choices" aria-labelledby="choice-title"><h2 id="choice-title">Mau lihat yang mana?</h2><div class="choice-grid">${Object.entries(groups).map(([id,g])=>`<a class="choice" href="/${id}"><span class="tile-icon ${id}">${icon(id)}</span><span><strong>${g.title}</strong><small>${products.filter(p=>p.group===id).length} pilihan</small></span>${icon('arrow')}</a>`).join('')}</div></section>
<a class="guide" href="/info"><span class="tile-icon">${icon('info')}</span><span><strong>Panduan pemesanan</strong><small>Harga, ketersediaan, dan kontak penjual</small></span>${icon('arrow')}</a>`;
const groupPage = id => {
  const picks = products.filter(p=>p.group===id);
  return `<section class="catalog" aria-label="${groups[id].label}"><div class="section-bar"><p class="eyebrow">${groups[id].label}</p><span class="count" id="catalog-count" role="status">${picks.length} pilihan</span></div><p class="lead">${groups[id].intro}</p><p class="market-note">Harga contoh · Pemesanan tidak aktif</p>${id==='qurban'?'<div class="filters" role="group" aria-label="Jenis hewan" hidden><button type="button" data-filter="all" aria-pressed="true">Semua</button><button type="button" data-filter="kambing" aria-pressed="false">Kambing</button><button type="button" data-filter="sapi" aria-pressed="false">Sapi</button></div>':''}<div class="items">${picks.map(card).join('')}</div></section>`;
};
const product = p => `<article class="detail"><a class="return" href="/${p.group}">‹&nbsp; Kembali ke ${groups[p.group].title}</a>${photo(p,true)}<div class="detail-copy"><p class="eyebrow">${groups[p.group].label}</p><p class="product-price">${rupiah(p.price)} <span>${p.group==='aqiqah'?'/ paket':'/ ekor'}</span></p><p class="lead">${p.lead}</p><ul class="spec-list"><li>${icon('check')}<span>Jenis</span><strong>${p.type}</strong></li><li>${icon('info')}<span>${p.group==='aqiqah'?'Isi paket contoh':'Bobot acuan'}</span><strong>${p.measure}</strong></li></ul><details><summary>Yang perlu dikonfirmasi</summary><p>${p.questions}</p></details><div class="product-action">${contact()}<small>Harga contoh. Foto bukan stok aktual.</small></div></div></article>`;
const steps = [
  ['Pilih hewan atau paket','Bandingkan bobot atau jumlah sajian dan harga di katalog.'],
  ['Konsultasikan kebutuhan','Siapkan pilihan produk, tanggal, dan area pengiriman sebelum menghubungi admin.'],
  ['Periksa rincian pesanan','Pada toko sungguhan, pastikan stok, total biaya, dan jadwal sebelum menyepakati pesanan.'],
  ['Terima sesuai jadwal','Pilih pengambilan atau pengantaran. Cocokkan hewan atau jumlah sajian saat diterima.'],
];
const info = () => `<section class="info-layout" aria-label="Panduan dan kontak"><p class="eyebrow">Dari memilih sampai menerima</p><h2 class="timeline-title">Cara pemesanan</h2><ol class="timeline">${steps.map(([title,body],i)=>`<li><span class="step-num" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><div><h3>${title}</h3><p>${body}</p></div></li>`).join('')}</ol><div class="order-note" id="contact-demo">${contact()}<p>${disclaimer}</p></div><div class="info-list"><details><summary>Acuan harga</summary><p>Harga contoh mengacu pada penawaran qurban 2026 dan paket aqiqah Lamongan. Bobot, isi paket, ongkir, dan musim memengaruhi harga.</p><ul class="sources"><li><a href="https://baznas.go.id/news-show/Akses_Mudah_di_Semua_Kanal,_BAZNAS_RI_Hadirkan_Kurban_Berkah_Berdayakan_Desa_2026/3929">BAZNAS RI · kurban 2026</a></li><li><a href="https://www.maybank.co.id/Promotion/Syariah/2026/05/11/06/37/-/media/Downloaded%20Content/pdf/2026/Katalog%20Kurban">Maybank · katalog kurban 2026</a></li><li><a href="https://aqiqahnurulhayat.id/paket-aqiqah-lamongan/">Nurul Hayat · paket aqiqah Lamongan</a></li></ul></details><details><summary>Tentang foto katalog</summary><p>Foto katalog bukan foto stok aktual. Pada toko sungguhan, minta foto hewan yang tersedia sebelum memesan.</p></details></div></section>`;
export const pages = new Map([['/', ['home','Beranda',home()]], ...Object.keys(groups).map(id=>['/'+id,[id,groups[id].title,groupPage(id)]]), ...products.map(p=>['/'+p.group+'/'+p.id,[p.group,p.name,product(p)]]), ['/info',['info','Informasi',info()]]]);
export function render([active,title,body], crawlers=true) {
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="Katalog Qurbi untuk melihat pilihan hewan qurban dan paket aqiqah."><meta name="theme-color" content="#f7f4e7">${crawlers?'':'<meta name="robots" content="noindex, nofollow">'}<title>${title} | Qurbi</title><link rel="icon" href="/qubi.svg" type="image/svg+xml"><script src="/app.js"></script><link rel="stylesheet" href="/style.css"></head>
<body><a class="skip" href="#main">Lewati ke konten</a><header class="header"><div class="bar wrap"><a class="brand" href="/" aria-label="Qurbi, beranda"><img src="/qubi.svg" width="34" height="34" alt="">qurbi<span>.</span></a><h1 class="screen-title">${title}</h1>${menu(active,false)}<button id="theme" class="theme" type="button" aria-label="Tema gelap" aria-pressed="false" hidden>${icon('moon')}${icon('sun')}</button></div></header>
<main id="main" class="wrap" tabindex="-1">${body}</main>
<footer class="footer wrap"><span>Qurbi · Katalog qurban &amp; aqiqah</span><span>Contoh katalog, tanpa transaksi</span></footer>${menu(active,true)}${chat()}
</body></html>`;
}
