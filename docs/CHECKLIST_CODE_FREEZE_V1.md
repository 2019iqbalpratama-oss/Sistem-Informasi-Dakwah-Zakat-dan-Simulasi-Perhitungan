# Checklist Rilis Pra-Code Freeze (Hari ke-19) & Berita Acara Serah Terima 3–4

| Atribut Rilis | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Target Rilis** | Tag **`v1.0.0`** pada branch **`main`** (melalui PR final `staging → main`) |
| **Release Lead / PM** | Iqbal Pratama Taufiq (Main Task 1) |
| **Jadwal Kritis (Roadmap V2.1)** | Titik Serah Terima 3 (Hari ke-15) · **Code Freeze (Hari ke-19)** · Final Review & Serah Terima 4 (Hari ke-20) |

---

## 1. Checklist Rilis Pra-Code Freeze Hari ke-19 (`staging → main`)

Seluruh item di bawah ini **wajib dicentang lulus** sebelum PR final `staging → main` di-merge dan tag `v1.0.0` diterbitkan:

### A. Gate Backend & Cloud API (PIC: Sultan Ghati — `feat/sultan-be-fase-5`)
- [ ] `server/docs/openapi.json` (OpenAPI 3.0.3, v2.0.0) mencakup **seluruh 20 endpoint** (termasuk Auth/Profil + `components.securitySchemes.bearerAuth` + URL produksi) dan dilayani di `GET /api/v1/docs`.
- [ ] `server/src/utils/auth.js` menolak/memperingatkan bila `NODE_ENV=production` masih memakai default `JWT_SECRET`.
- [ ] `server/Dockerfile` (`node:22-alpine` + `HEALTHCHECK /api/v1/health`) dan `server/.dockerignore` tersedia & teruji.
- [ ] Migrasi `001–007` & `npm run seed` berjalan bersih di PostgreSQL produksi dengan `DATABASE_SSL=true`.
- [ ] Server API tayang 24 jam via **HTTPS** dengan `CORS_ORIGIN` mengarah ke domain produksi FE Andre, `0` error `5xx` selama survei SUS Minggu 3.
- [ ] `cd server && npm test` lulus **100%** (termasuk `phase0.test.js`, `calculator.test.js`, `api.test.js`, dan `regression-nisab-15.test.js`).

### B. Gate Frontend SPA & Audit QA UI (PIC: Muhamad Andre Syarif — `feat/andre-fe-fase-5`)
- [ ] `client/vercel.json` dan `client/netlify.toml` tersedia (SPA rewrite `/* → /index.html` & cache immutable `/assets/*`).
- [ ] Seluruh **9 halaman SPA** terhubung live ke API produksi Sultan tanpa ketergantungan `mockData.json` dan tanpa error CORS di konsol.
- [ ] **8 / 8 berkas audio `.mp3`** di `client/public/audio/` berputar normal di produksi (+ fallback Web Speech API & single-playback aktif).
- [ ] **Audit Google Lighthouse** mencapai **Performance >= 90** dan **Accessibility >= 90** (Desktop & Mobile).
- [ ] Lulus uji **4 browser** (Chrome, Firefox, Safari, Edge) & perangkat nyata **`360px`** (teks Arab RTL berharakat utuh, 0 horizontal overflow).
- [ ] `client/README.md` diperbarui sesuai proyek Sakinah Zakat; `cd client && npm run lint && npm run build` lulus (`0 error`).

### C. Gate QA Regresi, Dokumentasi & Tata Kelola Repo (PIC: Iqbal Pratama Taufiq — `docs/iqbal-qa-fase-5`)
- [x] Root `README.md` final lengkap (arsitektur, setup lokal, 20 endpoint, 5 kontributor, & seluruh tautan relatif valid).
- [x] `docs/SOP_UPDATE_MASTER_NISAB.md` tersedia & siap/telah direview keterbacaannya oleh Team Jurnal.
- [x] `docs/LAPORAN_PENGUJIAN_TEKNIS.md` tersusun lengkap dengan hasil unit test (`18/18`) & template bukti produksi.
- [ ] Eksekusi `PUBLIC_API_URL=https://<api-produksi> node --test server/tests/regression-nisab-15.test.js` lulus **15/15** dengan **`MAE = Rp 0`** & **`RMSE = Rp 0`**, dan angkanya dicatat ke `docs/LAPORAN_PENGUJIAN_TEKNIS.md`.
- [ ] Tidak ada file `.env`, rahasia kredensial, atau file sampah sementara yang ikut ter-commit di `staging`.
- [ ] PR final `staging → main` di-review & di-merge pada **Hari ke-19**, diikuti pembuatan tag rilis `v1.0.0` dan penetapan **Code Freeze** (dilarang mengubah kode fitur hingga presentasi/submit H-20).

