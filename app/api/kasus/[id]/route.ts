import { eq } from "drizzle-orm";
import { connection } from "next/server";
import { db, kasus } from "@/db";
import { ensureKasusSeeded } from "@/lib/petani-seed";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  ensureKasusSeeded();
  const { id } = await context.params;
  const decodedId = decodeURIComponent(id);

  const row = db.select().from(kasus).where(eq(kasus.id, decodedId)).get();
  if (!row) {
    return Response.json({ error: "Kasus tidak ditemukan" }, { status: 404 });
  }
  return Response.json({ data: row });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  ensureKasusSeeded();
  const { id } = await context.params;
  const decodedId = decodeURIComponent(id);
  const body = (await req.json()) as {
    sharedToCommunity?: boolean;
    category?: "aktif" | "selesai";
    statusType?: "waiting" | "verified" | "action_needed" | "completed";
    statusLabel?: string;
    updatedAtLabel?: string;
    treatmentResult?: string;
    reviewerNote?: string;
    reviewedAt?: string;
  };

  const existing = db.select().from(kasus).where(eq(kasus.id, decodedId)).get();
  if (!existing) {
    return Response.json({ error: "Kasus tidak ditemukan" }, { status: 404 });
  }

  const updated = db
    .update(kasus)
    .set({
      ...(typeof body.sharedToCommunity === "boolean"
        ? { sharedToCommunity: body.sharedToCommunity }
        : {}),
      ...(body.category ? { category: body.category } : {}),
      ...(body.statusType ? { statusType: body.statusType } : {}),
      ...(body.statusLabel ? { statusLabel: body.statusLabel } : {}),
      ...(body.updatedAtLabel ? { updatedAtLabel: body.updatedAtLabel } : {}),
      ...(body.treatmentResult !== undefined
        ? { treatmentResult: body.treatmentResult }
        : {}),
      ...(body.reviewerNote !== undefined
        ? { reviewerNote: body.reviewerNote }
        : {}),
      ...(body.reviewedAt !== undefined
        ? { reviewedAt: body.reviewedAt }
        : {}),
    })
    .where(eq(kasus.id, decodedId))
    .returning()
    .get();

  return Response.json({ data: updated });
}
