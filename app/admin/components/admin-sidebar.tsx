"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  Users,
  Tag,
  Flag,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  adminName: string;
  badges: {
    pengguna: number;
    promosi: number;
    konten: number;
  };
}

export default function AdminSidebar({
  adminName,
  badges,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      label: "Pengguna",
      href: "/admin",
      icon: Users,
      badge: badges.pengguna,
      badgeTone: "amber" as const,
      exact: true,
    },
    {
      label: "Promosi",
      href: "/admin/promosi",
      icon: Tag,
      badge: badges.promosi,
      badgeTone: "amber" as const,
      exact: false,
    },
    {
      label: "Konten & Laporan",
      href: "/admin/konten",
      icon: Flag,
      badge: badges.konten,
      badgeTone: "red" as const,
      exact: false,
    },
  ];

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Abaikan error saat logout
    }
    router.push("/masuk/admin");
    router.refresh();
  }

  function isActive(item: (typeof navItems)[number]) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div>
        {/* Brand */}
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-2 py-1.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE5CE] bg-[#EEF4E4]">
            <Sprout className="h-5 w-5 text-[#4E7A14]" strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold leading-tight text-[#1A1D18]">
              Dongan Bisuk Tani
            </p>
            <p className="text-[11px] font-medium text-[#636B5D]">
              Panel Admin
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="mt-7 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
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

                {item.badge > 0 && (
                  <span
                    className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-white/25 text-white"
                        : item.badgeTone === "red"
                          ? "bg-[#FEE2E2] text-[#DC2626]"
                          : "bg-[#FEF3C7] text-[#B45309]"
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

      {/* Bottom Admin Account */}
      <div className="border-t border-[#F0F2EC] pt-4">
        <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5E7D16] text-xs font-bold text-white">
              AD
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#1A1D18]">
                {adminName}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[11px] font-medium text-[#DC2626] hover:underline cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Keluar dari panel admin"
            className="rounded-lg p-2 text-[#636B5D] transition hover:bg-[#F4F7EE] hover:text-[#1A1D18] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#EAECE6] bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE5CE] bg-[#EEF4E4]">
            <Sprout className="h-4 w-4 text-[#4E7A14]" />
          </div>
          <span className="text-sm font-bold text-[#1A1D18]">Panel Admin</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-[#EAECE6] p-2 text-[#1A1D18]"
          aria-label="Buka menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/40"
          />
          <aside className="relative z-50 h-full w-60 border-r border-[#EAECE6] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#EAECE6] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
    </>
  );
}
