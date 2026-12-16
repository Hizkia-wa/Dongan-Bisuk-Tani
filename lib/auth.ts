import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db, users } from "@/db";
import type { Role } from "./constants";
import { ApiError } from "./http";
import { SESSION_COOKIE, verifySession } from "./jwt";

export type CurrentUser = {
  id: string;
  nama: string;
  hp: string;
  email: string | null;
  role: Role;
};

/** Pengguna yang sedang login, atau null. Peran selalu diambil dari DB (bukan dari token). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = db
    .select({ id: users.id, nama: users.nama, hp: users.hp, email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, session.sub))
    .get();
  return user ?? null;
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Silakan masuk terlebih dahulu");
  return user;
}

export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new ApiError(403, "Kamu tidak punya akses untuk ini");
  return user;
}
