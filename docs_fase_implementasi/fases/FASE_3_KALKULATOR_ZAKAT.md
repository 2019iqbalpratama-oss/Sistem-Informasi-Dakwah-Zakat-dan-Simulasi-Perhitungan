# FASE 3 — Engine Kalkulator Zakat Interaktif, Tabel `master_nisab` & 15 Uji Regresi Batas Nisab

Dokumen spesifikasi resmi **Fase 3** proyek **Sakinah Zakat** (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*), diselaraskan dengan **Playbook Eksekusi Repositori Baru & Roadmap V2.1**, `docs_fase_implementasi/AGENTS.md`, dan `docs_fase_implementasi/api-contract.json`.

---

## 1. Informasi Umum & Pembagian 3 Main Task

| Atribut | Ketetapan Resmi Fase 3 (Roadmap V2.1) |
| :--- | :--- |
| **Jadwal** | Minggu 2, Hari 6–10 (ditutup dengan **Titik Serah Terima 2** sebagai syarat pembukaan survei SUS) |
| **Main Task 1 — Iqbal (PM / QA / Docs)** | Menyusun skrip uji regresi `server/tests/regression-nisab-15.test.js` (15 edge-case, target MAE & RMSE = `Rp 0`), menyusun `docs/SOP_UPDATE_MASTER_NISAB.md` (untuk direview Team Jurnal), mengawal Titik Serah Terima 2, dan mereview PR Fase 3 ke `staging`. |
| **Main Task 2 — Sultan (Backend `server/`)** | Implementasi `master_nisab` (migrasi + seeder), `NisabModel.js` (termasuk `sumber_acuan` & `updated_at` + preload di `warmUpDatabase()`), pure functions `ZakatCalculatorService.js`, `ZakatCalculatorController.js`, `kalkulatorRoutes.js` (`calcRateLimiter` 60 req/mnt + `express-validator`), & unit test `server/tests/calculator.test.js` (`feat/sultan-be-fase-3`). |
| **Main Task 3 — Andre (Frontend `client/`)** | Implementasi `CurrencyInput.jsx`, `utils/currency.js`, `utils/zakatFormula.js` (paritas 100% BE), `KalkulatorPage.jsx` 3 tab (Penghasilan, Maal, Fitrah), **label `sumber_acuan` + tahun `updated_at` + badge "Harga Kustom Pengguna" + disclaimer estimasi edukatif**, Cetak & Unduh `.txt` (`feat/andre-fe-fase-3`). |
| **Skuad 2 — Team Jurnal (Falik & Idrys)** | Review keterbacaan `docs/SOP_UPDATE_MASTER_NISAB.md` dan persiapan Google Form kuesioner SUS (10 item) untuk disebar setelah Titik Serah Terima 2. |

---

## 2. Parameter Standar Nisab Terkunci (Single Source of Truth)

Mengacu secara ketat pada **BAZNAS RI** dan **Fatwa MUI No. 3 Tahun 2003**:

| Parameter | Nilai Terkunci | Rumus / Keterangan |
| :--- | :--- | :--- |
| `NISAB_EMAS_GRAM` | `85` gram | Batas minimal kepemilikan emas murni 24 karat |
| `DEFAULT_HARGA_EMAS` | `Rp1.400.000` / gram | Harga acuan emas terkunci proyek |
| `nisabTahunan` | `Rp119.000.000` / tahun | `Math.round(85 * hargaEmas)` |
| `nisabBulanan` | `Rp9.916.667` / bulan | `Math.round((85 * hargaEmas) / 12)` |
| `KADAR_ZAKAT` | `0.025` (`2,5%`) | Berlaku jika memenuhi nisab (dan haul untuk maal) |
| `FITRAH_BERAS_KG` | `2.5` kg / jiwa | Setara `3,5` liter beras / jiwa |
| `DEFAULT_HARGA_BERAS` | `Rp15.000` / kg | Harga acuan beras terkunci proyek |
| `nominalPerJiwa` (Fitrah) | `Rp37.500` / jiwa | `Math.round(hargaBeras * 2.5)` |
| **Aturan Pembulatan** | `Math.round()` | **Integer penuh Rupiah**, tidak boleh desimal dan tidak boleh negatif (`>= 0`) |

---

## 3. Rumus Pure Functions Terkunci (Paritas 100% BE ↔ FE)

Baik `server/src/services/ZakatCalculatorService.js` (Sultan) maupun `client/src/utils/zakatFormula.js` (Andre) **wajib** menerapkan rumus identik berikut:

1. **Zakat Penghasilan (`calculateZakatPenghasilan(pendapatan, pengeluaran, hargaEmas)`):**
   - `nisabBulanan = Math.round((85 * hargaEmas) / 12)`
   - `bersih = Math.max(0, pendapatan - pengeluaran)`
   - `wajibZakat = bersih >= nisabBulanan`
   - `nominalZakat = wajibZakat ? Math.round(bersih * 0.025) : 0`
