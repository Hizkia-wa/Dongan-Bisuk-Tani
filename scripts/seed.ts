// Data contoh untuk development:  npm run db:seed
import bcrypt from "bcryptjs";
import { comments, db, posts, users } from "../db";

if (process.env.NODE_ENV === "production") throw new Error("Seed tidak boleh dijalankan di production");

const sandi = bcrypt.hashSync(process.env.SEED_PASSWORD ?? "Password123", 12);

const akun = [
  { nama: "Admin Dongan", hp: "6281200000001", email: "admin@dongan.test", role: "admin" },
  { nama: "Bu Penyuluh Sari", hp: "6281200000002", email: "penyuluh@dongan.test", role: "penyuluh" },
  { nama: "UD Mitra Tani", hp: "6281200000003", email: "mitra@dongan.test", role: "mitra" },
  { nama: "Pak Budi Petani", hp: "6281200000004", email: "petani@dongan.test", role: "petani" },
] as const;

db.delete(comments).run();
db.delete(posts).run();
db.delete(users).run();
const [admin, penyuluh, , petani] = db.insert(users).values(akun.map((a) => ({ ...a, passwordHash: sandi }))).returning().all();

const p1 = db
  .insert(posts)
  .values({
    authorId: petani.id,
    type: "masalah",
    title: "Daun cabai keriting dan menguning, kenapa ya?",
    body: "Sudah 2 minggu daun cabai di kebun saya keriting dan ada bercak kuning. Cuaca sering hujan. Ada yang pernah alami hal sama?",
    kategori: "penyakit",
    komoditas: "cabai",
  })
  .returning()
  .get();
db.insert(posts)
  .values({
    authorId: penyuluh.id,
    type: "tips",
    title: "Cara sederhana menekan hama kutu daun",
    body: "Semprot larutan sabun cair 5 ml per liter air pada pagi hari, ulangi tiap 3 hari. Pasang juga perangkap kuning di sekitar bedengan.",
    kategori: "hama",
  })
  .run();
db.insert(comments).values({ postId: p1.id, authorId: penyuluh.id, body: "Kemungkinan gejala virus kuning akibat kutu kebul. Coba cabut tanaman yang parah dan kendalikan kutu kebulnya." }).run();

console.log(`Seed selesai. Login contoh: petani@dongan.test / ${process.env.SEED_PASSWORD ?? "Password123"} (admin@, penyuluh@, mitra@ juga ada)`);
void admin;
