import { eq } from "drizzle-orm";
import { db, laporan } from "@/db";
import { requireRole } from "@/lib/auth";
import { ApiError, handle, readJson } from "@/lib/http";
import { laporanUpdateSchema } from "@/lib/validation";

// Ubah status laporan (baru -> diproses -> selesai): penyuluh dan admin.
export const PATCH = handle(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await requireRole("penyuluh", "admin");
  const { id } = await params;
  const { status } = await readJson(req, laporanUpdateSchema);
  const row = db.update(laporan).set({ status }).where(eq(laporan.id, id)).returning().get();
  if (!row) throw new ApiError(404, "Laporan tidak ditemukan");
  return Response.json({ laporan: row });
});
