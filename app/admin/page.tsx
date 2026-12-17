"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Clock,
  ShieldCheck,
  Store,
  Check,
  FileText,
  Eye,
  Pencil,
  UserPlus,
  X,
  Trash2,
} from "lucide-react";
import AdminTopbar from "./components/admin-topbar";
import { triggerAdminRefresh } from "./components/admin-shell";
import {
  ADMIN_USER_ROLES,
  VERIFICATION_STATUSES,
  type AdminUserRole,
  type ManagedUser,
  type UserDocument,
  type VerificationStatus,
} from "@/lib/admin-types";

const FILTER_TABS = [
  "Semua",
  "Menunggu verifikasi",
  "Petani",
  "Mode penyuluh",
  "Mitra Usaha",
] as const;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [stats, setStats] = useState({
    pendingUsers: 0,
    activePenyuluhAhli: 0,
    activeMitra: 0,
  });
  const [activeTab, setActiveTab] =
    useState<(typeof FILTER_TABS)[number]>("Menunggu verifikasi");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Document preview modal
  const [previewDoc, setPreviewDoc] = useState<UserDocument | null>(null);

  // Edit / Create user modal (FR-22)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("edit");
  const [formNama, setFormNama] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formHp, setFormHp] = useState("");
  const [formWilayah, setFormWilayah] = useState("");
  const [formPeran, setFormPeran] = useState<AdminUserRole>("Penyuluh");
  const [formSubPeran, setFormSubPeran] = useState("");
  const [formStatus, setFormStatus] =
    useState<VerificationStatus>("Menunggu");
  const [formCatatan, setFormCatatan] = useState("");
  const [formError, setFormError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (activeTab !== "Semua") params.set("tab", activeTab);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = (data.users ?? []) as ManagedUser[];
      setUsers(list);
      if (data.stats) setStats(data.stats);
      setSelectedId((prev) => {
        if (prev && list.some((u) => u.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const selectedUser = users.find((u) => u.id === selectedId) ?? users[0] ?? null;

  async function patchUser(
    id: string,
    payload: Record<string, unknown>,
  ) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return;
      await loadUsers();
      triggerAdminRefresh();
    } finally {
      setSaving(false);
    }
  }

  function openCreateModal() {
    setModalMode("create");
    setFormNama("");
    setFormEmail("");
    setFormHp("");
    setFormWilayah("Kec. Berastagi");
    setFormPeran("Petani");
    setFormSubPeran("Petani hortikultura");
    setFormStatus("Tidak perlu");
    setFormCatatan("");
    setFormError("");
    setEditModalOpen(true);
  }

  function openEditModal(user: ManagedUser) {
    setModalMode("edit");
    setFormNama(user.nama);
    setFormEmail(user.email);
    setFormHp(user.hp);
    setFormWilayah(user.wilayah);
    setFormPeran(user.peran);
    setFormSubPeran(user.subPeran);
    setFormStatus(user.statusVerifikasi);
    setFormCatatan(user.catatanAdmin);
    setFormError("");
    setEditModalOpen(true);
  }

  async function handleModalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      if (modalMode === "create") {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: formNama,
            email: formEmail,
            hp: formHp,
            peran: formPeran,
            subPeran: formSubPeran,
            wilayah: formWilayah,
            statusVerifikasi: formStatus,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error ?? "Gagal menambah pengguna.");
          return;
        }
        setEditModalOpen(false);
        setActiveTab("Semua");
        setSelectedId(data.user.id);
        await loadUsers();
        triggerAdminRefresh();
      } else if (selectedUser) {
        const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: formNama,
            email: formEmail,
            hp: formHp,
            peran: formPeran,
            subPeran: formSubPeran,
            wilayah: formWilayah,
            statusVerifikasi: formStatus,
            catatanAdmin: formCatatan,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFormError(data.error ?? "Gagal memperbarui data pengguna.");
          return;
        }
        setEditModalOpen(false);
        await loadUsers();
        triggerAdminRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteUser(id: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setEditModalOpen(false);
      await loadUsers();
      triggerAdminRefresh();
    } finally {
      setSaving(false);
    }
  }

  function renderVerificationBadge(status: VerificationStatus) {
    switch (status) {
      case "Menunggu":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E7] px-3 py-1 text-[11px] font-semibold text-[#B45309]">
            <Clock className="h-3 w-3" />
            <span>Menunggu</span>
          </span>
        );
      case "Terverifikasi":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4E4] px-3 py-1 text-[11px] font-semibold text-[#5E7D16]">
            <Check className="h-3 w-3" strokeWidth={2.5} />
            <span>Terverifikasi</span>
          </span>
        );
      case "Ditolak":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F2] px-3 py-1 text-[11px] font-semibold text-[#DC2626]">
            <span>Ditolak</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-[#F2F3EF] px-3 py-1 text-[11px] font-medium text-[#636B5D]">
            Tidak perlu
          </span>
        );
    }
  }

  return (
    <div className="space-y-6">
      <AdminTopbar
        title="Manajemen pengguna"
        subtitle="Verifikasi penyuluh, ahli, dan mitra sebelum mereka bisa menjawab atau berpromosi."
        searchValue={search}
        onSearchChange={setSearch}
      />

      {/* 3 Stat Cards (Matching Screenshot 1) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-[#EAECE6] bg-white px-5 py-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E7] text-[#D97706]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-tight text-[#1A1D18]">
              {stats.pendingUsers}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#636B5D]">
              Menunggu verifikasi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#EAECE6] bg-white px-5 py-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#5E7D16]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-tight text-[#1A1D18]">
              {stats.activePenyuluhAhli}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#636B5D]">
              Penyuluh &amp; ahli aktif
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-[#EAECE6] bg-white px-5 py-4 shadow-2xs">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#5E7D16]">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-tight text-[#1A1D18]">
              {stats.activeMitra}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#636B5D]">
              Mitra usaha aktif
            </p>
          </div>
        </div>
      </div>

      {/* Filter Pills + Tambah Pengguna */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#82B21D] text-white shadow-2xs"
                    : "border border-[#E6EAE2] bg-white text-[#353B31] hover:border-[#82B21D]"
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                <span>{tab}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E7A14] shadow-2xs transition hover:bg-[#F4F7EE] cursor-pointer"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Tambah pengguna</span>
        </button>
      </div>

      {/* Main Split View: Table (left) + Inspector (right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#EAECE6] bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left">
                <thead>
                  <tr className="border-b border-[#F0F2EC] bg-[#FAFAF8] text-xs font-medium text-[#7A8274]">
                    <th className="px-5 py-3.5 font-medium">Nama</th>
                    <th className="px-4 py-3.5 font-medium">Peran</th>
                    <th className="px-4 py-3.5 font-medium">Wilayah</th>
                    <th className="px-4 py-3.5 font-medium">Status verifikasi</th>
                    <th className="px-5 py-3.5 text-right font-medium">
                      Diajukan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4EE] text-xs sm:text-[13px]">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-sm text-[#636B5D]"
                      >
                        Memuat data pengguna...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-sm text-[#636B5D]"
                      >
                        Tidak ada pengguna pada filter ini.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const isSelected = selectedUser?.id === u.id;
                      return (
                        <tr
                          key={u.id}
                          onClick={() => setSelectedId(u.id)}
                          className={`cursor-pointer transition ${
                            isSelected ? "bg-[#F4F7EE]" : "hover:bg-[#FAFBF8]"
                          }`}
                        >
                          <td className="px-5 py-3.5 font-semibold text-[#1A1D18]">
                            {u.nama}
                          </td>
                          <td className="px-4 py-3.5 text-[#4A5246]">
                            {u.peran}
                          </td>
                          <td className="px-4 py-3.5 text-[#4A5246]">
                            {u.wilayah}
                          </td>
                          <td className="px-4 py-3.5">
                            {renderVerificationBadge(u.statusVerifikasi)}
                          </td>
                          <td className="px-5 py-3.5 text-right text-[#636B5D]">
                            {u.diajukanLabel}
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

        {/* Right Inspector Panel */}
        <div className="lg:col-span-4">
          {selectedUser ? (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-5 shadow-2xs space-y-5">
              {/* Profile Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEF4E4] text-sm font-bold text-[#4E7A14]">
                    {selectedUser.inisial}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#1A1D18]">
                      {selectedUser.nama}
                    </h2>
                    <p className="text-xs text-[#636B5D]">
                      {selectedUser.subPeran} · {selectedUser.wilayah}
                    </p>
                    <div className="mt-2">
                      {renderVerificationBadge(selectedUser.statusVerifikasi)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openEditModal(selectedUser)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8D8] bg-[#FAFAF8] px-2.5 py-1.5 text-[11px] font-semibold text-[#353B31] transition hover:bg-[#F4F7EE] cursor-pointer"
                  title="Edit data pengguna"
                >
                  <Pencil className="h-3 w-3 text-[#5E7D16]" />
                  <span>Edit</span>
                </button>
              </div>

              {/* Contact quick info */}
              <div className="rounded-xl bg-[#F7F8F5] px-3.5 py-2.5 text-[11px] text-[#5C6457] space-y-0.5">
                <p>
                  Email:{" "}
                  <span className="font-medium text-[#1A1D18]">
                    {selectedUser.email || "-"}
                  </span>
                </p>
                <p>
                  HP:{" "}
                  <span className="font-medium text-[#1A1D18]">
                    {selectedUser.hp}
                  </span>
                </p>
              </div>

              {/* Dokumen */}
              <div>
                <p className="text-xs font-bold text-[#1A1D18]">Dokumen</p>
                <div className="mt-2.5 space-y-2">
                  {selectedUser.dokumen.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#E6EAE2] px-3 py-3 text-center text-xs text-[#7A8274]">
                      Tidak ada dokumen yang diunggah.
                    </p>
                  ) : (
                    selectedUser.dokumen.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#F0F2EC] bg-[#FAFAF8] px-3 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-[#5E7D16]" />
                          <span className="truncate text-xs font-medium text-[#353B31]">
                            {doc.nama}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="rounded-lg p-1 text-[#636B5D] transition hover:bg-white hover:text-[#1A1D18] cursor-pointer"
                          title="Lihat dokumen"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pemeriksaan Checkboxes */}
              <div>
                <p className="text-xs font-bold text-[#1A1D18]">Pemeriksaan</p>
                <div className="mt-2.5 space-y-2.5 text-xs text-[#353B31]">
                  {[
                    {
                      key: "identitasCocok" as const,
                      label: "Identitas cocok dengan dokumen",
                    },
                    {
                      key: "buktiKeahlianValid" as const,
                      label: "Bukti keahlian valid",
                    },
                    {
                      key: "wilayahDikonfirmasi" as const,
                      label: "Wilayah kerja sudah dikonfirmasi",
                    },
                  ].map((item) => {
                    const checked = selectedUser.pemeriksaan[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-center gap-2.5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            patchUser(selectedUser.id, {
                              pemeriksaan: { [item.key]: !checked },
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

              {/* Tetapkan peran */}
              <div>
                <p className="text-xs font-bold text-[#1A1D18]">
                  Tetapkan peran
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ADMIN_USER_ROLES.map((r) => {
                    const active = selectedUser.peran === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          patchUser(selectedUser.id, { peran: r })
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#82B21D] text-white"
                            : "border border-[#E2E8D8] bg-white text-[#353B31] hover:border-[#82B21D]"
                        }`}
                      >
                        {active && (
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        )}
                        <span>{r}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Verifikasi / Tolak Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    patchUser(selectedUser.id, {
                      statusVerifikasi: "Terverifikasi",
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#82B21D] py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  <span>Verifikasi</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    patchUser(selectedUser.id, {
                      statusVerifikasi: "Ditolak",
                    })
                  }
                  className="inline-flex items-center justify-center rounded-xl bg-[#FDF2F2] py-2.5 text-xs font-semibold text-[#DC2626] transition hover:bg-[#FCE8E8] disabled:opacity-60 cursor-pointer"
                >
                  Tolak
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#EAECE6] bg-white p-8 text-center text-xs text-[#636B5D]">
              Pilih salah satu pengguna pada tabel untuk melihat detail
              verifikasi.
            </div>
          )}
        </div>
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewDoc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#5E7D16]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1A1D18]">
                    {previewDoc.nama}
                  </h3>
                  <p className="text-[11px] uppercase text-[#7A8274]">
                    Lampiran {previewDoc.tipe}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="rounded-lg p-1 text-[#636B5D] hover:bg-[#F4F7EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl border border-[#EAECE6] bg-[#FAFAF8] p-4 text-xs leading-relaxed text-[#353B31]">
              {previewDoc.ringkasan}
            </div>
            <button
              type="button"
              onClick={() => setPreviewDoc(null)}
              className="mt-4 w-full rounded-xl bg-[#82B21D] py-2.5 text-xs font-semibold text-white hover:bg-[#739F18] cursor-pointer"
            >
              Tutup pratinjau
            </button>
          </div>
        </div>
      )}

      {/* Edit / Create User Modal (FR-22) */}
      {editModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEditModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F0F2EC] pb-3">
              <h3 className="text-base font-bold text-[#1A1D18]">
                {modalMode === "create"
                  ? "Tambah Pengguna Baru"
                  : "Perbarui Data Pengguna"}
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-lg p-1 text-[#636B5D] hover:bg-[#F4F7EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Nama lengkap / toko
                  </label>
                  <input
                    type="text"
                    required
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Nomor HP
                  </label>
                  <input
                    type="text"
                    required
                    value={formHp}
                    onChange={(e) => setFormHp(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Wilayah
                  </label>
                  <input
                    type="text"
                    required
                    value={formWilayah}
                    onChange={(e) => setFormWilayah(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Peran
                  </label>
                  <select
                    value={formPeran}
                    onChange={(e) =>
                      setFormPeran(e.target.value as AdminUserRole)
                    }
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  >
                    {ADMIN_USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Status verifikasi
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as VerificationStatus)
                    }
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  >
                    {VERIFICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#353B31]">
                  Keterangan peran / keahlian
                </label>
                <input
                  type="text"
                  value={formSubPeran}
                  onChange={(e) => setFormSubPeran(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                />
              </div>

              {modalMode === "edit" && (
                <div>
                  <label className="block text-xs font-semibold text-[#353B31]">
                    Catatan admin
                  </label>
                  <textarea
                    rows={2}
                    value={formCatatan}
                    onChange={(e) => setFormCatatan(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E6EAE2] bg-[#F7F8F5] px-3.5 py-2 text-sm outline-none focus:border-[#82B21D] focus:bg-white"
                  />
                </div>
              )}

              {formError && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                {modalMode === "edit" && selectedUser ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteUser(selectedUser.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#FADBD8] bg-[#FDF2F2] px-3.5 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FCE8E8] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(false)}
                    className="rounded-xl border border-[#E2E8D8] px-4 py-2 text-xs font-semibold text-[#353B31] hover:bg-gray-50 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#82B21D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#739F18] disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? "Menyimpan..." : "Simpan data"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
