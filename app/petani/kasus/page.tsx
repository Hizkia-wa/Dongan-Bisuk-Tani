"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  Search,
  Filter,
  Clock,
  ShieldCheck,
  Pencil,
  CheckCircle2,
  ChevronRight,
  Smartphone,
} from "lucide-react";

type CaseTab = "aktif" | "selesai" | "semua";

interface FarmerCase {
  id: string;
  title: string;
  block: string;
  crop: string;
  aiPrediction: string;
  category: "aktif" | "selesai";
  statusType: "waiting" | "verified" | "action_needed" | "completed";
  statusLabel: string;
  updatedAt?: string;
  updatedAtLabel?: string;
  image: string;
}

const allCases: FarmerCase[] = [
  {
    id: "KS-2611-001",
    title: "Antraknosa cabai",
    block: "Blok A",
    crop: "Cabai merah",
    aiPrediction: "Antraknosa · 78%",
    category: "aktif",
    statusType: "waiting",
    statusLabel: "Menunggu tinjauan",
    updatedAt: "Hari ini",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2611-009",
    title: "Bercak daun tomat",
    block: "Blok B",
    crop: "Tomat",
    aiPrediction: "Alternaria · 71%",
    category: "aktif",
    statusType: "verified",
    statusLabel: "Ditinjau penyuluh",
    updatedAt: "Kemarin",
    image:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2611-003",
    title: "Cabai layu sebagian",
    block: "Blok A",
    crop: "Cabai merah",
    aiPrediction: "Layu fusarium · 62%",
    category: "aktif",
    statusType: "action_needed",
    statusLabel: "Catat hasil penanganan",
    updatedAt: "6 hari lalu",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=240&q=80",
  },
  // 5 Kasus Selesai (untuk simulasi tab Selesai & Semua)
  {
    id: "KS-2610-024",
    title: "Thrips pada pucuk cabai",
    block: "Blok A",
    crop: "Cabai merah",
    aiPrediction: "Serangan thrips · 84%",
    category: "selesai",
    statusType: "completed",
    statusLabel: "Selesai · Dibagikan",
    updatedAt: "2 minggu lalu",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2610-019",
    title: "Busuk ujung buah tomat",
    block: "Blok B",
    crop: "Tomat",
    aiPrediction: "Defisiensi kalsium · 76%",
    category: "selesai",
    statusType: "completed",
    statusLabel: "Selesai · Dibagikan",
    updatedAt: "3 minggu lalu",
    image:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2610-014",
    title: "Kutu daun pada cabai",
    block: "Blok A",
    crop: "Cabai merah",
    aiPrediction: "Aphids · 88%",
    category: "selesai",
    statusType: "completed",
    statusLabel: "Selesai",
    updatedAt: "1 bulan lalu",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2609-031",
    title: "Busuk daun awal tomat",
    block: "Blok B",
    crop: "Tomat",
    aiPrediction: "Phytophthora · 73%",
    category: "selesai",
    statusType: "completed",
    statusLabel: "Selesai · Dibagikan",
    updatedAt: "1 bulan lalu",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: "KS-2609-018",
    title: "Daun cabai keriting kuning",
    block: "Blok A",
    crop: "Cabai merah",
    aiPrediction: "Virus Gemini · 79%",
    category: "selesai",
    statusType: "completed",
    statusLabel: "Selesai · Dibagikan",
    updatedAt: "2 bulan lalu",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=240&q=80",
  },
];

const blockOptions = ["Semua lahan", "Blok A", "Blok B"] as const;

