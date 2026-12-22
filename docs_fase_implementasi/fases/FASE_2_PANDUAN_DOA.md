# FASE 2 — Panduan Tata Cara Ibadah, Bacaan Niat, Kumpulan Doa & 8 Audio Doa Statis

Dokumen spesifikasi resmi **Fase 2** proyek **Sakinah Zakat** (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*), diselaraskan dengan **Playbook Eksekusi Repositori Baru & Roadmap V2.1**, `docs_fase_implementasi/AGENTS.md`, dan `docs_fase_implementasi/api-contract.json`.

---

## 1. Informasi Umum & Pembagian 3 Main Task

| Atribut | Ketetapan Resmi Fase 2 (Roadmap V2.1) |
| :--- | :--- |
| **Jadwal** | Minggu 1, Hari 4–5 (ditutup dengan **Titik Serah Terima 1**) |
| **Main Task 1 — Iqbal (PM / QA / Docs)** | Validasi 12 item (`4` tata cara + `5` niat + `3` doa) bersama Team Jurnal, verifikasi cross-check persis 8 berkas `/audio/*.mp3` antara BE & FE, review PR Fase 2 ke `staging`, serta penerbitan Berita Acara Titik Serah Terima 1 (`docs/iqbal-qa-fase-2`). |
| **Main Task 2 — Sultan (Backend `server/`)** | Implementasi tabel terpadu `panduan_doa`, `PanduanDoaModel.js`, `PanduanDoaController.js`, `panduanRoutes.js` + validasi `express-validator`, seeder 12 item (8 `audio_url`), dan test integrasi Fase 2 (`feat/sultan-be-fase-2`). |
| **Main Task 3 — Andre (Frontend `client/`)** | Implementasi `PanduanDoaPage.jsx` (stepper 4 langkah, tab Niat vs Doa, Salin Doa + Toast), penempatan 8 file `.mp3` di `client/public/audio/`, dan `AudioDoaPlayer.jsx` (dukungan path `'/'` + `'http'` & fallback Web Speech API) (`feat/andre-fe-fase-2`). |
| **Skuad 2 — Team Jurnal (Falik & Idrys)** | Validasi 100% harakat teks Arab, transliterasi Latin, terjemahan Indonesia, catatan adab, dan rujukan untuk seluruh 12 item panduan/niat/doa. |

> **Aturan Batasan Wilayah (Anti-Konflik):**
> - Sultan **hanya** memodifikasi `server/`.
> - Andre **hanya** memodifikasi `client/`.
> - Iqbal **tidak** mengubah kode sumber aplikasi di `client/src/` maupun `server/src/`.

---

## 2. Ruang Lingkup (In-Scope & Out-of-Scope)

### In-Scope Fase 2
1. Penyediaan tepat **12 item tervalidasi** pada tabel `panduan_doa` (`4` jenis `tata_cara`, `5` jenis `niat`, `3` jenis `doa`) melalui seeder idempoten (`server/seed.js`).
2. Penyediaan **4 endpoint REST API publik** di bawah `/api/v1/panduan`:
   - `GET /api/v1/panduan` (opsional query `?jenis=tata_cara|niat|doa`, mengembalikan `{ total, filter_jenis, items, grouped: { tata_cara, niat, doa } }`)
   - `GET /api/v1/panduan/niat`
   - `GET /api/v1/panduan/doa`
   - `GET /api/v1/panduan/:id` (validasi integer positif via `express-validator`, `404` bila tidak ditemukan)
3. Pengadaan **8 berkas audio `.mp3`** terkompresi di `client/public/audio/` dengan nama berkas **100% identik** terhadap kolom `audio_url` di `server/src/data/seedData.js`.
4. Implementasi komponen **`AudioDoaPlayer.jsx`** (Play/Pause/Resume/Stop + loading state, menerima path relatif `'/'` maupun `'http'`, fallback otomatis ke Web Speech API, serta cleanup saat unmount) dan halaman **`PanduanDoaPage.jsx`** (stepper 4 langkah, tab Niat vs Doa, tombol Salin Doa dengan clipboard & `ToastNotification`).

