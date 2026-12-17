"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Panduan", href: "/panduan" },
  { label: "Komunitas", href: "/komunitas-tersedia" },
];

export default function PublicNavbar() {
  const pathname = usePathname();

  return (
    <header className="max-w-7xl mx-auto px-6 md:px-12 pt-6 pb-4">
      <div className="flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F4F7EE] border border-[#DCE5CE] overflow-hidden flex items-center justify-center p-1 shadow-sm">
            <Image
              src="/logo/logo-dongan-tani.png"
              alt="Logo Dongan Bisuk Tani"
              width={36}
              height={36}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-semibold text-[15px] tracking-tight text-[#1A1D18]">
            Dongan Bisuk Tani
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((nav) => {
            const isActive =
              nav.href === "/"
                ? pathname === "/"
                : pathname.startsWith(nav.href);

            return (
              <Link
                key={nav.href}
                href={nav.href}
                className={`px-4 py-2 rounded-xl text-sm transition-all ${
                  isActive
                    ? "bg-white text-[#1A1D18] font-semibold shadow-sm"
                    : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
                }`}
              >
                {nav.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/masuk"
            className="px-4 sm:px-5 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-[#1A1D18] text-sm font-semibold shadow-sm transition"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold shadow-sm transition"
          >
            Daftar sebagai petani
          </Link>
        </div>
      </div>

      {/* Mobile / PWA Navigation Pill Bar */}
      <nav className="flex md:hidden items-center gap-1.5 mt-4 overflow-x-auto pb-1">
        {navItems.map((nav) => {
          const isActive =
            nav.href === "/"
              ? pathname === "/"
              : pathname.startsWith(nav.href);

          return (
            <Link
              key={nav.href}
              href={nav.href}
              className={`px-3.5 py-1.5 rounded-xl text-xs transition-all shrink-0 ${
                isActive
                  ? "bg-white text-[#1A1D18] font-semibold shadow-sm"
                  : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
              }`}
            >
              {nav.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}