"use client";

import React, { useState } from "react";
import { PackagePlus, X } from "lucide-react";
import type { Product } from "@/lib/mitra-types";

interface RestockModalProps {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function RestockModal({
  product,
  onClose,
  onSaved,
}: RestockModalProps) {
  const [addAmount, setAddAmount] = useState("10");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!product) return null;

  const parsedAdd = Math.max(1, Number.parseInt(addAmount, 10) || 0);
  const nextStock = product.stok + parsedAdd;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/mitra/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stok: nextStock }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui stok");
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[400px] rounded-[24px] bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#7A8274] hover:bg-[#F4F7EE] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF6E7] text-[#D97706]">
            <PackagePlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1A1D18]">Restok Produk</h2>
            <p className="text-xs text-[#636B5D]">{product.nama}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8F5] px-4 py-3 text-xs">
            <span className="text-[#636B5D]">Stok saat ini</span>
            <span className="font-bold text-[#B45309]">
              {product.stok} {product.satuan}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#353B31]">
              Jumlah tambahan stok ({product.satuan})
            </label>
            <div className="mt-2 flex gap-2">
              {[5, 10, 20, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAddAmount(String(preset))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    addAmount === String(preset)
                      ? "border-[#82B21D] bg-[#EEF4E4] text-[#4E7A14]"
                      : "border-[#E2E8D8] bg-white text-[#353B31] hover:bg-[#F7F8F5]"
                  }`}
                >
                  +{preset}
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              value={addAmount}
              onChange={(e) => setAddAmount(e.target.value)}
              className="mt-2.5 w-full rounded-xl border border-[#E2E8D8] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1A1D18] outline-none focus:border-[#82B21D]"
              required
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-4 py-2.5 text-xs">
            <span className="text-[#4E7A14]">Total stok setelah restok</span>
            <span className="font-bold text-[#2D4F1E]">
              {nextStock} {product.satuan}
            </span>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[#E2E8D8] py-2.5 text-xs font-semibold text-[#1A1D18] hover:bg-gray-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-[#82B21D] py-2.5 text-xs font-semibold text-white hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan restok"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
