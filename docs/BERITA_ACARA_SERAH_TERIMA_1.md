# Berita Acara Titik Serah Terima 1 (Akhir Minggu 1 — Hari ke-5)

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Milestone** | Titik Serah Terima 1 (Akhir Minggu 1 — Penutupan Fase 0, Fase 1, & Fase 2) |
| **Pihak Penyerah / Penerima** | **Skuad 1 Team Dev** (Iqbal, Sultan, Andre) ↔ **Skuad 2 Team Jurnal** (Falik, Idrys) |
| **Tanggal Penyusunan** | 21 Desember 2026 |
| **Acuan Dokumen** | Playbook Eksekusi Repositori Baru & Roadmap V2.1, `docs_fase_implementasi/AGENTS.md`, `docs_fase_implementasi/api-contract.json` |
| **Status Berita Acara** | **DRAFT / MENUNGGU SIGN-OFF FINAL** *(Menunggu merge PR Fase 2 BE & FE + konfirmasi validasi dalil Team Jurnal)* |

---

## 1. Ketetapan Single Source of Truth yang Dikonfirmasi

Seluruh 5 anggota tim menyepakati satu acuan data dan parameter terkunci (Roadmap V2.1):

1. **Parameter Nisab Zakat Maal / Penghasilan / Emas (BAZNAS RI & Fatwa MUI No. 3/2003):**
   - Standar Emas Murni: **`85` gram**
   - Harga Acuan Emas: **`Rp1.400.000` / gram**
   - Nisab Tahunan: **`Rp119.000.000` / tahun**
   - Nisab Bulanan: **`Rp9.916.667` / bulan** (`Math.round(119_000_000 / 12)`)
   - Kadar Zakat: **`2,5%` (`0.025`)**, pembulatan integer penuh `Math.round()`
2. **Parameter Zakat Fitrah (BAZNAS RI):**
   - Takaran Beras: **`2,5` kg** atau **`3,5` liter / jiwa**
   - Harga Acuan Beras: **`Rp15.000` / kg**
   - Nominal Fitrah: **`Rp37.500` / jiwa**
3. **Daftar Resmi 5 Kontributor Proyek:**
   - **Skuad 1 — Team Dev:** (1) Iqbal Pratama Taufiq, (2) Sultan Ghati, (3) Muhamad Andre Syarif.
   - **Skuad 2 — Team Jurnal:** (4) Moch Falik Habi Annawa, (5) Muhammad Idrys Marbawi.

---

## 2. Matriks Artefak Titik Serah Terima 1

### A. Artefak dari Skuad 1 (Team Dev → Team Jurnal)

| No | Artefak Serah Terima | PIC | Status Saat Ini (`staging` @ `f5b09d6`) | Catatan Verifikasi |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Parameter nisab terkunci (`Rp119 jt` & `Rp37.500`) & kontrak 20 endpoint API | Iqbal | **Selesai** | Terkunci di `AGENTS.md` & `api-contract.json`. |
| 2 | Daftar resmi 5 kontributor tersinkronisasi | Iqbal | **Selesai** | Terkunci di `README.md`, `AGENTS.md`, dan dokumen QA. |
| 3 | Implementasi Fase 0–1 (Auth/Profil JWT, 5 ensiklopedia + 8 asnaf, `X-Cache: HIT`, UI RTL) | Sultan & Andre | **Selesai di `staging`** | PR #1, #4, #5, #6 telah ter-merge ke `staging` (`f5b09d6`). |
| 4 | Implementasi Fase 2 (`12` item `panduan_doa`: 4 tata cara + 5 niat + 3 doa + `PanduanDoaPage`) | Sultan & Andre | **Belum (Menunggu PR)** | Spesifikasi terkunci di `docs_fase_implementasi/fases/FASE_2_PANDUAN_DOA.md`. |
| 5 | Kesiapan **8 berkas audio `.mp3`** di `client/public/audio/` & `AudioDoaPlayer.jsx` | Andre & Sultan | **Belum (`0/8` file)** | Cross-check 8 path dicatat di `docs/QA_REVIEW_FASE_2.md`. |

### B. Artefak dari Skuad 2 (Team Jurnal → Team Dev)

| No | Artefak Validasi Syariah | PIC | Status Validasi | Catatan |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Validasi 100% dalil **5 artikel ensiklopedia fiqh zakat** (Arab berharakat, Latin, Kemenag RI) | Falik & Idrys | `[ ] Tervalidasi` | Acuan data di `server/src/data/seedData.js` (`staging` @ `f5b09d6`). |
| 2 | Validasi 100% dalil **8 golongan mustahik / asnaf** (QS. At-Taubah: 60) | Falik & Idrys | `[ ] Tervalidasi` | Acuan data di `server/src/data/seedData.js` & `EdukasiZakatController.js`. |
| 3 | Validasi 100% dalil **12 item panduan/niat/doa** (`4` tata cara + `5` niat + `3` doa) | Falik & Idrys | `[ ] Tervalidasi` | Acuan konten di `docs_fase_implementasi/fases/FASE_2_PANDUAN_DOA.md`. |
| 4 | Konfirmasi daftar rencana **22 FAQ kontemporer** & **8 rujukan kitab/regulasi** (persiapan Fase 4) | Falik & Idrys | `[ ] Tervalidasi` | Selaras dengan 4 kategori FAQ di Playbook V2.1. |

---

## 3. Lembar Persetujuan (Sign-Off) Titik Serah Terima 1

Diisi oleh seluruh perwakilan skuad setelah seluruh item pada Bagian 2 berstatus **Selesai / Tervalidasi**:

| No | Nama Anggota | Peran / Skuad | Status Persetujuan | Tanggal |
| :---: | :--- | :--- | :---: | :---: |
| 1 | **Iqbal Pratama Taufiq** | Main Task 1 — PM / QA / Release Lead (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 2 | **Sultan Ghati** | Main Task 2 — Backend & Database Engineer (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 3 | **Muhamad Andre Syarif** | Main Task 3 — Frontend & QA UI Engineer (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 4 | **Moch Falik Habi Annawa** | Validasi Dalil & Jurnal TEOTEK (Team Jurnal) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 5 | **Muhammad Idrys Marbawi** | Validasi Dalil & Jurnal TEOTEK (Team Jurnal) | `[ ] Disetujui` | ____ / 12 / 2026 |
