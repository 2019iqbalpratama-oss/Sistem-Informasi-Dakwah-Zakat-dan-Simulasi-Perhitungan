# Catatan Review QA — Fase 2 (Panduan Ibadah, Niat, Kumpulan Doa & Verifikasi 8 Audio Statis)

| Atribut Audit | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Fase / Scope** | Fase 2 — Panduan Tata Cara, Niat, Kumpulan Doa (12 Item) & 8 Audio Doa Statis |
| **QA Lead / Auditor** | Iqbal Pratama Taufiq (Main Task 1 — PM, QA & Documentation) |
| **Tanggal Audit** | 21 Desember 2026 |
| **Branch Diperiksa** | `staging` (`f5b09d6` — setelah Merge PR #4, #5, #6) |
| **Branch Laporan QA** | `docs/iqbal-qa-fase-2` |
| **Dokumen Acuan** | `docs_fase_implementasi/fases/FASE_2_PANDUAN_DOA.md`, `docs_fase_implementasi/api-contract.json`, `docs_fase_implementasi/AGENTS.md`, Playbook & Roadmap V2.1 |
| **Status Gate Fase 1 (Re-Check pada `f5b09d6`)** | **TERIMPLEMENTASI BAIK** (PR #4 BE & PR #6 FE sudah masuk `staging`: 13 entri `edukasi_zakat`, `X-Cache: MISS/HIT`, route `/mustahik` sebelum `/:slug`, serta 5 komponen/halaman FE dengan `dir="rtl" lang="ar"`) |
| **Status Release Gate Fase 2** | **DITOLAK / BLOCKED** (PR Fase 2 BE `feat/sultan-be-fase-2` & FE `feat/andre-fe-fase-2` belum masuk `staging`) |

> **Kepatuhan Boundary Rule:** Audit dilakukan secara *read-only* terhadap kode sumber aplikasi; **tidak ada satu pun perubahan** pada `client/` maupun `server/`.

---

## 1. Ringkasan Audit Fase 2 pada `staging` (`f5b09d6`)

1. Commit terbaru pada `staging` (`f5b09d6`) saat ini mencakup **Fase 0 & Fase 1** lengkap (`feat/sultan-be-fase-0`, `feat/sultan-be-fase-1`, `feat/andre-fe-fase-0`, dan `feat/andre-fe-fase-1`).
2. Belum ada branch maupun Pull Request **Fase 2** (`feat/sultan-be-fase-2` maupun `feat/andre-fe-fase-2`) di `origin` maupun `staging`.
3. Halaman `client/src/pages/PanduanDoaPage.jsx` yang ada saat ini masih merupakan pratinjau statis Fase 0 (43 baris, membaca `mockData.json`), belum terhubung API dan belum memiliki stepper 4 langkah, tab Niat/Doa, tombol Salin Doa, maupun `AudioDoaPlayer.jsx`.
4. Direktori `client/public/audio/` belum dibuat dan 8 berkas `.mp3` fisik belum tersedia.
5. Spesifikasi resmi `docs_fase_implementasi/fases/FASE_2_PANDUAN_DOA.md` dan `docs/BERITA_ACARA_SERAH_TERIMA_1.md` telah diterbitkan pada branch ini sebagai kontrak tunggal bagi Sultan, Andre, dan Team Jurnal sebelum PR Fase 2 dibuka.

---

## 2. Tabel Hasil Review QA Fase 2

| Area | Status Lulus/Gagal | Severity | Lokasi File | Temuan & Rekomendasi Perbaikan |
| :--- | :---: | :---: | :--- | :--- |
| **Backend — Data Seeder 12 Item `panduan_doa` (`4` `tata_cara` + `5` `niat` + `3` `doa`)** | **Gagal** | **Critical (Blocker)** | `server/src/data/seedData.js`<br>`server/seed.js`<br>`server/migrations/001_initial_schema.sql` | **Temuan:** `server/src/data/seedData.js` baru memuat `edukasiZakatData` (13 item Fase 1) dan `demoUserData`; belum ada `panduanDoaData` (12 item). Selain itu, `001_initial_schema.sql` masih memisahkan tabel `panduan_zakat`, `niat_zakat`, dan `doa_zakat` tanpa tabel terpadu `panduan_doa` dan tanpa kolom `audio_url`.<br>**Rekomendasi:** Pada `feat/sultan-be-fase-2`, buat migrasi penyelarasan tabel `panduan_doa` sesuai `FASE_2_PANDUAN_DOA.md`, lalu tambahkan `panduanDoaData` (4 `tata_cara` `audio_url: null`, 5 `niat`, 3 `doa` dengan 8 path `/audio/*.mp3`) & proses upsert idempoten di `server/seed.js`. |
| **Backend — Endpoint API Panduan (`/panduan`, `/niat`, `/doa`, `/:id`) & Validasi** | **Gagal** | **Critical (Blocker)** | `server/index.js`<br>`server/src/routes/`<br>`server/tests/api.test.js` | **Temuan:** Pada `server/index.js`, baru terdaftar `/api/v1/health`, `/auth`, `/profile`, dan `/edukasi`. Belum ada `PanduanDoaModel.js`, `PanduanDoaController.js`, `panduanRoutes.js`, maupun test integrasi Fase 2 di `api.test.js`.<br>**Rekomendasi:** Implementasikan 4 endpoint `/api/v1/panduan*` dengan `express-validator`, daftarkan `/niat` dan `/doa` **sebelum** `/:id`, kembalikan format `{ success, message, data }` (termasuk `grouped: { tata_cara, niat, doa }` pada `/panduan`), dan tambahkan test integrasi Fase 2 di `server/tests/api.test.js`. |
| **Cross-Check 8 Path Audio Statis BE ↔ FE (`/audio/*.mp3`)** | **Gagal** | **Critical (Blocker)** | `server/src/data/seedData.js`<br>`client/public/audio/` *(belum ada)* | **Temuan:** `0/8` path `audio_url` tersedia di `seedData.js` dan folder `client/public/audio/` belum ada (`0/8` file fisik `.mp3`). Rincian verifikasi tercatat pada **Bagian 3 (Log Cross-Check 8 Audio)** di bawah.<br>**Rekomendasi:** Sultan mengunci tepat 8 string `audio_url` di `seedData.js` dan Andre menempatkan tepat 8 file `.mp3` terkompresi di `client/public/audio/` dengan penamaan 100% identik sesuai `FASE_2_PANDUAN_DOA.md`. |
| **Frontend — `AudioDoaPlayer.jsx` (Path `'/'` + `'http'` & Fallback Web Speech API)** | **Gagal** | **Critical (Blocker)** | `client/src/components/AudioDoaPlayer.jsx` *(belum ada)* | **Temuan:** Komponen `AudioDoaPlayer.jsx` belum ada di `client/src/components/`.<br>**Rekomendasi:** Pada `feat/andre-fe-fase-2`, buat `AudioDoaPlayer.jsx` yang menerima `audioUrl` baik diawali `'/'` (aset lokal) maupun `'http'` (perbaikan Audit V2.1 #1), menyediakan kontrol Play/Pause/Resume/Stop + loading state, fallback otomatis ke `window.speechSynthesis`, serta cleanup saat unmount. |
| **Frontend — `PanduanDoaPage.jsx` (Stepper 4 Langkah, Tab Niat/Doa, Salin Doa + Toast, `dir="rtl"`)** | **Gagal** | **High** | `client/src/pages/PanduanDoaPage.jsx`<br>`client/src/services/api.js` | **Temuan:** `PanduanDoaPage.jsx` masih pratinjau statis Fase 0 berbasis `mockData.json` (belum ada stepper 4 langkah, tab Niat/Doa, tombol Salin Doa + `ToastNotification`, maupun `panduanApi` di `api.js`). Selain itu, pada baris 32 pratinjau saat ini elemen teks Arab hanya memakai `lang="ar"` tanpa `dir="rtl"`.<br>**Rekomendasi:** Tambahkan `panduanApi` di `client/src/services/api.js`, bangun ulang `PanduanDoaPage.jsx` live sesuai `FASE_2_PANDUAN_DOA.md`, pastikan seluruh teks Arab memakai `dir="rtl" lang="ar"`, dan verifikasi `npm run lint` (`0 error`) serta `npm run build`. |
| **Verifikasi Eksekusi `npm run lint` (FE) & `npm test` (BE) Fase 2** | **Gagal (Tertunda)** | **High** | `client/package.json`<br>`server/package.json` | **Temuan:** Modul Fase 2 belum tersedia di `staging` (`f5b09d6`) dan `node_modules` lokal belum terpasang pada workspace audit read-only ini, sehingga eksekusi test/lint Fase 2 belum dapat dinyatakan lulus.<br>**Rekomendasi:** Jalankan verifikasi `npm run lint && npm run build` (client) dan `npm run migrate && npm run seed && npm test` (server) setelah PR Fase 2 Sultan & Andre masuk ke `staging`. |
| **Governance — Sinkronisasi Dokumentasi `docs/iqbal-qa-fase-1` ke `staging`** | **Catatan (Perlu Perhatian)** | **Medium** | `docs_fase_implementasi/fases/`<br>`docs/` | **Temuan:** PR #3 (`docs/iqbal-qa-fase-1`, commit `a35bdc5`) sebelumnya di-merge ke `origin/main` (`a561b8e`), bukan ke `origin/staging`, sehingga pada `staging` (`f5b09d6`) dokumen `FASE_1_EDUKASI_FIQH.md` dan `QA_REVIEW_FASE_1.md` tidak ikut muncul.<br>**Rekomendasi:** Pastikan PR `docs/iqbal-qa-fase-2` ini ditargetkan ke base branch **`staging`**, dan lakukan penyelarasan agar seluruh dokumen fase berada di `staging` secara konsisten. |

---

## 3. Log Verifikasi Cross-Check 8 Path Audio BE ↔ FE

Acuan baku berdasarkan `docs_fase_implementasi/fases/FASE_2_PANDUAN_DOA.md` dan **Playbook V2.1**:

| No | Jenis | Slug Item | Path `audio_url` Terkunci | Ada di `server/src/data/seedData.js`? | Ada di `client/public/audio/`? | Status Match |
| :---: | :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | `niat` | `niat-zakat-fitrah-diri` | `/audio/niat-zakat-fitrah-diri.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 2 | `niat` | `niat-zakat-fitrah-keluarga` | `/audio/niat-zakat-fitrah-keluarga.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 3 | `niat` | `niat-zakat-fitrah-istri` | `/audio/niat-zakat-fitrah-istri.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 4 | `niat` | `niat-zakat-maal` | `/audio/niat-zakat-maal.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 5 | `niat` | `niat-zakat-penghasilan` | `/audio/niat-zakat-penghasilan.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 6 | `doa` | `doa-muzaki` | `/audio/doa-muzaki.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 7 | `doa` | `doa-mustahik` | `/audio/doa-mustahik.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |
| 8 | `doa` | `doa-keberkahan-nabawi` | `/audio/doa-keberkahan-nabawi.mp3` | Belum (`Tidak`) | Belum (`Tidak`) | **Gagal** |

**Ringkasan Cross-Check Audio:** `0 / 8` sinkron (`BLOCKED` — menunggu PR `feat/sultan-be-fase-2` dan `feat/andre-fe-fase-2`).

---

## 4. Action Items Sebelum Re-QA Fase 2 & Sign-Off Serah Terima 1

1. **Sultan Ghati (Main Task 2 — `feat/sultan-be-fase-2` → PR ke `staging`):**
   - Buat migrasi tabel `panduan_doa`, model/controller/route `/api/v1/panduan*` (routing `/niat` & `/doa` sebelum `/:id` + `express-validator`), seed 12 item (`4` `tata_cara` + `5` `niat` + `3` `doa` + 8 `audio_url`), dan test Fase 2 di `server/tests/api.test.js`.
2. **Muhamad Andre Syarif (Main Task 3 — `feat/andre-fe-fase-2` → PR ke `staging`):**
   - Tambahkan 8 berkas `.mp3` ke `client/public/audio/`, buat `AudioDoaPlayer.jsx` (terima `'/'` & `'http'` + fallback Web Speech API), tambahkan `panduanApi` di `api.js`, dan selesaikan `PanduanDoaPage.jsx` (stepper 4 langkah, tab Niat/Doa, Salin Doa + toast, `dir="rtl" lang="ar"`).
3. **Moch Falik Habi Annawa & Muhammad Idrys Marbawi (Skuad 2 Team Jurnal):**
   - Konfirmasi validasi 100% dalil Fase 1 (5 artikel + 8 asnaf) & Fase 2 (12 item panduan/niat/doa) pada `docs/BERITA_ACARA_SERAH_TERIMA_1.md`.

---

## 5. Checklist Re-Verification (Sign-Off Re-QA Fase 2)

- [ ] `server/src/data/seedData.js` & database memuat tepat `12` item `panduan_doa` (`4` `tata_cara`, `5` `niat`, `3` `doa`).
- [ ] `8 / 8` path `audio_url` di `seedData.js` 100% cocok dengan 8 berkas fisik di `client/public/audio/`.
- [ ] `GET /api/v1/panduan`, `/niat`, `/doa`, `/:id` (termasuk `400` & `404`) lulus `npm test`.
- [ ] `AudioDoaPlayer.jsx` memutar path `'/'` & `'http'` tanpa error konsol dan fallback ke Web Speech API saat file tidak tersedia.
- [ ] `PanduanDoaPage.jsx` lulus uji stepper 4 langkah, tab Niat/Doa, tombol Salin Doa (+ toast), `dir="rtl" lang="ar"`, serta `npm run lint` (`0 error`) dan `npm run build`.
- [ ] Berita Acara **Titik Serah Terima 1** (`docs/BERITA_ACARA_SERAH_TERIMA_1.md`) berstatus **FINAL / DISETUJUI**.
