// Only publish a WhatsApp number after the Qurbi operator confirms it.
// Prices and stock are intentionally not inferred from the catalog illustrations.
export const seller = Object.freeze({ whatsapp: '', area: '' });
export const products = [
  { id:'domba', group:'qurban', name:'Domba Qurban', type:'Domba', lead:'Tanyakan pilihan domba, kondisi hewan, dan jadwal pengambilan atau pengantaran.', questions:'Bobot, umur, kondisi hewan, dan waktu serah terima.' },
  { id:'sapi', group:'qurban', name:'Sapi Qurban', type:'Sapi', lead:'Tanyakan pilihan sapi dan konfirmasikan opsi pemesanan serta jadwal serah terima.', questions:'Bobot, umur, kondisi hewan, serta opsi utuh atau patungan jika tersedia.' },
  { id:'kambing', group:'aqiqah', name:'Paket Aqiqah', type:'Kambing', lead:'Tanyakan pilihan kambing, menu, jumlah porsi, dan tanggal acara.', questions:'Pilihan menu, jumlah porsi, cakupan pengantaran, dan jadwal acara.' },
];
