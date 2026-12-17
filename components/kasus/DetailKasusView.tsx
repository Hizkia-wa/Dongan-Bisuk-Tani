"use client";

import React, { useState } from "react";
import Link from "next/link";
import CatatHasilPenangananDrawer, {
  type TreatmentSubmission,
} from "./CatatHasilPenangananDrawer";

import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  MessageSquare,
  Pencil,
  Check,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";

export type CaseReviewStatus =
  | "Menunggu tinjauan"
  | "Ditinjau penyuluh"
  | "Selesai";

export interface CaseDetailData {
  id: string;
  title: string;
  crop: string;
  block: string;
  district: string;
  photoUrl: string;
  reportedDate: string;
  reportedTime: string;
  aiAnalyzedTime: string;
  aiSummary: string;
  growthStage: string;
  symptoms: string;
  sharedToCommunity: boolean;
  status: CaseReviewStatus;
  reviewerName: string;
  reviewerRole: string;
  reviewedAt?: string;
  reviewerNote?: string;
  treatmentNote?: string;
  treatmentTime?: string;
}

interface DetailKasusViewProps {
  initialData: CaseDetailData;
}

export default function DetailKasusView({ initialData }: DetailKasusViewProps) {
  const [caseData, setCaseData] = useState<CaseDetailData>(initialData);

  // Modal state: Tanya penyuluh & Catat hasil penanganan
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [sentQuestions, setSentQuestions] = useState<string[]>([]);

  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [treatmentAction, setTreatmentAction] = useState("");
  const [markAsCompleted, setMarkAsCompleted] = useState(true);

  const isReviewed =
    caseData.status === "Ditinjau penyuluh" || caseData.status === "Selesai";
  const isCompleted = caseData.status === "Selesai";

  // Simulasi cepat saat demo: ubah status dari "Menunggu tinjauan" -> "Ditinjau penyuluh"
  const handleSimulateReviewerResponse = () => {
    setCaseData((prev) => ({
      ...prev,
      status: "Ditinjau penyuluh",
      reviewedAt: "Hari ini · 11.40",
      reviewerNote:
        "Dugaan AI sesuai. Petik dan musnahkan buah yang bergejala, perbaiki saluran drainase bedengan, lalu gunakan fungisida terdaftar sesuai dosis anjuran.",
    }));
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    setSentQuestions((prev) => [...prev, questionText.trim()]);
    setQuestionText("");
    setIsAskModalOpen(false);
  };

  const handleSaveTreatmentDrawer = async (data: TreatmentSubmission) => {
    const actionsSummary =
      data.actions.length > 0 ? data.actions.join(", ") : "Penanganan dilakukan";
    const noteSuffix = data.communityNote ? ` — "${data.communityNote}"` : "";
    const treatmentNote = `${actionsSummary} (Hasil: ${data.outcome})${noteSuffix}`;

    setCaseData((prev) => ({
      ...prev,
      status: "Selesai",
      sharedToCommunity: data.shareToCommunity,
      treatmentTime: data.date || "Baru saja",
      treatmentNote,
    }));
    setIsTreatmentModalOpen(false);

    try {
      await fetch(`/api/kasus/${encodeURIComponent(caseData.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "selesai",
          statusType: "completed",
          statusLabel: data.shareToCommunity
            ? "Selesai · Dibagikan"
            : "Selesai",
          sharedToCommunity: data.shareToCommunity,
          updatedAtLabel: "Baru saja",
          treatmentResult: treatmentNote,
        }),
      });
    } catch {
      // Tetap lanjut jika offline
    }
  };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/petani/kasus"
            aria-label="Kembali ke daftar kasus saya"
            className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4 text-[#1A1D18]" />
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18] leading-tight">
                {caseData.title}
              </h1>

              {caseData.status === "Menunggu tinjauan" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Menunggu tinjauan</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{caseData.status}</span>
                </span>
              )}
            </div>

            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
              {caseData.id} · {caseData.crop} · {caseData.block} ·{" "}
              {caseData.district}
            </p>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setIsAskModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#1A1D18]" />
            <span>Tanya penyuluh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTreatmentModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Catat hasil penanganan</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN CONTENT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* LEFT COLUMN: FOTO & INFO KASUS (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Foto Gejala */}
          <div className="w-full aspect-[4/3] rounded-[24px] overflow-hidden bg-[#EEF4E4] border border-[#E6EAE2]">
            <img
              src={caseData.photoUrl}
              alt={caseData.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Card Info Kasus */}
          <section className="rounded-[24px] bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-sm sm:text-[15px] font-bold text-[#1A1D18]">
              Info kasus
            </h2>

            <dl className="mt-4 space-y-3.5 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#636B5D]">Dilaporkan</dt>
                <dd className="font-semibold text-[#1A1D18] text-right">
                  {caseData.reportedDate}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#636B5D]">Fase</dt>
                <dd className="font-semibold text-[#1A1D18] text-right">
                  {caseData.growthStage}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt className="text-[#636B5D] shrink-0">Gejala</dt>
                <dd className="font-semibold text-[#1A1D18] text-right">
                  {caseData.symptoms}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#636B5D]">Lokasi</dt>
                <dd className="font-semibold text-[#1A1D18] text-right">
                  {caseData.district}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#636B5D]">Dibagikan ke komunitas</dt>
                <dd className="font-semibold text-[#1A1D18] text-right">
                  {caseData.sharedToCommunity ? "Sudah" : "Belum"}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* RIGHT COLUMN: LINIMASA PENANGANAN (7 cols) */}
        <section className="lg:col-span-7 rounded-[24px] bg-white border border-[#E6EAE2] p-6 sm:p-8">
          <h2 className="text-sm sm:text-[15px] font-bold text-[#1A1D18]">
            Linimasa penanganan
          </h2>

          <ol className="mt-6">
            {/* STEP 1: DILAPORKAN */}
            <li className="relative flex gap-4 pb-6">
              <span
                aria-hidden="true"
                className="absolute left-[13px] top-7 bottom-0 w-[2px] bg-[#82B21D]"
              />
              <span className="relative z-10 w-7 h-7 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
              </span>

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Dilaporkan
                  </p>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {caseData.reportedTime}
                  </span>
                </div>
                <p className="text-xs text-[#636B5D] mt-0.5">
                  Foto, gejala, dan lokasi umum terkirim.
                </p>
              </div>
            </li>

            {/* STEP 2: DIANALISIS AI */}
            <li className="relative flex gap-4 pb-6">
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 bottom-0 w-[2px] ${
                  isReviewed ? "bg-[#82B21D]" : "bg-[#E6EAE2]"
                }`}
              />
              <span className="relative z-10 w-7 h-7 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
              </span>

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Dianalisis AI
                  </p>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {caseData.aiAnalyzedTime}
                  </span>
                </div>
                <p className="text-xs text-[#636B5D] mt-0.5">
                  {caseData.aiSummary}
                </p>
              </div>
            </li>

            {/* STEP 3: DITINJAU PENYULUH */}
            <li className="relative flex gap-4 pb-6">
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 bottom-0 w-[2px] ${
                  isReviewed ? "bg-[#82B21D]" : "bg-[#E6EAE2]"
                }`}
              />

              {isReviewed ? (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                </span>
              ) : (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#FEF6E7] text-[#D97706] flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
              )}

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Ditinjau penyuluh
                  </p>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {caseData.reviewedAt || "Menunggu"}
                  </span>
                </div>

                {isReviewed && caseData.reviewerNote ? (
                  <div className="mt-3 rounded-2xl bg-[#F4F7EE] p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#5E7D16] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        SG
                      </div>
                      <div>
                        <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                          {caseData.reviewerName}
                        </p>
                        <p className="text-[11px] text-[#4A6B11]">
                          {caseData.reviewerRole}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[#1A1D18] mt-3 leading-relaxed">
                      {caseData.reviewerNote}
                    </p>
                  </div>
                ) : (
                  <div className="mt-1.5 space-y-2">
                    <p className="text-xs text-[#636B5D]">
                      Menunggu verifikasi dari {caseData.reviewerName} (
                      {caseData.reviewerRole.split("·")[0].trim()}).
                    </p>
                    <button
                      type="button"
                      onClick={handleSimulateReviewerResponse}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF4E4] hover:bg-[#E2ECD0] text-[#4A6B11] text-[11px] font-semibold transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Simulasikan tanggapan penyuluh</span>
                    </button>
                  </div>
                )}

                {sentQuestions.length > 0 && (
                  <div className="mt-2.5 space-y-1.5">
                    {sentQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] px-3.5 py-2 text-xs text-[#1A1D18]"
                      >
                        <span className="font-semibold text-[#5E7D16]">
                          Pertanyaanmu:{" "}
                        </span>
                        {q}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </li>

            {/* STEP 4: DITANGANI */}
            <li className="relative flex gap-4 pb-6">
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 bottom-0 w-[2px] ${
                  isCompleted ? "bg-[#82B21D]" : "bg-[#E6EAE2]"
                }`}
              />

              {caseData.treatmentNote ? (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                </span>
              ) : (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                  <Pencil className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
              )}

              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                    Ditangani
                  </p>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {caseData.treatmentTime || "Sekarang"}
                  </span>
                </div>
                <p className="text-xs text-[#636B5D] mt-0.5 leading-relaxed">
                  {caseData.treatmentNote ||
                    "Catat tindakan dan hasilnya agar kasus bisa ditutup."}
                </p>
              </div>
            </li>

            {/* STEP 5: SELESAI */}
            <li className="relative flex gap-4">
              {isCompleted ? (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                </span>
              ) : (
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#F3F4F1] text-[#9BA395] flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
              )}

              <div className="flex-1 min-w-0 pt-0.5">
                <p
                  className={`text-xs sm:text-[13px] font-semibold ${
                    isCompleted ? "text-[#1A1D18] font-bold" : "text-[#9BA395]"
                  }`}
                >
                  Selesai
                </p>
                {isCompleted && (
                  <p className="text-xs text-[#636B5D] mt-0.5">
                    Kasus ditutup setelah penanganan dicatat.
                  </p>
                )}
              </div>
            </li>
          </ol>
        </section>
      </div>

      {/* =====================================================================
          MODAL 1: TANYA PENYULUH
      ===================================================================== */}
      {isAskModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAskModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1D18]">
                Tanya penyuluh
              </h2>
              <button
                type="button"
                onClick={() => setIsAskModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#636B5D] mt-1">
              Kirim pertanyaan lanjutan ke {caseData.reviewerName} terkait kasus{" "}
              {caseData.id}.
            </p>

            <form onSubmit={handleSendQuestion} className="mt-4 space-y-4">
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Contoh: Apakah aman menyemprot sore hari jika mendung?"
                className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white p-3.5 text-xs text-[#1A1D18] focus:outline-none resize-none"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAskModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E2E8D8] text-xs font-semibold text-[#1A1D18] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim pesan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: CATAT HASIL PENANGANAN
      ===================================================================== */}
      <CatatHasilPenangananDrawer
        isOpen={isTreatmentModalOpen}
        onClose={() => setIsTreatmentModalOpen(false)}
        caseId={caseData.id}
        caseTitle={caseData.title}
        beforePhotoUrl={caseData.photoUrl}
        onSave={handleSaveTreatmentDrawer}
      />
    </main>
  );
}