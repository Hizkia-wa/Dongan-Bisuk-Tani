import { asc, desc } from "drizzle-orm";
import { connection } from "next/server";
import { db, feedComments, feedPosts } from "@/db";
import { ensureFeedSeeded } from "@/lib/petani-seed";

export async function GET() {
  await connection();
  ensureFeedSeeded();

  const posts = db
    .select()
    .from(feedPosts)
    .orderBy(desc(feedPosts.createdAt))
    .all();
  const comments = db
    .select()
    .from(feedComments)
    .orderBy(asc(feedComments.createdAt))
    .all();

  const data = posts.map((p) => ({
    id: p.id,
    initials: p.initials,
    avatarBg: p.avatarBg,
    avatarText: p.avatarText,
    author: p.author,
    isVerified: p.isVerified,
    subtitle: p.subtitle,
    content: p.content,
    image: p.image ?? undefined,
    imageAlt: p.imageAlt ?? undefined,
    likes: p.likes,
    isLiked: p.isLiked,
    comments: comments
      .filter((c) => c.postId === p.id)
      .map((c) => ({
        id: c.id,
        author: c.author,
        role: c.role ?? undefined,
        timeAgo: c.timeAgo,
        text: c.text,
      })),
  }));

  return Response.json({ data });
}

export async function POST(req: Request) {
  ensureFeedSeeded();
  const body = (await req.json()) as {
    content?: string;
    location?: string;
    image?: string;
  };

  if (!body.content?.trim()) {
    return Response.json(
      { error: "Cerita pengalaman wajib diisi" },
      { status: 400 }
    );
  }

  const postId = `POST-${Date.now()}`;
  const location = body.location?.trim() || "Kec. Berastagi";

  const created = db
    .insert(feedPosts)
    .values({
      id: postId,
      initials: "FS",
      avatarBg: "bg-[#EEF4E4]",
      avatarText: "text-[#35530E]",
      author: "Febri Silaen",
      isVerified: false,
      subtitle: `${location} · Baru saja`,
      content: body.content.trim(),
      image: body.image?.trim() || null,
      imageAlt: body.image ? "Foto pengalaman kebun petani" : null,
      likes: 1,
      isLiked: true,
    })
    .returning()
    .get();

  return Response.json(
    {
      data: {
        ...created,
        image: created.image ?? undefined,
        imageAlt: created.imageAlt ?? undefined,
        comments: [],
      },
    },
    { status: 201 }
  );
}
