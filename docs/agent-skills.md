# Agent Skill Kit · Qurbi

Panduan agent untuk pengembangan. Tidak mengubah runtime, CI, kredensial, atau konfigurasi deploy.

## Siapkan di checkout pengembangan

Jalankan dari root repo dengan Python 3.9+, Git, dan akses HTTPS ke GitHub. Jalankan `--apply` hanya setelah meninjau sumber yang dicetak oleh `--plan`.

```sh
python3 tools/agent-skill-kit/install.py --profile web --plan
python3 tools/agent-skill-kit/install.py --profile web --apply
python3 tools/agent-skill-kit/install.py --check
```

Skill tercatat di `.agents/skills/` untuk agent yang mendukung folder tersebut. Buka ulang sesi agent setelah instalasi; untuk Claude Code gunakan `--claude` saat pemasangan pertama. Bootstrap harus dijalankan lagi di checkout baru yang tidak memakai environment persisten. Tidak perlu dipasang pada mesin production. File skill, lisensi lokal, dan lock tidak ikut commit. Installer mengambil commit yang dipatok di manifest, tidak menjalankan skrip upstream, dan berhenti jika menemukan file skill sejenis dengan isi berbeda.

## Kapan dipakai

- **Grill with Docs / Grill Me:** perjelas scope fitur dan aturan bisnis sebelum coding. Pilih mode tanpa penulisan dokumen bila tugas hanya meminta diskusi.
- **Better Interface:** cek hierarki visual, keterbacaan, kontras, dan alur pengguna. Pakai aturan desain yang sudah berlaku di proyek, termasuk Anti-Slop jika diwajibkan.
- **Transitions.dev:** rujukan untuk transisi yang menjelaskan perubahan status; cek penggunaan keyboard dan preferensi gerak minimal.
- **Context7:** rujukan dokumentasi framework/library. Pakai nama library dan versi dari lockfile; jangan kirim potongan kode privat, token, atau data pelanggan. Bila tidak tersedia, gunakan dokumentasi resmi sesuai versi.

## Hubungkan Context7 (sekali per environment agent)

Tambahkan MCP bernama `context7` dengan URL Streamable HTTP `https://mcp.context7.com/mcp` di [pengaturan Codex yang sesuai](https://context7.com/docs/clients/codex). Menyiapkan repo atau menjalankan installer tidak mengaktifkan MCP di Codex Cloud. Simpan kredensial hanya di pengaturan rahasia yang sesuai, bukan di repo.

Untuk Codex CLI, bila belum terdaftar:

```sh
codex mcp add context7 --url https://mcp.context7.com/mcp
codex mcp list
```

Tes di sesi baru: “Pakai Context7 untuk mencari dokumentasi salah satu framework yang digunakan repo ini. Sebutkan ID library dan versinya jika tersedia.”

Sumber dan revisi yang digunakan tercantum di [manifest](../tools/agent-skill-kit/sources.json).
