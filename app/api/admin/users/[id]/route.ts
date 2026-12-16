import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { requireRole } from "@/lib/auth";
import { ApiError, handle, readJson } from "@/lib/http";
import { roleUpdateSchema } from "@/lib/validation";

// Admin mengangkat akun jadi penyuluh / mitra / admin.
export const PATCH = handle(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const admin = await requireRole("admin");
  const { id } = await params;
  const { role } = await readJson(req, roleUpdateSchema);
  if (id === admin.id && role !== "admin") throw new ApiError(400, "Kamu tidak bisa menurunkan peran dirimu sendiri");
  const row = db.update(users).set({ role }).where(eq(users.id, id)).returning({ id: users.id, nama: users.nama, role: users.role }).get();
  if (!row) throw new ApiError(404, "Pengguna tidak ditemukan");
  return Response.json({ user: row });
});
