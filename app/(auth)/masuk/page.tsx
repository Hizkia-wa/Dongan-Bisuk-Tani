import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import Image from "next/image";
import { Sprout } from "lucide-react";
import LoginForm from "@/features/auth/components/LoginForm";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Masuk | Dongan Bisuk Tani" };

export default function MasukPage() {
  return (
    <main className={`${inter.className} grid min-h-screen bg-white text-neutral-900 lg:grid-cols-[44%_1fr]`}>
      <section className="relative m-2 hidden overflow-hidden rounded-3xl bg-[#759c1f] text-white lg:block">
        {/* Foto: simpan di public/images/login-petani.jpg */}
        <div className="absolute inset-x-0 bottom-0 h-3/5">
          <Image src="/images/login-petani.jpg" alt="Keranjang berisi cabai dan tomat hasil panen" fill priority sizes="44vw" className="object-cover" />
          <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#759c1f] to-transparent" />
        </div>
        <div className="relative p-8">
          <div className="flex items-center gap-2 font-semibold">
            <span className="rounded-lg bg-white p-1.5 text-[#759c1f]"><Sprout size={18} /></span>
            Dongan Bisuk Tani
          </div>
          <h2 className="mt-14 max-w-sm text-4xl font-light leading-tight">Satu akun untuk HP dan web.</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/90">
            Masuk sebagai Petani, Penyuluh, Mitra Usaha, atau Admin untuk melanjutkan aktivitas di platform.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <Suspense fallback={<div className="h-80 w-full max-w-sm animate-pulse rounded-2xl bg-neutral-100" />}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}