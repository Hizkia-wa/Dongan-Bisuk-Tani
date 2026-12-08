"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Camera,
  Radar,
  Smartphone,
  ShieldCheck,
  MapPin,
  Bell,
  ScanLine,
  Sprout,
  TriangleAlert,
  Check,
  Store,
  Tag,
  ArrowRight,
  Lock,
  UserCheck,
} from "lucide-react";

export default function LandingPage() {
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

  // Tutup pop-up saat tombol Escape ditekan
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsAuthDialogOpen(false);
    };
    if (isAuthDialogOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthDialogOpen]);

  const workflowSteps = [
    {
      num: "01",
      title: "Laporkan",
      desc: "Foto tanaman, pilih gejala dan fase tanam, lokasi cukup sampai kecamatan.",
      icon: Camera,
      highlighted: true,
    },
    {
      num: "02",
      title: "Analisis awal AI",
      desc: "Kemungkinan penyebab beserta alasannya. Tetap analisis awal, bukan diagnosis pasti.",
      icon: ScanLine,
      highlighted: false,
    },
    {
      num: "03",
      title: "Tinjauan penyuluh",
      desc: "Kasus yang perlu dicek diverifikasi penyuluh setempat, lengkap dengan rekomendasi.",
      icon: ShieldCheck,
      highlighted: false,
    },
    {
      num: "04",
      title: "Belajar bersama",
      desc: "Hasil penanganan dicatat dan jadi pengetahuan untuk petani di wilayah lain.",
      icon: Smartphone,
      highlighted: false,
    },
  ];

  const radarFeatures = [
    "Dicocokkan berdasarkan jenis tanaman, wilayah, dan gejala",
    "Tanpa identitas pelapor, hanya tingkat kecamatan",
    "Tren laporan 7 hari di peta Crop Radar",
  ];

  const roles = [
    {
      title: "Petani",
      subtitle: "Laporkan masalah tanaman dan pantau kasusmu.",
      icon: Sprout,
      featured: true,
      points: [
        "Analisis awal dari foto",
        "Peringatan dini sekitar kebun",
        "Tanya AI atau komunitas",
      ],
      ctaLabel: "Daftar sebagai petani",
      ctaHref: "/daftar",
    },
    {
      title: "Penyuluh Komunitas",
      subtitle:
        "Petani yang dipercaya komunitas lewat rating jawabannya, atau PPL dan POPT yang sudah terverifikasi. Meninjau kasus dan memvalidasi pengetahuan.",
      icon: ShieldCheck,
      featured: false,
      points: [
        "Antrean kasus berdasarkan urgensi",
        "Validasi atau koreksi hasil AI",
        "Kirim peringatan ke petani sekitar",
      ],
      ctaLabel: "Lihat demo penyuluh",
      ctaHref: "/penyuluh",
    },
    {
      title: "Mitra Usaha",
      subtitle: "Kenalkan produk pertanian secara bertanggung jawab.",
      icon: Store,
      featured: false,
      points: [
        "Kelola toko dan produk",
        "Promosi dengan label bersponsor",
        "Dimoderasi sebelum tayang",
      ],
      ctaLabel: "Lihat demo mitra",
      ctaHref: "/mitra",
    },
  ];

  const principles = [
    {
      icon: ScanLine,
      title: "Analisis awal, bukan diagnosis pasti",
      desc: "Setiap hasil AI menunjukkan tingkat keyakinan dan alasannya.",
    },
    {
      icon: MapPin,
      title: "Privasi lokasi",
      desc: "Lokasi kebun hanya ditampilkan sampai tingkat kecamatan.",
    },
    {
      icon: Tag,
      title: "Promosi selalu berlabel",
      desc: "Konten bersponsor tidak pernah muncul di hasil analisis AI.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      {/* =====================================================================
          SECTION HERO (SOFT SAGE BACKGROUND)
      ===================================================================== */}
      <div className="bg-[#EEF4E4] pb-16 md:pb-24">
        <main className="max-w-7xl mx-auto px-6 md:px-12 pt-10 md:pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight leading-[1.12] text-[#1A1D18]">
                Rawat kebun, lindungi panen bersama AI.
              </h1>

              <p className="text-base sm:text-[17px] leading-relaxed text-[#5C6457] max-w-xl">
                Laporkan masalah tanaman dari HP atau komputer, dapatkan analisis
                awal beserta alasannya, lalu biarkan penyuluh memastikan. Hasil
                penanganan jadi pelajaran untuk petani lain.
              </p>

              {/* Hero CTAs (Memicu Pop-up Masuk) */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAuthDialogOpen(true)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Mulai lapor masalah</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAuthDialogOpen(true)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-gray-50 text-[#1A1D18] text-sm font-semibold shadow-sm border border-[#E2E8D8] transition cursor-pointer"
                >
                  <Radar className="w-4 h-4 text-[#1A1D18]" />
                  <span>Lihat Crop Radar</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs sm:text-[13px] text-[#555E4F] font-medium">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#78A619]" />
                  <span>Bisa dari HP &amp; web</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#78A619]" />
                  <span>Ditinjau penyuluh</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#78A619]" />
                  <span>Lokasi hanya kecamatan</span>
                </div>
              </div>
            </div>

            {/* Right Column Visual Card */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[500px] aspect-square rounded-[28px] bg-[#82B21D] shadow-md">
                <div className="w-full h-full rounded-[28px] overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80"
                    alt="Hasil panen sayuran segar"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#82B21D]/45 via-transparent to-black/20 pointer-events-none" />
                </div>

                {/* Floating Pill 1: Analisis daun */}
                <div className="absolute top-[31%] left-5 sm:left-6 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-full shadow-md flex items-center gap-2 border border-white/70">
                  <ScanLine className="w-3.5 h-3.5 text-[#78A619]" />
                  <span className="text-xs font-semibold text-[#1A1D18]">
                    Analisis daun
                  </span>
                </div>

                {/* Floating Pill 2: Peringatan dini */}
                <div className="absolute bottom-[36%] right-6 sm:right-8 bg-white/95 backdrop-blur-sm px-3.5 py-2 rounded-full shadow-md flex items-center gap-2 border border-white/70">
                  <Bell className="w-3.5 h-3.5 text-[#78A619]" />
                  <span className="text-xs font-semibold text-[#1A1D18]">
                    Peringatan dini
                  </span>
                </div>

                {/* Floating Card: Antraknosa cabai */}
                <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5 bg-white rounded-2xl p-3.5 sm:p-4 shadow-lg border border-gray-100 flex items-center gap-3.5 max-w-[275px]">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0">
                    <ScanLine className="w-5 h-5 text-[#78A619]" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#636B5D] leading-tight">
                      Kemungkinan penyebab
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#1A1D18] mt-0.5">
                      Antraknosa cabai · 78%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* =====================================================================
          SECTION 2: ALUR 4 LANGKAH
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-12">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1D18]">
            Dari foto daun sampai pembelajaran komunitas
          </h2>
          <p className="text-sm sm:text-base text-[#5C6457]">
            Satu alur kasus yang menghubungkan petani, AI, penyuluh, dan komunitas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {workflowSteps.map((step) => {
            const IconComponent = step.icon;
            return (
              <div
                key={step.num}
                className={`rounded-2xl p-6 border transition ${
                  step.highlighted
                    ? "bg-[#F5F8EE] border-[#E3ECD4]"
                    : "bg-[#FAFAFA] border-[#EFEFEF] hover:border-[#DCE5CE]"
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E6ECE0] flex items-center justify-center shadow-sm">
                    <IconComponent className="w-5 h-5 text-[#659315]" />
                  </div>
                  <span className="text-xs font-semibold text-[#9BA395]">
                    {step.num}
                  </span>
                </div>

                <h3 className="font-bold text-base text-[#1A1D18]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#5C6457] mt-2 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CROP RADAR
      ===================================================================== */}
      <section
        id="crop-radar"
        className="max-w-7xl mx-auto px-6 md:px-12 py-14 md:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Radar Map Visual */}
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] rounded-[28px] overflow-hidden shadow-md bg-[#2E3B25]">
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80"
                alt="Lahan pertanian dataran tinggi dengan pemantauan Crop Radar"
                className="w-full h-full object-cover object-center brightness-90"
              />
              <div className="absolute inset-0 bg-black/15 pointer-events-none" />

              {/* Concentric Radar Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none translate-y-6">
                <div className="w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] rounded-full border border-white/35 relative flex items-center justify-center">
                  <div className="absolute inset-x-0 h-[1px] bg-white/20" />
                  <div className="absolute inset-y-0 w-[1px] bg-white/20" />

                  <div className="w-[175px] h-[175px] sm:w-[210px] sm:h-[210px] rounded-full border border-white/40 flex items-center justify-center">
                    <div className="w-[90px] h-[90px] sm:w-[110px] sm:h-[110px] rounded-full border border-white/50 bg-white/5" />
                  </div>

                  <span className="absolute top-[28%] right-[24%] w-3 h-3 rounded-full bg-[#E5484D] border-2 border-white shadow-sm" />
                  <span className="absolute top-[52%] left-[44%] w-3.5 h-3.5 rounded-full bg-[#E5484D] border-2 border-white shadow-sm" />
                  <span className="absolute bottom-[20%] left-[25%] w-3.5 h-3.5 rounded-full bg-[#E5484D] border-2 border-white shadow-sm" />
                  <span className="absolute bottom-[28%] right-[28%] w-3 h-3 rounded-full bg-[#E5484D] border-2 border-white shadow-sm" />
                </div>
              </div>

              {/* Floating Early Warning Card */}
              <div className="absolute top-4 left-4 sm:top-5 sm:left-5 bg-white/95 backdrop-blur-sm rounded-2xl p-3.5 sm:p-4 shadow-lg border border-white/70 flex items-start gap-3 max-w-[290px]">
                <div className="w-9 h-9 rounded-xl bg-[#FEF6E7] flex items-center justify-center shrink-0 mt-0.5">
                  <TriangleAlert className="w-4 h-4 text-[#D97706]" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#D97706]">
                    Peringatan dini · 5 km
                  </p>
                  <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] mt-0.5 leading-snug">
                    Antraknosa cabai meningkat di sekitarmu
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Description & Checklist */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1A1D18] leading-[1.18]">
              Waspada lebih awal dari sekitar kebunmu
            </h2>

            <p className="text-sm sm:text-base text-[#5C6457] leading-relaxed">
              Saat petani di wilayahmu melaporkan gejala serupa, kamu langsung
              diberi tahu, lengkap dengan konteks cuaca bila datanya tersedia.
            </p>

            <ul className="space-y-3.5 pt-2">
              {radarFeatures.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#82B21D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                  <span className="text-sm text-[#353B31] font-medium">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: SATU SISTEM, TIGA PERAN
      ===================================================================== */}
      <section className="bg-[#F8F9F7] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1D18]">
            Satu sistem, tiga peran
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-9">
            {roles.map((role) => {
              const IconComponent = role.icon;
              return (
                <div
                  key={role.title}
                  className={`bg-white rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition ${
                    role.featured
                      ? "border-[1.5px] border-[#82B21D] shadow-sm"
                      : "border border-[#E6EAE2]"
                  }`}
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#EEF4E4] flex items-center justify-center mb-5">
                      <IconComponent className="w-5 h-5 text-[#659315]" />
                    </div>

                    <h3 className="text-xl font-bold text-[#1A1D18]">
                      {role.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#5C6457] mt-2 leading-relaxed">
                      {role.subtitle}
                    </p>

                    <ul className="space-y-3 mt-5">
                      {role.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-center gap-2.5 text-xs sm:text-[13px] text-[#2C3128] font-medium"
                        >
                          <Check
                            className="w-4 h-4 text-[#82B21D] shrink-0"
                            strokeWidth={2.5}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-8">
                    <Link
                      href={role.ctaHref}
                      className={`block w-full text-center py-3 rounded-xl text-sm font-semibold transition ${
                        role.featured
                          ? "bg-[#82B21D] hover:bg-[#739F18] text-white shadow-sm"
                          : "bg-white hover:bg-gray-50 text-[#1A1D18] border border-[#E2E8D8]"
                      }`}
                    >
                      {role.ctaLabel}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: PRINSIP SISTEM & BANNER CTA ZAITUN
      ===================================================================== */}
      <section className="bg-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {/* 3-Column Principles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {principles.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5 text-[#659315]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1D18]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#5C6457] mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dark Olive CTA Banner */}
          <div className="mt-14 rounded-[28px] bg-[#5E7D16] px-7 py-9 sm:px-12 sm:py-11 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Mulai dampingi kebunmu hari ini
              </h2>
              <p className="text-sm sm:text-[15px] text-white/85 mt-2">
                Daftar dengan nomor HP. Akun yang sama bisa dipakai di aplikasi HP dan web.
              </p>
            </div>

            <Link
              href="/daftar"
              className="inline-flex items-center gap-2.5 bg-white hover:bg-gray-50 text-[#1A1D18] px-6 py-3.5 rounded-xl text-sm font-semibold shadow-sm transition shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
              <span>Daftar sebagai petani</span>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          POP-UP DIALOG: MASUK DULU UNTUK MEMAKAI FITUR INI (W-T3)
      ===================================================================== */}
      {isAuthDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
          onClick={() => setIsAuthDialogOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[28px] bg-white p-7 sm:p-8 shadow-2xl"
          >
            {/* Top Lock Badge */}
            <div className="w-12 h-12 rounded-2xl bg-[#EEF4E4] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#1A1D18]" strokeWidth={1.9} />
            </div>

            {/* Dialog Title & Description */}
            <h3
              id="auth-dialog-title"
              className="text-lg sm:text-[21px] font-bold tracking-tight text-[#1A1D18] mt-5"
            >
              Masuk dulu untuk memakai fitur ini
            </h3>
            <p className="text-xs sm:text-[13px] text-[#5C6457] mt-2.5 leading-relaxed">
              Melapor masalah tanaman, Crop Radar, dan diskusi komunitas
              menyimpan data lahanmu, jadi perlu akun. Panduan dan daftar
              komunitas tetap bisa kamu baca tanpa masuk.
            </p>

            {/* Stacked Actions */}
            <div className="mt-6 space-y-3">
              <Link
                href="/masuk"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-xs transition"
              >
                <UserCheck className="w-4 h-4" />
                <span>Masuk</span>
              </Link>

              <Link
                href="/daftar"
                className="w-full inline-flex items-center justify-center py-3.5 px-5 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-[#1A1D18] text-sm font-semibold transition"
              >
                Daftar akun baru
              </Link>

              <button
                type="button"
                onClick={() => setIsAuthDialogOpen(false)}
                className="w-full py-2.5 text-center text-xs sm:text-[13px] font-medium text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
              >
                Nanti saja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}