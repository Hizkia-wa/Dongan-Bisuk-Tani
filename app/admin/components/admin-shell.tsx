"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import AdminSidebar from "./admin-sidebar";

export interface AdminNotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "danger" | "warning" | "info";
}

export function triggerAdminRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("admin:refresh"));
  }
}

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [adminName, setAdminName] = useState("Admin Platform");
  const [badges, setBadges] = useState({
    pengguna: 0,
    promosi: 0,
    konten: 0,
  });

  const loadSummary = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/summary", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.badges) setBadges(data.badges);
      if (data.currentUser?.nama) setAdminName(data.currentUser.nama);
    } catch {
      // Gunakan fallback
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const res = await fetch("/api/admin/summary", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.badges) setBadges(data.badges);
        if (data.currentUser?.nama) setAdminName(data.currentUser.nama);
      } catch {
        // Gunakan fallback
      }
    }
    void init();
    const onRefresh = () => {
      void loadSummary();
    };
    window.addEventListener("admin:refresh", onRefresh);
    return () => {
      cancelled = true;
      window.removeEventListener("admin:refresh", onRefresh);
    };
  }, [loadSummary]);

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#1A1D18] lg:flex">
      <Suspense
        fallback={
          <aside className="hidden w-60 shrink-0 border-r border-[#EAECE6] bg-white lg:block" />
        }
      >
        <AdminSidebar adminName={adminName} badges={badges} />
      </Suspense>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-7 lg:px-10">
        <div className="mx-auto max-w-[1220px]">
          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-2xl bg-white" />
            }
          >
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
