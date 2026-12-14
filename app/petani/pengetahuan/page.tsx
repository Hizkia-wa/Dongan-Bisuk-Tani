"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  Check,
  ShieldCheck,
  Star,
  X,
  BookOpen,
  Clock,
  ThumbsUp,
} from "lucide-react";

type CategoryFilter =
  | "Semua"
  | "Penyakit"
  | "Hama"
  | "Cuaca"
  | "Budidaya"
  | "Kasus nyata";

interface SelectedAnswerItem {
  id: string;
  question: string;
  topic: string;
  category: Exclude<CategoryFilter, "Semua">;
  helpfulCount: number;
  advisorName: string;
  advisorRole: string;
  summary: string;
}

interface GuideArticle {
  id: string;
  title: string;
  categoryLabel: string;
  filterCategory: Exclude<CategoryFilter, "Semua">;
  readTime: string;
  image: string;
  summary: string;
  steps: string[];
}

const filterPills: CategoryFilter[] = [
  "Semua",
  "Penyakit",
  "Hama",
  "Cuaca",
  "Budidaya",
  "Kasus nyata",
];

const featuredRealCase = {
  id: "CASE-TOMAT-01",
  badge: "Kasus nyata · Membaik",
  title: "Bercak daun tomat teratasi dalam 2 minggu",
  meta: "Kec. Berastagi · ditinjau PPL · 12 petani terbantu",
  district: "Kec. Berastagi",
  advisor: "Sari Ginting (PPL Kec. Berastagi)",
  helpedCount: 12,
  categories: ["Penyakit", "Kasus nyata"] as Exclude<CategoryFilter, "Semua">[],
  image:
    "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=1100&q=80",
  initialCondition:
    "Muncul bercak cokelat tua bercincin konsentris pada daun tomat bagian bawah saat fase berbunga setelah curah hujan tinggi.",
  treatmentApplied:
    "Pemangkasan daun bawah yang terinfeksi, perbaikan jarak tanam agar sirkulasi udara lancar, serta aplikasi fungisida kontak berbahan aktif mankozeb sesuai dosis anjuran penyuluh.",
  outcome:
    "Penyebaran bercak berhenti pada hari ke-7 dan tunas daun baru tumbuh bersih pada minggu ke-2 tanpa menular ke blok sebelah.",
};

const selectedAnswers: SelectedAnswerItem[] = [
  {
    id: "ANS-01",
    question: "Daun cabai keriting dan menguning di pucuk",
    topic: "Virus kuning",
    category: "Hama",
    helpfulCount: 18,
    advisorName: "Sari Ginting",
    advisorRole: "PPL Kec. Berastagi",
    summary:
      "Gejala pucuk keriting menguning umumnya dipicu vektor kutu kebul (Bemisia tabaci) atau thrips. Pasang perangkap likat kuning sejak awal tanam, kendalikan gulma inang di sekitar guludan, dan lakukan rotasi bahan aktif insektisida agar hama tidak kebal.",
  },
  {
    id: "ANS-02",
    question: "Pangkal bawang merah busuk setelah hujan",
    topic: "Busuk pangkal",
    category: "Penyakit",
    helpfulCount: 11,
    advisorName: "Febri Silaen",
    advisorRole: "PPL Kec. Merdeka",
    summary:
      "Curah hujan tinggi membuat parit tergenang dan memicu jamur Fusarium maupun bakteri busuk lunak. Segera cabut rumpun yang pangkalnya lembek dan berbau, taburkan dolomit atau kapur pertanian untuk menaikkan pH tanah, serta dalamkan saluran drainase.",
  },
  {
    id: "ANS-03",
    question: "Kapan pupuk susulan cabai diberikan?",
    topic: "Budidaya",
    category: "Budidaya",
    helpfulCount: 9,
    advisorName: "Sari Ginting",
    advisorRole: "PPL Kec. Berastagi",
    summary:
      "Pemupukan susulan pertama diberikan 14–21 hari setelah tanam dengan rasio Nitrogen dan Fosfat seimbang untuk memacu perakaran dan cabang produktif, lalu dilanjutkan setiap 10–14 hari dengan peningkatan Kalium saat memasuki fase berbunga dan berbuah.",
  },
];

