import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { initialMitraData } from "@/data/mitra-data.js";
import {
  getInitials,
  LOW_STOCK_THRESHOLD,
  type ChatMessage,
  type Conversation,
  type MitraDatabase,
  type MitraNotification,
  type Order,
  type OrderItem,
  type OrderStatus,
  type Product,
  type ProductCategory,
  type ProductCommodity,
  type ProductStatus,
} from "./mitra-types";

const DB_FILE = join(process.cwd(), "data", "mitra-db.json");

// Antrean penulisan berurutan agar file JSON tidak rusak saat ada request bersamaan.
let writeQueue: Promise<void> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function ensureDbFile(): Promise<MitraDatabase> {
  try {
    const raw = await readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as MitraDatabase;
    return parsed;
  } catch {
    const seed = structuredClone(initialMitraData) as MitraDatabase;
    await mkdir(dirname(DB_FILE), { recursive: true });
    await writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readMitraDb(): Promise<MitraDatabase> {
  return ensureDbFile();
}

async function saveMitraDb(data: MitraDatabase): Promise<void> {
  await mkdir(dirname(DB_FILE), { recursive: true });
  await writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function listProducts(filter?: {
  q?: string;
  kategori?: string;
  status?: string;
  lowStockOnly?: boolean;
}): Promise<Product[]> {
  const db = await readMitraDb();
  let items = [...db.products];

  if (filter?.q) {
    const query = filter.q.toLowerCase();
    items = items.filter(
      (p) =>
        p.nama.toLowerCase().includes(query) ||
        p.kategori.toLowerCase().includes(query) ||
        p.deskripsi.toLowerCase().includes(query),
    );
  }
  if (filter?.kategori && filter.kategori !== "Semua") {
    items = items.filter((p) => p.kategori === filter.kategori);
  }
  if (filter?.status && filter.status !== "Semua") {
    items = items.filter((p) => p.status === filter.status);
  }
  if (filter?.lowStockOnly) {
    items = items.filter((p) => p.stok <= LOW_STOCK_THRESHOLD);
  }

  return items;
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = await readMitraDb();
  return db.products.find((p) => p.id === id) ?? null;
}

export async function createProduct(input: {
  nama: string;
  kategori: ProductCategory;
  harga: number;
  stok: number;
  satuan: string;
  bersponsor: boolean;
  nomorKementan: string;
  deskripsi: string;
  komoditas: ProductCommodity[];
  foto: string;
}): Promise<Product> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const now = new Date().toISOString();
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      nama: input.nama,
      kategori: input.kategori,
      harga: input.harga,
      stok: input.stok,
      satuan: input.satuan || "unit",
      jenis: input.bersponsor ? "Bersponsor" : "Katalog",
      status: input.bersponsor ? "Menunggu moderasi" : "Tayang",
      nomorKementan: input.nomorKementan,
      deskripsi: input.deskripsi,
      komoditas: input.komoditas,
      foto: input.foto || "/images/produk/fungisida.svg",
      catatanAdmin: null,
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(product);
    await saveMitraDb(db);
    return product;
  });
}

