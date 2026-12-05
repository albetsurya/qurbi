# Qurbi — Qurban & Aqiqah

PWA mobile-first untuk memilih hewan, memesan Qurban atau Aqiqah, mencatat peserta
patungan satu ekor sapi, membayar melalui DOKU Checkout (Non-SNAP), dan melacak pesanan.
Maskot Qubi dan antarmuka hijau/krim menjadi identitas visual aplikasi.

## Pengembangan

Next.js 15, React 19, TypeScript, Tailwind CSS 4, Prisma/PostgreSQL, Auth.js,
Upstash Redis, TanStack Query, Zustand, Zod dan Serwist.

```sh
npm ci
cp .env.example .env
# Isi kredensial database pengembangan dan layanan sandbox.
npm run db:migrate
npm run dev
```

Opsional, hanya di database pengembangan: `QURBI_ALLOW_DEMO_SEED=true npm run db:seed`.
Seed berisi data contoh, bukan penawaran asli. Tidak ada OTP yang ditampilkan di
respons API atau log; gateway WhatsApp harus dikonfigurasi. Google login memerlukan
kredensial Google OAuth. Role admin harus ditetapkan oleh operator berwenang.

```sh
npm run typecheck
npm test
npm run build
```

## Migrasi dan peluncuran

- Untuk database kosong, jalankan `prisma migrate deploy`.
- Untuk database lama yang dibuat dengan `db push`, cadangkan data dan bandingkan
  skema aktual dengan migrasi baseline sebelum menandainya sebagai sudah diterapkan
  melalui `prisma migrate resolve --applied 20261019000000_baseline`. Jangan lakukan
  ini tanpa memverifikasi kesetaraan skema. Uji migrasi di salinan staging dahulu.
- Checkout menggunakan harga dan stok dari database, serta ledger per invoice.
  Pesanan lama yang tidak memiliki ledger harus direkonsiliasi secara manual.
- DOKU: konfigurasi callback `/api/doku/webhook`, domain HTTPS, dan kredensial sandbox.
  Uji pembayaran sukses, callback duplikat, kedaluwarsa, akses pesanan, dan status
  invoice. Status ambigu dapat diperiksa lewat tombol cek status; jangan membuat
  invoice baru tanpa rekonsiliasi.
- DP 30% disiapkan tetapi dinonaktifkan secara default dengan
  `QURBI_DEPOSIT_ENABLED=false`. Aktifkan hanya sesudah validasi sandbox, aturan
  pelunasan dan pembatalan/refund disepakati. DP yang sudah diterima tidak otomatis
  dikembalikan atau membebaskan stok. Belum tersedia refund otomatis.
- Patungan sapi mencatat sampai tujuh peserta per satu ekor, bukan pembayaran
  individual dari banyak pembeli. Permintaan porsi/menu Aqiqah merupakan catatan
  untuk konfirmasi admin, bukan harga katering otomatis.
- Masukkan foto produk asli, data peternak dan kontak resmi sebelum peluncuran.
- PWA tidak mengirim ulang checkout otomatis saat offline. Transaksi dan data
  pribadi memerlukan koneksi aktif.

CI memeriksa tipe, validasi skema, unit test dan build; ini tidak menggantikan
pengujian end-to-end terhadap database, Redis, WhatsApp, dan DOKU sandbox.
