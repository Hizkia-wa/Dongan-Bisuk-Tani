"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  Check,
  Store,
  Tag,
  ShieldCheck,
  Send,
  Save,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import ModerationModal from "./moderation-modal";
import { triggerMitraRefresh } from "./mitra-shell";
import {
  formatRupiah,
  LOW_STOCK_THRESHOLD,
  PRODUCT_CATEGORIES,
  PRODUCT_COMMODITIES,
  type Product,
  type ProductCategory,
  type ProductCommodity,
  type ProductStatus,
} from "@/lib/mitra-types";

const PRESET_IMAGES = [
  { label: "Fungisida", url: "/images/produk/fungisida.svg" },
  { label: "Pupuk NPK", url: "/images/produk/pupuk-npk.svg" },
  { label: "Benih Cabai", url: "/images/produk/benih-cabai.svg" },
  { label: "Mulsa Perak", url: "/images/produk/mulsa-perak.svg" },
  { label: "Pupuk Cair", url: "/images/produk/pupuk-cair.svg" },
  { label: "Sprayer", url: "/images/produk/sprayer.svg" },
];

interface ProductFormProps {
  mode: "create" | "edit" | "fix-promotion";
  initialProduct?: Product;
}

export default function ProductForm({
  mode,
  initialProduct,
}: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nama, setNama] = useState(initialProduct?.nama ?? "");
  const [hargaRaw, setHargaRaw] = useState(
    initialProduct ? String(initialProduct.harga) : "",
  );
  const [stokRaw, setStokRaw] = useState(
    initialProduct ? String(initialProduct.stok) : "15",
  );
  const [satuan, setSatuan] = useState(initialProduct?.satuan ?? "unit");
  const [kategori, setKategori] = useState<ProductCategory>(
    initialProduct?.kategori ?? "Pestisida & fungisida",
  );
  const [nomorKementan, setNomorKementan] = useState(
    initialProduct?.nomorKementan ?? "",
  );
  const [deskripsi, setDeskripsi] = useState(initialProduct?.deskripsi ?? "");
  const [komoditas, setKomoditas] = useState<ProductCommodity[]>(
    initialProduct?.komoditas ?? ["Cabai", "Tomat"],
  );
  const [foto, setFoto] = useState(
    initialProduct?.foto ?? "/images/produk/fungisida.svg",
  );
  const [bersponsor, setBersponsor] = useState(
    initialProduct ? initialProduct.jenis === "Bersponsor" : true,
  );
  const [status, setStatus] = useState<ProductStatus>(
    initialProduct?.status ?? "Tayang",
  );

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [savedProduct, setSavedProduct] = useState<Product | null>(null);

  const parsedPrice = Number.parseInt(hargaRaw.replace(/\D/g, ""), 10) || 0;
  const parsedStok = Math.max(0, Number.parseInt(stokRaw, 10) || 0);

  function toggleCommodity(item: ProductCommodity) {
    setKomoditas((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item],
    );
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError("Ukuran foto maksimal 1,5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFoto(reader.result);
        setError("");
      }
    };
    reader.readAsDataURL(file);
  }

  function resetFormForAnother() {
    setNama("");
    setHargaRaw("");
    setStokRaw("15");
    setSatuan("unit");
    setNomorKementan("");
    setDeskripsi("");
    setKomoditas(["Cabai", "Tomat"]);
    setFoto("/images/produk/fungisida.svg");
    setBersponsor(true);
    setSavedProduct(null);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!nama.trim()) {
      setError("Nama produk wajib diisi.");
      return;
    }
    if (parsedPrice < 100) {
      setError("Harga produk minimal Rp100.");
      return;
    }
    if (
      kategori === "Pestisida & fungisida" &&
      nomorKementan.trim().length < 3
    ) {
      setError(
        "Nomor pendaftaran Kementan wajib diisi untuk kategori Pestisida & fungisida.",
      );
      return;
    }
    if (deskripsi.trim().length < 5) {
      setError("Deskripsi produk minimal 5 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "create") {
        const res = await fetch("/api/mitra/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: nama.trim(),
            harga: parsedPrice,
            stok: parsedStok,
            satuan: satuan.trim() || "unit",
            kategori,
            bersponsor,
            nomorKementan: nomorKementan.trim(),
            deskripsi: deskripsi.trim(),
            komoditas,
            foto,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Gagal menambahkan produk.");
          return;
        }
        triggerMitraRefresh();
        setSavedProduct(data.product);
      } else if (initialProduct) {
        const res = await fetch(`/api/mitra/products/${initialProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: nama.trim(),
            harga: parsedPrice,
            stok: parsedStok,
            satuan: satuan.trim() || "unit",
            kategori,
            bersponsor,
            status: mode === "fix-promotion" ? undefined : status,
            nomorKementan: nomorKementan.trim(),
            deskripsi: deskripsi.trim(),
            komoditas,
            foto,
            ajukanUlang:
              mode === "fix-promotion" ||
              initialProduct.status === "Perlu revisi",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Gagal menyimpan perubahan.");
          return;
        }
        triggerMitraRefresh();
        setSavedProduct(data.product);
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!initialProduct) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/mitra/products/${initialProduct.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Gagal menghapus produk.");
        return;
      }
      triggerMitraRefresh();
      router.push("/mitra/produk");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setDeleting(false);
    }
  }

  const pageTitle =
    mode === "create"
      ? "Tambah produk"
      : mode === "fix-promotion"
        ? "Perbaiki promosi"
        : "Edit produk";

  const pageSubtitle =
    mode === "fix-promotion"
      ? "Perbaiki klaim atau detail produk sesuai catatan admin, lalu ajukan ulang untuk moderasi."
      : "Isi data produk. Konten bersponsor ditinjau Admin sebelum tayang.";

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Link
            href={mode === "create" ? "/mitra" : "/mitra/produk"}
            className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E2E8D8] bg-white text-[#1A1D18] shadow-2xs transition hover:bg-[#F4F7EE]"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1A1D18]">
              {pageTitle}
            </h1>
            <p className="mt-0.5 text-sm text-[#636B5D]">{pageSubtitle}</p>
          </div>
        </div>

        {mode !== "create" && initialProduct && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#FADBD8] bg-[#FDF2F2] px-4 py-2 text-xs font-semibold text-[#B91C1C] transition hover:bg-[#FCE8E8] disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{deleting ? "Menghapus..." : "Hapus produk"}</span>
          </button>
        )}
      </div>

      {/* Revision Note Banner if Perlu revisi */}
      {initialProduct?.status === "Perlu revisi" && initialProduct.catatanAdmin && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FADBD8] bg-[#FDF2F2] px-5 py-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
          <div>
            <p className="text-sm font-bold text-[#991B1B]">
              Catatan Revisi Admin
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#7F1D1D]">
              {initialProduct.catatanAdmin}
            </p>
          </div>
        </div>
      )}

      {/* 2-Column Layout (Matching Screenshot 2) */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left Column: Form Inputs */}
        <div className="space-y-5 rounded-[24px] border border-[#EAECE6] bg-white p-6 shadow-2xs sm:p-7 lg:col-span-8">
          {/* Photo Picker & Upload */}
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={foto}
                alt="Foto produk"
                className="h-20 w-20 rounded-2xl border border-[#EAECE6] bg-[#F7F8F5] object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-20 w-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#CBD5C0] bg-[#FAFAF8] text-[#636B5D] transition hover:border-[#82B21D] hover:bg-[#F4F7EE] hover:text-[#4E7A14] cursor-pointer"
              >
                <Camera className="h-5 w-5" />
                <span className="text-[11px] font-semibold">Tambah foto</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setFoto(img.url)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                      foto === img.url
                        ? "border-[#82B21D] bg-[#EEF4E4] text-[#4E7A14]"
                        : "border-[#E6EAE2] bg-white text-[#636B5D] hover:bg-[#F7F8F5]"
                    }`}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Nama Produk & Harga */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#353B31]">
                Nama produk
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Pupuk organik cair 1 L"
                className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 py-2.5 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397] focus:border-[#82B21D] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#353B31]">
                Harga
              </label>
              <div className="mt-2 flex items-center rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 focus-within:border-[#82B21D] focus-within:bg-white">
                <span className="text-sm font-medium text-[#7A8274]">Rp</span>
                <input
                  type="number"
                  min={100}
                  step={500}
                  value={hargaRaw}
                  onChange={(e) => setHargaRaw(e.target.value)}
                  placeholder="85000"
                  className="w-full bg-transparent py-2.5 pl-2 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Stok, Satuan & Status (for edit) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#353B31]">
                Stok tersedia
              </label>
              <input
                type="number"
                min={0}
                value={stokRaw}
                onChange={(e) => setStokRaw(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 py-2.5 text-sm text-[#1A1D18] outline-none focus:border-[#82B21D] focus:bg-white"
                required
              />
              <p className="mt-1 text-[11px] text-[#7A8274]">
                Notifikasi restok muncul jika stok ≤ {LOW_STOCK_THRESHOLD}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#353B31]">
                Satuan
              </label>
              <input
                type="text"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
                placeholder="botol / kg / unit"
                className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 py-2.5 text-sm text-[#1A1D18] outline-none focus:border-[#82B21D] focus:bg-white"
              />
            </div>

            {mode === "edit" && (
              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Status tayang
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-3.5 py-2.5 text-sm text-[#1A1D18] outline-none focus:border-[#82B21D] focus:bg-white"
                >
                  <option value="Tayang">Tayang</option>
                  <option value="Menunggu moderasi">Menunggu moderasi</option>
                  <option value="Perlu revisi">Perlu revisi</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            )}
          </div>

          {/* Kategori Pills */}
          <div>
            <label className="block text-xs font-semibold text-[#353B31]">
              Kategori
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = kategori === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setKategori(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "border border-[#E2E8D8] bg-white text-[#353B31] hover:border-[#82B21D]"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nomor Pendaftaran Kementan */}
          <div>
            <label className="block text-xs font-semibold text-[#353B31]">
              Nomor pendaftaran Kementan
              {kategori === "Pestisida & fungisida" && (
                <span className="ml-1.5 text-[#DC2626]">*</span>
              )}
            </label>
            <input
              type="text"
              value={nomorKementan}
              onChange={(e) => setNomorKementan(e.target.value)}
              placeholder="Wajib untuk pestisida (contoh: RI.01020120237891)"
              className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 py-2.5 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397] focus:border-[#82B21D] focus:bg-white"
            />
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-xs font-semibold text-[#353B31]">
              Deskripsi
            </label>
            <textarea
              rows={4}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Bahan aktif, kegunaan, cara pakai..."
              className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#F4F5F2] px-4 py-3 text-sm text-[#1A1D18] outline-none placeholder:text-[#9CA397] focus:border-[#82B21D] focus:bg-white"
              required
            />
          </div>

          {/* Komoditas Sasaran */}
          <div>
            <label className="block text-xs font-semibold text-[#353B31]">
              Komoditas sasaran
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {PRODUCT_COMMODITIES.map((item) => {
                const active = komoditas.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCommodity(item)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#82B21D] text-white shadow-2xs"
                        : "border border-[#E2E8D8] bg-white text-[#353B31] hover:border-[#82B21D]"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}
        </div>

        {/* Right Column: Live Preview & Submit */}
        <div className="space-y-4 lg:col-span-4">
          {/* Pratinjau di Feed petani */}
          <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs">
            <p className="text-xs font-medium text-[#7A8274]">
              Pratinjau di Feed petani
            </p>

            <div className="mt-3 rounded-2xl border border-[#EFEFEF] bg-[#FAFAF8] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EEF4E4] text-[#5E7D16]">
                    <Store className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-[#1A1D18]">
                    Toko Tani Sejahtera
                  </span>
                </div>

                {bersponsor && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7A8274]">
                    <Tag className="h-3 w-3" />
                    <span>Bersponsor</span>
                  </span>
                )}
              </div>

              <div className="mt-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                <img
                  src={foto}
                  alt={nama || "Pratinjau produk"}
                  className="h-full w-full object-contain"
                />
              </div>

              <p className="mt-3 text-sm font-bold text-[#1A1D18]">
                {nama.trim() || "Nama produk kamu"}
              </p>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-sm font-bold text-[#659315]">
                  {parsedPrice > 0 ? formatRupiah(parsedPrice) : "Rp0"}
                </p>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    parsedStok <= LOW_STOCK_THRESHOLD
                      ? "bg-[#FEF3C7] text-[#B45309]"
                      : "bg-[#EEF4E4] text-[#5E7D16]"
                  }`}
                >
                  Stok {parsedStok} {satuan || "unit"}
                </span>
              </div>
            </div>
          </div>

          {/* Toggle Bersponsor */}
          <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1A1D18]">
                  Ajukan sebagai bersponsor
                </p>
                <p className="mt-0.5 text-xs text-[#636B5D]">
                  Tampil di Feed dengan label
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={bersponsor}
                onClick={() => setBersponsor((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition cursor-pointer ${
                  bersponsor ? "bg-[#82B21D]" : "bg-[#D1D5DB]"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    bersponsor ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F4F7EE] p-3 text-xs leading-relaxed text-[#4E5A46]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#659315]" />
              <span>
                Ditinjau Admin sebelum tayang. Tidak pernah muncul di hasil
                analisis AI.
              </span>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#82B21D] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
          >
            {mode === "create" && bersponsor ? (
              <Send className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>
              {submitting
                ? "Menyimpan..."
                : mode === "fix-promotion"
                  ? "Ajukan ulang untuk moderasi"
                  : mode === "edit"
                    ? "Simpan perubahan"
                    : bersponsor
                      ? "Ajukan untuk moderasi"
                      : "Simpan ke katalog"}
            </span>
          </button>
        </div>
      </form>

      <ModerationModal
        open={Boolean(savedProduct)}
        product={savedProduct}
        mode={mode === "create" ? "create" : "edit"}
        onClose={() => setSavedProduct(null)}
        onAddAnother={mode === "create" ? resetFormForAnother : undefined}
        onViewStatus={() => {
          setSavedProduct(null);
          router.push("/mitra");
        }}
      />
    </div>
  );
}
