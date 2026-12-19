import bcrypt from "bcryptjs";
import { HOME_BY_ROLE } from "@/lib/constants";
import { ApiError, clientIp, handle, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import {
  createStoredUser,
  findStoredUserByEmail,
  findStoredUserByHp,
} from "@/lib/users-db";
import { registerSchema } from "@/lib/validation";

// Pendaftaran publik mendukung akun petani, mitra usaha, dan admin.
export const POST = handle(async (req: Request) => {
  rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000);
  const data = await readJson(req, registerSchema);

  const existingHp = await findStoredUserByHp(data.hp);
  if (existingHp) {
    throw new ApiError(409, "Nomor HP sudah terdaftar");
  }
  if (data.email) {
    const existingEmail = await findStoredUserByEmail(data.email);
    if (existingEmail) {
      throw new ApiError(409, "Email sudah terdaftar");
    }
  }

  const passwordHash = await bcrypt.hash(data.sandi, 10);
  const created = await createStoredUser({
    nama: data.nama,
    hp: data.hp,
    email: data.email ?? null,
    passwordHash,
    role: data.role,
  });

  await createSession(created.id, created.role, true);
  const redirectTo =
    created.role === "admin"
      ? HOME_BY_ROLE.admin
      : created.role === "mitra"
        ? HOME_BY_ROLE.mitra
        : "/pengaturan-awal";

  return Response.json(
    {
      user: { id: created.id, nama: created.nama, role: created.role },
      redirectTo,
    },
    { status: 201 },
  );
});
