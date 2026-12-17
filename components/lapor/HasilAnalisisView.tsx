"use client";

import React, { useState } from "react";
import WhatIfFarmerView from "./WhatIfFarmerView";
import TerkirimPenyuluhModal from "./TerkirimPenyuluhModal";
import {
  ArrowLeft,
  GitFork,
  Send,
  Eye,
  TriangleAlert,
  ScanLine,
  Droplets,
  Check,
} from "lucide-react";

interface HasilAnalisisViewProps {
  photoUrl: string;
  cropName: string;
  growthStage: string;
  district: string;
  onBackToForm: () => void;
}

type FeedbackOption = "Sesuai" | "Kurang sesuai" | "Tidak yakin";

const differentialCauses = [
  {
    name: "Antraknosa",
    probability: 78,
    isPrimary: true,
    barColor: "bg-[#82B21D]",
  },
  {
    name: "Bercak daun Cercospora",
    probability: 14,
    isPrimary: false,
    barColor: "bg-[#9BA395]",
  },
  {
    name: "Busuk buah Phytophthora",
    probability: 8,
    isPrimary: false,
    barColor: "bg-[#9EC14B]",
  },
];

const nextStepRecommendations = [
  "Petik dan musnahkan buah bergejala. Jangan dibuang di sekitar lahan.",
  "Kurangi kelembapan: perbaiki drainase dan pangkas daun yang terlalu rapat.",
  "Diskusikan pilihan fungisida dan dosisnya dengan penyuluh sebelum menyemprot.",
];

