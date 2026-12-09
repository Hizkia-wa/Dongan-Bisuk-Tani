"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Lock, MessageSquare, Smartphone } from "lucide-react";

const roles = [
  { id: "petani", label: "Petani" },
  { id: "penyuluh", label: "Penyuluh / Ahli" },
  { id: "mitra", label: "Mitra Usaha" },
] as const;

const field = "mt-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-neutral-400 focus-within:border-[#93bf24]";
const input = "w-full bg-transparent py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400";

export default function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<(typeof roles)[number]>(roles[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
          identitas: form.get("identitas"),
          sandi: form.get("sandi"),
          ingat: form.get("ingat") === "on",
          peran: role.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal masuk. Coba lagi.");
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      // hanya izinkan redirect ke path internal
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : data.redirectTo);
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
      <p className="mt-1 text-sm text-neutral-500">Masuk dengan nomor HP atau email yang terdaftar.</p>

      <div className="mt-5 grid grid-cols-3 rounded-xl bg-neutral-100 p-1 text-xs font-medium">
        {roles.map((r) => (
          <button key={r.id} type="button" aria-pressed={role.id === r.id} onClick={() => setRole(r)}
            className={`rounded-lg py-2 ${role.id === r.id ? "bg-white shadow-sm" : "text-neutral-500"}`}>
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className="block text-xs text-neutral-600">
          Nomor HP atau email
          <span className={field}>
            <Smartphone size={16} />
            <input name="identitas" required autoComplete="username" placeholder="Contoh: 0812 3456 7890" className={input} />
          </span>
        </label>
        <label className="block text-xs text-neutral-600">
          Kata sandi
          <span className={field}>
            <Lock size={16} />
            <input name="sandi" type="password" required minLength={8} autoComplete="current-password" placeholder="Minimal 8 karakter" className={input} />
          </span>
        </label>

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="ingat" defaultChecked className="size-4 accent-[#93bf24]" />
            Ingat saya di perangkat ini
          </label>
          <Link href="/lupa-sandi" className="font-medium text-[#5f8015]">Lupa kata sandi?</Link>
        </div>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#93bf24] py-3 text-sm font-semibold text-white hover:bg-[#82aa1e] disabled:opacity-60">
          {loading ? "Memproses..." : "Masuk"}
        </button>
        <button type="button" className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 py-3 text-sm font-semibold hover:bg-neutral-50">
          <MessageSquare size={16} /> Masuk dengan kode SMS
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-neutral-500">
        Belum punya akun? <Link href="/daftar" className="font-semibold text-[#5f8015]">Daftar</Link>
      </p>
    </div>
  );
}