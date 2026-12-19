"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const field =
  "mt-2 flex items-center gap-2 rounded-xl border border-[#E2E8D8] bg-[#FAFAF8] px-3.5 text-[#7A8274] focus-within:border-[#82B21D] focus-within:bg-white";
const input =
  "w-full bg-transparent py-3 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397]";

export default function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const [identitas, setIdentitas] = useState("");
  const [sandi, setSandi] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function fillDemoAdmin() {
    setIdentitas("admin@dongan.test");
    setSandi("Password123");
    setError("");
  }

  async function submitLogin(
    targetIdentitas: string,
    targetSandi: string,
    remember: boolean,
  ) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identitas: targetIdentitas,
          sandi: targetSandi,
          ingat: remember,
          peran: "admin",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk sebagai Admin.");
        return;
      }
      if (data.user?.role !== "admin") {
        setError("Akun ini bukan akun Admin platform.");
        return;
      }
      const target =
        nextParam && nextParam.startsWith("/admin")
          ? nextParam
          : data.redirectTo || "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await submitLogin(identitas, sandi, form.get("ingat") === "on");
  }

  return (
    <div className="w-full max-w-sm">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4E4] px-3 py-1 text-xs font-semibold text-[#4E7A14]">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span>Panel Admin Platform</span>
      </div>

      <h1 className="mt-4 text-2xl font-bold text-[#1A1D18]">
        Masuk sebagai Admin
      </h1>
      <p className="mt-1 text-sm text-[#636B5D]">
        Akses manajemen pengguna, moderasi promosi, serta konten &amp; laporan
        komunitas.
      </p>

      {/* Akun Demo Admin */}
      <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[#DCE5CE] bg-[#F4F7EE] px-3.5 py-3 text-xs">
        <div className="min-w-0">
          <p className="font-bold text-[#4E7A14]">Akun Demo Admin</p>
          <p className="mt-0.5 truncate text-[11px] text-[#5C6457]">
            admin@dongan.test · Sandi: Password123
          </p>
        </div>
        <button
          type="button"
          onClick={fillDemoAdmin}
          className="inline-flex shrink-0 items-center rounded-xl bg-white px-3 py-1.5 text-[11px] font-semibold text-[#4E7A14] shadow-2xs transition hover:bg-[#EEF4E4] cursor-pointer"
        >
          <span>Isi demo</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className="block text-xs font-semibold text-[#353B31]">
          Email atau nomor HP Admin
          <span className={field}>
            <Smartphone size={16} />
            <input
              name="identitas"
              required
              autoComplete="username"
              value={identitas}
              onChange={(e) => setIdentitas(e.target.value)}
              placeholder="admin@dongan.test"
              className={input}
            />
          </span>
        </label>

        <label className="block text-xs font-semibold text-[#353B31]">
          Kata sandi
          <span className={field}>
            <Lock size={16} />
            <input
              name="sandi"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={sandi}
              onChange={(e) => setSandi(e.target.value)}
              placeholder="Minimal 8 karakter"
              className={input}
            />
          </span>
        </label>

        <label className="flex items-center gap-2 text-xs text-[#4A5246]">
          <input
            type="checkbox"
            name="ingat"
            defaultChecked
            className="size-4 accent-[#82B21D]"
          />
          Ingat sesi Admin di perangkat ini
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#82B21D] py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => void submitLogin("admin@dongan.test", "Password123", true)}
          className="w-full rounded-xl border border-[#DCE5CE] bg-white py-2.5 text-xs font-semibold text-[#4E7A14] transition hover:bg-[#F4F7EE] disabled:opacity-60 cursor-pointer"
        >
          Masuk Instan (Demo Admin)
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-[#F0F2EC] pt-4 text-xs">
        <Link
          href="/masuk"
          className="inline-flex items-center gap-1.5 font-semibold text-[#5E7D16] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Login Petani / Mitra</span>
        </Link>
        <Link href="/" className="text-[#636B5D] hover:text-[#1A1D18]">
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
