"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotifikasiPopover from "@/components/shared/NotifikasiPopover";
import AjukanPertanyaanModal, {
  type NewQuestionPayload,
} from "@/components/komunitas/AjukanPertanyaanModal";
import {
  Search,
  Bell,
  Camera,
  TriangleAlert,
  ArrowRight,
  Thermometer,
  Droplets,
  CloudDrizzle,
  ScanLine,
  GitFork,
  MessageSquare,
  BookOpen,
  Clock,
  CheckCircle2,
  Pencil,
  ChevronRight,
} from "lucide-react";

const quickActions = [
  {
    title: "Smart Farming",
    desc: "Foto tanaman, dapat analisis awal AI",
    href: "/petani/lapor",
    icon: ScanLine,
    featured: true,
  },
  {
    title: "What If, Farmer?",
    desc: "Bandingkan pilihan tindakan",
    href: "/petani/lapor?mode=simulasi",
    icon: GitFork,
    featured: false,
  },
  {
    title: "Konsultasi",
    desc: "Tanya AI atau komunitas",
    href: "/petani/komunitas",
    icon: MessageSquare,
    featured: false,
  },
  {
    title: "Pengetahuan",
    desc: "Kasus nyata & jawaban terpilih",
    href: "/petani/pengetahuan",
    icon: BookOpen,
    featured: false,
  },
];

const myCases = [
  {
    id: "KS-2611-001",
    title: "Antraknosa cabai",
    meta: "Hari ini · Blok A",
    statusType: "waiting" as const,
    statusLabel: "Menunggu tinjauan",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2611-002",
    title: "Bercak daun tomat",
    meta: "2 hari lalu · Blok B",
    statusType: "verified" as const,
    statusLabel: "Ditinjau penyuluh",
    image:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2611-003",
    title: "Cabai layu sebagian",
    meta: "6 hari lalu · Blok A",
    statusType: "action_needed" as const,
    statusLabel: "Catat hasil penanganan",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=240&q=80",
  },
];

const communityHighlights = [
  {
    id: "post-1",
    title: "Panen cabai membaik setelah perbaiki drainase",
    author: "Kelompok Tani Maju · Karo",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "post-2",
    title: "Mulsa plastik untuk musim hujan",
    author: "Penyuluh Kec. Simpang Empat",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=240&q=80",
  },
];

