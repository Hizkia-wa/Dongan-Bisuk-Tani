import { desc } from "drizzle-orm";
import { db, users } from "@/db";
import { requireRole } from "@/lib/auth";
import { handle } from "@/lib/http";

export const GET = handle(async () => {
  await requireRole("admin");
  const rows = db
    .select({ id: users.id, nama: users.nama, hp: users.hp, email: users.email, role: users.role, createdAt: users.createdAt })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(200)
    .all();
  return Response.json({ data: rows });
});
