import { and, desc, eq, sql } from "drizzle-orm";
import { connection } from "next/server";
import { db, posts, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { handle, parseQuery, readJson } from "@/lib/http";
import { postCreateSchema, postListQuery } from "@/lib/validation";

// Daftar postingan (publik). Query: ?type=masalah|tips&kategori=hama&q=cabai&page=1&limit=10
export const GET = handle(async (req: Request) => {
  await connection(); // driver SQLite sinkron: pastikan jalan saat request, bukan saat build
  const { type, kategori, q, page, limit } = parseQuery(req.url, postListQuery);

  const search = q ? `%${q.replace(/[%_\\]/g, "\\$&")}%` : null;
  const where = and(
    type ? eq(posts.type, type) : undefined,
    kategori ? eq(posts.kategori, kategori) : undefined,
    search ? sql`(${posts.title} like ${search} escape '\\' or ${posts.body} like ${search} escape '\\')` : undefined,
  );

  const rows = db
    .select({
      id: posts.id,
      type: posts.type,
      title: posts.title,
      body: posts.body,
      kategori: posts.kategori,
      komoditas: posts.komoditas,
      status: posts.status,
      createdAt: posts.createdAt,
      author: { id: users.id, nama: users.nama, role: users.role },
      jumlahKomentar: sql<number>`(select count(*) from comments where comments.post_id = ${posts.id})`,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(where)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset((page - 1) * limit)
    .all();

  const total = db.select({ n: sql<number>`count(*)` }).from(posts).where(where).get()?.n ?? 0;

  return Response.json({
    data: rows.map(({ body, ...r }) => ({ ...r, ringkasan: body.length > 200 ? body.slice(0, 200) + "…" : body })),
    page,
    limit,
    total,
  });
});

export const POST = handle(async (req: Request) => {
  const user = await requireUser();
  const data = await readJson(req, postCreateSchema);
  const post = db
    .insert(posts)
    .values({ ...data, komoditas: data.komoditas ?? null, authorId: user.id })
    .returning()
    .get();
  return Response.json({ post }, { status: 201 });
});
