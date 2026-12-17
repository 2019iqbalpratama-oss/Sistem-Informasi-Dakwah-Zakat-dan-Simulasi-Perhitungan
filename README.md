# Sakinah Zakat

**Sakinah Zakat** adalah *Platform Dakwah Digital & Kalkulator Zakat Interaktif* yang menyediakan edukasi zakat, panduan niat dan doa, FAQ berbasis rujukan syariah, serta kalkulator zakat akurat sesuai standar **BAZNAS RI** dan **Fatwa MUI No. 3 Tahun 2003**.

---

## Ringkasan Arsitektur & Stack

| Lapisan | Teknologi | Direktori |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite + Tailwind CSS v4 | `client/` |
| **Backend** | Node.js (ESM) + Express 5 + PostgreSQL | `server/` |
| **Autentikasi** | Bearer JWT (`HS256`) | `server/` & `client/` |
| **Kontrak API** | 20 Endpoint di bawah `/api/v1` | `docs_fase_implementasi/api-contract.json` |

### Standar Nisab Terkunci
- **Zakat Maal / Penghasilan / Emas**: Emas `85 gr × Rp1.400.000 = Rp119.000.000/tahun` (`Rp9.916.667/bulan`), kadar **2,5%**, pembulatan integer `Math.round()`.
- **Zakat Fitrah**: `2,5 kg` / `3,5 liter` beras `× Rp15.000 = Rp37.500/jiwa`.

Panduan lengkap arsitektur, format respons standar, dan aturan kerja tersedia di:
- [docs_fase_implementasi/AGENTS.md](docs_fase_implementasi/AGENTS.md)
- [docs_fase_implementasi/api-contract.json](docs_fase_implementasi/api-contract.json)

---

## Struktur Folder

```text
sakinah-zakat/
├── .gitignore
├── README.md
├── client/                         # Frontend (React 19 + Vite + Tailwind CSS v4) — Area Andre
├── server/                         # Backend (Node.js ESM + Express 5 + PostgreSQL) — Area Sultan
├── docs/                           # Dokumentasi umum, laporan, & aset referensi proyek
└── docs_fase_implementasi/         # Dokumentasi arsitektur & kontrak implementasi — Area Iqbal
    ├── AGENTS.md                   # Aturan arsitektur, stack terkunci, nisab, & pembagian tugas
    ├── api-contract.json           # Kontrak resmi 20 endpoint REST API (/api/v1)
    └── fases/                      # Rencana & catatan implementasi per fase
```

---

## Alur Branch Git

Repositori ini menggunakan strategi branching berjenjang:

```text
main  ←  staging  ←  feature/<nama-fitur>
```

1. **`main`**: Branch rilis stabil (produksi). Hanya menerima merge dari `staging` setelah lolos QA dan persetujuan PM.
2. **`staging`**: Branch integrasi utama tempat penggabungan fitur Frontend dan Backend untuk pengujian terpadu.
3. **`feature/<nama-fitur>`**: Branch pengembangan per fitur/modul (misalnya `feature/be-auth-jwt`, `feature/fe-kalkulator-zakat`, `feature/docs-fase-0`). Dibuat dari `staging` dan digabungkan kembali ke `staging` melalui Pull Request.

> **Aturan:** Dilarang melakukan *direct push* ke branch `main`.

---

## Pembagian 3 Main Task

| Main Task | Lead | Wilayah Kerja |
| :--- | :--- | :--- |
| **PM / QA / Docs** | Iqbal Pratama Taufiq | Root repo, `docs/`, `docs_fase_implementasi/` |
| **Backend / Database** | Sultan Ghati | `server/` |
| **Frontend / QA UI** | Muhamad Andre Syarif | `client/` |

---

## Daftar Resmi Anggota Tim

| No | Nama Anggota | Peran / Kontribusi |
| :---: | :--- | :--- |
| 1 | **Iqbal Pratama Taufiq** | Project Manager, Lead Architect, QA & Documentation |
| 2 | **Sultan Ghati** | Backend & Database Engineer (`server/`) |
| 3 | **Muhamad Andre Syarif** | Frontend Engineer & UI QA (`client/`) |
| 4 | **Moch Falik Habi Annawa** | Anggota Tim — Konten Dakwah, Riset Syariah & Dukungan QA |
| 5 | **Muhammad Idrys Marbawi** | Anggota Tim — Konten Dakwah, Dokumentasi & Dukungan QA |
