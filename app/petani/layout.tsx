"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Home,
  Camera,
  FileText,
  Radar,
  Users,
  BookOpen,
  Layers,
  ArrowRight,
  Settings,
  ChevronRight,
} from "lucide-react";

const petaniMenus = [
  {
    label: "Beranda",
    href: "/petani/beranda",
    icon: Home,
  },
  {
    label: "Lapor masalah",
    href: "/petani/lapor",
    icon: Camera,
  },
  {
    label: "Kasus saya",
    href: "/petani/kasus/KS-2611-001",
    matchPrefix: "/petani/kasus",
    icon: FileText,
  },
  {
    label: "Crop Radar",
    href: "/petani/radar",
    icon: Radar,
  },
  {
    label: "Komunitas",
    href: "/petani/komunitas",
    icon: Users,
  },
  {
    label: "Pengetahuan",
    href: "/petani/pengetahuan",
    icon: BookOpen,
  },
  {
    label: "Feed",
    href: "/petani/feed",
    icon: Layers,
  },
];

export default function PetaniLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFBF9] text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      {/* =====================================================================
          DESKTOP SIDEBAR
      ===================================================================== */}
      <aside className="hidden lg:flex lg:w-[250px] lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-[#ECEFEA] p-4">
        <div>
          {/* Brand Header */}
          <Link href="/" className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-xl bg-[#F4F7EE] border border-[#DCE5CE] overflow-hidden flex items-center justify-center p-1 shrink-0">
              <Image
                src="/images/logo.png"
                alt="Logo Dongan Bisuk Tani"
                width={36}
                height={36}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-[14px] font-bold tracking-tight text-[#1A1D18] leading-tight">
                Dongan Bisuk Tani
              </p>
              <p className="text-[11px] text-[#636B5D] mt-0.5">Petani</p>
            </div>
          </Link>

          {/* Menu List */}
          <div className="mt-7">
            <p className="px-3 text-[10px] font-semibold tracking-wider uppercase text-[#8C9486]">
              MENU
            </p>
            <nav className="mt-2 space-y-1">
              {petaniMenus.map((item) => {
                const IconComponent = item.icon;
                const prefix = item.matchPrefix || item.href;
                const isActive =
                  item.href === "/petani/beranda"
                    ? pathname === "/petani/beranda" || pathname === "/petani"
                    : pathname.startsWith(prefix);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] transition ${
                      isActive
                        ? "bg-[#82B21D] text-white font-semibold shadow-2xs"
                        : "text-[#2C3128] hover:bg-[#F4F7EE] font-medium"
                    }`}
                  >
                    <IconComponent className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Sidebar Cards */}
        <div className="space-y-3 pt-6">
          {/* Quick Report Callout */}
          <div className="rounded-2xl bg-[#EEF4E4]/80 border border-[#E3ECD4] p-3.5">
            <p className="text-xs font-medium text-[#2C3128]">
              Ada gejala baru di kebun?
            </p>
            <Link
              href="/petani/lapor"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E7D16] hover:underline mt-1.5"
            >
              <span>Lapor sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Settings Link */}
          <Link
            href="/petani/profil"
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[#2C3128] hover:bg-[#F4F7EE] transition"
          >
            <Settings className="w-4 h-4 text-[#5C6457]" />
            <span>Pengaturan</span>
          </Link>

          {/* User Profile Pill */}
          <Link
            href="/petani/profil"
            className="rounded-2xl bg-[#F5F6F3] hover:bg-[#ECEEE9] p-3 flex items-center justify-between gap-2 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#4A6B11] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                FS
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1A1D18] truncate">
                  Febri Silaen
                </p>
                <p className="text-[11px] text-[#636B5D] truncate">
                  Petani · Berastagi
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#636B5D] shrink-0" />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MOBILE HEADER (TAMPIL DI LAYAR KECIL / PWA)
      ===================================================================== */}
      <header className="lg:hidden bg-white border-b border-[#ECEFEA] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F4F7EE] border border-[#DCE5CE] overflow-hidden flex items-center justify-center p-1">
              <Image
                src="/images/logo.png"
                alt="Logo Dongan Bisuk Tani"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#1A1D18]">
                Dongan Bisuk Tani
              </p>
              <p className="text-[10px] text-[#636B5D]">Petani · Berastagi</p>
            </div>
          </div>

          <Link
            href="/petani/profil"
            className="w-8 h-8 rounded-full bg-[#4A6B11] text-white text-[11px] font-semibold flex items-center justify-center"
          >
            FS
          </Link>
        </div>

        <nav className="flex items-center gap-1.5 mt-3 overflow-x-auto pb-1">
          {petaniMenus.map((item) => {
            const prefix = item.matchPrefix || item.href;
            const isActive =
              item.href === "/petani/beranda"
                ? pathname === "/petani/beranda" || pathname === "/petani"
                : pathname.startsWith(prefix);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 ${
                  isActive
                    ? "bg-[#82B21D] text-white"
                    : "bg-[#F5F6F3] text-[#2C3128]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* =====================================================================
          MAIN PAGE CONTENT
      ===================================================================== */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}