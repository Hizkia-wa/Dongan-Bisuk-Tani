import { z } from "zod";

export const ADMIN_USER_ROLES = [
  "Ahli",
  "Penyuluh",
  "Mitra Usaha",
  "Petani",
] as const;
export type AdminUserRole = (typeof ADMIN_USER_ROLES)[number];

export const VERIFICATION_STATUSES = [
  "Menunggu",
  "Terverifikasi",
  "Tidak perlu",
  "Ditolak",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface UserDocument {
  id: string;
  nama: string;
  tipe: "pdf" | "jpg" | "png";
  ringkasan: string;
}

export interface UserChecklist {
  identitasCocok: boolean;
  buktiKeahlianValid: boolean;
  wilayahDikonfirmasi: boolean;
}

export interface ManagedUser {
  id: string;
  authUserId?: string;
  nama: string;
  inisial: string;
  email: string;
  hp: string;
  peran: AdminUserRole;
  subPeran: string;
  wilayah: string;
  statusVerifikasi: VerificationStatus;
  diajukanLabel: string;
  dokumen: UserDocument[];
  pemeriksaan: UserChecklist;
  catatanAdmin: string;
  peringatanCount: number;
  createdAt: string;
  updatedAt: string;
}

export const PROMOTION_STATUSES = [
  "Menunggu",
  "Revisi",
  "Tayang",
  "Ditolak",
] as const;
export type PromotionStatus = (typeof PROMOTION_STATUSES)[number];

export interface PromotionChecklist {
  labelBersponsor: boolean;
  nomorValid: boolean;
  klaimTerbukti: boolean;
  tidakMeniruAI: boolean;
  hargaLokasiJelas: boolean;
}

export interface ManagedPromotion {
  id: string;
  productId: string;
  nama: string;
  tokoNama: string;
  tokoLokasi: string;
  harga: number;
  foto: string;
  deskripsi: string;
  nomorKementan: string;
  catatanSistem: string | null;
  catatanMitra: string;
  status: PromotionStatus;
  revisiKe: number;
  waktuLabel: string;
  checklist: PromotionChecklist;
  updatedAt: string;
}

export const CONTENT_TYPES = ["Jawaban", "Postingan", "Produk"] as const;
export type CommunityContentType = (typeof CONTENT_TYPES)[number];

export const CONTENT_REASONS = [
  "Saran berbahaya",
  "Promosi terselubung",
  "Klaim menyesatkan",
  "Bahasa tidak pantas",
  "Tidak relevan",
  "Normal",
] as const;
export type ContentReason = (typeof CONTENT_REASONS)[number];

export const CONTENT_STATUSES = [
  "Dilaporkan",
  "Disembunyikan",
  "Selesai",
  "Aktif",
] as const;
export type CommunityContentStatus = (typeof CONTENT_STATUSES)[number];

export interface ReportReasonBreakdown {
  label: string;
  count: number;
}

export interface CommunityContentItem {
  id: string;
  cuplikan: string;
  isiLengkap: string;
  jenis: CommunityContentType;
  penulisNama: string;
  penulisInisial: string;
  penulisInfo: string;
  alasanUtama: ContentReason;
  prioritas: "Tinggi" | "Sedang" | "Rendah";
  jumlahLaporan: number;
  waktuLabel: string;
  rincianAlasan: ReportReasonBreakdown[];
  riwayatPeringatan: string | null;
  status: CommunityContentStatus;
  tinjauanPenyuluhDiminta: boolean;
  catatanModerasi: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDatabase {
  users: ManagedUser[];
  promotions: ManagedPromotion[];
  contents: CommunityContentItem[];
}

export const managedUserCreateSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Email tidak valid").or(z.literal("")).default(""),
  hp: z.string().trim().min(8, "Nomor HP minimal 8 digit").max(25),
  peran: z.enum(ADMIN_USER_ROLES),
  subPeran: z.string().trim().max(100).optional(),
  wilayah: z.string().trim().min(2, "Wilayah wajib diisi").max(80),
  statusVerifikasi: z.enum(VERIFICATION_STATUSES).optional(),
});

export const managedUserUpdateSchema = z.object({
  nama: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().max(120).optional(),
  hp: z.string().trim().min(8).max(25).optional(),
  peran: z.enum(ADMIN_USER_ROLES).optional(),
  subPeran: z.string().trim().max(100).optional(),
  wilayah: z.string().trim().min(2).max(80).optional(),
  statusVerifikasi: z.enum(VERIFICATION_STATUSES).optional(),
  catatanAdmin: z.string().trim().max(500).optional(),
  pemeriksaan: z
    .object({
      identitasCocok: z.boolean(),
      buktiKeahlianValid: z.boolean(),
      wilayahDikonfirmasi: z.boolean(),
    })
    .partial()
    .optional(),
});

export const promotionUpdateSchema = z.object({
  status: z.enum(PROMOTION_STATUSES).optional(),
  catatanMitra: z.string().trim().max(1000).optional(),
  checklist: z
    .object({
      labelBersponsor: z.boolean(),
      nomorValid: z.boolean(),
      klaimTerbukti: z.boolean(),
      tidakMeniruAI: z.boolean(),
      hargaLokasiJelas: z.boolean(),
    })
    .partial()
    .optional(),
});

export const communityContentCreateSchema = z.object({
  cuplikan: z.string().trim().min(5, "Judul/cuplikan minimal 5 karakter").max(180),
  isiLengkap: z.string().trim().min(5, "Isi konten minimal 5 karakter").max(2000),
  jenis: z.enum(CONTENT_TYPES).default("Postingan"),
  penulisNama: z.string().trim().min(2).max(80).default("Admin Platform"),
  penulisInfo: z.string().trim().max(150).default("Admin · Informasi Komunitas"),
});

export const communityContentUpdateSchema = z.object({
  cuplikan: z.string().trim().min(5).max(180).optional(),
  isiLengkap: z.string().trim().min(5).max(2000).optional(),
  jenis: z.enum(CONTENT_TYPES).optional(),
  status: z.enum(CONTENT_STATUSES).optional(),
  tinjauanPenyuluhDiminta: z.boolean().optional(),
  catatanModerasi: z.string().trim().max(500).optional(),
  action: z
    .enum([
      "sembunyikan",
      "tampilkan",
      "minta_penyuluh",
      "peringatan",
      "abaikan",
      "edit",
    ])
    .optional(),
});
