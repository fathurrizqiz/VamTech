# VampTech — Digital Services & Technology

Platform layanan digital VampTech dalam Bahasa Indonesia dengan katalog layanan, portofolio, daftar harga, formulir pemesanan terintegrasi WhatsApp, pelacakan status pesanan, dan dashboard admin berbasis PostgreSQL.

## Persyaratan di Laptop (Windows / macOS / Linux)

- **Node.js 22 LTS** (termasuk **npm 10.9.3**)
- **PostgreSQL 14+** (aktif secara lokal)

Cek versi di PowerShell:

```powershell
node --version
npm --version
```

## Cara Menjalankan di Laptop (PowerShell)

1. **Install dependensi**

```powershell
npm install --legacy-peer-deps --no-audit --no-fund
```

> Catatan: File `.npmrc` sudah mengaktifkan `legacy-peer-deps=true` agar konflik `esbuild` antara `vite` dan `drizzle-kit` tidak menghambat proses instalasi. Jika di Node 22 muncul peringatan `EBADENGINE` dari `@firebase/*`, hal itu aman diabaikan. Untuk melihat progres unduhan, tambahkan `--loglevel=http`.

2. **Buat file `.env`** dari contoh `.env.example`, lalu sesuaikan kredensial PostgreSQL lokal Anda:

```powershell
Copy-Item .env.example .env
```

Contoh isi `.env` lokal:

```env
APP_URL="http://localhost:3000"
SQL_HOST="localhost"
SQL_PORT="5432"
SQL_USER="postgres"
SQL_PASSWORD="password_postgres_anda"
SQL_DB_NAME="vamptech"
SQL_ADMIN_USER="postgres"
SQL_ADMIN_PASSWORD="password_postgres_anda"
ADMIN_EMAILS="email_anda@gmail.com"
```

3. **Buat database PostgreSQL** bernama `vamptech` (melalui pgAdmin atau `psql`), lalu dorong skema tabel dan isi data awal:

```powershell
npm run db:push
npm run db:seed
```

4. **Jalankan server pengembangan**

```powershell
npm run dev
```

Buka browser di `http://localhost:3000`.

## Perintah Tersedia

- `npm run dev` — Menjalankan server Express + Vite di `http://localhost:3000`
- `npm run build` — Membangun aset produksi ke folder `dist/`
- `npm run start` — Menjalankan aplikasi via `tsx server.ts`
- `npm run db:push` — Menyinkronkan skema Drizzle ke PostgreSQL
- `npm run db:seed` — Mengisi data awal kategori, layanan, portofolio, FAQ, dan pengaturan
- `npm run test` — Menjalankan unit test validasi & keamanan
- `npm run lint` — Pengecekan tipe TypeScript
- `npm run clean` — Menghapus hasil build `dist/`
