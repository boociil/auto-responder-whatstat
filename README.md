# WhatStat Auto Responder

Auto responder WhatsApp untuk **WhatStat**, layanan statistik terpadu BPS Kabupaten Majene.
Aplikasi ini menerima pesan masuk dari [Wablas](https://wablas.com) (WhatsApp gateway) melalui webhook. Bot lalu memandu pengguna memilih layanan, mengumpulkan data diri, dan meneruskan permintaan ke petugas PST.

Aplikasi juga menyediakan API rekap (data layanan WhatStat dan evaluasi SIAKIP) untuk dashboard internal, serta modul AI berbasis RAG (ChromaDB + OpenRouter) yang masih dalam tahap uji coba.

> Aplikasi ini tidak punya antarmuka web. `GET /` hanya mengembalikan `Hallo` untuk mengecek apakah server berjalan.

---

## Daftar Isi

- [Fitur](#fitur)
- [Alur Chat](#alur-chat)
- [Arsitektur](#arsitektur)
- [Struktur Folder](#struktur-folder)
- [Persiapan & Instalasi](#persiapan--instalasi)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Endpoint API](#endpoint-api)
- [Skema Database](#skema-database)
- [Modul AI (RAG)](#modul-ai-rag)
- [Panduan Pengembangan](#panduan-pengembangan)
- [Catatan & Keterbatasan](#catatan--keterbatasan)

---

## Fitur

| Menu | Kode | Alur |
| --- | :---: | --- |
| Konsultasi Statistik | 1 | Isi data diri → tulis kebutuhan data → dihubungkan ke petugas |
| Pengaduan Terkait Layanan | 2 | Isi data diri → tulis pengaduan → dicatat, sesi selesai |
| Panduan | 3 | Bot mengirim penjelasan layanan BPS, sesi selesai |
| Lainnya | 4 | Isi data diri → langsung dihubungkan ke petugas |
| Pengaduan Lainnya | 5 | Sama seperti kode 2 |
| Rekrutmen Mitra BPS | 6 | Info rekrutmen → opsi "hubungkan ke petugas" *(menu dinonaktifkan di luar periode rekrutmen)* |

Kode layanan disimpan di kolom `DataLayanan.layanan`.

Fitur lain:

- **Notifikasi petugas**: petugas yang bertugas menerima *list message* "Menu Petugas" berisi data tamu, dengan pilihan **Ok, saya akan respon** atau **Akhiri, sesi telah berakhir**.
- **Rotasi petugas**: petugas yang bertugas bergantian setiap bulan (lihat `src/config/petugas.js`).
- **Pencatatan riwayat chat**: selama tamu dilayani petugas, percakapan dicatat lalu disimpan ke database saat sesi diakhiri.
- **API rekap**: data layanan WhatStat, rekap & indikator evaluasi SIAKIP, serta tanggal libur (*blocked dates*).

---

## Alur Chat

```mermaid
flowchart TD
    A[Pesan masuk dari Wablas] --> B{Dari nomor bot / grup /<br/>tamu yang sedang dilayani?}
    B -- Ya --> B1[Catat sebagai riwayat chat.<br/>Jika berisi 'terimakasih sudah' → akhiri sesi]
    B -- Tidak --> C{Balasan Menu Petugas?}
    C -- Ya --> C1[Respon tamu / akhiri sesi tamu]
    C -- Tidak --> D{Sudah punya sesi?}
    D -- Belum --> D1[Kirim Menu Layanan, buat sesi]
    D -- Sudah --> E{Sudah pilih layanan?}
    E -- Belum --> E1[Proses pilihan menu]
    E -- Sudah --> F{Data diri lengkap?}
    F -- Belum --> F1[Minta form / email / instansi]
    F -- Sudah --> G[Handler layanan:<br/>konsultasi, pengaduan, lainnya, rekrutmen]
```

Ketika user memilih layanan yang membutuhkan data diri, bot mengirim form berikut:

```
Nama : 
Email : 
Instansi : 
```

User cukup membalas dengan form yang sudah diisi. Jika email tidak valid atau instansi kosong, bot akan meminta data yang kurang satu per satu.

**Cara petugas mengakhiri sesi:** pilih **Akhiri, sesi telah berakhir** di Menu Petugas, atau ketik pesan yang mengandung *"terimakasih sudah"* dari nomor WhatStat. Keduanya mengirim pesan penutup (dengan link Survei Kebutuhan Data) lalu menghapus sesi.

---

## Arsitektur

Proyek memakai **layered architecture** (routes → controllers → services → repositories). Alur chatbot dipecah per layanan menggunakan pola **handler (strategy)**, sehingga tidak ada lagi rantai `if` bersarang.

```
HTTP request
   │
   ▼
routes/          → daftar endpoint + middleware (auth, validasi)
   │
   ▼
controllers/     → baca request, panggil service/repository, kirim response
   │
   ▼
services/        → logika bisnis: alur chatbot, sesi, notifikasi petugas, Wablas, AI
   │
   ▼
repositories/    → query SQL ke PostgreSQL
```

Prinsip yang dipakai:

- **Satu tanggung jawab per file.** Teks pesan ada di `constants/messages.js`, konfigurasi di `config/`, query SQL di `repositories/`.
- **Konfigurasi dari environment.** Token, password, dan URL dibaca dari `.env` lewat `src/config/index.js`, tidak di-hardcode.
- **Handler per layanan.** Setiap layanan punya file sendiri di `services/chatbot/handlers/` dengan antarmuka yang sama, jadi layanan baru bisa ditambah tanpa mengubah alur utama.
- **Error terpusat.** Error dari handler async diteruskan ke `middlewares/errorHandler.js`. Kegagalan database saat chat hanya di-log supaya percakapan tidak terhenti.

---

## Struktur Folder

```
.
├── src/
│   ├── index.js                  # Entry point: menjalankan server
│   ├── app.js                    # Setup Express (middleware + routes)
│   ├── config/
│   │   ├── index.js              # Membaca semua environment variable
│   │   ├── database.js           # Pool koneksi PostgreSQL
│   │   └── petugas.js            # Daftar petugas PST
│   ├── constants/
│   │   ├── layanan.js            # Kode layanan & nama menu
│   │   └── messages.js           # Semua teks pesan & definisi list message
│   ├── routes/
│   │   ├── index.js              # GET /, POST /webhook, /api/v1
│   │   └── report.routes.js      # Endpoint rekap /api/v1/*
│   ├── controllers/
│   │   ├── health.controller.js
│   │   ├── webhook.controller.js
│   │   └── report.controller.js
│   ├── middlewares/
│   │   ├── auth.js               # checkAuth (x-password), authWablas
│   │   ├── validatePeriode.js    # Validasi { tahun, bulan }
│   │   └── errorHandler.js       # 404 & error handler
│   ├── services/
│   │   ├── wablas.service.js     # Kirim pesan & list message
│   │   ├── session.service.js    # Sesi chat user (in-memory)
│   │   ├── petugas.service.js    # Rotasi & notifikasi petugas
│   │   ├── chatbot/
│   │   │   ├── index.js          # Dispatcher pesan masuk
│   │   │   ├── petugas.handler.js
│   │   │   ├── dataDiri.js       # Langkah pengisian data diri
│   │   │   ├── actions.js        # Aksi bersama (hubungkan petugas, akhiri chat, dll.)
│   │   │   └── handlers/         # Satu file per layanan
│   │   │       ├── index.js
│   │   │       ├── konsultasi.js
│   │   │       ├── pengaduan.js
│   │   │       ├── lainnya.js
│   │   │       └── rekrutmen.js
│   │   └── ai/
│   │       ├── index.js          # RAG: ChromaDB + OpenRouter
│   │       └── prompt.js         # System prompt
│   ├── repositories/
│   │   ├── user.repository.js
│   │   ├── layanan.repository.js
│   │   ├── siakip.repository.js
│   │   └── block.repository.js
│   └── utils/
│       ├── parser.js             # Parsing balasan list message & form data diri
│       ├── validators.js         # Validasi email, bulan, tahun
│       ├── date.js
│       └── time.js               # isJamLayanan()
├── scripts/                      # Script CLI untuk ChromaDB & AI
│   ├── ingest-pdf.js
│   ├── chroma-search.js
│   ├── chroma-check.js
│   ├── chroma-reset.js
│   └── ask-ai.js
├── .env.example
├── package.json
└── README.md
```

---

## Persiapan & Instalasi

Kebutuhan:

- **Node.js 18+** (memakai `fetch` bawaan)
- **PostgreSQL** dengan tabel yang dijelaskan di [Skema Database](#skema-database)
- Akun **Wablas** (token & secret)
- *(Opsional, untuk fitur AI)* server **ChromaDB** dan API key **OpenRouter**

Langkah instalasi:

```bash
git clone https://github.com/boociil/auto-responder-whatstat.git
cd auto-responder-whatstat
npm install
cp .env.example .env   # lalu isi nilainya
```

---

## Konfigurasi Environment

Semua konfigurasi ada di file `.env` (lihat `.env.example`). File `.env` **tidak boleh** di-commit.

| Variabel | Wajib | Keterangan |
| --- | :---: | --- |
| `PORT` | | Port server (default `3000`) |
| `WABLAS_BASE_URL` | | Base URL Wablas (default `https://texas.wablas.com`) |
| `WABLAS_TOKEN` | ✅ | Token API Wablas |
| `WABLAS_SECRET` | ✅ | Secret key Wablas |
| `DATABASE_URL` | ✅ | Connection string PostgreSQL |
| `REKAP_PASSWORD` | ✅ | Password untuk endpoint `/api/v1/*` (header `x-password`) |
| `CHROMA_HOST` / `CHROMA_PORT` | | Alamat ChromaDB (default `localhost:8000`) |
| `CHROMA_COLLECTION` | | Nama collection (default `dokumen_internal`) |
| `OPENROUTER_API_KEY` | AI | API key OpenRouter |
| `OPENROUTER_MODEL` | | Model LLM (default `nex-agi/nex-n2.5-mini:free`) |

---

## Menjalankan Aplikasi

```bash
npm start        # production
npm run dev      # development, auto-restart saat file berubah
```

Cek server berjalan:

```bash
curl http://localhost:3000/
# Hallo
```

### Menghubungkan ke Wablas

Di dashboard Wablas, atur **Webhook URL** ke:

```
https://<domain-anda>/webhook
```

Wablas akan mengirim `POST` berisi `phone`, `message`, `pushName`, `isFromMe`, dan `isGroup` setiap ada pesan masuk.

---

## Endpoint API

| Method | Path | Auth | Keterangan |
| --- | --- | :---: | --- |
| `GET` | `/` | | Health check, mengembalikan `Hallo` |
| `POST` | `/webhook` | | Webhook pesan masuk dari Wablas |
| `POST` | `/api/v1/rekap-eval-siakip` | ✅ | Rekap jumlah evaluasi SIAKIP per jenis per pegawai |
| `POST` | `/api/v1/indikator-benji` | ✅ | Indikator kinerja per pegawai: `100 - floor(jumlah / 7)` |
| `POST` | `/api/v1/export-excel` | ✅ | Data mentah evaluasi (jenis 1, 2, 4) untuk ekspor Excel |
| `POST` | `/api/v1/data-whatstat` | ✅ | Data layanan WhatStat beserta data user |
| `POST` | `/api/v1/blocked-dates` | ✅ | Daftar tanggal yang diblokir |
| `POST` | `/api/v1/today-block` | ✅ | Cek apakah suatu tanggal diblokir (`true` / `false`) |

### Format request `/api/v1/*`

Header:

```
Content-Type: application/json
x-password: <REKAP_PASSWORD>
```

Body:

```json
{ "tahun": "2025", "bulan": "07" }
```

Khusus `today-block`, tambahkan `"tanggal": "15"`. `bulan` wajib 2 digit (`01`–`12`) dan `tahun` wajib 4 digit.

Contoh:

```bash
curl -X POST http://localhost:3000/api/v1/data-whatstat \
  -H "Content-Type: application/json" \
  -H "x-password: $REKAP_PASSWORD" \
  -d '{"tahun":"2025","bulan":"07"}'
```

### Format response

| Status | Body |
| --- | --- |
| `200` | `{ "status": "success", "data": ... }` |
| `400` | `{ "error": "Tahun dan bulan missing" \| "Bulan tidak valid" \| "Tahun tidak valid" }` |
| `401` | `{ "error": "Unauthorized" }` |
| `404` | `{ "error": "Data tidak ditemukan" }` |
| `500` | `{ "error": "Terjadi kesalahan" }` |

---

## Skema Database

Tabel di PostgreSQL yang dipakai aplikasi:

| Tabel | Kolom penting | Keterangan |
| --- | --- | --- |
| `Users` | `id`, `nama`, `notelp`, `nama_lengkap`, `email`, `instansi`, `newest_time` | Pengguna WhatStat |
| `DataLayanan` | `id`, `user_id` → `Users.id`, `layanan`, `data`, `chat`, `time` | Satu baris per permintaan layanan. `chat` berisi riwayat chat (JSON) |
| `Pegawai` | `id`, `nama`, `username` | Pegawai BPS (untuk SIAKIP) |
| `EvalSiakip` | `userId` → `Pegawai.id`, `jenis`, `tanggal` | Catatan evaluasi SIAKIP. Unique (`userId`, `jenis`, `tanggal`) |
| `Block` | `tanggal` | Tanggal libur / tidak ada pengumuman |

> Mulai periode **2026-05**, jenis evaluasi ke-4 dicatat dengan kode `5` (sebelumnya `4`). Penyesuaiannya ada di `src/repositories/siakip.repository.js`.

---

## Modul AI (RAG)

Modul `src/services/ai` menjawab pertanyaan berdasarkan dokumen internal (misalnya publikasi *Majene Dalam Angka*):

1. PDF dipecah menjadi chunk (800 karakter, overlap 100) lalu disimpan ke ChromaDB.
2. Untuk setiap pertanyaan, 5 chunk paling relevan diambil dari ChromaDB.
3. Chunk tersebut dikirim sebagai konteks ke LLM (OpenRouter) dengan system prompt di `prompt.js`.

> Modul ini **belum dipakai** di alur webhook. Rencananya akan dipakai untuk menjawab pertanyaan di luar jam layanan (lihat `isJamLayanan()` di `src/utils/time.js`).

### Menjalankan ChromaDB

```bash
pip install chromadb
chroma run --path ./chroma --port 8000
```

Folder `chroma/` dan `pdf/` tidak di-commit. Setelah clone, lakukan indexing ulang.

### Script

```bash
npm run chroma:ingest -- pdf/mda2025.pdf          # indexing PDF
npm run chroma:search -- "jumlah penduduk 2023"   # uji pencarian similarity
npm run chroma:check                              # lihat jumlah & contoh dokumen
npm run chroma:reset                              # hapus & buat ulang collection
npm run ai:ask -- "berapa jumlah penduduk majene" # tanya AI dari terminal
```

---

## Panduan Pengembangan

### Mengubah teks pesan

Semua teks ada di `src/constants/messages.js`. Ubah di sana tanpa menyentuh logika.

### Mengubah daftar petugas

Edit `src/config/petugas.js`. Petugas yang bertugas dipilih dengan rumus `(bulan) % jumlah_petugas`.

### Mengaktifkan menu Rekrutmen Mitra

Hapus komentar pada item `Rekrutmen Mitra BPS` di `menuLayananList` (`src/constants/messages.js`), lalu perbarui teks `REKRUTMEN_INFO` / `REKRUTMEN_MEKANISME`.

### Menambah layanan baru

1. Tambahkan kode layanan di `LAYANAN` dan judul menunya di `MENU_TITLE_TO_LAYANAN` (`src/constants/layanan.js`).
2. Tambahkan item di `menuLayananList` (`src/constants/messages.js`).
3. Buat handler baru di `src/services/chatbot/handlers/`:

   ```js
   module.exports = {
     requiresDataDiri: true,              // minta form nama/email/instansi dulu?
     onDataDiriComplete: async (ctx) => {}, // dipanggil saat data diri baru lengkap
     onMessage: async (ctx) => {},         // pesan berikutnya dari user
     // onSelected: async (ctx) => {},     // wajib jika requiresDataDiri: false
   };
   ```

   `ctx` berisi `{ phone, text, pushName, isFromMe, isGroup, session }`.
4. Daftarkan handler di `src/services/chatbot/handlers/index.js`.

---

## Catatan & Keterbatasan

- **Sesi disimpan di memori.** Jika server restart, sesi chat yang sedang berjalan akan hilang. Untuk skala lebih besar, pertimbangkan Redis atau tabel sesi di database.
- **Webhook belum diautentikasi.** Middleware `authWablas` (`src/middlewares/auth.js`) sudah tersedia, tetapi belum dipasang di `/webhook`. Pasang setelah memastikan Wablas mengirim header `Authorization` yang sesuai.
- **Rahasia di `.env`.** Jangan pernah meng-commit token, password, atau connection string ke repository.
