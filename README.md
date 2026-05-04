# Company Profile Himpunan — React + Express + Neon

Project ini adalah website company profile himpunan dengan halaman admin untuk mengelola jajaran organisasi.

## Stack

- Frontend: React JS + Vite
- Backend: Express.js
- Database: Neon PostgreSQL
- Auth: login admin email + password dari tabel `users`
- Deploy: Vercel

## Fitur

### User biasa

User biasa dapat membuka halaman utama website dan melihat:

- Profil himpunan
- Visi, misi, dan nilai organisasi
- Program kerja
- Jajaran pengurus himpunan

### Admin

Admin membuka:

```txt
/admin
```

Admin dapat:

- Login menggunakan email dan password
- Tambah data pengurus
- Edit data pengurus
- Hapus data pengurus
- Membuat akun admin tambahan untuk pengurus lain
- Menghapus akun admin lain

Data pengurus yang dikelola admin otomatis tampil di halaman utama company profile.

---

## Struktur Folder

```txt
himpunan-profile-react-express-neon/
├── api/
│   └── index.js                # Entry Express untuk Vercel Function
├── server/
│   ├── app.js                  # Express app dan seluruh route API
│   ├── db.js                   # Koneksi Neon PostgreSQL
│   ├── local.js                # Server local Express
│   ├── middleware/
│   │   └── auth.js             # Middleware JWT auth
│   └── scripts/
│       ├── init-db.js          # Membuat tabel users dan pengurus
│       └── seed-admin.js       # Membuat admin pertama
├── src/
│   ├── components/
│   │   └── PengurusCard.jsx
│   ├── lib/
│   │   └── api.js
│   ├── pages/
│   │   ├── App.jsx             # Halaman company profile
│   │   └── AdminPage.jsx       # Login dan dashboard admin
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
├── vercel.json
└── README.md
```

---

## 1. Persiapan Neon Database

1. Buka Neon dan buat project baru.
2. Buka menu **Connection Details**.
3. Copy connection string PostgreSQL.
4. Format connection string biasanya seperti ini:

```env
postgresql://user:password@host/database?sslmode=require
```

---

## 2. Menjalankan di Local

Masuk ke folder project:

```bash
cd himpunan-profile-react-express-neon
```

Install dependency:

```bash
npm install
```

Copy file environment:

```bash
cp .env.example .env
```

Kalau memakai Windows PowerShell:

```powershell
copy .env.example .env
```

