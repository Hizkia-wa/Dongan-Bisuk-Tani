"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Store,
  Tag,
  AlertTriangle,
  Pencil,
  X,
} from "lucide-react";
import AdminTopbar from "../components/admin-topbar";
import { triggerAdminRefresh } from "../components/admin-shell";
import type { ManagedPromotion, PromotionStatus } from "@/lib/admin-types";
import { formatRupiah } from "@/lib/mitra-types";

type PromoTab = "Menunggu" | "Tayang" | "Ditolak";

export default function AdminPromosiPage() {
  const [promotions, setPromotions] = useState<ManagedPromotion[]>([]);
  const [counts, setCounts] = useState({ menunggu: 0, tayang: 0, ditolak: 0 });
  const [activeTab, setActiveTab] = useState<PromoTab>("Menunggu");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadPromotions = useCallback(async () => {
    try {
      const params = new URLSearchParams({ tab: activeTab });
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/promotions?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = (data.promotions ?? []) as ManagedPromotion[];
      setPromotions(list);
      if (data.counts) setCounts(data.counts);
      setSelectedId((prev) => {
        if (prev && list.some((p) => p.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    void loadPromotions();
  }, [loadPromotions]);

  const selected =
    promotions.find((p) => p.id === selectedId) ?? promotions[0] ?? null;

  const activeNote = selected
    ? noteDrafts[selected.id] ?? selected.catatanMitra ?? ""
    : "";

  async function patchPromotion(
    id: string,
    payload: Record<string, unknown>,
    successMsg?: string,
  ) {
    setSaving(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/promotions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return;
      if (successMsg) setFeedback(successMsg);
      await loadPromotions();
      triggerAdminRefresh();
    } finally {
      setSaving(false);
    }
  }

  function handleModerate(nextStatus: PromotionStatus) {
    if (!selected) return;
    if (nextStatus === "Revisi" && !activeNote.trim() && !selected.catatanSistem) {
      setFeedback("Isi catatan untuk mitra sebelum meminta revisi.");
      return;
    }
    const msgMap: Record<PromotionStatus, string> = {
      Tayang: "Promosi disetujui & langsung tayang di Feed petani dan toko Mitra.",
      Revisi: "Permintaan revisi dikirim dan tersinkron ke dashboard Mitra.",
      Ditolak: "Promosi ditolak dan dinonaktifkan dari daftar tayang.",
      Menunggu: "Status dikembalikan ke antrean menunggu.",
    };
    void patchPromotion(
      selected.id,
      {
        status: nextStatus,
        catatanMitra:
          activeNote.trim() ||
          selected.catatanSistem ||
          selected.catatanMitra,
      },
      msgMap[nextStatus],
    );
  }

  function renderStatusBadge(promo: ManagedPromotion) {
    if (promo.status === "Revisi") {
      return (
        <span className="shrink-0 rounded-full bg-[#FEF6E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
          Revisi ke-{Math.max(1, promo.revisiKe)}
        </span>
      );
    }
    if (promo.status === "Tayang") {
      return (
        <span className="shrink-0 rounded-full bg-[#EEF4E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#5E7D16]">
          Tayang
        </span>
      );
    }
    if (promo.status === "Ditolak") {
      return (
        <span className="shrink-0 rounded-full bg-[#FDF2F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626]">
          Ditolak
        </span>
      );
    }
    return (
      <span className="shrink-0 rounded-full bg-[#FEF6E7] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
        Menunggu
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <AdminTopbar
        title="Manajemen promosi"
        subtitle="Pastikan konten bersponsor berlabel jelas dan klaimnya bisa dipertanggungjawabkan."
        searchValue={search}
        onSearchChange={setSearch}
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "Menunggu", label: `Menunggu (${counts.menunggu})` },
            { id: "Tayang", label: `Tayang (${counts.tayang})` },
            { id: "Ditolak", label: `Ditolak (${counts.ditolak})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback("");
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#82B21D] text-white shadow-2xs"
                  : "border border-[#E6EAE2] bg-white text-[#353B31] hover:border-[#82B21D]"
              }`}
            >
              {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-4 py-2.5 text-xs font-semibold text-[#4E7A14]">
          {feedback}
        </div>
      )}

      {/* 3-Column Content (Matching Screenshot 2) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-4">
          {loading ? (
            <div className="space-y-3">
              <div className="h-20 animate-pulse rounded-2xl bg-white" />
              <div className="h-20 animate-pulse rounded-2xl bg-white" />
            </div>
          ) : promotions.length === 0 ? (
            <div className="rounded-2xl border border-[#EAECE6] bg-white p-8 text-center text-xs text-[#636B5D]">
              Tidak ada promosi di tab {activeTab}.
            </div>
          ) : (
            promotions.map((promo) => {
              const isSelected = selected?.id === promo.id;
              return (
                <button
                  key={promo.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(promo.id);
                    setFeedback("");
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-[#82B21D] bg-white ring-1 ring-[#82B21D]/30 shadow-xs"
                      : "border-[#EAECE6] bg-white hover:border-[#CBD5C0]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={promo.foto || "/images/produk/pupuk-npk.svg"}
                      alt={promo.nama}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#EAECE6] bg-[#F7F8F5] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1A1D18]">
                        {promo.nama}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#636B5D]">
                        {promo.tokoNama} · {promo.waktuLabel}
                      </p>
                    </div>
                  </div>
                  {renderStatusBadge(promo)}
                </button>
              );
            })
          )}
        </div>

        {/* Middle Preview Card */}
        <div className="lg:col-span-4">
          {selected ? (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs">
              <p className="text-sm font-bold text-[#1A1D18]">
                Pratinjau di Feed petani
              </p>

              <div className="mt-4 rounded-2xl border border-[#F0F2EC] bg-[#FAFAF8] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4E4] text-[#5E7D16]">
                      <Store className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1A1D18]">
                        {selected.tokoNama}
                      </p>
                      <p className="text-[11px] text-[#636B5D]">
                        {selected.tokoLokasi}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#636B5D] border border-[#EAECE6]">
                    <Tag className="h-3 w-3" />
                    <span>Bersponsor</span>
                  </span>
                </div>

                <div className="mt-3.5 flex h-48 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src={selected.foto || "/images/produk/pupuk-npk.svg"}
                    alt={selected.nama}
                    className="h-full w-full object-contain"
                  />
                </div>

                <h2 className="mt-3.5 text-[15px] font-bold text-[#1A1D18]">
                  {selected.nama}
                </h2>
                <p className="mt-0.5 text-sm font-bold text-[#659315]">
                  {formatRupiah(selected.harga)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5246]">
                  {selected.deskripsi}
                </p>
              </div>

              {(selected.catatanSistem || selected.nomorKementan) && (
                <div className="mt-4 space-y-2">
                  {selected.nomorKementan && (
                    <div className="rounded-xl bg-[#F4F7EE] px-3.5 py-2 text-[11px] text-[#4E7A14]">
                      No. Pendaftaran:{" "}
                      <span className="font-semibold">
                        {selected.nomorKementan}
                      </span>
                    </div>
                  )}
                  {selected.catatanSistem && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FEF6E7] p-3 text-xs leading-relaxed text-[#78350F]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                      <span>{selected.catatanSistem}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-8 text-center text-xs text-[#636B5D]">
              Pilih promosi di sebelah kiri untuk melihat pratinjau.
            </div>
          )}
        </div>

        {/* Right Moderation Panel */}
        <div className="lg:col-span-4">
          {selected && (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs space-y-5">
              <div>
                <h3 className="text-sm font-bold text-[#1A1D18]">
                  Pemeriksaan moderasi
                </h3>
                <div className="mt-3.5 space-y-3 text-xs text-[#353B31]">
                  {[
                    {
                      key: "labelBersponsor" as const,
                      label: 'Label "Bersponsor" terlihat jelas',
                    },
                    {
                      key: "nomorValid" as const,
                      label: "Nomor pendaftaran pupuk valid",
                    },
                    {
                      key: "klaimTerbukti" as const,
                      label: "Klaim produk bisa dibuktikan",
                    },
                    {
                      key: "tidakMeniruAI" as const,
                      label: "Tidak meniru rekomendasi AI atau penyuluh",
                    },
                    {
                      key: "hargaLokasiJelas" as const,
                      label: "Harga dan lokasi toko jelas",
                    },
                  ].map((item) => {
                    const checked = selected.checklist[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-center gap-2.5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            patchPromotion(selected.id, {
                              checklist: { [item.key]: !checked },
                            })
                          }
                          className="h-4 w-4 rounded accent-[#82B21D]"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6457]">
                  Catatan untuk mitra
                </label>
                <textarea
                  rows={4}
                  value={activeNote}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({
                      ...prev,
                      [selected.id]: e.target.value,
                    }))
                  }
                  placeholder="Jelaskan apa yang perlu diperbaiki..."
                  className="mt-2 w-full rounded-xl border border-[#E6EAE2] bg-[#FAFAF8] px-3.5 py-2.5 text-xs text-[#1A1D18] outline-none placeholder:text-[#9CA397] focus:border-[#82B21D] focus:bg-white"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModerate("Tayang")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#82B21D] py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  <span>Setujui &amp; tayangkan</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModerate("Revisi")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EEF4E4] py-2.5 text-xs font-semibold text-[#2D4F1E] transition hover:bg-[#E2ECD0] disabled:opacity-60 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Minta revisi</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModerate("Ditolak")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDF2F2] py-2.5 text-xs font-semibold text-[#DC2626] transition hover:bg-[#FCE8E8] disabled:opacity-60 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Tolak promosi</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
