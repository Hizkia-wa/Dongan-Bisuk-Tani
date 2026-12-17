import { connection } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { getAdminSummary } from "@/lib/admin-db";
import { handle } from "@/lib/http";

export const GET = handle(async () => {
  await connection();
  await requireRole("admin");
  const [summary, currentUser] = await Promise.all([
    getAdminSummary(),
    getCurrentUser(),
  ]);
  return Response.json({ ...summary, currentUser });
});
