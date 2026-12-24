# FASE 4 — FAQ Interaktif (22 Pertanyaan Kontemporer), Pencarian GIN FTS & 8 Rujukan Kitab Fiqh

Dokumen spesifikasi resmi **Fase 4** proyek **Sakinah Zakat** (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*), diselaraskan dengan **Playbook Eksekusi Repositori Baru & Roadmap V2.1**, `docs_fase_implementasi/api-contract.json`, serta implementasi backend Fase 4 pada `staging` (`7b7cc0c`).

---

## 1. Informasi Umum & Pembagian 3 Main Task

| Atribut | Ketetapan Resmi Fase 4 (Roadmap V2.1) |
| :--- | :--- |
| **Jadwal** | Minggu 2–3, Hari 8–11 |
| **Main Task 1 — Iqbal (PM / QA / Docs)** | Audit kelengkapan 22 FAQ (4 kategori) & 8 rujukan kitab fiqh, validasi akurasi query GIN FTS (`kripto`, `KRIPTO`, `saham`, `KPR`, `emas`, `THR`, `online`, `tidakada123`), audit UI `FaqPage.jsx`, review & merge PR Fase 4 ke `staging` (`docs/iqbal-qa-fase-4`). |
| **Main Task 2 — Sultan (Backend `server/`)** | Implementasi `007_faq_fts_and_rujukan.sql` (indeks GIN FTS `'simple'`), `FaqModel.js`, `FAQController.js`, `faqRoutes.js`, seeder 22 FAQ + 8 rujukan, dan test integrasi Fase 4 (`feat/sultan-be-fase-4` — **sudah ter-merge PR #15**). |
| **Main Task 3 — Andre (Frontend `client/`)** | Implementasi `client/src/hooks/useDebounce.js` (`280 ms`), `faqService` di `client/src/services/api.js`, dan `client/src/pages/FaqPage.jsx` (`feat/andre-fe-fase-4`). |
| **Skuad 2 — Team Jurnal (Falik & Idrys)** | Validasi kesesuaian syariat 22 jawaban FAQ kontemporer dan 8 rujukan kitab fiqh/regulasi. |

---

## 2. Ruang Lingkup (In-Scope & Out-of-Scope)

### In-Scope Fase 4
1. **22 Pertanyaan FAQ Kontemporer** dalam **4 kategori** terkunci (`6` Zakat Profesi, `6` Harta Simpanan, `5` Bisnis Modern, `5` Mustahik) yang konsisten dengan acuan nisab proyek (`Rp119.000.000/thn`, `Rp9.916.667/bln`, `Rp37.500/jiwa`).
2. **8 Rujukan Kitab Fiqh Muktamad, Fatwa MUI & Regulasi RI** (termasuk *Fiqh az-Zakah*, *Al-Majmu'*, *Al-Mughni*, *Al-Fiqh al-Islami wa Adillatuhu*, Fatwa MUI No. 3/2003, UU No. 23/2011, PMA No. 52/2014, dan SK Ketua BAZNAS RI).
3. **4 Endpoint REST API publik** dengan pencarian hybrid PostgreSQL **GIN Full-Text Search** (`to_tsvector('simple', ...) @@ plainto_tsquery('simple', ...)`) + `ILIKE` case-insensitive + ranking `ts_rank`.
4. **Halaman `FaqPage.jsx` interaktif** dengan debounced search `280 ms`, filter kategori horizontal-scroll, accordion single/multi-expand, empty state dengan tag saran, dan seksi `#rujukan` 8 kartu rujukan.

### Out-of-Scope (Feature Freeze)
- Tanpa form submit pertanyaan publik, tanpa panel admin approval FAQ, dan tanpa chatbot AI.

---

## 3. Kontrak API Backend Fase 4 (Terverifikasi di `staging` @ `7b7cc0c`)

Seluruh respons mengembalikan struktur standar `{ success, message, data }`:

| Endpoint | Query / Validasi | Struktur `data` Aktual (`FAQController.js`) |
| :--- | :--- | :--- |
| `GET /api/v1/faq` | Opsional `?kategori=<nama\|slug>`, `?page`, `?limit` (`X-Cache: MISS/HIT`) | `{ total, kategori, items: [{ id, slug, kategori, kategori_slug, urutan, pertanyaan, jawaban, rujukan_dalil, rujukan }], pagination }` |
| `GET /api/v1/faq/search` | Wajib `?q=<min 2 char>` (`400` jika `< 2 char`), opsional `?kategori=...` | `{ query, kategori, total, items: [...] }` |
| `GET /api/v1/faq/kategori` | — (`X-Cache: MISS/HIT`) | `{ total: 4, items: [{ slug, nama, kategori, jumlah }] }` |
| `GET /api/v1/faq/rujukan` | — (`X-Cache: MISS/HIT`) | `{ total: 8, items: [{ id, kode, judul, sumber, kategori, penulis, tahun, deskripsi, urutan }] }` |

---

## 4. Spesifikasi Frontend Fase 4 (`client/` — Acuan PR `feat/andre-fe-fase-4`)

1. **`client/src/hooks/useDebounce.js`:**
   - Custom hook `useDebounce(value, delay = 280)` menggunakan `useState` + `useEffect` (`setTimeout` / `clearTimeout`) agar pengetikan pengguna tidak membanjiri endpoint `/api/v1/faq/search`.
2. **`client/src/services/api.js` (Tambahkan `faqService`):**
   - `faqService.getAll(params)` → `GET /faq`
   - `faqService.search({ q, kategori })` → `GET /faq/search`
   - `faqService.getKategori()` → `GET /faq/kategori`
   - `faqService.getRujukan()` → `GET /faq/rujukan`
3. **`client/src/pages/FaqPage.jsx`:**
   - **Hero Section + Live Search Bar:** input pencarian real-time dengan ikon kaca pembesar dan tombol **Clear (`X`)** ketika teks terisi. Catatan integrasi: panggil `faqService.search` saat `debouncedQuery.trim().length >= 2` (jika kosong/`< 2` karakter, tampilkan daftar `faqService.getAll` sesuai kategori aktif agar tidak memicu HTTP `400`).
   - **Filter Kategori Pill (Horizontal-Scroll di Mobile):** pill **"Semua Kategori"** (total `22`) + 4 kategori dinamis dari `GET /api/v1/faq/kategori` beserta jumlah pertanyaan (`6`, `6`, `5`, `5`), disusun responsif dengan overflow-x scroll halus di layar sempit (`360px`).
   - **Toggle Mode Accordion:** checkbox/switch **"Buka beberapa item sekaligus"** (mode *single-expand* secara default; *multi-expand* bila dicentang).
   - **Accordion FAQ Smooth:** animasi buka-tutup halus, menampilkan badge `kategori`, `pertanyaan`, `jawaban` lengkap, dan badge **`rujukan_dalil`** (fallback `rujukan`).
   - **Empty State Informatif:** tampil saat hasil pencarian `0` item, menampilkan tombol tag saran cepat **`#kripto`**, **`#saham`**, **`#KPR`**, **`#emas`**, **`#THR`**, **`#online`** (klik tag otomatis mengisi search bar) serta tombol **"Tampilkan Semua FAQ"**.
   - **Seksi `#rujukan` (8 Rujukan Kitab Fiqh & Regulasi):** grid responsif 8 kartu menampilkan `judul`, `kategori`, `penulis`/`sumber`, `tahun`, dan `deskripsi` dari `GET /api/v1/faq/rujukan`.
   - **Loading Skeleton & Error State:** tampilkan skeleton saat memuat data dan pesan error ramah dengan tombol **"Coba Lagi"** jika API gagal diakses.

---

## 5. Kriteria Selesai (Definition of Done / QA Gate Fase 4)

- [x] Backend: 22 FAQ (`6/6/5/5`), 8 rujukan kitab/regulasi, indeks GIN FTS (`idx_faq_zakat_fts_simple`), 4 endpoint `/api/v1/faq*`, dan test integrasi Fase 4 terimplementasi di `staging` (`7b7cc0c`).
- [ ] Frontend: `useDebounce.js` (`280 ms`), `faqService`, dan `FaqPage.jsx` terhubung live ke API, responsif `360px`–desktop, serta lulus `npm run lint` (`0 error`) dan `npm run build`.
- [ ] Uji end-to-end pencarian (`kripto`, `KRIPTO`, `saham`, `KPR`, `emas`, `THR`, `online`, `tidakada123`), filter kategori, accordion single/multi-expand, empty state, dan 8 kartu `#rujukan` lulus 100%.
- [ ] PR `feat/andre-fe-fase-4` ter-merge bersih ke `staging`.
