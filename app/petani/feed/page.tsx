"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Pencil,
  MoreHorizontal,
  Heart,
  MessageSquare,
  Upload,
  BadgeCheck,
  Store,
  Tag,
  HelpCircle,
  X,
  Send,
  Check,
  MapPin,
  Phone,
} from "lucide-react";

interface FeedComment {
  id: string;
  author: string;
  role?: string;
  timeAgo: string;
  text: string;
}

interface FeedPost {
  id: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  author: string;
  isVerified?: boolean;
  subtitle: string;
  content: string;
  image?: string;
  imageAlt?: string;
  likes: number;
  isLiked: boolean;
  comments: FeedComment[];
}

const initialPosts: FeedPost[] = [
  {
    id: "POST-01",
    initials: "KM",
    avatarBg: "bg-[#EEF4E4]",
    avatarText: "text-[#35530E]",
    author: "Kelompok Tani Maju",
    subtitle: "Kec. Simpang Empat · 2 jam lalu",
    content:
      "Musim ini panen cabai kami membaik setelah bedengan ditinggikan dan saluran air dibersihkan tiap minggu. Bercak buah jauh berkurang.",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Hasil panen cabai merah dan tomat dalam keranjang anyaman",
    likes: 42,
    isLiked: false,
    comments: [
      {
        id: "COM-1",
        author: "Mangatur Sinaga",
        role: "Petani · Merdeka",
        timeAgo: "1 jam lalu",
        text: "Mantap Pak, tinggi bedengan dibuat berapa cm untuk musim hujan ini?",
      },
      {
        id: "COM-2",
        author: "Kelompok Tani Maju",
        role: "Kec. Simpang Empat",
        timeAgo: "45 menit lalu",
        text: "Kami naikkan sekitar 40 cm Pak, parit pembuangan juga diperdalam supaya air cepat turun.",
      },
    ],
  },
  {
    id: "POST-02",
    initials: "SG",
    avatarBg: "bg-[#5E7D16]",
    avatarText: "text-white",
    author: "Sari Ginting",
    isVerified: true,
    subtitle: "PPL Kec. Berastagi · kemarin",
    content:
      "Masuk puncak musim hujan, periksa bedengan yang tergenang. Air yang diam lebih dari sehari memicu busuk pangkal pada bawang merah.",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Lahan hortikultura dataran tinggi berkabut pagi hari",
    likes: 64,
    isLiked: false,
    comments: [
      {
        id: "COM-3",
        author: "Lina Sembiring",
        role: "Petani · Tigapanah",
        timeAgo: "20 jam lalu",
        text: "Terima kasih pengingatnya Bu Sari, kemarin sore langsung kami bersihkan saluran air di blok bawah.",
      },
    ],
  },
];

