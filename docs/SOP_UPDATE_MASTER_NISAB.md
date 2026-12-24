# Standar Operasional Prosedur (SOP) Pembaruan Data Acuan Nisab (`master_nisab`)

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Kode Dokumen** | `SOP-SZ-001` |
| **Versi / Tanggal** | `v1.0` — 22 Desember 2026 |
| **Proyek** | Sakinah Zakat (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*) |
| **Penyusun** | Iqbal Pratama Taufiq (Main Task 1 — PM / QA / Release Lead) |
| **Pelaksana Teknis** | Sultan Ghati (Main Task 2 — Backend & Database Engineer) |
| **Reviewer Keterbacaan & Syariah** | Moch Falik Habi Annawa & Muhammad Idrys Marbawi (Skuad 2 — Team Jurnal) |
| **Acuan Regulasi** | SK Ketua BAZNAS RI (Tahunan) & Fatwa MUI No. 3 Tahun 2003 |

---

## 1. Tujuan & Ruang Lingkup

Dokumen ini menjadi panduan resmi—baik bagi **pengelola dakwah/non-teknis** maupun **tim teknis (Backend/DevOps)**—untuk memperbarui nilai acuan harga emas dan harga beras pada tabel database **`master_nisab`** di platform **Sakinah Zakat** secara aman, transparan, terverifikasi, dan dapat dikembalikan (*rollback*) apabila terjadi kesalahan.

### Parameter Acuan yang Dikelola dalam `master_nisab`
| Kode Parameter | Nilai Awal Terkunci (v1.0) | Dampak Otomatis pada Kalkulator |
| :--- | :--- | :--- |
| `harga_emas_per_gram` | `Rp1.400.000` / gram | Nisab Tahunan = `85 × harga_emas` (`Rp119.000.000/thn`); Nisab Bulanan = `Math.round((85 × harga_emas) / 12)` (`Rp9.916.667/bln`), kadar `2,5%`. |
| `harga_beras_per_kg` | `Rp15.000` / kg | Zakat Fitrah / Jiwa = `Math.round(harga_beras × 2,5)` (`Rp37.500/jiwa`, setara `2,5 kg` / `3,5 liter` beras). |

---

## 2. Jadwal Pembaruan & Sumber Resmi

1. **Pembaruan Tahunan Wajib (Januari – Awal Ramadhan):**
   - Dilakukan minimal **1 kali setiap tahun** segera setelah **Surat Keputusan (SK) Ketua BAZNAS RI** terbit mengenai:
     - Nilai Nisab Zakat Pendapatan dan Jasa (setara `85` gram emas 24 karat), dan
     - Besaran Zakat Fitrah dalam bentuk beras/uang untuk wilayah acuan nasional.
2. **Pembaruan Insidental (Opsional):**
   - Dapat dilakukan apabila BAZNAS RI menerbitkan revisi SK resmi karena fluktuasi signifikan harga emas atau beras nasional.
3. **Larangan Sumber Tidak Resmi:**
   - Dilarang memperbarui `master_nisab` berdasarkan rumor media sosial atau harga pasar tanpa rujukan SK BAZNAS RI / dokumen resmi lembaga berwenang.

---

## 3. Ringkasan Alur Kerja (Bahasa Non-Teknis untuk Pengelola / Team Jurnal)

Bagi pengelola non-teknis, pembaruan harga acuan zakat selalu mengikuti **5 langkah aman**:

1. **Verifikasi Dokumen Resmi:** Unduh dan catat nomor serta tanggal **SK Ketua BAZNAS RI** terbaru (harga emas/gram & harga beras/kg).
2. **Cadangkan Data Lama (*Backup*):** Tim teknis menyimpan salinan data `master_nisab` sebelumnya sebelum melakukan perubahan apa pun.
3. **Perbarui Angka & Sumber Acuan:** Tim teknis memperbarui angka rupiah, teks `sumber_acuan` (nomor SK BAZNAS terbaru), dan tanggal `updated_at`.
4. **Cek Otomatis & Cek Tampilan Web:** Tim QA memastikan endpoint `/api/v1/kalkulator/nisab`, banner sumber acuan di halaman Kalkulator, serta **15 skenario uji regresi batas nisab** seluruhnya lulus dengan **galat Rp 0**.
5. **Catat & Publikasikan:** Jika hasil akurat, pembaruan disahkan dan dicatat di **Log Riwayat Perubahan** (Bagian 7). Jika ada kekeliruan, jalankan **Prosedur Rollback** (Bagian 6) dalam hitungan menit.

