# AGENTS.md — Panduan Arsitektur & Aturan Kerja "Sakinah Zakat"

Dokumen ini merupakan **Single Source of Truth** arsitektur dan tata kelola pengembangan untuk proyek **Sakinah Zakat** (*Platform Dakwah Digital & Kalkulator Zakat Interaktif*). Seluruh developer dan agen AI wajib mematuhi spesifikasi terkunci di bawah ini.

---

## 1. Tech Stack Terkunci (Locked Stack)

Perubahan framework inti, runtime, atau database dilarang tanpa persetujuan Project Manager & Lead Architect.

| Lapisan | Direktori | Teknologi Terkunci | Catatan Implementasi |
| :--- | :--- | :--- | :--- |
| **Frontend** | `client/` | **React 19 + Vite + Tailwind CSS v4** | SPA modern, konsumsi API berdasarkan `api-contract.json`. |
| **Backend** | `server/` | **Node.js (ESM) + Express 5 + PostgreSQL** | Wajib `"type": "module"` di `server/package.json`. Gunakan `import`/`export` standar ESM. |
| **Autentikasi** | `server/` & `client/` | **Bearer JWT (HS256)** | Dikirim melalui header `Authorization: Bearer <token>` pada endpoint terproteksi. |
| **Dokumentasi & Kontrak** | `docs/` & `docs_fase_implementasi/` | **Markdown + JSON Schema Kontrak API** | `docs_fase_implementasi/api-contract.json` menjadi acuan baku integrasi FE-BE. |

---

## 2. Format Respons JSON Standar

Seluruh 20 endpoint di bawah prefix `/api/v1` **wajib** mengembalikan struktur JSON top-level yang identik baik untuk respons sukses maupun error:

```json
{
  "success": true,
  "message": "Pesan deskriptif singkat dalam Bahasa Indonesia",
  "data": {}
}
```

### Aturan Ketat Format Respons
1. Tipe field terkunci:
   - `success`: `boolean` (`true` untuk 2xx, `false` untuk 4xx/5xx).
   - `message`: `string` (ringkas, jelas, ramah pengguna/developer).
   - `data`: `object | null` (selalu `null` ketika tidak ada payload atau saat error tanpa detail terstruktur; bila mengembalikan daftar/koleksi, bungkus dalam object misalnya `{ "items": [...], "total": 10 }` agar tipe `data` tetap `object`).
2. Dilarang menambahkan properti top-level lain di luar `success`, `message`, dan `data`.
3. Format HTTP Status Code mengacu pada spesifikasi masing-masing endpoint di `docs_fase_implementasi/api-contract.json`.

---

## 3. Standar Nisab & Rumus Kalkulator Zakat Terkunci

Seluruh perhitungan zakat pada sistem ini mengacu secara ketat pada **Standar BAZNAS RI** dan **Fatwa MUI No. 3 Tahun 2003**. Backend (`server/`) adalah *single source of truth* melalui endpoint `GET /api/v1/kalkulator/nisab` dan `POST /api/v1/kalkulator/hitung`.

### A. Zakat Maal / Penghasilan / Emas
| Parameter | Nilai Terkunci | Keterangan |
| :--- | :--- | :--- |
| **Standar Nisab Emas** | `85` gram | Batas minimal kepemilikan emas murni |
| **Harga Acuan Emas** | `Rp1.400.000` / gram | Harga referensi terkunci proyek |
| **Nisab Tahunan** | `Rp119.000.000` / tahun | `85 × 1.400.000` |
| **Nisab Bulanan** | `Rp9.916.667` / bulan | `Math.round(119_000_000 / 12)` |
| **Kadar Zakat** | `2,5%` (`0.025`) | Berlaku bila harta/penghasilan mencapai atau melebihi nisab |
| **Aturan Pembulatan** | `Math.round()` (integer) | Seluruh hasil nominal zakat dibulatkan ke bilangan bulat Rupiah terdekat |

**Rumus:**
- Wajib Zakat Tahunan: `totalHarta >= 119000000` → `zakat = Math.round(totalHarta * 0.025)` (jika `< nisab`, maka `wajibZakat = false` dan `zakat = 0`).
- Wajib Zakat Bulanan (Penghasilan): `penghasilanBulanan >= 9916667` → `zakat = Math.round(penghasilanBulanan * 0.025)` (jika `< nisab`, maka `wajibZakat = false` dan `zakat = 0`).

