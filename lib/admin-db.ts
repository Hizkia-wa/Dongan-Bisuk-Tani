import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { initialAdminData } from "@/data/admin-data.js";
import { readMitraDb, updateProduct } from "./mitra-db";
import { listStoredUsers, updateStoredUserRole } from "./users-db";
import type { Role } from "./constants";
import type {
  AdminDatabase,
  AdminUserRole,
  CommunityContentItem,
  CommunityContentStatus,
  CommunityContentType,
  ManagedPromotion,
  ManagedUser,
  PromotionStatus,
  VerificationStatus,
} from "./admin-types";

const ADMIN_DB_FILE = join(process.cwd(), "data", "admin-db.json");

let writeQueue: Promise<void> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function mapRoleToAuthRole(peran: AdminUserRole): Role {
  if (peran === "Ahli" || peran === "Penyuluh") return "penyuluh";
  if (peran === "Mitra Usaha") return "mitra";
  return "petani";
}

function mapAuthRoleToAdminRole(role: Role): AdminUserRole {
  if (role === "penyuluh") return "Penyuluh";
  if (role === "mitra") return "Mitra Usaha";
  return "Petani";
}

async function ensureAdminDb(): Promise<AdminDatabase> {
  try {
    const raw = await readFile(ADMIN_DB_FILE, "utf8");
    return JSON.parse(raw) as AdminDatabase;
  } catch {
    const seed = structuredClone(initialAdminData) as AdminDatabase;
    await mkdir(dirname(ADMIN_DB_FILE), { recursive: true });
    await writeFile(ADMIN_DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function saveAdminDb(db: AdminDatabase): Promise<void> {
  await mkdir(dirname(ADMIN_DB_FILE), { recursive: true });
  await writeFile(ADMIN_DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

/** Sinkronkan akun yang baru daftar dari users-db.json dan produk bersponsor dari mitra-db.json ke admin-db.json. */
async function syncExternalSources(): Promise<AdminDatabase> {
  return enqueue(async () => {
    const adminDb = await ensureAdminDb();
    let dirty = false;

    // 1. Sinkronkan user baru dari users-db.json (selain admin)
    const authUsers = await listStoredUsers();
    for (const au of authUsers) {
      if (au.role === "admin") continue;
      const alreadyExists = adminDb.users.some(
        (u) =>
          u.authUserId === au.id ||
          (au.email && u.email.toLowerCase() === au.email.toLowerCase()) ||
          u.hp === au.hp,
      );
      if (!alreadyExists) {
        const peran = mapAuthRoleToAdminRole(au.role);
        adminDb.users.unshift({
          id: `usr-${au.id}`,
          authUserId: au.id,
          nama: au.nama,
          inisial: getInitials(au.nama),
          email: au.email ?? "",
          hp: au.hp,
          peran,
          subPeran: peran,
          wilayah: "Kab. Karo",
          statusVerifikasi: peran === "Petani" ? "Tidak perlu" : "Menunggu",
          diajukanLabel: "Baru daftar",
          dokumen: [],
          pemeriksaan: {
            identitasCocok: false,
            buktiKeahlianValid: false,
            wilayahDikonfirmasi: false,
          },
          catatanAdmin: "",
          peringatanCount: 0,
          createdAt: au.createdAt,
          updatedAt: au.createdAt,
        });
        dirty = true;
      }
    }

    // 2. Sinkronkan produk bersponsor baru dari mitra-db.json ke antrean promosi admin
    const mitraDb = await readMitraDb();
    for (const prod of mitraDb.products) {
      if (prod.jenis !== "Bersponsor") continue;
      const existingPromo = adminDb.promotions.find(
        (p) => p.productId === prod.id,
      );
      if (!existingPromo) {
        const mappedStatus: PromotionStatus =
          prod.status === "Tayang"
            ? "Tayang"
            : prod.status === "Perlu revisi"
              ? "Revisi"
              : prod.status === "Nonaktif"
                ? "Ditolak"
                : "Menunggu";
        adminDb.promotions.unshift({
          id: `promo-${prod.id}`,
          productId: prod.id,
          nama: prod.nama,
          tokoNama: mitraDb.store.namaToko,
          tokoLokasi: `${mitraDb.store.peranLabel} · ${mitraDb.store.kota}`,
          harga: prod.harga,
          foto: prod.foto,
          deskripsi: prod.deskripsi,
          nomorKementan: prod.nomorKementan,
          catatanSistem: null,
          catatanMitra: prod.catatanAdmin ?? "",
          status: mappedStatus,
          revisiKe: prod.status === "Perlu revisi" ? 1 : 0,
          waktuLabel: "Baru diajukan",
          checklist: {
            labelBersponsor: true,
            nomorValid:
              prod.kategori !== "Pestisida & fungisida" ||
              prod.nomorKementan.length >= 3,
            klaimTerbukti: true,
            tidakMeniruAI: true,
            hargaLokasiJelas: true,
          },
          updatedAt: prod.updatedAt,
        });
        dirty = true;
      }
    }

    if (dirty) {
      await saveAdminDb(adminDb);
    }
    return adminDb;
  });
}

export async function getAdminSummary() {
  const db = await syncExternalSources();
  const pendingUsers = db.users.filter(
    (u) => u.statusVerifikasi === "Menunggu",
  ).length;
  const activePenyuluhAhli = db.users.filter(
    (u) =>
      (u.peran === "Penyuluh" || u.peran === "Ahli") &&
      u.statusVerifikasi === "Terverifikasi",
  ).length;
  const activeMitra = db.users.filter(
    (u) =>
      u.peran === "Mitra Usaha" && u.statusVerifikasi === "Terverifikasi",
  ).length;

  const pendingPromotions = db.promotions.filter(
    (p) => p.status === "Menunggu" || p.status === "Revisi",
  ).length;
  const reportedContents = db.contents.filter(
    (c) => c.status === "Dilaporkan",
  ).length;

  const notifications = [
    ...db.contents
      .filter((c) => c.status === "Dilaporkan" && c.prioritas === "Tinggi")
      .map((c) => ({
        id: `adm-notif-${c.id}`,
        title: `Prioritas tinggi: ${c.alasanUtama}`,
        description: `${c.cuplikan} (${c.jumlahLaporan} laporan)`,
        href: "/admin/konten",
        tone: "danger" as const,
      })),
    ...db.users
      .filter((u) => u.statusVerifikasi === "Menunggu")
      .slice(0, 3)
      .map((u) => ({
        id: `adm-notif-${u.id}`,
        title: `Verifikasi ${u.peran}: ${u.nama}`,
        description: `${u.wilayah} · Diajukan ${u.diajukanLabel}`,
        href: "/admin",
        tone: "warning" as const,
      })),
    ...db.promotions
      .filter((p) => p.status === "Menunggu" || p.status === "Revisi")
      .slice(0, 3)
      .map((p) => ({
        id: `adm-notif-${p.id}`,
        title: `Moderasi promosi: ${p.nama}`,
        description: `${p.tokoNama} · ${p.status}`,
        href: "/admin/promosi",
        tone: "info" as const,
      })),
  ];

  return {
    badges: {
      pengguna: pendingUsers,
      promosi: pendingPromotions,
      konten: reportedContents,
    },
    stats: {
      pendingUsers,
      activePenyuluhAhli,
      activeMitra,
      pendingPromotions,
      reportedContents,
    },
    notifications,
  };
}

export async function listManagedUsers(filter?: {
  q?: string;
  tab?: string;
}): Promise<ManagedUser[]> {
  const db = await syncExternalSources();
  let items = [...db.users];

  if (filter?.tab && filter.tab !== "Semua") {
    if (filter.tab === "Menunggu verifikasi") {
      items = items.filter((u) => u.statusVerifikasi === "Menunggu");
    } else if (filter.tab === "Petani") {
      items = items.filter((u) => u.peran === "Petani");
    } else if (filter.tab === "Mode penyuluh") {
      items = items.filter(
        (u) => u.peran === "Penyuluh" || u.peran === "Ahli",
      );
    } else if (filter.tab === "Mitra Usaha") {
      items = items.filter((u) => u.peran === "Mitra Usaha");
    }
  }

  if (filter?.q?.trim()) {
    const q = filter.q.trim().toLowerCase();
    items = items.filter(
      (u) =>
        u.nama.toLowerCase().includes(q) ||
        u.wilayah.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }

  return items;
}

export async function createManagedUser(input: {
  nama: string;
  email: string;
  hp: string;
  peran: AdminUserRole;
  subPeran?: string;
  wilayah: string;
  statusVerifikasi?: VerificationStatus;
}): Promise<ManagedUser> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const now = new Date().toISOString();
    const user: ManagedUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      nama: input.nama,
      inisial: getInitials(input.nama),
      email: input.email,
      hp: input.hp,
      peran: input.peran,
      subPeran: input.subPeran || input.peran,
      wilayah: input.wilayah,
      statusVerifikasi:
        input.statusVerifikasi ??
        (input.peran === "Petani" ? "Tidak perlu" : "Menunggu"),
      diajukanLabel: "Hari ini",
      dokumen: [],
      pemeriksaan: {
        identitasCocok: false,
        buktiKeahlianValid: false,
        wilayahDikonfirmasi: false,
      },
      catatanAdmin: "",
      peringatanCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.users.unshift(user);
    await saveAdminDb(db);
    return user;
  });
}

export async function updateManagedUser(
  id: string,
  patch: {
    nama?: string;
    email?: string;
    hp?: string;
    peran?: AdminUserRole;
    subPeran?: string;
    wilayah?: string;
    statusVerifikasi?: VerificationStatus;
    catatanAdmin?: string;
    pemeriksaan?: Partial<ManagedUser["pemeriksaan"]>;
  },
): Promise<ManagedUser | null> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const user = db.users.find((u) => u.id === id);
    if (!user) return null;

    if (patch.nama !== undefined) {
      user.nama = patch.nama;
      user.inisial = getInitials(patch.nama);
    }
    if (patch.email !== undefined) user.email = patch.email;
    if (patch.hp !== undefined) user.hp = patch.hp;
    if (patch.peran !== undefined) user.peran = patch.peran;
    if (patch.subPeran !== undefined) user.subPeran = patch.subPeran;
    if (patch.wilayah !== undefined) user.wilayah = patch.wilayah;
    if (patch.statusVerifikasi !== undefined) {
      user.statusVerifikasi = patch.statusVerifikasi;
    }
    if (patch.catatanAdmin !== undefined) user.catatanAdmin = patch.catatanAdmin;
    if (patch.pemeriksaan) {
      user.pemeriksaan = { ...user.pemeriksaan, ...patch.pemeriksaan };
    }
    user.updatedAt = new Date().toISOString();

    await saveAdminDb(db);

    if (user.authUserId && patch.peran) {
      await updateStoredUserRole(
        user.authUserId,
        mapRoleToAuthRole(patch.peran),
      );
    }

    return user;
  });
}

