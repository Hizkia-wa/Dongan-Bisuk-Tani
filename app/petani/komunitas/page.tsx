"use client";

// 1. Tambahkan import di bagian atas:
import AjukanPertanyaanModal, {
  type NewQuestionPayload,
} from "@/components/komunitas/AjukanPertanyaanModal";
import {
  COMMUNITY_STORAGE_KEY,
  initialDiscussions,
  type DiscussionItem,
  type FilterPill,
} from "@/features/komunitas/data";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Plus,
  Check,
  MessageSquare,
  ShieldCheck,
  ScanLine,
  Clock,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";

const filterOptions: FilterPill[] = [
  "Semua",
  "Cabai",
  "Tomat",
  "Bawang merah",
  "Belum terjawab",
  "Jawaban terpilih",
];

const trendingTopics = [
  { topic: "Antraknosa cabai", count: "12 diskusi", filterTarget: "Cabai" as FilterPill },
  { topic: "Busuk pangkal bawang", count: "8 diskusi", filterTarget: "Bawang merah" as FilterPill },
  { topic: "Virus kuning", count: "5 diskusi", filterTarget: "Cabai" as FilterPill },
];

const localAdvisors = [
  {
    initials: "SG",
    name: "Sari Ginting",
    role: "PPL Kec. Berastagi",
  },
  {
    initials: "FS",
    name: "Febri Silaen",
    role: "PPL Kec. Merdeka",
  },
];