### B. Zakat Fitrah
| Parameter | Nilai Terkunci | Keterangan |
| :--- | :--- | :--- |
| **Takaran Beras** | `2,5` kg atau `3,5` liter / jiwa | Standar wajib per jiwa |
| **Harga Acuan Beras** | `Rp15.000` / kg | Harga referensi terkunci proyek |
| **Nominal Fitrah / Jiwa** | `Rp37.500` / jiwa | `Math.round(2.5 * 15_000)` |
| **Aturan Pembulatan** | `Math.round()` (integer) | `totalZakat = Math.round(jumlahJiwa * 37500)` |

---

## 4. Pembagian 3 Main Task & Batasan Kepemilikan Wilayah

Proyek dikerjakan dalam 3 jalur kerja utama (*3 Main Tasks*) dengan kepemilikan direktori yang tegas untuk mencegah konflik penggabungan kode (*merge conflict*):

| Main Task | Lead / Penanggung Jawab | Wilayah Kerja (Ownership) | Ruang Lingkup Tugas |
| :--- | :--- | :--- | :--- |
| **1. PM / QA / Docs** | **Iqbal Pratama Taufiq** | Root repo, `docs/`, `docs_fase_implementasi/` | Inisialisasi repositori, arsitektur, `AGENTS.md`, `api-contract.json`, perencanaan fase (`docs_fase_implementasi/fases/`), manajemen branch & PR (`main ← staging ← feature/*`), serta QA terintegrasi. |
| **2. Backend / Database** | **Sultan Ghati** | `server/` | Implementasi 20 endpoint `/api/v1` dengan Node.js ESM + Express 5, skema & migrasi PostgreSQL, seeder data edukasi/panduan/FAQ, autentikasi Bearer JWT HS256, serta engine kalkulator zakat sesuai standar nisab terkunci. |
| **3. Frontend / QA UI** | **Muhamad Andre Syarif** | `client/` | Implementasi UI/UX dengan React 19 + Vite + Tailwind CSS v4, integrasi API sesuai `api-contract.json`, validasi form, responsivitas, dan QA antarmuka. |

> **Dukungan Tim Resmi (5 Anggota):**
> Selain pembagian 3 Main Task di atas, anggota tim **Moch Falik Habi Annawa** dan **Muhammad Idrys Marbawi** berkolaborasi penuh dalam penyusunan materi dakwah & rujukan syariah (konten edukasi, panduan niat/doa, FAQ), dokumentasi, serta pengujian fungsional lintas modul di bawah koordinasi PM.

### Aturan Batasan Kode (Boundary Rules)
- **Fase 0 & Peran PM/Docs**: Dilarang menulis kode aplikasi di dalam `client/src/` maupun `server/src/`.
- **Backend (`server/`)**: Dilarang mengubah struktur respons di luar kontrak `docs_fase_implementasi/api-contract.json`.
- **Frontend (`client/`)**: Dilarang meng-hardcode rumus nisab yang bertentangan dengan standar terkunci; sinkronkan nilai referensi melalui `GET /api/v1/kalkulator/nisab` dan hitung final melalui `POST /api/v1/kalkulator/hitung`.

---

## 5. Aturan Teknis & Kontrak Endpoint

1. **Prefix API**: Seluruh endpoint berada di bawah `/api/v1` (total **20 endpoint** sebagaimana didefinisikan di `docs_fase_implementasi/api-contract.json`).
2. **Urutan Routing Express 5**:
   - Daftarkan route statis **sebelum** route parameter dinamis agar tidak terjadi tabrakan matching:
     - `/edukasi/mustahik` **sebelum** `/edukasi/:slug`
     - `/panduan/niat` dan `/panduan/doa` **sebelum** `/panduan/:id`
     - `/faq/search`, `/faq/kategori`, `/faq/rujukan` **sebelum** route dinamis lain (jika ada)
3. **Autentikasi Terproteksi**:
   - Endpoint `/api/v1/auth/logout`, `/api/v1/profile`, dan `/api/v1/profile/password` wajib memverifikasi header `Authorization: Bearer <token>` dengan algoritma **JWT HS256**.
4. **Keamanan & Environment**:
   - Jangan pernah melakukan commit file `.env` atau kredensial database/JWT secret ke repositori. Sediakan hanya `.env.example`.
5. **Alur Branch Git**:
   - `main` (produksi/rilis stabil) ← `staging` (integrasi & QA) ← `feature/<nama-fitur>` (pengembangan aktif).
   - Dilarang melakukan *push* langsung ke `main`. Setiap perubahan harus melalui Pull Request ke `staging` terlebih dahulu.
