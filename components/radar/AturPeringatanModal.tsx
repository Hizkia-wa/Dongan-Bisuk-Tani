"use client";

import React, { useState } from "react";
import {
  Check,
  Clock,
  CloudSun,
  MessageSquare,
  Radar,
  ShieldCheck,
  Tag,
  WifiOff,
  X,
} from "lucide-react";

export type AlertRadiusOption = "5 km" | "10 km" | "25 km" | "Satu kabupaten";
export type MonitoredCommodity =
  | "Cabai merah"
  | "Bawang merah"
  | "Tomat"
  | "Kentang"
  | "Kubis";

export interface AlertSettingsPayload {
  earlyWarning: boolean;
  weatherContext: boolean;
  caseReview: boolean;
  consultationReply: boolean;
  partnerPromo: boolean;
  commodities: MonitoredCommodity[];
  radius: AlertRadiusOption;
  quietHours: boolean;
  dataSaver: boolean;
}

interface AturPeringatanModalProps {
  isOpen: boolean;
  initialRadius?: AlertRadiusOption;
  onClose: () => void;
  onSave: (settings: AlertSettingsPayload) => void;
}

type SettingsTab = "Profil & lahan" | "Peringatan & notifikasi" | "Privasi";

const commodityOptions: MonitoredCommodity[] = [
  "Cabai merah",
  "Bawang merah",
  "Tomat",
  "Kentang",
  "Kubis",
];