export default function PetaniBerandaPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);

  const handleAskSubmit = async (payload: NewQuestionPayload) => {
    try {
      await fetch("/api/komunitas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Tetap arahkan ke komunitas jika gagal
    }
    router.push("/petani/komunitas");
  };

  const filteredCases = myCases.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#636B5D]">
            Selamat pagi, Febri · Rabu, 2 Des 2026
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18] mt-1">
            Apa kabar kebunmu hari ini?
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="flex items-center gap-2 rounded-full bg-white border border-[#E6EAE2] focus-within:border-[#82B21D] px-4 py-2 w-full sm:w-[250px] transition">
            <Search className="w-4 h-4 text-[#8C9486] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari gejala, tanaman, topik"
              className="w-full bg-transparent text-xs text-[#1A1D18] placeholder:text-[#8C9486] focus:outline-none"
            />
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <NotifikasiPopover />
          </div>

          {/* Primary CTA */}
          <Link
            href="/petani/lapor"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition"
          >
            <Camera className="w-4 h-4" />
            <span>Lapor masalah</span>
          </Link>
        </div>
      </div>

      {/* =====================================================================
          ROW 1: EARLY WARNING BANNER & WEATHER CARD
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-7">
        {/* Left: Olive Early Warning Banner (Seluruh Card & Teks Klik ke Crop Radar) */}
        <Link
          href="/petani/radar"
          className="lg:col-span-8 group rounded-[24px] bg-[#648519] hover:bg-[#597715] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden transition cursor-pointer"
        >
          <div className="space-y-3.5 max-w-md z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1A1D18] text-[11px] font-semibold">
              <TriangleAlert className="w-3.5 h-3.5 text-[#1A1D18]" />
              <span>Peringatan dini · 5 km dari kebunmu</span>
            </div>

            <h2 className="text-2xl sm:text-[26px] font-bold text-white leading-[1.2] tracking-tight">
              Antraknosa cabai meningkat di sekitarmu
            </h2>

            <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed">
              12 laporan dalam 7 hari terakhir di Berastagi dan Merdeka.
            </p>

            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white group-hover:underline">
                <span>Lihat di Crop Radar</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>

          {/* Circular Chili Photo */}
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-white/15 shrink-0 shadow-md">
            <img
              src="https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=500&q=80"
              alt="Gejala antraknosa pada buah cabai merah"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>

        {/* Right: Kebun Weather Card */}
        <div className="lg:col-span-4 rounded-[24px] bg-[#EEF4E4]/75 border border-[#E3ECD4] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#2C3128]">
              Cuaca kebun · Berastagi
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF6E7] border border-[#FDE68A] text-[#B45309] text-[10px] font-semibold shrink-0">
              <TriangleAlert className="w-3 h-3" />
              <span>Risiko jamur tinggi</span>
            </span>
          </div>

          <div className="space-y-3.5 mt-5">
            {/* Suhu */}
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <Thermometer className="w-4 h-4 text-[#5E7D16]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1A1D18] leading-tight">
                  22°C
                </p>
                <p className="text-[11px] text-[#636B5D]">Suhu rata-rata</p>
              </div>
            </div>

            {/* Kelembapan */}
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <Droplets className="w-4 h-4 text-[#5E7D16]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1A1D18] leading-tight">
                  88%
                </p>
                <p className="text-[11px] text-[#636B5D]">Kelembapan</p>
              </div>
            </div>

            {/* Prakiraan */}
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <CloudDrizzle className="w-4 h-4 text-[#5E7D16]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1A1D18] leading-tight">
                  Hujan ringan
                </p>
                <p className="text-[11px] text-[#636B5D]">Prakiraan 3 hari</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          ROW 2: MAU MELAKUKAN APA? (4 QUICK ACTION CARDS)
      ===================================================================== */}
      <section className="mt-8">
        <h2 className="text-[15px] font-bold text-[#1A1D18]">
          Mau melakukan apa?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-3.5">
          {quickActions.map((action) => {
            const IconComponent = action.icon;
            const cardClassName = `rounded-2xl p-5 transition flex flex-col justify-between text-left ${
              action.featured
                ? "bg-[#82B21D] hover:bg-[#739F18] text-white shadow-2xs"
                : "bg-white border border-[#E6EAE2] hover:border-[#82B21D] text-[#1A1D18]"
            }`;
            const cardContent = (
              <>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    action.featured
                      ? "bg-white/20 text-white"
                      : "bg-[#EEF4E4] text-[#659315]"
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>

                <div className="mt-5">
                  <h3 className="text-sm font-bold leading-snug">
                    {action.title}
                  </h3>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      action.featured ? "text-white/90" : "text-[#636B5D]"
                    }`}
                  >
                    {action.desc}
                  </p>
                </div>
              </>
            );

            if (action.title === "Konsultasi") {
              return (
                <button
                  key={action.title}
                  type="button"
                  onClick={() => setIsAskModalOpen(true)}
                  className={`${cardClassName} cursor-pointer`}
                >
                  {cardContent}
                </button>
              );
            }

            return (
              <Link
                key={action.title}
                href={action.href}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          ROW 3: KASUS SAYA & DARI KOMUNITAS
      ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-8">

        {/* Left: Kasus saya (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E6EAE2] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">Kasus saya</h2>
            <Link
              href="/petani/kasus/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E7D16] hover:underline"
            >
              <span>Lihat semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#F1F3EE] mt-3">
            {filteredCases.map((item) => (
              <Link
                key={item.id}
                href={`/petani/kasus/${item.id}`}
                className="py-3.5 first:pt-2 last:pb-1 flex items-center justify-between gap-4 hover:bg-[#FAFBF9] -mx-2 px-2 rounded-xl transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-11 h-11 rounded-xl object-cover bg-[#EEF4E4] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] sm:text-sm font-bold text-[#1A1D18] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {item.meta}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {item.statusType === "waiting" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                      <Clock className="w-3 h-3" />
                      <span className="hidden sm:inline">
                        {item.statusLabel}
                      </span>
                    </span>
                  )}

                  {item.statusType === "verified" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="hidden sm:inline">
                        {item.statusLabel}
                      </span>
                    </span>
                  )}

                  {item.statusType === "action_needed" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEECEC] text-[#DC2626] text-[11px] font-semibold">
                      <Pencil className="w-3 h-3" />
                      <span className="hidden sm:inline">
                        {item.statusLabel}
                      </span>
                    </span>
                  )}

                  <ChevronRight className="w-4 h-4 text-[#9BA395]" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right: Dari komunitas (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E6EAE2] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Dari komunitas
            </h2>
            <Link
              href="/petani/feed"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E7D16] hover:underline"
            >
              <span>Feed</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4 mt-4">
            {communityHighlights.map((post) => (
              <Link
                key={post.id}
                href="/petani/feed"
                className="flex items-start gap-3 group"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-11 h-11 rounded-xl object-cover bg-[#EEF4E4] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] group-hover:text-[#5E7D16] leading-snug transition-colors">
                    {post.title}
                  </p>
                  <p className="text-[11px] text-[#7A8274] mt-1">
                    {post.author}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <AjukanPertanyaanModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        onSubmit={handleAskSubmit}
      />
    </main>
  );
}