### Out-of-Scope (Feature Freeze)
- Tidak membuat upload/recording audio pengguna, tidak membuat logika kalkulator zakat (`Fase 3`), tidak membuat FAQ/FTS (`Fase 4`), dan tanpa payment gateway.

---

## 3. Spesifikasi Database & Inventaris 12 Item (`server/`)

### 3.1. Penyelarasan Tabel Terpadu `panduan_doa` (Roadmap V2.1)
Sesuai **Roadmap V2.1** (5 tabel utama: `edukasi_zakat`, `panduan_doa`, `master_nisab`, `faq_zakat`, `users`), Sultan wajib menambahkan migrasi penyelarasan (mis. `005_panduan_doa_unified.sql`) untuk memastikan tabel `panduan_doa` memiliki struktur minimal:

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Identitas unik |
| `slug` | `VARCHAR(160) NOT NULL UNIQUE` | Kunci idempoten upsert (`ON CONFLICT (slug) DO UPDATE`) |
| `jenis` | `VARCHAR(30) NOT NULL` | Wajib dibatasi `CHECK (jenis IN ('tata_cara', 'niat', 'doa'))` |
| `urutan` | `SMALLINT NOT NULL DEFAULT 1` | Urutan tampilan per jenis |
| `judul` | `VARCHAR(255) NOT NULL` | Judul langkah / bacaan niat / doa |
| `ringkasan` | `TEXT NOT NULL DEFAULT ''` | Ringkasan singkat atau deskripsi langkah |
| `isi_arab` | `TEXT NOT NULL DEFAULT ''` | Teks Arab berharakat (`''` untuk langkah tata cara bila tidak ada doa khusus) |
| `latin` | `TEXT NOT NULL DEFAULT ''` | Transliterasi Latin |
| `terjemahan` | `TEXT NOT NULL DEFAULT ''` | Terjemahan Bahasa Indonesia resmi/sahih |
| `catatan_adab` | `TEXT NOT NULL DEFAULT ''` | Adab pelaksanaan & keterangan ringkas |
| `audio_url` | `VARCHAR(255)` | `NULL` untuk `tata_cara`; wajib `/audio/<nama>.mp3` untuk 5 `niat` & 3 `doa` |
| `sumber_rujukan` | `VARCHAR(255) NOT NULL DEFAULT ''` | Dalil Al-Qur'an, Hadits, atau rujukan kitab/BAZNAS |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | Timestamp pembuatan & pembaruan |

### 3.2. Bagian A — 4 Langkah Tata Cara (`jenis = 'tata_cara'`, `audio_url = null`)

| Urutan | Slug Acuan | Judul Langkah | Ringkasan Panduan | `audio_url` |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `tata-cara-1-niat` | Langkah 1: Meluruskan Niat karena Allah SWT | Menetapkan niat tulus di dalam hati (dan boleh dilafalkan) untuk menunaikan kewajiban zakat fitrah, maal, atau penghasilan semata mengharap ridha Allah SWT. | `null` |
| 2 | `tata-cara-2-hitung` | Langkah 2: Menghitung Harta & Memastikan Nisab | Menginventarisasi aset/penghasilan halal bersih setelah dikurangi utang jatuh tempo, mencocokkan dengan batas nisab (`85 gr` emas = `Rp119.000.000/thn` atau `Rp9.916.667/bln`, kadar `2,5%`; fitrah `2,5 kg`/`3,5 liter` = `Rp37.500/jiwa`). | `null` |
| 3 | `tata-cara-3-salurkan` | Langkah 3: Menyalurkan ke 8 Mustahik / Amil Resmi | Menyerahkan dana/beras zakat secara tepat sasaran kepada delapan golongan mustahik (QS. At-Taubah: 60) baik secara langsung maupun melalui lembaga amil resmi (BAZNAS/LAZ). | `null` |
| 4 | `tata-cara-4-akad-doa` | Langkah 4: Akad Serah Terima & Membaca Doa | Melakukan ijab-qabul serah terima zakat dengan penuh hormat (menjaga martabat mustahik), diikuti pembacaan doa muzaki dan doa keberkahan dari penerima/amil. | `null` |

