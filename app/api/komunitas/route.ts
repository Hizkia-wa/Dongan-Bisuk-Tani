import { asc, desc } from "drizzle-orm";
import { connection } from "next/server";
import { db, komunitasDiscussions, komunitasReplies } from "@/db";
import { ensureKomunitasSeeded } from "@/lib/petani-seed";
import type { DiscussionItem } from "@/features/komunitas/data";

function serializeDiscussions(): DiscussionItem[] {
  const discs = db
    .select()
    .from(komunitasDiscussions)
    .orderBy(desc(komunitasDiscussions.createdAt))
    .all();
  const reps = db
    .select()
    .from(komunitasReplies)
    .orderBy(asc(komunitasReplies.createdAt))
    .all();

  return discs.map((d) => ({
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
    replies: reps
      .filter((r) => r.discussionId === d.id)
      .map((r) => ({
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
  }));
}

export async function GET() {
  await connection();
  ensureKomunitasSeeded();

  return Response.json({ data: serializeDiscussions() });
}

export async function POST(req: Request) {
  ensureKomunitasSeeded();
  const body = (await req.json()) as {
    target?: "ai" | "komunitas" | "keduanya";
    title?: string;
    detail?: string;
    commodity?: "Cabai" | "Tomat" | "Bawang merah";
    photoUrl?: string;
    showName?: boolean;
  };

  if (!body.title?.trim()) {
    return Response.json(
      { error: "Judul pertanyaan wajib diisi" },
      { status: 400 }
    );
  }

  const isAiTarget = body.target === "ai" || body.target === "keduanya";
  const isBothTarget = body.target === "keduanya";
  const commodity = body.commodity || "Cabai";
  const discId = `DISC-${Date.now()}`;
  const author = body.showName ? "Febri Silaen" : "Petani Kec. Berastagi";
  const initials = body.showName ? "FS" : "PB";
  const excerpt =
    body.detail?.trim() ||
    "Mohon saran dari rekan petani dan penyuluh di sekitar Berastagi.";
  const tags = isBothTarget
    ? [commodity, "Analisis AI", "Tanya Jawab"]
    : [commodity, isAiTarget ? "Analisis AI" : "Tanya Jawab"];
  const photos = body.photoUrl ? [body.photoUrl] : null;

  db.insert(komunitasDiscussions)
    .values({
      id: discId,
      initials,
      author,
      district: "Kec. Berastagi",
      timeAgo: "Baru saja",
      title: body.title.trim(),
      excerpt,
      commodity,
      tagsJson: JSON.stringify(tags),
      photosJson: photos ? JSON.stringify(photos) : null,
      answerCount: isAiTarget ? 1 : 0,
      status: isAiTarget ? "ai_answered" : "unanswered",
      statusLabel: isAiTarget ? "Dijawab AI" : "Belum terjawab",
    })
    .run();

  const replies = [];
  if (isAiTarget) {
    const aiReply = {
      id: `REP-${Date.now()}`,
      discussionId: discId,
      author: "Analisis Awal AI",
      isAi: true,
      isVerified: false,
      isSelectedAnswer: false,
      helpfulCount: 0,
      timeAgo: "Baru saja",
      content: `Berdasarkan gejala pada ${commodity.toLowerCase()} yang dijelaskan, periksa kelembapan sekitar pangkal batang dan bagian bawah daun. Ini analisis awal—penyuluh setempat dapat memvalidasi penanganan lebih lanjut.`,
    };
    db.insert(komunitasReplies).values(aiReply).run();
    replies.push(aiReply);
  }

  const created: DiscussionItem = {
    id: discId,
    initials,
    author,
    district: "Kec. Berastagi",
    timeAgo: "Baru saja",
    title: body.title.trim(),
    excerpt,
    commodity,
    tags,
    photos: photos ?? undefined,
    answerCount: isAiTarget ? 1 : 0,
    status: isAiTarget ? "ai_answered" : "unanswered",
    statusLabel: isAiTarget ? "Dijawab AI" : "Belum terjawab",
    replies,
  };

  return Response.json({ data: created }, { status: 201 });
}
