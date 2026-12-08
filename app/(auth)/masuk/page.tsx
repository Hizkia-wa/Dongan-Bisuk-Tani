<<<<<<< Updated upstream
import type { Metadata } from "next";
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
            Masuk untuk melanjutkan laporan, memantau kasus, dan membaca peringatan dari sekitar kebunmu.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <LoginForm />
      </section>
    </main>
=======
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  ShieldCheck,
  Smartphone,
  Lock,
  Check,
  MessageSquare,
  Store,
  Settings,
  Eye,
  EyeOff,
} from "lucide-react";

type LoginTab = "petani" | "mitra";

export default function MasukPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>("petani");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [smsMode, setSmsMode] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "mitra") {
      router.push("/mitra");
    } else {
      router.push("/petani/beranda");
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white grid grid-cols-1 lg:grid-cols-12 p-4 sm:p-5 gap-6">
      {/* =====================================================================
          LEFT COLUMN: VISUAL BRAND CARD
      ===================================================================== */}
      <div className="lg:col-span-5 xl:col-span-5 relative rounded-[28px] bg-[#6E9818] overflow-hidden flex flex-col justify-between min-h-[340px] lg:min-h-full">
        {/* Background Farmer Harvest Photo */}
        <img
          src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1000&q=80"
          alt="Petani membawa hasil panen cabai dan tomat segar"
          className="absolute inset-0 w-full h-full object-cover object-bottom"
        />

        {/* Smooth Olive Green Top Gradient Overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, #6E9818 0%, #6E9818 36%, rgba(110, 152, 24, 0.82) 52%, rgba(110, 152, 24, 0.15) 75%, rgba(0, 0, 0, 0.25) 100%)",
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
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-normal tracking-tight leading-[1.15] text-white">
              Satu akun untuk HP dan web.
            </h1>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/90">
              Masuk untuk melanjutkan laporan, memantau kasus, dan membaca
              peringatan dari sekitar kebunmu.
            </p>
          </div>
        </div>

        {/* Bottom Spacer so Basket Image Stays Visible */}
        <div className="relative z-10 h-44 sm:h-64 lg:h-72 pointer-events-none" />
      </div>

      {/* =====================================================================
          RIGHT COLUMN: LOGIN FORM
      ===================================================================== */}
      <div className="lg:col-span-7 xl:col-span-7 flex items-center justify-center py-6 px-2 sm:px-8">
        <div className="w-full max-w-[420px]">
          {/* Heading */}
          <div>
            <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18]">
              Selamat datang kembali
            </h2>
            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1.5">
              Masuk dengan nomor HP atau email yang terdaftar.
            </p>
          </div>

          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-2 bg-[#F3F4F1] p-1 rounded-xl mt-6">
            <button
              type="button"
              onClick={() => setActiveTab("petani")}
              className={`py-2.5 rounded-lg text-xs sm:text-[13px] transition cursor-pointer ${
                activeTab === "petani"
                  ? "bg-white text-[#1A1D18] font-semibold shadow-xs"
                  : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
              }`}
            >
              Petani &amp; Penyuluh
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("mitra")}
              className={`py-2.5 rounded-lg text-xs sm:text-[13px] transition cursor-pointer ${
                activeTab === "mitra"
                  ? "bg-white text-[#1A1D18] font-semibold shadow-xs"
                  : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
              }`}
            >
              Mitra Usaha
            </button>
          </div>

          {/* Role Contextual Helper */}
          <div className="flex items-start gap-2.5 mt-3.5 text-xs text-[#636B5D] leading-relaxed">
            {activeTab === "petani" ? (
              <>
                <ShieldCheck
                  className="w-4 h-4 text-[#1A1D18] shrink-0 mt-0.5"
                  strokeWidth={1.9}
                />
                <p>
                  Penyuluh memakai akun petani. Statusnya didapat dari rating
                  jawaban di komunitas.
                </p>
              </>
            ) : (
              <>
                <Store
                  className="w-4 h-4 text-[#1A1D18] shrink-0 mt-0.5"
                  strokeWidth={1.9}
                />
                <p>
                  Akun mitra usaha digunakan untuk mengelola produk toko dan
                  pengajuan promosi berlabel sponsor.
                </p>
              </>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Nomor HP atau email */}
            <div>
              <label
                htmlFor="identifier"
                className="block text-xs font-medium text-[#1A1D18] mb-1.5"
              >
                Nomor HP atau email
              </label>
              <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                <Smartphone className="w-4 h-4 text-[#9BA395] shrink-0" />
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Contoh: 0812 3456 7890"
                  className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
                />
              </div>
            </div>

            {/* Kata sandi / Kode SMS */}
            {!smsMode ? (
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
              </div>
            ) : (
              <div>
                <label
                  htmlFor="otp"
                  className="block text-xs font-medium text-[#1A1D18] mb-1.5"
                >
                  Kode verifikasi SMS (6 digit)
                </label>
                <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F7F5] border border-transparent focus-within:border-[#82B21D] focus-within:bg-white px-3.5 py-3 transition">
                  <MessageSquare className="w-4 h-4 text-[#9BA395] shrink-0" />
                  <input
                    id="otp"
                    type="text"
                    maxLength={6}
                    placeholder="Masukkan 6 digit kode OTP"
                    className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none tracking-widest"
                  />
                </div>
              </div>
            )}

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <button
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className="inline-flex items-center gap-2 text-[#1A1D18] font-medium cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center transition ${
                    rememberMe
                      ? "bg-[#82B21D] text-white"
                      : "border border-[#CFD5C8] bg-white"
                  }`}
                >
                  {rememberMe && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
                <span>Ingat saya di perangkat ini</span>
              </button>

              <Link
                href="/masuk"
                onClick={(e) => {
                  e.preventDefault();
                  setSmsMode(true);
                }}
                className="text-[#5E7D16] hover:underline font-medium"
              >
                Lupa kata sandi?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-xs transition cursor-pointer mt-2"
            >
              Masuk
            </button>

            {/* SMS Login Toggle Button */}
            <button
              type="button"
              onClick={() => setSmsMode(!smsMode)}
              className="w-full py-3 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-[#1A1D18] text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#1A1D18]" />
              <span>
                {smsMode
                  ? "Masuk dengan kata sandi"
                  : "Masuk dengan kode SMS"}
              </span>
            </button>
          </form>

          {/* Register Link */}
          <p className="text-center text-xs text-[#636B5D] mt-5">
            Belum punya akun?{" "}
            <Link
              href="/daftar"
              className="text-[#5E7D16] font-semibold hover:underline"
            >
              Daftar
            </Link>
          </p>

          {/* Prototype Quick Role Switcher */}
          <div className="mt-6 rounded-2xl bg-[#F4F5F2] p-4">
            <p className="text-[11px] text-[#636B5D] mb-2.5">
              Coba alur peran lain (demo prototipe)
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/penyuluh"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-medium text-[#1A1D18] shadow-2xs transition"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#5C6457]" />
                <span>Petani & Penyuluh</span>
              </Link>

              <Link
                href="/mitra"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-medium text-[#1A1D18] shadow-2xs transition"
              >
                <Store className="w-3.5 h-3.5 text-[#5C6457]" />
                <span>Mitra Usaha</span>
              </Link>

              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-medium text-[#1A1D18] shadow-2xs transition"
              >
                <Settings className="w-3.5 h-3.5 text-[#5C6457]" />
                <span>Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
>>>>>>> Stashed changes
  );
}