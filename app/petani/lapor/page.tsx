"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AnalisisLoadingCard from "@/components/lapor/AnalisisLoadingCard";
import HasilAnalisisView from "@/components/lapor/HasilAnalisisView";

import {
  ArrowLeft,
  Bell,
  Sprout,
  Check,
  Mic,
  Square,
  MapPin,
  Camera,
  Image as ImageIcon,
  RefreshCw,
  HelpCircle,
  ScanLine,
  WifiOff,
  Save,
  UploadCloud,
} from "lucide-react";

interface OfflineReportDraft {
  id: string;
  crop: string;
  growthStage: string;
  symptoms: string;
  description: string;
  district: string;
  image: string;
  savedAt: string;
}

const OFFLINE_REPORTS_KEY = "dbt_offline_reports";

const cropOptions = ["Cabai merah", "Bawang merah", "Lainnya"] as const;

const growthStages = [
  "Persemaian",
  "Vegetatif",
  "Berbunga",
  "Berbuah",
  "Panen",
] as const;

const symptomOptions = [
  "Bercak cekung di buah",
  "Buah busuk",
  "Bercak cokelat di daun",
  "Daun menguning",
  "Layu",
  "Daun keriting",
  "Ada serangga",
] as const;

const districtOptions = [
  "Kec. Berastagi, Kab. Karo",
  "Kec. Merdeka, Kab. Karo",
  "Kec. Simpang Empat, Kab. Karo",
  "Kec. Tigapanah, Kab. Karo",
];

const defaultPhotos = [
  "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80",
];

