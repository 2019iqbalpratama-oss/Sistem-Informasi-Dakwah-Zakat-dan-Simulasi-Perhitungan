# Sakinah Zakat — Frontend

Single-page application untuk edukasi zakat, panduan doa, kalkulator, FAQ, dan akun pengguna. Dibangun menggunakan React 19, Vite, Tailwind CSS v4, React Router, Axios, dan Lucide.

## Persiapan lokal

Persyaratan: Node.js 20 atau lebih baru dan npm.

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

Atur alamat API backend pada `.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/v1
```

Frontend memakai alamat lokal tersebut jika `VITE_API_URL` tidak diatur. Backend harus tersedia agar data edukasi, panduan, kalkulator, FAQ, dan autentikasi menggunakan layanan live.

## Skrip

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npm run build` | Membuat hasil produksi di `dist/` |
| `npm run preview` | Menyajikan hasil build secara lokal |

## Halaman

1. `/` — Beranda
2. `/edukasi` — Edukasi zakat dan mustahik
3. `/edukasi/:slug` — Detail materi edukasi
4. `/panduan-doa` — Panduan, niat, dan doa
5. `/kalkulator` — Kalkulator zakat
6. `/faq` — Tanya jawab dan rujukan
7. `/tentang` — Tentang dan status API
8. `/masuk` — Masuk dan pendaftaran
9. `/profil` — Profil pengguna

## Deploy

Atur environment variable `VITE_API_URL` di pengaturan proyek hosting ke URL API produksi, misalnya `https://api.example.com/api/v1`. Variabel `VITE_*` dipakai saat proses build; jalankan ulang deployment setelah mengubahnya. URL API harus menerima request dari domain frontend melalui konfigurasi CORS backend.

### Vercel

Impor repositori, set **Root Directory** ke `client`, gunakan `npm run build` sebagai build command dan `dist` sebagai output directory. Tambahkan `VITE_API_URL` pada Environment Variables untuk lingkungan yang akan di-deploy, lalu deploy. `vercel.json` mengatur rewrite SPA dan cache immutable untuk aset build.

### Netlify

Hubungkan repositori dan set **Base directory** ke `client`, **Build command** ke `npm run build`, dan **Publish directory** ke `dist`. Tambahkan `VITE_API_URL` pada Site configuration → Environment variables lalu deploy. `netlify.toml` mengatur rewrite SPA dan cache immutable untuk aset build.

## Pemeriksaan sebelum rilis

```powershell
npm run lint
npm run build
```

Periksa halaman langsung dan deep-link SPA di Chrome, Firefox, Safari, dan Edge; uji juga viewport 360 px, teks Arab berharakat, aksesibilitas, serta Lighthouse desktop dan mobile.
