import { livestock, packages } from './catalog.mjs';

const paths={
home:'<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
catalog:'<path d="M6 8 3 5v4l3 3m12-4 3-3v4l-3 3M6 10c0-2 3-4 6-4s6 2 6 4v5a6 6 0 0 1-12 0zM10 16h4m-5-4h.01m6 0h.01"/>',
food:'<path d="M3 14h18m-16 0a7 7 0 0 1 14 0M12 5V3M5 18h14"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
arrow:'<path d="M5 12h13m-5-5 5 5-5 5"/>',
phone:'<path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-1 2a13 13 0 0 1-8-8l2-1z"/>',
truck:'<path d="M3 6h11v12H3zM14 10h4l3 4v4h-7m-6 0a2 2 0 1 1-4 0m15 0a2 2 0 1 1-4 0"/>',
farm:'<path d="M3 11 12 4l9 7v9H3zM8 20v-6h8v6m-7-9h6"/>',
moon:'<path d="M20.4 14a8.6 8.6 0 0 1-10.9-10.6A8.7 8.7 0 1 0 20.4 14Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>';
const rupiah=n=>'Rp'+new Intl.NumberFormat('id-ID').format(n);
const navs=[['home','/','Beranda'],['catalog','/catalog','Katalog'],['info','/info','Info']];
const menus=(current,mobile)=>'<nav class="'+(mobile?'dock':'desktop-nav')+'" aria-label="'+(mobile?'Navigasi ponsel':'Navigasi utama')+'">'+navs.map(([id,href,label])=>'<a href="'+href+'"'+(current===id?' aria-current="page"':'')+'>'+(mobile?'<span class="nav-icon">'+icon(id)+'</span>':'')+'<span>'+label+'</span></a>').join('')+'</nav>';
const animalSummary=['Kambing','Sapi'].map(type=>livestock.filter(p=>p.type===type).length+' '+type.toLowerCase()).join(' · ');
const albumCredit=p=>p.photoCredit?'<p class="photo-credit">Foto ilustrasi: <a href="'+p.photoCredit.source+'">'+p.photoCredit.author+'</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · diubah ukuran dan format</p>':'';
const animalHref=p=>'/catalog/'+p.id;
const packageHref=p=>'/services/aqiqah/'+p.id;
const photo=(p,detail=false)=>'<div class="photo"><img src="/'+p.image+'.webp" width="384" height="512" alt="'+(p.id.startsWith('aqiqah-')?'Contoh sajian '+p.name:p.name+' (foto ilustrasi)')+'" '+(detail?'fetchpriority="high"':'loading="lazy"')+'></div>';
const price=(p,pack)=>rupiah(p.price)+' <span>/ '+(pack?'paket':'ekor')+'</span>';
const card=(p,pack=false)=>'<a class="item" href="'+(pack?packageHref(p):animalHref(p))+'"'+(pack?'':' data-kind="'+p.type.toLowerCase()+'"')+'>'+photo(p)+'<div class="item-copy"><p class="item-measure">'+p.measure+'</p><h2>'+p.name+'</h2><p class="card-price">'+price(p,pack)+'</p><span>Lihat detail '+icon('arrow')+'</span></div></a>';
const contact=(label='Tanya via WhatsApp')=>'<a class="primary contact-btn" href="/info#contact-demo" data-contact>'+icon('phone')+' '+label+'</a>';
const demoNote='<p class="market-note">Harga contoh · Tidak menerima pesanan sungguhan</p>';
const tile=(href,label,sub,ico)=>'<a class="route-tile" href="'+href+'"><span class="tile-icon '+(ico==='food'?'aqiqah':'')+'">'+icon(ico)+'</span><span><strong>'+label+'</strong><small>'+sub+'</small></span>'+icon('arrow')+'</a>';
const switcher=service=>'<nav class="section-switch" aria-label="Jenis katalog"><a href="/catalog"'+(!service?' aria-current="page"':'')+'>Hewan</a><a href="/services/aqiqah"'+(service?' aria-current="page"':'')+'>Paket Aqiqah</a></nav>';
const home=()=>'<section class="hero"><div class="hero-copy"><p class="eyebrow">Katalog hewan &amp; aqiqah</p><p class="tagline">Niat baik,<br>lebih dekat.</p><p>Pilih hewan atau paket aqiqah siap saji, sesuai kebutuhan keluarga.</p></div><div class="sun" aria-hidden="true"></div><svg class="hills" viewBox="0 0 720 320" preserveAspectRatio="none" aria-hidden="true"><path d="M0 285C145 184 230 47 370 100c132 48 165 135 350 55v165H0Z" fill="var(--hill-back)"/><path d="M0 313c149-65 236 25 367-25s204-45 353-90v122H0Z" fill="var(--hill-front)"/></svg><img class="herd" src="/herd.webp" width="960" height="640" alt="" fetchpriority="high"></section>'+
'<section class="home-row" id="katalog"><h2>Mau cari apa?</h2><div class="home-grid">'+tile('/catalog','Pilih hewan',animalSummary,'catalog')+tile('/services/aqiqah','Paket aqiqah','Masak hingga siap saji','food')+'</div></section>'+
'<section class="home-row"><div class="home-title"><h2>Pilihan hewan</h2><a href="/catalog">Lihat semua '+icon('arrow')+'</a></div><div class="items home-items">'+card(livestock[0])+card(livestock.find(p=>p.type==='Sapi'))+'</div></section>'+
'<section class="home-row"><h2>Pilih cara terima</h2><div class="home-grid">'+tile('/info#delivery','Diantar','Ke alamat tujuan','truck')+tile('/info#farm','Datang ke farm','Lihat atau ambil hewan','farm')+'</div></section>'+
'<a class="guide" href="/info"><span class="tile-icon">'+icon('info')+'</span><span><strong>Panduan pemesanan</strong><small>Pilih, konfirmasi, lalu terima</small></span>'+icon('arrow')+'</a>';
const catalog=()=>'<section class="catalog flat-list" aria-labelledby="animal-title"><h1 id="animal-title" class="sr-only">Katalog hewan</h1>'+switcher(false)+'<div class="section-bar"><p class="eyebrow">Kambing &amp; sapi</p><span class="count" id="catalog-count" role="status">'+livestock.length+' pilihan</span></div><p class="lead">Pilih hewannya dulu. Harga per ekor, belum termasuk layanan masak atau pengiriman.</p>'+demoNote+
'<div class="filters" role="group" aria-label="Jenis hewan" hidden><button type="button" data-filter="all" aria-pressed="true">Semua</button><button type="button" data-filter="kambing" aria-pressed="false">Kambing</button><button type="button" data-filter="sapi" aria-pressed="false">Sapi</button></div><div class="items">'+livestock.map(p=>card(p)).join('')+'</div></section>';
const cooked=()=>'<section class="catalog flat-list" aria-labelledby="service-title"><h1 class="sr-only" id="service-title">Paket aqiqah</h1>'+switcher(true)+'<div class="section-bar"><p class="eyebrow">Siap santap</p><span class="count">'+packages.length+' paket</span></div><p class="lead">Satu paket sudah termasuk kambing, pengolahan, dan kemasan sesuai pilihan. Hewan tidak perlu dibeli terpisah.</p>'+demoNote+'<div class="items package-items">'+packages.map(p=>card(p,true)).join('')+'</div></section>';
const detail=(p,pack=false)=>'<article class="detail'+(pack?' package-detail':'')+'"><a class="return" href="'+(pack?'/services/aqiqah':'/catalog')+'">‹&nbsp; '+(pack?'Semua paket aqiqah':'Semua hewan')+'</a>'+photo(p,true)+albumCredit(p)+'<div class="detail-copy"><p class="eyebrow">'+(pack?'Paket siap saji':'Hewan per ekor')+'</p><p class="product-price">'+price(p,pack)+'</p><p class="lead">'+p.lead+'</p><ul class="spec-list"><li>'+icon(pack?'food':'catalog')+'<span>'+ (pack?'Hewan':'Jenis')+'</span><strong>'+(pack?'1 kambing':p.type)+'</strong></li><li>'+icon('info')+'<span>'+(pack?'Isi paket contoh':'Bobot hidup acuan')+'</span><strong>'+p.measure+'</strong></li></ul><details><summary>'+(pack?'Rincian menu dan kemasan':'Yang perlu dikonfirmasi')+'</summary><p>'+p.questions+'</p></details>'+
'<div class="product-action">'+contact(pack?'Tanya paket via WhatsApp':'Tanya hewan via WhatsApp')+'<small>'+(pack?'Bisa ditanyakan untuk diantar atau diambil sesuai kesepakatan.':'Diantar atau datang ke farm sesuai kesepakatan.')+' Foto bukan stok aktual.</small></div>'+
(!pack&&p.type==='Kambing'?'<a class="inline-service" href="/services/aqiqah">'+icon('food')+' Mau siap saji? Lihat paket aqiqah '+icon('arrow')+'</a>':'')+'</div></article>';
const steps=[
['Pilih hewan atau paket','Pilih hewan per ekor atau paket aqiqah lengkap. Untuk qurban, katalog hanya menawarkan hewan.'],
['Tentukan cara terima','Pilih diantar atau janjian datang ke farm untuk melihat atau mengambil hewan.'],
['Konfirmasi rincian','Di toko sungguhan, admin mengecek stok, harga, jadwal, dan ongkir sebelum pesanan disepakati.'],
['Terima pesanan','Cocokkan kondisi hewan atau jumlah sajian saat pesanan diterima.']
];
const info=()=>'<section class="info-layout" aria-label="Panduan dan kontak"><p class="eyebrow">Dari memilih sampai menerima</p><h2 class="timeline-title">Cara pemesanan</h2><ol class="timeline">'+steps.map(([title,body],i)=>'<li><span class="step-num" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+title+'</h3><p>'+body+'</p></div></li>').join('')+'</ol><div class="handover-grid"><article class="handover" id="delivery">'+icon('truck')+'<div><h3>Diantar ke alamat</h3><p>Konfirmasi area, jadwal dan biaya antar. Untuk paket siap saji, sesuaikan jam tiba dengan jam acara.</p></div></article><article class="handover" id="farm">'+icon('farm')+'<div><h3>Datang ke farm</h3><p>Janjian untuk melihat atau mengambil hewan. Alamat farm belum dicantumkan pada demo ini.</p></div></article></div><div class="order-note" id="contact-demo">'+contact()+'<p>Qurbi hanya menampilkan contoh katalog. Tidak ada transaksi atau chat yang dikirim.</p></div><div class="info-list"><details><summary>Acuan harga dan foto katalog</summary><p>Harga dan bobot adalah gambaran berdasarkan referensi kurban dan aqiqah 2026. Foto katalog bukan stok aktual.</p><ul class="sources"><li><a href="https://baznas.go.id/news-show/Akses_Mudah_di_Semua_Kanal,_BAZNAS_RI_Hadirkan_Kurban_Berkah_Berdayakan_Desa_2026/3929">BAZNAS RI · kurban 2026</a></li><li><a href="https://www.maybank.co.id/Promotion/Syariah/2026/05/11/06/37/-/media/Downloaded%20Content/pdf/2026/Katalog%20Kurban">Maybank · katalog kurban 2026</a></li><li><a href="https://aqiqahnurulhayat.id/paket-aqiqah-lamongan/">Nurul Hayat · paket aqiqah Lamongan</a></li></ul></details></div></section>';
const chat=()=>'<dialog class="chat-dialog" aria-labelledby="chat-title"><div class="chat-inner"><button class="dialog-x" type="button" data-close aria-label="Tutup">×</button><span class="contact-icon">'+icon('phone')+'</span><h2 id="chat-title">Kontak WhatsApp contoh</h2><p>Nomornya hanya contoh dan tidak ditampilkan. Tidak ada pesan yang dikirim.</p><fieldset class="handover-choice"><legend>Coba pilih cara terima</legend><label><input type="radio" name="handover" value="delivery" checked> Diantar</label><label><input type="radio" name="handover" value="farm"> Ambil di farm</label></fieldset><button class="primary" type="button" data-close>Oke, mengerti</button></div></dialog>';
export const pages=new Map([
['/',['home','Beranda',home()]],
['/catalog',['catalog','Katalog',catalog(),true]],
['/services/aqiqah',['catalog','Paket Aqiqah',cooked(),true]],
...livestock.map(p=>[animalHref(p),['catalog',p.name,detail(p)]]),
...packages.map(p=>[packageHref(p),['catalog',p.name,detail(p,true)]]),
['/info',['info','Informasi',info()]]]);
const theme=()=>'<button id="theme" class="theme" type="button" aria-label="Tema gelap" aria-pressed="false" hidden>'+icon('moon')+icon('sun')+'</button>';
export function render([active,title,body,flat],crawlers=true){
return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="Katalog hewan dan contoh layanan aqiqah Qurbi."><meta name="theme-color" content="#f7f4e7">'+(crawlers?'':'<meta name="robots" content="noindex, nofollow">')+'<title>'+title+' | Qurbi</title><link rel="icon" href="/qubi.svg" type="image/svg+xml"><script src="/app.js"></script><link rel="stylesheet" href="/style.css"></head>'+
'<body'+(flat?' class="compact-catalog-page"':'')+'><a class="skip" href="#main">Lewati ke konten</a>'+'<header class="header"><div class="bar wrap"><a class="brand" href="/" aria-label="Qurbi, beranda"><img src="/qubi.svg" width="34" height="34" alt="">qurbi<span>.</span></a>'+(flat?'<span class="screen-title">'+title+'</span>':'<h1 class="screen-title">'+title+'</h1>')+menus(active,false)+theme()+'</div></header>'+
'<main id="main" class="wrap" tabindex="-1">'+body+'</main><footer class="footer wrap"><span>Qurbi · Katalog hewan &amp; aqiqah</span><span>Contoh katalog, tanpa transaksi</span></footer>'+menus(active,true)+chat()+'</body></html>';
}
