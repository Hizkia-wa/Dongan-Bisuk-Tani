import { requireRole } from "@/lib/auth";
import {
  deleteCommunityContent,
  updateCommunityContent,
} from "@/lib/admin-db";
import { communityContentUpdateSchema } from "@/lib/admin-types";
import { ApiError, handle, readJson } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const { id } = await params;
  const patch = await readJson(req, communityContentUpdateSchema);
  const content = await updateCommunityContent(id, patch);
  if (!content) throw new ApiError(404, "Konten tidak ditemukan");
  return Response.json({ content });
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const { id } = await params;
  const ok = await deleteCommunityContent(id);
  if (!ok) throw new ApiError(404, "Konten tidak ditemukan");
  return Response.json({ ok: true });
});