---

## 4. Prosedur Teknis Pembaruan `master_nisab` (Backend / DevOps)

### Langkah 4.1 — Backup Tabel `master_nisab` Sebelum Perubahan (WAJIB)
Lakukan **salah satu atau kedua** metode backup berikut sebelum menjalankan `UPDATE`:

**Opsi A — Backup file SQL via `pg_dump` (direkomendasikan untuk produksi):**
```bash
pg_dump "$DATABASE_URL" --table=master_nisab --data-only --inserts \
  > backup_master_nisab_$(date +%Y%m%d_%H%M%S).sql
```

**Opsi B — Snapshot cepat di dalam PostgreSQL:**
```sql
CREATE TABLE master_nisab_backup_20261222 AS
SELECT * FROM master_nisab;

-- Pastikan isi backup lengkap sebelum lanjut
SELECT kode, nilai, sumber_acuan, updated_at FROM master_nisab_backup_20261222;
```

### Langkah 4.2 — Eksekusi Perintah SQL `UPDATE` Aman (Di Dalam Transaksi)
Selalu bungkus perintah `UPDATE` dengan **`BEGIN` … `COMMIT`** dan cek hasilnya sebelum melakukan `COMMIT`.

```sql
BEGIN;

-- Contoh: memperbarui harga emas & beras sesuai SK Ketua BAZNAS RI terbaru
-- (Ganti angka nilai dan nomor SK sesuai dokumen resmi yang berlaku)
UPDATE master_nisab
SET
  nilai = 1400000,
  sumber_acuan = 'SK Ketua BAZNAS RI No. XX Tahun 2026 & Fatwa MUI No. 3 Tahun 2003',
  updated_at = NOW()
WHERE kode = 'harga_emas_per_gram';

UPDATE master_nisab
SET
  nilai = 15000,
  sumber_acuan = 'SK Ketua BAZNAS RI No. YY Tahun 2026 (2,5 kg / 3,5 liter beras)',
  updated_at = NOW()
WHERE kode = 'harga_beras_per_kg';

-- Verifikasi isi tabel sebelum COMMIT: pastikan tepat 2 baris terbarui dan nilai > 0
SELECT id, kode, nama, nilai, satuan, sumber_acuan, updated_at
FROM master_nisab
ORDER BY id ASC;

-- Jika sudah 100% sesuai SK BAZNAS RI, jalankan:
COMMIT;
-- Jika ragu atau terjadi salah ketik, jalankan:
-- ROLLBACK;
```

### Langkah 4.3 — Sinkronisasi Repositori & Cache Server (Jika Diperlukan)
1. Jika pembaruan bersifat ketetapan tahunan permanen, perbarui pula nilai default di `server/src/data/seedData.js` (melalui PR ke `staging` → review QA → `main`) agar `npm run seed` di environment baru tetap sinkron.
2. Jika layanan backend menggunakan cache in-memory untuk acuan nisab, lakukan *graceful restart* server API agar `warmUpDatabase()` memuat nilai `master_nisab` terbaru dari PostgreSQL.

---

## 5. Prosedur Verifikasi Pasca-Update (QA Gate)

Pembaruan baru dinyatakan **SAH** setelah 3 pemeriksaan berikut seluruhnya lulus:

### 5.1. Verifikasi Endpoint `GET /api/v1/kalkulator/nisab`
```bash
curl -s https://<domain-api-produksi>/api/v1/kalkulator/nisab
```
Pastikan respons mengembalikan HTTP `200 OK` dengan format `{ "success": true, "message": "...", "data": { ... } }` dan:
- `hargaPerGram` / `hargaBerasPerKg` sesuai SK BAZNAS terbaru.
- `nisabTahunan === Math.round(85 * hargaPerGram)` dan `nisabBulanan === Math.round((85 * hargaPerGram) / 12)`.
- `nominalPerJiwa === Math.round(2.5 * hargaBerasPerKg)`.
- Kolom `sumber_acuan` dan `updated_at` menampilkan nomor SK serta tanggal terbaru.