export async function updateProduct(
  id: string,
  patch: {
    nama?: string;
    kategori?: ProductCategory;
    harga?: number;
    stok?: number;
    satuan?: string;
    bersponsor?: boolean;
    status?: ProductStatus;
    nomorKementan?: string;
    deskripsi?: string;
    komoditas?: ProductCommodity[];
    foto?: string;
    ajukanUlang?: boolean;
  },
): Promise<Product | null> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const current = db.products[index];
    const nextJenis =
      patch.bersponsor !== undefined
        ? patch.bersponsor
          ? "Bersponsor"
          : "Katalog"
        : current.jenis;

    let nextStatus = patch.status ?? current.status;
    let nextCatatanAdmin = current.catatanAdmin;

    if (patch.ajukanUlang) {
      nextStatus = nextJenis === "Bersponsor" ? "Menunggu moderasi" : "Tayang";
      nextCatatanAdmin = null;
    } else if (patch.bersponsor === true && current.jenis === "Katalog") {
      nextStatus = "Menunggu moderasi";
      nextCatatanAdmin = null;
    } else if (patch.bersponsor === false && current.status !== "Nonaktif") {
      nextStatus = "Tayang";
      nextCatatanAdmin = null;
    }

    const updated: Product = {
      ...current,
      nama: patch.nama ?? current.nama,
      kategori: patch.kategori ?? current.kategori,
      harga: patch.harga ?? current.harga,
      stok: patch.stok ?? current.stok,
      satuan: patch.satuan ?? current.satuan,
      jenis: nextJenis,
      status: nextStatus,
      nomorKementan: patch.nomorKementan ?? current.nomorKementan,
      deskripsi: patch.deskripsi ?? current.deskripsi,
      komoditas: patch.komoditas ?? current.komoditas,
      foto: patch.foto ?? current.foto,
      catatanAdmin: nextCatatanAdmin,
      updatedAt: new Date().toISOString(),
    };

    db.products[index] = updated;

    // Jika stok sudah diisi ulang di atas ambang batas, bersihkan status baca notifikasi stok lama untuk produk ini.
    if (updated.stok > LOW_STOCK_THRESHOLD) {
      const notifId = `notif-stock-${updated.id}`;
      db.readNotificationIds = db.readNotificationIds.filter((nid) => nid !== notifId);
    }

    await saveMitraDb(db);
    return updated;
  });
}

export async function deleteProduct(id: string): Promise<boolean> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) return false;
    await saveMitraDb(db);
    return true;
  });
}

export async function listOrders(): Promise<Order[]> {
  const db = await readMitraDb();
  return [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOrderAndAttachToChat(input: {
  buyerId?: string;
  buyerName: string;
  buyerPhone: string;
  buyerLocation: string;
  items: { productId: string; qty: number }[];
  metodePembayaran: Order["metodePembayaran"];
  metodePengantaran: Order["metodePengantaran"];
  alamatPengantaran: string;
  catatan: string;
}): Promise<{ order: Order; conversation: Conversation }> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const now = new Date().toISOString();

    const orderItems: OrderItem[] = [];
    for (const reqItem of input.items) {
      const prod = db.products.find((p) => p.id === reqItem.productId);
      if (!prod) {
        throw new Error(`Produk dengan ID ${reqItem.productId} tidak ditemukan`);
      }
      if (prod.stok < reqItem.qty) {
        throw new Error(`Stok "${prod.nama}" hanya tersisa ${prod.stok} ${prod.satuan}`);
      }
      orderItems.push({
        productId: prod.id,
        productName: prod.nama,
        productImage: prod.foto,
        category: prod.kategori,
        unitPrice: prod.harga,
        qty: reqItem.qty,
        subtotal: prod.harga * reqItem.qty,
      });
    }

    // Kurangi stok produk setelah validasi berhasil
    for (const item of orderItems) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stok = Math.max(0, prod.stok - item.qty);
        prod.updatedAt = now;
      }
    }

    const totalHarga = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
    const orderNumber = String(db.orders.length + 1).padStart(3, "0");
    const dateStamp = now.slice(0, 10).replace(/-/g, "");
    const orderId = `ORD-${dateStamp}-${orderNumber}`;

    // Cari percakapan yang sudah ada atau buat percakapan baru
    let conversation = db.conversations.find(
      (c) =>
        (input.buyerId && c.buyerId === input.buyerId) ||
        c.buyerPhone === input.buyerPhone ||
        c.buyerName.toLowerCase() === input.buyerName.toLowerCase(),
    );

    const buyerId =
      conversation?.buyerId ??
      input.buyerId ??
      `buyer-${crypto.randomUUID().slice(0, 6)}`;

    if (!conversation) {
      conversation = {
        id: `conv-${crypto.randomUUID().slice(0, 8)}`,
        buyerId,
        buyerName: input.buyerName,
        buyerRole: `Petani · ${input.buyerLocation}`,
        buyerPhone: input.buyerPhone,
        buyerLocation: input.buyerLocation,
        buyerAvatarInitials: getInitials(input.buyerName),
        unreadCount: 0,
        lastMessageAt: now,
        messages: [],
      };
      db.conversations.unshift(conversation);
    }

    const newOrder: Order = {
      id: orderId,
      buyerId,
      buyerName: input.buyerName,
      buyerPhone: input.buyerPhone,
      buyerLocation: input.buyerLocation,
      items: orderItems,
      totalHarga,
      metodePembayaran: input.metodePembayaran,
      metodePengantaran: input.metodePengantaran,
      alamatPengantaran: input.alamatPengantaran,
      catatan: input.catatan,
      status: "Menunggu konfirmasi",
      conversationId: conversation.id,
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(newOrder);

    const orderMessage: ChatMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      sender: "pembeli",
      senderName: input.buyerName,
      type: "order",
      text: `Halo ${db.store.namaToko}, saya ingin memesan produk berikut. Mohon info proses pengantarannya ya.`,
      orderSnapshot: {
        orderId: newOrder.id,
        items: orderItems,
        totalHarga,
        metodePembayaran: input.metodePembayaran,
        metodePengantaran: input.metodePengantaran,
        alamatPengantaran: input.alamatPengantaran,
        catatan: input.catatan || undefined,
        status: newOrder.status,
      },
      createdAt: now,
    };

    conversation.messages.push(orderMessage);
    conversation.lastMessageAt = now;
    conversation.unreadCount += 1;

    // Pindahkan percakapan aktif ke urutan teratas
    db.conversations = [
      conversation,
      ...db.conversations.filter((c) => c.id !== conversation.id),
    ];

    await saveMitraDb(db);
    return { order: newOrder, conversation };
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<Order | null> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return null;

    const now = new Date().toISOString();
    order.status = status;
    order.updatedAt = now;

    // Sinkronkan status di bubble pesanan & tambahkan pesan info status di chat
    const conv = db.conversations.find((c) => c.id === order.conversationId);
    if (conv) {
      for (const msg of conv.messages) {
        if (msg.type === "order" && msg.orderSnapshot?.orderId === orderId) {
          msg.orderSnapshot.status = status;
        }
      }
      conv.messages.push({
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        sender: "sistem",
        senderName: db.store.namaToko,
        type: "text",
        text: `Status pesanan ${orderId} diperbarui menjadi: ${status}.`,
        createdAt: now,
      });
      conv.lastMessageAt = now;
    }

    await saveMitraDb(db);
    return order;
  });
}

