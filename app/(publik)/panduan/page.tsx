"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Camera, Check, WifiOff } from "lucide-react";

const guideSteps = [
  {
    number: 1,
    title: "Daftar dan atur lahan",
    desc: "Pilih peran, isi nomor HP, lalu catat komoditas dan kecamatan kebunmu.",
  },
  {
    number: 2,
    title: "Foto bagian yang bergejala",
    desc: "Ambil 1–3 foto dari dekat di tempat terang, lalu pilih fase tanam dan gejala yang terlihat.",
  },
  {
    number: 3,
    title: "Baca analisis awal",
    desc: "AI menunjukkan kemungkinan penyebab, tingkat keyakinan, dan alasannya. Ini analisis awal, bukan diagnosis pasti.",
  },
  {
    number: 4,
    title: "Penyuluh memastikan",
    desc: "Kasus diteruskan ke penyuluh atau POPT untuk disetujui, dikoreksi, atau dikunjungi.",
  },
  {
    number: 5,
    title: "Catat hasil penanganan",
    desc: "Laporkan apakah tanaman membaik agar petani lain bisa belajar dari kasusmu.",
  },
];

const photoTips = [
  "Dekatkan kamera ke bagian yang sakit, satu bagian per foto",
  "Ambil di tempat terang, hindari bayangan tangan",
  "Sertakan satu foto daun atau buah yang masih sehat",
];

export default function PanduanPage() {
  const [activeStep, setActiveStep] = useState<number>(1);

  return (
    <div className="flex-1 bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      {/* =====================================================================
          SECTION HERO HEADER (SOFT SAGE BACKGROUND - MENYATU DENGAN NAVBAR)
      ===================================================================== */}
      <div className="bg-[#EEF4E4] pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-10 md:pt-14">
          <div className="max-w-xl space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight leading-[1.12] text-[#1A1D18]">
              Cara memakai Dongan Bisuk Tani
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6457]">
              Dari foto tanaman sampai hasil penanganan yang bisa dipelajari
              petani lain. Panduan ini bisa dibaca tanpa akun.
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 2: LANGKAH PANDUAN & PANEL TIPS
      ===================================================================== */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-12 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: 5 Interactive Steps */}
          <div className="lg:col-span-7 divide-y divide-[#ECEFEA]">
            {guideSteps.map((step) => {
              const isSelected = activeStep === step.number;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStep(step.number)}
                  className="w-full text-left py-6 first:pt-2 last:pb-2 flex items-start gap-5 group cursor-pointer transition"
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[#82B21D] text-white shadow-sm"
                        : "bg-[#EEF4E4] text-[#2C3128] group-hover:bg-[#E2ECD0]"
                    }`}
                  >
                    {step.number}
                  </span>

                  <div className="pt-0.5">
                    <h2 className="text-base font-bold text-[#1A1D18] group-hover:text-[#5E7D16] transition-colors">
                      {step.title}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-[#5C6457] mt-1.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Tips Cards & CTA */}
          <aside className="lg:col-span-5 space-y-5">
            {/* Card 1: Foto yang mudah dianalisis */}
            <div className="rounded-2xl bg-[#F5F8EE] border border-[#E3ECD4] p-6">
              <div className="flex items-center gap-2.5 text-[#1A1D18]">
                <Camera className="w-5 h-5 text-[#1A1D18]" strokeWidth={1.9} />
                <h3 className="text-[15px] font-bold">
                  Foto yang mudah dianalisis
                </h3>
              </div>

              <ul className="mt-4 space-y-3">
                {photoTips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#353B31] leading-relaxed"
                  >
                    <Check
                      className="w-4 h-4 text-[#1A1D18] shrink-0 mt-0.5"
                      strokeWidth={2.2}
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Card 2: Offline Mode Info */}
            <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
              <div className="flex items-center gap-2.5 text-[#1A1D18]">
                <WifiOff className="w-5 h-5 text-[#1A1D18]" strokeWidth={1.9} />
                <h3 className="text-[15px] font-bold">
                  Tidak ada sinyal di kebun?
                </h3>
              </div>
              <p className="mt-2.5 text-xs sm:text-[13px] text-[#5C6457] leading-relaxed">
                Di aplikasi seluler, laporan tetap tersimpan di HP dan terkirim
                otomatis saat sinyal kembali.
              </p>
            </div>

            {/* Primary CTA Button */}
            <Link
              href="/masuk"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-sm transition"
            >
              <Camera className="w-4 h-4" />
              <span>Masuk untuk mulai melapor</span>
            </Link>
          </aside>
        </div>
      </main>
    </div>
  );
}