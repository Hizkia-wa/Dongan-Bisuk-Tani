"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, AlertTriangle } from "lucide-react";
import ProductTable from "../components/product-table";
import RestockModal from "../components/restock-modal";
import { triggerMitraRefresh } from "../components/mitra-shell";
import {
  LOW_STOCK_THRESHOLD,
  PRODUCT_CATEGORIES,
  type Product,
} from "@/lib/mitra-types";

export default function MitraProdukPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (kategori !== "Semua") params.set("kategori", kategori);
      if (lowStockOnly) params.set("lowStock", "true");
      const res = await fetch(`/api/mitra/products?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setProducts(data.products ?? []);
    } finally {
      setLoading(false);
    }
  }, [query, kategori, lowStockOnly]);

  useEffect(() => {
    let cancelled = false;
    async function fetchFiltered() {
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (kategori !== "Semua") params.set("kategori", kategori);
        if (lowStockOnly) params.set("lowStock", "true");
        const res = await fetch(`/api/mitra/products?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) setProducts(data.products ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchFiltered();
    return () => {
      cancelled = true;
    };
  }, [query, kategori, lowStockOnly]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
            Kelola Produk &amp; Stok
          </h1>
          <p className="mt-1 text-sm text-[#636B5D]">
            Tambah, edit, pantau stok (≤ {LOW_STOCK_THRESHOLD} otomatis
            memunculkan notifikasi restok), dan kelola status promosi.
          </p>
        </div>

        <Link
          href="/mitra/produk/tambah"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#82B21D] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#739F18]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>Tambah produk</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EAECE6] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#E6EAE2] bg-[#FAFAF8] px-3.5 py-2">
          <Search className="h-4 w-4 text-[#7A8274]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama produk atau deskripsi..."
            className="w-full bg-transparent text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["Semua", ...PRODUCT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setKategori(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                kategori === cat
                  ? "bg-[#82B21D] text-white"
                  : "border border-[#E2E8D8] bg-white text-[#353B31] hover:bg-[#F7F8F5]"
              }`}
            >
              {cat}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setLowStockOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              lowStockOnly
                ? "bg-[#D97706] text-white"
                : "border border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Stok ≤ {LOW_STOCK_THRESHOLD}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : (
        <ProductTable
          products={products}
          onQuickRestock={(p) => setRestockTarget(p)}
        />
      )}

      <RestockModal
        product={restockTarget}
        onClose={() => setRestockTarget(null)}
        onSaved={() => {
          loadProducts();
          triggerMitraRefresh();
        }}
      />
    </div>
  );
}
