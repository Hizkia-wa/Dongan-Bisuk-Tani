"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Send,
  ShoppingBag,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  PackageCheck,
} from "lucide-react";
import { triggerMitraRefresh } from "../components/mitra-shell";
import {
  formatRupiah,
  ORDER_STATUSES,
  type Conversation,
  type OrderStatus,
} from "@/lib/mitra-types";

const QUICK_REPLIES_MITRA = [
  "Pesanan sudah kami konfirmasi, sedang disiapkan.",
  "Kurir kami berangkat sore ini, mohon standby ya.",
  "Untuk ongkir ke kecamatan Anda gratis minimal 2 item.",
];

const QUICK_REPLIES_BUYER = [
  "Apakah bisa dikirim hari ini sebelum sore?",
  "Saya tunggu di simpang jalan utama kebun ya Pak.",
  "Sudah saya transfer, mohon segera diproses.",
];

function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getOrderBadgeStyle(status: OrderStatus) {
  switch (status) {
    case "Selesai":
      return "bg-[#EEF4E4] text-[#4E7A14]";
    case "Dikirim":
      return "bg-blue-50 text-blue-700";
    case "Diproses":
      return "bg-[#FEF3C7] text-[#B45309]";
    case "Dibatalkan":
      return "bg-red-50 text-red-700";
    default:
      return "bg-amber-50 text-amber-800";
  }
}

