import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { HOME_BY_ROLE } from "@/lib/constants";
import { ApiError, clientIp, handle, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { loginSchema, normalizeHp } from "@/lib/validation";

// Hash palsu agar waktu respons sama baik akun ada maupun tidak (cegah user enumeration).
const DUMMY_HASH = bcrypt.hashSync("kata-sandi-palsu-123", 12);

export const POST = handle(async (req: Request) => {
  const data = await readJson(req, loginSchema);
  rateLimit(`login:${clientIp(req)}:${data.identitas.toLowerCase()}`, 8, 15 * 60 * 1000);

  const isEmail = data.identitas.includes("@");
  const hp = isEmail ? null : normalizeHp(data.identitas);
  const user = isEmail
    ? db.select().from(users).where(eq(users.email, data.identitas.trim().toLowerCase())).get()
    : hp
      ? db.select().from(users).where(eq(users.hp, hp)).get()
      : undefined;

  const valid = await bcrypt.compare(data.sandi, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new ApiError(401, "Nomor HP/email atau kata sandi salah");

  // Tab peran di form login harus cocok dengan peran akun (admin boleh lewat tab mana saja).
  if (data.peran && user.role !== "admin" && user.role !== data.peran) {
    throw new ApiError(403, `Akun ini terdaftar sebagai ${user.role}, bukan ${data.peran}`);
  }

  await createSession(user.id, user.role, data.ingat);
  return Response.json({
    user: { id: user.id, nama: user.nama, role: user.role },
    redirectTo: HOME_BY_ROLE[user.role],
  });
});