2. **Zakat Maal (`calculateZakatMaal(aset, hutang, haulTerpenuhi, hargaEmas)`):**
   - `nisabTahunan = Math.round(85 * hargaEmas)`
   - `hartaBersih = Math.max(0, aset - hutang)`
   - `wajibZakat = Boolean(haulTerpenuhi) && hartaBersih >= nisabTahunan`
   - `nominalZakat = wajibZakat ? Math.round(hartaBersih * 0.025) : 0`
3. **Zakat Fitrah (`calculateZakatFitrah(jumlahJiwa, hargaBeras)`):**
   - `jiwa = Math.max(0, Math.trunc(jumlahJiwa))`
   - `nominalPerJiwa = Math.round(hargaBeras * 2.5)`
   - `wajibZakat = jiwa > 0`
   - `nominalZakat = wajibZakat ? Math.round(jiwa * nominalPerJiwa) : 0`

> **Kebijakan Privasi (Out-of-Scope):** Endpoint `POST /api/v1/kalkulator/hitung` bersifat **stateless** — **DILARANG** menyimpan nominal harta, penghasilan, atau utang pengguna ke tabel database mana pun.

---

## 4. Spesifikasi Database (`master_nisab`) & REST API (`server/`)

### 4.1. Tabel `master_nisab`
Tambahkan migrasi penyelarasan (mis. `006_master_nisab_table.sql`) untuk membentuk tabel `master_nisab` (bagian dari 5 tabel utama Roadmap V2.1):

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Identitas unik |
| `kode` | `VARCHAR(60) NOT NULL UNIQUE` | Kunci unik: `harga_emas_per_gram`, `harga_beras_per_kg` |
| `nama` | `VARCHAR(150) NOT NULL` | Nama parameter (mis. `Harga Emas Murni 24K per Gram`) |
| `nilai` | `BIGINT NOT NULL` | Nilai acuan IDR (`1400000`, `15000`) |
| `satuan` | `VARCHAR(40) NOT NULL` | `IDR/gram`, `IDR/kg` |
| `sumber_acuan` | `VARCHAR(255) NOT NULL` | `SK Ketua BAZNAS RI & Fatwa MUI No. 3 Tahun 2003` |
| `keterangan` | `TEXT NOT NULL DEFAULT ''` | Penjelasan dasar penetapan harga acuan |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Tanggal pembaruan terakhir (wajib ditampilkan di UI) |

### 4.2. Endpoint Fase 3
1. **`GET /api/v1/kalkulator/nisab`**
   - Mengembalikan acuan harga emas & beras dari `NisabModel.getAcuanHarga()` (dengan fallback default `Rp1.400.000/gr` & `Rp15.000/kg`), wajib menyertakan `sumber_acuan` dan `updated_at`.
   - Dipanggil pula saat startup di `warmUpDatabase()` pada `server/server.js`.
2. **`POST /api/v1/kalkulator/hitung`**
   - Dilindungi `calcRateLimiter` (`60 req/menit`) dan validasi `express-validator`.
   - Menerima payload sesuai `jenis` (`penghasilan` | `maal` | `fitrah`):
     - `penghasilan`: `{ jenis: 'penghasilan', periode?, pendapatan, pengeluaran?, hargaEmas? }` (juga dapat mendukung alias `nominal` jika diperlukan).
     - `maal`: `{ jenis: 'maal', aset, hutang?, haulTerpenuhi, hargaEmas? }`.
     - `fitrah`: `{ jenis: 'fitrah', jumlahJiwa, hargaBeras? }`.
   - Mengembalikan respons standar `{ success: true, message, data: { jenis, dasarPerhitungan, nisabAcuan, kadar, wajibZakat, nominalZakat, catatan, ... } }` dengan status `200 OK` (`400 Bad Request` bila input tidak valid).

---

## 5. Spesifikasi Frontend (`client/` — Penyelarasan Audit V2.1 #4)

1. **`src/utils/currency.js` & `src/components/CurrencyInput.jsx`:**
   - Format mata uang Rupiah (`formatIDR`) dan komponen input angka dengan pemisah ribuan Indonesia yang bebas glitch saat `Backspace` maupun *copy-paste* karakter non-digit.
2. **`src/utils/zakatFormula.js`:**
   - Konstanta dan fungsi kalkulasi **100% identik** dengan `ZakatCalculatorService.js`.
