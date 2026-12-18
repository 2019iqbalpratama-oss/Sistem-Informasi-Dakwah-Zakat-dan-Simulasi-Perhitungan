# FASE 1 — Katalog Edukasi Fiqh Zakat & 8 Golongan Mustahik (Asnaf)

Dokumen spesifikasi resmi **Fase 1** proyek **Sakinah Zakat** (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*), diselaraskan dengan **Playbook Eksekusi Repositori Baru & Roadmap V2.1**, `docs_fase_implementasi/AGENTS.md`, dan `docs_fase_implementasi/api-contract.json`.

---

## 1. Informasi Umum & Pembagian 3 Main Task

| Atribut | Ketetapan Resmi Fase 1 (Roadmap V2.1) |
| :--- | :--- |
| **Jadwal** | Minggu 1, Hari 2–3 |
| **Main Task 1 — Iqbal (PM / QA / Docs)** | Verifikasi kesesuaian 5 artikel ensiklopedia + 8 golongan asnaf (QS. At-Taubah: 60) bersama Team Jurnal, audit kontrak API Fase 1 & header `X-Cache`, review & merge PR Fase 1 ke `staging` (`docs/iqbal-qa-fase-1`). |
| **Main Task 2 — Sultan (Backend `server/`)** | Implementasi `EdukasiModel.js`, `EdukasiZakatController.js`, `edukasiRoutes.js`, `memoryCache` TTL 5 menit (`X-Cache: MISS/HIT`), seeder idempoten 13 entri `edukasi_zakat` + 1 akun demo, & test integrasi Fase 1 (`feat/sultan-be-fase-1`). |
| **Main Task 3 — Andre (Frontend `client/`)** | Implementasi `HomePage.jsx`, `EdukasiPage.jsx`, `EdukasiDetailPage.jsx`, `DalilCard.jsx`, & `MustahikGrid.jsx` (`feat/andre-fe-fase-1`). |
| **Skuad 2 — Team Jurnal (Falik & Idrys)** | Validasi 100% dalil Al-Qur'an, Hadits, transliterasi Latin, dan terjemahan resmi **Kemenag RI** untuk seluruh 5 artikel ensiklopedia dan 8 golongan mustahik. |

> **Aturan Batasan Wilayah (Anti-Konflik):**
> - Sultan **hanya** memodifikasi `server/`.
> - Andre **hanya** memodifikasi `client/`.
> - Iqbal **tidak** mengubah kode sumber aplikasi di `client/src/` maupun `server/src/`.

---

## 2. Ruang Lingkup (In-Scope & Out-of-Scope)

### In-Scope Fase 1
1. Penyediaan **13 entri data tervalidasi** pada tabel `edukasi_zakat` (**5 artikel ensiklopedia fiqh zakat** + **8 golongan mustahik/asnaf**) beserta **1 akun demo** (`zahra@sakinahzakat.id` / `Password123!`) melalui seeder idempoten (`server/seed.js`).
2. Penyediaan **3 endpoint REST API publik** di bawah `/api/v1/edukasi`:
   - `GET /api/v1/edukasi` (mendukung filter `?kategori=...`)
   - `GET /api/v1/edukasi/mustahik`
   - `GET /api/v1/edukasi/:slug`
3. Penerapan **in-memory cache** (`TTL = 5 menit`) dengan header respons `X-Cache: MISS` (panggilan pertama) dan `X-Cache: HIT` (panggilan berikutnya).
4. Penyediaan **3 halaman + 2 komponen UI** pada `client/`: `HomePage`, `EdukasiPage`, `EdukasiDetailPage`, `DalilCard`, dan `MustahikGrid` lengkap dengan tampilan teks Arab `dir="rtl" lang="ar"`, transliterasi Latin, terjemahan resmi Kemenag RI, loading skeleton, dan error state.

### Out-of-Scope (Feature Freeze)
- Tidak membuat fitur kalkulator zakat (`Fase 3`), panduan/niat/audio doa (`Fase 2`), FAQ & pencarian FTS (`Fase 4`), CMS admin/CRUD artikel, ataupun payment gateway.

---

## 3. Spesifikasi Database & Seeder (`server/`)

