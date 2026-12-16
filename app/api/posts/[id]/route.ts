import { eq, sql } from "drizzle-orm";
import { connection } from "next/server";
import { db, posts, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { ApiError, handle, readJson } from "@/lib/http";
import { postUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

function findPost(id: string) {
  const post = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!post) throw new ApiError(404, "Postingan tidak ditemukan");
  return post;
}

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  await connection();
  const { id } = await params;
  const post = db
    .select({
      id: posts.id,
      type: posts.type,
      title: posts.title,
      body: posts.body,
      kategori: posts.kategori,
      komoditas: posts.komoditas,
      status: posts.status,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      author: { id: users.id, nama: users.nama, role: users.role },
      jumlahKomentar: sql<number>`(select count(*) from comments where comments.post_id = ${posts.id})`,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.id, id))
    .get();
  if (!post) throw new ApiError(404, "Postingan tidak ditemukan");
  return Response.json({ post });
});

// Edit: hanya penulis atau admin.
export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const post = findPost((await params).id);
  if (post.authorId !== user.id && user.role !== "admin") throw new ApiError(403, "Hanya penulis yang boleh mengubah");
  const data = await readJson(req, postUpdateSchema);
  const updated = db.update(posts).set({ ...data, updatedAt: new Date() }).where(eq(posts.id, post.id)).returning().get();
  return Response.json({ post: updated });
});

// Hapus: penulis, penyuluh (moderasi), atau admin.
export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const post = findPost((await params).id);
  if (post.authorId !== user.id && user.role !== "admin" && user.role !== "penyuluh") {
    throw new ApiError(403, "Kamu tidak boleh menghapus postingan ini");
  }
  db.delete(posts).where(eq(posts.id, post.id)).run();
  return Response.json({ ok: true });
});
