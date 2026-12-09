import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { db, users } from "@/db";
import { ApiError, clientIp, handle, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { registerSchema } from "@/lib/validation";

// Pendaftaran publik hanya membuat akun petani. Peran lain diatur admin.
export const POST = handle(async (req: Request) => {
  rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000);
  const data = await readJson(req, registerSchema);

  const exists = db
    .select({ hp: users.hp, email: users.email })
    .from(users)
    .where(data.email ? or(eq(users.hp, data.hp), eq(users.email, data.email)) : eq(users.hp, data.hp))
    .get();
  if (exists) {
    throw new ApiError(409, exists.hp === data.hp ? "Nomor HP sudah terdaftar" : "Email sudah terdaftar");
  }

  const passwordHash = await bcrypt.hash(data.sandi, 12);
  let user;
  try {
    user = db
      .insert(users)
      .values({ nama: data.nama, hp: data.hp, email: data.email ?? null, passwordHash })
      .returning({ id: users.id, nama: users.nama, role: users.role })
      .get();
  } catch (e) {
    if ((e as { code?: string }).code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new ApiError(409, "Nomor HP atau email sudah terdaftar");
    }
    throw e;
  }

  await createSession(user.id, user.role, true);
  return Response.json({ user, redirectTo: "/pengaturan-awal" }, { status: 201 });
});