const cultivationGuides: GuideArticle[] = [
  {
    id: "GUIDE-01",
    title: "Mengenali antraknosa sejak dini",
    categoryLabel: "Penyakit",
    filterCategory: "Penyakit",
    readTime: "4 menit baca",
    image:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=700&q=80",
    summary:
      "Antraknosa (patek) sering menyerang buah cabai menjelang masak, terutama ketika kelembapan udara di atas 85%.",
    steps: [
      "Periksa permukaan buah cabai setiap pagi untuk mendeteksi bercak kecil cekung berair sebelum melebar.",
      "Petik dan musnahkan buah yang sudah bergejala jauh dari lahan agar spora jamur tidak terbawa percikan air hujan.",
      "Gunakan mulsa plastik perak-hitam untuk mengurangi percikan spora dari tanah ke buah bagian bawah.",
    ],
  },
  {
    id: "GUIDE-02",
    title: "Drainase lahan di musim hujan",
    categoryLabel: "Budidaya",
    filterCategory: "Cuaca",
    readTime: "6 menit baca",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80",
    summary:
      "Pengaturan tinggi bedengan dan parit pembuangan mencegah akar tercekik air serta menekan risiko layu fusarium.",
    steps: [
      "Buat tinggi bedengan minimal 35–40 cm pada musim penghujan dengan lebar parit antarbedengan 50 cm.",
      "Pastikan saluran pembuangan utama mengarah ke titik terendah lahan tanpa hambatan sisa gulma.",
      "Tambahkan bahan organik matang (kompos) agar struktur tanah tetap gembur dan mampu menyerap kelebihan air.",
    ],
  },
  {
    id: "GUIDE-03",
    title: "Panen dan sortasi cabai agar tahan lama",
    categoryLabel: "Pascapanen",
    filterCategory: "Budidaya",
    readTime: "5 menit baca",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80",
    summary:
      "Waktu petik dan pemisahan buah yang tepat menjaga kesegaran hasil panen selama distribusi ke pasar.",
    steps: [
      "Lakukan pemetikan pada pagi hari setelah embun mengering dan hindari memanen saat buah masih basah hujan.",
      "Petik cabai beserta tangkainya untuk memperlambat penguapan dan pembusukan dari pangkal buah.",
      "Pisahkan segera buah yang luka mekanis atau berbintik agar tidak menulari seluruh keranjang panen.",
    ],
  },
];

