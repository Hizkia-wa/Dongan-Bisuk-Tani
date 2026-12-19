import { z } from "zod";
import { KATEGORI, LAPORAN_ALASAN, LAPORAN_STATUS, LAPORAN_TARGET, POST_STATUS, POST_TYPES, ROLES } from "./constants";

/** 0812-3456-7890 / +62 812 3456 7890 / 62812... -> 628123456789 */
export function normalizeHp(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^628\d{8,11}$/.test(d) ? d : null;
}

const text = (label: string, min: number, max: number) =>
  z.string().trim().min(min, `${label} minimal ${min} karakter`).max(max, `${label} maksimal ${max} karakter`);

export const registerSchema = z.object({
  nama: text("Nama", 2, 80),
  hp: z.string().transform((v, ctx) => {
    const hp = normalizeHp(v);
    if (!hp) ctx.addIssue({ code: "custom", message: "Nomor HP tidak valid" });
    return hp ?? "";
  }),
  email: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.email("Email tidak valid").trim().toLowerCase().max(120).optional(),
  ),
  sandi: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(72, "Kata sandi maksimal 72 karakter")
    .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf")
    .regex(/[0-9]/, "Kata sandi harus mengandung angka"),
  role: z.enum(["petani", "mitra", "admin"]).optional().default("petani"),
});

export const loginSchema = z.object({
  identitas: text("Nomor HP atau email", 3, 120),
  sandi: z.string().min(1, "Kata sandi wajib diisi").max(72),
  peran: z.enum(ROLES).optional(),
  ingat: z.boolean().optional().default(false),
});

export const postCreateSchema = z.object({
  type: z.enum(POST_TYPES),
  title: text("Judul", 5, 150),
  body: text("Isi", 10, 5000),
  kategori: z.enum(KATEGORI).default("lainnya"),
  komoditas: text("Komoditas", 2, 40).optional(),
});

export const postUpdateSchema = z
  .object({
    title: text("Judul", 5, 150),
    body: text("Isi", 10, 5000),
    kategori: z.enum(KATEGORI),
    komoditas: text("Komoditas", 2, 40).nullable(),
    status: z.enum(POST_STATUS),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Tidak ada data yang diubah");

export const postListQuery = z.object({
  type: z.enum(POST_TYPES).optional(),
  kategori: z.enum(KATEGORI).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const commentSchema = z.object({ body: text("Komentar", 1, 2000) });

export const laporanCreateSchema = z.object({
  targetType: z.enum(LAPORAN_TARGET),
  targetId: z.string().min(1).max(64),
  alasan: z.enum(LAPORAN_ALASAN),
  keterangan: text("Keterangan", 1, 500).optional(),
});

export const laporanListQuery = z.object({
  status: z.enum(LAPORAN_STATUS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const laporanUpdateSchema = z.object({ status: z.enum(LAPORAN_STATUS) });

export const roleUpdateSchema = z.object({ role: z.enum(ROLES) });
