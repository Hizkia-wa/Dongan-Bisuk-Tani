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

const REGISTER_ROLES = [
  {
    id: "petani",
    label: "Petani",
    demoNama: "Pak Budi Baru",
    demoHp: "0812 8899 1122",
    demoEmail: "petanibaru@dongan.test",
  },
  {
    id: "mitra",
    label: "Mitra Usaha",
    demoNama: "UD Tani Maju",
    demoHp: "0812 8899 2233",
    demoEmail: "mitrabaru@dongan.test",
  },
  {
    id: "admin",
    label: "Admin",
    demoNama: "Admin Baru",
    demoHp: "0812 8899 3344",
    demoEmail: "adminbaru@dongan.test",
  },
] as const;

type RegisterRoleId = (typeof REGISTER_ROLES)[number]["id"];

export default function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<RegisterRoleId>("petani");
  const [nama, setNama] = useState("");
  const [hp, setHp] = useState("");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const activeRole = REGISTER_ROLES.find((r) => r.id === role) ?? REGISTER_ROLES[0];

  function fillDemoAccount(targetRole = activeRole) {
    setRole(targetRole.id);
    setNama(targetRole.demoNama);
    setHp(targetRole.demoHp);
    setEmail(targetRole.demoEmail);
    setSandi("Password123");
    setSetuju(true);
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          hp,
          email,
          sandi,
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

  const heading =
    role === "mitra"
      ? "Buat akun mitra usaha"
      : role === "admin"
        ? "Buat akun admin"
        : "Buat akun petani";

  const subtitle =
    role === "mitra"
      ? "Kelola toko, produk, promosi, dan pemesanan petani."
      : role === "admin"
        ? "Kelola pengguna, moderasi promosi, dan laporan komunitas."
        : "Lokasi kebun diatur di langkah berikutnya.";

  const nameLabel =
    role === "mitra"
      ? "Nama toko / mitra"
      : role === "admin"
        ? "Nama admin"
        : "Nama lengkap";

  const namePlaceholder =
    role === "mitra"
      ? "Contoh: Toko Tani Sejahtera"
      : role === "admin"
        ? "Contoh: Admin Platform"
        : "Nama sesuai KTP";

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold">{heading}</h1>
      <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>

      <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1 text-xs font-medium">
        {REGISTER_ROLES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setRole(item.id)}
            className={`rounded-lg py-2 transition cursor-pointer ${
              role === item.id ? "bg-white font-semibold shadow-sm" : "text-neutral-500"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Helper Akun Demo */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-3 py-2 text-[11px] text-[#353B31]">
        <div className="min-w-0">
          <p className="font-semibold text-[#4E7A14]">
            Akun demo {activeRole.label}:
          </p>
          <p className="truncate text-[#5C6457]">
            {activeRole.demoEmail} · Sandi: Password123
          </p>
        </div>
        <button
          type="button"
          onClick={() => fillDemoAccount(activeRole)}
          className="inline-flex shrink-0 items-center rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#4E7A14] shadow-2xs transition hover:bg-[#EEF4E4] cursor-pointer"
        >
          <span>Isi demo</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field
          label={nameLabel}
          Icon={User}
          name="nama"
          required
          autoComplete="name"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder={namePlaceholder}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Nomor HP"
            Icon={Smartphone}
            name="hp"
            type="tel"
            required
            autoComplete="tel"
            value={hp}
            onChange={(e) => setHp(e.target.value)}
            placeholder="0812 3456 7890"
          />
          <Field
            label="Email (opsional)"
            Icon={Mail}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />
        </div>
        <Field
          label="Kata sandi"
          Icon={Lock}
          name="sandi"
          type="password"
          required
          minLength={8}
          pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
          title="Minimal 8 karakter, gabungan huruf dan angka"
          autoComplete="new-password"
          value={sandi}
          onChange={(e) => setSandi(e.target.value)}
          placeholder="Minimal 8 karakter"
        />
        <p className="text-xs text-neutral-500">Gunakan minimal 8 karakter, gabungan huruf dan angka.</p>

        <label className="flex items-start gap-2 text-xs text-neutral-600">
          <input
            type="checkbox"
            name="setuju"
            required
            checked={setuju}
            onChange={(e) => setSetuju(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#93bf24]"
          />
          Saya menyetujui Ketentuan Layanan dan Kebijakan Privasi Dongan Bisuk Tani.
        </label>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#93bf24] py-3 text-sm font-semibold text-white hover:bg-[#82aa1e] disabled:opacity-60 cursor-pointer">
          {loading ? "Memproses..." : `Daftar sebagai ${activeRole.label}`}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-neutral-500">
        Sudah punya akun?{" "}
        <Link
          href={role === "admin" ? "/masuk?role=admin" : "/masuk"}
          className="font-semibold text-[#5f8015]"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
