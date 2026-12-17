"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import NotifikasiPopover from "@/components/shared/NotifikasiPopover";
import {
  initialDiscussions,
  type DiscussionItem,
} from "@/features/komunitas/data";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  MessageSquare,
  ScanLine,
  Send,
  Share,
  ShieldCheck,
  Star,
  ThumbsUp,
} from "lucide-react";

export default function DetailDiskusiPage() {
  const params = useParams<{ id: string }>();
  const discussionId = decodeURIComponent(params?.id || "DISC-01");
  const replyInputRef = useRef<HTMLInputElement | null>(null);

  const [discussion, setDiscussion] = useState<DiscussionItem>(
    () =>
      initialDiscussions.find((d) => d.id === discussionId) ||
      initialDiscussions[0]
  );
  const [helpfulIds, setHelpfulIds] = useState<Record<string, boolean>>({});
  const [ratedIds, setRatedIds] = useState<Record<string, boolean>>({});
  const [ratingTarget, setRatingTarget] = useState<{
    id: string;
    author: string;
  } | null>(null);
  const [ratingScore, setRatingScore] = useState<number>(4);
  const [ratingTags, setRatingTags] = useState<string[]>([
    "Sudah saya coba",
    "Hasilnya terlihat",
  ]);
  const [ratingNote, setRatingNote] = useState<string>(
    "Daun baru tumbuh normal setelah 10 hari."
  );
  const [replyText, setReplyText] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/komunitas/${encodeURIComponent(discussionId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        setDiscussion(json.data as DiscussionItem);
      })
      .catch(() => {
        // Abaikan jika gagal fetch
      });
    return () => {
      active = false;
    };
  }, [discussionId]);

  const aiReplies = discussion.replies.filter((r) => r.isAi);
  const selectedReplies = discussion.replies.filter(
    (r) => !r.isAi && (r.isSelectedAnswer || r.isVerified)
  );
  const otherReplies = discussion.replies.filter(
    (r) => !r.isAi && !r.isSelectedAnswer && !r.isVerified
  );

  const similarDiscussions = initialDiscussions
    .filter((d) => d.id !== discussion.id)
    .slice(0, 2);

  const handleToggleHelpful = async (replyId: string) => {
    const nextHelpful = !helpfulIds[replyId];
    setHelpfulIds((prev) => ({ ...prev, [replyId]: nextHelpful }));

    try {
      const res = await fetch(
        `/api/komunitas/${encodeURIComponent(discussion.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            replyId,
            delta: nextHelpful ? 1 : -1,
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setDiscussion(json.data as DiscussionItem);
        }
      }
    } catch {
      // Abaikan jika gagal
    }
  };

  const toggleRatingTag = (tag: string) => {
    setRatingTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingTarget) return;
    setRatedIds((prev) => ({ ...prev, [ratingTarget.id]: true }));
    setRatingTarget(null);
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Fallback diam jika clipboard diblokir
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const text = replyText.trim();
    setReplyText("");

    try {
      const res = await fetch(
        `/api/komunitas/${encodeURIComponent(discussion.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setDiscussion(json.data as DiscussionItem);
        }
      }
    } catch {
      // Abaikan jika gagal
    }
  };

  const focusReplyInput = () => {
    replyInputRef.current?.focus();
    replyInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const districtName = discussion.district.replace(/^Kec\.\s*/i, "");

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            href="/petani/komunitas"
            aria-label="Kembali ke Komunitas"
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#1A1D18] transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1D18]">
              Diskusi
            </h1>
            <p className="text-xs sm:text-[13px] text-[#636B5D] mt-0.5">
              Konsultasi komunitas · {discussion.commodity || "Budidaya"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="relative">
            <NotifikasiPopover />
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-[#659315]" />
                <span>Tautan disalin</span>
              </>
            ) : (
              <>
                <Share className="w-4 h-4" />
                <span>Bagikan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN LAYOUT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* 1. Question Card */}
          <article className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold flex items-center justify-center shrink-0">
                {discussion.initials}
              </div>
              <div>
                <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] leading-tight">
                  {discussion.author}
                </p>
                <p className="text-[11px] text-[#7A8274] mt-0.5">
                  {discussion.district} · {discussion.timeAgo}
                </p>
              </div>
            </div>

            <h2 className="text-lg sm:text-[20px] font-bold text-[#1A1D18] mt-4 leading-snug">
              {discussion.title}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#5C6457] mt-2 leading-relaxed">
              {discussion.excerpt}
            </p>

            {discussion.photos && discussion.photos.length > 0 && (
              <div
                className={`grid gap-3 mt-4 ${
                  discussion.photos.length > 1
                    ? "grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 max-w-md"
                }`}
              >
                {discussion.photos.map((src, idx) => (
                  <div
                    key={src + idx}
                    className="overflow-hidden rounded-xl border border-[#ECEFEA] bg-[#F8F9F7] aspect-[16/10]"
                  >
                    <img
                      src={src}
                      alt={`Foto gejala ${idx + 1} pada ${discussion.title}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </article>

          {/* 2. Jawaban AI */}
          {aiReplies.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#EEF4E4] text-[#4A6B11] flex items-center justify-center shrink-0">
                  <ScanLine className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                  Jawaban AI
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F3F4F1] text-[#636B5D] text-[10px] font-semibold">
                  Analisis awal
                </span>
              </div>

              <p className="text-xs sm:text-[13px] text-[#2C3128] mt-3 leading-relaxed">
                {rep.content}
              </p>
            </div>
          ))}

          {/* 3. Jawaban Terpilih / Diverifikasi Penyuluh */}
          {selectedReplies.map((rep) => {
            const isHelpful = Boolean(helpfulIds[rep.id]);
            const isRated = Boolean(ratedIds[rep.id]);
            const count = rep.helpfulCount ?? 0;

            return (
              <div
                key={rep.id}
                className="rounded-2xl bg-[#FBFDF7] border-[1.5px] border-[#82B21D] p-5 sm:p-6"
              >
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#659315] text-white text-[11px] font-semibold">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Jawaban terpilih</span>
                  </span>
                  {rep.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF4E4] text-[#4A6B11] text-[11px] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Diverifikasi penyuluh</span>
                    </span>
                  )}
                </div>

                {/* Author */}
                <div className="flex items-center gap-3 mt-4">
                  <div className="w-9 h-9 rounded-full bg-[#5E7D16] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {rep.initials || "SG"}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                        {rep.author}
                      </p>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#659315]" />
                    </div>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {rep.roleBadge || rep.district} · {rep.timeAgo}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-[#1A1D18] mt-3.5 leading-relaxed">
                  {rep.content}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-4">
                  <button
                    type="button"
                    onClick={() => handleToggleHelpful(rep.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                      isHelpful
                        ? "text-[#4A6B11]"
                        : "text-[#5E7D16] hover:text-[#4A6B11]"
                    }`}
                  >
                    <ThumbsUp
                      className={`w-3.5 h-3.5 ${isHelpful ? "fill-current" : ""}`}
                    />
                    <span>Membantu · {count}</span>
                  </button>

                  <button
                    type="button"
                    onClick={focusReplyInput}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Balas</span>
                  </button>
                </div>

                {/* Rating prompt */}
                <div className="mt-4 pt-3.5 border-t border-[#E6EEDB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] text-[#636B5D] leading-relaxed">
                    Sudah mencoba saran ini? Nilaimu ikut menentukan siapa yang
                    dipercaya menjadi penyuluh.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setRatingTarget({ id: rep.id, author: rep.author })
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition cursor-pointer ${
                      isRated
                        ? "bg-[#82B21D] border-[#82B21D] text-white"
                        : "bg-white border-[#E2E8D8] text-[#1A1D18] hover:border-[#82B21D]"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${isRated ? "fill-current" : ""}`}
                    />
                    <span>{isRated ? "Sudah dinilai" : "Beri nilai"}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {/* 4. Balasan Komunitas Lainnya */}
          {otherReplies.map((rep) => {
            const isHelpful = Boolean(helpfulIds[rep.id]);
            const count = rep.helpfulCount ?? 0;

            return (
              <div
                key={rep.id}
                className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#EEF4E4] text-[#35530E] text-xs font-semibold flex items-center justify-center shrink-0">
                    {rep.initials || "PT"}
                  </div>
                  <div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                      {rep.author}
                    </p>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {rep.district || rep.roleBadge || "Petani"} ·{" "}
                      {rep.timeAgo}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-[13px] text-[#2C3128] mt-3 leading-relaxed">
                  {rep.content}
                </p>

                <div className="flex items-center gap-4 mt-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleHelpful(rep.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                      isHelpful
                        ? "text-[#4A6B11]"
                        : "text-[#5C6457] hover:text-[#1A1D18]"
                    }`}
                  >
                    <ThumbsUp
                      className={`w-3.5 h-3.5 ${isHelpful ? "fill-current" : ""}`}
                    />
                    <span>Membantu{count > 0 ? ` · ${count}` : ""}</span>
                  </button>

                  <button
                    type="button"
                    onClick={focusReplyInput}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Balas</span>
                  </button>
                </div>

                {/* Rating prompt */}
                <div className="mt-4 pt-3.5 border-t border-[#E6EEDB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] text-[#636B5D] leading-relaxed">
                    Sudah mencoba saran ini? Nilaimu ikut menentukan siapa yang
                    dipercaya menjadi penyuluh.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setRatingTarget({ id: rep.id, author: rep.author })
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition cursor-pointer ${
                      isRated
                        ? "bg-[#82B21D] border-[#82B21D] text-white"
                        : "bg-white border-[#E2E8D8] text-[#1A1D18] hover:border-[#82B21D]"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${isRated ? "fill-current" : ""}`}
                    />
                    <span>{isRated ? "Sudah dinilai" : "Beri nilai"}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {/* 5. Form Tambah Balasan */}
          <form
            onSubmit={handleSendReply}
            className="rounded-2xl bg-white border border-[#E6EAE2] p-4 sm:p-5 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              ref={replyInputRef}
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Tulis saran, pengalaman, atau balasanmu di sini..."
              className="flex-1 rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-4 py-2.5 text-xs sm:text-[13px] text-[#1A1D18] placeholder:text-[#8C9486] focus:outline-none transition"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] disabled:opacity-50 text-white text-xs sm:text-[13px] font-semibold transition cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim jawaban</span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Card 1: Tentang pertanyaan */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Tentang pertanyaan
            </h2>

            <dl className="mt-4 space-y-3 text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#7A8274]">Tanaman</dt>
                <dd className="font-semibold text-[#1A1D18]">
                  {discussion.commodity || "Umum"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#7A8274]">Kecamatan</dt>
                <dd className="font-semibold text-[#1A1D18]">{districtName}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#7A8274]">Jawaban</dt>
                <dd className="font-semibold text-[#1A1D18]">
                  {discussion.answerCount}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#7A8274]">Status</dt>
                <dd className="font-semibold text-[#1A1D18]">
                  {discussion.status === "unanswered"
                    ? "Belum terjawab"
                    : "Terjawab"}
                </dd>
              </div>
            </dl>
          </div>

          {/* Card 2: Diskusi serupa */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Diskusi serupa
            </h2>

            <div className="mt-4 space-y-3">
              {similarDiscussions.map((sim) => (
                <Link
                  key={sim.id}
                  href={`/petani/komunitas/${sim.id}`}
                  className="flex items-start gap-2.5 p-2 -mx-2 rounded-xl hover:bg-[#FAFBF9] transition group"
                >
                  <MessageSquare className="w-4 h-4 text-[#7A8274] group-hover:text-[#5E7D16] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-[13px] font-medium text-[#1A1D18] group-hover:text-[#5E7D16] leading-snug transition-colors">
                    {sim.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Modal Beri Penilaian */}
      {ratingTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setRatingTarget(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[28px] bg-white p-6 sm:p-7 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#1A1D18] text-center">
              Seberapa membantu jawaban {ratingTarget.author}?
            </h2>
            <p className="text-xs text-[#636B5D] text-center mt-1.5 leading-relaxed">
              Nilaimu ikut menentukan siapa yang dipercaya menjadi penyuluh di
              komunitas.
            </p>

            <form onSubmit={handleSubmitRating} className="mt-5">
              {/* 5 Bintang */}
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= ratingScore;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingScore(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          active
                            ? "text-[#D97706] fill-[#D97706]"
                            : "text-[#D5DBD0]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <p className="text-xs font-semibold text-[#1A1D18] text-center mt-2">
                Membantu · {ratingScore} dari 5
              </p>

              {/* Tag Status */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                {[
                  "Sudah saya coba",
                  "Hasilnya terlihat",
                  "Belum sempat dicoba",
                ].map((tag) => {
                  const selected = ratingTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleRatingTag(tag)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                        selected
                          ? "bg-[#82B21D] border-[#82B21D] text-white"
                          : "bg-white border-[#E2E8D8] text-[#2C3128] hover:border-[#82B21D]"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>

              {/* Catatan Opsional */}
              <div className="mt-4">
                <label className="block text-[11px] font-medium text-[#636B5D] mb-1">
                  Catatan (opsional)
                </label>
                <input
                  type="text"
                  value={ratingNote}
                  onChange={(e) => setRatingNote(e.target.value)}
                  placeholder="Tulis pengalamanmu mencoba saran ini..."
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim penilaian</span>
              </button>

              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="w-full mt-2 py-2 text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] cursor-pointer"
              >
                Nanti saja
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
