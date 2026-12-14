"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Plus,
  Check,
  MessageSquare,
  ShieldCheck,
  ScanLine,
  Clock,
  TrendingUp,
  BadgeCheck,
  X,
  Send,
} from "lucide-react";

type FilterPill =
  | "Semua"
  | "Cabai"
  | "Tomat"
  | "Bawang merah"
  | "Belum terjawab"
  | "Jawaban terpilih";

interface DiscussionReply {
  id: string;
  author: string;
  roleBadge?: string;
  isVerified?: boolean;
  isAi?: boolean;
  timeAgo: string;
  content: string;
}

interface DiscussionItem {
  id: string;
  initials: string;
  author: string;
  district: string;
  timeAgo: string;
  title: string;
  excerpt: string;
  commodity?: "Cabai" | "Tomat" | "Bawang merah";
  tags: string[];
  answerCount: number;
  status: "selected_answer" | "ai_answered" | "unanswered";
  statusLabel: string;
  replies: DiscussionReply[];
}

const filterOptions: FilterPill[] = [
  "Semua",
  "Cabai",
  "Tomat",
  "Bawang merah",
  "Belum terjawab",
  "Jawaban terpilih",
];

const initialDiscussions: DiscussionItem[] = [
  {
    id: "DISC-01",
    initials: "MS",
    author: "Mangatur Sinaga",
    district: "Kec. Merdeka",
    timeAgo: "1 jam lalu",
    title: "Daun cabai keriting dan menguning di pucuk, apa penyebabnya?",
    excerpt:
      "Mulai terlihat 5 hari lalu di sekitar 20 batang. Sudah disemprot insektisida sekali tapi belum membaik.",
    commodity: "Cabai",
    tags: ["Cabai", "Hama"],
    answerCount: 4,
    status: "selected_answer",
    statusLabel: "Jawaban terpilih",
    replies: [
      {
        id: "REP-1",
        author: "Sari Ginting",
        roleBadge: "PPL Kec. Berastagi",
        isVerified: true,
        timeAgo: "42 menit lalu",
        content:
          "Gejala pucuk keriting ke atas disertai menguning mengarah ke serangan hama thrips atau tungau yang membawa virus kuning. Hindari memakai bahan aktif insektisida yang sama berturut-turut, pasang perangkap likat kuning, dan pangkas pucuk yang sudah parah.",
      },
      {
        id: "REP-2",
        author: "Analisis Awal AI",
        isAi: true,
        timeAgo: "58 menit lalu",
        content:
          "Kemungkinan besar vektor kutu kebul (Bemisia tabaci) atau thrips. Periksa bagian bawah daun muda menggunakan kaca pembesar.",
      },
    ],
  },
  {
    id: "DISC-02",
    initials: "LS",
    author: "Lina Sembiring",
    district: "Kec. Tigapanah",
    timeAgo: "12 menit lalu",
    title: "Pangkal bawang merah busuk setelah hujan deras dua hari",
    excerpt: "Daun layu mulai dari ujung, pangkal umbi lembek dan berbau.",
    commodity: "Bawang merah",
    tags: ["Bawang merah", "Penyakit"],
    answerCount: 1,
    status: "ai_answered",
    statusLabel: "Dijawab AI",
    replies: [
      {
        id: "REP-3",
        author: "Analisis Awal AI",
        isAi: true,
        timeAgo: "10 menit lalu",
        content:
          "Ciri umbi lembek dan berbau setelah curah hujan tinggi mengindikasikan busuk lunak bakteri (Erwinia) atau moler (Fusarium). Segera cabut rumpun terinfeksi agar tidak menular lewat aliran air parit dan perbaiki drainase bedengan.",
      },
    ],
  },
  {
    id: "DISC-03",
    initials: "JT",
    author: "Jonas Tarigan",
    district: "Kec. Berastagi",
    timeAgo: "3 jam lalu",
    title: "Lebih baik menyemprot pagi atau sore saat musim hujan?",
    excerpt:
      "Hujan biasanya turun sore. Takut obat tercuci kalau disemprot siang.",
    tags: ["Budidaya"],
    answerCount: 0,
    status: "unanswered",
    statusLabel: "Belum terjawab",
    replies: [],
  },
];

const trendingTopics = [
  { topic: "Antraknosa cabai", count: "12 diskusi", filterTarget: "Cabai" as FilterPill },
  { topic: "Busuk pangkal bawang", count: "8 diskusi", filterTarget: "Bawang merah" as FilterPill },
  { topic: "Virus kuning", count: "5 diskusi", filterTarget: "Cabai" as FilterPill },
];

const localAdvisors = [
  {
    initials: "SG",
    name: "Sari Ginting",
    role: "PPL Kec. Berastagi",
  },
  {
    initials: "FS",
    name: "Febri Silaen",
    role: "PPL Kec. Merdeka",
  },
];

