import "server-only";
import { cookies } from "next/headers";
import type { Role } from "./constants";
import { SESSION_COOKIE, signSession } from "./jwt";

const DAY = 60 * 60 * 24;

export async function createSession(userId: string, role: Role, remember: boolean) {
  const maxAge = remember ? 30 * DAY : DAY;
  const token = await signSession({ sub: userId, role }, maxAge);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // "Ingat saya" tidak dicentang -> cookie hilang saat browser ditutup.
    ...(remember ? { maxAge } : {}),
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}
