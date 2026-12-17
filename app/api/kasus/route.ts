import { desc } from "drizzle-orm";
import { connection } from "next/server";
import { db, kasus } from "@/db";
import { ensureKasusSeeded } from "@/lib/petani-seed";

export async function GET() {
  await connection();
  ensureKasusSeeded();

  const rows = db.select().from(kasus).orderBy(desc(kasus.createdAt)).all();
  return Response.json({ data: rows });
}

export async function POST(req: Request) {
  ensureKasusSeeded();
  const body = (await req.json()) as {
    id?: string;
    title?: string;
    block?: string;
    crop?: string;
    district?: string;
    aiPrediction?: string;
    aiSummary?: string;
    growthStage?: string;
    symptoms?: string;
    image?: string;
    sharedToCommunity?: boolean;
  };

  const nowId =
    body.id?.trim() ||
    `KS-${new Date().getFullYear().toString().slice(-2)}${String(
      new Date().getMonth() + 1
    ).padStart(2, "0")}-${Math.floor(100 + Math.random() * 900)}`;

  const crop = body.crop?.trim() || "Cabai merah";
  const created = db
    .insert(kasus)
    .values({
      id: nowId,
      title: body.title?.trim() || `Laporan ${crop}`,
      block: body.block?.trim() || "Blok A",
      crop,
      district: body.district?.trim() || "Kec. Berastagi",
      aiPrediction: body.aiPrediction?.trim() || "Analisis AI · 78%",
      aiSummary:
        body.aiSummary?.trim() || `Dugaan awal pada ${crop} (78%).`,
      growthStage: body.growthStage?.trim() || "Berbuah",
      symptoms: body.symptoms?.trim() || "Gejala dilaporkan dari lapangan",
      category: "aktif",
      statusType: "waiting",
      statusLabel: "Menunggu tinjauan",
      updatedAtLabel: "Baru saja",
      image:
        body.image?.trim() ||
        "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
      sharedToCommunity: Boolean(body.sharedToCommunity),
      reviewerName: "Sari Ginting",
      reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
    })
    .returning()
    .get();

  return Response.json({ data: created }, { status: 201 });
}