export async function deleteManagedUser(id: string): Promise<boolean> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const before = db.users.length;
    db.users = db.users.filter((u) => u.id !== id);
    if (db.users.length === before) return false;
    await saveAdminDb(db);
    return true;
  });
}

export async function listManagedPromotions(filter?: {
  q?: string;
  tab?: string;
}): Promise<{
  promotions: ManagedPromotion[];
  counts: { menunggu: number; tayang: number; ditolak: number };
}> {
  const db = await syncExternalSources();
  const counts = {
    menunggu: db.promotions.filter(
      (p) => p.status === "Menunggu" || p.status === "Revisi",
    ).length,
    tayang: db.promotions.filter((p) => p.status === "Tayang").length,
    ditolak: db.promotions.filter((p) => p.status === "Ditolak").length,
  };

  let items = [...db.promotions];
  if (filter?.tab === "Tayang") {
    items = items.filter((p) => p.status === "Tayang");
  } else if (filter?.tab === "Ditolak") {
    items = items.filter((p) => p.status === "Ditolak");
  } else if (!filter?.tab || filter.tab === "Menunggu") {
    items = items.filter(
      (p) => p.status === "Menunggu" || p.status === "Revisi",
    );
  }

  if (filter?.q?.trim()) {
    const q = filter.q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        p.tokoNama.toLowerCase().includes(q) ||
        p.tokoLokasi.toLowerCase().includes(q),
    );
  }

  return { promotions: items, counts };
}

