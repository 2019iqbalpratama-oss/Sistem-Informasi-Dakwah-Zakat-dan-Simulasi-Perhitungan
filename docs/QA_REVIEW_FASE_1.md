# Catatan Review QA — Fase 1 (Katalog Edukasi Fiqh & 8 Golongan Mustahik)

| Atribut Audit | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Fase / Scope** | Fase 1 — Katalog Edukasi Fiqh (5 Artikel Ensiklopedia) & 8 Golongan Mustahik |
| **QA Lead / Auditor** | Iqbal Pratama Taufiq (Main Task 1 — PM, QA & Documentation) |
| **Tanggal Audit** | 18 Desember 2026 |
| **Branch Diperiksa** | `staging` (disinkronkan dengan `origin/staging` @ `33bd535`) |
| **Branch Laporan QA** | `docs/iqbal-qa-fase-1` |
| **Dokumen Acuan** | `docs_fase_implementasi/api-contract.json`, `docs_fase_implementasi/AGENTS.md`, `docs_fase_implementasi/fases/FASE_1_EDUKASI_FIQH.md`, Playbook & Roadmap V2.1 |
| **Status Release Gate** | **DITOLAK / BLOCKED** (Belum memenuhi syarat lulus QA Fase 1 untuk merge & rilis staging) |

> **Kepatuhan Boundary Rule:** Audit dilakukan secara *read-only* terhadap kode aplikasi; **tidak ada satu pun perubahan** yang dilakukan pada direktori `client/` maupun `server/`.

---

## 1. Ringkasan Status Repositori Saat Audit

1. Commit terakhir di `origin/staging` (`33bd535`) adalah **Merge PR #1 (`feat/sultan-be-fase-0`)** yang berisi fondasi **Fase 0 Backend** (`GET /api/v1/health`, Auth JWT HS256, Profil, dan migrasi awal `001–003`).
2. Belum ada branch atau Pull Request **Fase 1** (`feat/sultan-be-fase-1` maupun `feat/andre-fe-fase-1`) yang masuk ke `origin` maupun `staging`.
3. Direktori `client/` masih kosong (hanya `.gitkeep`), termasuk pada branch remote `origin/feat/andre-fe-fase-0` (`49bd539`).
4. Spesifikasi resmi Fase 1 (`docs_fase_implementasi/fases/FASE_1_EDUKASI_FIQH.md`) telah disusun pada branch ini sebagai acuan tunggal bagi Sultan, Andre, dan Team Jurnal sebelum PR Fase 1 dibuka.

---

## 2. Tabel Hasil Review QA Fase 1

