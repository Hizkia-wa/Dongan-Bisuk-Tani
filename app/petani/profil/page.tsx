"use client";

import React, { useState } from "react";
import Link from "next/link";
import NotifikasiPopover from "@/components/shared/NotifikasiPopover";
import AturPeringatanModal from "@/components/radar/AturPeringatanModal";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  HelpCircle,
  LogOut,
  Pencil,
  Plus,
  Settings,
  Star,
  X,
} from "lucide-react";

interface LahanItem {
  id: string;
  block: string;
  crop: string;
  meta: string;
  statusType: "waiting" | "verified";
  statusLabel: string;
  image: string;
}

const initialLahans: LahanItem[] = [
  {
    id: "lahan-1",
    block: "Blok A",
    crop: "Cabai merah",
    meta: "0,3 ha · Berbuah · tanam 12 Agu 2026",
    statusType: "waiting",
    statusLabel: "1 kasus menunggu tinjauan",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "lahan-2",
    block: "Blok B",
    crop: "Tomat",
    meta: "0,2 ha · Berbuah · tanam 3 Sep 2026",
    statusType: "verified",
    statusLabel: "1 kasus ditinjau",
    image:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80",
  },
];

interface ProfileInfo {
  name: string;
  location: string;
  phone: string;
  email: string;
}

const DEFAULT_PROFILE: ProfileInfo = {
  name: "Febri Silaen",
  location: "Kec. Berastagi, Kab. Karo",
  phone: "0812 6543 2109",
  email: "febri.silaen@email.com",
};

const PROFILE_STORAGE_KEY = "dbt_petani_profile";

