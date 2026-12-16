import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { comments, db, posts, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { ApiError, handle, readJson } from "@/lib/http";
import { commentSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

function assertPostExists(id: string) {
  if (!db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).get()) {
    throw new ApiError(404, "Postingan tidak ditemukan");
  }
}

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  await connection();
  const { id } = await params;
  assertPostExists(id);
  const rows = db
    .select({
      id: comments.id,
      body: comments.body,
      createdAt: comments.createdAt,
      author: { id: users.id, nama: users.nama, role: users.role },
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.postId, id))
    .orderBy(asc(comments.createdAt))
    .limit(200)
    .all();
  return Response.json({ data: rows });
});

export const POST = handle(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { id } = await params;
  assertPostExists(id);
  const { body } = await readJson(req, commentSchema);
  const comment = db.insert(comments).values({ postId: id, authorId: user.id, body }).returning().get();
  return Response.json(
    { comment: { ...comment, author: { id: user.id, nama: user.nama, role: user.role } } },
    { status: 201 },
  );
});