export default function PetaniFeedPage() {
  const [posts, setPosts] = useState<FeedPost[]>(initialPosts);
  const [showNotif, setShowNotif] = useState(false);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  // Modal Bagikan Pengalaman
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [storyText, setStoryText] = useState("");
  const [storyLocation, setStoryLocation] = useState("Kec. Berastagi");

  // Modal Komentar Postingan
  const [activeCommentPost, setActiveCommentPost] = useState<FeedPost | null>(
    null
  );
  const [commentInput, setCommentInput] = useState("");

  // Modal Lihat Toko Mitra
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/feed")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        setPosts(json.data as FeedPost[]);
      })
      .catch(() => {
        // Pertahankan data awal jika fetch gagal
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleLike = async (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likes: nextLiked ? post.likes + 1 : post.likes - 1,
        };
      })
    );

    try {
      await fetch(`/api/feed/${encodeURIComponent(postId)}`, {
        method: "PATCH",
      });
    } catch {
      // Abaikan jika offline
    }
  };

  const handleShareLink = (postId: string) => {
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2200);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim()) return;

    try {
      const res = await fetch("/api/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: storyText.trim(),
          location: storyLocation,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setPosts((prev) => [json.data as FeedPost, ...prev]);
          setStoryText("");
          setIsShareModalOpen(false);
          return;
        }
      }
    } catch {
      // Fallback jika gagal
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !commentInput.trim()) return;

    const text = commentInput.trim();
    setCommentInput("");

    try {
      const res = await fetch(
        `/api/feed/${encodeURIComponent(activeCommentPost.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          const newComment = json.data as FeedComment;
          const updated = posts.map((post) => {
            if (post.id !== activeCommentPost.id) return post;
            const updatedPost: FeedPost = {
              ...post,
              comments: [...post.comments, newComment],
            };
            setActiveCommentPost(updatedPost);
            return updatedPost;
          });
          setPosts(updated);
          return;
        }
      }
    } catch {
      // Abaikan jika gagal
    }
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
            Cerita dan pengalaman budidaya dari petani dan penyuluh.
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
                  Pembaruan Feed
                </p>
                <p className="mt-2 p-2.5 rounded-xl bg-[#F5F8EE] text-xs text-[#1A1D18]">
                  Sari Ginting (PPL Kec. Berastagi) membagikan catatan
                  pencegahan busuk pangkal bawang merah saat musim hujan.
                </p>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
            <span>Bagikan pengalaman</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SEGMENTED SUB-TABS (KONSULTASI | PENGETAHUAN | FEED)
      ===================================================================== */}
      <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 mt-6">
        <Link
          href="/petani/komunitas"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Konsultasi
        </Link>
        <Link
          href="/petani/pengetahuan"
          className="px-4 py-2 rounded-xl text-xs font-medium text-[#636B5D] hover:text-[#1A1D18] transition"
        >
          Pengetahuan
        </Link>
        <span className="px-4 py-2 rounded-xl bg-[#EEF4E4] text-[#35530E] text-xs font-semibold">
          Feed
        </span>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN CONTENT
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN: COMMUNITY FEED POSTS (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl bg-white border border-[#E6EAE2] p-6"
            >
              {/* Post Author Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${post.avatarBg} ${post.avatarText} text-xs font-semibold flex items-center justify-center shrink-0`}
                  >
                    {post.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <h2 className="text-xs sm:text-[13px] font-bold text-[#1A1D18] leading-tight">
                        {post.author}
                      </h2>
                      {post.isVerified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-[#659315]" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#7A8274] mt-0.5">
                      {post.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Opsi lainnya"
                  className="p-1.5 rounded-lg text-[#7A8274] hover:text-[#1A1D18] hover:bg-[#FAFBF9] transition cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              {/* Post Body Text */}
              <p className="text-xs sm:text-[14px] text-[#1A1D18] mt-4 leading-relaxed">
                {post.content}
              </p>

              {/* Post Photo (Optional) */}
              {post.image && (
                <div className="mt-4 w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#EEF4E4]">
                  <img
                    src={post.image}
                    alt={post.imageAlt || post.author}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Post Engagement Footer */}
              <div className="flex items-center gap-6 mt-4 pt-1 text-xs text-[#636B5D]">
                <button
                  type="button"
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 font-medium transition cursor-pointer ${
                    post.isLiked
                      ? "text-[#E5484D]"
                      : "text-[#636B5D] hover:text-[#1A1D18]"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      post.isLiked ? "fill-[#E5484D] text-[#E5484D]" : ""
                    }`}
                  />
                  <span>{post.likes}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCommentPost(post)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#636B5D] hover:text-[#1A1D18] transition cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.comments.length + (post.id === "POST-01" ? 6 : 0)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareLink(post.id)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#636B5D] hover:text-[#1A1D18] transition cursor-pointer"
                >
                  {copiedPostId === post.id ? (
                    <>
                      <Check className="w-4 h-4 text-[#5E7D16]" />
                      <span className="text-[#5E7D16]">Tautan disalin</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Bagikan</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* RIGHT COLUMN: SPONSORED MITRA CARD & TRANSPARENCY NOTICE (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Sponsored Product Card */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5">
            {/* Store Header & Bersponsor Tag */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4 text-[#4A6B11]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1A1D18] truncate">
                    Toko Tani Sejahtera
                  </p>
                  <p className="text-[11px] text-[#7A8274] truncate">
                    Mitra Usaha · Kabanjahe
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[10px] font-medium shrink-0">
                <Tag className="w-3 h-3" />
                <span>Bersponsor</span>
              </span>
            </div>

            {/* Product Image */}
            <div className="mt-4 w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#F6F7F5] flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=700&q=80"
                alt="Fungisida hayati 500 ml"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Details */}
            <div className="mt-4">
              <h2 className="text-[15px] font-bold text-[#1A1D18]">
                Fungisida hayati 500 ml
              </h2>
              <p className="text-sm font-bold text-[#5E7D16] mt-0.5">
                Rp85.000
              </p>
              <p className="text-[11px] text-[#7A8274] mt-1">
                Terdaftar · baca label sebelum pakai
              </p>
            </div>

            {/* Store CTA */}
            <button
              type="button"
              onClick={() => setIsStoreModalOpen(true)}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-xs sm:text-[13px] font-semibold text-[#1A1D18] inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Store className="w-4 h-4 text-[#1A1D18]" />
              <span>Lihat toko</span>
            </button>
          </div>

          {/* Sponsored Transparency Disclaimer */}
          <div className="rounded-2xl bg-[#F3F4F1] border border-[#E6EAE2] p-4 flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-[#7A8274] shrink-0 mt-0.5" />
            <p className="text-xs text-[#5C6457] leading-relaxed">
              Konten bersponsor diberi label dan tidak pernah muncul di hasil
              analisis AI atau jawaban penyuluh.
            </p>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          MODAL 1: BAGIKAN PENGALAMAN BUDIDAYA
      ===================================================================== */}
      {isShareModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsShareModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1D18]">
                Bagikan pengalaman budidaya
              </h2>
              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Lokasi kebun
                </label>
                <select
                  value={storyLocation}
                  onChange={(e) => setStoryLocation(e.target.value)}
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] px-3.5 py-2.5 text-xs text-[#1A1D18] focus:outline-none"
                >
                  <option value="Kec. Berastagi">Kec. Berastagi</option>
                  <option value="Kec. Merdeka">Kec. Merdeka</option>
                  <option value="Kec. Simpang Empat">Kec. Simpang Empat</option>
                  <option value="Kec. Tigapanah">Kec. Tigapanah</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-1.5">
                  Cerita atau tips lapangan
                </label>
                <textarea
                  rows={4}
                  required
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder="Bagikan cara penanganan hama, pengaturan drainase, atau hasil panen di kebunmu..."
                  className="w-full rounded-xl bg-[#F8F9F7] border border-[#E6EAE2] focus:border-[#82B21D] focus:bg-white p-3.5 text-xs sm:text-[13px] text-[#1A1D18] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold transition cursor-pointer"
              >
                Terbitkan ke Feed
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: KOMENTAR POSTINGAN
      ===================================================================== */}
      {activeCommentPost && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCommentPost(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1A1D18]">
                  {activeCommentPost.author}
                </p>
                <p className="text-[11px] text-[#7A8274]">
                  {activeCommentPost.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCommentPost(null)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-[13px] text-[#2C3128] mt-3 leading-relaxed">
              {activeCommentPost.content}
            </p>

            <div className="mt-5 pt-4 border-t border-[#EFEFEF] space-y-3">
              <p className="text-xs font-bold text-[#1A1D18]">
                Komentar petani &amp; penyuluh
              </p>

              {activeCommentPost.comments.length > 0 ? (
                activeCommentPost.comments.map((com) => (
                  <div
                    key={com.id}
                    className="rounded-2xl bg-[#F8F9F7] border border-[#ECEFEA] p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#1A1D18]">
                        {com.author}{" "}
                        {com.role && (
                          <span className="font-normal text-[#636B5D]">
                            · {com.role}
                          </span>
                        )}
                      </span>
                      <span className="text-[#7A8274]">{com.timeAgo}</span>
                    </div>
                    <p className="text-xs text-[#2C3128] mt-1.5 leading-relaxed">
                      {com.text}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#7A8274]">
                  Belum ada komentar pada cerita ini.
                </p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Tulis tanggapan atau pertanyaan..."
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

      {/* =====================================================================
          MODAL 3: PROFIL MITRA USAHA (TOKO TANI SEJAHTERA)
      ===================================================================== */}
      {isStoreModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsStoreModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#EEF4E4] flex items-center justify-center">
                  <Store className="w-5 h-5 text-[#4A6B11]" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3F4F1] text-[#5C6457] text-[10px] font-medium">
                    <Tag className="w-2.5 h-2.5" />
                    <span>Mitra Usaha Terverifikasi</span>
                  </span>
                  <h2 className="text-base font-bold text-[#1A1D18] mt-1">
                    Toko Tani Sejahtera
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStoreModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-[#5C6457]">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#659315] shrink-0" />
                <span>Jl. Veteran No. 42, Kec. Kabanjahe, Kab. Karo</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#659315] shrink-0" />
                <span>0812-6044-8821 (Buka 07.30 – 17.30 WIB)</span>
              </p>
            </div>

            <div className="mt-4 rounded-2xl bg-[#F8F9F7] border border-[#ECEFEA] p-4">
              <p className="text-xs font-bold text-[#1A1D18]">
                Fungisida hayati 500 ml — Rp85.000
              </p>
              <p className="text-xs text-[#5C6457] mt-1 leading-relaxed">
                Berbahan aktif agen hayati Trichoderma sp. untuk menekan
                pertumbuhan jamur patogen tanah dan bercak daun. Gunakan sesuai
                takaran pada label kemasan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsStoreModalOpen(false)}
              className="mt-5 w-full py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              Tutup info toko
            </button>
          </div>
        </div>
      )}
    </main>
  );
}