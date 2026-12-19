"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  Lock,
  MessageSquare,
  Settings,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";

const roles = [
  { id: "petani", label: "Petani & Penyuluh", demoEmail: "petani@dongan.test" },
  { id: "mitra", label: "Mitra Usaha", demoEmail: "mitra@dongan.test" },
  { id: "admin", label: "Admin", demoEmail: "admin@dongan.test" },
] as const;

type RoleTabId = (typeof roles)[number]["id"];

const field =
  "mt-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-neutral-400 focus-within:border-[#93bf24]";
const input =
  "w-full bg-transparent py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const nextParam = searchParams.get("next");

  const defaultRoleIndex =
    roleParam === "admin" || nextParam?.startsWith("/admin")
      ? 2
      : roleParam === "mitra" || nextParam?.startsWith("/mitra")
        ? 1
        : 0;

  const [selectedRoleId, setSelectedRoleId] = useState<RoleTabId>(
    roles[defaultRoleIndex].id,
  );
  const [identitas, setIdentitas] = useState("");
  const [sandi, setSandi] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const role = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

  function fillDemoAccount(targetRole: (typeof roles)[number]) {
    setSelectedRoleId(targetRole.id);
    setIdentitas(targetRole.demoEmail);
    setSandi("Password123");
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identitas,
          sandi,
          ingat: form.get("ingat") === "on",
          peran: role.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk. Coba lagi.");
        return;
      }
      // hanya izinkan redirect ke path internal
      router.push(
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : data.redirectTo,
      );
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickPrototypeLogin(
    targetMode: "penyuluh" | "mitra" | "admin",
  ) {
    setError("");
    setLoading(true);
    try {
      const email =
        targetMode === "penyuluh"
          ? "petani@dongan.test"
          : targetMode === "mitra"
            ? "mitra@dongan.test"
            : "admin@dongan.test";
      const peran = targetMode === "penyuluh" ? "petani" : targetMode;

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identitas: email,
          sandi: "Password123",
          ingat: true,
          peran,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk mode demo.");
        return;
      }
      if (targetMode === "penyuluh") {
        window.localStorage.setItem("dbt_penyuluh_verified", "true");
        window.dispatchEvent(new Event("dbt-penyuluh-change"));
        router.push("/petani/penyuluh");
      } else {
        router.push(data.redirectTo);
      }
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold">Selamat datang kembali</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Masuk dengan nomor HP atau email yang terdaftar.
      </p>

      <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1 text-xs font-medium">
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={role.id === r.id}
            onClick={() => setSelectedRoleId(r.id)}
            className={`rounded-lg px-1.5 py-2 transition cursor-pointer ${
              role.id === r.id
                ? "bg-white font-semibold shadow-sm"
                : "text-neutral-500"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {role.id === "petani" && (
        <div className="mt-3 flex items-start gap-2 text-[11px] text-[#5C6457]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E7A14]" />
          <p className="leading-snug">
            Penyuluh memakai akun petani. Statusnya didapat dari rating jawaban
            di komunitas.
          </p>
        </div>
      )}

      {/* Helper Akun Demo */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-3 py-2 text-[11px] text-[#353B31]">
        <div className="min-w-0">
          <p className="font-semibold text-[#4E7A14]">
            Akun demo {role.label}:
          </p>
          <p className="truncate text-[#5C6457]">
            {role.demoEmail} · Sandi: Password123
          </p>
        </div>
        <button
          type="button"
          onClick={() => fillDemoAccount(role)}
          className="inline-flex shrink-0 items-center rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#4E7A14] shadow-2xs transition hover:bg-[#EEF4E4] cursor-pointer"
        >
          <span>Isi demo</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <label className="block text-xs text-neutral-600">
          Nomor HP atau email
          <span className={field}>
            <Smartphone size={16} />
            <input
              name="identitas"
              required
              autoComplete="username"
              value={identitas}
              onChange={(e) => setIdentitas(e.target.value)}
              placeholder={`Contoh: ${role.demoEmail}`}
              className={input}
            />
          </span>
        </label>
        <label className="block text-xs text-neutral-600">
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="ingat"
              defaultChecked
              className="size-4 accent-[#93bf24]"
            />
            Ingat saya di perangkat ini
          </label>
          <Link href="/lupa-sandi" className="font-medium text-[#5f8015]">
            Lupa kata sandi?
          </Link>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#93bf24] py-3 text-sm font-semibold text-white hover:bg-[#82aa1e] disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Memproses..." : `Masuk sebagai ${role.label}`}
        </button>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 py-3 text-sm font-semibold hover:bg-neutral-50 cursor-pointer"
        >
          <MessageSquare size={16} /> Masuk dengan kode SMS
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-neutral-500">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-[#5f8015]">
          Daftar
        </Link>
        {" · "}
        <Link href="/masuk/admin" className="font-semibold text-[#5f8015]">
          Portal Admin
        </Link>
      </p>

      {/* Coba alur peran lain (demo prototipe) */}
      <div className="mt-5 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-3.5">
        <p className="text-[11px] font-medium text-neutral-500">
          Coba alur peran lain (demo prototipe)
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleQuickPrototypeLogin("penyuluh")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-800 hover:border-[#93bf24] transition cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#5f8015]" />
            <span>Mode penyuluh</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleQuickPrototypeLogin("mitra")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-800 hover:border-[#93bf24] transition cursor-pointer"
          >
            <Store className="h-3.5 w-3.5 text-[#5f8015]" />
            <span>Mitra Usaha</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleQuickPrototypeLogin("admin")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-800 hover:border-[#93bf24] transition cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5 text-[#5f8015]" />
            <span>Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
