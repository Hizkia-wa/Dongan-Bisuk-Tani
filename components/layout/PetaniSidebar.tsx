"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Home,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

export const PENYULUH_STORAGE_KEY = "dbt_penyuluh_verified";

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
    href: "/petani/kasus",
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
    matchPrefix: "/petani/komunitas",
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

const penyuluhMenus = [
  {
    label: "Antrean tinjauan",
    href: "/petani/penyuluh",
    icon: ClipboardCheck,
  },
  {
    label: "Tinjau kasus",
    href: "/petani/penyuluh/tinjau",
    icon: ShieldCheck,
  },
];

export default function PetaniSidebar() {
  const pathname = usePathname();
  // Desktop (lg+): default terbuka (true); Mobile/Tablet (<lg): default tertutup (false)
  const [desktopExpanded, setDesktopExpanded] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [isPenyuluhVerified, setIsPenyuluhVerified] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(PENYULUH_STORAGE_KEY) === "true";
  });

  useEffect(() => {
    const syncPenyuluh = () => {
      setIsPenyuluhVerified(
        window.localStorage.getItem(PENYULUH_STORAGE_KEY) === "true"
      );
    };
    window.addEventListener("dbt-penyuluh-change", syncPenyuluh);
    window.addEventListener("storage", syncPenyuluh);
    return () => {
      window.removeEventListener("dbt-penyuluh-change", syncPenyuluh);
      window.removeEventListener("storage", syncPenyuluh);
    };
  }, []);

  const isMenuActive = (item: { href: string; matchPrefix?: string }) => {
    const prefix = item.matchPrefix || item.href;
    if (item.href === "/petani/beranda") {
      return pathname === "/petani/beranda" || pathname === "/petani";
    }
    if (item.href === "/petani/penyuluh") {
      return pathname === "/petani/penyuluh";
    }
    return pathname.startsWith(prefix);
  };

  const renderSidebarBody = (
    expanded: boolean,
    onToggle: () => void,
    onNavigate?: () => void
  ) => (
    <>
      {/* Top: Brand & Menu */}
      <div className="flex flex-col min-h-0 flex-1">
        <div
          className={`flex items-center ${
            expanded ? "justify-between" : "justify-center"
          } gap-2 px-1 py-1.5`}
        >
          <div
            className="flex items-center gap-3 min-w-0 select-none"
            title="Dongan Bisuk Tani"
          >
            <div className="w-9 h-9 rounded-xl bg-[#F4F7EE] border border-[#DCE5CE] overflow-hidden flex items-center justify-center p-1 shrink-0">
              <Image
                src="/logo/logo-dongan-tani.png"
                alt="Logo Dongan Bisuk Tani"
                width={36}
                height={36}
                className="w-full h-full object-contain"
              />
            </div>
            {expanded && (
              <div className="min-w-0">
                <p className="text-[14px] font-bold tracking-tight text-[#1A1D18] leading-tight truncate">
                  Dongan Bisuk Tani
                </p>
                <p className="text-[11px] text-[#636B5D] mt-0.5">
                  {pathname.startsWith("/petani/penyuluh")
                    ? "Mode penyuluh"
                    : "Petani"}
                </p>
              </div>
            )}
          </div>

          {expanded && (
            <button
              type="button"
              onClick={onToggle}
              aria-label="Ciutkan sidebar"
              title="Ciutkan sidebar"
              className="p-1.5 rounded-lg text-[#7A8274] hover:text-[#1A1D18] hover:bg-[#F4F7EE] transition cursor-pointer shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {!expanded && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Perluas sidebar"
            title="Perluas sidebar"
            className="mt-2 mx-auto p-1.5 rounded-lg text-[#7A8274] hover:text-[#1A1D18] hover:bg-[#F4F7EE] transition cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {/* Menu List */}
        <div className="mt-4 flex-1 overflow-y-auto pr-0.5">
          {expanded && (
            <p className="px-3 text-[10px] font-semibold tracking-wider uppercase text-[#8C9486]">
              MENU
            </p>
          )}
          <nav className="mt-2 space-y-1">
            {petaniMenus.map((item) => {
              const IconComponent = item.icon;
              const active = isMenuActive(item);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onNavigate}
                  title={!expanded ? item.label : undefined}
                  className={`flex items-center ${
                    expanded ? "gap-3 px-3.5" : "justify-center px-2.5"
                  } py-2.5 rounded-xl text-[13px] transition ${
                    active
                      ? "bg-[#82B21D] text-white font-semibold shadow-2xs"
                      : "text-[#2C3128] hover:bg-[#F4F7EE] font-medium"
                  }`}
                >
                  <IconComponent className="w-4 h-4 shrink-0" />
                  {expanded && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          {(isPenyuluhVerified || pathname.startsWith("/petani/penyuluh")) && (
            <div className="mt-5 pt-4 border-t border-[#F1F3EE]">
              {expanded && (
                <p className="px-3 text-[10px] font-semibold tracking-wider uppercase text-[#8C9486]">
                  PENYULUH
                </p>
              )}
              <nav className="mt-2 space-y-1">
                {penyuluhMenus.map((item) => {
                  const IconComponent = item.icon;
                  const active = isMenuActive(item);

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={onNavigate}
                      title={!expanded ? item.label : undefined}
                      className={`flex items-center ${
                        expanded ? "gap-3 px-3.5" : "justify-center px-2.5"
                      } py-2.5 rounded-xl text-[13px] transition ${
                        active
                          ? "bg-[#82B21D] text-white font-semibold shadow-2xs"
                          : "text-[#2C3128] hover:bg-[#F4F7EE] font-medium"
                      }`}
                    >
                      <IconComponent className="w-4 h-4 shrink-0" />
                      {expanded && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sidebar Cards */}
      <div className="space-y-2.5 pt-3 border-t border-[#F1F3EE] shrink-0">
        {expanded ? (
          <div className="rounded-2xl bg-[#EEF4E4]/80 border border-[#E3ECD4] p-3">
            <p className="text-xs font-medium text-[#2C3128]">
              Ada gejala baru di kebun?
            </p>
            <Link
              href="/petani/lapor"
              onClick={onNavigate}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E7D16] hover:underline mt-1"
            >
              <span>Lapor sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <Link
            href="/petani/lapor"
            onClick={onNavigate}
            title="Lapor sekarang"
            className="w-10 h-10 mx-auto rounded-xl bg-[#EEF4E4] text-[#5E7D16] hover:bg-[#E2ECD0] flex items-center justify-center transition"
          >
            <Camera className="w-4 h-4" />
          </Link>
        )}

        {/* Settings Link */}
        <Link
          href="/petani/profil"
          onClick={onNavigate}
          title={!expanded ? "Pengaturan" : undefined}
          className={`flex items-center ${
            expanded ? "gap-3 px-3.5" : "justify-center px-2.5"
          } py-2 rounded-xl text-[13px] font-medium text-[#2C3128] hover:bg-[#F4F7EE] transition`}
        >
          <Settings className="w-4 h-4 text-[#5C6457] shrink-0" />
          {expanded && <span>Pengaturan</span>}
        </Link>

        {/* User Profile Pill */}
        <Link
          href="/petani/profil"
          onClick={onNavigate}
          title={!expanded ? "Febri Silaen · Profil" : undefined}
          className={`rounded-2xl bg-[#F5F6F3] hover:bg-[#ECEEE9] ${
            expanded
              ? "p-2.5 flex items-center justify-between gap-2"
              : "p-2 flex items-center justify-center"
          } transition ${
            pathname.startsWith("/petani/profil")
              ? "ring-1 ring-[#82B21D] bg-[#F4F7EE]"
              : ""
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#4A6B11] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              FS
            </div>
            {expanded && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1A1D18] truncate">
                  Febri Silaen
                </p>
                <p className="text-[11px] text-[#636B5D] truncate">
                  Petani · Berastagi
                </p>
              </div>
            )}
          </div>
          {expanded && (
            <ChevronRight className="w-4 h-4 text-[#636B5D] shrink-0" />
          )}
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* =====================================================================
          DESKTOP SIDEBAR (lg+): Sticky 100vh, bisa diciutkan/diperluas
      ===================================================================== */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-[#ECEFEA] transition-all duration-200 ${
          desktopExpanded ? "lg:w-[250px] p-4" : "lg:w-[82px] p-3"
        }`}
      >
        {renderSidebarBody(desktopExpanded, () =>
          setDesktopExpanded((prev) => !prev)
        )}
      </aside>

      {/* =====================================================================
          MOBILE & TABLET SIDEBAR (<lg): Default mode ikon seperti sidebar tertutup.
          Saat dibuka, melayang tanpa backdrop pemblokir agar halaman body tetap bisa di-scroll.
      ===================================================================== */}
      <div className="lg:hidden sticky top-0 h-screen w-[72px] shrink-0 z-40">
        <aside
          className={`flex flex-col justify-between bg-white border-r border-[#ECEFEA] h-screen transition-all duration-200 ${
            mobileExpanded
              ? "fixed top-0 left-0 w-[250px] p-4 shadow-xl z-40"
              : "w-[72px] p-2.5"
          }`}
        >
          {renderSidebarBody(
            mobileExpanded,
            () => setMobileExpanded((prev) => !prev),
            () => setMobileExpanded(false)
          )}
        </aside>
      </div>
    </>
  );
}
