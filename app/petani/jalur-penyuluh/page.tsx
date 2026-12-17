"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotifikasiPopover from "@/components/shared/NotifikasiPopover";
import { PENYULUH_STORAGE_KEY } from "@/components/layout/PetaniSidebar";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Flag,
  HelpCircle,
  Send,
  ShieldCheck,
  Star,
  ThumbsUp,
  Upload,
  X,
} from "lucide-react";

const requirements = [
  {
    title: "Rating jawaban rata-rata 4,5 atau lebih",
    progress: 92,
    statusLabel: "Sekarang 4,6",
    done: true,
  },
  {
    title: "Dinilai oleh minimal 20 petani berbeda",
    progress: 90,
    statusLabel: "18 dari 20 petani",
    done: false,
  },
  {
    title: "30 jawaban di Konsultasi Komunitas",
    progress: 100,
    statusLabel: "34 dari 30 jawaban",
    done: true,
  },
  {
    title: "10 jawaban terpilih sebagai Top Answer",
    progress: 60,
    statusLabel: "6 dari 10 jawaban",
    done: false,
  },
  {
    title: "5 jawaban diverifikasi penyuluh atau POPT",
    progress: 100,
    statusLabel: "5 dari 5 jawaban",
    done: true,
  },
];

export default function JalurPenyuluhPage() {
  const router = useRouter();
  const skFileRef = useRef<HTMLInputElement | null>(null);

  const [isOfficialModalOpen, setIsOfficialModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  // Form verifikasi resmi
  const [nip, setNip] = useState("");
  const [instansi, setInstansi] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [skFileName, setSkFileName] = useState<string | null>(null);
  const [officialSubmittedToast, setOfficialSubmittedToast] = useState(false);

  const activatePenyuluhAndOpenQueue = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PENYULUH_STORAGE_KEY, "true");
      window.dispatchEvent(new Event("dbt-penyuluh-change"));
    }
    setIsPreviewModalOpen(false);
    router.push("/petani/penyuluh");
  };

  const handleSubmitOfficial = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PENYULUH_STORAGE_KEY, "true");
      window.dispatchEvent(new Event("dbt-penyuluh-change"));
    }
    setIsOfficialModalOpen(false);
    setOfficialSubmittedToast(true);
    setTimeout(() => setOfficialSubmittedToast(false), 4500);
  };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            href="/petani/profil"
            aria-label="Kembali ke Profil"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#1A1D18] transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1D18]">
              Jalur menjadi Penyuluh
            </h1>
            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-0.5">
              Petani yang dipercaya komunitas bisa meninjau kasus dan
              memvalidasi pengetahuan di wilayahnya.
            </p>
          </div>
        </div>

        <div className="relative shrink-0">
          <NotifikasiPopover />
        </div>
      </div>

      {officialSubmittedToast && (
        <div className="mt-4 rounded-2xl bg-[#EEF4E4] border border-[#DCE5CE] px-4 py-3 text-xs font-semibold text-[#4A6B11]">
          Pengajuan verifikasi resmi dikirim. Menu Penyuluh (Antrean tinjauan
          &amp; Tinjau kasus) kini aktif di sidebar!
        </div>
      )}

      {/* =====================================================================
          MAIN 2-COLUMN LAYOUT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Rating Summary Banner */}
          <div className="rounded-2xl bg-[#EEF4E4]/75 border border-[#DCE5CE] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="shrink-0">
              <p className="text-3xl font-bold text-[#1A1D18] leading-none">
                4,6
              </p>
              <div className="flex items-center gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= 4
                        ? "text-[#D97706] fill-[#D97706]"
                        : "text-[#D5DBD0]"
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[#636B5D] mt-1.5">
                dari 18 penilaian petani
              </p>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCE5CE] text-[11px] font-semibold text-[#1A1D18]">
                  <ThumbsUp className="w-3 h-3 text-[#5E7D16]" />
                  <span>Petani Terpercaya</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#7A8274]" />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#DCE5CE] text-[11px] font-semibold text-[#4A6B11]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5E7D16]" />
                  <span>Penyuluh Komunitas</span>
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 mt-3.5">
                <span className="h-1.5 rounded-full bg-[#82B21D]" />
                <span className="h-1.5 rounded-full bg-[#82B21D]" />
                <span className="h-1.5 rounded-full bg-[#82B21D]" />
                <span className="h-1.5 rounded-full bg-white" />
                <span className="h-1.5 rounded-full bg-white" />
              </div>

              <p className="text-xs text-[#353B31] mt-2.5">
                3 dari 5 syarat terpenuhi. Dua lagi untuk menjadi Penyuluh
                Komunitas.
              </p>
            </div>
          </div>

          {/* Syarat menjadi Penyuluh Komunitas */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Syarat menjadi Penyuluh Komunitas
            </h2>

            <div className="divide-y divide-[#F1F3EE] mt-3">
              {requirements.map((req) => (
                <div
                  key={req.title}
                  className="py-4 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 sm:w-[46%]">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        req.done
                          ? "bg-[#EEF4E4] text-[#4A6B11]"
                          : "bg-[#FEF6E7] text-[#D97706]"
                      }`}
                    >
                      {req.done ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#1A1D18] leading-snug">
                      {req.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-1">
                    <div className="flex-1 h-2 rounded-full bg-[#F1F3EE] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          req.done ? "bg-[#82B21D]" : "bg-[#D97706]"
                        }`}
                        style={{ width: `${req.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#636B5D] shrink-0 w-28 text-right">
                      {req.statusLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Card 1: Cara rating dihitung */}
          <div className="rounded-2xl bg-[#F4F7EE] border border-[#DCE5CE] p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#5E7D16]" />
              <h2 className="text-sm font-bold text-[#1A1D18]">
                Cara rating dihitung
              </h2>
            </div>

            <ul className="mt-4 space-y-2.5 text-xs text-[#353B31]">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#5E7D16] shrink-0 mt-0.5" />
                <span>
                  Petani penanya memberi 1–5 bintang setelah mencoba saranmu.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#5E7D16] shrink-0 mt-0.5" />
                <span>
                  Penilaian dari akun berumur kurang dari 30 hari bobotnya
                  setengah.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#5E7D16] shrink-0 mt-0.5" />
                <span>
                  Jawaban yang dilaporkan menyesatkan ditinjau penyuluh dan
                  tidak dihitung.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#5E7D16] shrink-0 mt-0.5" />
                <span>
                  Status ditinjau ulang tiap 3 bulan. Bisa dicabut bila rating
                  di bawah 4,0.
                </span>
              </li>
            </ul>

            <p className="text-[11px] text-[#7A8274] mt-4 leading-relaxed">
              Ambang syarat di halaman ini adalah usulan tim untuk prototipe.
            </p>
          </div>

          {/* Card 2: Penyuluh resmi */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#4A6B11] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Penyuluh resmi (PPL atau POPT)?
                </h2>
                <p className="text-[11px] text-[#636B5D] mt-0.5 leading-snug">
                  Lewati syarat dengan verifikasi SK penugasan.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOfficialModalOpen(true)}
              className="w-full mt-4 py-2.5 px-4 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs font-semibold text-[#1A1D18] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Ajukan verifikasi resmi</span>
            </button>
          </div>

          {/* Link Pratinjau (demo) */}
          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="w-full text-center text-xs font-semibold text-[#5E7D16] hover:underline inline-flex items-center justify-center gap-1 py-1 cursor-pointer"
          >
            <span>Pratinjau saat semua syarat terpenuhi (demo)</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </aside>
      </div>

      {/* =====================================================================
          MODAL 1: VERIFIKASI PENYULUH RESMI (GAMBAR 8)
      ===================================================================== */}
      {isOfficialModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOfficialModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#1A1D18]">
                Verifikasi penyuluh resmi
              </h2>
              <button
                type="button"
                onClick={() => setIsOfficialModalOpen(false)}
                aria-label="Tutup"
                className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#636B5D] mt-2 leading-relaxed">
              Untuk PPL atau POPT yang sudah bertugas. Setelah disetujui, akunmu
              langsung mendapat status Penyuluh.
            </p>

            <form onSubmit={handleSubmitOfficial} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#636B5D] mb-1">
                    NIP
                  </label>
                  <input
                    type="text"
                    required
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="Contoh: 19850312 201001 1 004"
                    className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#636B5D] mb-1">
                    Instansi
                  </label>
                  <input
                    type="text"
                    required
                    value={instansi}
                    onChange={(e) => setInstansi(e.target.value)}
                    placeholder="Contoh: BPP Kecamatan Berastagi"
                    className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#636B5D] mb-1">
                  Wilayah kerja
                </label>
                <select
                  required
                  value={wilayah}
                  onChange={(e) => setWilayah(e.target.value)}
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                >
                  <option value="">Pilih kecamatan</option>
                  <option value="Kec. Berastagi">Kec. Berastagi</option>
                  <option value="Kec. Merdeka">Kec. Merdeka</option>
                  <option value="Kec. Simpang Empat">Kec. Simpang Empat</option>
                  <option value="Kec. Tigapanah">Kec. Tigapanah</option>
                </select>
              </div>

              <input
                ref={skFileRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) =>
                  setSkFileName(e.target.files?.[0]?.name || null)
                }
                className="hidden"
              />
              <button
                type="button"
                onClick={() => skFileRef.current?.click()}
                className="w-full rounded-2xl border border-dashed border-[#82B21D] bg-[#F9FBF6] hover:bg-[#F2F7EA] py-5 px-4 flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer"
              >
                <Upload className="w-5 h-5 text-[#4A6B11]" />
                <span className="text-xs font-bold text-[#1A1D18]">
                  {skFileName ? skFileName : "Unggah SK penugasan"}
                </span>
                <span className="text-[11px] text-[#7A8274]">
                  Foto atau PDF, maksimal 5 MB
                </span>
              </button>

              <div className="rounded-xl bg-[#F4F7EE] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-[#5C6457]">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#5E7D16]" />
                <span>
                  Ditinjau admin dalam 1–3 hari kerja. Data hanya dipakai untuk
                  verifikasi.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsOfficialModalOpen(false)}
                  className="py-2.5 rounded-xl border border-[#E6EAE2] text-xs font-semibold text-[#1A1D18] hover:bg-gray-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim pengajuan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: KAMU KINI PENYULUH KOMUNITAS (GAMBAR 9)
      ===================================================================== */}
      {isPreviewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsPreviewModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[28px] bg-white p-6 sm:p-7 shadow-2xl text-center"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-[#EEF4E4] border-[1.5px] border-[#82B21D] flex items-center justify-center text-[#4A6B11]">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-bold text-[#1A1D18] mt-4">
              Kamu kini Penyuluh Komunitas
            </h2>
            <p className="text-xs text-[#636B5D] mt-2 leading-relaxed">
              Rating jawabanmu 4,7 dari 24 petani, dengan 11 jawaban terpilih.
              Komunitas Kec. Berastagi mempercayaimu.
            </p>

            <div className="mt-5 rounded-2xl bg-[#F8F9F7] p-4 space-y-3.5 text-left">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#E6EAE2] flex items-center justify-center shrink-0 text-[#4A6B11]">
                  <Flag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1A1D18]">
                    Antrean tinjauan kasus
                  </p>
                  <p className="text-[11px] text-[#7A8274]">
                    Kasus dari petani di wilayahmu, yang mendesak lebih dulu
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#E6EAE2] flex items-center justify-center shrink-0 text-[#4A6B11]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1A1D18]">
                    Tanda Penyuluh di jawabanmu
                  </p>
                  <p className="text-[11px] text-[#7A8274]">
                    Petani lain tahu jawabanmu sudah dipercaya
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-white border border-[#E6EAE2] flex items-center justify-center shrink-0 text-[#4A6B11]">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1A1D18]">
                    Validasi pengetahuan
                  </p>
                  <p className="text-[11px] text-[#7A8274]">
                    Jawaban yang kamu setujui masuk basis pengetahuan
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={activatePenyuluhAndOpenQueue}
              className="w-full mt-5 py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>Buka antrean tinjauan</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewModalOpen(false)}
              className="w-full mt-2.5 py-2 text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] cursor-pointer"
            >
              Nanti saja
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