### 5.2. Verifikasi Antarmuka Pengguna (Halaman Kalkulator)
Buka `/kalkulator` pada aplikasi web dan pastikan:
- Banner acuan nisab menampilkan **harga baru**, **label `sumber_acuan`**, dan **tahun/tanggal `updated_at`** terbaru.
- Badge **"Harga Kustom Pengguna"** **tidak** muncul sebelum pengguna mengubah angka secara manual.
- Keterangan **disclaimer estimasi edukatif** tetap tampil jelas di kartu hasil dan file `.txt`.

### 5.3. Eksekusi Skrip 15 Uji Regresi Batas Nisab
Jalankan skrip uji regresi terotomasi milik Main Task 1 (`server/tests/regression-nisab-15.test.js`):

```bash
# Uji terhadap server lokal (via supertest):
cd server
node --test tests/regression-nisab-15.test.js

# Uji terhadap server publik (via HTTP fetch):
PUBLIC_API_URL=https://<domain-api-produksi> node --test tests/regression-nisab-15.test.js
```

**Kriteria Lulus Wajib:**
- Seluruh **15/15 skenario** (5 Penghasilan, 6 Maal, 4 Fitrah) berstatus **`LULUS`**.
- Metrik agregat **`MAE = Rp 0`** dan **`RMSE = Rp 0`**.
- *(Catatan: Bila standar SK BAZNAS tahun berikutnya berubah dari `Rp1.400.000/gr` atau `Rp15.000/kg`, skrip uji regresi tetap memverifikasi formula menggunakan parameter harga eksplisit per skenario, dan konstanta default acuan proyek diperbarui bersamaan lewat PR resmi.)*

---

## 6. Prosedur Rollback (Pemulihan Cepat Jika Terjadi Kesalahan)

Apabila ditemukan kesalahan input nominal, error `5xx`, atau ketidaksesuaian hasil perhitungan pasca-update:

**Opsi A — Rollback dari tabel snapshot PostgreSQL:**
```sql
BEGIN;

UPDATE master_nisab AS m
SET
  nilai = b.nilai,
  sumber_acuan = b.sumber_acuan,
  keterangan = b.keterangan,
  updated_at = b.updated_at
FROM master_nisab_backup_20261222 AS b
WHERE m.kode = b.kode;

SELECT kode, nilai, sumber_acuan, updated_at FROM master_nisab;

COMMIT;
```

**Opsi B — Rollback dari file `pg_dump`:**
```bash
psql "$DATABASE_URL" -c "TRUNCATE TABLE master_nisab;"
psql "$DATABASE_URL" < backup_master_nisab_YYYYMMDD_HHMMSS.sql
```

Setelah rollback, ulangi **Langkah 5.1** (`curl /api/v1/kalkulator/nisab`) dan **Langkah 5.3** (`regression-nisab-15.test.js`) untuk memastikan layanan kembali normal 100%.

---

## 7. Log Riwayat Perubahan & Lembar Persetujuan Review Team Jurnal

### Riwayat Pembaruan `master_nisab`
| Tanggal | Versi | Harga Emas/gr | Harga Beras/kg | Dasar Rujukan | Pelaksana | Status Verifikasi |
| :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| 22 Des 2026 | `v1.0` | `Rp1.400.000` | `Rp15.000` | BAZNAS RI & Fatwa MUI No. 3/2003 (Baseline Proyek) | Iqbal & Sultan | Baseline Terkunci |

### Persetujuan Keterbacaan SOP (Review Skuad 2 — Team Jurnal)
| Nama Anggota | Peran | Status Review Keterbacaan | Tanggal |
| :--- | :--- | :---: | :---: |
| **Moch Falik Habi Annawa** | Team Jurnal — Validasi Syariah & SUS | `[ ] Disetujui` | ____ / 12 / 2026 |
| **Muhammad Idrys Marbawi** | Team Jurnal — Validasi Syariah & SUS | `[ ] Disetujui` | ____ / 12 / 2026 |
| **Iqbal Pratama Taufiq** | Main Task 1 — PM / QA / Release Lead | `[x] Disusun` | 22 / 12 / 2026 |
