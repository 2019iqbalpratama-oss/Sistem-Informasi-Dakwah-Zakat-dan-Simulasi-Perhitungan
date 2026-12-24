# Berita Acara Titik Serah Terima 2 (Akhir Minggu 2 — Hari ke-10)

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Proyek** | Sakinah Zakat — Platform Dakwah Digital & Kalkulator Zakat Interaktif |
| **Milestone** | Titik Serah Terima 2 (Syarat Pembukaan Survei SUS 25–30 Responden pada Minggu 3) |
| **Pihak Penyerah → Penerima** | **Skuad 1 Team Dev** (Iqbal, Sultan, Andre) → **Skuad 2 Team Jurnal** (Falik, Idrys) |
| **Tanggal Penyusunan** | 22 Desember 2026 |
| **Acuan Dokumen** | Playbook Eksekusi Repositori Baru & Roadmap V2.1, `docs_fase_implementasi/fases/FASE_3_KALKULATOR_ZAKAT.md`, `docs/SOP_UPDATE_MASTER_NISAB.md` |
| **Status Berita Acara** | **DRAFT / MENUNGGU MERGE PR FASE 3 & DEPLOY URL PUBLIK** |

---

## 1. Tujuan Titik Serah Terima 2

Sesuai **Roadmap V2.1**, Titik Serah Terima 2 merupakan gerbang verifikasi akhir Minggu 2 sebelum **Team Jurnal (Falik & Idrys)** menyebarkan tautan aplikasi publik dan kuesioner **System Usability Scale (SUS)** kepada minimal **25–30 responden muzaki** pada Minggu 3 (Hari 11–13).

---

## 2. Matriks Kesiapan Artefak Serah Terima 2

| No | Artefak Wajib | PIC | Lokasi / Bukti | Status Saat Ini |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Spesifikasi & kontrak Fase 3 Kalkulator Zakat (paritas BE↔FE + V2.1 #4) | Iqbal | `docs_fase_implementasi/fases/FASE_3_KALKULATOR_ZAKAT.md` | **Selesai** |
| 2 | Skrip uji regresi terotomasi **15 skenario batas nisab** (`MAE & RMSE = Rp 0`) | Iqbal | `server/tests/regression-nisab-15.test.js` | **Selesai (Vektor Referensi 15/15 Lulus; Menunggu Uji Live Server)** |
| 3 | Dokumen **`docs/SOP_UPDATE_MASTER_NISAB.md`** (review keterbacaan Team Jurnal) | Iqbal → Falik & Idrys | `docs/SOP_UPDATE_MASTER_NISAB.md` | **Selesai Disusun (Menunggu Persetujuan Team Jurnal)** |
| 4 | Implementasi Backend Kalkulator (`/kalkulator/nisab`, `/hitung`, `master_nisab`, `calculator.test.js`) | Sultan | PR `feat/sultan-be-fase-3` → `staging` | **Belum (Menunggu PR Sultan)** |
| 5 | Implementasi Frontend Kalkulator 3 Tab (`sumber_acuan`, `updated_at`, badge kustom, disclaimer estimasi, Cetak & `.txt`) | Andre | PR `feat/andre-fe-fase-3` → `staging` | **Belum (Menunggu PR Andre)** |
| 6 | URL Aplikasi Web & API Publik HTTPS 24 Jam (PostgreSQL SSL + `JWT_SECRET` + CORS) | Sultan & Andre | FE: `https://...` <br> BE: `https://...` | **Belum (Menunggu Deploy)** |
| 7 | Bukti eksekusi `PUBLIC_API_URL=... node --test server/tests/regression-nisab-15.test.js` (`15/15`, `MAE = Rp 0`, `RMSE = Rp 0`) | Iqbal | Log eksekusi publik | **Belum (Menunggu URL Publik)** |

---

## 3. Catatan Hasil Eksekusi Skrip Uji Regresi 15 Skenario

- **Mode Offline Referensi (`REGRESSION_MODE=reference`):** `15/15` skenario lulus (`MAE = Rp 0`, `RMSE = Rp 0`) — memvalidasi integritas vektor uji dan perhitungan metrik pada `server/tests/regression-nisab-15.test.js`.
- **Mode Server Lokal (`supertest`):** *Menunggu PR `feat/sultan-be-fase-3`.*
- **Mode Server Publik (`PUBLIC_API_URL`):** *Menunggu deploy API publik HTTPS.*

---

## 4. Lembar Persetujuan (Sign-Off) Pembukaan Survei SUS

Diisi setelah seluruh 7 artefak pada Bagian 2 berstatus **Selesai / Lulus**:

| No | Nama Anggota | Peran / Skuad | Status Persetujuan | Tanggal |
| :---: | :--- | :--- | :---: | :---: |
| 1 | **Iqbal Pratama Taufiq** | Main Task 1 — PM / QA / Release Lead (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 2 | **Sultan Ghati** | Main Task 2 — Backend & Database Engineer (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 3 | **Muhamad Andre Syarif** | Main Task 3 — Frontend & QA UI Engineer (Team Dev) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 4 | **Moch Falik Habi Annawa** | Validasi SOP & Koordinator Survei SUS (Team Jurnal) | `[ ] Disetujui` | ____ / 12 / 2026 |
| 5 | **Muhammad Idrys Marbawi** | Validasi SOP & Koordinator Survei SUS (Team Jurnal) | `[ ] Disetujui` | ____ / 12 / 2026 |