### 3.3. Bagian B — 5 Bacaan Niat Zakat (`jenis = 'niat'`, 5 Path Audio Terkunci)

| Urutan | Slug Acuan | Judul Niat | Teks Arab (`dir="rtl" lang="ar"`) | `audio_url` Terkunci |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `niat-zakat-fitrah-diri` | Niat Zakat Fitrah untuk Diri Sendiri | نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِي فَرْضًا لِلَّهِ تَعَالَى | `/audio/niat-zakat-fitrah-diri.mp3` |
| 2 | `niat-zakat-fitrah-keluarga` | Niat Zakat Fitrah untuk Diri Sendiri dan Keluarga | نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّي وَعَنْ جَمِيعِ مَا يَلْزَمُنِي نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلَّهِ تَعَالَى | `/audio/niat-zakat-fitrah-keluarga.mp3` |
| 3 | `niat-zakat-fitrah-istri` | Niat Zakat Fitrah untuk Istri | نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ زَوْجَتِي فَرْضًا لِلَّهِ تَعَالَى | `/audio/niat-zakat-fitrah-istri.mp3` |
| 4 | `niat-zakat-maal` | Niat Zakat Maal (Harta Simpanan) | نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلَّهِ تَعَالَى | `/audio/niat-zakat-maal.mp3` |
| 5 | `niat-zakat-penghasilan` | Niat Zakat Penghasilan / Profesi | نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ كَسْبِي وَمَالِي فَرْضًا لِلَّهِ تَعَالَى | `/audio/niat-zakat-penghasilan.mp3` |

### 3.4. Bagian C — 3 Bacaan Doa Zakat (`jenis = 'doa'`, 3 Path Audio Terkunci)

| Urutan | Slug Acuan | Judul Doa | Teks Arab (`dir="rtl" lang="ar"`) | `audio_url` Terkunci |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `doa-muzaki` | Doa Muzaki Saat Menyerahkan Zakat | رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ | `/audio/doa-muzaki.mp3` |
| 2 | `doa-mustahik` | Doa Penerima / Amil untuk Muzaki | آجَرَكَ اللَّهُ فِيمَا أَعْطَيْتَ، وَبَارَكَ فِيمَا أَبْقَيْتَ، وَجَعَلَهُ لَكَ طَهُورًا | `/audio/doa-mustahik.mp3` |
| 3 | `doa-keberkahan-nabawi` | Doa Keberkahan Nabawi dalam Menunaikan Zakat | اللَّهُمَّ اجْعَلْهَا مَغْنَمًا وَلَا تَجْعَلْهَا مَغْرَمًا | `/audio/doa-keberkahan-nabawi.mp3` |

> **Kontrak Penamaan 8 Berkas Audio (Wajib 100% Identik BE ↔ FE):**
> Kedelapan file di atas wajib tersimpan di `client/public/audio/` dengan ejaan huruf kecil (lowercase), pemisah tanda hubung (`-`), dan ekstensi `.mp3` persis seperti kolom `audio_url` pada `server/src/data/seedData.js`.

---

## 4. Kontrak REST API Fase 2 (`server/`)

Seluruh respons wajib menggunakan format standar `{ success, message, data }` dari `server/src/utils/response.js`.

1. **Urutan Routing Express 5 (`server/src/routes/panduanRoutes.js`):**
   - **WAJIB** mendaftarkan `GET /niat` dan `GET /doa` **sebelum** `GET /:id`.