### D. Gate Skuad 2 — Team Jurnal (PIC: Moch Falik Habi Annawa & Muhammad Idrys Marbawi)
- [ ] Validasi 100% dalil (5 ensiklopedia, 8 asnaf, 12 panduan/niat/doa, 22 FAQ, 8 rujukan) dan keterbacaan `SOP_UPDATE_MASTER_NISAB.md` selesai.
- [ ] Survei **SUS** terkumpul minimal **25–30 responden** muzaki lintas profil dengan rekapitulasi skor rata-rata (target **>= 68**).
- [ ] Seluruh bukti (URL publik, skor SUS, skor Lighthouse >= 90, bukti 15/15 regresi nisab `Rp 0`, dan daftar 5 penulis resmi) terintegrasi ke naskah final Jurnal TEOTEK.

---

## 2. Berita Acara Titik Serah Terima 3 (Akhir Minggu 3 — Hari ke-15)

| No | Artefak Serah Terima 3 | PIC | Status |
| :---: | :--- | :--- | :---: |
| 1 | Tangkapan layar & skor Google Lighthouse Desktop & Mobile (`>= 90`) | Andre → Iqbal & Team Jurnal | `[ ] Diserahkan` |
| 2 | Matriks uji 4 browser (Chrome, Firefox, Safari, Edge) & HP nyata `360px` (Arab RTL) | Andre → Iqbal & Team Jurnal | `[ ] Diserahkan` |
| 3 | Log stabilitas uptime, pool warm-up, `X-Cache: HIT`, & `0` error `5xx` selama survei SUS | Sultan → Iqbal & Team Jurnal | `[ ] Diserahkan` |
| 4 | Rekapitulasi skor rata-rata SUS dari 25–30 responden (target `>= 68`) | Falik & Idrys → Team Dev | `[ ] Diserahkan` |

---

## 3. Berita Acara Titik Serah Terima 4 & Final Review (Akhir Minggu 4 — Hari ke-20)

| No | Artefak Serah Terima 4 (Final Rilis `v1.0.0`) | PIC | Status |
| :---: | :--- | :--- | :---: |
| 1 | Repositori GitHub final branch `main` (pasca-Code Freeze H-19, tag `v1.0.0`) | Iqbal | `[ ] Diserahkan` |
| 2 | Root `README.md`, `client/README.md`, OpenAPI `v2.0.0`, `SOP_UPDATE_MASTER_NISAB.md`, & `LAPORAN_PENGUJIAN_TEKNIS.md` | Iqbal, Sultan, Andre | `[ ] Diserahkan` |
| 3 | Artikel Jurnal TEOTEK final siap submit (mencantumkan 5 nama tim resmi & seluruh bukti uji) | Falik & Idrys | `[ ] Diserahkan` |

### Lembar Pengesahan Final Review Gabungan (5 Anggota — Hari ke-20)

| No | Nama Anggota | Skuad / Peran | Tanda Tangan / Persetujuan | Tanggal |
| :---: | :--- | :--- | :---: | :---: |
| 1 | **Iqbal Pratama Taufiq** | Team Dev — Main Task 1 (PM / QA / Release Lead) | `[ ] Disetujui` | ____ / ____ / 2026 |
| 2 | **Sultan Ghati** | Team Dev — Main Task 2 (Backend & Cloud API) | `[ ] Disetujui` | ____ / ____ / 2026 |
| 3 | **Muhamad Andre Syarif** | Team Dev — Main Task 3 (Frontend & QA UI) | `[ ] Disetujui` | ____ / ____ / 2026 |
| 4 | **Moch Falik Habi Annawa** | Team Jurnal — Validasi Syariah, SUS & Publikasi | `[ ] Disetujui` | ____ / ____ / 2026 |
| 5 | **Muhammad Idrys Marbawi** | Team Jurnal — Validasi Syariah, SUS & Publikasi | `[ ] Disetujui` | ____ / ____ / 2026 |
