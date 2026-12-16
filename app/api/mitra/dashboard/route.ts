import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { handle } from "@/lib/http";
import { getDashboardSummary } from "@/lib/mitra-db";

export const GET = handle(async () => {
  await connection();
  const [data, currentUser] = await Promise.all([
    getDashboardSummary(),
    getCurrentUser(),
  ]);
  return Response.json({ ...data, currentUser });
});
