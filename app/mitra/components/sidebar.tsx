"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  Store,
  Plus,
  Package,
  ShoppingBag,
  MessageSquare,
  Bell,
  LogOut,
  LogIn,
  Menu,
  X,
} from "lucide-react";

interface SidebarProps {
  storeName: string;
  storeInitials: string;
  unreadChatCount: number;
  unreadNotifCount: number;
  currentUser?: { id: string; nama: string; role: string } | null;
}

export default function MitraSidebar({
  storeName,
  storeInitials,
  unreadChatCount,
  unreadNotifCount,
  currentUser,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      label: "Beranda toko",
      href: "/mitra",
      icon: Store,
      exact: true,
    },
    {
      label: "Tambah produk",
      href: "/mitra/produk/tambah",
      icon: Plus,
      exact: true,
    },
    {
      label: "Kelola produk",
      href: "/mitra/produk",
      icon: Package,
      exact: false,
      excludePrefix: "/mitra/produk/tambah",
    },
    {
      label: "Pemesanan",
      href: "/mitra/pemesanan",
      icon: ShoppingBag,
      exact: false,
    },
    {
      label: "Chat & Pesanan",
      href: "/mitra/chat",
      icon: MessageSquare,
      badge: unreadChatCount,
      exact: false,
    },
    {
      label: "Notifikasi",
      href: "/mitra/notifikasi",
      icon: Bell,
      badge: unreadNotifCount,
      badgeTone: "amber" as const,
      exact: false,
    },
  ];

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Abaikan error saat keluar
    }
    router.push("/masuk");
    router.refresh();
  }

  function isItemActive(item: (typeof navItems)[number]) {
    if (item.exact) return pathname === item.href;
    if (item.excludePrefix && pathname.startsWith(item.excludePrefix)) {
      return false;
    }
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div>
        {/* Brand Header */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-2 py-1.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE5CE] bg-[#F4F7EE]">
            <Sprout className="h-5 w-5 text-[#4E7A14]" strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold leading-tight text-[#1A1D18]">
              Dongan Bisuk Tani
            </p>
            <p className="text-[11px] font-medium text-[#636B5D]">Mitra Usaha</p>
          </div>
        </Link>

        {/* Menu Section */}
        <div className="mt-7">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#90988A]">
            MENU
          </p>
          <nav className="mt-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] transition ${
                    active
                      ? "bg-[#82B21D] font-semibold text-white shadow-xs"
                      : "font-medium text-[#353B31] hover:bg-[#F4F7EE] hover:text-[#1A1D18]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-white" : "text-[#636B5D]"
                      }`}
                      strokeWidth={2}
                    />
                    <span>{item.label}</span>
                  </span>

                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                        active
                          ? "bg-white text-[#5E7D16]"
                          : item.badgeTone === "amber"
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#EEF4E4] text-[#4E7A14]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Store Footer */}
      <div className="border-t border-[#F0F2EC] pt-4">
        <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5E7D16] text-xs font-bold text-white">
              {storeInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#1A1D18]">
                {currentUser ? currentUser.nama : storeName}
              </p>
              <p className="truncate text-[11px] text-[#7A8274]">
                {currentUser ? `${currentUser.role} · Aktif` : "Mitra · Mode Demo"}
              </p>
            </div>
          </div>

          {currentUser ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar akun"
              className="rounded-lg p-2 text-[#636B5D] transition hover:bg-[#F4F7EE] hover:text-[#1A1D18] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/masuk?next=/mitra"
              title="Masuk dengan akun Mitra"
              className="rounded-lg p-2 text-[#5E7D16] transition hover:bg-[#F4F7EE]"
            >
              <LogIn className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#EAECE6] bg-white px-4 py-3 lg:hidden">
        <Link href="/mitra" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE5CE] bg-[#F4F7EE]">
            <Sprout className="h-4 w-4 text-[#4E7A14]" />
          </div>
          <span className="text-sm font-bold text-[#1A1D18]">{storeName}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/mitra/notifikasi"
            className="relative rounded-lg border border-[#EAECE6] p-2 text-[#353B31]"
            aria-label="Notifikasi"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-bold text-white">
                {unreadNotifCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-[#EAECE6] p-2 text-[#1A1D18]"
            aria-label="Buka menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40"
          />
          <aside className="relative z-50 h-full w-64 border-r border-[#EAECE6] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#EAECE6] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
    </>
  );
}
