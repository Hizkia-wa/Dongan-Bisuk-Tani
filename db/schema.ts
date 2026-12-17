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

/** Kasus penyakit tanaman petani (Menu Kasus Saya & Lapor Masalah). */
export const kasus = sqliteTable(
  "kasus",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    block: text("block").notNull(),
    crop: text("crop").notNull(),
    district: text("district").notNull().default("Kec. Berastagi"),
    aiPrediction: text("ai_prediction").notNull(),
    aiSummary: text("ai_summary").notNull(),
    growthStage: text("growth_stage").notNull().default("Berbuah"),
    symptoms: text("symptoms").notNull().default(""),
    category: text("category", { enum: ["aktif", "selesai"] }).notNull().default("aktif"),
    statusType: text("status_type", { enum: ["waiting", "verified", "action_needed", "completed"] }).notNull().default("waiting"),
    statusLabel: text("status_label").notNull().default("Menunggu tinjauan"),
    updatedAtLabel: text("updated_at_label").notNull().default("Hari ini"),
    image: text("image").notNull(),
    sharedToCommunity: integer("shared_to_community", { mode: "boolean" }).notNull().default(false),
    reviewerName: text("reviewer_name").default("Sari Ginting"),
    reviewerRole: text("reviewer_role").default("PPL Kec. Berastagi · Terverifikasi"),
    reviewedAt: text("reviewed_at"),
    reviewerNote: text("reviewer_note"),
    treatmentResult: text("treatment_result"),
    createdAt: createdAt(),
  },
  (t) => [index("kasus_created_idx").on(t.createdAt)],
);

/** Diskusi komunitas & konsultasi (Menu Komunitas & Card Konsultasi Beranda). */
export const komunitasDiscussions = sqliteTable(
  "komunitas_discussions",
  {
    id: text("id").primaryKey(),
    initials: text("initials").notNull(),
    author: text("author").notNull(),
    district: text("district").notNull(),
    timeAgo: text("time_ago").notNull().default("Baru saja"),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull(),
    commodity: text("commodity"),
    tagsJson: text("tags_json").notNull().default("[]"),
    photosJson: text("photos_json"),
    answerCount: integer("answer_count").notNull().default(0),
    status: text("status", { enum: ["selected_answer", "ai_answered", "unanswered"] }).notNull().default("unanswered"),
    statusLabel: text("status_label").notNull().default("Belum terjawab"),
    createdAt: createdAt(),
  },
  (t) => [index("komunitas_disc_created_idx").on(t.createdAt)],
);

export const komunitasReplies = sqliteTable(
  "komunitas_replies",
  {
    id: text("id").primaryKey(),
    discussionId: text("discussion_id").notNull().references(() => komunitasDiscussions.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    initials: text("initials"),
    district: text("district"),
    roleBadge: text("role_badge"),
    isVerified: integer("is_verified", { mode: "boolean" }).notNull().default(false),
    isAi: integer("is_ai", { mode: "boolean" }).notNull().default(false),
    isSelectedAnswer: integer("is_selected_answer", { mode: "boolean" }).notNull().default(false),
    helpfulCount: integer("helpful_count").notNull().default(0),
    timeAgo: text("time_ago").notNull().default("Baru saja"),
    content: text("content").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("komunitas_rep_disc_idx").on(t.discussionId, t.createdAt)],
);

/** Postingan pengalaman petani (Menu Feed / Bagikan pengalaman). */
export const feedPosts = sqliteTable(
  "feed_posts",
  {
    id: text("id").primaryKey(),
    initials: text("initials").notNull(),
    avatarBg: text("avatar_bg").notNull().default("bg-[#EEF4E4]"),
    avatarText: text("avatar_text").notNull().default("text-[#35530E]"),
    author: text("author").notNull(),
    isVerified: integer("is_verified", { mode: "boolean" }).notNull().default(false),
    subtitle: text("subtitle").notNull(),
    content: text("content").notNull(),
    image: text("image"),
    imageAlt: text("image_alt"),
    likes: integer("likes").notNull().default(0),
    isLiked: integer("is_liked", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("feed_posts_created_idx").on(t.createdAt)],
);

export const feedComments = sqliteTable(
  "feed_comments",
  {
    id: text("id").primaryKey(),
    postId: text("post_id").notNull().references(() => feedPosts.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    role: text("role"),
    timeAgo: text("time_ago").notNull().default("Baru saja"),
    text: text("text").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("feed_comments_post_idx").on(t.postId, t.createdAt)],
);
