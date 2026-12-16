import React from "react";
import Link from "next/link";
import { AlertTriangle, Pencil } from "lucide-react";
import type { Product } from "@/lib/mitra-types";

interface RevisionCardProps {
  product: Product;
}

export default function RevisionCard({ product }: RevisionCardProps) {
  return (
    <div className="rounded-2xl border border-[#FADBD8] bg-[#FDF2F2] p-5">
      <div className="flex items-center gap-2 text-[#B91C1C]">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <h3 className="text-[15px] font-bold">{product.nama}</h3>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[#5C4747]">
        {product.catatanAdmin ||
          "Ada bagian klaim atau detail produk yang perlu diperbaiki sebelum ditayangkan ulang."}
      </p>

      <Link
        href={`/mitra/promosi/${product.id}/edit`}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#EAECE6] bg-white px-4 py-2.5 text-xs font-semibold text-[#1A1D18] shadow-2xs transition hover:bg-gray-50"
      >
        <Pencil className="h-3.5 w-3.5 text-[#353B31]" />
        <span>Perbaiki promosi</span>
      </Link>
    </div>
  );
}
