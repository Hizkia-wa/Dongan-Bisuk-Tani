import { desc, eq, sql } from "drizzle-orm";
import { comments, db, laporan, posts, users } from "@/db";
import { requireRole, requireUser } from "@/lib/auth";
import { ApiError, handle, parseQuery, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { laporanCreateSchema, laporanListQuery } from "@/lib/validation";

// Kirim laporan atas postingan/komentar bermasalah (semua pengguna yang login).
export const POST = handle(async (req: Request) => {
  const user = await requireUser();
  rateLimit(`laporan:${user.id}`, 20, 60 * 60 * 1000);
  const data = await readJson(req, laporanCreateSchema);

  const target =
    data.targetType === "post"
      ? db.select({ authorId: posts.authorId }).from(posts).where(eq(posts.id, data.targetId)).get()
      : db.select({ authorId: comments.authorId }).from(comments).where(eq(comments.id, data.targetId)).get();
  if (!target) throw new ApiError(404, "Konten yang dilaporkan tidak ditemukan");
  if (target.authorId === user.id) throw new ApiError(400, "Kamu tidak bisa melaporkan konten milikmu sendiri");

  try {
    const row = db
      .insert(laporan)
      .values({ ...data, keterangan: data.keterangan ?? null, reporterId: user.id })
      .returning()
      .get();
    return Response.json({ laporan: row }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new ApiError(409, "Kamu sudah melaporkan konten ini");
    }
    throw e;
  }
});

// Daftar laporan: penyuluh dan admin.
export const GET = handle(async (req: Request) => {
  await requireRole("penyuluh", "admin");
  const { status, page, limit } = parseQuery(req.url, laporanListQuery);
  const where = status ? eq(laporan.status, status) : undefined;
  const rows = db
    .select({
      id: laporan.id,
      targetType: laporan.targetType,
      targetId: laporan.targetId,
      alasan: laporan.alasan,
      keterangan: laporan.keterangan,
      status: laporan.status,
      createdAt: laporan.createdAt,
      reporter: { id: users.id, nama: users.nama },
    })
    .from(laporan)
    .innerJoin(users, eq(laporan.reporterId, users.id))
    .where(where)
    .orderBy(desc(laporan.createdAt))
    .limit(limit)
    .offset((page - 1) * limit)
    .all();
  const total = db.select({ n: sql<number>`count(*)` }).from(laporan).where(where).get()?.n ?? 0;
  return Response.json({ data: rows, page, limit, total });
});