| Area | Status Lulus/Gagal | Severity | Lokasi File | Temuan & Rekomendasi Perbaikan |
| :--- | :---: | :---: | :--- | :--- |
| **Backend — Database & Seeder (`edukasi_zakat` 13 baris: 5 artikel + 8 mustahik)** | **Gagal** | **Critical (Blocker)** | `server/migrations/001_initial_schema.sql`<br>`server/migrations/002_align_schema_and_indexes.sql`<br>`server/package.json` | **Temuan:** Belum ada file seeder (`server/seed.js`, `server/src/data/seedData.js`) maupun script `"seed"` di `server/package.json`. Selain itu, terdapat **ketidakselarasan skema terhadap Roadmap V2.1**: `001_initial_schema.sql` memisahkan `edukasi_zakat` dan `mustahik_zakat` menjadi 2 tabel terpisah serta belum memiliki kolom `isi_dalil_arab`, `dalil_latin`, `terjemahan`, `deskripsi`, `sumber_rujukan`, dan `urutan`.<br>**Rekomendasi:** Pada branch `feat/sultan-be-fase-1`, selaraskan skema tabel `edukasi_zakat` mengacu pada `FASE_1_EDUKASI_FIQH.md` & Roadmap V2.1 (5 tabel utama), lalu buat `seedData.js` & `seed.js` idempoten (`ON CONFLICT (slug) DO UPDATE`) untuk mengisi tepat **13 entri** (5 artikel ensiklopedia + 8 mustahik) + 1 akun demo `zahra@sakinahzakat.id`. |
| **Backend — Endpoint API Edukasi (`/edukasi`, `/edukasi/mustahik`, `/edukasi/:slug`, format `{ success, message, data }`, & `404`)** | **Gagal** | **Critical (Blocker)** | `server/index.js`<br>`server/src/utils/response.js`<br>`server/src/middlewares/errorHandler.js` | **Temuan:** Pada `server/index.js`, route yang terdaftar baru `/api/v1/health`, `/api/v1/auth`, dan `/api/v1/profile`. Belum ada `EdukasiModel.js`, `EdukasiZakatController.js`, dan `edukasiRoutes.js`, sehingga seluruh panggilan ke `/api/v1/edukasi*` saat ini jatuh ke `notFoundHandler` (`404`). *(Catatan positif Fase 0: helper `sendSuccess`/`sendError` di `response.js` dan `phase0.test.js` sudah mengunci format top-level `{ success, message, data }` secara ketat.)*<br>**Rekomendasi:** Implementasikan 3 endpoint Fase 1 sesuai `api-contract.json` & `FASE_1_EDUKASI_FIQH.md`. Daftarkan `GET /mustahik` **sebelum** `GET /:slug` di Express 5 router agar tidak bentrok, dan pastikan slug tidak valid mengembalikan `404` dengan `{ success: false, message: "Materi edukasi tidak ditemukan", data: null }`. |
| **Backend — Caching Header (`X-Cache: MISS` → `HIT`)** | **Gagal** | **High** | `server/src/utils/`<br>`server/index.js` | **Temuan:** Belum ada modul `server/src/utils/cache.js` (`memoryCache` TTL 5 menit) dan belum ada pengaturan header `X-Cache` di seluruh `server/src/`.<br>**Rekomendasi:** Implementasikan `memoryCache` (TTL 5 menit) di `server/src/utils/cache.js` dan terapkan pada endpoint GET publik `/api/v1/edukasi*` sehingga panggilan pertama mengembalikan `X-Cache: MISS` dan panggilan kedua mengembalikan `X-Cache: HIT`. Tambahkan verifikasi otomatisnya di `server/tests/api.test.js`. |
| **Frontend — Halaman, Komponen & Build/Lint (`HomePage`, `EdukasiPage`, `EdukasiDetailPage`, `DalilCard`, `MustahikGrid`)** | **Gagal** | **Critical (Blocker)** | `client/.gitkeep` | **Temuan:** Direktori `client/` pada `staging` (`33bd535`) dan bahkan `origin/feat/andre-fe-fase-0` (`49bd539`) masih kosong (hanya `.gitkeep`). Tidak ada `client/package.json`, setup React 19 + Vite + Tailwind CSS v4, maupun kelima komponen/halaman target sehingga `npm run build` dan `npm run lint` belum dapat dijalankan.<br>**Rekomendasi:** Selesaikan dan merge PR Fase 0 Frontend (`feat/andre-fe-fase-0`) ke `staging` terlebih dahulu, kemudian ajukan PR Fase 1 (`feat/andre-fe-fase-1`) yang mencakup `HomePage`, `EdukasiPage`, `EdukasiDetailPage`, `DalilCard`, dan `MustahikGrid` serta lulus `npm run lint` (0 error) dan `npm run build`. |
| **Frontend — Standar Teks Arab (`dir="rtl" lang="ar"`), Transliterasi Latin & Terjemahan Kemenag RI** | **Gagal** | **High** | `client/.gitkeep` | **Temuan:** Karena komponen `DalilCard`, `MustahikGrid`, dan `EdukasiDetailPage` belum tersedia di `client/`, kepatuhan atribut `dir="rtl" lang="ar"`, transliterasi Latin, dan terjemahan resmi Kemenag RI belum terimplementasi dan belum dapat diverifikasi.<br>**Rekomendasi:** Gunakan atribut eksplisit `dir="rtl" lang="ar"` dengan class `.font-arabic` pada setiap teks Arab berharakat, tampilkan transliterasi Latin miring, serta gunakan terjemahan resmi Kemenag RI sesuai `FASE_1_EDUKASI_FIQH.md`. |
| **PM / Governance — Alur Branch `staging` vs `main` & Dokumen Spesifikasi Fase 1** | **Lulus (Tindakan Perbaikan Selesai di Branch Ini)** | **Medium** | `docs_fase_implementasi/fases/FASE_1_EDUKASI_FIQH.md`<br>`docs/QA_REVIEW_FASE_1.md` | **Temuan:** Sebelumnya `FASE_1_EDUKASI_FIQH.md` belum tersedia di `docs_fase_implementasi/fases/`, `staging` lokal tertinggal dari `origin/staging`, dan PR #1 sempat langsung ter-merge hingga `origin/main` (`33bd535`).<br>**Rekomendasi:** `FASE_1_EDUKASI_FIQH.md` dan `QA_REVIEW_FASE_1.md` telah ditambahkan di `docs/iqbal-qa-fase-1` untuk di-merge ke `staging`. Selanjutnya seluruh PR Fase 0–5 wajib ditujukan ke `staging` saja; merge `staging → main` ditahan hingga rilis final / Code Freeze H-19. |

