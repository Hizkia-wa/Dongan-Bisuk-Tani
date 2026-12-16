"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import MitraSidebar from "./sidebar";

interface CurrentUserBrief {
  id: string;
  nama: string;
  role: string;
}

export function triggerMitraRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("mitra:refresh"));
  }
}

export default function MitraShell({ children }: { children: React.ReactNode }) {
  const [storeName, setStoreName] = useState("Toko Tani Sejahtera");
  const [storeInitials, setStoreInitials] = useState("TS");
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [currentUser, setCurrentUser] = useState<CurrentUserBrief | null>(null);

  const loadCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/mitra/dashboard", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.store) {
        setStoreName(data.store.namaToko);
        setStoreInitials(data.store.inisial);
      }
      if (data.stats) {
        setUnreadChatCount(data.stats.unreadChatCount ?? 0);
        setUnreadNotifCount(data.stats.unreadNotifCount ?? 0);
      }
      setCurrentUser(data.currentUser ?? null);
    } catch {
      // Gunakan fallback state saat offline
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function syncCounts() {
      try {
        const res = await fetch("/api/mitra/dashboard", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.store) {
          setStoreName(data.store.namaToko);
          setStoreInitials(data.store.inisial);
        }
        if (data.stats) {
          setUnreadChatCount(data.stats.unreadChatCount ?? 0);
          setUnreadNotifCount(data.stats.unreadNotifCount ?? 0);
        }
        setCurrentUser(data.currentUser ?? null);
      } catch {
        // Gunakan fallback state saat offline
      }
    }
    void syncCounts();
    const handler = () => {
      void loadCounts();
    };
    window.addEventListener("mitra:refresh", handler);
    return () => {
      cancelled = true;
      window.removeEventListener("mitra:refresh", handler);
    };
  }, [loadCounts]);

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#1A1D18] lg:flex">
      <Suspense fallback={<aside className="hidden w-64 shrink-0 border-r border-[#EAECE6] bg-white lg:block" />}>
        <MitraSidebar
          storeName={storeName}
          storeInitials={storeInitials}
          unreadChatCount={unreadChatCount}
          unreadNotifCount={unreadNotifCount}
          currentUser={currentUser}
        />
      </Suspense>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-[1160px]">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