export async function updateManagedPromotion(
  id: string,
  patch: {
    status?: PromotionStatus;
    catatanMitra?: string;
    checklist?: Partial<ManagedPromotion["checklist"]>;
  },
): Promise<ManagedPromotion | null> {
  const updatedPromo = await enqueue(async () => {
    const db = await ensureAdminDb();
    const promo = db.promotions.find((p) => p.id === id);
    if (!promo) return null;

    if (patch.checklist) {
      promo.checklist = { ...promo.checklist, ...patch.checklist };
    }
    if (patch.catatanMitra !== undefined) {
      promo.catatanMitra = patch.catatanMitra;
    }
    if (patch.status !== undefined) {
      if (patch.status === "Revisi") {
        promo.revisiKe = (promo.revisiKe || 0) + 1;
      }
      promo.status = patch.status;
    }
    promo.updatedAt = new Date().toISOString();
    await saveAdminDb(db);
    return promo;
  });

  if (!updatedPromo) return null;

  // Sinkronkan keputusan moderasi ke database produk Mitra (data/mitra-db.json)
  if (patch.status) {
    const mitraStatus =
      patch.status === "Tayang"
        ? "Tayang"
        : patch.status === "Revisi"
          ? "Perlu revisi"
          : patch.status === "Ditolak"
            ? "Nonaktif"
            : "Menunggu moderasi";
    await updateProduct(updatedPromo.productId, {
      status: mitraStatus,
    });

    // Simpan catatan admin pada produk mitra secara langsung agar tampil di dashboard Mitra
    const { readFile: rf, writeFile: wf } = await import("node:fs/promises");
    const mitraFile = join(process.cwd(), "data", "mitra-db.json");
    try {
      const raw = await rf(mitraFile, "utf8");
      const mitraData = JSON.parse(raw) as {
        products: Array<{ id: string; catatanAdmin: string | null }>;
      };
      const prod = mitraData.products.find(
        (p) => p.id === updatedPromo.productId,
      );
      if (prod) {
        prod.catatanAdmin =
          patch.status === "Tayang"
            ? null
            : updatedPromo.catatanMitra ||
              updatedPromo.catatanSistem ||
              "Mohon perbaiki klaim produk sebelum diajukan ulang.";
        await wf(mitraFile, JSON.stringify(mitraData, null, 2), "utf8");
      }
    } catch {
      // Abaikan jika file mitra belum dibuat
    }
  }

  return updatedPromo;
}

