"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Minus,
  Plus,
  CreditCard,
  Truck,
  User,
  MessageSquare,
  Check,
  AlertTriangle,
} from "lucide-react";
import { triggerMitraRefresh } from "../components/mitra-shell";
import {
  DELIVERY_METHODS,
  formatRupiah,
  LOW_STOCK_THRESHOLD,
  PAYMENT_METHODS,
  type DeliveryMethod,
  type PaymentMethod,
  type Product,
} from "@/lib/mitra-types";

const PRESET_BUYERS = [
  {
    id: "buyer-budi",
    name: "Pak Budi Petani",
    phone: "0812-7700-1122",
    location: "Kec. Berastagi",
    address: "Lahan Cabai Blok B, Desa Raya, Kec. Berastagi",
  },
  {
    id: "buyer-hendra",
    name: "Pak Hendra Tarigan",
    phone: "0813-6200-4455",
    location: "Kec. Tigapanah",
    address: "Simpang Tiga Tigapanah, dekat KUD Tani Jaya",
  },
  {
    id: "buyer-rina",
    name: "Ibu Rina Sembiring",
    phone: "0821-5511-3344",
    location: "Kec. Kabanjahe",
    address: "Desa Sumber Mufakat, Kec. Kabanjahe",
  },
  {
    id: "buyer-surya",
    name: "Pak Surya Ginting",
    phone: "0852-9011-7788",
    location: "Kec. Simpang Empat",
    address: "Kebun Tomat Ndokum Siroga, Kec. Simpang Empat",
  },
];

function PemesananContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialBuyerId = searchParams.get("buyerId");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const matchedPreset =
    PRESET_BUYERS.find((b) => b.id === initialBuyerId) ?? PRESET_BUYERS[0];

  const [selectedBuyerId, setSelectedBuyerId] = useState(matchedPreset.id);
  const [buyerName, setBuyerName] = useState(matchedPreset.name);
  const [buyerPhone, setBuyerPhone] = useState(matchedPreset.phone);
  const [buyerLocation, setBuyerLocation] = useState(matchedPreset.location);
  const [alamatPengantaran, setAlamatPengantaran] = useState(
    matchedPreset.address,
  );
  const [metodePembayaran, setMetodePembayaran] = useState<PaymentMethod>(
    PAYMENT_METHODS[0],
  );
  const [metodePengantaran, setMetodePengantaran] = useState<DeliveryMethod>(
    DELIVERY_METHODS[0],
  );
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/mitra/products", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const available = (data.products ?? []).filter(
          (p: Product) => p.status !== "Nonaktif",
        );
        setProducts(available);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function selectPresetBuyer(buyer: (typeof PRESET_BUYERS)[number]) {
    setSelectedBuyerId(buyer.id);
    setBuyerName(buyer.name);
    setBuyerPhone(buyer.phone);
    setBuyerLocation(buyer.location);
    setAlamatPengantaran(buyer.address);
  }

  function updateQty(product: Product, delta: number) {
    setQuantities((prev) => {
      const current = prev[product.id] ?? 0;
      const next = Math.max(0, Math.min(product.stok, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      }
      return { ...prev, [product.id]: next };
    });
  }

  const selectedItems = products
    .filter((p) => (quantities[p.id] ?? 0) > 0)
    .map((p) => ({
      product: p,
      qty: quantities[p.id],
      subtotal: p.harga * quantities[p.id],
    }));

  const totalHarga = selectedItems.reduce((sum, i) => sum + i.subtotal, 0);
  const totalQty = selectedItems.reduce((sum, i) => sum + i.qty, 0);

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (selectedItems.length === 0) {
      setError("Pilih minimal 1 produk dan tentukan jumlahnya.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/mitra/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerId: selectedBuyerId === "custom" ? undefined : selectedBuyerId,
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.trim(),
          buyerLocation: buyerLocation.trim(),
          items: selectedItems.map((i) => ({
            productId: i.product.id,
            qty: i.qty,
          })),
          metodePembayaran,
          metodePengantaran,
          alamatPengantaran: alamatPengantaran.trim(),
          catatan: catatan.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal membuat pesanan.");
        return;
      }
      triggerMitraRefresh();
      router.push(`/mitra/chat?conversationId=${data.conversation.id}`);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
            Pemesanan Produk
          </h1>
          <p className="mt-1 text-sm text-[#636B5D]">
            Pilih jumlah produk dan metode pembayaran. Setelah klik Pesan,
            ringkasan pesanan langsung terkirim ke chat untuk diskusi
            pengantaran.
          </p>
        </div>
        <Link
          href="/mitra/chat"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E2E8D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1A1D18] transition hover:bg-[#F4F7EE]"
        >
          <MessageSquare className="h-4 w-4 text-[#5E7D16]" />
          <span>Lihat Chat &amp; Pesanan</span>
        </Link>
      </div>

      <form
        onSubmit={handleOrderSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Buyer & Product Selection */}
        <div className="space-y-6 lg:col-span-7">
          {/* Pemesan */}
          <div className="rounded-[24px] border border-[#EAECE6] bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4E4] text-[#5E7D16]">
                <User className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-[#1A1D18]">
                Data Pemesan (Petani)
              </h2>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {PRESET_BUYERS.map((buyer) => {
                const active = selectedBuyerId === buyer.id;
                return (
                  <button
                    key={buyer.id}
                    type="button"
                    onClick={() => selectPresetBuyer(buyer)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#82B21D] text-white"
                        : "border border-[#E2E8D8] bg-[#FAFAF8] text-[#353B31] hover:border-[#82B21D]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    <span>{buyer.name}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setSelectedBuyerId("custom");
                  setBuyerName("");
                  setBuyerPhone("");
                  setBuyerLocation("");
                  setAlamatPengantaran("");
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedBuyerId === "custom"
                    ? "bg-[#82B21D] text-white"
                    : "border border-dashed border-[#CBD5C0] bg-white text-[#5C6457] hover:border-[#82B21D]"
                }`}
              >
                + Pemesan baru
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Nama pemesan
                </label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Nama petani / kelompok"
                  className="mt-1.5 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Nomor HP / WA
                </label>
                <input
                  type="text"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="mt-1.5 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Kecamatan / Lokasi
                </label>
                <input
                  type="text"
                  value={buyerLocation}
                  onChange={(e) => setBuyerLocation(e.target.value)}
                  placeholder="Kec. Berastagi"
                  className="mt-1.5 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  required
                />
              </div>
            </div>
          </div>

          {/* Product Picker */}
          <div className="rounded-[24px] border border-[#EAECE6] bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4E4] text-[#5E7D16]">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-[#1A1D18]">
                  Pilih Produk &amp; Jumlah
                </h2>
              </div>
              <span className="text-xs text-[#636B5D]">
                {products.length} produk tersedia
              </span>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-[#F7F8F5]" />
                <div className="h-16 animate-pulse rounded-xl bg-[#F7F8F5]" />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {products.map((product) => {
                  const qty = quantities[product.id] ?? 0;
                  const outOfStock = product.stok <= 0;
                  const lowStock =
                    product.stok > 0 && product.stok <= LOW_STOCK_THRESHOLD;
                  return (
                    <div
                      key={product.id}
                      className={`flex flex-col gap-3 rounded-2xl border p-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
                        qty > 0
                          ? "border-[#82B21D] bg-[#F9FCF4]"
                          : "border-[#EAECE6] bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.foto}
                          alt={product.nama}
                          className="h-12 w-12 shrink-0 rounded-xl border border-[#EAECE6] bg-[#F7F8F5] object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1A1D18]">
                            {product.nama}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[#5E7D16]">
                              {formatRupiah(product.harga)} / {product.satuan}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                outOfStock
                                  ? "bg-red-50 text-red-700"
                                  : lowStock
                                    ? "bg-amber-50 text-amber-800"
                                    : "bg-[#F4F7EE] text-[#5C6457]"
                              }`}
                            >
                              Stok: {product.stok}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {outOfStock ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Habis
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8D8] bg-white p-1">
                            <button
                              type="button"
                              onClick={() => updateQty(product, -1)}
                              disabled={qty === 0}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#353B31] transition hover:bg-[#F4F7EE] disabled:opacity-35 cursor-pointer"
                              aria-label={`Kurangi ${product.nama}`}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[26px] text-center text-sm font-bold text-[#1A1D18]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(product, 1)}
                              disabled={qty >= product.stok}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF4E4] text-[#4E7A14] transition hover:bg-[#82B21D] hover:text-white disabled:opacity-35 cursor-pointer"
                              aria-label={`Tambah ${product.nama}`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Payment, Delivery & Order Summary */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-[24px] border border-[#EAECE6] bg-white p-6 shadow-2xs space-y-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#1A1D18]">
                <CreditCard className="h-4 w-4 text-[#5E7D16]" />
                <span>Metode Pembayaran</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = metodePembayaran === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setMetodePembayaran(method)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "border-[#82B21D] bg-[#EEF4E4] text-[#2D4F1E]"
                          : "border-[#E6EAE2] bg-[#FAFAF8] text-[#353B31] hover:border-[#82B21D]"
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#1A1D18]">
                <Truck className="h-4 w-4 text-[#5E7D16]" />
                <span>Pengantaran</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {DELIVERY_METHODS.map((dm) => {
                  const active = metodePengantaran === dm;
                  return (
                    <button
                      key={dm}
                      type="button"
                      onClick={() => setMetodePengantaran(dm)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[#82B21D] text-white"
                          : "border border-[#E2E8D8] bg-white text-[#353B31]"
                      }`}
                    >
                      {dm}
                    </button>
                  );
                })}
              </div>

              <label className="mt-3.5 block text-xs font-semibold text-[#353B31]">
                Alamat / titik pengantaran
              </label>
              <input
                type="text"
                value={alamatPengantaran}
                onChange={(e) => setAlamatPengantaran(e.target.value)}
                placeholder="Contoh: Desa Raya, dekat simpang pos"
                className="mt-1.5 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                required
              />

              <label className="mt-3.5 block text-xs font-semibold text-[#353B31]">
                Catatan tambahan (opsional)
              </label>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Contoh: Tolong kabari sebelum kurir berangkat..."
                className="mt-1.5 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
              />
            </div>

            {/* Summary */}
            <div className="rounded-2xl bg-[#F7F8F5] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#636B5D]">
                <span>Item dipilih ({totalQty})</span>
                <span>{selectedItems.length} produk</span>
              </div>
              {selectedItems.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between text-xs font-medium text-[#1A1D18]"
                >
                  <span className="truncate pr-2">
                    {item.product.nama} × {item.qty}
                  </span>
                  <span className="shrink-0">{formatRupiah(item.subtotal)}</span>
                </div>
              ))}
              <div className="border-t border-[#E6EAE2] pt-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-[#1A1D18]">
                  Total Pesanan
                </span>
                <span className="text-lg font-bold text-[#5E7D16]">
                  {formatRupiah(totalHarga)}
                </span>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || selectedItems.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#82B21D] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#739F18] disabled:opacity-50 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
              <span>
                {submitting
                  ? "Membuat pesanan..."
                  : "Pesan & Lanjut ke Chat"}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function PemesananPage() {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}
    >
      <PemesananContent />
    </Suspense>
  );
}