export default function HasilAnalisisView({
  photoUrl,
  cropName,
  growthStage,
  district,
  onBackToForm,
}: HasilAnalisisViewProps) {
  const [showAttentionZones, setShowAttentionZones] = useState(true);
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackOption | null>(null);

  const [showWhatIf, setShowWhatIf] = useState(false);
  const [isSentModalOpen, setIsSentModalOpen] = useState(false);

  const aiReasons = [
    {
      icon: Eye,
      text: "Bercak cekung melingkar berwarna gelap pada buah",
    },
    {
      icon: ScanLine,
      text: "Lingkaran jingga di tengah bercak, ciri massa spora jamur",
    },
    {
      icon: Droplets,
      text: `Kelembapan 88% selama 3 hari terakhir di ${district} mendukung jamur`,
    },
  ];

    const handleOpenForwardModal = async () => {
        try {
            sessionStorage.setItem(
            "dbt_latest_case",
            JSON.stringify({
                crop: cropName,
                growthStage,
                district: `Kec. ${district}`,
                photoUrl,
            })
            );
        } catch {
            // Abaikan jika gagal menulis storage
        }
        try {
            await fetch("/api/kasus", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: `Laporan ${cropName}`,
                block: "Blok A",
                crop: cropName,
                district: `Kec. ${district}`,
                aiPrediction: "Antraknosa · 78%",
                aiSummary: `Dugaan awal pada ${cropName} (78%).`,
                growthStage,
                symptoms: "Dilaporkan melalui Smart Farming AI",
                image: photoUrl,
              }),
            });
        } catch {
            // Tetap buka modal jika offline
        }
        setIsSentModalOpen(true);
    };

  return (
    <>
      {showWhatIf ? (
        <WhatIfFarmerView
          photoUrl={photoUrl}
          growthStage={growthStage}
          onBack={() => setShowWhatIf(false)}
          onSelectAndForward={() => {
            void handleOpenForwardModal();
          }}
        />
      ) : (
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
          {/* =================================================================
              HEADER BAR
          ================================================================= */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onBackToForm}
                aria-label="Kembali ke form laporan"
                className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center shrink-0 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#1A1D18]" />
              </button>

              <div>
                <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18] leading-tight">
                  Hasil analisis
                </h1>
                <p className="text-xs sm:text-[13px] text-[#636B5D] mt-0.5">
                  Antraknosa cabai · dari laporan hari ini, Blok A
                </p>
              </div>
            </div>

            {/* Right Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setShowWhatIf(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
              >
                <GitFork className="w-4 h-4 text-[#1A1D18]" />
                <span>Bandingkan tindakan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleOpenForwardModal();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Teruskan ke penyuluh</span>
              </button>
            </div>
          </div>

          {/* =================================================================
              MAIN 2-COLUMN CONTENT
          ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
            {/* LEFT COLUMN: FOTO + AREA PERHATIAN AI & FEEDBACK (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative w-full aspect-[4/4.3] rounded-[24px] overflow-hidden bg-[#EEF4E4] border border-[#E6EAE2]">
                <img
                  src={photoUrl}
                  alt="Hasil pemindaian gejala tanaman"
                  className="w-full h-full object-cover"
                />

                {showAttentionZones && (
                  <>
                    <span
                      style={{ left: "54%", top: "30%" }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 border-[#A3E635]/85 bg-[#82B21D]/15 shadow-[0_0_20px_rgba(130,178,29,0.45)] pointer-events-none transition-opacity"
                    />
                    <span
                      style={{ left: "60%", top: "53%" }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-[#A3E635]/85 bg-[#82B21D]/15 shadow-[0_0_20px_rgba(130,178,29,0.45)] pointer-events-none transition-opacity"
                    />
                    <span
                      style={{ left: "48%", top: "77%" }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 border-[#A3E635]/85 bg-[#82B21D]/15 shadow-[0_0_20px_rgba(130,178,29,0.45)] pointer-events-none transition-opacity"
                    />
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowAttentionZones((prev) => !prev)}
                  className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-xs text-[11px] sm:text-xs font-semibold text-[#1A1D18] shadow-sm transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#1A1D18]" />
                  <span>Area yang diperhatikan AI</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6">
                <h2 className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Apakah analisis ini sesuai dengan kondisi tanamanmu?
                </h2>
                <p className="text-[11px] sm:text-xs text-[#636B5D] mt-1">
                  Jawabanmu membantu penyuluh dan memperbaiki AI.
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-3.5">
                  {(["Sesuai", "Kurang sesuai", "Tidak yakin"] as const).map(
                    (option) => {
                      const isSelected = selectedFeedback === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedFeedback(option)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                            isSelected
                              ? "bg-[#82B21D] text-white shadow-2xs"
                              : "bg-white text-[#1A1D18] border border-[#E2E8D8] hover:border-[#82B21D]"
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          )}
                          <span>{option}</span>
                        </button>
                      );
                    }
                  )}
                </div>

                {selectedFeedback && (
                  <p className="text-[11px] text-[#4A6B11] font-medium mt-3">
                    Terima kasih, masukan &quot;{selectedFeedback}&quot; tercatat
                    untuk tinjauan penyuluh.
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: DIAGNOSIS UTAMA, ALASAN AI & TINDAK LANJUT (7 cols) */}
            <section className="lg:col-span-7 rounded-[24px] bg-white border border-[#E6EAE2] p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-[24px] font-bold tracking-tight text-[#1A1D18]">
                    Antraknosa cabai
                  </h2>
                  <p className="text-xs text-[#636B5D] mt-1">
                    Colletotrichum spp. · {cropName} · {growthStage}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-2xl sm:text-[28px] font-bold text-[#5E7D16] leading-none">
                    78%
                  </p>
                  <p className="text-[11px] text-[#636B5D] mt-1">keyakinan</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#FEF6E7] border border-[#FDE68A]/70 px-4 py-3 flex items-center gap-2.5">
                <TriangleAlert className="w-4 h-4 text-[#D97706] shrink-0" />
                <p className="text-xs text-[#4A453B]">
                  Ini analisis awal, bukan diagnosis pasti. Teruskan ke penyuluh
                  untuk dipastikan.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Kemungkinan penyebab
                  </h3>

                  <div className="mt-3.5 space-y-3.5">
                    {differentialCauses.map((cause) => (
                      <div key={cause.name}>
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={
                              cause.isPrimary
                                ? "font-semibold text-[#1A1D18]"
                                : "text-[#636B5D]"
                            }
                          >
                            {cause.name}
                          </span>
                          <span
                            className={
                              cause.isPrimary
                                ? "font-bold text-[#5E7D16]"
                                : "text-[#636B5D]"
                            }
                          >
                            {cause.probability}%
                          </span>
                        </div>

                        <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#EFEFEF] overflow-hidden">
                          <div
                            style={{ width: `${cause.probability}%` }}
                            className={`h-full rounded-full ${cause.barColor}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Mengapa AI menduga ini?
                  </h3>

                  <ul className="mt-3.5 space-y-3">
                    {aiReasons.map((reason) => {
                      const IconComponent = reason.icon;
                      return (
                        <li key={reason.text} className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0 mt-0.5">
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <p className="text-xs text-[#2C3128] leading-relaxed">
                            {reason.text}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[#F2F6EA] p-5 sm:p-6">
                <h3 className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Saran tindak lanjut
                </h3>

                <ol className="mt-3.5 space-y-3">
                  {nextStepRecommendations.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-xs sm:text-[13px] text-[#2C3128] leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#82B21D] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Laporan Terkirim ke Penyuluh (W-C7) */}
      <TerkirimPenyuluhModal
        isOpen={isSentModalOpen}
        onClose={() => setIsSentModalOpen(false)}
        district={district}
        caseNumber="KS-2611-001"
        aiDiagnosis="Antraknosa (78%)"
      />
    </>
  );
}