Isi file `.env`:

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
JWT_SECRET="secret-panjang-minimal-32-karakter-ganti-ini"
ADMIN_SEED_NAME="Admin Himpunan"
ADMIN_SEED_EMAIL="admin@himpunan.test"
ADMIN_SEED_PASSWORD="Admin12345!"
PORT=5000
VITE_API_BASE_URL="http://localhost:5000"
CORS_ORIGIN=""
```

Siapkan tabel database:

```bash
npm run db:init
```

Buat admin pertama:

```bash
npm run db:seed
```

Jalankan project:

```bash
npm run dev
```

Buka website:

```txt
http://localhost:5173
```

Buka halaman admin:

```txt
http://localhost:5173/admin
```

Login memakai email dan password dari `.env`:

```txt
Email    : admin@himpunan.test
Password : Admin12345!
```

---

## 3. Cara Kerja Auth Admin

Project ini tidak memakai token admin manual.

Auth yang dipakai:

```txt
/admin login email + password
↓
Express cek tabel users di Neon
↓
Password dicek dengan bcryptjs
↓
Jika valid, Express membuat JWT
↓
React menyimpan JWT di localStorage
↓
Request CRUD admin memakai Authorization: Bearer token
```

Tabel `users` menyimpan:

- name
- email
- password_hash
- role

Password asli tidak disimpan di database. Yang disimpan adalah hasil hash.

---

## 4. Database Schema

Script `npm run db:init` membuat dua tabel:

### Tabel users

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Tabel pengurus

```sql
CREATE TABLE IF NOT EXISTS pengurus (
  id SERIAL PRIMARY KEY,
  foto_url TEXT,
  nama VARCHAR(150) NOT NULL,
  npm VARCHAR(80) NOT NULL,
  jabatan VARCHAR(150) NOT NULL,
  bio TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 5. Endpoint API

### Public

```txt
GET /api/health
GET /api/pengurus
```

### Auth

```txt
POST /api/auth/login
GET /api/auth/me
```

### Admin Pengurus

```txt
POST /api/pengurus
PUT /api/pengurus/:id
DELETE /api/pengurus/:id
```

### Admin Users

```txt
GET /api/users
POST /api/users
DELETE /api/users/:id
```

Endpoint admin wajib memakai header:

```txt
Authorization: Bearer token_login
```

---

## 6. Deploy ke Vercel

### A. Upload ke GitHub

1. Buat repository GitHub.
2. Push semua file project ini ke repository tersebut.

Contoh:

```bash
git init
git add .
git commit -m "initial company profile himpunan"
git branch -M main
git remote add origin https://github.com/username/nama-repo.git
git push -u origin main
```

### B. Import ke Vercel

1. Buka Vercel.
2. Klik **Add New Project**.
3. Pilih repository GitHub.
4. Framework akan terdeteksi sebagai **Vite**.
5. Pastikan:

```txt
Build Command    : npm run build
Output Directory : dist
```

### C. Environment Variables di Vercel

Tambahkan environment variable berikut di Vercel:

```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
JWT_SECRET=secret-panjang-minimal-32-karakter-ganti-ini
CORS_ORIGIN=https://nama-project.vercel.app
```

Untuk `VITE_API_BASE_URL`, tidak perlu diisi di Vercel agar frontend memakai domain yang sama.

Setelah environment variable diisi, klik **Redeploy**.

---

## 7. Catatan Penting Setelah Deploy

Sebelum login admin di Vercel, pastikan tabel dan admin pertama sudah dibuat di Neon.

Cara paling mudah:

1. Isi `.env` local dengan `DATABASE_URL` Neon yang sama.
2. Jalankan:

```bash
npm run db:init
npm run db:seed
```

Setelah itu, buka:

```txt
https://nama-project.vercel.app/admin
```

Login memakai email dan password admin yang sudah dibuat.

---

## 8. Tentang Foto Pengurus

Field foto menggunakan URL foto, bukan upload file langsung.

Contoh isi:

```txt
https://images.unsplash.com/photo-xxxx.jpg
```

Alasan:

- Vercel tidak cocok untuk menyimpan file upload secara permanen di filesystem serverless.
- Untuk upload file asli dari komputer, gunakan layanan tambahan seperti Cloudinary atau Supabase Storage.

---

## 9. Troubleshooting

### Error database connection

Cek kembali:

- `DATABASE_URL` sudah benar
- connection string Neon memakai `sslmode=require`
- database Neon masih aktif

### Login gagal

Cek:

- sudah menjalankan `npm run db:init`
- sudah menjalankan `npm run db:seed`
- email dan password sesuai `.env`

### API local tidak terpanggil

Pastikan `.env` local berisi:

```env
VITE_API_BASE_URL="http://localhost:5000"
```

Lalu restart:

```bash
npm run dev
```

### Halaman `/admin` error setelah deploy

Pastikan file `vercel.json` tidak dihapus. File itu mengatur agar route React seperti `/admin` tetap diarahkan ke `index.html`.

---

## 10. Rekomendasi Pengembangan Lanjutan

Untuk versi berikutnya, bisa ditambahkan:

- Upload foto ke Cloudinary
- Role admin berbeda, misalnya superadmin dan editor
- Ubah password admin
- Halaman berita/kegiatan himpunan
- Halaman galeri
- Kontak dan form aspirasi
