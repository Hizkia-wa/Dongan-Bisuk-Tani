import { eq } from "drizzle-orm";
import { db, feedComments, feedPosts } from "@/db";
import { ensureFeedSeeded } from "@/lib/petani-seed";

export async function PATCH(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureFeedSeeded();
  const { id } = await context.params;
  const postId = decodeURIComponent(id);

  const post = db
    .select()
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .get();
  if (!post) {
    return Response.json(
      { error: "Postingan tidak ditemukan" },
      { status: 404 }
    );
  }

  const nextLiked = !post.isLiked;
  const nextLikes = Math.max(0, post.likes + (nextLiked ? 1 : -1));

  const updated = db
    .update(feedPosts)
    .set({ isLiked: nextLiked, likes: nextLikes })
    .where(eq(feedPosts.id, postId))
    .returning()
    .get();

  return Response.json({ data: updated });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureFeedSeeded();
  const { id } = await context.params;
  const postId = decodeURIComponent(id);
  const body = (await req.json()) as { text?: string };

  if (!body.text?.trim()) {
    return Response.json(
      { error: "Komentar wajib diisi" },
      { status: 400 }
    );
  }

  const post = db
    .select()
    .from(feedPosts)
    .where(eq(feedPosts.id, postId))
    .get();
  if (!post) {
    return Response.json(
      { error: "Postingan tidak ditemukan" },
      { status: 404 }
    );
  }

  const comment = db
    .insert(feedComments)
    .values({
      id: `COM-${Date.now()}`,
      postId,
      author: "Febri Silaen",
      role: "Petani · Berastagi",
      timeAgo: "Baru saja",
      text: body.text.trim(),
    })
    .returning()
    .get();

  return Response.json({ data: comment }, { status: 201 });
}
