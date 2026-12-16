"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Tag,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  ShoppingBag,
  ArrowRight,
  PackagePlus,
} from "lucide-react";
import DashboardHeader from "./components/dashboard-header";
import StatsCard from "./components/stats-card";
import ProductTable from "./components/product-table";
import RevisionCard from "./components/revision-card";
import ApprovalCard from "./components/approval-card";
import RestockModal from "./components/restock-modal";
import { triggerMitraRefresh } from "./components/mitra-shell";
import {
  LOW_STOCK_THRESHOLD,
  type MitraNotification,
  type Product,
  type StoreProfile,
} from "@/lib/mitra-types";

interface DashboardPayload {
  store: StoreProfile;
  stats: {
    produkAktif: number;
    promosiTayang: number;
    menungguModerasi: number;
    stokMenipisCount: number;
    unreadNotifCount: number;
    unreadChatCount: number;
    pendingOrdersCount: number;
  };
  products: Product[];
  revisions: Product[];
  notifications: MitraNotification[];
}

export default function MitraDashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/mitra/dashboard", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as DashboardPayload;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  async function handleMarkAllRead() {
    await fetch("/api/mitra/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await fetchDashboard();
    triggerMitraRefresh();
  }

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-72 animate-pulse rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#EAECE6] bg-white p-8 text-center">
        <p className="text-sm text-[#5C6457]">
          Gagal memuat data toko mitra. Silakan muat ulang halaman.
        </p>
      </div>
    );
  }

  const lowStockProducts = data.products.filter(
    (p) => p.stok <= LOW_STOCK_THRESHOLD && p.status !== "Nonaktif",
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        store={data.store}
        notifications={data.notifications}
        unreadNotifCount={data.stats.unreadNotifCount}
        onMarkAllRead={handleMarkAllRead}
      />

      {/* Low Stock Notification Strip */}
      {lowStockProducts.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#92400E]">
                Peringatan Stok Menipis ({lowStockProducts.length} produk stok ≤{" "}
                {LOW_STOCK_THRESHOLD})
              </p>
              <p className="mt-0.5 text-xs text-[#78350F]">
                {lowStockProducts
                  .map((p) => `${p.nama} (${p.stok} ${p.satuan})`)
                  .join(" · ")}{" "}
                — Segera restok atau perbarui ketersediaan produk.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setRestockTarget(lowStockProducts[0])}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#B45309] cursor-pointer"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              <span>Restok cepat</span>
            </button>
            <Link
              href="/mitra/notifikasi"
              className="inline-flex items-center gap-1 rounded-xl border border-[#FCD34D] bg-white px-3.5 py-2 text-xs font-semibold text-[#92400E] transition hover:bg-[#FEF3C7]"
            >
              <span>Semua notifikasi</span>
            </Link>
          </div>
        </div>
      )}

      {/* 3 Stats Cards (Matching Screenshot 1) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          icon={Tag}
          value={data.stats.produkAktif}
          label="Produk aktif"
          tone="green"
        />
        <StatsCard
          icon={CheckCircle2}
          value={data.stats.promosiTayang}
          label="Promosi tayang"
          tone="green"
        />
        <StatsCard
          icon={Clock}
          value={data.stats.menungguModerasi}
          label="Menunggu moderasi"
          tone="amber"
        />
      </div>

      {/* Main 2-Column Content (Matching Screenshot 1) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1A1D18]">
              Daftar Produk &amp; Promosi
            </h2>
            <Link
              href="/mitra/produk"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E7D16] hover:underline"
            >
              <span>Kelola semua ({data.products.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ProductTable
            products={data.products}
            onQuickRestock={(p) => setRestockTarget(p)}
          />

          {/* Quick Pemesanan & Chat Banner */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/mitra/pemesanan"
              className="group flex items-center justify-between rounded-2xl border border-[#EAECE6] bg-white p-4 shadow-2xs transition hover:border-[#82B21D]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#5E7D16]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1A1D18]">
                    Buat Pemesanan
                  </p>
                  <p className="text-xs text-[#636B5D]">
                    Pilih jumlah &amp; bayar, langsung masuk ke chat
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#7A8274] transition group-hover:translate-x-0.5 group-hover:text-[#5E7D16]" />
            </Link>

            <Link
              href="/mitra/chat"
              className="group flex items-center justify-between rounded-2xl border border-[#EAECE6] bg-white p-4 shadow-2xs transition hover:border-[#82B21D]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#5E7D16]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1A1D18]">
                    Chat &amp; Pengantaran
                    {data.stats.unreadChatCount > 0 && (
                      <span className="ml-2 rounded-full bg-[#82B21D] px-2 py-0.5 text-[10px] font-bold text-white">
                        {data.stats.unreadChatCount} baru
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#636B5D]">
                    {data.stats.pendingOrdersCount} pesanan aktif didiskusikan
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#7A8274] transition group-hover:translate-x-0.5 group-hover:text-[#5E7D16]" />
            </Link>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          {data.revisions.map((rev) => (
            <RevisionCard key={rev.id} product={rev} />
          ))}
          <ApprovalCard />
        </div>
      </div>

      <RestockModal
        product={restockTarget}
        onClose={() => setRestockTarget(null)}
        onSaved={() => {
          fetchDashboard();
          triggerMitraRefresh();
        }}
      />
    </div>
  );
}
