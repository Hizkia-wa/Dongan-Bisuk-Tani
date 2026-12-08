<<<<<<< Updated upstream
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Image from "next/image";
import { Sprout } from "lucide-react";
import RegisterForm from "@/features/auth/components/RegisterForm";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Daftar | Dongan Bisuk Tani" };

export default function DaftarPage() {
  return (
    <main className={`${inter.className} grid min-h-screen bg-white text-neutral-900 lg:grid-cols-[44%_1fr]`}>
      <section className="relative m-2 hidden overflow-hidden rounded-3xl bg-[#759c1f] text-white lg:block">
        <div className="absolute inset-x-0 bottom-0 h-3/5">
          <Image src="/images/daftar-kebun.jpg" alt="Kebun cabai dan kubis dengan latar gunung" fill priority sizes="44vw" className="object-cover" />
          <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#759c1f] to-transparent" />
        </div>
        <div className="relative p-8">
          <div className="flex items-center gap-2 font-semibold">
            <span className="rounded-lg bg-white p-1.5 text-[#759c1f]"><Sprout size={18} /></span>
            Dongan Bisuk Tani
          </div>
          <h2 className="mt-14 max-w-sm text-4xl font-light leading-tight">Mulai dampingi kebunmu.</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/90">
            Daftar cukup dengan nomor HP. Data kebun diatur setelah verifikasi.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <RegisterForm />
      </section>
    </main>
=======
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  User,
  Smartphone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";

export default function DaftarPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/pengaturan-awal");
  };

  return (
    <div className="min-h-screen bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white grid grid-cols-1 lg:grid-cols-12 p-4 sm:p-5 gap-6">
      {/* =====================================================================
          LEFT COLUMN: VISUAL BRAND CARD
      ===================================================================== */}
      <div className="lg:col-span-5 xl:col-span-5 relative rounded-[28px] bg-[#6E9818] overflow-hidden flex flex-col justify-between min-h-[340px] lg:min-h-full">
        {/* Background Highland Farm Photo (Ganti dengan "/images/daftar-kebun.jpg" jika aset lokal siap) */}
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80"
          alt="Lahan pertanian cabai dan kubis di dataran tinggi"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />

        {/* Smooth Olive Green Top Gradient Overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, #6E9818 0%, #6E9818 35%, rgba(110, 152, 24, 0.85) 52%, rgba(110, 152, 24, 0.15) 75%, rgba(0, 0, 0, 0.2) 100%)",
          }}
        />

        {/* Top Brand & Copywriting */}
        <div className="relative z-10 p-7 sm:p-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F4F7EE] flex items-center justify-center shadow-xs">
              <Sprout className="w-5 h-5 text-[#2D4F1E]" strokeWidth={2.2} />
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-white">
              Dongan Bisuk Tani
            </span>
          </Link>

          <div className="mt-10 sm:mt-14 max-w-sm space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight leading-[1.15] text-white">
              Mulai dampingi kebunmu.
            </h1>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/90">
              Daftar cukup dengan nomor HP. Data kebun diatur setelah
              verifikasi.
            </p>
          </div>
        </div>

        {/* Bottom Spacer so Field Image Stays Visible */}
        <div className="relative z-10 h-44 sm:h-64 lg:h-72 pointer-events-none" />
      </div>

      {/* =====================================================================
          RIGHT COLUMN: REGISTRATION FORM
      ===================================================================== */}
      <div className="lg:col-span-7 xl:col-span-7 flex items-center justify-center py-6 px-2 sm:px-8">
        <div className="w-full max-w-[440px]">
          {/* Heading */}
          <div>
            <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18]">
              Buat akun petani
            </h2>
            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1.5">
              Lokasi kebun diatur di langkah berikutnya.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Nama lengkap */}
            <div>
              <label
                htmlFor="fullName"
                className="block text-xs font-medium text-[#1A1D18] mb-1.5"
              >
                Nama lengkap
              </label>
              <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                <User className="w-4 h-4 text-[#9BA395] shrink-0" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama sesuai KTP"
                  className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
                />
              </div>
            </div>

            {/* Nomor HP & Email (opsional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-medium text-[#1A1D18] mb-1.5"
                >
                  Nomor HP
                </label>
                <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                  <Smartphone className="w-4 h-4 text-[#9BA395] shrink-0" />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812 3456 7890"
                    className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-[#1A1D18] mb-1.5"
                >
                  Email (opsional)
                </label>
                <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                  <Mail className="w-4 h-4 text-[#9BA395] shrink-0" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Kata sandi */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[#1A1D18] mb-1.5"
              >
                Kata sandi
              </label>
              <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                <Lock className="w-4 h-4 text-[#9BA395] shrink-0" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Tampilkan kata sandi"
                  className="text-[#9BA395] hover:text-[#5C6457] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-[#7A8274] mt-2">
                Gunakan minimal 8 karakter, gabungan huruf dan angka.
              </p>
            </div>

            {/* Terms & Privacy Checkbox */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setAgreed(!agreed)}
                className="flex items-start gap-2.5 text-left cursor-pointer group"
              >
                <span
                  className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 transition ${
                    agreed
                      ? "bg-[#82B21D] text-white"
                      : "border border-[#D5DBD0] bg-white group-hover:border-[#82B21D]"
                  }`}
                >
                  {agreed && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
                <span className="text-xs text-[#353B31] leading-relaxed">
                  Saya menyetujui Ketentuan Layanan dan Kebijakan Privasi Dongan
                  Bisuk Tani.
                </span>
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-xs transition cursor-pointer mt-2"
            >
              Daftar
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-xs text-[#636B5D] mt-5">
            Sudah punya akun?{" "}
            <Link
              href="/masuk"
              className="text-[#5E7D16] font-semibold hover:underline"
            >
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
>>>>>>> Stashed changes
  );
}