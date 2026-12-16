"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  PackagePlus,
  MessageSquare,
  CheckCheck,
  Pencil,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import RestockModal from "../components/restock-modal";
import { triggerMitraRefresh } from "../components/mitra-shell";
import {
  LOW_STOCK_THRESHOLD,
  type MitraNotification,
  type Product,
} from "@/lib/mitra-types";

type FilterType = "semua" | MitraNotification["type"];

export default function MitraNotifikasiPage() {
  const [notifications, setNotifications] = useState<MitraNotification[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<FilterType>("semua");
  const [loading, setLoading] = useState(true);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [notifRes, prodRes] = await Promise.all([
        fetch("/api/mitra/notifications", { cache: "no-store" }),
        fetch("/api/mitra/products", { cache: "no-store" }),
      ]);
      if (notifRes.ok) {
        const nData = await notifRes.json();
        setNotifications(nData.notifications ?? []);
      }
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setProducts(pData.products ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function markAllRead() {
    await fetch("/api/mitra/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await loadData();
    triggerMitraRefresh();
  }

  const filtered =
    filter === "semua"
      ? notifications
      : notifications.filter((n) => n.type === filter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
            Notifikasi &amp; Tindakan Toko
          </h1>
          <p className="mt-1 text-sm text-[#636B5D]">
            Notifikasi otomatis muncul saat stok produk ≤ {LOW_STOCK_THRESHOLD}{" "}
            untuk segera merestok, ada revisi promosi, atau pesanan masuk.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E2E8D8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1A1D18] transition hover:bg-[#F4F7EE] cursor-pointer"
          >
            <CheckCheck className="h-4 w-4 text-[#5E7D16]" />
            <span>Tandai semua dibaca ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "semua", label: `Semua (${notifications.length})` },
          {
            id: "stok_menipis",
            label: `Stok menipis ≤ ${LOW_STOCK_THRESHOLD} (${
              notifications.filter((n) => n.type === "stok_menipis").length
            })`,
          },
          {
            id: "revisi_promosi",
            label: `Revisi promosi (${
              notifications.filter((n) => n.type === "revisi_promosi").length
            })`,
          },
          {
            id: "pesanan_baru",
            label: `Pesanan baru (${
              notifications.filter((n) => n.type === "pesanan_baru").length
            })`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as FilterType)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              filter === tab.id
                ? "bg-[#82B21D] text-white"
                : "border border-[#E2E8D8] bg-white text-[#353B31] hover:border-[#82B21D]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[24px] border border-[#EAECE6] bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF4E4] text-[#5E7D16]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#1A1D18]">
            Semua aman!
          </h2>
          <p className="mt-1 text-xs text-[#636B5D]">
            Tidak ada notifikasi pada kategori ini saat ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notif) => {
            const linkedProduct = notif.productId
              ? products.find((p) => p.id === notif.productId)
              : undefined;

            return (
              <div
                key={notif.id}
                className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
                  notif.severity === "danger"
                    ? "border-[#FADBD8] bg-[#FEF6F6]"
                    : notif.severity === "warning"
                      ? "border-[#FDE68A] bg-[#FFFBEB]"
                      : "border-[#DCE5CE] bg-white"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      notif.severity === "danger"
                        ? "bg-[#FEE2E2] text-[#DC2626]"
                        : notif.severity === "warning"
                          ? "bg-[#FEF3C7] text-[#D97706]"
                          : "bg-[#EEF4E4] text-[#5E7D16]"
                    }`}
                  >
                    {notif.type === "stok_menipis" ? (
                      <PackagePlus className="h-5 w-5" />
                    ) : notif.type === "pesanan_baru" ? (
                      <MessageSquare className="h-5 w-5" />
                    ) : notif.type === "revisi_promosi" ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) : (
                      <Bell className="h-5 w-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-[#1A1D18]">
                        {notif.title}
                      </h2>
                      {!notif.read && (
                        <span className="rounded-full bg-[#D97706] px-2 py-0.5 text-[10px] font-bold text-white">
                          Baru
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C6457]">
                      {notif.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {notif.type === "stok_menipis" && linkedProduct && (
                    <button
                      type="button"
                      onClick={() => setRestockTarget(linkedProduct)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B45309] cursor-pointer"
                    >
                      <PackagePlus className="h-3.5 w-3.5" />
                      <span>Restok sekarang</span>
                    </button>
                  )}

                  <Link
                    href={notif.actionHref}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8D8] bg-white px-4 py-2 text-xs font-semibold text-[#1A1D18] transition hover:bg-[#F4F7EE]"
                  >
                    {notif.type === "stok_menipis" ? (
                      <Pencil className="h-3.5 w-3.5 text-[#5E7D16]" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-[#5E7D16]" />
                    )}
                    <span>{notif.actionLabel}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RestockModal
        product={restockTarget}
        onClose={() => setRestockTarget(null)}
        onSaved={() => {
          loadData();
          triggerMitraRefresh();
        }}
      />
    </div>
  );
}