export async function listConversations(): Promise<Conversation[]> {
  const db = await readMitraDb();
  return [...db.conversations].sort((a, b) =>
    b.lastMessageAt.localeCompare(a.lastMessageAt),
  );
}

export async function getConversationById(
  id: string,
  markRead = false,
): Promise<Conversation | null> {
  if (!markRead) {
    const db = await readMitraDb();
    return db.conversations.find((c) => c.id === id) ?? null;
  }

  return enqueue(async () => {
    const db = await readMitraDb();
    const conv = db.conversations.find((c) => c.id === id);
    if (!conv) return null;
    if (conv.unreadCount > 0) {
      conv.unreadCount = 0;
      await saveMitraDb(db);
    }
    return conv;
  });
}

export async function appendChatMessage(
  conversationId: string,
  input: { text: string; sender: "mitra" | "pembeli" },
): Promise<ChatMessage | null> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const conv = db.conversations.find((c) => c.id === conversationId);
    if (!conv) return null;

    const now = new Date().toISOString();
    const msg: ChatMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      sender: input.sender,
      senderName: input.sender === "mitra" ? db.store.namaToko : conv.buyerName,
      type: "text",
      text: input.text,
      createdAt: now,
    };

    conv.messages.push(msg);
    conv.lastMessageAt = now;
    if (input.sender === "pembeli") {
      conv.unreadCount += 1;
    } else {
      conv.unreadCount = 0;
    }

    db.conversations = [
      conv,
      ...db.conversations.filter((c) => c.id !== conv.id),
    ];

    await saveMitraDb(db);
    return msg;
  });
}

