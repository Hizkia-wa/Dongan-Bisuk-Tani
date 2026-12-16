"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  TriangleAlert,
  HelpCircle,
  Send,
} from "lucide-react";

export type ActionOptionId = "A" | "B" | "C";
export type WeatherCondition = "Musim hujan" | "Kemarau";
export type TerrainCondition = "Lahan miring" | "Lahan datar";

interface WhatIfFarmerViewProps {
  photoUrl: string;
  growthStage: string;
  onBack: () => void;
  onSelectAndForward: (summary: {
    optionId: ActionOptionId;
    optionTitle: string;
    weather: WeatherCondition;
    terrain: TerrainCondition;
  }) => void;
}

interface ScenarioCardData {
  id: ActionOptionId;
  badgeLabel: string;
  badgeStyle: string;
  title: string;
  riskLabel: string;
  riskPercent: number;
  riskBarColor: string;
  costLabel: string;
  costPercent: number;
  timeLabel: string;
  timePercent: number;
  warningText?: string;
  warningIconColor?: string;
}

export default function WhatIfFarmerView({
  photoUrl,
  growthStage,
  onBack,
  onSelectAndForward,
}: WhatIfFarmerViewProps) {
  const [weather, setWeather] = useState<WeatherCondition>("Musim hujan");
  const [terrain, setTerrain] = useState<TerrainCondition>("Lahan datar");
  const [selectedOption, setSelectedOption] = useState<ActionOptionId>("A");

  const isRainy = weather === "Musim hujan";
  const isSloped = terrain === "Lahan miring";

  // Skenario dinamis menyesuaikan pilihan kondisi mingguan (default sesuai tampilan W-C6)
  const scenarios: ScenarioCardData[] = [
    {
      id: "A",
      badgeLabel: "Disarankan",
      badgeStyle: "bg-[#EEF4E4] text-[#4A6B11]",
      title: isRainy
        ? "Petik buah sakit, perbaiki drainase, lalu konsultasi fungisida"
        : "Petik buah sakit, atur kelembapan tajuk, lalu konsultasi fungisida",
      riskLabel: "Rendah",
      riskPercent: isRainy ? 26 : 18,
      riskBarColor: "bg-[#82B21D]",
      costLabel: "Sedang",
      costPercent: 56,
      timeLabel: isSloped && isRainy ? "2–3 hari" : "2 hari",
      timePercent: isSloped && isRainy ? 62 : 50,
    },
    {
      id: "B",
      badgeLabel: "Cukup",
      badgeStyle: "bg-[#FEF6E7] text-[#B45309]",
      title: "Hanya petik buah yang sakit",
      riskLabel: isRainy ? "Sedang" : "Rendah–Sedang",
      riskPercent: isRainy ? 56 : 36,
      riskBarColor: "bg-[#D9820B]",
      costLabel: "Rendah",
      costPercent: 22,
      timeLabel: "1 hari",
      timePercent: 26,
      warningText: isRainy
        ? "Spora masih bisa bertahan di lahan yang lembap."
        : "Spora sisa pada tangkai tetap berisiko aktif saat embun pagi.",
      warningIconColor: "text-[#D9820B]",
    },
    {
      id: "C",
      badgeLabel: "Berisiko",
      badgeStyle: "bg-[#FEECEC] text-[#DC2626]",
      title: "Tunggu dan pantau dulu",
      riskLabel: isRainy ? "Tinggi" : "Sedang–Tinggi",
      riskPercent: isRainy ? 90 : 68,
      riskBarColor: "bg-[#DC2626]",
      costLabel: "Tanpa biaya",
      costPercent: 0,
      timeLabel: "-",
      timePercent: 0,
      warningText: isRainy
        ? "Bercak bisa menyebar ke buah lain dalam beberapa hari saat lembap."
        : "Infeksi tetap meluas perlahan pada buah yang berdekatan.",
      warningIconColor: "text-[#DC2626]",
    },
  ];

  const activeScenario =
    scenarios.find((item) => item.id === selectedOption) || scenarios[0];

  return (
    <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-start sm:items-center gap-3.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke hasil analisis"
          className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#1A1D18]" />
        </button>

        <div>
          <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18] leading-tight">
            What If, Farmer?
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-0.5">
            Bandingkan pilihan tindakan sebelum memutuskan. Perkiraan, bukan
            kepastian.
          </p>
        </div>
      </div>

      {/* =====================================================================
          CONTEXT & KONDISI MINGGU INI BAR
      ===================================================================== */}
      <div className="mt-6 rounded-2xl bg-white border border-[#E6EAE2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Kiri: Ringkasan Kasus */}
        <div className="flex items-center gap-3.5">
          <img
            src={photoUrl}
            alt="Antraknosa cabai"
            className="w-12 h-12 rounded-xl object-cover bg-[#EEF4E4] shrink-0"
          />
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1A1D18]">
              Antraknosa cabai · 78%
            </p>
            <p className="text-[11px] sm:text-xs text-[#636B5D] mt-0.5">
              Dari analisis hari ini · {growthStage}
            </p>
          </div>
        </div>

        {/* Kanan: Kondisi minggu ini */}
        <div>
          <p className="text-[11px] font-medium text-[#636B5D] mb-2">
            Kondisi minggu ini
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {(["Musim hujan", "Kemarau"] as const).map((item) => {
              const isSelected = weather === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setWeather(item)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? "bg-[#82B21D] text-white shadow-2xs"
                      : "bg-white text-[#1A1D18] border border-[#E2E8D8] hover:border-[#82B21D]"
                  }`}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                  <span>{item}</span>
                </button>
              );
            })}

            {(["Lahan miring", "Lahan datar"] as const).map((item) => {
              const isSelected = terrain === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTerrain(item)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? "bg-[#82B21D] text-white shadow-2xs"
                      : "bg-white text-[#1A1D18] border border-[#E2E8D8] hover:border-[#82B21D]"
                  }`}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  )}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          3 SCENARIO COMPARISON CARDS (A, B, C)
      ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        {scenarios.map((card) => {
          const isSelected = selectedOption === card.id;

          return (
            <div
              key={card.id}
              onClick={() => setSelectedOption(card.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedOption(card.id);
                }
              }}
              className={`rounded-[24px] bg-white p-6 transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "border-2 border-[#82B21D] shadow-xs"
                  : "border border-[#E6EAE2] hover:border-[#D4DEC6]"
              }`}
            >
              <div>
                {/* Top Badges: Letter Box & Status Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-xl text-sm font-bold flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-[#82B21D] text-white"
                        : "bg-[#F3F4F1] text-[#1A1D18]"
                    }`}
                  >
                    {card.id}
                  </span>

                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${card.badgeStyle}`}
                  >
                    {card.badgeLabel}
                  </span>
                </div>

                {/* Action Title */}
                <h2 className="text-sm sm:text-[15px] font-bold text-[#1A1D18] mt-4 leading-snug">
                  {card.title}
                </h2>

                {/* 3 Progress Metrics */}
                <div className="mt-5 space-y-3.5">
                  {/* Risiko menyebar */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#636B5D]">Risiko menyebar</span>
                      <span className="font-bold text-[#1A1D18]">
                        {card.riskLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#EFEFEF] overflow-hidden">
                      <div
                        style={{ width: `${card.riskPercent}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${card.riskBarColor}`}
                      />
                    </div>
                  </div>

                  {/* Biaya */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#636B5D]">Biaya</span>
                      <span className="font-bold text-[#1A1D18]">
                        {card.costLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#EFEFEF] overflow-hidden">
                      <div
                        style={{ width: `${card.costPercent}%` }}
                        className="h-full rounded-full bg-[#82B21D] transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Waktu kerja */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#636B5D]">Waktu kerja</span>
                      <span className="font-bold text-[#1A1D18]">
                        {card.timeLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#EFEFEF] overflow-hidden">
                      <div
                        style={{ width: `${card.timePercent}%` }}
                        className="h-full rounded-full bg-[#82B21D] transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional Risk Note at Bottom of Card B & C */}
              {card.warningText && (
                <div className="mt-5 pt-1 flex items-start gap-2 text-xs text-[#636B5D] leading-relaxed">
                  <TriangleAlert
                    className={`w-4 h-4 shrink-0 mt-0.5 ${card.warningIconColor}`}
                  />
                  <span>{card.warningText}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          FOOTER DISCLAIMER & FORWARD CTA
      ===================================================================== */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#636B5D]">
          <HelpCircle className="w-4 h-4 text-[#7A8274] shrink-0" />
          <span>
            Perbandingan ini perkiraan berdasarkan kondisi umum. Keputusan tetap
            di tanganmu bersama penyuluh.
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            onSelectAndForward({
              optionId: activeScenario.id,
              optionTitle: activeScenario.title,
              weather,
              terrain,
            })
          }
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-sm transition cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Pilih {selectedOption} &amp; teruskan ke penyuluh</span>
        </button>
      </div>
    </div>
  );
}