export async function listCommunityContents(filter?: {
  q?: string;
  tab?: string;
}): Promise<{
  contents: CommunityContentItem[];
  counts: {
    dilaporkan: number;
    disembunyikan: number;
    selesai: number;
    semua: number;
  };
}> {
  const db = await ensureAdminDb();
  const counts = {
    dilaporkan: db.contents.filter((c) => c.status === "Dilaporkan").length,
    disembunyikan: db.contents.filter((c) => c.status === "Disembunyikan")
      .length,
    selesai: db.contents.filter((c) => c.status === "Selesai").length,
    semua: db.contents.length,
  };

  let items = [...db.contents];
  if (filter?.tab === "Disembunyikan") {
    items = items.filter((c) => c.status === "Disembunyikan");
  } else if (filter?.tab === "Selesai") {
    items = items.filter((c) => c.status === "Selesai");
  } else if (filter?.tab === "Semua") {
    items = [...db.contents];
  } else {
    items = items.filter((c) => c.status === "Dilaporkan");
  }

  if (filter?.q?.trim()) {
    const q = filter.q.trim().toLowerCase();
    items = items.filter(
      (c) =>
        c.cuplikan.toLowerCase().includes(q) ||
        c.isiLengkap.toLowerCase().includes(q) ||
        c.penulisNama.toLowerCase().includes(q) ||
        c.penulisInfo.toLowerCase().includes(q) ||
        c.alasanUtama.toLowerCase().includes(q),
    );
  }

  return { contents: items, counts };
}

