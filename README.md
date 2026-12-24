# Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif

**Sakinah Zakat** adalah platform web edukasi fiqh zakat, panduan ibadah (tata cara, bacaan niat, kumpulan doa lengkap dengan 8 audio statis), FAQ zakat kontemporer berbasis PostgreSQL Full-Text Search, serta kalkulator zakat presisi tinggi yang mengacu secara ketat pada **Standar BAZNAS RI** dan **Fatwa MUI No. 3 Tahun 2003**.

---

## Tautan Demo & Produksi

| Layanan | URL Produksi (Siap Diisi Saat Deploy Fase 5) | Status |
| :--- | :--- | :--- |
| **Aplikasi Web (SPA Frontend)** | `https://<domain-fe-sakinah-zakat>.vercel.app` | Menunggu Deploy Fase 5 (Andre) |
| **REST API Backend (`/api/v1`)** | `https://<domain-api-sakinah-zakat>/api/v1` | Menunggu Deploy Fase 5 (Sultan) |
| **Health Check Endpoint** | `https://<domain-api-sakinah-zakat>/api/v1/health` | Aktif di `server/` |
| **Dokumentasi OpenAPI 3.0.3** | `https://<domain-api-sakinah-zakat>/api/v1/docs` | Target `feat/sultan-be-fase-5` |

---

## Arsitektur Sistem & Tech Stack Terkunci

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  Frontend SPA (client/)                                                 │
│  React 19 + Vite + Tailwind CSS v4 + React Router DOM + Axios + Lucide │
│  9 Halaman Lazy-Loaded • Tipografi Arab RTL • 8 Audio Statis (.mp3)     │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS REST JSON (/api/v1)
                                    │ Authorization: Bearer <JWT HS256>
