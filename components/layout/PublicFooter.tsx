import React from "react";
import { Sprout } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="border-t border-[#ECEFEA] bg-white py-7">
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EEF4E4] flex items-center justify-center">
            <Sprout className="w-4 h-4 text-[#2D4F1E]" strokeWidth={2.2} />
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