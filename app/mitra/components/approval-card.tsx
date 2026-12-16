import React from "react";
import { Check } from "lucide-react";

const APPROVAL_RULES = [
  'Label "Bersponsor" tampil otomatis',
  "Klaim produk harus bisa dibuktikan",
  "Pestisida wajib punya nomor pendaftaran",
  "Promosi tidak muncul di hasil analisis AI",
];

export default function ApprovalCard() {
  return (
    <div className="rounded-2xl border border-[#EAECE6] bg-white p-5 shadow-2xs">
      <h3 className="text-[15px] font-bold text-[#1A1D18]">
        Agar promosi cepat disetujui
      </h3>

      <ul className="mt-4 space-y-3">
        {APPROVAL_RULES.map((rule) => (
          <li
            key={rule}
            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A5246]"
          >
            <Check
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#82B21D]"
              strokeWidth={2.5}
            />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
