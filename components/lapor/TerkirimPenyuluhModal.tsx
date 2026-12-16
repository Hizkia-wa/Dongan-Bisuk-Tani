"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Check, Radar } from "lucide-react";

interface TerkirimPenyuluhModalProps {
  isOpen: boolean;
  onClose: () => void;
  district?: string;
  caseNumber?: string;
  aiDiagnosis?: string;
}

export default function TerkirimPenyuluhModal({
  isOpen,
  onClose,
  district = "Berastagi",
  caseNumber = "KS-2611-001",
  aiDiagnosis = "Antraknosa (78%)",
}: TerkirimPenyuluhModalProps) {
  const router = useRouter();
  const [notifyNearbyFarmers, setNotifyNearbyFarmers] = useState(true);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-terkirim-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] rounded-[28px] bg-white p-6 sm:p-8 shadow-2xl"
      >
        {/* Tombol Tutup (Pojok Kanan Atas) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ikon Centang Hijau dengan Halo Lembut */}
        <div className="mx-auto w-16 h-16 rounded-full bg-[#EEF4E4] flex items-center justify-center mt-1">
          <div className="w-12 h-12 rounded-full bg-[#82B21D] text-white flex items-center justify-center shadow-2xs">
            <Check className="w-6 h-6" strokeWidth={2.6} />
          </div>
        </div>

        {/* Judul & Subjudul */}
        <div className="text-center mt-4">
          <h2
            id="modal-terkirim-title"
            className="text-lg sm:text-[20px] font-bold tracking-tight text-[#1A1D18]"
          >
            Laporan terkirim ke penyuluh
          </h2>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-2 leading-relaxed">
            Sari Ginting (PPL Kec. {district}) akan meninjau kasusmu. Kamu akan
            dapat notifikasi saat ada tanggapan.
          </p>
        </div>

        {/* Kotak Ringkasan Kasus */}
        <div className="mt-5 rounded-2xl bg-[#F8F9F7] p-4 space-y-2.5 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#636B5D]">Nomor kasus</span>
            <span className="font-bold text-[#1A1D18]">{caseNumber}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#636B5D]">Dugaan awal AI</span>
            <span className="font-bold text-[#1A1D18]">{aiDiagnosis}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#636B5D]">Status</span>
            <span className="font-semibold text-[#D97706]">
              Menunggu tinjauan
            </span>
          </div>
        </div>

        {/* Kartu Toggle Peringatkan Petani Sekitar */}
        <div className="mt-3.5 rounded-2xl border border-[#E6EAE2] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
              <Radar className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                Peringatkan petani sekitar
              </p>
              <p className="text-[11px] text-[#7A8274] mt-0.5 leading-snug">
                Tanpa nama, hanya tanaman, gejala, dan kecamatan
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={notifyNearbyFarmers}
            onClick={() => setNotifyNearbyFarmers((prev) => !prev)}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              notifyNearbyFarmers ? "bg-[#82B21D]" : "bg-[#E5E7EB]"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                notifyNearbyFarmers ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Dua Tombol Aksi Bawah */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              router.push("/petani/beranda");
            }}
            className="py-3 px-4 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
          >
            Ke Beranda
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              router.push(`/petani/kasus/${caseNumber}`);
            }}
            className="py-3 px-4 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
          >
            Lihat status kasus
          </button>
        </div>
      </div>
    </div>
  );
}