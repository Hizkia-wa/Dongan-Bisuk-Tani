"use client";

import React from "react";
import { Clock, CheckCircle2, X } from "lucide-react";
import type { Product } from "@/lib/mitra-types";

interface ModerationModalProps {
  open: boolean;
  product: Product | null;
  mode?: "create" | "edit";
  onClose: () => void;
  onAddAnother?: () => void;
  onViewStatus: () => void;
}

export default function ModerationModal({
  open,
  product,
  mode = "create",
  onClose,
  onAddAnother,
  onViewStatus,
}: ModerationModalProps) {
  if (!open || !product) return null;

  const isModeration = product.status === "Menunggu moderasi";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="moderation-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[430px] rounded-[24px] bg-white p-7 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="absolute right-5 top-5 rounded-lg p-1.5 text-[#7A8274] transition hover:bg-[#F4F7EE] hover:text-[#1A1D18] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top Status Icon */}
        <div className="flex justify-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              isModeration ? "bg-[#FEF6E7]" : "bg-[#EEF4E4]"
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                isModeration
                  ? "bg-[#D97706] text-white"
                  : "bg-[#82B21D] text-white"
              }`}
            >
              {isModeration ? (
                <Clock className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <h2
          id="moderation-modal-title"
          className="mt-5 text-center text-xl font-bold text-[#1A1D18]"
        >
          {isModeration
            ? "Menunggu moderasi"
            : mode === "edit"
              ? "Perubahan produk disimpan"
              : "Produk berhasil ditambahkan"}
        </h2>

        <p className="mt-2.5 text-center text-[13px] leading-relaxed text-[#5C6457]">
          {isModeration
            ? "Admin akan memeriksa label, klaim produk, dan nomor pendaftaran. Kamu akan diberi tahu hasilnya."
            : "Data produk dan stok sudah diperbarui di database JSON toko serta langsung tampil di beranda."}
        </p>

        {/* Summary Box */}
        <div className="mt-5 space-y-2.5 rounded-2xl bg-[#F7F8F5] p-4 text-[13px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#7A8274]">Produk</span>
            <span className="text-right font-semibold text-[#1A1D18]">
              {product.nama}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#7A8274]">Jenis</span>
            <span className="text-right font-semibold text-[#1A1D18]">
              {product.jenis === "Bersponsor" ? "Konten bersponsor" : "Katalog toko"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#7A8274]">Status</span>
            <span
              className={`text-right font-semibold ${
                isModeration ? "text-[#D97706]" : "text-[#5E7D16]"
              }`}
            >
              {product.status}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3">
          {onAddAnother && (
            <button
              type="button"
              onClick={onAddAnother}
              className="flex-1 rounded-xl border border-[#E2E8D8] bg-white py-2.5 text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition hover:bg-gray-50 cursor-pointer"
            >
              Tambah lain
            </button>
          )}
          <button
            type="button"
            onClick={onViewStatus}
            className="flex-1 rounded-xl bg-[#82B21D] py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#739F18] cursor-pointer"
          >
            Lihat status
          </button>
        </div>
      </div>
    </div>
  );
}
