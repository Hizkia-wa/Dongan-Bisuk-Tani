import { connection } from "next/server";
import { requireRole } from "@/lib/auth";
import {
  createManagedUser,
  getAdminSummary,
  listManagedUsers,
} from "@/lib/admin-db";
import { managedUserCreateSchema } from "@/lib/admin-types";
import { handle, readJson } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await connection();
  await requireRole("admin");
  const { searchParams } = new URL(req.url);
  const [users, summary] = await Promise.all([
    listManagedUsers({
      q: searchParams.get("q") ?? undefined,
      tab: searchParams.get("tab") ?? undefined,
    }),
    getAdminSummary(),
  ]);
  return Response.json({
    users,
    stats: summary.stats,
  });
});

export const POST = handle(async (req: Request) => {
  await requireRole("admin");
  const input = await readJson(req, managedUserCreateSchema);
  const user = await createManagedUser(input);
  return Response.json({ user }, { status: 201 });
});