export function buildNotifications(db: MitraDatabase): MitraNotification[] {
  const readSet = new Set(db.readNotificationIds);
  const notifs: MitraNotification[] = [];

  // 1. Notifikasi stok menipis (stok <= 5) -> ajak restok atau ubah produk
  for (const prod of db.products) {
    if (prod.stok <= LOW_STOCK_THRESHOLD && prod.status !== "Nonaktif") {
      const id = `notif-stock-${prod.id}`;
      notifs.push({
        id,
        type: "stok_menipis",
        severity: prod.stok === 0 ? "danger" : "warning",
        title:
          prod.stok === 0
            ? `Stok "${prod.nama}" habis (0 ${prod.satuan})`
            : `Stok "${prod.nama}" menipis (${prod.stok} ${prod.satuan})`,
        description: `Stok sudah mencapai batas ≤ ${LOW_STOCK_THRESHOLD}. Segera lakukan restok atau nonaktifkan sementara agar pesanan tidak tertahan.`,
        productId: prod.id,
        actionLabel: "Restok / Edit produk",
        actionHref: `/mitra/produk/${prod.id}/edit`,
        read: readSet.has(id),
        createdAt: prod.updatedAt,
      });
    }
  }

  // 2. Notifikasi promosi perlu revisi
  for (const prod of db.products) {
    if (prod.status === "Perlu revisi") {
      const id = `notif-rev-${prod.id}`;
      notifs.push({
        id,
        type: "revisi_promosi",
        severity: "danger",
        title: `Promosi "${prod.nama}" perlu revisi`,
        description:
          prod.catatanAdmin ??
          "Ada catatan admin yang perlu diperbaiki sebelum promosi dapat ditayangkan.",
        productId: prod.id,
        actionLabel: "Perbaiki promosi",
        actionHref: `/mitra/promosi/${prod.id}/edit`,
        read: readSet.has(id),
        createdAt: prod.updatedAt,
      });
    }
  }

  // 3. Notifikasi pesanan baru menunggu konfirmasi
  for (const order of db.orders) {
    if (order.status === "Menunggu konfirmasi") {
      const id = `notif-order-${order.id}`;
      notifs.push({
        id,
        type: "pesanan_baru",
        severity: "info",
        title: `Pesanan baru dari ${order.buyerName}`,
        description: `${order.items.map((i) => `${i.productName} (${i.qty}x)`).join(", ")} · ${order.metodePembayaran}. Diskusikan pengantaran di chat.`,
        orderId: order.id,
        conversationId: order.conversationId,
        actionLabel: "Buka chat pesanan",
        actionHref: `/mitra/chat?conversationId=${order.conversationId}`,
        read: readSet.has(id),
        createdAt: order.createdAt,
      });
    }
  }

  return notifs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markNotificationsRead(ids?: string[]): Promise<void> {
  return enqueue(async () => {
    const db = await readMitraDb();
    const allIds = buildNotifications(db).map((n) => n.id);
    const toMark = ids && ids.length > 0 ? ids : allIds;
    const nextSet = new Set([...db.readNotificationIds, ...toMark]);
    db.readNotificationIds = Array.from(nextSet);
    await saveMitraDb(db);
  });
}

export async function getDashboardSummary() {
  const db = await readMitraDb();
  const notifications = buildNotifications(db);
  const produkAktif = db.products.filter((p) => p.status === "Tayang").length;
  const promosiTayang = db.products.filter(
    (p) => p.jenis === "Bersponsor" && p.status === "Tayang",
  ).length;
  const menungguModerasi = db.products.filter(
    (p) => p.status === "Menunggu moderasi",
  ).length;
  const stokMenipisCount = db.products.filter(
    (p) => p.stok <= LOW_STOCK_THRESHOLD && p.status !== "Nonaktif",
  ).length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const unreadChatCount = db.conversations.reduce(
    (acc, c) => acc + c.unreadCount,
    0,
  );
  const pendingOrdersCount = db.orders.filter(
    (o) => o.status === "Menunggu konfirmasi" || o.status === "Diproses",
  ).length;

  return {
    store: db.store,
    stats: {
      produkAktif,
      promosiTayang,
      menungguModerasi,
      stokMenipisCount,
      unreadNotifCount,
      unreadChatCount,
      pendingOrdersCount,
    },
    products: db.products,
    revisions: db.products.filter((p) => p.status === "Perlu revisi"),
    notifications,
    orders: db.orders.slice(0, 5),
    conversations: db.conversations.map((c) => ({
      id: c.id,
      buyerName: c.buyerName,
      buyerRole: c.buyerRole,
      buyerAvatarInitials: c.buyerAvatarInitials,
      unreadCount: c.unreadCount,
      lastMessageAt: c.lastMessageAt,
      lastMessage: c.messages[c.messages.length - 1] ?? null,
    })),
  };
}
