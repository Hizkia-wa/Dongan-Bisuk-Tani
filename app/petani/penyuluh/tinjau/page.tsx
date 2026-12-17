"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Droplets,
  Radar,
  ScanLine,
  Send,
  TriangleAlert,
  X,
} from "lucide-react";

type DecisionType =
  | "Setujui dugaan AI"
  | "Koreksi diagnosis"
  | "Perlu kunjungan lapangan";

interface KasusDetail {
  id: string;
  title: string;
  block: string;
  crop: string;
  district: string;
  aiPrediction: string;
  aiSummary: string;
  growthStage: string;
  symptoms: string;
  image: string;
}

const defaultCase: KasusDetail = {
  id: "KS-2611-001",
  title: "Antraknosa cabai",
  block: "Blok A",
  crop: "Cabai merah",
  district: "Kec. Berastagi",
  aiPrediction: "Antraknosa · 78%",
  aiSummary: "Dugaan awal: Antraknosa cabai (78%).",
  growthStage: "Berbuah",
  symptoms: "Bercak cekung di buah, Buah busuk",
  image:
    "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
};

export default function TinjauKasusPage() {
  const router = useRouter();
  const [caseId] = useState<string>(() => {
    if (typeof window === "undefined") return "KS-2611-001";
    return (
      new URLSearchParams(window.location.search).get("id") || "KS-2611-001"
    );
  });

  const [kasusData, setKasusData] = useState<KasusDetail>(defaultCase);
  const [decision, setDecision] = useState<DecisionType>("Setujui dugaan AI");
  const [finalDiagnosis, setFinalDiagnosis] = useState("Antraknosa");
  const [recommendation, setRecommendation] = useState("");
  const [makeTopAnswer, setMakeTopAnswer] = useState(true);
  const [sendEarlyWarning, setSendEarlyWarning] = useState(true);
  const [isSubmittedModalOpen, setIsSubmittedModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/kasus/${encodeURIComponent(caseId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const row = json.data as KasusDetail;
        setKasusData(row);
        setFinalDiagnosis(row.title || "Antraknosa");
      })
      .catch(() => {
        // Pertahankan default jika gagal fetch
      });
    return () => {
      active = false;
    };
  }, [caseId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const note =
      recommendation.trim() ||
      `Keputusan: ${decision}. Diagnosis akhir: ${finalDiagnosis || kasusData.title}.`;

    try {
      await fetch(`/api/kasus/${encodeURIComponent(kasusData.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusType: "verified",
          statusLabel: "Ditinjau penyuluh",
          updatedAtLabel: "Baru saja",
          reviewerNote: note,
          reviewedAt: "Baru saja",
          sharedToCommunity: makeTopAnswer,
        }),
      });
    } catch {
      // Tetap tampilkan modal konfirmasi jika offline
    }

    setIsSubmittedModalOpen(true);
  };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-center gap-3.5">
        <Link
          href="/petani/penyuluh"
          aria-label="Kembali ke Antrean tinjauan"
          className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#1A1D18] transition shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1D18]">
              Tinjau kasus
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEECEC] text-[#DC2626] text-[11px] font-semibold">
              <TriangleAlert className="w-3 h-3" />
              <span>Mendesak</span>
            </span>
          </div>
          <p className="text-xs text-[#636B5D] mt-0.5">
            {kasusData.id} · Febri Silaen · {kasusData.district},{" "}
            {kasusData.block}
          </p>
        </div>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN LAYOUT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card 1: Laporan petani */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6">
            <h2 className="text-sm font-bold text-[#1A1D18]">
              Laporan petani
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3.5">
              <div className="overflow-hidden rounded-xl bg-[#F8F9F7] aspect-[16/10]">
                <img
                  src={kasusData.image}
                  alt={kasusData.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-xl bg-[#F8F9F7] aspect-[16/10]">
                <img
                  src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80"
                  alt="Foto lahan dan buah"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {[
                kasusData.crop,
                kasusData.growthStage,
                ...kasusData.symptoms
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              ].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="text-xs sm:text-[13px] text-[#2C3128] mt-3.5 leading-relaxed">
              &ldquo;Bercak hitam cekung di buah sejak 3 hari lalu, setelah hujan
              hampir setiap sore.&rdquo;
            </p>
          </div>

          {/* Card 2: Analisis awal AI */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#EEF4E4] text-[#4A6B11] flex items-center justify-center">
                  <ScanLine className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-[#1A1D18]">
                  Analisis awal AI
                </h2>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                <Droplets className="w-3 h-3" />
                <span>Kelembapan 88%</span>
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { name: "Antraknosa", pct: 78 },
                { name: "Bercak daun Cercospora", pct: 14 },
                { name: "Busuk buah Phytophthora", pct: 8 },
              ].map((row) => (
                <div
                  key={row.name}
                  className="grid grid-cols-12 items-center gap-3 text-xs"
                >
                  <span className="col-span-5 text-[#2C3128] font-medium truncate">
                    {row.name}
                  </span>
                  <div className="col-span-5 h-2 rounded-full bg-[#F1F3EE] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#82B21D]"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-semibold text-[#1A1D18]">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#7A8274] mt-4">
              Alasan: bercak cekung melingkar, lingkar jingga di tengah,
              kelembapan tinggi 3 hari.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: KEPUTUSAN PENYULUH (5 cols) */}
        <form
          onSubmit={handleSubmitReview}
          className="lg:col-span-5 rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#1A1D18]">
            Keputusan penyuluh
          </h2>

          <div className="flex flex-wrap gap-2">
            {(
              [
                "Setujui dugaan AI",
                "Koreksi diagnosis",
                "Perlu kunjungan lapangan",
              ] as DecisionType[]
            ).map((opt) => {
              const selected = decision === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDecision(opt)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    selected
                      ? "bg-[#82B21D] border-[#82B21D] text-white"
                      : "bg-white border-[#E6EAE2] text-[#2C3128] hover:border-[#82B21D]"
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#636B5D] mb-1.5">
              Diagnosis akhir
            </label>
            <input
              type="text"
              value={finalDiagnosis}
              onChange={(e) => setFinalDiagnosis(e.target.value)}
              placeholder="Tulis diagnosis"
              className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#636B5D] mb-1.5">
              Rekomendasi untuk petani
            </label>
            <textarea
              rows={4}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Langkah yang perlu dilakukan..."
              className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none resize-none"
            />
          </div>

          <label className="flex items-start gap-3 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={makeTopAnswer}
              onChange={(e) => setMakeTopAnswer(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#82B21D] rounded"
            />
            <div>
              <p className="text-xs font-bold text-[#1A1D18]">
                Jadikan jawaban terpilih
              </p>
              <p className="text-[11px] text-[#7A8274] mt-0.5">
                Disimpan ke Pengetahuan Komunitas dengan label terverifikasi
              </p>
            </div>
          </label>

          <div className="rounded-2xl bg-[#F8F9F7] border border-[#ECEFEA] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E6EAE2] flex items-center justify-center shrink-0 text-[#5E7D16]">
                <Radar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1A1D18]">
                  Kirim peringatan dini
                </p>
                <p className="text-[11px] text-[#7A8274] mt-0.5 leading-snug">
                  Ke petani {kasusData.crop.toLowerCase()} radius 5 km, tanpa
                  identitas pelapor
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={sendEarlyWarning}
              onClick={() => setSendEarlyWarning((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                sendEarlyWarning ? "bg-[#82B21D]" : "bg-[#E2E6DE]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                  sendEarlyWarning ? "translate-x-5.5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim tinjauan</span>
          </button>
        </form>
      </div>

      {/* =====================================================================
          MODAL: TINJAUAN TERKIRIM (GAMBAR 3)
      ===================================================================== */}
      {isSubmittedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsSubmittedModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[28px] bg-white p-6 sm:p-7 shadow-2xl text-center relative"
          >
            <button
              type="button"
              onClick={() => setIsSubmittedModalOpen(false)}
              aria-label="Tutup"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 mx-auto rounded-full bg-[#82B21D] text-white flex items-center justify-center shadow-sm">
              <Check className="w-7 h-7" strokeWidth={2.5} />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#1A1D18] mt-4">
              Tinjauan terkirim
            </h2>
            <p className="text-xs text-[#636B5D] mt-2 leading-relaxed">
              Petani menerima rekomendasimu. Petani{" "}
              {kasusData.crop.toLowerCase()} di radius 5 km mendapat peringatan
              dini.
            </p>

            <div className="mt-5 rounded-2xl bg-[#F8F9F7] p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A8274]">Kasus</span>
                <span className="font-bold text-[#1A1D18]">{kasusData.id}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A8274]">Diagnosis akhir</span>
                <span className="font-bold text-[#1A1D18]">
                  {finalDiagnosis || kasusData.title}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A8274]">Peringatan dikirim ke</span>
                <span className="font-bold text-[#1A1D18]">
                  {sendEarlyWarning ? "9 petani" : "Tidak dikirim"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#7A8274]">Pengetahuan Komunitas</span>
                <span className="font-bold text-[#5E7D16]">
                  {makeTopAnswer ? "Disimpan" : "Tidak disimpan"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5">
              <button
                type="button"
                onClick={() => router.push("/petani/penyuluh")}
                className="py-2.5 rounded-xl border border-[#E6EAE2] text-xs font-semibold text-[#1A1D18] hover:bg-gray-50 cursor-pointer"
              >
                Ke antrean
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSubmittedModalOpen(false);
                  router.push("/petani/penyuluh");
                }}
                className="py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold transition cursor-pointer"
              >
                Kasus berikutnya
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
