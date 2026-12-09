export const ROLES = ["petani", "penyuluh", "mitra", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const POST_TYPES = ["masalah", "tips"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const POST_STATUS = ["terbuka", "selesai"] as const;

export const KATEGORI = ["hama", "penyakit", "pupuk", "irigasi", "cuaca", "panen", "lainnya"] as const;

export const LAPORAN_TARGET = ["post", "comment"] as const;
export const LAPORAN_ALASAN = ["spam", "menyesatkan", "tidak_pantas", "lainnya"] as const;
export const LAPORAN_STATUS = ["baru", "diproses", "selesai"] as const;

/** Halaman tujuan setelah login, per peran. */
export const HOME_BY_ROLE: Record<Role, string> = {
  petani: "/petani/beranda",
  penyuluh: "/penyuluh",
  mitra: "/mitra",
  admin: "/admin",
};