export default function PetaniProfilPage() {
  const [profile, setProfile] = useState<ProfileInfo>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (raw) return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<ProfileInfo>) };
      } catch {
        // Abaikan error storage
      }
    }
    return DEFAULT_PROFILE;
  });
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [draftProfile, setDraftProfile] = useState<ProfileInfo>(profile);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  const [lahans, setLahans] = useState<LahanItem[]>(initialLahans);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsToast, setSettingsToast] = useState(false);
  const [language, setLanguage] = useState<"Indonesia" | "Bahasa Karo">(
    "Indonesia"
  );

  // Modal Tambah Lahan
  const [isAddLahanOpen, setIsAddLahanOpen] = useState(false);
  const [newBlock, setNewBlock] = useState("");
  const [newCrop, setNewCrop] = useState("Cabai merah");
  const [newArea, setNewArea] = useState("0,2 ha");

  const handleAddLahan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlock.trim()) return;

    const created: LahanItem = {
      id: `lahan-${Date.now()}`,
      block: newBlock.trim(),
      crop: newCrop,
      meta: `${newArea.trim() || "0,2 ha"} · Vegetatif · tanam hari ini`,
      statusType: "verified",
      statusLabel: "Belum ada kasus aktif",
      image:
        "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=600&q=80",
    };

    setLahans([...lahans, created]);
    setNewBlock("");
    setIsAddLahanOpen(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftProfile.name.trim()) return;
    const updated: ProfileInfo = {
      name: draftProfile.name.trim(),
      location: draftProfile.location.trim() || DEFAULT_PROFILE.location,
      phone: draftProfile.phone.trim() || DEFAULT_PROFILE.phone,
      email: draftProfile.email.trim() || DEFAULT_PROFILE.email,
    };
    setProfile(updated);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Abaikan error storage
      }
    }
    setIsEditProfileOpen(false);
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 3000);
  };

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Profil
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Data akun dan lahan yang dipakai di aplikasi HP maupun web.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="relative">
            <NotifikasiPopover />
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Pengaturan</span>
          </button>
        </div>
      </div>

      {(settingsToast || profileSavedToast) && (
        <p className="mt-3 text-xs font-semibold text-[#4A6B11]">
          {profileSavedToast
            ? "Informasi profil pribadi berhasil diperbarui."
            : "Pengaturan peringatan dan notifikasi berhasil disimpan."}
        </p>
      )}

      {/* =====================================================================
          MAIN 2-COLUMN LAYOUT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* LEFT COLUMN (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Green Profile Card */}
          <div className="rounded-[24px] bg-[#648519] text-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="w-14 h-14 rounded-full bg-[#EEF4E4] text-[#35530E] text-base font-bold flex items-center justify-center">
                {initials || "FS"}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftProfile(profile);
                  setIsEditProfileOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold transition cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit profil</span>
              </button>
            </div>

            <h2 className="text-xl font-bold tracking-tight mt-4">
              {profile.name}
            </h2>
            <p className="text-xs text-white/85 mt-1">
              Petani · {profile.location}
            </p>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1A1D18] text-[11px] font-semibold mt-3.5">
              <Check className="w-3.5 h-3.5 text-[#5E7D16]" strokeWidth={2.5} />
              <span>Akun terverifikasi</span>
            </div>

            {/* 3 Stats */}
            <div className="grid grid-cols-3 gap-2.5 mt-5">
              <div className="rounded-2xl bg-white/12 p-3">
                <p className="text-lg font-bold leading-none">8</p>
                <p className="text-[11px] text-white/80 mt-1.5 leading-tight">
                  Kasus
                </p>
              </div>
              <div className="rounded-2xl bg-white/12 p-3">
                <p className="text-lg font-bold leading-none">5</p>
                <p className="text-[11px] text-white/80 mt-1.5 leading-tight">
                  Jawaban membantu
                </p>
              </div>
              <div className="rounded-2xl bg-white/12 p-3">
                <p className="text-lg font-bold leading-none">
                  {lahans.length}
                </p>
                <p className="text-[11px] text-white/80 mt-1.5 leading-tight">
                  Lahan
                </p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="mt-5 pt-4 border-t border-white/15 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/75">Nomor HP</span>
                <span className="font-semibold">{profile.phone}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/75">Email</span>
                <span className="font-semibold truncate">
                  {profile.email}
                </span>
              </div>
            </div>
          </div>

          {/* Card: Jalur menjadi Penyuluh */}
          <Link
            href="/petani/jalur-penyuluh"
            className="block rounded-2xl bg-white border border-[#E6EAE2] hover:border-[#D4DEC6] p-5 transition group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FEF6E7] text-[#D97706] flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] group-hover:text-[#5E7D16] transition-colors">
                    Jalur menjadi Penyuluh
                  </p>
                  <p className="text-[11px] text-[#7A8274] mt-0.5 leading-snug">
                    Rating jawabanmu 4,6 dari 18 penilaian petani
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9BA395] shrink-0 mt-1" />
            </div>

            {/* 5-segment progress */}
            <div className="grid grid-cols-5 gap-1.5 mt-4">
              <span className="h-1.5 rounded-full bg-[#82B21D]" />
              <span className="h-1.5 rounded-full bg-[#82B21D]" />
              <span className="h-1.5 rounded-full bg-[#82B21D]" />
              <span className="h-1.5 rounded-full bg-[#ECEFEA]" />
              <span className="h-1.5 rounded-full bg-[#ECEFEA]" />
            </div>

            <p className="text-[11px] text-[#636B5D] mt-3 leading-relaxed">
              3 dari 5 syarat terpenuhi. Dua lagi untuk menjadi Penyuluh
              Komunitas.
            </p>
          </Link>
        </div>

        {/* RIGHT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Lahan saya */}
          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold text-[#1A1D18]">
                Lahan saya
              </h2>

              <button
                type="button"
                onClick={() => setIsAddLahanOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4E4] hover:bg-[#E2ECD0] text-[#4A6B11] text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah lahan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3.5">
              {lahans.map((lahan) => (
                <div
                  key={lahan.id}
                  className="rounded-2xl bg-white border border-[#E6EAE2] overflow-hidden"
                >
                  <div className="h-36 bg-[#EEF4E4] overflow-hidden">
                    <img
                      src={lahan.image}
                      alt={`${lahan.block} · ${lahan.crop}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#1A1D18]">
                          {lahan.block} · {lahan.crop}
                        </h3>
                        <p className="text-[11px] text-[#7A8274] mt-1">
                          {lahan.meta}
                        </p>
                      </div>

                      <Link
                        href="/petani/kasus"
                        aria-label={`Lihat kasus ${lahan.block}`}
                        className="p-1.5 rounded-lg text-[#7A8274] hover:text-[#1A1D18] hover:bg-[#F5F6F3] transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="mt-3">
                      {lahan.statusType === "waiting" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                          <Clock className="w-3 h-3" />
                          <span>{lahan.statusLabel}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{lahan.statusLabel}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Menu List Card */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] divide-y divide-[#F1F3EE]">
            <Link
              href="/petani/kasus"
              className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAFBF9] transition first:rounded-t-2xl"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Kasus saya
                  </p>
                  <p className="text-[11px] text-[#7A8274] mt-0.5">
                    3 aktif, 5 selesai
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9BA395]" />
            </Link>

            <button
              type="button"
              onClick={() =>
                setLanguage((prev) =>
                  prev === "Indonesia" ? "Bahasa Karo" : "Indonesia"
                )
              }
              className="w-full flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAFBF9] transition text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Bahasa
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#7A8274]">
                <span>{language}</span>
                <ChevronRight className="w-4 h-4 text-[#9BA395]" />
              </div>
            </button>

            <Link
              href="/panduan"
              className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FAFBF9] transition"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Bantuan &amp; kebijakan privasi
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9BA395]" />
            </Link>

            <Link
              href="/masuk"
              className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#FEF2F2]/60 transition last:rounded-b-2xl"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FEECEC] text-[#DC2626] flex items-center justify-center shrink-0">
                  <LogOut className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#DC2626]">
                  Keluar
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9BA395]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Modal Tambah Lahan */}
      {isAddLahanOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAddLahanOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1A1D18]">
                Tambah lahan baru
              </h2>
              <button
                type="button"
                onClick={() => setIsAddLahanOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLahan} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Nama blok / lahan
                </label>
                <input
                  type="text"
                  required
                  value={newBlock}
                  onChange={(e) => setNewBlock(e.target.value)}
                  placeholder="Contoh: Blok C"
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                    Komoditas
                  </label>
                  <select
                    value={newCrop}
                    onChange={(e) => setNewCrop(e.target.value)}
                    className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                  >
                    <option value="Cabai merah">Cabai merah</option>
                    <option value="Tomat">Tomat</option>
                    <option value="Bawang merah">Bawang merah</option>
                    <option value="Kentang">Kentang</option>
                    <option value="Kubis">Kubis</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                    Luas lahan
                  </label>
                  <input
                    type="text"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    placeholder="0,2 ha"
                    className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold transition cursor-pointer"
              >
                Simpan lahan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Profil */}
      {isEditProfileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsEditProfileOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1A1D18]">
                Perbarui informasi profil
              </h2>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Nama lengkap
                </label>
                <input
                  type="text"
                  required
                  value={draftProfile.name}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Lokasi kebun / kecamatan
                </label>
                <input
                  type="text"
                  required
                  value={draftProfile.location}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      location: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Nomor HP
                </label>
                <input
                  type="text"
                  required
                  value={draftProfile.phone}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={draftProfile.email}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E6EAE2] text-xs font-semibold text-[#1A1D18] hover:bg-gray-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Simpan profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pengaturan */}
      <AturPeringatanModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={() => {
          setIsSettingsOpen(false);
          setSettingsToast(true);
          setTimeout(() => setSettingsToast(false), 3000);
        }}
      />
    </main>
  );
}
