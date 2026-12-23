# Catatan Review QA — Fase 4 (FAQ Kontemporer 22 Pertanyaan, Pencarian GIN FTS & 8 Rujukan Fiqh)

| Atribut Audit | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Fase / Scope** | Fase 4 — FAQ Interaktif (22 Pertanyaan dalam 4 Kategori), GIN Full-Text Search & 8 Rujukan Kitab Fiqh |
| **QA Lead / Auditor** | Iqbal Pratama Taufiq (Main Task 1 — PM, QA & Documentation) |
| **Tanggal Audit** | 23 Desember 2026 |
| **Branch Diperiksa** | `staging` (`7b7cc0c` — setelah Merge PR #14, #15 `feat/sultan-be-fase-4`, & #16) |
| **Branch Laporan QA** | `docs/iqbal-qa-fase-4` |
| **Dokumen Acuan** | `docs_fase_implementasi/fases/FASE_4_FAQ_SEARCH.md`, `docs_fase_implementasi/api-contract.json`, `docs_fase_implementasi/AGENTS.md`, Playbook & Roadmap V2.1 |
| **Status Backend Fase 4 (`server/`)** | **LULUS (Audit Kode, Migrasi GIN FTS, 22 FAQ, 8 Rujukan & Test Integrasi)** *(1 catatan minor optimasi indeks)* |
| **Status Frontend Fase 4 (`client/`)** | **GAGAL / BLOCKED** *(PR `feat/andre-fe-fase-4` belum masuk `staging`)* |
| **Keputusan Release Gate Fase 4** | **DITOLAK / BLOCKED** *(Menunggu PR `feat/andre-fe-fase-4` & uji integrasi end-to-end)* |

> **Kepatuhan Boundary Rule:** Audit dilakukan secara *read-only* terhadap kode sumber aplikasi; **tidak ada satu pun perubahan** yang dilakukan pada direktori `client/` maupun `server/`.

---

## 1. Ringkasan Status Repositori & Hasil Verifikasi Data

1. **Backend Fase 4 (`feat/sultan-be-fase-4` @ `ded8bb5`, PR #15)** sudah ter-merge ke `staging` (`7b7cc0c`) dengan kualitas implementasi sangat baik:
   - Verifikasi terprogram terhadap `server/src/data/seedData.js` mengonfirmasi tepat **22 FAQ unik** (`Zakat Profesi: 6`, `Harta Simpanan: 6`, `Bisnis Modern: 5`, `Mustahik: 5`) dan **8 rujukan unik** (`KITAB-FIQH-ZAKAT-QARADHAWI` s.d. `SK-BAZNAS-NISAB`).
   - Indeks GIN Full-Text Search (`idx_faq_zakat_fts_simple`) pada `007_faq_fts_and_rujukan.sql` selaras 100% dengan query hybrid FTS + `ILIKE` + `ts_rank` di `FaqModel.search()`.
   - Seluruh 4 endpoint `/api/v1/faq`, `/faq/search`, `/faq/kategori`, dan `/faq/rujukan` sudah terdaftar di `server/index.js`, dilindungi `express-validator`, memakai amplop `{ success, message, data }`, dan tercakup dalam test integrasi `server/tests/api.test.js` (baris 437–536).
2. **Frontend Fase 4 (`client/`)** belum diimplementasikan di `staging` (`7b7cc0c`): `client/src/hooks/useDebounce.js` dan `faqService` di `client/src/services/api.js` belum ada, serta `client/src/pages/FaqPage.jsx` masih berupa pratinjau statis Fase 0 (52 baris berbasis `mockData.json`).
3. **Catatan Governance Branch:** Branch `docs/iqbal-qa-fase-3` (`8da5003` — berisi `regression-nisab-15.test.js`, `SOP_UPDATE_MASTER_NISAB.md`, `FASE_3_KALKULATOR_ZAKAT.md`, & `BERITA_ACARA_SERAH_TERIMA_2.md`) belum ter-merge ke `staging` (`7b7cc0c`).

---

## 2. Tabel Hasil Review QA Fase 4

| Area | Status Lulus/Gagal | Severity | Lokasi File | Temuan & Rekomendasi Perbaikan |
| :--- | :---: | :---: | :--- | :--- |
| **Backend — Kelengkapan 22 FAQ (4 Kategori) & 8 Rujukan Kitab/Regulasi** | **Lulus** | **Info** | `server/src/data/seedData.js` (baris 538–865)<br>`server/seed.js` (baris 148–216) | **Temuan:** Terverifikasi tepat **22 FAQ** (`Zakat Profesi: 6`, `Harta Simpanan: 6`, `Bisnis Modern: 5`, `Mustahik: 5`, seluruh slug unik, memakai standar nisab `Rp119 jt` / `Rp9.916.667` / `Rp37.500` & mencantumkan `rujukan_dalil`) dan **8 rujukan** (4 kitab fiqh muktamad + Fatwa MUI No. 3/2003 + UU No. 23/2011 + PMA No. 52/2014 + SK BAZNAS RI), lengkap upsert idempoten di `seed.js`.<br>**Rekomendasi:** Serahkan daftar 22 FAQ & 8 rujukan ini kepada Team Jurnal (Falik & Idrys) untuk konfirmasi final kesesuaian redaksi syariat. |
| **Backend — 4 Endpoint API FAQ (`/faq`, `/search`, `/kategori`, `/rujukan`) & Validasi** | **Lulus** | **Info** | `server/src/routes/faqRoutes.js`<br>`server/src/controllers/FAQController.js`<br>`server/index.js` (baris 95)<br>`server/tests/api.test.js` (baris 437–536) | **Temuan:** Keempat endpoint terdaftar eksplisit, menggunakan `sendSuccess`/`sendError` (`{ success, message, data }`), `X-Cache: MISS/HIT` aktif pada `/faq`, `/kategori`, `/rujukan`, validasi `q` minimal 2 karakter (`400` jika tidak valid), dan seluruh skenario kunci (`kripto`, `KRIPTO`, `saham`, `KPR`, `emas`, `THR`, `online`, `tidakada123`) sudah diuji di `api.test.js`.<br>**Rekomendasi:** Pertahankan; jalankan `npm run migrate && npm run seed && npm test` pada environment PostgreSQL untuk verifikasi runtime pasca-integrasi FE. |
| **Backend — Migrasi & Indeks GIN Full-Text Search** | **Lulus (Catatan Minor)** | **Low** | `server/migrations/007_faq_fts_and_rujukan.sql`<br>`server/migrations/002_align_schema_and_indexes.sql`<br>`server/src/models/FaqModel.js` | **Temuan:** Indeks `idx_faq_zakat_fts_simple` (`to_tsvector('simple', pertanyaan + jawaban + rujukan_dalil)`) di migrasi `007` cocok 100% dengan query `FaqModel.search()`. Namun indeks GIN lama `idx_faq_zakat_fts` (`'indonesian'`) dari migrasi `002` masih tersisa sehingga terdapat 2 indeks GIN di `faq_zakat`.<br>**Rekomendasi:** Opsional (non-blocker): di Fase 5 hardening/cleanup, Sultan dapat menghapus indeks lama `idx_faq_zakat_fts` via `DROP INDEX IF EXISTS` bila tidak lagi dipakai. |
| **Frontend — Hook `useDebounce.js` (280 ms) & `faqService` di `api.js`** | **Gagal** | **Critical (Blocker)** | `client/src/hooks/` *(belum ada `useDebounce.js`)*<br>`client/src/services/api.js` | **Temuan:** `client/src/hooks/useDebounce.js` belum dibuat dan `client/src/services/api.js` belum mengekspor `faqService` (`getAll`, `search`, `getKategori`, `getRujukan`).<br>**Rekomendasi:** Pada PR `feat/andre-fe-fase-4`, tambahkan `useDebounce(value, 280)` dan `faqService` sesuai `FASE_4_FAQ_SEARCH.md`. |
| **Frontend — `FaqPage.jsx` (Live Search, Filter Kategori Scroll-Horizontal, Accordion Single/Multi, Empty State & 8 Kartu `#rujukan`)** | **Gagal** | **Critical (Blocker)** | `client/src/pages/FaqPage.jsx` | **Temuan:** `FaqPage.jsx` masih berupa pratinjau statis Fase 0 (52 baris berbasis `mockData.json`). Belum memiliki live search bar + tombol clear (`X`), filter kategori pill horizontal-scroll + jumlah item, toggle single/multi-expand accordion, empty state + tag saran (`#kripto`, `#saham`, `#KPR`, `#emas`, `#THR`, `#online`), maupun seksi `#rujukan` 8 kartu rujukan dari API.<br>**Rekomendasi:** Implementasikan `FaqPage.jsx` lengkap sesuai `FASE_4_FAQ_SEARCH.md` (pastikan query `< 2` karakter kembali ke `faqService.getAll` agar tidak memicu `400` dari `/faq/search`), lalu verifikasi `npm run lint` (`0 error`) dan `npm run build`. |
| **Governance — Merge PR `docs/iqbal-qa-fase-3` ke `staging`** | **Catatan (Perlu Tindak Lanjut)** | **Medium** | Branch `origin/docs/iqbal-qa-fase-3` (`8da5003`) | **Temuan:** Deliverable Fase 3 Iqbal (`server/tests/regression-nisab-15.test.js`, `docs/SOP_UPDATE_MASTER_NISAB.md`, `FASE_3_KALKULATOR_ZAKAT.md`, `BERITA_ACARA_SERAH_TERIMA_2.md`) belum di-merge ke `staging` (`7b7cc0c`).<br>**Rekomendasi:** Merge PR `docs/iqbal-qa-fase-3` ke `staging` agar `regression-nisab-15.test.js` ikut tereksekusi terhadap `ZakatCalculatorController.js` milik Sultan sebelum masuk Fase 5. |

---

## 3. Matriks Verifikasi Cakupan Kata Kunci Pencarian FTS (`seedData.js`)

Hasil inspeksi terprogram terhadap 22 entri `faqZakatData` di `staging` (`7b7cc0c`):

| Kata Kunci Uji | Target | Jumlah Match Terverifikasi | Catatan Cakupan | Status |
| :--- | :---: | :---: | :--- | :---: |
| `kripto` | `>= 1` | `1` | `faq-bisnis-zakat-aset-kripto` | **Lulus** |
| `KRIPTO` (case-insensitive) | Sama dengan `kripto` | `1` | Konsisten case-insensitive via `simple` FTS + `ILIKE` | **Lulus** |
| `saham` | `>= 1` | `2` | `faq-bisnis-zakat-saham`, `faq-bisnis-reksadana-dan-sukuk` | **Lulus** |
| `KPR` | `>= 1` | `1` | `faq-simpanan-cicilan-kpr-pengurang-maal` | **Lulus** |
| `emas` | `>= 1` | `4` | Mencakup profesi, perhiasan/batangan, simpanan, kripto | **Lulus** |
| `THR` | `>= 1` | `1` | `faq-profesi-thr-dan-bonus` | **Lulus** |
| `online` | `>= 1` | `2` | `faq-bisnis-umkm-dan-toko-online`, `faq-mustahik-bayar-zakat-online` | **Lulus** |
| `tidakada123` (empty state) | `0` | `0` | Memicu empty state + saran kata kunci di FE | **Lulus** |

---

## 4. Checklist Re-Verification (Sign-Off Re-QA Fase 4)

Diisi ulang setelah PR `feat/andre-fe-fase-4` masuk ke `staging`:

- [x] Backend: `GET /api/v1/faq` (`22` item), `/faq/kategori` (`4` kategori: `6/6/5/5`), `/faq/rujukan` (`8` rujukan), `/faq/search` (GIN FTS + `ILIKE` + validasi `400`), & `api.test.js` tersedia di `staging`.
- [ ] Frontend: `client/src/hooks/useDebounce.js` (`280 ms`), `faqService` di `api.js`, & `client/src/pages/FaqPage.jsx` ter-merge ke `staging`.
- [ ] Uji UI `FaqPage.jsx`: live search debounced, clear (`X`), filter kategori horizontal-scroll di `360px`, accordion single & multi-expand, empty state + tag `#kripto`/`#saham`/`#KPR`/`#emas`/`#THR`/`#online`, dan 8 kartu `#rujukan` lulus.
- [ ] `cd client && npm run lint && npm run build` lulus (`0 error`), serta `cd server && npm test` (termasuk `regression-nisab-15.test.js` setelah merge PR Fase 3 Iqbal) lulus 100%.
- [ ] Keputusan Re-QA Fase 4: `[ ] LULUS — Siap Lanjut Fase 5` / `[x] DITOLAK — Menunggu PR feat/andre-fe-fase-4`.
