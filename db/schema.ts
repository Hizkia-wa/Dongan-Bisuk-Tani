import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { KATEGORI, LAPORAN_ALASAN, LAPORAN_STATUS, LAPORAN_TARGET, POST_STATUS, POST_TYPES, ROLES } from "../lib/constants";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const createdAt = () => integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date());

export const users = sqliteTable("users", {
  id: id(),
  nama: text("nama").notNull(),
  hp: text("hp").notNull().unique(), // format 628xxxxxxxx
  email: text("email").unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ROLES }).notNull().default("petani"),
  createdAt: createdAt(),
});

export const posts = sqliteTable(
  "posts",
  {
    id: id(),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: POST_TYPES }).notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    kategori: text("kategori", { enum: KATEGORI }).notNull().default("lainnya"),
    komoditas: text("komoditas"), // contoh: cabai, padi, kopi
    status: text("status", { enum: POST_STATUS }).notNull().default("terbuka"),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (t) => [index("posts_created_idx").on(t.createdAt), index("posts_author_idx").on(t.authorId)],
);

export const comments = sqliteTable(
  "comments",
  {
    id: id(),
    postId: text("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("comments_post_idx").on(t.postId, t.createdAt)],
);

/** Laporan moderasi: pengguna melaporkan postingan/komentar yang bermasalah. */
export const laporan = sqliteTable(
  "laporan",
  {
    id: id(),
    reporterId: text("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    targetType: text("target_type", { enum: LAPORAN_TARGET }).notNull(),
    targetId: text("target_id").notNull(),
    alasan: text("alasan", { enum: LAPORAN_ALASAN }).notNull(),
    keterangan: text("keterangan"),
    status: text("status", { enum: LAPORAN_STATUS }).notNull().default("baru"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("laporan_unik_idx").on(t.reporterId, t.targetType, t.targetId), index("laporan_status_idx").on(t.status)],
);
