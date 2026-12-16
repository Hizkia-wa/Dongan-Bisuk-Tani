// Tanpa "server-only" supaya bisa dipakai di proxy.ts juga.
import { jwtVerify, SignJWT } from "jose";
import { ROLES, type Role } from "./constants";

export const SESSION_COOKIE = "dbt_session";

export type SessionPayload = { sub: string; role: Role };

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET belum diatur atau kurang dari 32 karakter (lihat .env.example)");
  }
  return new TextEncoder().encode(secret);
}

export function signSession(payload: SessionPayload, maxAgeSeconds: number) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(key());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    const role = payload.role as Role;
    if (!payload.sub || !ROLES.includes(role)) return null;
    return { sub: payload.sub, role };
  } catch {
    return null;
  }
}
