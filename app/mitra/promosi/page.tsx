"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductTable from "../components/product-table";
import RevisionCard from "../components/revision-card";
import ApprovalCard from "../components/approval-card";
import type { Product } from "@/lib/mitra-types";

export default function MitraPromosiPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/mitra/products", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        setProducts(
          (data.products ?? []).filter(
            (p: Product) => p.jenis === "Bersponsor",
          ),
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const revisions = products.filter((p) => p.status === "Perlu revisi");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
            Promosi Bersponsor
          </h1>
          <p className="mt-1 text-sm text-[#636B5D]">
            Pantau status moderasi konten bersponsor dan perbaiki catatan admin.
          </p>
        </div>
        <Link
          href="/mitra/produk/tambah"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#82B21D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#739F18]"
        >
          <span>Ajukan promosi baru</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ProductTable products={products} />
          </div>
          <div className="space-y-5 lg:col-span-4">
            {revisions.map((rev) => (
              <RevisionCard key={rev.id} product={rev} />
            ))}
            <ApprovalCard />
          </div>
        </div>
      )}
    </div>
  );
}