export default function KasusSayaPage() {
  const router = useRouter();
  const [cases, setCases] = useState<FarmerCase[]>(allCases);
  const [activeTab, setActiveTab] = useState<CaseTab>("aktif");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlock, setSelectedBlock] =
    useState<(typeof blockOptions)[number]>("Semua lahan");
  const [showBlockMenu, setShowBlockMenu] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/kasus")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const rows = (json.data as FarmerCase[]).map((r) => ({
          ...r,
          updatedAt: r.updatedAtLabel || r.updatedAt || "Hari ini",
        }));
        setCases(rows);
      })
      .catch(() => {
        // Pertahankan data awal jika fetch gagal
      });
    return () => {
      active = false;
    };
  }, []);

  const activeCount = cases.filter((c) => c.category === "aktif").length;
  const completedCount = cases.filter((c) => c.category === "selesai").length;

  const filteredCases = cases.filter((item) => {
    const matchesTab =
      activeTab === "semua" ? true : item.category === activeTab;
    const matchesBlock =
      selectedBlock === "Semua lahan" ? true : item.block === selectedBlock;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.crop.toLowerCase().includes(q) ||
      item.aiPrediction.toLowerCase().includes(q);

    return matchesTab && matchesBlock && matchesSearch;
  });

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Kasus saya
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Semua laporan tanamanmu dan posisinya dalam alur penanganan.
          </p>
        </div>

        <Link
          href="/petani/lapor"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition shrink-0"
        >
          <Camera className="w-4 h-4" />
          <span>Lapor masalah</span>
        </Link>
      </div>

      {/* =====================================================================
          FILTER TABS, SEARCH & LAHAN SELECTOR
      ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 mt-7">
        {/* Segmented Status Tabs */}
        <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("aktif")}
            className={`px-4 py-2 rounded-xl text-xs transition cursor-pointer ${
              activeTab === "aktif"
                ? "bg-[#EEF4E4] text-[#35530E] font-semibold"
                : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
            }`}
          >
            Aktif ({activeCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("selesai")}
            className={`px-4 py-2 rounded-xl text-xs transition cursor-pointer ${
              activeTab === "selesai"
                ? "bg-[#EEF4E4] text-[#35530E] font-semibold"
                : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
            }`}
          >
            Selesai ({completedCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("semua")}
            className={`px-4 py-2 rounded-xl text-xs transition cursor-pointer ${
              activeTab === "semua"
                ? "bg-[#EEF4E4] text-[#35530E] font-semibold"
                : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
            }`}
          >
            Semua ({allCases.length})
          </button>
        </div>

        {/* Search & Lahan Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="flex items-center gap-2 rounded-xl bg-white border border-[#E6EAE2] focus-within:border-[#82B21D] px-3.5 py-2 w-full sm:w-[230px] transition">
            <Search className="w-4 h-4 text-[#8C9486] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kasus"
              className="w-full bg-transparent text-xs text-[#1A1D18] placeholder:text-[#8C9486] focus:outline-none"
            />
          </div>

          {/* Lahan Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBlockMenu(!showBlockMenu)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-medium text-[#1A1D18] transition cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5 text-[#5C6457]" />
              <span>{selectedBlock}</span>
            </button>

            {showBlockMenu && (
              <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-white border border-[#E6EAE2] shadow-lg py-1.5 z-20">
                {blockOptions.map((block) => (
                  <button
                    key={block}
                    type="button"
                    onClick={() => {
                      setSelectedBlock(block);
                      setShowBlockMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs transition cursor-pointer ${
                      selectedBlock === block
                        ? "bg-[#EEF4E4] text-[#35530E] font-semibold"
                        : "text-[#2C3128] hover:bg-[#FAFBF9]"
                    }`}
                  >
                    {block}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          CASES TABLE CARD
      ===================================================================== */}
      <div className="mt-5 rounded-2xl bg-white border border-[#E6EAE2] overflow-x-auto">
        <table className="w-full min-w-[740px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFEFEF] text-[11px] font-medium text-[#7A8274]">
              <th className="py-3.5 px-6 font-medium">Kasus</th>
              <th className="py-3.5 px-4 font-medium">Tanaman</th>
              <th className="py-3.5 px-4 font-medium">Dugaan awal AI</th>
              <th className="py-3.5 px-4 font-medium">Status</th>
              <th className="py-3.5 px-4 font-medium">Diperbarui</th>
              <th className="py-3.5 pr-6 pl-2 font-medium w-8" />
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F1F3EE]">
            {filteredCases.length > 0 ? (
              filteredCases.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => router.push(`/petani/kasus/${item.id}`)}
                  className="hover:bg-[#F9FBF6] transition cursor-pointer group"
                >
                  {/* Kasus + Thumbnail */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-11 h-11 rounded-xl object-cover bg-[#EEF4E4] shrink-0"
                      />
                      <div>
                        <p className="text-[13px] sm:text-sm font-bold text-[#1A1D18] group-hover:text-[#5E7D16] transition-colors">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#7A8274] mt-0.5">
                          {item.id} · {item.block}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Tanaman */}
                  <td className="py-4 px-4 text-xs sm:text-[13px] text-[#2C3128]">
                    {item.crop}
                  </td>

                  {/* Dugaan awal AI */}
                  <td className="py-4 px-4 text-xs sm:text-[13px] text-[#2C3128]">
                    {item.aiPrediction}
                  </td>

                  {/* Status Pill */}
                  <td className="py-4 px-4">
                    {item.statusType === "waiting" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                        <Clock className="w-3 h-3" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.statusType === "verified" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.statusType === "action_needed" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEECEC] text-[#DC2626] text-[11px] font-semibold">
                        <Pencil className="w-3 h-3" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.statusType === "completed" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}
                  </td>

                  {/* Diperbarui */}
                  <td className="py-4 px-4 text-xs text-[#636B5D]">
                    {item.updatedAt}
                  </td>

                  {/* Chevron */}
                  <td className="py-4 pr-6 pl-2 text-right">
                    <ChevronRight className="w-4 h-4 text-[#9BA395] inline-block" />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 px-6 text-center text-xs sm:text-[13px] text-[#636B5D]"
                >
                  Tidak ada kasus yang cocok dengan pencarian atau filter lahan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* =====================================================================
          BOTTOM PRIVACY & COMMUNITY KNOWLEDGE BANNER
      ===================================================================== */}
      <div className="mt-5 rounded-2xl bg-[#EEF4E4]/75 border border-[#E3ECD4] px-5 py-4 flex items-center gap-3">
        <Smartphone className="w-4 h-4 text-[#4A6B11] shrink-0" />
        <p className="text-xs sm:text-[13px] text-[#353B31]">
          Kasus yang selesai dan dibagikan akan muncul di Pengetahuan Komunitas
          tanpa nama pelapor.
        </p>
      </div>
    </main>
  );
}
