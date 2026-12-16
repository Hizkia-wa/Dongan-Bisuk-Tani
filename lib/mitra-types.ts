import { z } from "zod";

export const LOW_STOCK_THRESHOLD = 5;

export const PRODUCT_CATEGORIES = [
  "Pupuk",
  "Pestisida & fungisida",
  "Benih",
  "Alat",
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_COMMODITIES = [
  "Cabai",
  "Tomat",
  "Bawang merah",
  "Kentang",
] as const;
export type ProductCommodity = (typeof PRODUCT_COMMODITIES)[number];

export const PRODUCT_TYPES = ["Bersponsor", "Katalog"] as const;
export type ProductPromoType = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_STATUSES = [
  "Tayang",
  "Menunggu moderasi",
  "Perlu revisi",
  "Nonaktif",
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PAYMENT_METHODS = [
  "COD (Bayar di Tempat)",
  "Transfer Bank (BRI / Mandiri)",
  "QRIS",
  "E-Wallet (DANA / OVO)",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DELIVERY_METHODS = [
  "Antar ke kebun",
  "Ambil di toko",
  "Kurir lokal",
] as const;
export type DeliveryMethod = (typeof DELIVERY_METHODS)[number];

export const ORDER_STATUSES = [
  "Menunggu konfirmasi",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface StoreProfile {
  id: string;
  namaToko: string;
  inisial: string;
  peranLabel: string;
  kota: string;
  terverifikasi: boolean;
  alamat: string;
  telepon: string;
}

export interface Product {
  id: string;
  nama: string;
  kategori: ProductCategory;
  harga: number;
  stok: number;
  satuan: string;
  jenis: ProductPromoType;
  status: ProductStatus;
  nomorKementan: string;
  deskripsi: string;
  komoditas: ProductCommodity[];
  foto: string;
  catatanAdmin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  category: string;
  unitPrice: number;
  qty: number;
  subtotal: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerLocation: string;
  items: OrderItem[];
  totalHarga: number;
  metodePembayaran: PaymentMethod;
  metodePengantaran: DeliveryMethod;
  alamatPengantaran: string;
  catatan: string;
  status: OrderStatus;
  conversationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSnapshot {
  orderId: string;
  items: OrderItem[];
  totalHarga: number;
  metodePembayaran: string;
  metodePengantaran: string;
  alamatPengantaran: string;
  catatan?: string;
  status: OrderStatus;
}

export interface ChatMessage {
  id: string;
  sender: "pembeli" | "mitra" | "sistem";
  senderName: string;
  type: "text" | "order";
  text: string;
  orderSnapshot?: OrderSnapshot;
  createdAt: string;
}

export interface Conversation {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerRole: string;
  buyerPhone: string;
  buyerLocation: string;
  buyerAvatarInitials: string;
  unreadCount: number;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface MitraNotification {
  id: string;
  type: "stok_menipis" | "revisi_promosi" | "pesanan_baru" | "moderasi";
  severity: "warning" | "danger" | "info";
  title: string;
  description: string;
  productId?: string;
  orderId?: string;
  conversationId?: string;
  actionLabel: string;
  actionHref: string;
  read: boolean;
  createdAt: string;
}

export interface MitraDatabase {
  store: StoreProfile;
  products: Product[];
  orders: Order[];
  conversations: Conversation[];
  readNotificationIds: string[];
}

export const productCreateSchema = z
  .object({
    nama: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120),
    kategori: z.enum(PRODUCT_CATEGORIES),
    harga: z.coerce.number().int().min(100, "Harga minimal Rp100"),
    stok: z.coerce.number().int().min(0, "Stok minimal 0").default(10),
    satuan: z.string().trim().min(1).max(30).default("unit"),
    bersponsor: z.boolean().default(true),
    nomorKementan: z.string().trim().max(80).default(""),
    deskripsi: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(2000),
    komoditas: z.array(z.enum(PRODUCT_COMMODITIES)).default([]),
    foto: z.string().trim().default("/images/produk/fungisida.svg"),
  })
  .superRefine((val, ctx) => {
    if (val.kategori === "Pestisida & fungisida" && val.nomorKementan.trim().length < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["nomorKementan"],
        message: "Nomor pendaftaran Kementan wajib diisi untuk pestisida & fungisida",
      });
    }
  });

export const productUpdateSchema = z.object({
  nama: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120).optional(),
  kategori: z.enum(PRODUCT_CATEGORIES).optional(),
  harga: z.coerce.number().int().min(100, "Harga minimal Rp100").optional(),
  stok: z.coerce.number().int().min(0, "Stok minimal 0").optional(),
  satuan: z.string().trim().min(1).max(30).optional(),
  bersponsor: z.boolean().optional(),
  status: z.enum(PRODUCT_STATUSES).optional(),
  nomorKementan: z.string().trim().max(80).optional(),
  deskripsi: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(2000).optional(),
  komoditas: z.array(z.enum(PRODUCT_COMMODITIES)).optional(),
  foto: z.string().trim().optional(),
  ajukanUlang: z.boolean().optional(),
});

export const orderCreateSchema = z.object({
  buyerId: z.string().trim().optional(),
  buyerName: z.string().trim().min(2, "Nama pemesan wajib diisi").max(80),
  buyerPhone: z.string().trim().min(8, "Nomor HP pemesan wajib diisi").max(25),
  buyerLocation: z.string().trim().min(2, "Lokasi pemesan wajib diisi").max(100),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        qty: z.coerce.number().int().min(1, "Jumlah minimal 1"),
      }),
    )
    .min(1, "Pilih minimal 1 produk"),
  metodePembayaran: z.enum(PAYMENT_METHODS),
  metodePengantaran: z.enum(DELIVERY_METHODS).default("Antar ke kebun"),
  alamatPengantaran: z.string().trim().min(3, "Alamat atau titik pengantaran wajib diisi").max(250),
  catatan: z.string().trim().max(500).default(""),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const chatMessageCreateSchema = z.object({
  text: z.string().trim().min(1, "Pesan tidak boleh kosong").max(2000),
  sender: z.enum(["mitra", "pembeli"]).default("mitra"),
});

export function formatRupiah(amount: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(amount);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
