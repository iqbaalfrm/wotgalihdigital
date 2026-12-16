# Desa Wotgalih Digital

Portal resmi dan layanan persuratan online Desa Wotgalih, Kecamatan Jatinegara, Kabupaten Tegal. Dibangun sebagai program kerja KKN Teknik Informatika.

## Fitur

- Profil desa: sejarah, visi & misi, perangkat, potensi, dan wilayah.
- Pengajuan surat online dengan validasi, nomor unik `WGL-YYYY-XXXX`, dan unggah lampiran.
- Cek status pengajuan dengan nomor + verifikasi NIK/No. HP, stepper riwayat, dan cetak bukti.
- Panel admin: dashboard, tabel pengajuan (filter, sorting, pagination), detail, ubah status, lampiran, cetak surat, export CSV, dan ganti password.
- Keamanan dasar: rate limit, security headers, verifikasi akses publik, dan sesi NextAuth.

## Role Admin

Panel admin (`/admin`) memakai 3 role:

| Role | Akses |
|---|---|
| `super_admin` (Administrator / Kepala Desa) | Semua menu: pengajuan surat, konten web, pengaturan, dan **Pengguna & Role** |
| `operator` (Operator Pelayanan) | Dashboard dan pengelolaan pengajuan surat (verifikasi, ubah status, cetak, export CSV) |
| `editor` (Editor Konten) | Pengelolaan konten publik: berita, agenda, produk hukum, informasi publik |

- Akun admin lama dengan role `perangkat_desa` otomatis dianggap `super_admin`.
- Administrator dapat menambah/mengubah pengguna dan role di menu **Pengguna & Role** (`/admin/pengguna`).
- Form pengajuan surat publik (tanpa login) tersimpan ke database dan tampil di menu **Kelola Pengajuan Surat**.
- Konten yang dikelola di admin (berita, agenda, produk hukum, informasi publik) tampil di halaman publik; bila database belum berisi, halaman memakai konten statis bawaan.

## Stack

- Next.js 14 (App Router) + React 18
- TypeScript, Tailwind CSS 3.4, shadcn-style foundation (CVA + Radix Slot)
- Prisma 5 + PostgreSQL (Supabase)
- NextAuth (Credentials + bcrypt)
- Zod + React Hook Form
- Supabase Storage (lampiran)
- Lucide React (ikon)

## Struktur Singkat

```
app/                  Halaman & API route (App Router)
  admin/              Panel perangkat desa
  api/                Endpoint publik & admin
  layanan-surat/      Form & halaman berhasil
  cek-status/         Pelacakan pengajuan
  profil/             Profil desa
components/           Layout, UI, dan komponen admin
lib/                  Auth, Prisma, validasi, rate limit, storage, util
prisma/               Schema & seed
supabase/             Konfigurasi CLI Supabase (temp di-ignore)
design-system.md      Panduan visual & token
```

## Menjalankan Lokal

1. Install dependency:

   ```bash
   npm install
   ```

2. Buat `.env` dari contoh:

   ```bash
   copy .env.example .env
   ```

   Isi nilai berikut:

   | Variabel | Wajib | Keterangan |
   |---|---|---|
   | `DATABASE_URL` | Ya | Connection string PostgreSQL/Supabase |
   | `NEXTAUTH_SECRET` | Ya | `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | Ya | `http://localhost:3000` saat lokal |
   | `NEXT_PUBLIC_SITE_URL` | Tidak | URL publik untuk metadata/sitemap |
   | `SUPABASE_URL` | Untuk upload | URL project Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | Untuk upload | Service role key (server-only) |
   | `SUPABASE_BUCKET` | Untuk upload | Nama bucket lampiran |

3. Terapkan skema dan seed:

   ```bash
   npx prisma db push
   npm run seed
   ```

   > `prisma db push` mengubah database. Backup dulu jika berisi data penting.

4. Jalankan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000`.

## Akun Admin

Seed membuat akun demo:

- Username: `admin`
- Password: `admin123`

Akun demo hanya ditampilkan di halaman login pada mode development. **Ganti password setelah login pertama** melalui `/admin/pengaturan`, terutama di produksi.

## Scripts

| Script | Fungsi |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Prisma generate + build produksi |
| `npm start` | Jalankan build produksi |
| `npm run typecheck` | TypeScript tanpa emit |
| `npm run lint` | ESLint Next.js |
| `npm test` | Unit test Vitest |
| `npm run seed` | Seed database |
| `npm run prisma:push` | Prisma db push |

## Supabase Storage (Lampiran)

1. Buat bucket **private**, mis. `lampiran`.
2. Isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET` di `.env` dan Vercel.
3. Lampiran disimpan di path `pengajuan/YYYY/MM/<uuid>-<nama>` dan ditampilkan ke admin melalui signed URL 10 menit.
4. Jika storage belum dikonfigurasi, form tetap bisa dikirim tanpa lampiran dan API upload mengembalikan 503 dengan pesan yang jelas.

## Keamanan

- Jangan commit `.env` atau kredensial asli.
- Rotasi password database dan `NEXTAUTH_SECRET` bila pernah bocor.
- Rate limit in-memory bersifat per-instance; untuk traffic tinggi gunakan penyimpanan bersama (mis. Upstash Redis).
- Cek status publik memerlukan verifikasi NIK/No. HP untuk mengurangi enumerasi nomor.
- `/admin` dan `/api` diblokir dari crawler melalui `robots.txt`.

## Deploy (Vercel)

1. Import repository ke Vercel.
2. Tambahkan environment variables yang sama dengan `.env`.
3. Build command sudah `prisma generate && next build`.
4. Jalankan `prisma db push` dari mesin lokal/CI sebelum deploy pertama.
5. Pastikan `NEXTAUTH_URL` dan `NEXT_PUBLIC_SITE_URL` memakai domain produksi.

## Testing & CI

- Unit test: `tests/` dengan Vitest.
- CI GitHub Actions: install, typecheck, lint, test, dan build.
- Panduan visual dan anti-pattern ada di [`design-system.md`](./design-system.md).

## Catatan

- Data profil dan statistik desa saat ini statis di halaman; dapat dipindah ke CMS/DB pada pengembangan berikutnya.
- Template surat cetak menggunakan nama Kepala Desa saat ini; sesuaikan bila pejabat berubah.
