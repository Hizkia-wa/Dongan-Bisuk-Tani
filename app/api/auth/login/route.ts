import bcrypt from "bcryptjs";
import { HOME_BY_ROLE } from "@/lib/constants";
import { ApiError, clientIp, handle, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { findStoredUserByEmail, findStoredUserByHp } from "@/lib/users-db";
import { loginSchema, normalizeHp } from "@/lib/validation";

// Hash palsu agar waktu respons sama baik akun ada maupun tidak (cegah user enumeration).
const DUMMY_HASH = bcrypt.hashSync("kata-sandi-palsu-123", 10);

export const POST = handle(async (req: Request): Promise<Response> => {
  const data = await readJson(req, loginSchema);
  rateLimit(`login:${clientIp(req)}:${data.identitas.toLowerCase()}`, 15, 15 * 60 * 1000);

  const isEmail = data.identitas.includes("@");
  const hp = isEmail ? null : normalizeHp(data.identitas);
  const user = isEmail
    ? await findStoredUserByEmail(data.identitas)
    : hp
      ? await findStoredUserByHp(hp)
      : null;

  const valid = await bcrypt.compare(data.sandi, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new ApiError(401, "Nomor HP/email atau kata sandi salah");

  // Tab peran di form login harus cocok dengan peran akun (admin boleh lewat tab mana saja; tab petani & penyuluh boleh untuk keduanya).
  const roleMatches =
    user.role === "admin" ||
    user.role === data.peran ||
    (data.peran === "petani" && user.role === "penyuluh");

  if (data.peran && !roleMatches) {
    throw new ApiError(403, `Akun ini terdaftar sebagai ${user.role}, bukan ${data.peran}`);
  }

  await createSession(user.id, user.role, data.ingat);
  return Response.json({
    user: { id: user.id, nama: user.nama, role: user.role },
    redirectTo: HOME_BY_ROLE[user.role],
  });
});
