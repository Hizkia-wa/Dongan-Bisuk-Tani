"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, Bell, AlertTriangle, ArrowRight } from "lucide-react";
import type { AdminNotificationItem } from "./admin-shell";

interface AdminTopbarProps {
  title: string;
  subtitle: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
}

export default function AdminTopbar({
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari nama, wilayah, atau ID",
}: AdminTopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>(
    [],
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadNotifs() {
      try {
        const res = await fetch("/api/admin/summary", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) setNotifications(data.notifications ?? []);
      } catch {
        // Abaikan
      }
    }
    if (notifOpen) void loadNotifs();
    return () => {
      cancelled = true;
    };
  }, [notifOpen]);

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
    <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18] sm:text-[26px]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#636B5D]">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex flex-1 items-center gap-2.5 rounded-full border border-[#E6EAE2] bg-white px-4 py-2.5 shadow-2xs sm:w-72 sm:flex-none">
          <Search className="h-4 w-4 shrink-0 text-[#8C9486]" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-xs sm:text-[13px] text-[#1A1D18] outline-none placeholder:text-[#9CA397]"
          />
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifikasi admin"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E6EAE2] bg-white text-[#353B31] shadow-2xs transition hover:bg-[#F4F7EE] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-2xl border border-[#E6EAE2] bg-white p-4 shadow-xl">
              <p className="border-b border-[#F0F2EC] pb-2.5 text-xs font-bold text-[#1A1D18]">
                Antrean Prioritas Admin
              </p>
              <div className="mt-2.5 max-h-72 space-y-2 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-5 text-center text-xs text-[#636B5D]">
                    Tidak ada antrean mendesak.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setNotifOpen(false)}
                      className={`block rounded-xl border p-3 transition ${
                        n.tone === "danger"
                          ? "border-[#FADBD8] bg-[#FEF6F6] hover:bg-[#FDF0F0]"
                          : n.tone === "warning"
                            ? "border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7]/60"
                            : "border-[#DCE5CE] bg-[#F7FAF1] hover:bg-[#EEF4E4]"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            n.tone === "danger"
                              ? "text-[#DC2626]"
                              : n.tone === "warning"
                                ? "text-[#D97706]"
                                : "text-[#5E7D16]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#1A1D18]">
                            {n.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-[#5C6457]">
                            {n.description}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5E7D16]">
                            <span>Periksa</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
