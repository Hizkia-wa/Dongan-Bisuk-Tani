"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Check,
  Plus,
  Bell,
  AlertTriangle,
  MessageSquare,
  PackageCheck,
  ArrowRight,
} from "lucide-react";
import type { MitraNotification, StoreProfile } from "@/lib/mitra-types";

interface DashboardHeaderProps {
  store: StoreProfile;
  notifications: MitraNotification[];
  unreadNotifCount: number;
  onMarkAllRead?: () => void;
}

export default function DashboardHeader({
  store,
  notifications,
  unreadNotifCount,
  onMarkAllRead,
}: DashboardHeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18] sm:text-[28px]">
            {store.namaToko}
          </h1>
          {store.terverifikasi && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4E4] px-3 py-1 text-xs font-semibold text-[#5E7D16]">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Mitra terverifikasi</span>
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[#636B5D]">
          {store.peranLabel} · {store.kota}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Notification Bell Popover */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#E2E8D8] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1A1D18] shadow-2xs transition hover:bg-[#F8FAF4] cursor-pointer"
            aria-label="Lihat notifikasi"
          >
            <Bell className="h-4 w-4 text-[#5E7D16]" />
            <span className="hidden sm:inline">Notifikasi</span>
            {unreadNotifCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D97706] px-1.5 text-[11px] font-bold text-white">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-40 mt-2 w-[340px] max-w-[90vw] rounded-2xl border border-[#E6EAE2] bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#F0F2EC] pb-3">
                <div>
                  <h2 className="text-sm font-bold text-[#1A1D18]">
                    Notifikasi Toko
                  </h2>
                  <p className="text-[11px] text-[#636B5D]">
                    Peringatan stok (≤ 5), moderasi & pesanan
                  </p>
                </div>
                {unreadNotifCount > 0 && onMarkAllRead && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-semibold text-[#5E7D16] hover:underline cursor-pointer"
                  >
                    Tandai dibaca
                  </button>
                )}
              </div>

              <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#636B5D]">
                    Semua stok aman dan tidak ada notifikasi baru.
                  </p>
                ) : (
                  notifications.slice(0, 5).map((notif) => (
                    <Link
                      key={notif.id}
                      href={notif.actionHref}
                      onClick={() => setNotifOpen(false)}
                      className={`block rounded-xl border p-3 transition ${
                        notif.severity === "danger"
                          ? "border-[#FADBD8] bg-[#FEF6F6] hover:bg-[#FDF0F0]"
                          : notif.severity === "warning"
                            ? "border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7]/60"
                            : "border-[#DCE5CE] bg-[#F7FAF1] hover:bg-[#EEF4E4]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 shrink-0">
                          {notif.type === "pesanan_baru" ? (
                            <MessageSquare className="h-4 w-4 text-[#5E7D16]" />
                          ) : notif.type === "stok_menipis" ? (
                            <PackageCheck className="h-4 w-4 text-[#D97706]" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#1A1D18]">
                              {notif.title}
                            </p>
                            {!notif.read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#D97706]" />
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5C6457]">
                            {notif.description}
                          </p>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5E7D16]">
                            <span>{notif.actionLabel}</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <div className="mt-3 border-t border-[#F0F2EC] pt-3 text-center">
                <Link
                  href="/mitra/notifikasi"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-[#5E7D16] hover:underline"
                >
                  Lihat semua notifikasi ({notifications.length})
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* + Tambah produk CTA */}
        <Link
          href="/mitra/produk/tambah"
          className="inline-flex items-center gap-2 rounded-xl bg-[#82B21D] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#739F18]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>Tambah produk</span>
        </Link>
      </div>
    </header>
  );
}