function ChatContent() {
  const searchParams = useSearchParams();
  const queryConvId = searchParams.get("conversationId");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [search, setSearch] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [messageText, setMessageText] = useState("");
  const [senderRole, setSenderRole] = useState<"mitra" | "pembeli">("mitra");
  const [sending, setSending] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeId =
    selectedConvId ??
    (queryConvId && conversations.some((c) => c.id === queryConvId)
      ? queryConvId
      : conversations[0]?.id ?? null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/mitra/chats", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setConversations((data.conversations ?? []) as Conversation[]);
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadActiveConversation = useCallback(async (id: string) => {
    const res = await fetch(`/api/mitra/chats/${id}?markRead=true`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    setActiveConv(data.conversation);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
    );
    triggerMitraRefresh();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initList() {
      try {
        const res = await fetch("/api/mitra/chats", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) {
          setConversations((data.conversations ?? []) as Conversation[]);
        }
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    }
    void initList();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    async function initConv() {
      const res = await fetch(`/api/mitra/chats/${activeId}?markRead=true`, {
        cache: "no-store",
      });
      if (!res.ok || cancelled) return;
      const data = await res.json();
      if (cancelled) return;
      setActiveConv(data.conversation);
      setConversations((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, unreadCount: 0 } : c)),
      );
      triggerMitraRefresh();
    }
    void initConv();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConv?.messages.length]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !messageText.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/mitra/chats/${activeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: messageText.trim(),
          sender: senderRole,
        }),
      });
      if (!res.ok) return;
      setMessageText("");
      await loadActiveConversation(activeId);
      await loadConversations();
      triggerMitraRefresh();
    } finally {
      setSending(false);
    }
  }

  async function handleUpdateOrderStatus(orderId: string, status: OrderStatus) {
    if (!activeId) return;
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/mitra/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      await loadActiveConversation(activeId);
      await loadConversations();
      triggerMitraRefresh();
    } finally {
      setUpdatingOrderId(null);
    }
  }

  const filteredConversations = conversations.filter(
    (c) =>
      c.buyerName.toLowerCase().includes(search.toLowerCase()) ||
      c.buyerLocation.toLowerCase().includes(search.toLowerCase()),
  );

  const quickReplies =
    senderRole === "mitra" ? QUICK_REPLIES_MITRA : QUICK_REPLIES_BUYER;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
            Chat &amp; Pesanan Pelanggan
          </h1>
          <p className="mt-1 text-sm text-[#636B5D]">
            Setiap pesanan dari fitur Pemesanan langsung masuk ke chat pembeli
            untuk diskusi pengantaran &amp; konfirmasi.
          </p>
        </div>

        <Link
          href="/mitra/pemesanan"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#82B21D] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#739F18]"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Buat Pesanan Baru</span>
        </Link>
      </div>

      {/* 2-Column Chat Container */}
      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-[24px] border border-[#EAECE6] bg-white shadow-2xs lg:grid-cols-12">
        {/* Left: Conversation List */}
        <div className="flex flex-col border-b border-[#EAECE6] lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-[#F0F2EC] p-4">
            <div className="flex items-center gap-2 rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3 py-2">
              <Search className="h-4 w-4 text-[#7A8274]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pembeli atau kecamatan..."
                className="w-full bg-transparent text-xs text-[#1A1D18] outline-none placeholder:text-[#9CA397]"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#F4F5F0] overflow-y-auto max-h-[300px] lg:max-h-[580px]">
            {loadingList ? (
              <div className="p-4 space-y-3">
                <div className="h-14 animate-pulse rounded-xl bg-[#F7F8F5]" />
                <div className="h-14 animate-pulse rounded-xl bg-[#F7F8F5]" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#636B5D]">
                Belum ada percakapan yang cocok.
              </p>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = conv.id === activeId;
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`flex w-full items-start gap-3 p-4 text-left transition cursor-pointer ${
                      isSelected ? "bg-[#F4F7EE]" : "hover:bg-[#FAFAF8]"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isSelected
                          ? "bg-[#82B21D] text-white"
                          : "bg-[#EEF4E4] text-[#4E7A14]"
                      }`}
                    >
                      {conv.buyerAvatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#1A1D18]">
                          {conv.buyerName}
                        </p>
                        <span className="shrink-0 text-[11px] text-[#8C9486]">
                          {lastMsg ? formatTime(lastMsg.createdAt) : ""}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-[#636B5D]">
                        {conv.buyerRole}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#4A5246]">
                          {lastMsg?.type === "order"
                            ? `🛒 Pesanan ${lastMsg.orderSnapshot?.orderId}`
                            : lastMsg?.text ?? "Mulai percakapan..."}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#82B21D] px-1.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Chat Thread */}
        <div className="flex flex-col bg-[#FAFAF8] lg:col-span-8">
          {!activeConv ? (
            <div className="flex flex-1 items-center justify-center p-10 text-sm text-[#636B5D]">
              Pilih percakapan di sebelah kiri untuk mulai berdiskusi.
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECE6] bg-white px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5E7D16] text-xs font-bold text-white">
                    {activeConv.buyerAvatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1A1D18]">
                      {activeConv.buyerName}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#636B5D]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {activeConv.buyerLocation}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {activeConv.buyerPhone}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/mitra/pemesanan?buyerId=${activeConv.buyerId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8D8] bg-[#F7FAF1] px-3 py-1.5 text-xs font-semibold text-[#4E7A14] transition hover:bg-[#EEF4E4]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>+ Tambah pesanan</span>
                </Link>
              </div>

              {/* Messages List */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[430px]">
                {activeConv.messages.map((msg) => {
                  if (msg.sender === "sistem") {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <span className="rounded-full border border-[#E6EAE2] bg-white px-3.5 py-1 text-[11px] font-medium text-[#636B5D]">
                          {msg.text} · {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    );
                  }

                  const isMitra = msg.sender === "mitra";

                  if (msg.type === "order" && msg.orderSnapshot) {
                    const ord = msg.orderSnapshot;
                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div className="w-full max-w-[440px] rounded-2xl border border-[#DCE5CE] bg-white p-4 shadow-xs">
                          <div className="flex items-center justify-between gap-2 border-b border-[#F0F2EC] pb-2.5">
                            <div className="flex items-center gap-2">
                              <ShoppingBag className="h-4 w-4 text-[#5E7D16]" />
                              <span className="text-xs font-bold text-[#1A1D18]">
                                Pesanan {ord.orderId}
                              </span>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderBadgeStyle(
                                ord.status,
                              )}`}
                            >
                              {ord.status}
                            </span>
                          </div>

                          <p className="mt-2.5 text-xs text-[#4A5246]">
                            {msg.text}
                          </p>

                          {/* Items inside Order Bubble */}
                          <div className="mt-3 space-y-2 rounded-xl bg-[#F7F8F5] p-3">
                            {ord.items.map((item) => (
                              <div
                                key={item.productId}
                                className="flex items-center justify-between gap-3 text-xs"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={item.productImage}
                                    alt={item.productName}
                                    className="h-9 w-9 shrink-0 rounded-lg border border-[#EAECE6] bg-white object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-[#1A1D18]">
                                      {item.productName}
                                    </p>
                                    <p className="text-[11px] text-[#636B5D]">
                                      {item.qty} × {formatRupiah(item.unitPrice)}
                                    </p>
                                  </div>
                                </div>
                                <span className="shrink-0 font-bold text-[#1A1D18]">
                                  {formatRupiah(item.subtotal)}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Payment & Delivery Info */}
                          <div className="mt-3 space-y-1.5 text-[11px] text-[#5C6457]">
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-3.5 w-3.5 text-[#5E7D16]" />
                              <span>
                                Pembayaran:{" "}
                                <strong className="text-[#1A1D18]">
                                  {ord.metodePembayaran}
                                </strong>
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Truck className="h-3.5 w-3.5 text-[#5E7D16]" />
                              <span>
                                Pengantaran:{" "}
                                <strong className="text-[#1A1D18]">
                                  {ord.metodePengantaran}
                                </strong>{" "}
                                — {ord.alamatPengantaran}
                              </span>
                            </div>
                            {ord.catatan && (
                              <p className="italic text-[#636B5D]">
                                Catatan: &ldquo;{ord.catatan}&rdquo;
                              </p>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-[#F0F2EC] pt-2.5">
                            <span className="text-xs font-semibold text-[#636B5D]">
                              Total Bayar
                            </span>
                            <span className="text-sm font-bold text-[#5E7D16]">
                              {formatRupiah(ord.totalHarga)}
                            </span>
                          </div>

                          {/* Order Status Action Controls */}
                          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#F0F2EC] pt-3">
                            <span className="mr-1 text-[11px] font-medium text-[#7A8274]">
                              Ubah status:
                            </span>
                            {ORDER_STATUSES.filter((s) => s !== "Dibatalkan").map(
                              (st) => (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={
                                    updatingOrderId === ord.orderId ||
                                    ord.status === st
                                  }
                                  onClick={() =>
                                    handleUpdateOrderStatus(ord.orderId, st)
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                                    ord.status === st
                                      ? "bg-[#82B21D] text-white"
                                      : "border border-[#E2E8D8] bg-white text-[#353B31] hover:bg-[#F4F7EE]"
                                  }`}
                                >
                                  {st === "Selesai" ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : st === "Dikirim" ? (
                                    <Truck className="h-3 w-3" />
                                  ) : st === "Diproses" ? (
                                    <PackageCheck className="h-3 w-3" />
                                  ) : (
                                    <Clock className="h-3 w-3" />
                                  )}
                                  <span>{st}</span>
                                </button>
                              ),
                            )}
                          </div>

                          <p className="mt-2 text-right text-[10px] text-[#8C9486]">
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        isMitra ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] shadow-2xs ${
                          isMitra
                            ? "rounded-br-sm bg-[#82B21D] text-white"
                            : "rounded-bl-sm border border-[#EAECE6] bg-white text-[#1A1D18]"
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <p
                          className={`mt-1 text-right text-[10px] ${
                            isMitra ? "text-white/80" : "text-[#8C9486]"
                          }`}
                        >
                          {msg.senderName} · {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <div className="border-t border-[#EAECE6] bg-white p-4 space-y-2.5">
                {/* Sender Toggle & Quick Replies */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="text-[#7A8274]">Kirim sebagai:</span>
                    <button
                      type="button"
                      onClick={() => setSenderRole("mitra")}
                      className={`rounded-full px-2.5 py-1 font-semibold transition cursor-pointer ${
                        senderRole === "mitra"
                          ? "bg-[#82B21D] text-white"
                          : "bg-[#F4F5F2] text-[#5C6457]"
                      }`}
                    >
                      Mitra (Toko)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSenderRole("pembeli")}
                      className={`rounded-full px-2.5 py-1 font-semibold transition cursor-pointer ${
                        senderRole === "pembeli"
                          ? "bg-[#5E7D16] text-white"
                          : "bg-[#F4F5F2] text-[#5C6457]"
                      }`}
                    >
                      Simulasi Pembeli
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {quickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setMessageText(qr)}
                      className="rounded-full border border-[#E2E8D8] bg-[#FAFAF8] px-3 py-1 text-[11px] text-[#4A5246] transition hover:border-[#82B21D] hover:bg-[#F4F7EE] cursor-pointer"
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Tulis pesan diskusi pengantaran sebagai ${
                      senderRole === "mitra" ? "Mitra" : activeConv.buyerName
                    }...`}
                    className="flex-1 rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-4 py-2.5 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397] focus:border-[#82B21D] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#82B21D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#739F18] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Kirim</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MitraChatPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}
    >
      <ChatContent />
    </Suspense>
  );
}
