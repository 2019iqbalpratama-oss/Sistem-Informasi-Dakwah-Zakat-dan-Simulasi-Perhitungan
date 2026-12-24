# Laporan Pengujian Teknis — Sakinah Zakat (v1.0.0)

| Atribut Laporan | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Penyusun / QA Lead** | Iqbal Pratama Taufiq (Main Task 1 — PM, QA & Release Lead) |
| **Tim Penguji & Dev** | Iqbal Pratama Taufiq, Sultan Ghati (`server/`), Muhamad Andre Syarif (`client/`) |
| **Tanggal Penyusunan** | 24 Desember 2026 |
| **Baseline Repositori** | Branch `staging` (`241c48e`, mencakup PR #1 s.d. PR #18 — Fase 0 s.d. Fase 4) |
| **Acuan Pengujian** | Playbook & Roadmap V2.1, `docs_fase_implementasi/AGENTS.md`, `docs_fase_implementasi/api-contract.json` |
| **Status Laporan** | **Fase Pengujian Lokal Terverifikasi — Menunggu Hasil Deploy Publik, Lighthouse & Uji 4 Browser (Fase 5)** |

---

## 1. Ringkasan Eksekutif & Lingkungan Uji

### 1.1. Lingkungan Pengujian
| Komponen | Spesifikasi |
| :--- | :--- |
| **Runtime Node.js** | Node.js `v24.15.0` (minimum terkunci `>= 20.0.0`, ESM `"type": "module"`) |
| **Framework Backend** | Express `^5.1.0`, `pg` `^8.14.1`, `helmet` `^8.1.0`, `express-rate-limit` `^7.5.0`, `express-validator` `^7.2.1` |
| **Framework Frontend** | React `^19.0.0`, Vite `^6.2.4`, Tailwind CSS `^4.0.17`, React Router DOM `^7.4.0`, Axios `^1.8.4` |
| **Test Runner** | Built-in `node:test` + `node:assert/strict` + `supertest` `^7.0.0` |
| **URL Produksi Frontend** | `https://<diisi-saat-deploy-vercel-netlify>` *(Menunggu PR `feat/andre-fe-fase-5`)* |
| **URL Produksi Backend** | `https://<diisi-saat-deploy-api-https>` *(Menunggu PR `feat/sultan-be-fase-5`)* |

### 1.2. Ringkasan Cakupan Pengujian Otomatis (`server/tests/`)
Total suite pengujian otomatis di repositori mencapai **66 test case** (melampaui target minimum Roadmap V2.1 sebesar `20` automated test + `15` uji regresi batas nisab):

| Berkas Pengujian | Jumlah Test | Fokus Cakupan | Status Eksekusi Lokal (24 Des 2026) | Status Server Publik / PostgreSQL Live |
| :--- | :---: | :--- | :---: | :---: |
| `server/tests/calculator.test.js` | **18** | Pure functions `ZakatCalculatorService.js` (konstanta terkunci, Penghasilan, Maal, Emas, Fitrah, `Math.round`) | **18 / 18 LULUS (`0` fail, `1030 ms`)** | Lulus (independen DB) |
| `server/tests/regression-nisab-15.test.js` | **16** | `15` skenario edge-case batas nisab + `1` uji agregat `MAE = Rp 0` & `RMSE = Rp 0` | **16 / 16 LULUS (`REGRESSION_MODE=reference`)** | `[ ] Menunggu PUBLIC_API_URL` |
| `server/tests/phase0.test.js` | **13** | Health check, Register/Login/Logout JWT HS256, sanitasi HTML, Profile GET/PUT, ganti password, 404 | Siap dieksekusi (`npm test` dengan PostgreSQL aktif) | `[ ] Menunggu PostgreSQL Live` |
| `server/tests/api.test.js` | **19** | Integrasi Fase 0–4: Health, Demo Auth, 13 Edukasi/Mustahik (`X-Cache`), 12 Panduan/8 Audio, Kalkulator Stateless, 22 FAQ + GIN FTS + 8 Rujukan | Siap dieksekusi (`npm test` dengan PostgreSQL aktif) | `[ ] Menunggu PostgreSQL Live` |
| **Total Suite** | **66** | **End-to-End Backend & Akurasi Formula Zakat** | **34 / 34 Non-DB Lulus (100%)** | **Target: 66 / 66 (100%)** |

---

## 2. Rincian Automated Test Suite (`calculator.test.js`, `phase0.test.js`, & `api.test.js`)

### 2.1. Unit Test `server/tests/calculator.test.js` (18/18 LULUS — Terverifikasi Live)
Dijalankan dengan perintah `node --test server/tests/calculator.test.js` pada 24 Desember 2026:
- Konstanta terkunci (`85 gr`, `0.025`, `2.5 kg`, `3.5 L`, `Rp1.400.000`, `Rp15.000`, nisab `Rp119.000.000/thn`, `Rp9.916.667/bln`, fitrah `Rp37.500/jiwa`): **LULUS**.
- 5 edge-case Penghasilan (`P-01` s.d. `P-05`) + periode tahunan (`Rp119.000.000` → `Rp2.975.000`): **LULUS**.
- 6 edge-case Maal (`M-01` s.d. `M-06`) + Zakat Emas (`85 gr` vs `84 gr`): **LULUS**.
- 4 edge-case Fitrah (`F-01` s.d. `F-04`, termasuk harga ganjil `Rp14.333/kg` → `Rp107.499` integer penuh): **LULUS**.

### 2.2. Integration Test `server/tests/api.test.js` (19 Kasus) & `phase0.test.js` (13 Kasus)
Mencakup verifikasi amplop JSON ketat (`Object.keys(body).sort() === ['data', 'message', 'success']`) pada seluruh modul:
- **Fase 0:** `GET /health` (`200`), endpoint tak dikenal (`404`), register validasi (`400`/`201`/`409`), sanitasi tag HTML, login (`401`/`200` Bearer HS256), `GET/PUT /profile`, `PUT /profile/password`, logout token revocation (`200 → 401`), dan login akun demo `zahra@sakinahzakat.id`.
- **Fase 1:** `GET /edukasi` (`5` artikel, `X-Cache: MISS → HIT`), filter `?kategori=Zakat Fitrah`, `GET /edukasi/mustahik` (`8` golongan + `dalil_utama` QS. At-Taubah: 60), `GET /edukasi/:slug` (`200` & `404`).
- **Fase 2:** `GET /panduan` (`12` item, `grouped: 4/5/3`, `X-Cache`), validasi `?jenis` (`400`), `GET /panduan/niat` (`5` path `/audio/*.mp3`), `GET /panduan/doa` (`3` path `/audio/*.mp3`), `GET /panduan/:id` (`200`, `400`, `404`).
- **Fase 3:** `GET /kalkulator/nisab` (`sumber_acuan` & `updated_at`), `POST /kalkulator/hitung` (Penghasilan, Maal, Emas, Fitrah + verifikasi **stateless** tidak menambah baris tabel `simulasi_zakat`), validasi payload tidak valid (`400`).
- **Fase 4:** `GET /faq` (`22` item, `X-Cache`), `GET /faq/kategori` (`4` kategori: `6/6/5/5`), `GET /faq/search` (`kripto`/`KRIPTO`, `saham`, `KPR`, `emas`, `THR`, `online`, filter kategori, empty state `tidakada123` = `0`, validasi `q='a'` → `400`), `GET /faq/rujukan` (`8` rujukan).
- **Fase 5 (Target PR `feat/sultan-be-fase-5`):** Verifikasi `GET /api/v1/docs` (OpenAPI 3.0.3), security headers Helmet (`x-content-type-options: nosniff`), dan `RateLimit` header.

---

## 3. Tabel 15 Skenario Uji Regresi Batas Nisab (`MAE = Rp 0` & `RMSE = Rp 0`)

Skrip uji resmi: `server/tests/regression-nisab-15.test.js`.
Acuan standar: Emas `Rp1.400.000/gr` (`nisabTahunan = Rp119.000.000`, `nisabBulanan = Rp9.916.667`, kadar `2,5%`) & Beras `Rp15.000/kg` (`Rp37.500/jiwa`).

| Kode | Kategori | Skenario Edge-Case | Wajib (Exp) | Nominal Target (IDR) | Hasil Lokal / Unit (`calculator.test.js` & Ref) | Galat Lokal | Hasil Server Publik (`PUBLIC_API_URL`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `P-01` | Penghasilan | Tepat batas nisab bulanan (`Rp9.916.667`) | `true` | `Rp247.917` | `Rp247.917` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `P-02` | Penghasilan | `Rp 1` di bawah nisab bulanan (`Rp9.916.666`) | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `P-03` | Penghasilan | Bruto di atas nisab (`Rp15.000.000`) | `true` | `Rp375.000` | `Rp375.000` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `P-04` | Penghasilan | Bruto `Rp12 jt` − pengeluaran `Rp3 jt` (`Rp9 jt` < nisab) | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `P-05` | Penghasilan | Angka ganjil `Rp10.000.033` (pembulatan `Math.round`) | `true` | `Rp250.001` | `Rp250.001` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-01` | Maal | Tepat 85 gr emas (`Rp119.000.000`), `haul = true` | `true` | `Rp2.975.000` | `Rp2.975.000` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-02` | Maal | `Rp 1` di bawah nisab (`Rp118.999.999`), `haul = true` | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-03` | Maal | Di atas nisab (`Rp150.000.000`), `haul = false` | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-04` | Maal | Aset `Rp140 jt` − hutang `Rp21 jt` = tepat nisab (`Rp119 jt`) | `true` | `Rp2.975.000` | `Rp2.975.000` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-05` | Maal | Hutang (`Rp80 jt`) > Aset (`Rp50 jt`) → hasil `0` (non-negatif) | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `M-06` | Maal | Harga emas kustom `Rp1.500.000/gr` (nisab `Rp127.500.000`) | `true` | `Rp3.187.500` | `Rp3.187.500` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `F-01` | Fitrah | `0` jiwa (`Rp15.000/kg`) | `false` | `Rp0` | `Rp0` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `F-02` | Fitrah | `1` jiwa (`Rp15.000/kg`) | `true` | `Rp37.500` | `Rp37.500` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `F-03` | Fitrah | `4` jiwa (`Rp15.000/kg`) | `true` | `Rp150.000` | `Rp150.000` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |
| `F-04` | Fitrah | `3` jiwa harga beras ganjil `Rp14.333/kg` (integer penuh) | `true` | `Rp107.499` | `Rp107.499` (**LULUS**) | `Rp0` | `[ ] Diisi pasca-deploy` |

**Metrik Akurasi Agregat:**
- **Hasil Lokal / Unit / Referensi:** `15 / 15` lulus · **`MAE = Rp 0`** · **`RMSE = Rp 0`** · **`Max Error = Rp 0`**.
- **Hasil Server Publik (`PUBLIC_API_URL`):** `___ / 15` · `MAE = Rp ___` · `RMSE = Rp ___` *(diisi Iqbal setelah API publik aktif)*.

---

## 4. Benchmark Connection Pool Warm-Up, `X-Cache: HIT`, & GIN FTS FAQ

| Mekanisme Optimasi | Implementasi Terverifikasi di Kode | Target Performa (V2.1) | Hasil Pengukuran Produksi | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Connection Pool Warm-Up** | `warmUpDatabase()` (`SELECT 1` + preload `NisabModel.getAcuanHarga()`) di `server/server.js` & `pg.Pool` (`max: 10`, `idleTimeoutMillis: 30000`) di `server/src/config/database.js` | Menghilangkan lonjakan cold-start awal `~257 ms` | Startup warm-up: `___ ms` <br> Request #1 `/health`: `___ ms` | `[ ] Diukur di produksi` |
| **In-Memory Cache (`X-Cache`)** | `memoryCache` (TTL 5 menit) di `server/src/utils/cache.js` pada `/edukasi*`, `/panduan*`, `/faq`, `/faq/kategori`, `/faq/rujukan` | Panggilan ke-1 `X-Cache: MISS`, ke-2 `X-Cache: HIT` (`< 10 ms`) | MISS: `___ ms` <br> HIT: `___ ms` | `[ ] Diukur di produksi` |
| **PostgreSQL GIN FTS FAQ** | Indeks `idx_faq_zakat_fts_simple` (`007_faq_fts_and_rujukan.sql`) + hybrid `to_tsvector('simple', ...)` & `ILIKE` + `ts_rank` di `FaqModel.search()` | Pencarian akurat & case-insensitive `< 20 ms` | Rata-rata query FTS (`kripto`, `KPR`, `saham`): `___ ms` | `[ ] Diukur di produksi` |

---

## 5. Audit Google Lighthouse, Uji 4 Browser + HP `360px` & Smoke Test Auth JWT

### 5.1. Template Hasil Audit Google Lighthouse (PIC: Andre — Target >= 90)
| Halaman Uji | Mode | Performance (Target >= 90) | Accessibility (Target >= 90) | Best Practices | SEO | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Beranda) | Desktop | `___` | `___` | `___` | `___` | `[ ]` |
| `/` (Beranda) | Mobile | `___` | `___` | `___` | `___` | `[ ]` |
| `/kalkulator` | Desktop | `___` | `___` | `___` | `___` | `[ ]` |
| `/kalkulator` | Mobile | `___` | `___` | `___` | `___` | `[ ]` |
| `/edukasi` & `/panduan-doa` | Mobile | `___` | `___` | `___` | `___` | `[ ]` |
| `/faq` | Mobile | `___` | `___` | `___` | `___` | `[ ]` |

### 5.2. Matriks Uji Lintas Browser & Perangkat Nyata `360px` (PIC: Andre)
| Browser / Perangkat | Render Teks Arab RTL & Harakat | 8 Audio Doa + Fallback TTS | Kalkulator 3 Tab & Cetak/Unduh `.txt` | Layout Tanpa Horizontal Overflow (`360px`) | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Google Chrome** (Desktop) | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| **Mozilla Firefox** (Desktop) | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| **Apple Safari** (macOS/iOS) | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| **Microsoft Edge** (Desktop) | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| **Smartphone Nyata (`360px`)** | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |

### 5.3. Smoke Test Keamanan OWASP & Auth/Profil JWT di Server Publik (PIC: Sultan & Iqbal)
| No | Skenario Uji Produksi | Ekspektasi | Status |
| :---: | :--- | :--- | :---: |
| 1 | `GET /api/v1/health` (HTTPS) | `200 OK`, `database: "connected"`, SSL aktif (`DATABASE_SSL=true`) | `[ ]` |
| 2 | Header Keamanan Helmet & CORS | `x-content-type-options: nosniff`; origin domain FE diizinkan, origin asing ditolak (`403`) | `[ ]` |
| 3 | Rate Limiter OWASP | Header `RateLimit-*` aktif (`120/mnt` global, `60/mnt` kalkulator) | `[ ]` |
| 4 | Login Akun Demo (`zahra@sakinahzakat.id`) | `200 OK`, Bearer JWT `HS256` dengan `JWT_SECRET` produksi acak (`>= 32` karakter) | `[ ]` |
| 5 | `GET /api/v1/profile` → `POST /api/v1/auth/logout` → `GET /api/v1/profile` | `200` → `200` → `401` (token berhasil dicabut) | `[ ]` |
| 6 | `GET /api/v1/docs` (OpenAPI 3.0.3 v2.0.0) | `200 OK`, memuat seluruh 20 endpoint + `bearerAuth` + URL produksi | `[ ]` |

---

## 6. Kesimpulan & Pengesahan QA Lead

- **Status Kode & Formula (Fase 0–4 di `staging` @ `241c48e`):** Seluruh modul inti (Auth JWT, 13 Edukasi/Mustahik, 12 Panduan/Doa + 8 Audio `.mp3`, Kalkulator 3 Tab + paritas `Rp 0`, dan 22 FAQ + GIN FTS + 8 Rujukan) telah terimplementasi di `staging`. Unit test kalkulator (`18/18`) dan vektor regresi 15 nisab (`16/16`, `MAE/RMSE = Rp 0`) telah lulus 100%.
- **Syarat Penutupan Fase 5 (Menuju Code Freeze H-19):** Melengkapi PR `feat/sultan-be-fase-5` & `feat/andre-fe-fase-5`, menjalankan seluruh pengukuran pada Bagian 3, 4, dan 5 terhadap URL produksi publik, lalu mengesahkan PR `staging → main` melalui [docs/CHECKLIST_CODE_FREEZE_V1.md](CHECKLIST_CODE_FREEZE_V1.md).
