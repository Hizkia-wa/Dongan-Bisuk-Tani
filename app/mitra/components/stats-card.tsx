import React from "react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  tone?: "green" | "amber" | "red";
}

const TONE_STYLES = {
  green: "bg-[#EEF4E4] text-[#5E7D16]",
  amber: "bg-[#FEF6E7] text-[#D97706]",
  red: "bg-[#FDF2F2] text-[#DC2626]",
};

export default function StatsCard({
  icon: Icon,
  value,
  label,
  tone = "green",
}: StatsCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[#EAECE6] bg-white px-5 py-4 shadow-2xs">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[tone]}`}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <div>
        <p className="text-2xl font-bold leading-tight text-[#1A1D18]">{value}</p>
        <p className="mt-0.5 text-xs font-medium text-[#636B5D]">{label}</p>
      </div>
    </div>
  );
}
