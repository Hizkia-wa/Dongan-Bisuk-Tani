import { requireRole } from "@/lib/auth";
import { deleteManagedUser, updateManagedUser } from "@/lib/admin-db";
import { managedUserUpdateSchema } from "@/lib/admin-types";
import { ApiError, handle, readJson } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const { id } = await params;
  const patch = await readJson(req, managedUserUpdateSchema);
  const user = await updateManagedUser(id, patch);
  if (!user) throw new ApiError(404, "Pengguna tidak ditemukan");
  return Response.json({ user });
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const { id } = await params;
  const ok = await deleteManagedUser(id);
  if (!ok) throw new ApiError(404, "Pengguna tidak ditemukan");
  return Response.json({ ok: true });
});
