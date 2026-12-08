"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, InputHTMLAttributes } from "react";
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

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: kirim data ke backend dan verifikasi nomor HP. Saat ini hanya demo.
    router.push("/pengaturan-awal");
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold">Buat akun petani</h1>
      <p className="mt-1 text-sm text-neutral-500">Lokasi kebun diatur di langkah berikutnya.</p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Nama lengkap" Icon={User} name="nama" required autoComplete="name" placeholder="Nama sesuai KTP" />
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

        <button type="submit" className="w-full rounded-xl bg-[#93bf24] py-3 text-sm font-semibold text-white hover:bg-[#82aa1e]">
          Daftar
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-neutral-500">
        Sudah punya akun? <Link href="/masuk" className="font-semibold text-[#5f8015]">Masuk</Link>
      </p>
    </div>
  );
}