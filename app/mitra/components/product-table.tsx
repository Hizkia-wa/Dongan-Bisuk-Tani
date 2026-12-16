"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  PackagePlus,
  PauseCircle,
} from "lucide-react";
import {
  formatRupiah,
  LOW_STOCK_THRESHOLD,
  type Product,
} from "@/lib/mitra-types";

interface ProductTableProps {
  products: Product[];
  onQuickRestock?: (product: Product) => void;
}

export default function ProductTable({
  products,
  onQuickRestock,
}: ProductTableProps) {
  function renderStatusBadge(status: Product["status"]) {
    switch (status) {
      case "Tayang":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4E4] px-3 py-1 text-xs font-semibold text-[#5E7D16]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Tayang</span>
          </span>
        );
      case "Menunggu moderasi":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E7] px-3 py-1 text-xs font-semibold text-[#B45309]">
            <Clock className="h-3.5 w-3.5" />
            <span>Menunggu moderasi</span>
          </span>
        );
      case "Perlu revisi":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F2] px-3 py-1 text-xs font-semibold text-[#DC2626]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Perlu revisi</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
            <PauseCircle className="h-3.5 w-3.5" />
            <span>Nonaktif</span>
          </span>
        );
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAECE6] bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] text-left">
          <thead>
            <tr className="border-b border-[#F0F2EC] bg-[#FAFAF8] text-xs font-medium text-[#7A8274]">
              <th className="px-5 py-3.5 font-medium">Produk</th>
              <th className="px-4 py-3.5 font-medium">Harga &amp; Stok</th>
              <th className="px-4 py-3.5 font-medium">Jenis</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="px-5 py-3.5 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2F4EE] text-sm">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-10 text-center text-sm text-[#636B5D]"
                >
                  Belum ada produk. Klik &ldquo;+ Tambah produk&rdquo; untuk menambahkan
                  katalog pertama.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const isLowStock = product.stok <= LOW_STOCK_THRESHOLD;
                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-[#FAFBF8]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.foto || "/images/produk/fungisida.svg"}
                          alt={product.nama}
                          className="h-12 w-12 shrink-0 rounded-xl border border-[#EAECE6] bg-[#F7F8F5] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1A1D18]">
                            {product.nama}
                          </p>
                          <p className="mt-0.5 text-xs text-[#636B5D]">
                            {product.kategori}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-[#1A1D18]">
                        {formatRupiah(product.harga)}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            product.stok === 0
                              ? "bg-[#FDF2F2] text-[#DC2626]"
                              : isLowStock
                                ? "bg-[#FEF3C7] text-[#B45309]"
                                : "bg-[#F4F7EE] text-[#5C6457]"
                          }`}
                        >
                          Stok: {product.stok} {product.satuan}
                          {isLowStock ? " · Perlu restok" : ""}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-[13px] text-[#353B31]">
                      {product.jenis}
                    </td>

                    <td className="px-4 py-4">{renderStatusBadge(product.status)}</td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {isLowStock && onQuickRestock && (
                          <button
                            type="button"
                            onClick={() => onQuickRestock(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] px-2.5 py-1.5 text-xs font-semibold text-[#B45309] transition hover:bg-[#FEF3C7] cursor-pointer"
                            title="Tambah stok cepat"
                          >
                            <PackagePlus className="h-3.5 w-3.5" />
                            <span>Restok</span>
                          </button>
                        )}
                        <Link
                          href={`/mitra/produk/${product.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1D18] transition hover:bg-[#F4F7EE]"
                        >
                          <Pencil className="h-3 w-3 text-[#5E7D16]" />
                          <span>Edit</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