const radiusOptions: AlertRadiusOption[] = [
  "5 km",
  "10 km",
  "25 km",
  "Satu kabupaten",
];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
        checked ? "bg-[#82B21D]" : "bg-[#E2E6DE]"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
          checked ? "translate-x-5.5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function AturPeringatanModal({
  isOpen,
  initialRadius = "5 km",
  onClose,
  onSave,
}: AturPeringatanModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    "Peringatan & notifikasi"
  );

  const [earlyWarning, setEarlyWarning] = useState(true);
  const [weatherContext, setWeatherContext] = useState(true);
  const [caseReview, setCaseReview] = useState(true);
  const [consultationReply, setConsultationReply] = useState(true);
  const [partnerPromo, setPartnerPromo] = useState(false);

  const [commodities, setCommodities] = useState<MonitoredCommodity[]>([
    "Cabai merah",
    "Bawang merah",
  ]);
  const [radius, setRadius] = useState<AlertRadiusOption>(initialRadius);
  const [quietHours, setQuietHours] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);

  if (!isOpen) return null;

  const toggleCommodity = (item: MonitoredCommodity) => {
    setCommodities((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      earlyWarning,
      weatherContext,
      caseReview,
      consultationReply,
      partnerPromo,
      commodities,
      radius,
      quietHours,
      dataSaver,
    });
  };

  const alertRows = [
    {
      key: "earlyWarning",
      title: "Peringatan dini dari sekitar",
      desc: "Gejala serupa di wilayahmu",
      icon: Radar,
      checked: earlyWarning,
      onChange: setEarlyWarning,
    },
    {
      key: "weatherContext",
      title: "Konteks cuaca",
      desc: "Kelembapan dan hujan bila tersedia",
      icon: CloudSun,
      checked: weatherContext,
      onChange: setWeatherContext,
    },
    {
      key: "caseReview",
      title: "Tinjauan kasus",
      desc: "Saat penyuluh menanggapi kasusmu",
      icon: ShieldCheck,
      checked: caseReview,
      onChange: setCaseReview,
    },
    {
      key: "consultationReply",
      title: "Jawaban konsultasi",
      desc: "Saat pertanyaanmu dijawab",
      icon: MessageSquare,
      checked: consultationReply,
      onChange: setConsultationReply,
    },
    {
      key: "partnerPromo",
      title: "Promosi dari mitra",
      desc: "Produk dan toko pertanian",
      icon: Tag,
      checked: partnerPromo,
      onChange: setPartnerPromo,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pengaturan-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[920px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FAFBF8] p-6 sm:p-8 shadow-2xl border border-[#E6EAE2]"
      >
        <form onSubmit={handleSave}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2
                id="modal-pengaturan-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1D18]"
              >
                Pengaturan
              </h2>
              <p className="text-xs sm:text-[13px] text-[#636B5D] mt-0.5">
                Atur peringatan, notifikasi, dan pemakaian data.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-auto">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-xs sm:text-[13px] font-semibold shadow-2xs transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Simpan perubahan</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pengaturan"
                className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center text-[#5C6457] hover:text-[#1A1D18] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white border border-[#E6EAE2] mt-5">
            {(
              [
                "Profil & lahan",
                "Peringatan & notifikasi",
                "Privasi",
              ] as SettingsTab[]
            ).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-[#EEF4E4] text-[#1A1D18]"
                      : "text-[#636B5D] hover:text-[#1A1D18]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === "Peringatan & notifikasi" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
              {/* Left Card: Jenis peringatan */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6">
                <h3 className="text-sm font-bold text-[#1A1D18]">
                  Jenis peringatan
                </h3>

                <div className="divide-y divide-[#F1F3EE] mt-3">
                  {alertRows.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.key}
                        className="py-3.5 first:pt-2 last:pb-1 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                              {row.title}
                            </p>
                            <p className="text-[11px] text-[#7A8274] mt-0.5">
                              {row.desc}
                            </p>
                          </div>
                        </div>

                        <ToggleSwitch
                          checked={row.checked}
                          onChange={row.onChange}
                          label={row.title}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column */}
              <div className="lg:col-span-5 space-y-5">
                {/* Komoditas & Radius */}
                <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6 space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1D18]">
                      Komoditas yang dipantau
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {commodityOptions.map((item) => {
                        const selected = commodities.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleCommodity(item)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              selected
                                ? "bg-[#82B21D] border-[#82B21D] text-white"
                                : "bg-white border-[#E6EAE2] text-[#2C3128] hover:border-[#82B21D]"
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#1A1D18]">
                      Radius peringatan
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {radiusOptions.map((opt) => {
                        const selected = radius === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRadius(opt)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                              selected
                                ? "bg-[#82B21D] border-[#82B21D] text-white"
                                : "bg-white border-[#E6EAE2] text-[#2C3128] hover:border-[#82B21D]"
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Jam tenang & Mode hemat data */}
                <div className="rounded-2xl bg-white border border-[#E6EAE2] p-5 sm:p-6 divide-y divide-[#F1F3EE]">
                  <div className="pb-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                          Jam tenang
                        </p>
                        <p className="text-[11px] text-[#7A8274] mt-0.5">
                          21.00 - 05.00, kecuali peringatan darurat
                        </p>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={quietHours}
                      onChange={setQuietHours}
                      label="Jam tenang"
                    />
                  </div>

                  <div className="pt-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#EEF4E4] text-[#5E7D16] flex items-center justify-center shrink-0">
                        <WifiOff className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18]">
                          Mode hemat data
                        </p>
                        <p className="text-[11px] text-[#7A8274] mt-0.5">
                          Berlaku di aplikasi HP
                        </p>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={dataSaver}
                      onChange={setDataSaver}
                      label="Mode hemat data"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Profil & lahan" && (
            <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6 mt-5 space-y-3">
              <h3 className="text-sm font-bold text-[#1A1D18]">
                Profil & lokasi kebun
              </h3>
              <p className="text-xs text-[#636B5D]">
                Febri Silaen · Kec. Berastagi, Kab. Karo · Komoditas utama:
                Cabai merah &amp; Bawang merah.
              </p>
            </div>
          )}

          {activeTab === "Privasi" && (
            <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6 mt-5 space-y-3">
              <h3 className="text-sm font-bold text-[#1A1D18]">
                Privasi laporan &amp; diskusi
              </h3>
              <p className="text-xs text-[#636B5D]">
                Lokasi kebun pada Crop Radar disamarkan ke tingkat kecamatan
                untuk menjaga privasi petani.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
