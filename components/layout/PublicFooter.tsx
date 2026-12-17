import React from "react";
import Image from "next/image";

export default function PublicFooter() {
  return (
    <footer className="border-t border-[#ECEFEA] bg-white py-7">
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EEF4E4] border border-[#DCE5CE] overflow-hidden flex items-center justify-center p-0.5">
            <Image
              src="/logo/logo-dongan-tani.png"
              alt="Logo Dongan Bisuk Tani"
              width={28}
              height={28}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-sm font-semibold text-[#1A1D18]">
            Dongan Bisuk Tani
          </span>
        </div>

        <p className="text-xs text-[#7A8274]">
          Prototipe PMIA 2026 · Horticulture Social Impact Challenge
        </p>
      </div>
    </footer>
  );
}