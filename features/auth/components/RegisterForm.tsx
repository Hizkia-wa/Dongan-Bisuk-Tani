"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, InputHTMLAttributes, useState } from "react";
import { Lock, LucideIcon, Mail, Smartphone, User } from "lucide-react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; Icon: LucideIcon };

function Field({ label, Icon, ...props }: FieldProps) {
  return (
    <label className="block text-xs text-neutral-600">
      {label}
      <span className="mt-2 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-neutral-400 focus-within:border-[#93bf24]">
        <Icon size={16} className="shrink-0" />
        <input {...props} className="w-full min-w-0 bg-transparent py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400" />
      </span>
    </label>
  );
}

export default function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<"petani" | "mitra">("petani");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.get("nama"),
          hp: form.get("hp"),
          email: form.get("email"),
          sandi: form.get("sandi"),
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal mendaftar. Coba lagi.");
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold">
        {role === "mitra" ? "Buat akun mitra usaha" : "Buat akun petani"}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        {role === "mitra"
          ? "Kelola toko, produk, promosi, dan pemesanan petani."
          : "Lokasi kebun diatur di langkah berikutnya."}
      </p>

      <div className="mt-5 grid grid-cols-2 rounded-xl bg-neutral-100 p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => setRole("petani")}
          className={`rounded-lg py-2 transition cursor-pointer ${
            role === "petani" ? "bg-white font-semibold shadow-sm" : "text-neutral-500"
          }`}
        >
          Petani
        </button>
        <button
          type="button"
          onClick={() => setRole("mitra")}
          className={`rounded-lg py-2 transition cursor-pointer ${
            role === "mitra" ? "bg-white font-semibold shadow-sm" : "text-neutral-500"
          }`}
        >
          Mitra Usaha
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field
          label={role === "mitra" ? "Nama toko / mitra" : "Nama lengkap"}
          Icon={User}
          name="nama"
          required
          autoComplete="name"
          placeholder={role === "mitra" ? "Contoh: Toko Tani Sejahtera" : "Nama sesuai KTP"}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nomor HP" Icon={Smartphone} name="hp" type="tel" required autoComplete="tel" placeholder="0812 3456 7890" />
          <Field label="Email (opsional)" Icon={Mail} name="email" type="email" autoComplete="email" placeholder="nama@email.com" />
        </div>
        <Field label="Kata sandi" Icon={Lock} name="sandi" type="password" required minLength={8}
          pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}" title="Minimal 8 karakter, gabungan huruf dan angka"
          autoComplete="new-password" placeholder="Minimal 8 karakter" />
        <p className="text-xs text-neutral-500">Gunakan minimal 8 karakter, gabungan huruf dan angka.</p>

        <label className="flex items-start gap-2 text-xs text-neutral-600">
          <input type="checkbox" name="setuju" required className="mt-0.5 size-4 shrink-0 accent-[#93bf24]" />
          Saya menyetujui Ketentuan Layanan dan Kebijakan Privasi Dongan Bisuk Tani.
        </label>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#93bf24] py-3 text-sm font-semibold text-white hover:bg-[#82aa1e] disabled:opacity-60 cursor-pointer">
          {loading ? "Memproses..." : "Daftar"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-neutral-500">
        Sudah punya akun? <Link href="/masuk" className="font-semibold text-[#5f8015]">Masuk</Link>
      </p>
    </div>
  );
}