2. **Daftar Endpoint & Validasi (`express-validator`):**
   - `GET /api/v1/panduan` — Query opsional `?jenis=tata_cara|niat|doa` (tolak nilai di luar enum dengan `400`). Mengembalikan `{ total, filter_jenis, items, grouped: { tata_cara, niat, doa } }`.
   - `GET /api/v1/panduan/niat` — Mengembalikan 5 item `niat` beserta `audio_url`.
   - `GET /api/v1/panduan/doa` — Mengembalikan 3 item `doa` beserta `audio_url`.
   - `GET /api/v1/panduan/:id` — Parameter `id` divalidasi integer positif (`isInt({ min: 1 })`, `400` jika tidak valid); mengembalikan `404` dengan `{ success: false, message: "Panduan zakat tidak ditemukan", data: null }` bila ID tidak ditemukan.

---

## 5. Spesifikasi Frontend & Audio Player (`client/`)

| File Target (`client/`) | Kriteria Wajib (Penyesuaian Audit Roadmap V2.1) |
| :--- | :--- |
| `public/audio/*.mp3` (8 file) | Berisi 8 berkas `.mp3` terkompresi yang namanya 100% cocok dengan `seedData.js`. |
| `src/components/AudioDoaPlayer.jsx` | - Kontrol **Play, Pause, Resume, Stop**, dan indikator **loading/playing**.<br>- **Wajib menerima `audioUrl` diawali `'/'` (path statis lokal) MAUPUN `'http'`** untuk memutar `new Audio(audioUrl)` (perbaikan Audit V2.1 #1).<br>- Jika `audioUrl` kosong atau gagal diputar (`onerror` / promise rejection), otomatis **fallback ke `window.speechSynthesis` (Web Speech API)** dengan prioritas voice Arab (`ar`) lalu `id-ID`.<br>- Wajib membersihkan instance audio (`pause()`) dan `window.speechSynthesis.cancel()` saat komponen unmount. |
| `src/services/api.js` | Menambahkan objek `panduanApi` (`getAll`, `getNiat`, `getDoa`, `getById`). |
| `src/pages/PanduanDoaPage.jsx` | - Terhubung live ke `panduanApi` (dengan loading skeleton & error state "Coba Lagi").<br>- **Stepper interaktif 4 langkah** tata cara (`Niat → Hitung → Salurkan → Akad & Doa`) dengan tombol *Sebelumnya/Berikutnya*.<br>- **Tab pemilih Niat (5 item) vs Doa (3 item)**.<br>- Kartu bacaan menampilkan teks Arab **`dir="rtl" lang="ar"`** (`.font-arabic`), transliterasi Latin miring, terjemahan Indonesia, catatan adab, tombol **"Salin Doa"** (`navigator.clipboard.writeText` + `ToastNotification`), serta komponen `AudioDoaPlayer`. |

---

## 6. Kriteria Selesai (Definition of Done / QA Gate Fase 2)

- [ ] `server/src/data/seedData.js` & `server/seed.js` mengisi tepat **12 item `panduan_doa`** (`4` `tata_cara`, `5` `niat`, `3` `doa`) secara idempoten.
- [ ] Keempat endpoint `/api/v1/panduan*` lulus validasi `express-validator`, format `{ success, message, data }`, routing `/niat` & `/doa` sebelum `/:id`, dan `npm test` 100% hijau.
- [ ] **8/8 berkas `.mp3`** di `client/public/audio/` 100% cocok karakter-per-karakter dengan `audio_url` di `seedData.js`.
- [ ] `AudioDoaPlayer.jsx` mendukung path `'/'` & `'http'` serta fallback Web Speech API + cleanup unmount.
- [ ] `PanduanDoaPage.jsx` memiliki stepper 4 langkah, tab Niat/Doa, tombol Salin Doa (+ toast), atribut `dir="rtl" lang="ar"`, serta lulus `npm run lint` (`0 error`) dan `npm run build`.
- [ ] **Berita Acara Titik Serah Terima 1** (`docs/BERITA_ACARA_SERAH_TERIMA_1.md`) lengkap dan siap disepakati bersama Team Jurnal (Falik & Idrys).
