"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ProductForm from "../../../components/product-form";
import type { Product } from "@/lib/mitra-types";

export default function EditPromosiPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/mitra/products/${params.id}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setProduct(data.product);
      } finally {
        setLoading(false);
      }
    }
    if (params?.id) load();
  }, [params?.id]);

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  }

  if (notFound || !product) {
    return (
      <div className="rounded-2xl border border-[#EAECE6] bg-white p-8 text-center">
        <p className="text-sm font-semibold text-[#1A1D18]">
          Promosi tidak ditemukan
        </p>
        <Link
          href="/mitra"
          className="mt-4 inline-block rounded-xl bg-[#82B21D] px-4 py-2 text-xs font-semibold text-white"
        >
          Kembali ke beranda toko
        </Link>
      </div>
    );
  }

  return <ProductForm mode="fix-promotion" initialProduct={product} />;
}