export default function PetaniKomunitasPage() {
  const [discussions, setDiscussions] = useState<DiscussionItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(COMMUNITY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as DiscussionItem[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // Abaikan error parsing storage
      }
    }
    return initialDiscussions;
  });
  const [activeFilter, setActiveFilter] = useState<FilterPill>(() => {
    if (typeof window === "undefined") return "Semua";
    const filterParam = new URLSearchParams(window.location.search).get(
      "filter"
    ) as FilterPill | null;
    return filterParam && filterOptions.includes(filterParam)
      ? filterParam
      : "Semua";
  });
  const [showNotif, setShowNotif] = useState(false);

  // Modal Ajukan Pertanyaan
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);

  const filteredDiscussions = discussions.filter((item) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Belum terjawab") return item.status === "unanswered";
    if (activeFilter === "Jawaban terpilih")
      return item.status === "selected_answer";
    return (
      item.commodity === activeFilter || item.tags.includes(activeFilter)
    );
  });

    const handleCreateQuestion = (payload: NewQuestionPayload) => {
    const isAiTarget = payload.target === "ai";

    const created: DiscussionItem = {
        id: `DISC-0${discussions.length + 1}`,
        initials: payload.showName ? "FS" : "PB",
        author: payload.showName ? "Febri Silaen" : "Petani Kec. Berastagi",
        district: "Kec. Berastagi",
        timeAgo: "Baru saja",
        title: payload.title,
        excerpt:
        payload.detail ||
        "Mohon saran dari rekan petani dan penyuluh di sekitar Berastagi.",
        commodity: payload.commodity,
        tags: [payload.commodity, isAiTarget ? "Analisis AI" : "Tanya Jawab"],
        answerCount: isAiTarget ? 1 : 0,
        status: isAiTarget ? "ai_answered" : "unanswered",
        statusLabel: isAiTarget ? "Dijawab AI" : "Belum terjawab",
        replies: isAiTarget
        ? [
            {
                id: `REP-${Date.now()}`,
                author: "Analisis Awal AI",
                isAi: true,
                timeAgo: "Baru saja",
                content: `Berdasarkan gejala pada ${payload.commodity.toLowerCase()} yang dijelaskan, periksa kelembapan sekitar pangkal batang dan bagian bawah daun. Ini analisis awal—penyuluh setempat dapat memvalidasi penanganan lebih lanjut.`,
            },
            ]
        : [],
    };

    const updatedDiscussions = [created, ...discussions];
    setDiscussions(updatedDiscussions);
    setActiveFilter("Semua");
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          COMMUNITY_STORAGE_KEY,
          JSON.stringify(updatedDiscussions)
        );
      } catch {
        // Abaikan error storage
      }
    }
    };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Komunitas
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Tanya, jawab, dan belajar dari petani serta penyuluh di sekitarmu.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotif(!showNotif)}
              aria-label="Notifikasi"
              className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center transition cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#1A1D18]" />
            </button>

            {showNotif && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E6EAE2] shadow-lg p-4 z-30">
                <p className="text-xs font-bold text-[#1A1D18]">
                  Aktivitas Komunitas
                </p>
                <p className="mt-2 p-2.5 rounded-xl bg-[#F5F8EE] text-xs text-[#1A1D18]">
                  Sari Ginting (PPL) menandai jawaban terpilih pada diskusi
                  daun cabai keriting.
                </p>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setIsAskModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Ajukan pertanyaan</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SEGMENTED SUB-TABS (KONSULTASI | PENGETAHUAN | FEED)
      ===================================================================== */}
      <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 mt-6">
        <span className="px-4 py-2 rounded-xl bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
          Konsultasi
        </span>
        <Link
          href="/petani/pengetahuan"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Pengetahuan
        </Link>
        <Link
          href="/petani/feed"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Feed
        </Link>
      </div>

      {/* =====================================================================
          FILTER PILLS
      ===================================================================== */}
      <div className="flex flex-wrap items-center gap-2 mt-5">
        {filterOptions.map((pill) => {
          const isSelected = activeFilter === pill;
          return (
            <button
              key={pill}
              type="button"
              onClick={() => setActiveFilter(pill)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                isSelected
                  ? "bg-[#82B21D] text-white shadow-2xs"
                  : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
              }`}
            >
              {isSelected && (
                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              )}
              <span>{pill}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN CONTENT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN: DISCUSSION FEED (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {filteredDiscussions.length > 0 ? (
            filteredDiscussions.map((item) => (
              <Link
                key={item.id}
                href={`/petani/komunitas/${item.id}`}
                className="block rounded-2xl bg-white border border-[#E6EAE2] hover:border-[#82B21D] p-6 transition cursor-pointer group"
              >
                {/* Author Header */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] leading-tight">
                      {item.author}
                    </p>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {item.district} · {item.timeAgo}
                    </p>
                  </div>
                </div>

                {/* Question Title & Excerpt */}
                <h2 className="text-base sm:text-[17px] font-bold text-[#1A1D18] group-hover:text-[#5E7D16] mt-3.5 leading-snug transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-[13px] text-[#5C6457] mt-1.5 leading-relaxed">
                  {item.excerpt}
                </p>

                {/* Bottom Tags & Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#636B5D]">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {item.answerCount > 0
                          ? `${item.answerCount} jawaban`
                          : "Belum ada jawaban"}
                      </span>
                    </span>

                    {item.status === "selected_answer" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.status === "ai_answered" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-semibold">
                        <ScanLine className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.status === "unanswered" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-2xl bg-white border border-[#E6EAE2] p-10 text-center">
              <p className="text-sm font-semibold text-[#1A1D18]">
                Belum ada diskusi pada kategori ini
              </p>
              <p className="text-xs text-[#636B5D] mt-1">
                Klik tombol Ajukan pertanyaan di kanan atas untuk memulai
                diskusi baru.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CTA CARD, TRENDING & ADVISORS (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Card 1: Olive CTA Box */}
          <div
            onClick={() => setIsAskModalOpen(true)}
            className="rounded-2xl bg-[#82B21D] hover:bg-[#739F18] p-6 text-white transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>

            <h2 className="text-base font-bold mt-4">
              Punya masalah di kebun?
            </h2>
            <p className="text-xs sm:text-[13px] text-white/90 mt-1.5 leading-relaxed">
              Tanya AI untuk jawaban instan, atau tanya komunitas dan penyuluh.
            </p>
          </div>

          {/* Card 2: Ramai minggu ini */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Ramai minggu ini
            </h2>

            <div className="mt-4 space-y-3.5">
              {trendingTopics.map((item) => (
                <button
                  key={item.topic}
                  type="button"
                  onClick={() => setActiveFilter(item.filterTarget)}
                  className="w-full flex items-center justify-between gap-2 text-left hover:bg-[#FAFBF9] -mx-2 px-2 py-1 rounded-lg transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TrendingUp className="w-4 h-4 text-[#659315] shrink-0" />
                    <span className="text-xs sm:text-[13px] font-medium text-[#1A1D18] truncate">
                      {item.topic}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card 3: Penyuluh di wilayahmu */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Penyuluh di wilayahmu
            </h2>

            <div className="mt-4 space-y-3.5">
              {localAdvisors.map((advisor) => (
                <div key={advisor.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#5E7D16] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {advisor.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                        {advisor.name}
                      </p>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#659315]" />
                    </div>
                    <p className="text-[11px] text-[#7A8274]">{advisor.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          MODAL 1: AJUKAN PERTANYAAN BARU
      ===================================================================== */}
        <AjukanPertanyaanModal
            isOpen={isAskModalOpen}
            onClose={() => setIsAskModalOpen(false)}
            onSubmit={handleCreateQuestion}
        />
    </main>
  );
}