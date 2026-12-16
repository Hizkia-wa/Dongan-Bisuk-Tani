"use client";

import React, { useEffect, useState } from "react";
import { Check, Clock } from "lucide-react";

interface AnalisisLoadingCardProps {
  photoUrl?: string;
  district?: string;
  onComplete: () => void;
}

const defaultChiliPhoto =
  "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80";

export default function AnalisisLoadingCard({
  photoUrl,
  district = "Berastagi",
  onComplete,
}: AnalisisLoadingCardProps) {
  // activeStep: 0..3 menunjukkan indeks langkah yang sedang berjalan, 4 = semua selesai
  const [activeStep, setActiveStep] = useState(1);
  const [progress, setProgress] = useState(36);
  const [scanPosition, setScanPosition] = useState(12);

  const steps = [
    "Memeriksa kualitas foto",
    "Mencocokkan pola gejala",
    `Menambahkan konteks cuaca ${district}`,
    "Menyusun penjelasan",
  ];

  useEffect(() => {
    // Tahap 1 -> 2 (Tampilan awal W-C3: langkah 1 centang, langkah 2 aktif, garis laser di atas)
    const t1 = setTimeout(() => {
      setActiveStep(2);
      setProgress(64);
      setScanPosition(50);
    }, 1000);

    // Tahap 2 -> 3 (Tampilan W-C4: langkah 1-3 centang, langkah 4 aktif, garis laser di bawah)
    const t2 = setTimeout(() => {
      setActiveStep(3);
      setProgress(90);
      setScanPosition(88);
    }, 2000);

    // Tahap selesai (100%)
    const t3 = setTimeout(() => {
      setActiveStep(4);
      setProgress(100);
      setScanPosition(94);
    }, 2900);

    // Pindah otomatis ke halaman hasil analisis kasus
    const tDone = setTimeout(() => {
      onComplete();
    }, 3350);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tDone);
    };
  }, [onComplete]);

  return (
    <div className="max-w-[780px] mx-auto mt-6 sm:mt-10">
      <div className="rounded-[28px] bg-white border border-[#E6EAE2] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-7 sm:gap-9">
        {/* Kiri: Foto Tanaman + Garis Laser Pemindai */}
        <div className="relative w-full sm:w-[270px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#EEF4E4] shrink-0">
          <img
            src={photoUrl || defaultChiliPhoto}
            alt="Foto gejala tanaman yang sedang dianalisis AI"
            className="w-full h-full object-cover"
          />

          {/* Garis Pemindai Hijau & Jejak Cahaya Halus */}
          <div
            style={{ top: `${scanPosition}%` }}
            className="absolute left-0 right-0 transition-all duration-700 ease-in-out pointer-events-none"
          >
            <div className="h-10 -translate-y-full bg-gradient-to-t from-[#82B21D]/20 to-transparent" />
            <div className="h-[2px] w-full bg-[#95C922] shadow-[0_0_10px_2px_rgba(130,178,29,0.7)]" />
          </div>
        </div>

        {/* Kanan: Status, Progress Bar & Daftar Tahapan */}
        <div className="flex-1 w-full">
          <h1 className="text-xl sm:text-[22px] font-bold tracking-tight text-[#1A1D18]">
            Menganalisis foto...
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1.5 leading-relaxed">
            Biasanya hanya beberapa detik. Tetap buka halaman ini.
          </p>

          {/* Progress Bar */}
          <div className="mt-5 w-full h-1.5 rounded-full bg-[#EAECE8] overflow-hidden">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-[#82B21D] transition-all duration-700 ease-out"
            />
          </div>

          {/* 4 Langkah Analisis */}
          <ul className="mt-5 space-y-3.5">
            {steps.map((label, index) => {
              const isDone = index < activeStep;
              const isCurrent = index === activeStep;

              return (
                <li key={label} className="flex items-center gap-3">
                  {isDone ? (
                    <span className="w-5 h-5 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" strokeWidth={2.8} />
                    </span>
                  ) : isCurrent ? (
                    <span className="w-5 h-5 rounded-full bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                      <Clock className="w-3 h-3" strokeWidth={2.3} />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-[#F3F4F1] text-[#A3AA9E] flex items-center justify-center shrink-0">
                      <Clock className="w-3 h-3" strokeWidth={2.2} />
                    </span>
                  )}

                  <span
                    className={`text-xs sm:text-[13px] transition-colors ${
                      isDone || isCurrent
                        ? "font-medium text-[#1A1D18]"
                        : "text-[#9BA395]"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}