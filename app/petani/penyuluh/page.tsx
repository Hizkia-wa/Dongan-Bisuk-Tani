"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DiscussionItem } from "@/features/komunitas/data";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquare,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";

type QueueFilter =
  | "Mendesak dulu"
  | "Terbaru"
  | "Keyakinan AI rendah"
  | "Cabai"
  | "Tomat"
  | "Bawang merah";

interface KasusRow {
  id: string;
  title: string;
  block: string;
  crop: string;
  district: string;
  aiPrediction: string;
  category: "aktif" | "selesai";
  statusType: "waiting" | "verified" | "action_needed" | "completed";
  statusLabel: string;
  updatedAtLabel: string;
  image: string;
}

const filterOptions: QueueFilter[] = [
  "Mendesak dulu",
  "Terbaru",
  "Keyakinan AI rendah",
  "Cabai",
  "Tomat",
  "Bawang merah",
];

export default function AntreanTinjauanPage() {
  const router = useRouter();
  const [cases, setCases] = useState<KasusRow[]>([]);
  const [unansweredQuestions, setUnansweredQuestions] = useState<
    DiscussionItem[]
  >([]);
  const [activeFilter, setActiveFilter] =
    useState<QueueFilter>("Mendesak dulu");

  useEffect(() => {
    let active = true;
    fetch("/api/kasus")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        setCases(json.data as KasusRow[]);
      })
      .catch(() => {
        // Abaikan jika gagal fetch
      });

    fetch("/api/komunitas")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const list = (json.data as DiscussionItem[]).filter(
          (d) => d.status === "unanswered"
        );
        setUnansweredQuestions(list.slice(0, 2));
      })
      .catch(() => {
        // Abaikan
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCases = cases.filter((item) => {
    if (activeFilter === "Cabai") {
      return item.crop.toLowerCase().includes("cabai");
    }
    if (activeFilter === "Tomat") {
      return item.crop.toLowerCase().includes("tomat");
    }
    if (activeFilter === "Bawang merah") {
      return item.crop.toLowerCase().includes("bawang");
    }
    if (activeFilter === "Keyakinan AI rendah") {
      return item.statusType === "action_needed";
    }
    return true;
  });

  const waitingCount = cases.filter(
    (c) => c.statusType === "waiting" || c.statusType === "action_needed"
  ).length;
  const verifiedCount = cases.filter((c) => c.statusType === "verified").length;
  const nextCaseId =
    cases.find((c) => c.statusType === "waiting")?.id ||
    cases[0]?.id ||
    "KS-2611-001";

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#636B5D]">
            Selamat pagi, Febri · Wilayah binaan: Kec. Berastagi, Merdeka
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18] mt-1">
            Antrean tinjauan
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/petani/beranda"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-semibold text-[#1A1D18] transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#5E7D16]" />
            <span>Mode penyuluh</span>
            <span className="text-[#7A8274] font-medium">· Ke mode petani</span>
          </Link>

          <Link
            href={`/petani/penyuluh/tinjau?id=${encodeURIComponent(nextCaseId)}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>Tinjau kasus berikutnya</span>
          </Link>
        </div>
      </div>

      {/* =====================================================================
          3 STAT CARDS
      ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FEF6E7] text-[#D97706] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-bold text-[#1A1D18] leading-none">
              {waitingCount || 7}
            </p>
            <p className="text-[11px] text-[#7A8274] mt-1">Menunggu tinjauan</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FEECEC] text-[#DC2626] flex items-center justify-center shrink-0">
            <TriangleAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-bold text-[#1A1D18] leading-none">2</p>
            <p className="text-[11px] text-[#7A8274] mt-1">
              Mendesak, menyebar
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4E4] text-[#4A6B11] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-bold text-[#1A1D18] leading-none">
              {14 + verifiedCount}
            </p>
            <p className="text-[11px] text-[#7A8274] mt-1">
              Selesai minggu ini
            </p>
          </div>
        </div>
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
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                isSelected
                  ? "bg-[#82B21D] text-white shadow-2xs font-semibold"
                  : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5" />}
              <span>{pill}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          QUEUE TABLE CARD
      ===================================================================== */}
      <div className="rounded-2xl bg-white border border-[#E6EAE2] mt-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F1F3EE] text-[11px] font-medium text-[#7A8274]">
                <th className="py-3.5 px-5">Kasus</th>
                <th className="py-3.5 px-4">Kecamatan</th>
                <th className="py-3.5 px-4">Dugaan AI</th>
                <th className="py-3.5 px-4">Prioritas</th>
                <th className="py-3.5 px-5 text-right">Masuk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3EE]">
              {filteredCases.map((item, idx) => {
                const districtClean = item.district.replace(/^Kec\.\s*/i, "");
                const isUrgent = idx === 0 && item.statusType === "waiting";
                return (
                  <tr
                    key={item.id}
                    onClick={() =>
                      router.push(
                        `/petani/penyuluh/tinjau?id=${encodeURIComponent(item.id)}`
                      )
                    }
                    className="hover:bg-[#FAFBF9] transition cursor-pointer"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-11 h-11 rounded-xl object-cover bg-[#EEF4E4] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#7A8274] mt-0.5">
                            Febri Silaen · {item.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#2C3128] whitespace-nowrap">
                      {districtClean}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#2C3128] whitespace-nowrap">
                      {item.aiPrediction}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {isUrgent ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEECEC] text-[#DC2626] text-[11px] font-semibold">
                          <TriangleAlert className="w-3 h-3" />
                          <span>Mendesak · menyebar</span>
                        </span>
                      ) : item.statusType === "verified" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Ditinjau</span>
                        </span>
                      ) : item.statusType === "action_needed" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                          <HelpCircle className="w-3 h-3" />
                          <span>Keyakinan AI rendah</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                          <Clock className="w-3 h-3" />
                          <span>{item.statusLabel}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-xs text-[#7A8274] text-right whitespace-nowrap">
                      {item.updatedAtLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* =====================================================================
          BOTTOM 2 CARDS: PERTANYAAN BELUM TERJAWAB & TINJAUAN MELATIH AI
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1A1D18]">
              Pertanyaan belum terjawab
            </h2>
            <Link
              href="/petani/komunitas?filter=Belum%20terjawab"
              className="text-xs font-semibold text-[#5E7D16] hover:underline"
            >
              Lihat komunitas
            </Link>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {unansweredQuestions.length > 0 ? (
              unansweredQuestions.map((q) => (
                <Link
                  key={q.id}
                  href={`/petani/komunitas/${q.id}`}
                  className="flex items-start gap-2.5 p-2 -mx-2 rounded-xl hover:bg-[#FAFBF9] transition group"
                >
                  <MessageSquare className="w-4 h-4 text-[#7A8274] group-hover:text-[#5E7D16] shrink-0 mt-0.5" />
                  <span className="text-xs text-[#2C3128] group-hover:text-[#5E7D16] leading-snug">
                    {q.title}
                  </span>
                </Link>
              ))
            ) : (
              <Link
                href="/petani/komunitas/DISC-03"
                className="flex items-start gap-2.5 p-2 -mx-2 rounded-xl hover:bg-[#FAFBF9] transition group"
              >
                <MessageSquare className="w-4 h-4 text-[#7A8274] group-hover:text-[#5E7D16] shrink-0 mt-0.5" />
                <span className="text-xs text-[#2C3128] group-hover:text-[#5E7D16] leading-snug">
                  Lebih baik menyemprot pagi atau sore saat musim hujan?
                </span>
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#F4F7EE] border border-[#DCE5CE] p-5 sm:p-6 flex flex-col justify-center">
          <h2 className="text-sm font-bold text-[#1A1D18]">
            Tinjauanmu melatih AI
          </h2>
          <p className="text-xs text-[#5C6457] mt-1.5 leading-relaxed">
            Setiap koreksi diagnosis dipakai untuk memperbaiki analisis awal
            berikutnya.
          </p>
        </div>
      </div>
    </main>
  );
}