export default function PengetahuanKomunitasPage() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotif, setShowNotif] = useState(false);

  // Modal states
  const [isFeaturedModalOpen, setIsFeaturedModalOpen] = useState(false);
  const [selectedAnswerModal, setSelectedAnswerModal] =
    useState<SelectedAnswerItem | null>(null);
  const [selectedGuideModal, setSelectedGuideModal] =
    useState<GuideArticle | null>(null);

  const q = searchQuery.toLowerCase().trim();

  const showFeatured =
    (activeFilter === "Semua" ||
      featuredRealCase.categories.includes(activeFilter)) &&
    (!q ||
      featuredRealCase.title.toLowerCase().includes(q) ||
      featuredRealCase.meta.toLowerCase().includes(q));

  const filteredAnswers = selectedAnswers.filter((item) => {
    const matchesCat =
      activeFilter === "Semua" ||
      activeFilter === "Kasus nyata" ||
      item.category === activeFilter;
    const matchesQuery =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const filteredGuides = cultivationGuides.filter((guide) => {
    const matchesCat =
      activeFilter === "Semua" ||
      guide.filterCategory === activeFilter ||
      (activeFilter === "Budidaya" && guide.categoryLabel === "Pascapanen");
    const matchesQuery =
      !q ||
      guide.title.toLowerCase().includes(q) ||
      guide.categoryLabel.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Pengetahuan komunitas
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Kasus nyata yang sudah ditangani, jawaban terpilih, dan panduan
            budidaya.
          </p>
        </div>

        {/* Notification Bell */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowNotif(!showNotif)}
            aria-label="Notifikasi"
            className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center transition cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#1A1D18]" />
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E6EAE2] shadow-lg p-4 z-30">
              <p className="text-xs font-bold text-[#1A1D18]">
                Pembaruan Pengetahuan
              </p>
              <p className="mt-2 p-2.5 rounded-xl bg-[#F5F8EE] text-xs text-[#1A1D18]">
                1 kasus nyata baru dari Kec. Berastagi telah diverifikasi oleh
                PPL dan ditambahkan ke pustaka komunitas.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          SUB-TABS (KONSULTASI | PENGETAHUAN | FEED) & SEARCH BAR
      ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 mt-6">
        {/* Segmented Navigation */}
        <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 self-start">
          <Link
            href="/petani/komunitas"
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
          >
            Konsultasi
          </Link>
          <span className="px-4 py-2 rounded-xl bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
            Pengetahuan
          </span>
          <Link
            href="/petani/feed"
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
          >
            Feed
          </Link>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2 rounded-full bg-white border border-[#E6EAE2] focus-within:border-[#82B21D] px-4 py-2.5 w-full md:w-[290px] transition">
          <Search className="w-4 h-4 text-[#8C9486] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari gejala, penyakit, atau tanaman"
            className="w-full bg-transparent text-xs text-[#1A1D18] placeholder:text-[#8C9486] focus:outline-none"
          />
        </div>
      </div>

      {/* =====================================================================
          CATEGORY FILTER PILLS
      ===================================================================== */}
      <div className="flex flex-wrap items-center gap-2 mt-5">
        {filterPills.map((pill) => {
          const isSelected = activeFilter === pill;
          return (
            <button
              key={pill}
              type="button"
              onClick={() => setActiveFilter(pill)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                isSelected
                  ? "bg-[#82B21D] text-white shadow-2xs"
                  : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
              }`}
            >
              {isSelected && (
                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              )}
              <span>{pill}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          TOP GRID: FEATURED REAL CASE (LEFT) & JAWABAN TERPILIH (RIGHT)
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-stretch">
        {/* Left: Featured Real Case Card (8 cols) */}
        {showFeatured ? (
          <article
            onClick={() => setIsFeaturedModalOpen(true)}
            className="lg:col-span-8 relative min-h-[300px] sm:min-h-[330px] rounded-[24px] overflow-hidden bg-[#2E3B25] flex flex-col justify-end p-6 sm:p-8 cursor-pointer group"
          >
            <img
              src={featuredRealCase.image}
              alt={featuredRealCase.title}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />

            {/* Dark Bottom Gradient Overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.38) 52%, rgba(0,0,0,0.82) 100%)",
              }}
            />

            <div className="relative z-10 max-w-lg space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1A1D18] text-[11px] font-semibold shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1A1D18]" />
                <span>{featuredRealCase.badge}</span>
              </div>

              <h2 className="text-2xl sm:text-[28px] font-bold text-white leading-[1.2] tracking-tight">
                {featuredRealCase.title}
              </h2>

              <p className="text-xs sm:text-[13px] text-white/85">
                {featuredRealCase.meta}
              </p>
            </div>
          </article>
        ) : (
          <div className="lg:col-span-8 rounded-[24px] bg-white border border-[#E6EAE2] p-8 flex flex-col items-center justify-center text-center min-h-[260px]">
            <p className="text-sm font-semibold text-[#1A1D18]">
              Tidak ada kasus sorotan yang cocok dengan filter
            </p>
            <p className="text-xs text-[#636B5D] mt-1">
              Pilih kategori Semua atau ubah kata kunci pencarianmu.
            </p>
          </div>
        )}

        {/* Right: Jawaban Terpilih Card (4 cols) */}
        <aside className="lg:col-span-4 rounded-[24px] bg-white border border-[#E6EAE2] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#1A1D18]">
                Jawaban terpilih
              </h2>
              <Link
                href="/petani/komunitas"
                className="text-xs font-semibold text-[#5E7D16] hover:underline"
              >
                Semua
              </Link>
            </div>

            <div className="mt-4 space-y-4">
              {filteredAnswers.length > 0 ? (
                filteredAnswers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedAnswerModal(item)}
                    className="w-full text-left flex items-start gap-3.5 p-2 -mx-2 rounded-xl hover:bg-[#FAFBF9] transition cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0 mt-0.5">
                      <Star
                        className="w-4 h-4 text-[#5E7D16]"
                        strokeWidth={2}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] group-hover:text-[#5E7D16] leading-snug transition-colors">
                        {item.question}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#636B5D] mt-1">
                        <ShieldCheck className="w-3 h-3 text-[#659315] shrink-0" />
                        <span>
                          {item.topic} · {item.helpfulCount} terbantu
                        </span>
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-xs text-[#7A8274] py-4">
                  Belum ada jawaban terpilih pada kategori ini.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          BOTTOM SECTION: PANDUAN BUDIDAYA (3 CARDS)
      ===================================================================== */}
      <section className="mt-9">
        <h2 className="text-base sm:text-[17px] font-bold text-[#1A1D18]">
          Panduan budidaya
        </h2>

        {filteredGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-4">
            {filteredGuides.map((guide) => (
              <article
                key={guide.id}
                onClick={() => setSelectedGuideModal(guide)}
                className="rounded-2xl bg-white border border-[#E6EAE2] hover:border-[#D4DEC6] p-3.5 transition cursor-pointer group"
              >
                <div className="w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#EEF4E4]">
                  <img
                    src={guide.image}
                    alt={guide.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="px-1 pt-3.5 pb-1">
                  <h3 className="text-sm font-bold text-[#1A1D18] group-hover:text-[#5E7D16] leading-snug transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-[#7A8274] mt-1">
                    {guide.categoryLabel} · {guide.readTime}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-white border border-[#E6EAE2] p-8 text-center text-xs text-[#636B5D]">
            Tidak ada panduan budidaya yang sesuai dengan filter saat ini.
          </div>
        )}
      </section>

      {/* =====================================================================
          MODAL 1: DETAIL KASUS NYATA TERATASI
      ===================================================================== */}
      {isFeaturedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsFeaturedModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{featuredRealCase.badge}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsFeaturedModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#1A1D18] mt-3.5">
              {featuredRealCase.title}
            </h2>
            <p className="text-xs text-[#636B5D] mt-1">
              {featuredRealCase.meta} · Identitas pelapor disamarkan
            </p>

            <div className="mt-4 w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#EEF4E4]">
              <img
                src={featuredRealCase.image}
                alt={featuredRealCase.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-5 space-y-3.5 text-xs sm:text-[13px]">
              <div className="rounded-2xl bg-[#F8F9F7] p-4">
                <p className="font-bold text-[#1A1D18]">1. Gejala awal</p>
                <p className="text-[#5C6457] mt-1 leading-relaxed">
                  {featuredRealCase.initialCondition}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8F9F7] p-4">
                <p className="font-bold text-[#1A1D18]">
                  2. Penanganan tervalidasi ({featuredRealCase.advisor})
                </p>
                <p className="text-[#5C6457] mt-1 leading-relaxed">
                  {featuredRealCase.treatmentApplied}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F2F6EA] border border-[#DCE5CE] p-4">
                <p className="font-bold text-[#35530E]">3. Hasil setelah 2 minggu</p>
                <p className="text-[#2C3128] mt-1 leading-relaxed">
                  {featuredRealCase.outcome}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: DETAIL JAWABAN TERPILIH
      ===================================================================== */}
      {selectedAnswerModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAnswerModal(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Jawaban terpilih · {selectedAnswerModal.topic}</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedAnswerModal(null)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-[#1A1D18] mt-4">
              {selectedAnswerModal.question}
            </h2>

            <div className="mt-4 rounded-2xl bg-[#F5F8EE] border border-[#DCE5CE] p-4">
              <p className="text-xs font-bold text-[#1A1D18]">
                {selectedAnswerModal.advisorName}{" "}
                <span className="font-normal text-[#636B5D]">
                  · {selectedAnswerModal.advisorRole}
                </span>
              </p>
              <p className="text-xs sm:text-[13px] text-[#2C3128] mt-2 leading-relaxed">
                {selectedAnswerModal.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#636B5D]">
                <ThumbsUp className="w-3.5 h-3.5 text-[#659315]" />
                <span>{selectedAnswerModal.helpfulCount} petani terbantu</span>
              </span>

              <Link
                href="/petani/komunitas"
                className="text-xs font-semibold text-[#5E7D16] hover:underline"
              >
                Lihat diskusi lengkap →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: BACA PANDUAN BUDIDAYA
      ===================================================================== */}
      {selectedGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedGuideModal(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E7D16]">
                <BookOpen className="w-4 h-4" />
                <span>{selectedGuideModal.categoryLabel}</span>
                <span className="text-[#9BA395]">·</span>
                <span className="inline-flex items-center gap-1 text-[#636B5D] font-normal">
                  <Clock className="w-3.5 h-3.5" />
                  {selectedGuideModal.readTime}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGuideModal(null)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#1A1D18] mt-3">
              {selectedGuideModal.title}
            </h2>

            <div className="mt-4 w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#EEF4E4]">
              <img
                src={selectedGuideModal.image}
                alt={selectedGuideModal.title}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs sm:text-[13px] text-[#5C6457] mt-4 leading-relaxed">
              {selectedGuideModal.summary}
            </p>

            <div className="mt-4 space-y-2.5">
              <p className="text-xs font-bold text-[#1A1D18]">
                Langkah praktis di kebun:
              </p>
              {selectedGuideModal.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-[#F8F9F7] p-3.5 text-xs text-[#2C3128] leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-[#82B21D] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}