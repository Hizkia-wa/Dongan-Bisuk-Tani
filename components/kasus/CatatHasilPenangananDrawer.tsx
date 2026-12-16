"use client";

import React, { useState, useRef } from "react";
import {
  X,
  Check,
  Calendar,
  Camera,
  BookOpen,
} from "lucide-react";

const actionOptions = [
  "Buang daun bergejala",
  "Semprot fungisida",
  "Perbaiki drainase",
  "Atur jarak tanam",
  "Lainnya",
] as const;

const outcomeOptions = [
  "Membaik",
  "Sebagian membaik",
  "Belum membaik",
  "Memburuk",
] as const;

export interface TreatmentSubmission {
  actions: string[];
  date: string;
  outcome: string;
  afterPhotoUrl: string | null;
  communityNote: string;
  shareToCommunity: boolean;
}

interface CatatHasilPenangananDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  caseId: string;
  caseTitle: string;
  beforePhotoUrl: string;
  onSave: (data: TreatmentSubmission) => void;
}

export default function CatatHasilPenangananDrawer({
  isOpen,
  onClose,
  caseId,
  caseTitle,
  beforePhotoUrl,
  onSave,
}: CatatHasilPenangananDrawerProps) {
  const afterPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedActions, setSelectedActions] = useState<string[]>([
    "Buang daun bergejala",
    "Semprot fungisida",
    "Atur jarak tanam",
  ]);
  const [customAction, setCustomAction] = useState("");
  const [treatmentDate, setTreatmentDate] = useState("");
  const [selectedOutcome, setSelectedOutcome] = useState<string>("Membaik");
  const [afterPhotoUrl, setAfterPhotoUrl] = useState<string | null>(null);
  const [communityNote, setCommunityNote] = useState("");
  const [shareToCommunity, setShareToCommunity] = useState(true);

  if (!isOpen) return null;

  const toggleAction = (action: string) => {
    setSelectedActions((prev) =>
      prev.includes(action)
        ? prev.filter((item) => item !== action)
        : [...prev, action]
    );
  };

  const handleAfterPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAfterPhotoUrl(URL.createObjectURL(file));
  };

  const formatDisplayDate = (isoDate: string) => {
    if (!isoDate) return "";
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedActions = selectedActions.map((item) =>
      item === "Lainnya" && customAction.trim() ? customAction.trim() : item
    );

    onSave({
      actions: resolvedActions,
      date: formatDisplayDate(treatmentDate),
      outcome: selectedOutcome,
      afterPhotoUrl,
      communityNote: communityNote.trim(),
      shareToCommunity,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-catat-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] h-full bg-white shadow-2xl flex flex-col justify-between overflow-hidden"
      >
        {/* ===================================================================
            HEADER DRAWER
        =================================================================== */}
        <div className="px-6 sm:px-7 pt-6 pb-4 flex items-start justify-between gap-3 shrink-0">
          <div>
            <h2
              id="drawer-catat-title"
              className="text-lg sm:text-[20px] font-bold tracking-tight text-[#1A1D18]"
            >
              Catat hasil penanganan
            </h2>
            <p className="text-xs text-[#636B5D] mt-0.5">
              {caseTitle} · {caseId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] hover:text-[#1A1D18] shrink-0 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ===================================================================
            FORM CONTENT (SCROLLABLE)
        =================================================================== */}
        <form
          id="form-catat-penanganan"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 sm:px-7 py-2 space-y-5"
        >
          {/* 1. Tindakan yang dilakukan */}
          <div>
            <label className="block text-xs sm:text-[13px] font-bold text-[#1A1D18]">
              Tindakan yang dilakukan
            </label>

            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              {actionOptions.map((action) => {
                const isSelected = selectedActions.includes(action);
                return (
                  <button
                    key={action}
                    type="button"
                    onClick={() => toggleAction(action)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "bg-white text-[#1A1D18] border border-[#E2E8D8] hover:border-[#82B21D]"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                    <span>{action}</span>
                  </button>
                );
              })}
            </div>

            {selectedActions.includes("Lainnya") && (
              <input
                type="text"
                value={customAction}
                onChange={(e) => setCustomAction(e.target.value)}
                placeholder="Tulis tindakan lainnya..."
                className="mt-2.5 w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2 text-xs text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none"
              />
            )}
          </div>

          {/* 2. Tanggal penanganan */}
          <div>
            <label
              htmlFor="tanggal-penanganan"
              className="block text-xs font-medium text-[#636B5D] mb-2"
            >
              Tanggal penanganan
            </label>

            <div
              onClick={() => dateInputRef.current?.showPicker?.()}
              className="relative flex items-center gap-2.5 w-full rounded-xl bg-white border border-[#E6EAE2] hover:border-[#82B21D] px-3.5 py-2.5 cursor-pointer transition"
            >
              <Calendar className="w-4 h-4 text-[#7A8274] shrink-0" />
              <span
                className={`text-xs sm:text-[13px] ${
                  treatmentDate ? "text-[#1A1D18] font-medium" : "text-[#9BA395]"
                }`}
              >
                {treatmentDate
                  ? formatDisplayDate(treatmentDate)
                  : "Pilih tanggal"}
              </span>

              <input
                ref={dateInputRef}
                id="tanggal-penanganan"
                type="date"
                value={treatmentDate}
                onChange={(e) => setTreatmentDate(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Hasil setelah beberapa hari */}
          <div>
            <label className="block text-xs sm:text-[13px] font-bold text-[#1A1D18]">
              Hasil setelah beberapa hari
            </label>

            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              {outcomeOptions.map((outcome) => {
                const isSelected = selectedOutcome === outcome;
                return (
                  <button
                    key={outcome}
                    type="button"
                    onClick={() => setSelectedOutcome(outcome)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "bg-white text-[#1A1D18] border border-[#E2E8D8] hover:border-[#82B21D]"
                    }`}
                  >
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                    <span>{outcome}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Foto Sebelum & Foto Sesudah */}
          <div className="flex items-center gap-3 pt-0.5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#EEF4E4] border border-[#E6EAE2] shrink-0">
              <img
                src={beforePhotoUrl}
                alt="Foto kondisi sebelum penanganan"
                className="w-full h-full object-cover"
              />
            </div>

            <input
              ref={afterPhotoInputRef}
              type="file"
              accept="image/*"
              onChange={handleAfterPhotoChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => afterPhotoInputRef.current?.click()}
              className="w-20 h-20 rounded-2xl border border-dashed border-[#D5DBD0] hover:border-[#82B21D] hover:bg-[#F9FBF6] overflow-hidden flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer shrink-0"
            >
              {afterPhotoUrl ? (
                <img
                  src={afterPhotoUrl}
                  alt="Foto sesudah penanganan"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <Camera className="w-4 h-4 text-[#7A8274]" />
                  <span className="text-[10px] font-medium text-[#636B5D] leading-tight px-1">
                    Foto sesudah
                  </span>
                </>
              )}
            </button>
          </div>

          {/* 5. Catatan untuk petani lain */}
          <div>
            <label
              htmlFor="catatan-petani-lain"
              className="block text-xs font-medium text-[#636B5D] mb-2"
            >
              Catatan untuk petani lain
            </label>
            <textarea
              id="catatan-petani-lain"
              rows={3}
              value={communityNote}
              onChange={(e) => setCommunityNote(e.target.value)}
              placeholder="Apa yang paling membantu?"
              className="w-full rounded-2xl bg-white border border-[#E6EAE2] focus:border-[#82B21D] p-3.5 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none resize-none transition"
            />
          </div>

          {/* 6. Kartu Bagikan ke Pengetahuan Komunitas */}
          <div className="rounded-2xl bg-[#F4F7EE] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white text-[#5E7D16] flex items-center justify-center shrink-0 shadow-2xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Bagikan ke Pengetahuan Komunitas
                </p>
                <p className="text-[11px] text-[#636B5D] mt-0.5 leading-snug">
                  Nama disamarkan, hanya kecamatan yang tampil
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={shareToCommunity}
              onClick={() => setShareToCommunity((prev) => !prev)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                shareToCommunity ? "bg-[#82B21D]" : "bg-[#D5DBD0]"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  shareToCommunity ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </form>

        {/* ===================================================================
            FOOTER ACTION BUTTONS
        =================================================================== */}
        <div className="px-6 sm:px-7 py-5 bg-white border-t border-[#F0F2ED] grid grid-cols-2 gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
          >
            Batal
          </button>

          <button
            type="submit"
            form="form-catat-penanganan"
            className="py-3 px-4 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.5} />
            <span>Simpan &amp; tandai selesai</span>
          </button>
        </div>
      </div>
    </div>
  );
}