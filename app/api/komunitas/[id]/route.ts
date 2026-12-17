import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db, komunitasDiscussions, komunitasReplies } from "@/db";
import { ensureKomunitasSeeded } from "@/lib/petani-seed";
import type { DiscussionItem } from "@/features/komunitas/data";

function getDiscussionWithReplies(id: string): DiscussionItem | null {
  const d = db
    .select()
    .from(komunitasDiscussions)
    .where(eq(komunitasDiscussions.id, id))
    .get();
  if (!d) return null;

  const reps = db
    .select()
    .from(komunitasReplies)
    .where(eq(komunitasReplies.discussionId, id))
    .orderBy(asc(komunitasReplies.createdAt))
    .all();

  return {
    id: d.id,
    initials: d.initials,
    author: d.author,
    district: d.district,
    timeAgo: d.timeAgo,
    title: d.title,
    excerpt: d.excerpt,
    commodity: (d.commodity as DiscussionItem["commodity"]) || undefined,
    tags: JSON.parse(d.tagsJson || "[]") as string[],
    photos: d.photosJson ? (JSON.parse(d.photosJson) as string[]) : undefined,
    answerCount: d.answerCount,
    status: d.status,
    statusLabel: d.statusLabel,
    replies: reps.map((r) => ({
      id: r.id,
      author: r.author,
      initials: r.initials ?? undefined,
      district: r.district ?? undefined,
      roleBadge: r.roleBadge ?? undefined,
      isVerified: r.isVerified,
      isAi: r.isAi,
      isSelectedAnswer: r.isSelectedAnswer,
      helpfulCount: r.helpfulCount,
      timeAgo: r.timeAgo,
      content: r.content,
    })),
  };
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  ensureKomunitasSeeded();
  const { id } = await context.params;
  const item = getDiscussionWithReplies(decodeURIComponent(id));
  if (!item) {
    return Response.json({ error: "Diskusi tidak ditemukan" }, { status: 404 });
  }
  return Response.json({ data: item });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureKomunitasSeeded();
  const { id } = await context.params;
  const discId = decodeURIComponent(id);
  const body = (await req.json()) as { content?: string };

  if (!body.content?.trim()) {
    return Response.json(
      { error: "Isi balasan wajib diisi" },
      { status: 400 }
    );
  }

  const existing = db
    .select()
    .from(komunitasDiscussions)
    .where(eq(komunitasDiscussions.id, discId))
    .get();
  if (!existing) {
    return Response.json({ error: "Diskusi tidak ditemukan" }, { status: 404 });
  }

  const replyId = `REP-${Date.now()}`;
  db.insert(komunitasReplies)
    .values({
      id: replyId,
      discussionId: discId,
      author: "Febri Silaen",
      initials: "FS",
      district: "Kec. Berastagi",
      helpfulCount: 0,
      timeAgo: "Baru saja",
      content: body.content.trim(),
    })
    .run();

  db.update(komunitasDiscussions)
    .set({
      answerCount: existing.answerCount + 1,
      ...(existing.status === "unanswered"
        ? { status: "ai_answered", statusLabel: "Sudah dijawab" }
        : {}),
    })
    .where(eq(komunitasDiscussions.id, discId))
    .run();

  return Response.json(
    { data: getDiscussionWithReplies(discId) },
    { status: 201 }
  );
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureKomunitasSeeded();
  const { id } = await context.params;
  const discId = decodeURIComponent(id);
  const body = (await req.json()) as { replyId?: string; delta?: number };

  if (!body.replyId) {
    return Response.json({ error: "replyId wajib diisi" }, { status: 400 });
  }

  const reply = db
    .select()
    .from(komunitasReplies)
    .where(eq(komunitasReplies.id, body.replyId))
    .get();
  if (!reply) {
    return Response.json({ error: "Balasan tidak ditemukan" }, { status: 404 });
  }

  const nextCount = Math.max(0, reply.helpfulCount + (body.delta ?? 1));
  db.update(komunitasReplies)
    .set({ helpfulCount: nextCount })
    .where(eq(komunitasReplies.id, body.replyId))
    .run();

  return Response.json({ data: getDiscussionWithReplies(discId) });
}