export default function LaporMasalahPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Form states
  const [selectedCrop, setSelectedCrop] = useState<string>("Cabai merah");
  const [customCrop, setCustomCrop] = useState<string>("");
  const [selectedStage, setSelectedStage] = useState<string>("Berbuah");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    "Bercak cekung di buah",
    "Buah busuk",
  ]);
  const [description, setDescription] = useState<string>("");

  // Voice simulation state
  const [isRecording, setIsRecording] = useState<boolean>(false);

  // Location state
  const [location, setLocation] = useState<string>("Kec. Berastagi, Kab. Karo");
  const [isEditingLocation, setIsEditingLocation] = useState<boolean>(false);

  // Photo state
  const [photos, setPhotos] = useState<string[]>(defaultPhotos);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);

  // Loading & notification state
  const [step, setStep] = useState<"form" | "loading" | "result">("form");
  const [showNotif, setShowNotif] = useState<boolean>(false);

  // Offline state (FR-15)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [offlineDrafts, setOfflineDrafts] = useState<OfflineReportDraft[]>(
    () => {
      if (typeof window === "undefined") return [];
      try {
        const raw = window.localStorage.getItem(OFFLINE_REPORTS_KEY);
        return raw ? (JSON.parse(raw) as OfflineReportDraft[]) : [];
      } catch {
        return [];
      }
    }
  );
  const [offlineToast, setOfflineToast] = useState<string | null>(null);

  const syncOfflineDrafts = useCallback(async (draftsToSync: OfflineReportDraft[]) => {
    if (draftsToSync.length === 0) return;
    const remaining: OfflineReportDraft[] = [];
    let syncedCount = 0;

    for (const draft of draftsToSync) {
      try {
        const res = await fetch("/api/kasus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `Laporan ${draft.crop}`,
            block: "Blok A",
            crop: draft.crop,
            district: draft.district,
            aiPrediction: "Tersimpan offline · Menunggu tinjauan",
            aiSummary: `Laporan ${draft.crop} (${draft.growthStage}) disimpan offline pada ${draft.savedAt}.`,
            growthStage: draft.growthStage,
            symptoms: draft.symptoms || draft.description,
            image: draft.image,
          }),
        });
        if (res.ok) {
          syncedCount += 1;
        } else {
          remaining.push(draft);
        }
      } catch {
        remaining.push(draft);
      }
    }

    setOfflineDrafts(remaining);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          OFFLINE_REPORTS_KEY,
          JSON.stringify(remaining)
        );
      } catch {
        // Abaikan error storage
      }
    }
    if (syncedCount > 0) {
      setOfflineToast(
        `${syncedCount} laporan offline berhasil disinkronkan ke Kasus Saya.`
      );
      setTimeout(() => setOfflineToast(null), 4000);
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      try {
        const raw = window.localStorage.getItem(OFFLINE_REPORTS_KEY);
        const drafts = raw ? (JSON.parse(raw) as OfflineReportDraft[]) : [];
        if (drafts.length > 0) {
          void syncOfflineDrafts(drafts);
        }
      } catch {
        // Abaikan
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncOfflineDrafts]);

  const handleSaveOffline = () => {
    const cropLabel =
      selectedCrop === "Lainnya" && customCrop.trim()
        ? customCrop.trim()
        : selectedCrop;
    const draft: OfflineReportDraft = {
      id: `OFF-${Date.now()}`,
      crop: cropLabel,
      growthStage: selectedStage,
      symptoms: selectedSymptoms.join(", "),
      description: description.trim(),
      district: location,
      image: photos[activePhotoIndex] || defaultPhotos[0],
      savedAt: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const nextDrafts = [draft, ...offlineDrafts];
    setOfflineDrafts(nextDrafts);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          OFFLINE_REPORTS_KEY,
          JSON.stringify(nextDrafts)
        );
      } catch {
        // Abaikan error storage
      }
    }
    setOfflineToast(
      "Laporan disimpan secara offline di perangkat. Akan otomatis tersinkron saat internet tersambung."
    );
    setTimeout(() => setOfflineToast(null), 4000);
  };

  const handleAnalyze = () => {
    if (!isOnline) {
      handleSaveOffline();
      return;
    }
    setStep("loading");
  };

  const handleCompleteAnalysis = useCallback(() => {
    setStep("result");
  }, []);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom]
    );
  };

  const handleVoiceToggle = () => {
    if (!isRecording) {
      setIsRecording(true);
    } else {
      setIsRecording(false);
      const sampleTranscription =
        "Bercak cekung kehitaman muncul di buah cabai sejak 3 hari lalu setelah hujan deras sore hari.";
      setDescription((prev) =>
        prev ? `${prev} ${sampleTranscription}` : sampleTranscription
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPhotos((prev) => {
      const updated = [...prev];
      updated[activePhotoIndex] = previewUrl;
      return updated;
    });
  };

  const handleCyclePhoto = () => {
    setActivePhotoIndex((prev) => (prev + 1) % photos.length);
  };

  // Ambil nama kecamatan dari string lokasi (mis. "Berastagi")
  const districtName =
    location.replace(/^Kec\.\s*/i, "").split(",")[0] || "Berastagi";

  // Tampilkan layar pemindaian AI (W-C3 / W-C4) saat proses analisis berjalan

  if (step === "loading") {
    return (
      <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
        <AnalisisLoadingCard
          photoUrl={photos[activePhotoIndex]}
          district={districtName}
          onComplete={handleCompleteAnalysis}
        />
      </main>
    );
  }

  if (step === "result") {
    return (
      <HasilAnalisisView
        photoUrl={photos[activePhotoIndex]}
        cropName={
          selectedCrop === "Lainnya" && customCrop.trim()
            ? customCrop.trim()
            : selectedCrop
        }
        growthStage={selectedStage}
        district={districtName}
        onBackToForm={() => setStep("form")}
      />
    );
  }

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/petani/beranda"
            aria-label="Kembali ke beranda"
            className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4 text-[#1A1D18]" />
          </Link>

          <div>
            <h1 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#1A1D18] leading-tight">
              Lapor masalah tanaman
            </h1>
            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
              Lengkapi foto dan gejala. AI memberi analisis awal, penyuluh bisa
              memastikan.
            </p>
          </div>
        </div>

        {/* Notification Bell */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowNotif(!showNotif)}
            aria-label="Notifikasi"
            className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center relative transition cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#1A1D18]" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E5484D]" />
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E6EAE2] shadow-lg p-4 z-30">
              <p className="text-xs font-bold text-[#1A1D18]">
                Notifikasi Kebun
              </p>
              <p className="mt-2 p-2.5 rounded-xl bg-[#F5F8EE] text-xs text-[#1A1D18]">
                Peringatan dini: 12 laporan antraknosa cabai terdeteksi di
                sekitar Berastagi.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN CONTENT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-7 items-start">
        {/* LEFT COLUMN: FORM DETAIL GEJALA (7 cols) */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E6EAE2] p-6 sm:p-7 space-y-6">
          {/* 1. Jenis tanaman */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-[#1A1D18]">
                Jenis tanaman
              </label>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-medium">
                <Sprout className="w-3 h-3" />
                <span>Dari Lahan Saya</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              {cropOptions.map((crop) => {
                const isSelected = selectedCrop === crop;
                return (
                  <button
                    key={crop}
                    type="button"
                    onClick={() => setSelectedCrop(crop)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                    <span>{crop}</span>
                  </button>
                );
              })}
            </div>

            {selectedCrop === "Lainnya" && (
              <input
                type="text"
                value={customCrop}
                onChange={(e) => setCustomCrop(e.target.value)}
                placeholder="Tulis nama komoditas tanaman (contoh: Tomat, Kentang)"
                className="mt-3 w-full rounded-xl bg-[#F8F9F7] border border-[#E2E8D8] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none transition"
              />
            )}
          </div>

          {/* 2. Fase pertumbuhan */}
          <div>
            <label className="block text-sm font-bold text-[#1A1D18]">
              Fase pertumbuhan
            </label>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              {growthStages.map((stage) => {
                const isSelected = selectedStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setSelectedStage(stage)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                    <span>{stage}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Gejala yang terlihat */}
          <div>
            <label className="block text-sm font-bold text-[#1A1D18]">
              Gejala yang terlihat
            </label>
            <p className="text-xs text-[#636B5D] mt-1">
              Pilih semua yang sesuai. Klik untuk memilih atau membatalkan.
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              {symptomOptions.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                    <span>{symptom}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Ceritakan gejalanya */}
          <div>
            <label
              htmlFor="symptom-notes"
              className="block text-xs font-medium text-[#1A1D18] mb-2"
            >
              Ceritakan gejalanya
            </label>
            <textarea
              id="symptom-notes"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: bercak muncul 3 hari lalu setelah hujan..."
              className="w-full rounded-2xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white p-4 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none transition resize-none"
            />
          </div>

          {/* 5. Rekam suara */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold shrink-0 transition cursor-pointer ${
                isRecording
                  ? "bg-[#FEECEC] text-[#DC2626] border border-[#FECACA]"
                  : "bg-[#EEF4E4] hover:bg-[#E2ECD0] text-[#2C3128]"
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Berhenti merekam...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-[#4A6B11]" />
                  <span>Rekam suara</span>
                </>
              )}
            </button>

            <p className="text-xs text-[#636B5D] leading-relaxed">
              {isRecording
                ? "Mendengarkan cerita keluhan kebunmu... klik tombol untuk ubah ke teks."
                : "Lebih mudah bercerita? Rekam suara, sistem mengubahnya menjadi teks."}
            </p>
          </div>

          {/* 6. Lokasi umum */}
          <div className="rounded-2xl bg-[#F8F9F7] border border-[#ECEFEA] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#5E7D16]" />
                </div>
                <div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#1A1D18]">
                    {location}
                  </p>
                  <p className="text-[11px] text-[#7A8274] mt-0.5">
                    Hanya lokasi umum yang dibagikan
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingLocation(!isEditingLocation)}
                className="text-xs font-semibold text-[#5E7D16] hover:underline cursor-pointer shrink-0"
              >
                {isEditingLocation ? "Selesai" : "Ubah"}
              </button>
            </div>

            {isEditingLocation && (
              <div className="mt-3 pt-3 border-t border-[#E6EAE2] flex flex-wrap gap-2">
                {districtOptions.map((dist) => (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => {
                      setLocation(dist);
                      setIsEditingLocation(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                      location === dist
                        ? "bg-[#82B21D] text-white"
                        : "bg-white border border-[#E2E8D8] text-[#2C3128] hover:border-[#82B21D]"
                    }`}
                  >
                    {dist}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: FOTO TANAMAN, INFO BOX & SUBMIT CTA (5 cols) */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Card 1: Foto tanaman */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-sm font-bold text-[#1A1D18]">Foto tanaman</h2>

            {/* Main Photo Preview */}
            <div className="relative mt-3.5 w-full aspect-[16/11] rounded-2xl overflow-hidden bg-[#EEF4E4]">
              <img
                src={photos[activePhotoIndex]}
                alt={`Foto tanaman ${activePhotoIndex + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Top-left Pill Badge */}
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-semibold text-[#1A1D18] shadow-xs">
                <Camera className="w-3.5 h-3.5 text-[#1A1D18]" />
                <span>
                  Foto {activePhotoIndex + 1} dari {photos.length}
                </span>
              </div>

              {/* Bottom-right Cycle/Retake Photo Button */}
              <button
                type="button"
                onClick={handleCyclePhoto}
                title="Ganti pratinjau foto"
                aria-label="Ganti pratinjau foto"
                className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-gray-50 text-[#1A1D18] shadow-md flex items-center justify-center transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Two Dashed Upload Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-3.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-2xl border border-dashed border-[#D5DBD0] hover:border-[#82B21D] hover:bg-[#F9FBF6] py-5 px-3 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer"
              >
                <Camera className="w-5 h-5 text-[#4A6B11]" strokeWidth={1.8} />
                <span className="text-xs font-medium text-[#2C3128]">
                  Ambil foto daun
                </span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-2xl border border-dashed border-[#D5DBD0] hover:border-[#82B21D] hover:bg-[#F9FBF6] py-5 px-3 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer"
              >
                <ImageIcon
                  className="w-5 h-5 text-[#4A6B11]"
                  strokeWidth={1.8}
                />
                <span className="text-xs font-medium text-[#2C3128]">
                  Unggah dari komputer
                </span>
              </button>
            </div>

            {/* Helper Caption */}
            <div className="flex items-center gap-2 mt-3.5 text-xs text-[#636B5D]">
              <HelpCircle className="w-4 h-4 text-[#7A8274] shrink-0" />
              <span>Foto dari dekat bagian yang bergejala, di tempat terang.</span>
            </div>
          </div>

          {/* Card 2: Setelah dikirim */}
          <div className="rounded-2xl bg-[#F2F6EA] border border-[#E3ECD4] p-6">
            <h2 className="text-sm font-bold text-[#1A1D18]">
              Setelah dikirim
            </h2>

            <ol className="mt-3.5 space-y-3">
              {[
                "AI memberi kemungkinan penyebab dan alasannya",
                "Kamu bisa meneruskan ke penyuluh",
                "Petani sekitar dapat peringatan tanpa identitasmu",
              ].map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-xs sm:text-[13px] text-[#353B31] leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-[#82B21D] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Offline & Sync Banner */}
          {(!isOnline || offlineDrafts.length > 0 || offlineToast) && (
            <div className="rounded-2xl bg-[#FEF6E7] border border-[#FDE68A] p-4 space-y-2">
              {!isOnline && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309]">
                  <WifiOff className="w-4 h-4 shrink-0" />
                  <span>
                    Perangkat sedang offline. Laporan dapat disimpan lokal terlebih
                    dahulu.
                  </span>
                </div>
              )}
              {offlineToast && (
                <p className="text-xs font-medium text-[#4A6B11]">
                  {offlineToast}
                </p>
              )}
              {offlineDrafts.length > 0 && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-medium text-[#92400E]">
                    {offlineDrafts.length} laporan tersimpan offline
                  </span>
                  {isOnline && (
                    <button
                      type="button"
                      onClick={() => void syncOfflineDrafts(offlineDrafts)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FDE68A] text-[11px] font-semibold text-[#92400E] hover:bg-[#FFFBEB] cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Sinkronkan</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Primary Submit CTA */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleAnalyze}
              className="w-full py-3.5 px-6 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-sm inline-flex items-center justify-center gap-2.5 transition cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              <span>
                {isOnline ? "Analisis dengan AI" : "Simpan laporan offline"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSaveOffline}
              className="w-full py-2.5 px-5 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-semibold text-[#2C3128] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#5E7D16]" />
              <span>Simpan draft offline</span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}