---

## 3. Daftar Tindak Lanjut (Action Items Sebelum Re-QA Fase 1)

### A. Main Task 2 — Sultan Ghati (`server/`, branch `feat/sultan-be-fase-1`)
1. Selaraskan skema tabel `edukasi_zakat` agar menampung **13 baris** (5 artikel ensiklopedia + 8 asnaf) lengkap dengan kolom `isi_dalil_arab`, `dalil_latin`, `terjemahan`, `deskripsi`, `sumber_rujukan`, dan `urutan` sesuai `FASE_1_EDUKASI_FIQH.md` & Playbook V2.1.
2. Buat `server/src/utils/cache.js` (`memoryCache` TTL 5 menit, header `X-Cache: MISS/HIT`).
3. Implementasikan `EdukasiModel.js`, `EdukasiZakatController.js`, dan `edukasiRoutes.js` (`/edukasi`, `/edukasi/mustahik` sebelum `/edukasi/:slug`).
4. Buat `server/src/data/seedData.js` & `server/seed.js` idempoten (13 entri `edukasi_zakat` + akun demo `zahra@sakinahzakat.id` / `Password123!`) dan tambahkan script `"seed"` di `server/package.json`.
5. Tambahkan pengujian otomatis Fase 1 di `server/tests/api.test.js` dan pastikan `npm run migrate && npm run seed && npm test` lulus 100% sebelum membuka PR ke `staging`.

### B. Main Task 3 — Muhamad Andre Syarif (`client/`, branch `feat/andre-fe-fase-0` & `feat/andre-fe-fase-1`)
1. Selesaikan dan merge PR Fase 0 Frontend (`feat/andre-fe-fase-0`) ke `staging` terlebih dahulu.
2. Buat branch `feat/andre-fe-fase-1` dari `staging` untuk mengimplementasikan `DalilCard.jsx`, `MustahikGrid.jsx`, `HomePage.jsx`, `EdukasiPage.jsx`, dan `EdukasiDetailPage.jsx`.
3. Pastikan seluruh teks Arab memakai `dir="rtl" lang="ar"`, disertai transliterasi Latin dan terjemahan resmi Kemenag RI, serta dilengkapi loading skeleton dan error state ("Coba Lagi").
4. Pastikan `npm run lint` (`0 error`) dan `npm run build` sukses sebelum membuka PR ke `staging`.

### C. Skuad 2 — Team Jurnal (Moch Falik Habi Annawa & Muhammad Idrys Marbawi)
1. Validasi 100% ketepatan harakat Arab, transliterasi Latin, dan terjemahan resmi Kemenag RI untuk 5 artikel ensiklopedia dan 8 golongan mustahik (QS. At-Taubah: 60) pada `FASE_1_EDUKASI_FIQH.md` dan `seedData.js`.

---

## 4. Checklist Re-Verification (Sign-Off Re-QA Fase 1)

Diisi ulang oleh QA Lead (Iqbal) setelah PR `feat/sultan-be-fase-1` dan `feat/andre-fe-fase-1` masuk ke `staging`:

- [ ] `SELECT COUNT(*) FROM edukasi_zakat;` mengembalikan tepat `13` (`5` artikel ensiklopedia + `8` golongan mustahik).
- [ ] `GET /api/v1/edukasi` mengembalikan `200 OK`, format `{ success, message, data }`, `X-Cache: MISS` (panggilan ke-1) → `X-Cache: HIT` (panggilan ke-2).
- [ ] `GET /api/v1/edukasi/mustahik` mengembalikan `200 OK` dengan `dalil_utama` QS. At-Taubah: 60 + 8 asnaf dan `X-Cache: HIT`.
- [ ] `GET /api/v1/edukasi/:slug` valid mengembalikan `200 OK`; slug tidak valid mengembalikan `404` dengan `{ success: false, message, data: null }`.
- [ ] `cd server && npm test` lulus 100%.
- [ ] `cd client && npm run lint && npm run build` lulus tanpa error.
- [ ] Inspeksi DOM/kode memastikan `HomePage`, `EdukasiPage`, `EdukasiDetailPage`, `DalilCard`, dan `MustahikGrid` menampilkan teks Arab `dir="rtl" lang="ar"`, transliterasi Latin, dan terjemahan Kemenag RI secara rapi (360px–desktop).
- [ ] Keputusan Re-QA: `[ ] LULUS — Siap Merge ke staging` / `[x] DITOLAK — Masih Terdapat Blocker`.
