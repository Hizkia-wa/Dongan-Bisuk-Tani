"use client";

import React, { useState, useRef } from "react";
import { X, ScanLine, Users, Sparkles, Check, Camera, Send } from "lucide-react";

export type QuestionTarget = "ai" | "komunitas" | "keduanya";
export type QuestionCommodity = "Cabai" | "Tomat" | "Bawang merah";

export interface NewQuestionPayload {
  target: QuestionTarget;
  title: string;
  detail: string;
  commodity: QuestionCommodity;
  photoUrl?: string;
  showName: boolean;
}

interface AjukanPertanyaanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: NewQuestionPayload) => void;
}

const commodityOptions: QuestionCommodity[] = [
  "Cabai",
  "Tomat",
  "Bawang merah",
];

const defaultSamplePhoto =
  "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=300&q=80";

export default function AjukanPertanyaanModal({
  isOpen,
  onClose,
  onSubmit,
}: AjukanPertanyaanModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [target, setTarget] = useState<QuestionTarget>("ai");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [commodity, setCommodity] = useState<QuestionCommodity>("Cabai");
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    defaultSamplePhoto
  );
  const [showName, setShowName] = useState(false);

  if (!isOpen) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      target,
      title: title.trim(),
      detail: detail.trim(),
      commodity,
      photoUrl: photoPreview || undefined,
      showName,
    });

    // Reset form setelah terkirim
    setTitle("");
    setDetail("");
    setTarget("ai");
    setCommodity("Cabai");
    setShowName(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-ajukan-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white p-6 sm:p-7 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <h2
            id="modal-ajukan-title"
            className="text-lg sm:text-[20px] font-bold tracking-tight text-[#1A1D18]"
          >
            Ajukan pertanyaan
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          {/* 1. Tanya ke siapa? */}
          <div>
            <label className="block text-xs font-semibold text-[#1A1D18] mb-2">
              Tanya ke siapa?
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Pilihan AI */}
              <button
                type="button"
                onClick={() => setTarget("ai")}
                className={`flex items-center justify-between gap-2.5 p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  target === "ai"
                    ? "border-[1.5px] border-[#82B21D] bg-[#F9FBF6]"
                    : "border-[#E6EAE2] bg-white hover:border-[#D4DEC6]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      target === "ai"
                        ? "bg-[#82B21D] text-white"
                        : "bg-[#EEF4E4] text-[#4A6B11]"
                    }`}
                  >
                    <ScanLine className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                      AI
                    </p>
                    <p className="text-[11px] text-[#636B5D] truncate">
                      Jawaban instan, analisis awal
                    </p>
                  </div>
                </div>

                <span
                  className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                    target === "ai"
                      ? "bg-[#82B21D]"
                      : "border border-[#D5DBD0] bg-white"
                  }`}
                />
              </button>

              {/* Pilihan Komunitas */}
              <button
                type="button"
                onClick={() => setTarget("komunitas")}
                className={`flex items-center justify-between gap-2.5 p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  target === "komunitas"
                    ? "border-[1.5px] border-[#82B21D] bg-[#F9FBF6]"
                    : "border-[#E6EAE2] bg-white hover:border-[#D4DEC6]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      target === "komunitas"
                        ? "bg-[#82B21D] text-white"
                        : "bg-[#EEF4E4] text-[#4A6B11]"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                      Komunitas
                    </p>
                    <p className="text-[11px] text-[#636B5D] truncate">
                      Petani &amp; penyuluh menjawab
                    </p>
                  </div>
                </div>

                <span
                  className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                    target === "komunitas"
                      ? "bg-[#82B21D]"
                      : "border border-[#D5DBD0] bg-white"
                  }`}
                />
              </button>

              {/* Pilihan Keduanya */}
              <button
                type="button"
                onClick={() => setTarget("keduanya")}
                className={`flex items-center justify-between gap-2.5 p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  target === "keduanya"
                    ? "border-[1.5px] border-[#82B21D] bg-[#F9FBF6]"
                    : "border-[#E6EAE2] bg-white hover:border-[#D4DEC6]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      target === "keduanya"
                        ? "bg-[#82B21D] text-white"
                        : "bg-[#EEF4E4] text-[#4A6B11]"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                      Keduanya
                    </p>
                    <p className="text-[11px] text-[#636B5D] truncate">
                      AI &amp; komunitas
                    </p>
                  </div>
                </div>

                <span
                  className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                    target === "keduanya"
                      ? "bg-[#82B21D]"
                      : "border border-[#D5DBD0] bg-white"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 2. Judul pertanyaan */}
          <div>
            <label
              htmlFor="question-title"
              className="block text-xs font-medium text-[#1A1D18] mb-1.5"
            >
              Judul pertanyaan
            </label>
            <input
              id="question-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tulis singkat masalahmu"
              className="w-full rounded-xl bg-white border border-[#E6EAE2] focus:border-[#82B21D] px-3.5 py-2.5 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none transition"
            />
          </div>

          {/* 3. Ceritakan detailnya */}
          <div>
            <label
              htmlFor="question-detail"
              className="block text-xs font-medium text-[#1A1D18] mb-1.5"
            >
              Ceritakan detailnya
            </label>
            <textarea
              id="question-detail"
              rows={3}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Sejak kapan, berapa luas, apa yang sudah dicoba..."
              className="w-full rounded-xl bg-white border border-[#E6EAE2] focus:border-[#82B21D] p-3.5 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#9BA395] focus:outline-none transition resize-none"
            />
          </div>

          {/* 4. Tanaman & Unggah Foto */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-0.5">
            <div>
              <label className="block text-xs font-medium text-[#1A1D18] mb-2">
                Tanaman
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {commodityOptions.map((item) => {
                  const isSelected = commodity === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCommodity(item)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                        isSelected
                          ? "bg-[#82B21D] text-white shadow-2xs"
                          : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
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

            {/* Thumbnail Preview + Dashed Foto Button */}
            <div className="flex items-center gap-2.5 self-start sm:self-end">
              {photoPreview && (
                <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#E6EAE2] shrink-0 group">
                  <img
                    src={photoPreview}
                    alt="Pratinjau foto tanaman"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    title="Hapus foto"
                    className="absolute inset-0 bg-black/45 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-14 h-14 rounded-xl border border-dashed border-[#D5DBD0] hover:border-[#82B21D] hover:bg-[#F9FBF6] flex flex-col items-center justify-center gap-1 text-[#5C6457] transition cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4" strokeWidth={1.8} />
                <span className="text-[10px] font-medium">Foto</span>
              </button>
            </div>
          </div>

          {/* 5. Toggle Tampilkan nama saya */}
          <div className="rounded-2xl border border-[#E6EAE2] px-4 py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                Tampilkan nama saya
              </p>
              <p className="text-[11px] text-[#7A8274] mt-0.5">
                Jika mati, tampil sebagai &quot;Petani Kec. Berastagi&quot;
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={showName}
              onClick={() => setShowName(!showName)}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                showName ? "bg-[#82B21D]" : "bg-[#E5E7EB]"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  showName ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* 6. Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim pertanyaan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}