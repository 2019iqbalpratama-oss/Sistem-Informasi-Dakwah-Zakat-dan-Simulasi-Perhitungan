# FASE 5 — Integrasi Live, Keamanan OWASP, Deployment Publik, Audit Kualitas & Code Freeze

Dokumen spesifikasi resmi **Fase 5 (Finalisasi & Rilis Produksi v1.0.0)** proyek **Sakinah Zakat**, diselaraskan dengan **Playbook Eksekusi Repositori Baru & Roadmap V2.1** (Minggu 3–4, Hari 11–20).

---

## 1. Pembagian 3 Main Task pada Fase 5

| Main Task | Branch Kerja | Deliverable Wajib In-Scope |
| :--- | :--- | :--- |
| **Main Task 1 — Iqbal (PM / QA / Release Lead)** | `docs/iqbal-qa-fase-5` → `staging` → `main` | Root `README.md` final, `docs/LAPORAN_PENGUJIAN_TEKNIS.md`, `docs/CHECKLIST_CODE_FREEZE_V1.md`, eksekusi `regression-nisab-15.test.js` ke URL produksi (`15/15`, `MAE & RMSE = Rp 0`), kawal Titik Serah Terima 3 & 4, PR `staging → main`, **Code Freeze H-19**, & Final Review H-20. |
| **Main Task 2 — Sultan (Backend & DevOps `server/`)** | `feat/sultan-be-fase-5` → `staging` | `server/docs/openapi.json` (OpenAPI 3.0.3, v2.0.0, 20 endpoint + `bearerAuth` + `GET /api/v1/docs`), validasi ketat `JWT_SECRET` produksi di `server/src/utils/auth.js`, `server/Dockerfile` + `.dockerignore` (HEALTHCHECK `/api/v1/health`), test Fase 5 di `api.test.js`, deploy PostgreSQL SSL + Express API HTTPS 24 jam, smoke test & monitoring survei SUS. |
| **Main Task 3 — Andre (Frontend & QA UI `client/`)** | `feat/andre-fe-fase-5` → `staging` | `client/vercel.json` & `client/netlify.toml` (SPA rewrite + cache immutable `/assets/*`), audit konektivitas live 9 halaman (non-mock), optimasi Google Lighthouse (**Performance >= 90** & **Accessibility >= 90** Desktop & Mobile), uji 4 browser & HP `360px` (Arab RTL), deploy SPA HTTPS, & update `client/README.md`. |

---

## 2. Spesifikasi Teknis Wajib (Penyesuaian Audit Roadmap V2.1)

### 2.1. Backend (`server/` — Sultan)
1. **OpenAPI v2.0.0 (`server/docs/openapi.json` & `GET /api/v1/docs`):**
   - Mencakup seluruh 20 endpoint (`/health`, `/auth/*`, `/profile`, `/profile/password`, `/edukasi*`, `/panduan*`, `/kalkulator*`, `/faq*`, `/docs`), `components.securitySchemes.bearerAuth`, dan array `servers` (lokal + produksi).
2. **Hardening OWASP & Produksi:**
   - Di `server/src/utils/auth.js`, tolak startup atau berikan error/peringatan keras jika `NODE_ENV === 'production'` masih menggunakan nilai default `JWT_SECRET`.
   - Aktifkan `DATABASE_SSL=true`, atur `CORS_ORIGIN` ketat ke domain produksi Frontend Andre, dan pastikan Helmet + `apiRateLimiter` (`120/mnt`) + `calcRateLimiter` (`60/mnt`) teruji di `server/tests/api.test.js`.
3. **Containerization (`server/Dockerfile` & `server/.dockerignore`):**
   - Basis `node:22-alpine`, instalasi `npm ci --omit=dev`, `EXPOSE 5000`, dan `HEALTHCHECK` ke `http://localhost:5000/api/v1/health`.

### 2.2. Frontend (`client/` — Andre)
1. **Konfigurasi Hosting SPA:**
   - `client/vercel.json` dan `client/netlify.toml` wajib memiliki rewrite `/* → /index.html` dan header `Cache-Control: public, max-age=31536000, immutable` untuk `/assets/*`.
2. **Audit Google Lighthouse (`>= 90`) & Aksesibilitas:**
   - Lengkapi `<title>`, `<meta name="description">`, `lang="id"`, `preconnect` Google Fonts, `font-display: swap`, `aria-label` pada seluruh tombol ikon, `alt` pada gambar, urutan heading (`h1 → h2 → h3`), kontras WCAG AA, dan code-splitting `React.lazy` untuk 9 route.
3. **Uji 4 Browser & Viewport `360px`:**
   - Pastikan keterbacaan teks Arab berharakat (`dir="rtl" lang="ar"`) dan `0` horizontal overflow pada Chrome, Firefox, Safari, Edge, dan layar ponsel `360px`.
4. **Dokumentasi Frontend (`client/README.md`):**
   - Ganti boilerplate Vite dengan panduan setup lokal, env `VITE_API_URL`, `npm run lint`/`build`, panduan deploy Vercel/Netlify, dan daftar 9 halaman.

### 2.3. Out-of-Scope (Feature Freeze)
- Dilarang menambah fitur baru di luar 6 fase (tanpa payment gateway, tanpa kalkulator kripto terpisah, tanpa redesign besar UI, tanpa perubahan rumus kalkulator zakat).

---

## 3. Kriteria Selesai (DoD Fase 5 & Rilis `v1.0.0`)

- [ ] Seluruh item di `docs/CHECKLIST_CODE_FREEZE_V1.md` lulus 100%.
- [ ] `server/` (`66/66` automated + 15 regresi publik `MAE/RMSE = Rp 0`) dan `client/` (`lint` 0 error, `build` sukses, Lighthouse >= 90, 4 browser & `360px` lulus) terverifikasi.
- [ ] PR `staging → main` ter-merge bersih, tag `v1.0.0` diterbitkan, **Code Freeze Hari ke-19** terjaga, dan **Final Review Hari ke-20** (5 anggota) disahkan.
