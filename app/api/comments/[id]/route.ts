import { eq } from "drizzle-orm";
import { comments, db } from "@/db";
import { requireUser } from "@/lib/auth";
import { ApiError, handle } from "@/lib/http";

// Hapus komentar: penulis, penyuluh (moderasi), atau admin.
export const DELETE = handle(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await params;
  const comment = db.select().from(comments).where(eq(comments.id, id)).get();
  if (!comment) throw new ApiError(404, "Komentar tidak ditemukan");
  if (comment.authorId !== user.id && user.role !== "admin" && user.role !== "penyuluh") {
    throw new ApiError(403, "Kamu tidak boleh menghapus komentar ini");
  }
  db.delete(comments).where(eq(comments.id, id)).run();
  return Response.json({ ok: true });
});