### 3.1. Penyelarasan Skema Tabel `edukasi_zakat` (Roadmap V2.1)
Sesuai **Roadmap V2.1**, sistem mengunci **5 tabel utama** (`edukasi_zakat`, `panduan_doa`, `master_nisab`, `faq_zakat`, `users`). Untuk Fase 1, tabel `edukasi_zakat` menyimpan tepat **13 baris** (**5 artikel ensiklopedia** + **8 golongan mustahik**) dengan struktur kolom minimal:

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Identitas unik entri |
| `slug` | `VARCHAR(180) NOT NULL UNIQUE` | Identifier URL ramah SEO (diindeks B-Tree) |
| `judul` | `VARCHAR(255) NOT NULL` | Judul artikel / nama golongan mustahik |
| `kategori` | `VARCHAR(100) NOT NULL` | Kategori materi (mis. `Dasar Zakat`, `Zakat Maal`, `Zakat Penghasilan`, `Zakat Fitrah`, `Mustahik`) |
| `ringkasan` | `TEXT` | Ringkasan singkat untuk tampilan kartu daftar |
| `isi_dalil_arab` | `TEXT NOT NULL` | Teks dalil Al-Qur'an / Hadits / istilah Arab berharakat |
| `dalil_latin` | `TEXT NOT NULL` | Transliterasi Latin resmi dalil |
| `terjemahan` | `TEXT NOT NULL` | Terjemahan resmi **Kemenag RI** (untuk Al-Qur'an) atau terjemahan sahih |
| `deskripsi` / `konten` | `TEXT NOT NULL` | Penjelasan fiqh zakat lengkap |
| `sumber_rujukan` | `VARCHAR(255) NOT NULL` | Rujukan ayat, kitab, Fatwa MUI, atau standar BAZNAS RI |
| `urutan` | `SMALLINT` | Urutan tampilan (khususnya `1..8` untuk 8 golongan mustahik) |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | Timestamp pembuatan & pembaruan |

> **Catatan Migrasi dari Baseline Fase 0 (`33bd535`):**
> Pada `server/migrations/001_initial_schema.sql` saat ini, `edukasi_zakat` belum memiliki kolom `isi_dalil_arab`, `dalil_latin`, `terjemahan`, `deskripsi`, `sumber_rujukan`, `urutan`, dan mustahik sempat dipisah ke tabel `mustahik_zakat`. Pada PR `feat/sultan-be-fase-1`, Sultan wajib menambahkan migrasi penyelarasan agar 13 entri (5 artikel + 8 asnaf) tersimpan konsisten pada `edukasi_zakat` (dan `seed.js` bersifat idempoten dengan `ON CONFLICT (slug) DO UPDATE`).

### 3.2. Inventaris 5 Artikel Ensiklopedia Fiqh Zakat

| No | Slug Acuan | Judul Materi | Kategori | Rujukan Utama |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `pengertian-dan-hikmah-zakat` | Pengertian, Kedudukan, dan Hikmah Zakat dalam Islam | Dasar Zakat | QS. Al-Baqarah: 43 & QS. At-Taubah: 103 |
| 2 | `syarat-wajib-nisab-dan-haul` | Syarat Wajib Zakat: Islam, Merdeka, Milik Sempurna, Nisab & Haul | Dasar Zakat | Fiqh az-Zakah (Yusuf al-Qaradawi) & BAZNAS RI |
| 3 | `zakat-penghasilan-dan-profesi` | Hukum dan Ketentuan Zakat Penghasilan (Profesi) | Zakat Penghasilan | Fatwa MUI No. 3 Tahun 2003 & BAZNAS RI (`Rp9.916.667/bln`) |
| 4 | `zakat-maal-emas-dan-simpanan` | Ketentuan Zakat Maal, Emas, Perak, dan Harta Simpanan | Zakat Maal | HR. Abu Dawud & Standar Nisab 85 gr Emas (`Rp119.000.000/thn`) |
| 5 | `zakat-fitrah-dan-ketentuannya` | Ketentuan Zakat Fitrah: Waktu, Takaran, dan Hikmah | Zakat Fitrah | HR. Bukhari & Muslim (`2,5 kg` / `3,5 liter` = `Rp37.500/jiwa`) |

### 3.3. Inventaris 8 Golongan Mustahik (Asnaf) — Dalil Utama QS. At-Taubah: 60

**Dalil Utama (`dalil_utama` pada `GET /api/v1/edukasi/mustahik`):**
- **Sumber:** `QS. At-Taubah: 60`
- **Teks Arab (`dir="rtl" lang="ar"`):**
  > إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ ۖ فَرِيضَةً مِّنَ اللَّهِ ۗ وَاللَّهُ عَلِيمٌ حَكِيمٌ
- **Transliterasi Latin:**
  *Innamaṣ-ṣadaqātu lil-fuqarā'i wal-masākīni wal-'āmilīna 'alaihā wal-mu'allafati qulūbuhum wa fir-riqābi wal-gārimīna wa fī sabīlillāhi wabnis-sabīl, farīḍatam minallāh, wallāhu 'alīmun ḥakīm.*
- **Terjemahan Resmi Kemenag RI:**
  "Sesungguhnya zakat itu hanyalah untuk orang-orang fakir, orang miskin, amil zakat, yang dilunakkan hatinya (mualaf), untuk (memerdekakan) hamba sahaya, untuk (membebaskan) orang yang berutang, untuk jalan Allah dan untuk orang yang sedang dalam perjalanan, sebagai kewajiban dari Allah. Allah Maha Mengetahui, Mahabijaksana."

**8 Golongan Mustahik (kategori `Mustahik`, urutan `1..8`):**

| Urutan | Slug Acuan | Nama Golongan | Teks Arab | Transliterasi | Ringkasan Kriteria |
| :---: | :--- | :--- | :---: | :--- | :--- |
| 1 | `mustahik-fakir` | Fakir | الْفُقَرَاءُ | *Al-Fuqarā'* | Orang yang hampir tidak memiliki harta/penghasilan sehingga tidak mampu memenuhi kebutuhan pokok hidup. |
| 2 | `mustahik-miskin` | Miskin | الْمَسَاكِينُ | *Al-Masākīn* | Orang yang memiliki harta atau penghasilan, namun tidak mencukupi kebutuhan dasar sehari-hari. |
| 3 | `mustahik-amil` | Amil | الْعَامِلُونَ عَلَيْهَا | *Al-'Āmilūna 'Alaihā* | Petugas/lembaga resmi yang ditugaskan menghimpun, mengelola, dan menyalurkan zakat. |
| 4 | `mustahik-mualaf` | Mualaf | الْمُؤَلَّفَةُ قُلُوبُهُمْ | *Al-Mu'allafatu Qulūbuhum* | Orang yang baru masuk Islam atau yang dilunakkan hatinya agar semakin teguh keimanannya. |
| 5 | `mustahik-riqab` | Riqab | فِي الرِّقَابِ | *Fir-Riqāb* | Hamba sahaya atau korban perbudakan modern yang memerlukan pembebasan diri. |
| 6 | `mustahik-gharimin` | Gharimin | الْغَارِمُونَ | *Al-Gārimūn* | Orang yang terlilit utang untuk memenuhi kebutuhan dasar hidup/kemaslahatan dan tidak mampu melunasinya. |
| 7 | `mustahik-fisabilillah` | Fisabilillah | فِي سَبِيلِ اللَّهِ | *Fī Sabīlillāh* | Pejuang di jalan Allah dalam bentuk dakwah, pendidikan Islam, dan kemaslahatan umat. |
| 8 | `mustahik-ibnu-sabil` | Ibnu Sabil | ابْنُ السَّبِيلِ | *Ibnus-Sabīl* | Musafir yang kehabisan bekal dalam perjalanan yang bukan untuk maksiat. |

---

## 4. Kontrak REST API & Caching (`server/`)

Seluruh endpoint wajib mengembalikan struktur top-level standar dari `server/src/utils/response.js`:

```json
{
  "success": true,
  "message": "Pesan deskriptif dalam Bahasa Indonesia",
  "data": {}
}
```

### 4.1. Daftar Endpoint Fase 1
1. **`GET /api/v1/edukasi`**
   - Query opsional: `?kategori=<string>`, `?page=<int>`, `?limit=<int>`.
   - Respons `200 OK`: `{ success: true, message: "...", data: { total, kategori, items: [...] } }`.
   - Header wajib: `X-Cache: MISS` (panggilan pertama/setelah TTL 5 menit) dan `X-Cache: HIT` (panggilan berikutnya).
2. **`GET /api/v1/edukasi/mustahik`**
   - **WAJIB didaftarkan sebelum `/edukasi/:slug`** pada Express 5 router (`edukasiRoutes.js`).
   - Respons `200 OK`: `{ success: true, message: "...", data: { dalil_utama: { sumber, arab, latin, terjemahan }, total: 8, items: [...] } }`.
   - Header wajib: `X-Cache: MISS` → `X-Cache: HIT`.
3. **`GET /api/v1/edukasi/:slug`**
   - Respons `200 OK`: `{ success: true, message: "...", data: { item: { ... } } }` (termasuk `isi_dalil_arab`, `dalil_latin`, `terjemahan`, `deskripsi`/`konten`, `sumber_rujukan`).
   - Respons `404 Not Found` (slug tidak valid): `{ success: false, message: "Materi edukasi tidak ditemukan", data: null }`.
   - Header wajib untuk respons sukses: `X-Cache: MISS` → `X-Cache: HIT`.

### 4.2. Spesifikasi `memoryCache` (`server/src/utils/cache.js`)
- Menyediakan fungsi `get(key)`, `set(key, value, ttlMs)`, `del(key)`, dan `clear()`.
- Default TTL: **5 menit (`300_000` ms)**.
- Tidak men-cache respons error (`404` / `5xx`).

---

## 5. Spesifikasi Antarmuka Pengguna (`client/`)

| File Target (`client/src/`) | Tanggung Jawab & Kriteria Kualitas |
| :--- | :--- |
| `components/DalilCard.jsx` | Merender teks Arab berharakat dengan atribut eksplisit **`dir="rtl" lang="ar"`** dan class font Arab ber-line-height longgar (`.font-arabic`), transliterasi Latin bercetak miring, terjemahan resmi **Kemenag RI**, serta badge sumber rujukan. |
| `components/MustahikGrid.jsx` | Menampilkan banner dalil utama **QS. At-Taubah: 60** (`DalilCard`) dan grid responsif 8 golongan mustahik lengkap dengan nama Indonesia, teks Arab (`dir="rtl" lang="ar"`), ikon Lucide yang relevan, dan deskripsi ringkas. |
| `pages/HomePage.jsx` | Hero section dakwah islami modern (tema Warm Cream–Sapphire), ringkasan 3 pilar layanan, preview acuan nisab terkunci (`85 gr` emas = `Rp119.000.000/thn` & `2,5 kg` beras = `Rp37.500/jiwa`), serta kartu *quick-access* ke Edukasi, Panduan Doa, Kalkulator, dan FAQ. |
| `pages/EdukasiPage.jsx` | Mengambil daftar artikel dari `GET /api/v1/edukasi` (dengan filter kategori) dan seksi 8 Mustahik dari `GET /api/v1/edukasi/mustahik`; menyertakan loading skeleton dan error state dengan tombol **"Coba Lagi"**. |
| `pages/EdukasiDetailPage.jsx` | Mengambil detail artikel dari `GET /api/v1/edukasi/:slug`, menampilkan `DalilCard`, uraian fiqh lengkap, rujukan, tombol kembali ke `/edukasi`, dan tampilan empty/404 ramah bila slug tidak ditemukan. |

---

## 6. Kriteria Selesai (Definition of Done / QA Gate Fase 1)

PR Fase 1 (`feat/sultan-be-fase-1` dan `feat/andre-fe-fase-1`) baru dapat disetujui untuk merge ke `staging` oleh QA Lead (Iqbal) apabila **seluruh** item berikut berstatus **LULUS**:

- [ ] Tabel `edukasi_zakat` terisi tepat **13 baris** (**5 artikel ensiklopedia** + **8 golongan mustahik**) melalui `npm run seed` idempoten (plus akun demo `zahra@sakinahzakat.id`).
- [ ] `GET /api/v1/edukasi`, `GET /api/v1/edukasi/mustahik`, dan `GET /api/v1/edukasi/:slug` mengembalikan format ketat `{ success, message, data }` serta HTTP `404` untuk slug tidak valid.
- [ ] Header `X-Cache` mengembalikan `MISS` pada panggilan pertama dan `HIT` pada panggilan kedua.
- [ ] Seluruh test integrasi backend (`npm test`) lulus 100%.
- [ ] `HomePage`, `EdukasiPage`, `EdukasiDetailPage`, `DalilCard`, dan `MustahikGrid` terhubung live ke API dan lulus `npm run lint` (`0 error`) serta `npm run build` tanpa error.
- [ ] Seluruh teks Arab menggunakan atribut `dir="rtl" lang="ar"`, disertai transliterasi Latin dan terjemahan resmi **Kemenag RI**, serta responsif mulai lebar `360px` hingga desktop.
- [ ] Konten dalil 5 artikel + 8 asnaf dikonfirmasi kesesuaian syariatnya bersama Skuad 2 Team Jurnal (Falik & Idrys).