3. **`src/pages/KalkulatorPage.jsx`:**
   - **Banner Acuan Nisab** dari `GET /api/v1/kalkulator/nisab` yang **wajib menampilkan**:
     - Harga emas (`Rp1.400.000/gr`) & beras (`Rp15.000/kg`) aktif;
     - Label resmi **`sumber_acuan`** (BAZNAS RI & Fatwa MUI No. 3 Tahun 2003) serta tahun/tanggal **`updated_at`**;
     - Panel **"Sesuaikan Harga Acuan"** lengkap dengan **badge indikator `"Harga Kustom Pengguna"`** bila nilai diubah dari acuan server.
   - **3 Tab Kalkulator:** Penghasilan (gaji, tambahan, pengeluaran opsional), Maal (tabungan, emas/perak, investasi, hutang jatuh tempo, checkbox **haul 1 tahun**), Fitrah (jumlah jiwa `+/-`, preset beras, harga custom).
   - **Card Hasil Sticky:** status *Wajib Zakat* / *Belum Wajib Zakat*, nominal besar, progress bar pencapaian nisab, rincian breakdown, tombol **"Verifikasi via Server Engine"** (`POST /api/v1/kalkulator/hitung`), **Cetak Ringkasan** (`window.print()`), **Unduh Ringkasan (`.txt`)**, serta **disclaimer tegas bahwa hasil merupakan estimasi edukatif** baik di kartu UI maupun di isi file `.txt`.

---

## 6. Matriks 15 Skenario Uji Regresi Batas Nisab (`server/tests/regression-nisab-15.test.js`)

| Kode | Kategori | Skenario Edge-Case | Wajib Zakat | Target Nominal (IDR) |
| :---: | :--- | :--- | :---: | :---: |
| `P-01` | Penghasilan | Tepat batas nisab bulanan (`Rp9.916.667`) | `true` | `Rp247.917` |
| `P-02` | Penghasilan | `Rp 1` di bawah nisab bulanan (`Rp9.916.666`) | `false` | `Rp0` |
| `P-03` | Penghasilan | Bruto di atas nisab (`Rp15.000.000`) | `true` | `Rp375.000` |
| `P-04` | Penghasilan | Bruto `Rp12 jt` − pengeluaran `Rp3 jt` (`Rp9 jt` < nisab) | `false` | `Rp0` |
| `P-05` | Penghasilan | Angka ganjil `Rp10.000.033` (pembulatan `Math.round`) | `true` | `Rp250.001` |
| `M-01` | Maal | Tepat 85 gr emas (`Rp119.000.000`), `haul = true` | `true` | `Rp2.975.000` |
| `M-02` | Maal | `Rp 1` di bawah nisab (`Rp118.999.999`), `haul = true` | `false` | `Rp0` |
| `M-03` | Maal | Di atas nisab (`Rp150.000.000`), `haul = false` | `false` | `Rp0` |
| `M-04` | Maal | Aset `Rp140 jt` − hutang `Rp21 jt` = tepat nisab (`Rp119 jt`) | `true` | `Rp2.975.000` |
| `M-05` | Maal | Hutang (`Rp80 jt`) > Aset (`Rp50 jt`) → hasil `0` (tidak negatif) | `false` | `Rp0` |
| `M-06` | Maal | Harga emas kustom `Rp1.500.000/gr` (nisab `Rp127.500.000`) | `true` | `Rp3.187.500` |
| `F-01` | Fitrah | `0` jiwa (`Rp15.000/kg`) | `false` | `Rp0` |
| `F-02` | Fitrah | `1` jiwa (`Rp15.000/kg`) | `true` | `Rp37.500` |
| `F-03` | Fitrah | `4` jiwa (`Rp15.000/kg`) | `true` | `Rp150.000` |
| `F-04` | Fitrah | `3` jiwa harga beras ganjil `Rp14.333/kg` (integer penuh) | `true` | `Rp107.499` |

---

## 7. Kriteria Selesai (Definition of Done / QA Gate Fase 3)

- [ ] `server/tests/calculator.test.js` dan `server/tests/regression-nisab-15.test.js` lulus **15/15** dengan **MAE = `Rp 0`** & **RMSE = `Rp 0`**.
- [ ] `POST /api/v1/kalkulator/hitung` tidak menyimpan data nominal pengguna ke database dan dilindungi `calcRateLimiter` (`60/mnt`).
- [ ] `KalkulatorPage.jsx` menampilkan 3 tab, paritas angka `Rp 0` dengan server, label `sumber_acuan` + tahun `updated_at`, badge `"Harga Kustom Pengguna"`, Cetak & Unduh `.txt`, serta disclaimer estimasi edukatif, dan lulus `npm run lint` (`0 error`) & `npm run build`.
- [ ] `docs/SOP_UPDATE_MASTER_NISAB.md` direview dan disetujui Team Jurnal (Falik & Idrys).
- [ ] **Titik Serah Terima 2** tuntas untuk membuka survei SUS Minggu 3.
