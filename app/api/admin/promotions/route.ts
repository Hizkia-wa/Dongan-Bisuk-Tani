import { connection } from "next/server";
import { requireRole } from "@/lib/auth";
import { listManagedPromotions } from "@/lib/admin-db";
import { handle } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await connection();
  await requireRole("admin");
  const { searchParams } = new URL(req.url);
  const result = await listManagedPromotions({
    q: searchParams.get("q") ?? undefined,
    tab: searchParams.get("tab") ?? undefined,
  });
  return Response.json(result);
});
