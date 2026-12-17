"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  AlertTriangle,
  EyeOff,
  Eye,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import AdminTopbar from "../components/admin-topbar";
import { triggerAdminRefresh } from "../components/admin-shell";
import {
  CONTENT_TYPES,
  type CommunityContentItem,
  type CommunityContentType,
} from "@/lib/admin-types";

type ContentTab = "Dilaporkan" | "Disembunyikan" | "Selesai" | "Semua";

export default function AdminKontenPage() {
  const [contents, setContents] = useState<CommunityContentItem[]>([]);
  const [counts, setCounts] = useState({
    dilaporkan: 0,
    disembunyikan: 0,
    selesai: 0,
    semua: 0,
  });
  const [activeTab, setActiveTab] = useState<ContentTab>("Dilaporkan");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  // Create / Edit community content modal (FR-23)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [formCuplikan, setFormCuplikan] = useState("");
  const [formIsi, setFormIsi] = useState("");
  const [formJenis, setFormJenis] =
    useState<CommunityContentType>("Postingan");
  const [formError, setFormError] = useState("");

  const loadContents = useCallback(async () => {
    try {
      const params = new URLSearchParams({ tab: activeTab });
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/content?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = (data.contents ?? []) as CommunityContentItem[];
      setContents(list);
      if (data.counts) setCounts(data.counts);
      setSelectedId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    void loadContents();
  }, [loadContents]);

  const selected =
    contents.find((c) => c.id === selectedId) ?? contents[0] ?? null;

  async function runAction(
    id: string,
    action:
      | "sembunyikan"
      | "tampilkan"
      | "minta_penyuluh"
      | "peringatan"
      | "abaikan",
    message: string,
  ) {
    setSaving(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) return;
      setFeedback(message);
      await loadContents();
      triggerAdminRefresh();
    } finally {
      setSaving(false);
    }
  }

  function openCreateContent() {
    setModalMode("create");
    setFormCuplikan("");
    setFormIsi("");
    setFormJenis("Postingan");
    setFormError("");
    setModalOpen(true);
  }

  function openEditContent(item: CommunityContentItem) {
    setModalMode("edit");
    setFormCuplikan(item.cuplikan);
    setFormIsi(item.isiLengkap);
    setFormJenis(item.jenis);
    setFormError("");
    setModalOpen(true);
  }

  async function handleContentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      if (modalMode === "create") {
        const res = await fetch("/api/admin/content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cuplikan: formCuplikan,
            isiLengkap: formIsi,
            jenis: formJenis,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error ?? "Gagal menerbitkan konten.");
          return;
        }
        setModalOpen(false);
        setActiveTab("Semua");
        setSelectedId(data.content.id);
        setFeedback("Konten komunitas baru berhasil dipublikasikan.");
        await loadContents();
        triggerAdminRefresh();
      } else if (selected) {
        const res = await fetch(`/api/admin/content/${selected.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "edit",
            cuplikan: formCuplikan,
            isiLengkap: formIsi,
            jenis: formJenis,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error ?? "Gagal memperbarui konten.");
          return;
        }
        setModalOpen(false);
        setFeedback("Konten komunitas berhasil diperbarui.");
        await loadContents();
        triggerAdminRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteContent(id: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setFeedback("Konten komunitas telah dihapus.");
      await loadContents();
      triggerAdminRefresh();
    } finally {
      setSaving(false);
    }
  }

  function renderReasonBadge(reason: CommunityContentItem["alasanUtama"]) {
    if (reason === "Saran berbahaya") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F2] px-2.5 py-1 text-[11px] font-semibold text-[#DC2626]">
          <AlertTriangle className="h-3 w-3" />
          <span>{reason}</span>
        </span>
      );
    }
    if (
      reason === "Promosi terselubung" ||
      reason === "Klaim menyesatkan" ||
      reason === "Bahasa tidak pantas"
    ) {
      return (
        <span className="inline-flex items-center rounded-full bg-[#FEF6E7] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
          {reason}
        </span>
      );
    }
    if (reason === "Normal") {
      return (
        <span className="inline-flex items-center rounded-full bg-[#EEF4E4] px-2.5 py-1 text-[11px] font-semibold text-[#5E7D16]">
          Aktif · Aman
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-[#F2F3EF] px-2.5 py-1 text-[11px] font-medium text-[#5C6457]">
        {reason}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <AdminTopbar
        title="Konten & laporan"
        subtitle="Tangani laporan komunitas. Saran berbahaya diprioritaskan."
        searchValue={search}
        onSearchChange={setSearch}
      />

      {/* Filter Pills + Tambah Konten Komunitas (FR-23) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "Dilaporkan", label: `Dilaporkan (${counts.dilaporkan})` },
              {
                id: "Disembunyikan",
                label: `Disembunyikan (${counts.disembunyikan})`,
              },
              { id: "Selesai", label: `Selesai (${counts.selesai})` },
              { id: "Semua", label: `Semua konten (${counts.semua})` },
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

        <button
          type="button"
          onClick={openCreateContent}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E7A14] shadow-2xs transition hover:bg-[#F4F7EE] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Terbitkan info komunitas</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-4 py-2.5 text-xs font-semibold text-[#4E7A14]">
          {feedback}
        </div>
      )}

      {/* Main Split View (Matching Screenshot 3) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#EAECE6] bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left">
                <thead>
                  <tr className="border-b border-[#F0F2EC] bg-[#FAFAF8] text-xs font-medium text-[#7A8274]">
                    <th className="px-5 py-3.5 font-medium">Cuplikan konten</th>
                    <th className="px-3.5 py-3.5 font-medium">Jenis</th>
                    <th className="px-3.5 py-3.5 font-medium">Alasan terbanyak</th>
                    <th className="px-3.5 py-3.5 text-center font-medium">
                      Laporan
                    </th>
                    <th className="px-5 py-3.5 text-right font-medium">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4EE] text-xs sm:text-[13px]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-sm text-[#636B5D]"
                      >
                        Memuat konten &amp; laporan...
                      </td>
                    </tr>
                  ) : contents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-sm text-[#636B5D]"
                      >
                        Tidak ada konten pada kategori ini.
                      </td>
                    </tr>
                  ) : (
                    contents.map((item) => {
                      const isSelected = selected?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => {
                            setSelectedId(item.id);
                            setFeedback("");
                          }}
                          className={`cursor-pointer transition ${
                            isSelected ? "bg-[#F4F7EE]" : "hover:bg-[#FAFBF8]"
                          }`}
                        >
                          <td className="px-5 py-3.5 font-semibold text-[#1A1D18] max-w-[260px]">
                            <p className="line-clamp-2 leading-snug">
                              {item.cuplikan}
                            </p>
                          </td>
                          <td className="px-3.5 py-3.5">
                            <span className="inline-flex rounded-full bg-[#F2F3EF] px-2.5 py-0.5 text-[11px] font-medium text-[#5C6457]">
                              {item.jenis}
                            </span>
                          </td>
                          <td className="px-3.5 py-3.5">
                            {renderReasonBadge(item.alasanUtama)}
                          </td>
                          <td className="px-3.5 py-3.5 text-center font-semibold text-[#1A1D18]">
                            {item.jumlahLaporan}
                          </td>
                          <td className="px-5 py-3.5 text-right text-[#636B5D] whitespace-nowrap">
                            {item.waktuLabel}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Inspector Panel (Matching Screenshot 3) */}
        <div className="lg:col-span-4">
          {selected ? (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs space-y-4">
              {/* Top Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {renderReasonBadge(selected.alasanUtama)}
                  {selected.prioritas === "Tinggi" && (
                    <span className="rounded-full bg-[#5E7D16] px-2.5 py-1 text-[11px] font-semibold text-white">
                      Prioritas tinggi
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditContent(selected)}
                    title="Edit konten"
                    className="rounded-lg border border-[#E6EAE2] p-1.5 text-[#5C6457] hover:bg-[#F4F7EE] hover:text-[#1A1D18] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteContent(selected.id)}
                    title="Hapus konten"
                    className="rounded-lg border border-[#FADBD8] p-1.5 text-[#DC2626] hover:bg-[#FDF2F2] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Author Quote Card */}
              <div className="rounded-2xl bg-[#F7F8F5] p-4">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E5ECD8] text-[11px] font-bold text-[#353B31]">
                    {selected.penulisInisial}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1A1D18]">
                      {selected.penulisNama}
                    </p>
                    <p className="text-[11px] leading-snug text-[#636B5D]">
                      {selected.penulisInfo}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#1A1D18]">
                  {selected.isiLengkap}
                </p>
              </div>

              {/* Alasan Pelapor */}
              {selected.rincianAlasan.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#1A1D18]">
                    Alasan pelapor
                  </p>
                  <div className="mt-2.5 space-y-2 text-xs">
                    {selected.rincianAlasan.map((r) => (
                      <div
                        key={r.label}
                        className="flex items-center justify-between gap-2 text-[#4A5246]"
                      >
                        <span>{r.label}</span>
                        <span className="shrink-0 font-bold text-[#1A1D18]">
                          {r.count} laporan
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Riwayat Peringatan */}
              {selected.riwayatPeringatan && (
                <div className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF6E7] px-3.5 py-2.5 text-[11px] font-medium text-[#78350F]">
                  <span>{selected.riwayatPeringatan}</span>
                </div>
              )}

              {/* Moderation Status Note */}
              {(selected.tinjauanPenyuluhDiminta || selected.catatanModerasi) && (
                <div className="rounded-xl border border-[#DCE5CE] bg-[#F4F7EE] px-3.5 py-2.5 text-[11px] text-[#4E7A14]">
                  {selected.tinjauanPenyuluhDiminta && (
                    <p className="font-semibold">
                      ✓ Tinjauan penyuluh telah diminta
                    </p>
                  )}
                  {selected.catatanModerasi && (
                    <p className="mt-0.5">{selected.catatanModerasi}</p>
                  )}
                </div>
              )}

              {/* Action Buttons (Matching Screenshot 3) */}
              <div className="space-y-2.5 pt-1">
                {selected.status === "Disembunyikan" ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      runAction(
                        selected.id,
                        "tampilkan",
                        "Konten ditampilkan kembali di komunitas.",
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#82B21D] py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Tampilkan kembali</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      runAction(
                        selected.id,
                        "sembunyikan",
                        "Konten berhasil disembunyikan dari komunitas.",
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5E7D16] py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#4E6911] disabled:opacity-60 cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Sembunyikan konten</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    runAction(
                      selected.id,
                      "minta_penyuluh",
                      "Permintaan tinjauan telah dikirim ke penyuluh setempat.",
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EEF4E4] py-2.5 text-xs font-semibold text-[#2D4F1E] transition hover:bg-[#E2ECD0] disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Minta tinjauan penyuluh</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    runAction(
                      selected.id,
                      "peringatan",
                      `Peringatan resmi telah dicatat untuk ${selected.penulisNama}.`,
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E6EAE2] bg-white py-2.5 text-xs font-semibold text-[#1A1D18] transition hover:bg-[#FAFAF8] disabled:opacity-60 cursor-pointer"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Beri peringatan ke pengguna</span>
                </button>

                {selected.status === "Dilaporkan" && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      runAction(
                        selected.id,
                        "abaikan",
                        "Laporan ditandai selesai / diabaikan.",
                      )
                    }
                    className="w-full py-1.5 text-center text-xs font-medium text-[#636B5D] transition hover:text-[#1A1D18] cursor-pointer"
                  >
                    Abaikan laporan
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-8 text-center text-xs text-[#636B5D]">
              Pilih konten atau laporan pada tabel untuk memoderasi.
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Community Content Modal (FR-23) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0F2EC] pb-3">
              <h3 className="text-base font-bold text-[#1A1D18]">
                {modalMode === "create"
                  ? "Terbitkan Informasi Komunitas"
                  : "Edit Konten Komunitas"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#636B5D] hover:bg-[#F4F7EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleContentSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Jenis konten
                </label>
                <select
                  value={formJenis}
                  onChange={(e) =>
                    setFormJenis(e.target.value as CommunityContentType)
                  }
                  className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                >
                  {CONTENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Cuplikan / Judul singkat
                </label>
                <input
                  type="text"
                  required
                  value={formCuplikan}
                  onChange={(e) => setFormCuplikan(e.target.value)}
                  placeholder="Contoh: Jadwal penyuluhan pengendalian hama cabai..."
                  className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Isi lengkap konten
                </label>
                <textarea
                  rows={4}
                  required
                  value={formIsi}
                  onChange={(e) => setFormIsi(e.target.value)}
                  placeholder="Tulis isi informasi atau pengumuman komunitas..."
                  className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                />
              </div>

              {formError && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E2E8D8] px-4 py-2 text-xs font-semibold text-[#353B31] hover:bg-gray-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#82B21D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Menyimpan..." : "Simpan konten"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
