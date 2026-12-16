# Backend Dongan Bisuk Tani

Backend ada **di dalam proyek Next.js yang sama** (Route Handlers di `app/api/*`), ditulis dengan TypeScript. Tidak perlu server terpisah.

Stack: Drizzle ORM + SQLite (dev), sesi JWT di cookie httpOnly (`jose`), hash sandi `bcryptjs`, validasi `zod`.

## Menjalankan
```bash
npm install
cp .env.example .env.local      # isi SESSION_SECRET (openssl rand -base64 48)
npm run db:push                 # buat tabel
npm run db:seed                 # data contoh (opsional)
npm run dev
```
Akun seed (sandi `Password123`): admin@ / penyuluh@ / mitra@ / petani@ `dongan.test`.

## Struktur
- `db/schema.ts` tabel: users, posts, comments, laporan
- `lib/` auth, sesi, validasi, helper HTTP, rate limit
- `proxy.ts` melindungi halaman /petani, /penyuluh, /mitra, /admin
- `app/api/**/route.ts` endpoint

## Endpoint
| Method & path | Akses | Keterangan |
|---|---|---|
| POST `/api/auth/register` | publik | `{nama, hp, email?, sandi}` → akun petani + langsung login |
| POST `/api/auth/login` | publik | `{identitas, sandi, peran?, ingat?}` → `{user, redirectTo}` |
| POST `/api/auth/logout` | - | hapus sesi |
| GET `/api/auth/me` | - | pengguna saat ini (401 bila belum login) |
| GET `/api/posts` | publik | `?type=masalah/tips&kategori=&q=&page=&limit=` |
| POST `/api/posts` | login | `{type, title, body, kategori?, komoditas?}` |
| GET/PATCH/DELETE `/api/posts/:id` | GET publik; ubah: penulis/admin; hapus: penulis/penyuluh/admin | |
| GET/POST `/api/posts/:id/comments` | GET publik; POST login | `{body}` |
| DELETE `/api/comments/:id` | penulis/penyuluh/admin | |
| POST `/api/laporan` | login | lapor konten: `{targetType: post/comment, targetId, alasan, keterangan?}` |
| GET `/api/laporan` | penyuluh/admin | `?status=baru/diproses/selesai` |
| PATCH `/api/laporan/:id` | penyuluh/admin | `{status}` |
| GET `/api/admin/users`, PATCH `/api/admin/users/:id` | admin | angkat peran (penyuluh/mitra/admin) |

Error selalu berbentuk `{ error: "pesan", details? }`.

## Catatan produksi
- SQLite = file lokal, **tidak awet di Vercel/serverless**. Untuk deploy pindah ke PostgreSQL (Neon/Supabase): ganti `sqlite-core` ke `pg-core` di `db/schema.ts`, driver di `db/index.ts`, dan `dialect` di `drizzle.config.ts`.
- `lib/rate-limit.ts` hanya di memori; di multi-instance pakai Redis.
- Fitur scan AI: belum dibuat; nanti tambah tabel `scan` + endpoint upload.