export async function createCommunityContent(input: {
  cuplikan: string;
  isiLengkap: string;
  jenis: CommunityContentType;
  penulisNama: string;
  penulisInfo: string;
}): Promise<CommunityContentItem> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const now = new Date().toISOString();
    const item: CommunityContentItem = {
      id: `cnt-${crypto.randomUUID().slice(0, 8)}`,
      cuplikan: input.cuplikan,
      isiLengkap: input.isiLengkap,
      jenis: input.jenis,
      penulisNama: input.penulisNama,
      penulisInisial: getInitials(input.penulisNama),
      penulisInfo: input.penulisInfo,
      alasanUtama: "Normal",
      prioritas: "Rendah",
      jumlahLaporan: 0,
      waktuLabel: "Baru saja",
      rincianAlasan: [],
      riwayatPeringatan: null,
      status: "Aktif",
      tinjauanPenyuluhDiminta: false,
      catatanModerasi: "Dipublikasikan oleh Admin Platform.",
      createdAt: now,
      updatedAt: now,
    };
    db.contents.unshift(item);
    await saveAdminDb(db);
    return item;
  });
}

export async function updateCommunityContent(
  id: string,
  patch: {
    cuplikan?: string;
    isiLengkap?: string;
    jenis?: CommunityContentType;
    status?: CommunityContentStatus;
    tinjauanPenyuluhDiminta?: boolean;
    catatanModerasi?: string;
    action?:
      | "sembunyikan"
      | "tampilkan"
      | "minta_penyuluh"
      | "peringatan"
      | "abaikan"
      | "edit";
  },
): Promise<CommunityContentItem | null> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const item = db.contents.find((c) => c.id === id);
    if (!item) return null;

    if (patch.cuplikan !== undefined) item.cuplikan = patch.cuplikan;
    if (patch.isiLengkap !== undefined) item.isiLengkap = patch.isiLengkap;
    if (patch.jenis !== undefined) item.jenis = patch.jenis;
    if (patch.status !== undefined) item.status = patch.status;
    if (patch.tinjauanPenyuluhDiminta !== undefined) {
      item.tinjauanPenyuluhDiminta = patch.tinjauanPenyuluhDiminta;
    }
    if (patch.catatanModerasi !== undefined) {
      item.catatanModerasi = patch.catatanModerasi;
    }

    if (patch.action === "sembunyikan") {
      item.status = "Disembunyikan";
      item.catatanModerasi = "Konten disembunyikan oleh Admin.";
    } else if (patch.action === "tampilkan") {
      item.status = "Aktif";
      item.catatanModerasi = "Konten ditampilkan kembali oleh Admin.";
    } else if (patch.action === "minta_penyuluh") {
      item.tinjauanPenyuluhDiminta = true;
      item.catatanModerasi =
        "Diteruskan ke penyuluh setempat untuk verifikasi teknis.";
    } else if (patch.action === "peringatan") {
      const targetUser = db.users.find(
        (u) => u.nama.toLowerCase() === item.penulisNama.toLowerCase(),
      );
      const nextCount = (targetUser?.peringatanCount ?? 1) + 1;
      if (targetUser) {
        targetUser.peringatanCount = nextCount;
        targetUser.updatedAt = new Date().toISOString();
      }
      item.riwayatPeringatan = `Riwayat: ${nextCount} peringatan tercatat (Des 2026).`;
      item.catatanModerasi = `Peringatan resmi dikirim ke ${item.penulisNama}.`;
    } else if (patch.action === "abaikan") {
      item.status = "Selesai";
      item.catatanModerasi = "Laporan ditandai selesai / diabaikan.";
    }

    item.updatedAt = new Date().toISOString();
    await saveAdminDb(db);
    return item;
  });
}

export async function deleteCommunityContent(id: string): Promise<boolean> {
  return enqueue(async () => {
    const db = await ensureAdminDb();
    const before = db.contents.length;
    db.contents = db.contents.filter((c) => c.id !== id);
    if (db.contents.length === before) return false;
    await saveAdminDb(db);
    return true;
  });
}