export default function PetaniKomunitasPage() {
  const [discussions, setDiscussions] =
    useState<DiscussionItem[]>(initialDiscussions);
  const [activeFilter, setActiveFilter] = useState<FilterPill>("Semua");
  const [showNotif, setShowNotif] = useState(false);

  // Modal Ajukan Pertanyaan
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newTag, setNewTag] = useState<"Cabai" | "Tomat" | "Bawang merah" | "Budidaya">("Cabai");

  // Modal Detail Diskusi
  const [selectedDiscussion, setSelectedDiscussion] =
    useState<DiscussionItem | null>(null);
  const [replyText, setReplyText] = useState("");

  const filteredDiscussions = discussions.filter((item) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Belum terjawab") return item.status === "unanswered";
    if (activeFilter === "Jawaban terpilih")
      return item.status === "selected_answer";
    return (
      item.commodity === activeFilter || item.tags.includes(activeFilter)
    );
  });

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: DiscussionItem = {
      id: `DISC-0${discussions.length + 1}`,
      initials: "FS",
      author: "Febri Silaen",
      district: "Kec. Berastagi",
      timeAgo: "Baru saja",
      title: newTitle.trim(),
      excerpt:
        newExcerpt.trim() ||
        "Mohon saran dari rekan petani dan penyuluh di sekitar Berastagi.",
      commodity: newTag === "Budidaya" ? undefined : newTag,
      tags: newTag === "Budidaya" ? ["Budidaya"] : [newTag, "Tanya Jawab"],
      answerCount: 0,
      status: "unanswered",
      statusLabel: "Belum terjawab",
      replies: [],
    };

    setDiscussions([created, ...discussions]);
    setNewTitle("");
    setNewExcerpt("");
    setIsAskModalOpen(false);
    setActiveFilter("Semua");
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDiscussion || !replyText.trim()) return;

    const newReply: DiscussionReply = {
      id: `REP-${Date.now()}`,
      author: "Febri Silaen",
      roleBadge: "Petani · Berastagi",
      timeAgo: "Baru saja",
      content: replyText.trim(),
    };

    const updatedList = discussions.map((item) => {
      if (item.id !== selectedDiscussion.id) return item;
      const updatedItem: DiscussionItem = {
        ...item,
        answerCount: item.answerCount + 1,
        status:
          item.status === "unanswered" ? "ai_answered" : item.status,
        statusLabel:
          item.status === "unanswered" ? "Sudah dijawab" : item.statusLabel,
        replies: [...item.replies, newReply],
      };
      setSelectedDiscussion(updatedItem);
      return updatedItem;
    });

    setDiscussions(updatedList);
    setReplyText("");
  };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Komunitas
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Tanya, jawab, dan belajar dari petani serta penyuluh di sekitarmu.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Notification Bell */}
          <div className="relative">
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
                  Aktivitas Komunitas
                </p>
                <p className="mt-2 p-2.5 rounded-xl bg-[#F5F8EE] text-xs text-[#1A1D18]">
                  Sari Ginting (PPL) menandai jawaban terpilih pada diskusi
                  daun cabai keriting.
                </p>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setIsAskModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Ajukan pertanyaan</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SEGMENTED SUB-TABS (KONSULTASI | PENGETAHUAN | FEED)
      ===================================================================== */}
      <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 mt-6">
        <span className="px-4 py-2 rounded-xl bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
          Konsultasi
        </span>
        <Link
          href="/petani/pengetahuan"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Pengetahuan
        </Link>
        <Link
          href="/petani/feed"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Feed
        </Link>
      </div>

      {/* =====================================================================
          FILTER PILLS
      ===================================================================== */}
      <div className="flex flex-wrap items-center gap-2 mt-5">
        {filterOptions.map((pill) => {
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
          MAIN 2-COLUMN CONTENT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN: DISCUSSION FEED (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {filteredDiscussions.length > 0 ? (
            filteredDiscussions.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedDiscussion(item)}
                className="rounded-2xl bg-white border border-[#E6EAE2] hover:border-[#D4DEC6] p-6 transition cursor-pointer group"
              >
                {/* Author Header */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold flex items-center justify-center shrink-0">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] leading-tight">
                      {item.author}
                    </p>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {item.district} · {item.timeAgo}
                    </p>
                  </div>
                </div>

                {/* Question Title & Excerpt */}
                <h2 className="text-base sm:text-[17px] font-bold text-[#1A1D18] group-hover:text-[#5E7D16] mt-3.5 leading-snug transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-[13px] text-[#5C6457] mt-1.5 leading-relaxed">
                  {item.excerpt}
                </p>

                {/* Bottom Tags & Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#636B5D]">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {item.answerCount > 0
                          ? `${item.answerCount} jawaban`
                          : "Belum ada jawaban"}
                      </span>
                    </span>

                    {item.status === "selected_answer" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.status === "ai_answered" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[11px] font-semibold">
                        <ScanLine className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}

                    {item.status === "unanswered" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E7] text-[#B45309] text-[11px] font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.statusLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-2xl bg-white border border-[#E6EAE2] p-10 text-center">
              <p className="text-sm font-semibold text-[#1A1D18]">
                Belum ada diskusi pada kategori ini
              </p>
              <p className="text-xs text-[#636B5D] mt-1">
                Klik tombol Ajukan pertanyaan di kanan atas untuk memulai
                diskusi baru.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CTA CARD, TRENDING & ADVISORS (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Card 1: Olive CTA Box */}
          <div
            onClick={() => setIsAskModalOpen(true)}
            className="rounded-2xl bg-[#82B21D] hover:bg-[#739F18] p-6 text-white transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>

            <h2 className="text-base font-bold mt-4">
              Punya masalah di kebun?
            </h2>
            <p className="text-xs sm:text-[13px] text-white/90 mt-1.5 leading-relaxed">
              Tanya AI untuk jawaban instan, atau tanya komunitas dan penyuluh.
            </p>
          </div>

          {/* Card 2: Ramai minggu ini */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Ramai minggu ini
            </h2>

            <div className="mt-4 space-y-3.5">
              {trendingTopics.map((item) => (
                <button
                  key={item.topic}
                  type="button"
                  onClick={() => setActiveFilter(item.filterTarget)}
                  className="w-full flex items-center justify-between gap-2 text-left hover:bg-[#FAFBF9] -mx-2 px-2 py-1 rounded-lg transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TrendingUp className="w-4 h-4 text-[#659315] shrink-0" />
                    <span className="text-xs sm:text-[13px] font-medium text-[#1A1D18] truncate">
                      {item.topic}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#7A8274] shrink-0">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card 3: Penyuluh di wilayahmu */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Penyuluh di wilayahmu
            </h2>

            <div className="mt-4 space-y-3.5">
              {localAdvisors.map((advisor) => (
                <div key={advisor.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#5E7D16] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {advisor.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                        {advisor.name}
                      </p>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#659315]" />
                    </div>
                    <p className="text-[11px] text-[#7A8274]">{advisor.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          MODAL 1: AJUKAN PERTANYAAN BARU
      ===================================================================== */}
      {isAskModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAskModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1D18]">
                Ajukan pertanyaan ke komunitas
              </h2>
              <button
                type="button"
                onClick={() => setIsAskModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Topik tanaman / kategori
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["Cabai", "Tomat", "Bawang merah", "Budidaya"] as const).map(
                    (tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setNewTag(tag)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                          newTag === tag
                            ? "bg-[#82B21D] border-[#82B21D] text-white"
                            : "bg-white border-[#E2E8D8] text-[#2C3128]"
                        }`}
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Judul pertanyaan
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Dosis pupuk susulan cabai saat mulai berbunga?"
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs sm:text-[13px] text-[#1A1D18] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Detail kondisi di kebun
                </label>
                <textarea
                  rows={3}
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  placeholder="Jelaskan umur tanaman, gejala, atau perlakuan yang sudah dilakukan..."
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white p-3.5 text-xs sm:text-[13px] text-[#1A1D18] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold transition cursor-pointer"
              >
                Kirim pertanyaan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: DETAIL DISKUSI & BALAS JAWABAN
      ===================================================================== */}
      {selectedDiscussion && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDiscussion(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold flex items-center justify-center">
                  {selectedDiscussion.initials}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1A1D18]">
                    {selectedDiscussion.author}
                  </p>
                  <p className="text-[11px] text-[#7A8274]">
                    {selectedDiscussion.district} · {selectedDiscussion.timeAgo}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDiscussion(null)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-[#1A1D18] mt-4">
              {selectedDiscussion.title}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#5C6457] mt-1.5 leading-relaxed">
              {selectedDiscussion.excerpt}
            </p>

            {/* Replies Section */}
            <div className="mt-5 pt-5 border-t border-[#EFEFEF] space-y-3">
              <p className="text-xs font-bold text-[#1A1D18]">
                Jawaban ({selectedDiscussion.replies.length})
              </p>

              {selectedDiscussion.replies.length > 0 ? (
                selectedDiscussion.replies.map((rep) => (
                  <div
                    key={rep.id}
                    className={`rounded-2xl p-4 border ${
                      rep.isVerified
                        ? "bg-[#F5F8EE] border-[#DCE5CE]"
                        : "bg-[#F8F9F7] border-[#ECEFEA]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#1A1D18]">
                          {rep.author}
                        </span>
                        {rep.isVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#82B21D] text-white text-[10px] font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Jawaban terpilih</span>
                          </span>
                        )}
                        {rep.isAi && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#E2E8D8] text-[#5C6457] text-[10px] font-semibold">
                            <ScanLine className="w-3 h-3" />
                            <span>AI</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#7A8274]">
                        {rep.timeAgo}
                      </span>
                    </div>
                    <p className="text-xs text-[#2C3128] mt-2 leading-relaxed">
                      {rep.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#7A8274]">
                  Belum ada jawaban. Jadilah yang pertama membantu menjawab!
                </p>
              )}
            </div>

            {/* Reply Form */}
            <form onSubmit={handleSendReply} className="mt-4 flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Tulis saran atau pengalamanmu..."
                className="flex-1 rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs font-semibold transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}