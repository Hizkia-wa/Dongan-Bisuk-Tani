import { ApiError, handle, readJson } from "@/lib/http";
import { updateOrderStatus } from "@/lib/mitra-db";
import { orderStatusUpdateSchema } from "@/lib/mitra-types";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { status } = await readJson(req, orderStatusUpdateSchema);
  const order = await updateOrderStatus(id, status);
  if (!order) throw new ApiError(404, "Pesanan tidak ditemukan");
  return Response.json({ order });
});
