import { NextResponse, type NextRequest } from "next/server";
import type { Role } from "@/lib/constants";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

// Halaman per area hanya boleh dibuka peran tertentu. (API tetap cek sendiri lewat requireRole.)
// Catatan: /mitra dibuka sebagai portal demo & manajemen toko berbasis JSON (lihat tombol "Lihat demo mitra" di beranda).
const AREAS: { prefix: string; roles: Role[] }[] = [
  { prefix: "/petani", roles: ["petani", "admin"] },
  { prefix: "/penyuluh", roles: ["penyuluh", "admin"] },
  { prefix: "/admin", roles: ["admin"] },
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const area = AREAS.find((a) => pathname === a.prefix || pathname.startsWith(a.prefix + "/"));
  if (!area) return NextResponse.next();

  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const loginPath = area.prefix === "/admin" ? "/masuk/admin" : "/masuk";
  if (!session) {
    const url = new URL(loginPath, request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (!area.roles.includes(session.role)) return NextResponse.redirect(new URL(loginPath, request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/petani/:path*", "/penyuluh/:path*", "/mitra/:path*", "/admin/:path*"],
};