┌───────────────────────────────────▼─────────────────────────────────────┐
│  Backend REST API (server/)                                             │
│  Node.js (ESM, >= 20) + Express 5 + Helmet + CORS + Rate Limiter        │
│  express-validator • memoryCache (TTL 5 mnt, X-Cache) • node:crypto     │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ pg.Pool (Warm-Up SELECT 1 + SSL)
┌───────────────────────────────────▼─────────────────────────────────────┐
│  Database PostgreSQL                                                    │
│  5 Modul Utama (edukasi_zakat, panduan_doa, master_nisab, faq_zakat,    │
│  users) + Indeks B-Tree & GIN Full-Text Search ('simple')               │
└─────────────────────────────────────────────────────────────────────────┘
```

| Lapisan | Direktori | Teknologi Terkunci |
| :--- | :--- | :--- |
| **Frontend** | `client/` | React 19, Vite, Tailwind CSS v4, React Router DOM v7, Axios, Lucide Icons, ESLint |
| **Backend** | `server/` | Node.js ESM (`>= 20`), Express 5, PostgreSQL (`pg.Pool`), Helmet, CORS, Morgan, `express-validator`, `express-rate-limit` |
| **Autentikasi** | `server/` & `client/` | Bearer JWT (`HS256`) dengan `node:crypto` + password hashing `scrypt` & token revocation |
| **Dokumentasi & QA** | `docs/` & `docs_fase_implementasi/` | Markdown, JSON API Contract (`api-contract.json`), Node Test Runner (`node:test`) + Supertest |

---

## Standar Acuan Zakat Terkunci (Single Source of Truth)

Seluruh perhitungan klien (`client/src/utils/zakatFormula.js`), server (`server/src/services/ZakatCalculatorService.js`), konten edukasi, FAQ, dan skrip uji regresi mengunci satu acuan resmi (**BAZNAS RI** & **Fatwa MUI No. 3 Tahun 2003**):

| Jenis Zakat | Parameter Acuan | Nilai Terkunci | Keterangan |
| :--- | :--- | :--- | :--- |
| **Zakat Maal / Emas** | Nisab `85` gram emas murni | **`Rp119.000.000` / tahun** | `85 × Rp1.400.000/gr`, kadar **`2,5%`**, syarat haul 1 tahun |
| **Zakat Penghasilan** | Nisab bulanan (`1/12` nisab tahunan) | **`Rp9.916.667` / bulan** | `Math.round(119_000_000 / 12)`, kadar **`2,5%`** |
| **Zakat Fitrah** | `2,5 kg` / `3,5 liter` beras per jiwa | **`Rp37.500` / jiwa** | `Math.round(2.5 × Rp15.000/kg)` |
| **Pembulatan & Privasi** | Pembulatan integer penuh | **`Math.round()` (IDR)** | Stateless: nominal harta pengguna **tidak disimpan** ke database |

> **Tata Kelola Pembaruan Nisab Tahunan:** Lihat prosedur backup, SQL `UPDATE`, verifikasi, dan rollback di [docs/SOP_UPDATE_MASTER_NISAB.md](docs/SOP_UPDATE_MASTER_NISAB.md).

---

## Inventaris Konten & 9 Halaman Aplikasi

- **9 Halaman SPA Lazy-Loaded (`client/src/routes/AppRoutes.jsx`):**
  `/` (Beranda), `/edukasi` (Katalog Fiqh & 8 Mustahik), `/edukasi/:slug` (Detail Dalil), `/panduan-doa` (Stepper 4 Langkah, Niat/Doa & 8 Audio), `/kalkulator` (Kalkulator 3 Tab), `/faq` (FAQ Live Search & 8 Rujukan), `/tentang` (Tentang & Status API), `/masuk` (Login/Daftar + Akun Demo), `/profil` (Profil & Ganti Kata Sandi).
- **Data Tervalidasi (`server/src/data/seedData.js`):**
  `5` artikel ensiklopedia fiqh + `8` golongan mustahik (`13` baris `edukasi_zakat`), `12` item `panduan_doa` (`4` tata cara + `5` niat + `3` doa + `8` berkas `/audio/*.mp3` di `client/public/audio/`), `2` parameter `master_nisab`, `22` FAQ kontemporer (`4` kategori), `8` rujukan kitab fiqh/regulasi, dan `1` akun demo (`zahra@sakinahzakat.id` / `Password123!`).

---

## Panduan Instalasi & Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi `>= 20.0.0` (terverifikasi pada `v24.15.0`)
- **PostgreSQL** versi `>= 14` (buat database kosong, mis. `sakinah_zakat`)

### 1. Setup Backend (`server/`)
```bash
cd server
npm install

# Salin konfigurasi environment lalu sesuaikan DATABASE_URL & JWT_SECRET
cp .env.example .env

# Jalankan seluruh migrasi SQL (001–007)
npm run migrate

# Semai data awal (idempoten: edukasi, panduan/doa, master_nisab, FAQ, rujukan, & akun demo)
npm run seed

# Jalankan server mode pengembangan (http://localhost:5000)
npm run dev
```

### 2. Setup Frontend (`client/`)
```bash
cd client
npm install

# Salin konfigurasi environment (default menunjuk http://localhost:5000/api/v1)
cp .env.example .env

# Jalankan aplikasi web mode pengembangan (http://localhost:5173)
npm run dev
```

### 3. Pengujian & Verifikasi Kualitas
```bash
# Backend — Jalankan seluruh automated test (membutuhkan PostgreSQL aktif & sudah di-seed)
cd server
npm test

# Backend — Unit test pure functions kalkulator (tanpa DB)
node --test tests/calculator.test.js

# Backend — Uji regresi 15 skenario batas nisab (MAE & RMSE = Rp 0)
#   Mode lokal (via supertest):
node --test tests/regression-nisab-15.test.js
#   Mode server publik (via HTTP fetch):
PUBLIC_API_URL=https://<domain-api-produksi> node --test tests/regression-nisab-15.test.js
#   Mode vektor referensi offline (tanpa DB):
REGRESSION_MODE=reference node --test tests/regression-nisab-15.test.js

# Frontend — Lint & Production Build
cd ../client
npm run lint
npm run build
```

---

## Ringkasan 20 Endpoint REST API (`/api/v1`)

Seluruh endpoint mengembalikan format amplop JSON standar `{ "success": boolean, "message": string, "data": object | null }`. Kontrak lengkap tersedia di [docs_fase_implementasi/api-contract.json](docs_fase_implementasi/api-contract.json) dan OpenAPI 3.0.3 pada `/api/v1/docs`.

| No | Modul | Method | Endpoint | Auth | Ringkasan |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 1 | Sistem | `GET` | `/api/v1/health` | Publik | Cek status server API & konektivitas PostgreSQL |
| 2 | Auth | `POST` | `/api/v1/auth/register` | Publik | Registrasi akun pengguna baru |
| 3 | Auth | `POST` | `/api/v1/auth/login` | Publik | Login & penerbitan token Bearer JWT (`HS256`) |
| 4 | Auth | `POST` | `/api/v1/auth/logout` | Bearer JWT | Pencabutan token sesi aktif (`revoked_tokens`) |
| 5 | Profil | `GET` | `/api/v1/profile` | Bearer JWT | Mengambil profil pengguna terautentikasi |
| 6 | Profil | `PUT` | `/api/v1/profile` | Bearer JWT | Memperbarui nama/email profil pengguna *(implementasi BE)* |
| 7 | Profil | `PUT` | `/api/v1/profile/password` | Bearer JWT | Mengubah kata sandi akun terautentikasi |
| 8 | Edukasi | `GET` | `/api/v1/edukasi` | Publik | Daftar 5 artikel ensiklopedia fiqh (`?kategori`, `X-Cache`) |
| 9 | Edukasi | `GET` | `/api/v1/edukasi/mustahik` | Publik | 8 golongan mustahik + dalil QS. At-Taubah: 60 (`X-Cache`) |
| 10 | Edukasi | `GET` | `/api/v1/edukasi/:slug` | Publik | Detail artikel/dalil berdasarkan slug (`404` jika tidak ada) |
| 11 | Panduan | `GET` | `/api/v1/panduan` | Publik | 12 item panduan terkelompok (`tata_cara`, `niat`, `doa`) |
| 12 | Panduan | `GET` | `/api/v1/panduan/niat` | Publik | 5 bacaan niat zakat lengkap dengan 5 `audio_url` |
| 13 | Panduan | `GET` | `/api/v1/panduan/doa` | Publik | 3 bacaan doa zakat lengkap dengan 3 `audio_url` |
| 14 | Panduan | `GET` | `/api/v1/panduan/:id` | Publik | Detail panduan berdasarkan ID integer positif (`400`/`404`) |
| 15 | Kalkulator | `GET` | `/api/v1/kalkulator/nisab` | Publik | Parameter nisab aktif, `sumber_acuan`, & `updated_at` |
| 16 | Kalkulator | `POST` | `/api/v1/kalkulator/hitung` | Publik | Hitung zakat stateless (`60 req/mnt`, pembulatan `Math.round`) |
| 17 | FAQ | `GET` | `/api/v1/faq` | Publik | Daftar 22 FAQ kontemporer (`?kategori`, `X-Cache`) |
| 18 | FAQ | `GET` | `/api/v1/faq/search` | Publik | Pencarian hybrid GIN FTS + `ILIKE` (`?q` min 2 karakter) |
| 19 | FAQ | `GET` | `/api/v1/faq/kategori` | Publik | 4 kategori FAQ beserta jumlah item (`6/6/5/5`) |
| 20 | FAQ | `GET` | `/api/v1/faq/rujukan` | Publik | 8 rujukan kitab fiqh muktamad, Fatwa MUI & regulasi RI |
| *Docs* | Dokumentasi | `GET` | `/api/v1/docs` | Publik | Spesifikasi OpenAPI 3.0.3 *(v2.0.0 — Fase 5 Sultan)* |

---

## Struktur Folder & Dokumentasi Proyek

```text
.
├── README.md                                        # Dokumentasi utama proyek
├── client/                                          # Frontend React 19 + Vite + Tailwind v4 (Area Andre)
│   └── public/audio/                                # 8 aset audio statis niat & doa (.mp3)
├── server/                                          # Backend Node.js ESM + Express 5 + PostgreSQL (Area Sultan)
│   ├── migrations/                                  # Migrasi SQL 001–007 (termasuk GIN FTS & master_nisab)
│   └── tests/                                       # phase0, api, calculator, & regression-nisab-15
├── docs/                                            # Dokumen SOP, QA Review, Laporan Uji & Serah Terima (Area Iqbal)
│   ├── SOP_UPDATE_MASTER_NISAB.md                   # SOP pembaruan tahunan tabel master_nisab (BAZNAS RI)
│   ├── LAPORAN_PENGUJIAN_TEKNIS.md                  # Laporan pengujian otomatis, regresi 15 nisab & Lighthouse
│   ├── CHECKLIST_CODE_FREEZE_V1.md                  # Checklist rilis pra-Code Freeze H-19 & Serah Terima 3–4
│   ├── QA_REVIEW_FASE_1.md                          # Catatan audit QA Fase 1
│   ├── QA_REVIEW_FASE_2.md                          # Catatan audit QA Fase 2 & log cross-check 8 audio
│   ├── QA_REVIEW_FASE_4.md                          # Catatan audit QA Fase 4 (22 FAQ, GIN FTS & 8 rujukan)
│   ├── BERITA_ACARA_SERAH_TERIMA_1.md               # Berita Acara Titik Serah Terima 1 (Minggu 1)
│   └── BERITA_ACARA_SERAH_TERIMA_2.md               # Berita Acara Titik Serah Terima 2 (Minggu 2)
└── docs_fase_implementasi/                          # Arsitektur, kontrak API & spesifikasi per fase (Area Iqbal)
    ├── AGENTS.md                                    # Single Source of Truth arsitektur & aturan kerja
    ├── api-contract.json                            # Kontrak resmi REST API (/api/v1)
    └── fases/
        ├── FASE_1_EDUKASI_FIQH.md
        ├── FASE_2_PANDUAN_DOA.md
        ├── FASE_3_KALKULATOR_ZAKAT.md
        ├── FASE_4_FAQ_SEARCH.md
        └── FASE_5_INTEGRASI_DEPLOYMENT.md
```

### Tautan Dokumen Kunci
- **Panduan Arsitektur & Aturan Kerja:** [docs_fase_implementasi/AGENTS.md](docs_fase_implementasi/AGENTS.md)
- **Kontrak Resmi REST API (20 Endpoint):** [docs_fase_implementasi/api-contract.json](docs_fase_implementasi/api-contract.json)
- **SOP Pembaruan Tahunan `master_nisab`:** [docs/SOP_UPDATE_MASTER_NISAB.md](docs/SOP_UPDATE_MASTER_NISAB.md)
- **Laporan Pengujian Teknis (66 Automated Tests & 15 Regresi Nisab):** [docs/LAPORAN_PENGUJIAN_TEKNIS.md](docs/LAPORAN_PENGUJIAN_TEKNIS.md)
- **Checklist Rilis Pra-Code Freeze H-19 & Serah Terima 3–4:** [docs/CHECKLIST_CODE_FREEZE_V1.md](docs/CHECKLIST_CODE_FREEZE_V1.md)

---

## Alur Branch Git & Rilis Produksi

```text
main (rilis produksi v1.0.0 — Code Freeze H-19)  ←  staging (integrasi & QA)  ←  branch fitur per fase
```

- **Pola Branch:** `docs/iqbal-qa-fase-X` (PM/QA/Docs) · `feat/sultan-be-fase-X` (Backend `server/`) · `feat/andre-fe-fase-X` (Frontend `client/`).
- **Aturan Rilis:** Seluruh pengembangan wajib melalui Pull Request ke `staging`, lolos QA & verifikasi otomatis, lalu di-merge ke `main` pada **Code Freeze Hari ke-19** mengacu [docs/CHECKLIST_CODE_FREEZE_V1.md](docs/CHECKLIST_CODE_FREEZE_V1.md).

---

## Daftar Resmi 5 Anggota Tim

### Skuad 1 — Team Dev (3 Main Task)
| No | Nama Anggota | Main Task & Tanggung Jawab | Wilayah Kerja |
| :---: | :--- | :--- | :--- |
| 1 | **Iqbal Pratama Taufiq** | **Main Task 1** — Project Manager, Inisiator Repo, QA Regresi 15 Nisab, SOP & Release Lead | Root repo, `docs/`, `docs_fase_implementasi/`, `server/tests/regression-nisab-15.test.js` |
| 2 | **Sultan Ghati** | **Main Task 2** — Backend Engineer, PostgreSQL, Pool Warm-Up, Auth JWT, OpenAPI & Deploy API | `server/` |
| 3 | **Muhamad Andre Syarif** | **Main Task 3** — Frontend React 9 Halaman, 8 Audio Doa Statis, UI Nisab, Deploy FE & Audit QA | `client/` |

### Skuad 2 — Team Jurnal (Validasi Syariah, Survei SUS & Publikasi)
| No | Nama Anggota | Peran & Kontribusi |
| :---: | :--- | :--- |
| 4 | **Moch Falik Habi Annawa** | Validasi Dalil 100%, Review SOP Nisab, Survei SUS (25–30 Responden) & Naskah Jurnal TEOTEK |
| 5 | **Muhammad Idrys Marbawi** | Validasi Dalil 100%, Review SOP Nisab, Survei SUS (25–30 Responden) & Naskah Jurnal TEOTEK |
