import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { ShieldCheck, Sprout, Users, Tag, Flag } from "lucide-react";
import AdminLoginForm from "@/features/auth/components/AdminLoginForm";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Masuk Admin | Dongan Bisuk Tani",
  description: "Portal autentikasi Admin platform Dongan Bisuk Tani.",
};

export default function AdminMasukPage() {
  return (
    <main
      className={`${inter.className} grid min-h-screen bg-white text-[#1A1D18] lg:grid-cols-[44%_1fr]`}
    >
      <section className="relative m-2 hidden flex-col justify-between overflow-hidden rounded-3xl bg-[#4E6B12] p-8 text-white lg:flex">
        <div>
          <div className="flex items-center gap-2.5 font-semibold">
            <span className="rounded-xl bg-white p-1.5 text-[#4E6B12]">
              <Sprout size={18} />
            </span>
            <span>Dongan Bisuk Tani · Admin</span>
          </div>

          <h2 className="mt-12 max-w-sm text-3xl font-light leading-tight">
            Kelola pengguna, promosi, dan kualitas diskusi komunitas.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85">
            Masuk menggunakan akun Administrator untuk memverifikasi penyuluh &amp;
            mitra serta memoderasi laporan warga tani.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
          <div className="flex items-center gap-3 text-xs">
            <Users className="h-4 w-4 shrink-0 text-[#D9F99D]" />
            <span>FR-22 · Verifikasi &amp; pembaruan data pengguna</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Tag className="h-4 w-4 shrink-0 text-[#D9F99D]" />
            <span>Moderasi promosi bersponsor toko mitra</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Flag className="h-4 w-4 shrink-0 text-[#D9F99D]" />
            <span>FR-23 &amp; FR-24 · Kelola konten &amp; laporan komunitas</span>
          </div>
          <div className="flex items-center gap-3 text-xs pt-1 text-white/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#D9F99D]" />
            <span>Sesi terlindungi JWT cookie &amp; role-based access</span>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-sm animate-pulse rounded-2xl bg-neutral-100" />
          }
        >
          <AdminLoginForm />
        </Suspense>
      </section>
    </main>
  );
}
