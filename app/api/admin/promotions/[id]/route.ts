import { requireRole } from "@/lib/auth";
import { updateManagedPromotion } from "@/lib/admin-db";
import { promotionUpdateSchema } from "@/lib/admin-types";
import { ApiError, handle, readJson } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const { id } = await params;
  const patch = await readJson(req, promotionUpdateSchema);
  const promotion = await updateManagedPromotion(id, patch);
  if (!promotion) throw new ApiError(404, "Promosi tidak ditemukan");
  return Response.json({ promotion });
});
