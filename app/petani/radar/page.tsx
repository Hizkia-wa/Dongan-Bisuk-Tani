"use client";

import React, { useState } from "react";
import {
  Bell,
  Check,
  TriangleAlert,
  TrendingUp,
  Droplets,
  Settings,
  MapPin,
  X,
} from "lucide-react";

type CommodityType = "Cabai" | "Tomat" | "Bawang merah" | "Kubis";
type RadiusType = "5 km" | "10 km" | "25 km" | "Kabupaten";

interface ReportPin {
  id: string;
  commodity: CommodityType;
  disease: string;
  district: string;
  distance: string;
  reportedAt: string;
  x: number; // persentase posisi kiri (%)
  y: number; // persentase posisi atas (%)
  minRadiusLevel: number; // 1: 5km, 2: 10km, 3: 25km, 4: Kabupaten
}

interface WarningCluster {
  id: string;
  commodity: CommodityType;
  label: string;
  district: string;
  count: number;
  severity: "high" | "medium";
  x: number;
  y: number;
  size: number; // diameter px
  minRadiusLevel: number;
}

const commodityTabs: CommodityType[] = [
  "Cabai",
  "Tomat",
  "Bawang merah",
  "Kubis",
];

const radiusTabs: { label: RadiusType; level: number; scale: number }[] = [
  { label: "5 km", level: 1, scale: 1 },
  { label: "10 km", level: 2, scale: 0.92 },
  { label: "25 km", level: 3, scale: 0.84 },
  { label: "Kabupaten", level: 4, scale: 0.76 },
];

const reportPins: ReportPin[] = [
  // Klaster utama Cabai (Berastagi - Merdeka)
  {
    id: "R-01",
    commodity: "Cabai",
    disease: "Antraknosa cabai",
    district: "Berastagi",
    distance: "1,8 km",
    reportedAt: "2 jam lalu",
    x: 49,
    y: 47,
    minRadiusLevel: 1,
  },
  {
    id: "R-02",
    commodity: "Cabai",
    disease: "Antraknosa cabai",
    district: "Merdeka",
    distance: "2,4 km",
    reportedAt: "4 jam lalu",
    x: 53,
    y: 41,
    minRadiusLevel: 1,
  },
  {
    id: "R-03",
    commodity: "Cabai",
    disease: "Antraknosa cabai",
    district: "Merdeka",
    distance: "3,1 km",
    reportedAt: "Hari ini",
    x: 63,
    y: 42,
    minRadiusLevel: 1,
  },
  {
    id: "R-04",
    commodity: "Cabai",
    disease: "Bercak daun serkospora",
    district: "Berastagi",
    distance: "2,1 km",
    reportedAt: "Kemarin",
    x: 59,
    y: 48,
    minRadiusLevel: 1,
  },
  {
    id: "R-05",
    commodity: "Cabai",
    disease: "Antraknosa cabai",
    district: "Berastagi",
    distance: "1,5 km",
    reportedAt: "Kemarin",
    x: 56,
    y: 54,
    minRadiusLevel: 1,
  },
  // Klaster Barat Laut
  {
    id: "R-06",
    commodity: "Cabai",
    disease: "Layu bakteri",
    district: "Simpang Empat",
    distance: "4,6 km",
    reportedAt: "2 hari lalu",
    x: 31,
    y: 25,
    minRadiusLevel: 1,
  },
  // Klaster Tigapanah
  {
    id: "R-07",
    commodity: "Cabai",
    disease: "Antraknosa cabai",
    district: "Tigapanah",
    distance: "4,9 km",
    reportedAt: "3 hari lalu",
    x: 79,
    y: 74,
    minRadiusLevel: 1,
  },
  // Data tambahan saat filter Tomat / Bawang merah / Kubis dipilih
  {
    id: "R-08",
    commodity: "Tomat",
    disease: "Bercak daun alternaria",
    district: "Berastagi",
    distance: "2,2 km",
    reportedAt: "Hari ini",
    x: 47,
    y: 52,
    minRadiusLevel: 1,
  },
  {
    id: "R-09",
    commodity: "Tomat",
    disease: "Busuk daun phytophthora",
    district: "Merdeka",
    distance: "3,7 km",
    reportedAt: "Kemarin",
    x: 60,
    y: 39,
    minRadiusLevel: 1,
  },
  {
    id: "R-10",
    commodity: "Bawang merah",
    disease: "Ulat grayak",
    district: "Tigapanah",
    distance: "4,8 km",
    reportedAt: "2 hari lalu",
    x: 78,
    y: 72,
    minRadiusLevel: 1,
  },
  {
    id: "R-11",
    commodity: "Kubis",
    disease: "Akar gada",
    district: "Merdeka",
    distance: "3,5 km",
    reportedAt: "4 hari lalu",
    x: 62,
    y: 44,
    minRadiusLevel: 1,
  },
];

const warningClusters: WarningCluster[] = [
  {
    id: "CL-1",
    commodity: "Cabai",
    label: "Klaster tinggi · Antraknosa",
    district: "Berastagi & Merdeka",
    count: 12,
    severity: "high",
    x: 56,
    y: 46,
    size: 245,
    minRadiusLevel: 1,
  },
  {
    id: "CL-2",
    commodity: "Cabai",
    label: "Klaster waspada · Layu",
    district: "Barat Laut Berastagi",
    count: 4,
    severity: "medium",
    x: 31,
    y: 25,
    size: 155,
    minRadiusLevel: 1,
  },
  {
    id: "CL-3",
    commodity: "Cabai",
    label: "Klaster waspada · Antraknosa",
    district: "Tigapanah",
    count: 5,
    severity: "medium",
    x: 79,
    y: 74,
    size: 155,
    minRadiusLevel: 1,
  },
  {
    id: "CL-4",
    commodity: "Tomat",
    label: "Klaster waspada · Bercak daun",
    district: "Berastagi",
    count: 7,
    severity: "medium",
    x: 53,
    y: 46,
    size: 200,
    minRadiusLevel: 1,
  },
  {
    id: "CL-5",
    commodity: "Bawang merah",
    label: "Pantauan · Ulat grayak",
    district: "Tigapanah",
    count: 3,
    severity: "medium",
    x: 78,
    y: 72,
    size: 165,
    minRadiusLevel: 1,
  },
  {
    id: "CL-6",
    commodity: "Kubis",
    label: "Pantauan · Akar gada",
    district: "Merdeka",
    count: 2,
    severity: "medium",
    x: 62,
    y: 44,
    size: 165,
    minRadiusLevel: 1,
  },
];

const sevenDayTrends = [
  {
    id: "trend-cabai",
    commodity: "Cabai" as CommodityType,
    title: "Antraknosa · Cabai",
    meta: "12 laporan · Berastagi, Merdeka",
    badge: "Naik 40%",
    trending: true,
    tone: "danger" as const,
  },
  {
    id: "trend-tomat",
    commodity: "Tomat" as CommodityType,
    title: "Bercak daun · Tomat",
    meta: "7 laporan · Berastagi",
    badge: "Naik 15%",
    trending: true,
    tone: "warning" as const,
  },
  {
    id: "trend-bawang",
    commodity: "Bawang merah" as CommodityType,
    title: "Ulat grayak · Bawang merah",
    meta: "3 laporan · Tigapanah",
    badge: "Stabil",
    trending: false,
    tone: "neutral" as const,
  },
];

export default function CropRadarPage() {
  const [selectedCommodity, setSelectedCommodity] =
    useState<CommodityType>("Cabai");
  const [selectedRadius, setSelectedRadius] = useState<RadiusType>("5 km");
  const [selectedPin, setSelectedPin] = useState<ReportPin | null>(null);
  const [showNotif, setShowNotif] = useState(false);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  // State pengaturan peringatan dini
  const [alertRadius, setAlertRadius] = useState<RadiusType>("5 km");
  const [smsAlertEnabled, setSmsAlertEnabled] = useState(true);
  const [weatherAlertEnabled, setWeatherAlertEnabled] = useState(true);
  const [alertSavedToast, setAlertSavedToast] = useState(false);

  const currentRadiusObj =
    radiusTabs.find((r) => r.label === selectedRadius) || radiusTabs[0];

  const visiblePins = reportPins.filter(
    (pin) =>
      pin.commodity === selectedCommodity &&
      pin.minRadiusLevel <= currentRadiusObj.level
  );

  const visibleClusters = warningClusters.filter(
    (cl) =>
      cl.commodity === selectedCommodity &&
      cl.minRadiusLevel <= currentRadiusObj.level
  );

  const handleSaveAlertSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedRadius(alertRadius);
    setIsAlertModalOpen(false);
    setAlertSavedToast(true);
    setTimeout(() => setAlertSavedToast(false), 3000);
  };

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
      {/* =====================================================================
          HEADER BAR
      ===================================================================== */}
      <div className="flex items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D18]">
            Crop Radar
          </h1>
          <p className="text-xs sm:text-[13px] text-[#636B5D] mt-1">
            Laporan gangguan tanaman di sekitar kebunmu, 7 hari terakhir.
          </p>
        </div>

        {/* Notification Bell */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowNotif(!showNotif)}
            aria-label="Notifikasi"
            className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center relative transition cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#1A1D18]" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E5484D]" />
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E6EAE2] shadow-lg p-4 z-30">
              <p className="text-xs font-bold text-[#1A1D18]">
                Notifikasi Radar
              </p>
              <p className="mt-2 p-2.5 rounded-xl bg-[#FEECEC] text-xs text-[#991B1B]">
                Klaster antraknosa cabai meningkat 40% dalam radius 5 km dari
                Berastagi.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          FILTER BAR (COMMODITY PILLS & RADIUS TABS)
      ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 mt-6">
        {/* Left: Commodity Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {commodityTabs.map((crop) => {
            const isSelected = selectedCommodity === crop;
            return (
              <button
                key={crop}
                type="button"
                onClick={() => {
                  setSelectedCommodity(crop);
                  setSelectedPin(null);
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                  isSelected
                    ? "bg-[#82B21D] text-white shadow-2xs"
                    : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
                }`}
              >
                {isSelected && (
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                )}
                <span>{crop}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Radius Segmented Control */}
        <div className="inline-flex items-center gap-1 rounded-2xl bg-white border border-[#E6EAE2] p-1 self-start">
          {radiusTabs.map((rad) => {
            const isActive = selectedRadius === rad.label;
            return (
              <button
                key={rad.label}
                type="button"
                onClick={() => setSelectedRadius(rad.label)}
                className={`px-3.5 py-1.5 rounded-xl text-xs transition cursor-pointer ${
                  isActive
                    ? "bg-[#EEF4E4] text-[#35530E] font-semibold"
                    : "text-[#636B5D] hover:text-[#1A1D18] font-medium"
                }`}
              >
                {rad.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN CONTENT: RADAR MAP & TREND SIDEBAR
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 items-start">
        {/* LEFT COLUMN: VECTOR RADAR MAP (8 cols) */}
        <div className="lg:col-span-8">
          <div className="relative w-full h-[460px] sm:h-[540px] rounded-[28px] bg-[#E8EFE0] border border-[#DCE5CE] overflow-hidden select-none">
            {/* Illustrated Regional Map SVG (Roads, Land Parcels, River) */}
            <svg
              viewBox="0 0 800 620"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {/* Base Field Background */}
              <rect width="800" height="620" fill="#E9EFE1" />

              {/* Subtle Agricultural Land Blocks */}
              <polygon points="40,120 350,95 365,280 55,305" fill="#DCE5CE" />
              <polygon points="400,75 740,55 755,270 420,295" fill="#DFC" opacity="0.45" />
              <polygon points="180,360 450,335 465,455 195,480" fill="#DCE5CE" />
              <polygon points="45,495 430,475 445,605 55,615" fill="#D8E2CA" />
              <polygon points="480,465 765,450 780,605 495,615" fill="#DCE5CE" />

              {/* River Path (East Side) */}
              <path
                d="M 695 -10 C 680 120, 625 220, 650 340 C 675 460, 750 510, 735 630"
                fill="none"
                stroke="#A5C8E4"
                strokeWidth="12"
                strokeLinecap="round"
              />

              {/* Secondary White Roads */}
              <path
                d="M -20 140 Q 380 110 820 95"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
              />
              <path
                d="M -20 340 Q 410 315 820 305"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
              />
              <path
                d="M 160 10 C 145 95, 110 155, 85 215"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="9"
                strokeLinecap="round"
              />

              {/* Main North-South Arterial Road */}
              <path
                d="M 385 -10 L 495 630"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="14"
              />
            </svg>

            {/* Map Layer Scaled Slightly by Radius Zoom */}
            <div
              className="absolute inset-0 transition-transform duration-300"
              style={{ transform: `scale(${currentRadiusObj.scale})` }}
            >
              {/* Warning Cluster Circles */}
              {visibleClusters.map((cluster) => (
                <div
                  key={cluster.id}
                  style={{
                    left: `${cluster.x}%`,
                    top: `${cluster.y}%`,
                    width: `${cluster.size}px`,
                    height: `${cluster.size}px`,
                  }}
                  className={`-translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none transition-all duration-300 ${
                    cluster.severity === "high"
                      ? "bg-[#D97A6C]/28"
                      : "bg-[#D9A74A]/26"
                  }`}
                />
              ))}

              {/* District Labels */}
              <span
                style={{ left: "68%", top: "36%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-xs font-medium text-[#5C6457] pointer-events-none"
              >
                Merdeka
              </span>
              <span
                style={{ left: "41%", top: "68%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-xs font-medium text-[#5C6457] pointer-events-none"
              >
                Berastagi
              </span>
              <span
                style={{ left: "81%", top: "89%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-xs font-medium text-[#5C6457] pointer-events-none"
              >
                Tigapanah
              </span>

              {/* My Farm Marker ("Kebun saya" - Berastagi) */}
              <div
                style={{ left: "42%", top: "62%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
              >
                <span className="w-5 h-5 rounded-full bg-[#82B21D] border-[3px] border-white shadow-md" />
              </div>

              {/* Report Pins ("Laporan baru") */}
              {visiblePins.map((pin) => {
                const isSelected = selectedPin?.id === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelectedPin(pin)}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    title={`${pin.disease} (${pin.district})`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 rounded-full bg-[#E5484D] border-2 border-white shadow-sm transition-transform cursor-pointer hover:scale-125 ${
                      isSelected ? "w-4 h-4 ring-4 ring-[#E5484D]/30 scale-125" : "w-3 h-3"
                    }`}
                  />
                );
              })}
            </div>

            {/* Floating Legend Card (Top Left) */}
            <div className="absolute top-4 left-4 z-20 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#ECEFEA] shadow-sm px-4 py-3.5 space-y-2">
              <div className="flex items-center gap-2.5 text-xs text-[#2C3128] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#82B21D] shrink-0" />
                <span>Kebun saya</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#2C3128] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D] shrink-0" />
                <span>Laporan baru</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#2C3128] font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] shrink-0" />
                <span>Klaster waspada</span>
              </div>
            </div>

            {/* Floating Selected Pin Detail Card (Bottom Left) */}
            {selectedPin && (
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[300px] z-20 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#E6EAE2] shadow-lg p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-[#DC2626]">
                      Laporan anonim · {selectedPin.distance} dari kebunmu
                    </span>
                    <h3 className="text-sm font-bold text-[#1A1D18] mt-0.5">
                      {selectedPin.disease}
                    </h3>
                    <p className="text-xs text-[#636B5D] mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>
                        Kec. {selectedPin.district} · {selectedPin.reportedAt}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPin(null)}
                    aria-label="Tutup detail pin"
                    className="p-1 rounded-lg text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: TRENDS, WEATHER CALLOUT & ALERT BUTTON (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Card 1: Tren laporan 7 hari */}
          <div className="rounded-2xl bg-white border border-[#E6EAE2] p-6">
            <h2 className="text-[15px] font-bold text-[#1A1D18]">
              Tren laporan 7 hari
            </h2>
            <p className="text-[11px] text-[#7A8274] mt-0.5">
              Data simulasi untuk prototipe
            </p>

            <div className="mt-5 space-y-4">
              {sevenDayTrends.map((item) => {
                const isActiveCrop = selectedCommodity === item.commodity;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedCommodity(item.commodity);
                      setSelectedPin(null);
                    }}
                    className={`w-full text-left flex items-center justify-between gap-3 p-2 -mx-2 rounded-xl transition cursor-pointer ${
                      isActiveCrop ? "bg-[#F9FBF6]" : "hover:bg-[#FAFBF9]"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Left Warning Icon Box */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          item.tone === "danger"
                            ? "bg-[#FEECEC] text-[#DC2626]"
                            : item.tone === "warning"
                            ? "bg-[#FEF6E7] text-[#D97706]"
                            : "bg-[#F3F4F1] text-[#636B5D]"
                        }`}
                      >
                        <TriangleAlert className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs sm:text-[13px] font-bold text-[#1A1D18] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#7A8274] mt-0.5 leading-snug">
                          {item.meta}
                        </p>
                      </div>
                    </div>

                    {/* Right Trend Badge */}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        item.tone === "danger"
                          ? "bg-[#FEECEC] text-[#DC2626]"
                          : item.tone === "warning"
                          ? "bg-[#FEF6E7] text-[#B45309]"
                          : "bg-[#F3F4F1] text-[#5C6457]"
                      }`}
                    >
                      {item.trending && <TrendingUp className="w-3 h-3" />}
                      <span>{item.badge}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Cuaca mendukung jamur */}
          <div className="rounded-2xl bg-[#FEF6E7] border border-[#FDE68A]/70 p-5">
            <div className="flex items-center gap-2 text-[#1A1D18]">
              <Droplets className="w-4 h-4 text-[#D97706]" strokeWidth={2.1} />
              <h3 className="text-xs sm:text-[13px] font-bold">
                Cuaca mendukung jamur
              </h3>
            </div>
            <p className="text-xs text-[#4A453B] mt-2 leading-relaxed">
              Kelembapan di atas 85% tiga hari ke depan. Periksa buah dan bagian
              bawah daun lebih sering.
            </p>
          </div>

          {/* Button: Atur peringatan */}
          <button
            type="button"
            onClick={() => setIsAlertModalOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-white hover:bg-gray-50 border border-[#E6EAE2] text-xs sm:text-[13px] font-semibold text-[#1A1D18] inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#1A1D18]" />
            <span>Atur peringatan</span>
          </button>

          {alertSavedToast && (
            <p className="text-center text-xs font-medium text-[#4A6B11]">
              Pengaturan peringatan radar berhasil diperbarui.
            </p>
          )}
        </aside>
      </div>

      {/* =====================================================================
          MODAL: ATUR PERINGATAN CROP RADAR
      ===================================================================== */}
      {isAlertModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAlertModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-3xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1D18]">
                Atur peringatan Crop Radar
              </h2>
              <button
                type="button"
                onClick={() => setIsAlertModalOpen(false)}
                className="p-1.5 rounded-xl text-[#7A8274] hover:text-[#1A1D18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAlertSettings} className="mt-4 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#1A1D18] mb-2">
                  Radius peringatan sekitar kebun
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {radiusTabs.map((rad) => (
                    <button
                      key={rad.label}
                      type="button"
                      onClick={() => setAlertRadius(rad.label)}
                      className={`py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        alertRadius === rad.label
                          ? "bg-[#82B21D] border-[#82B21D] text-white font-semibold"
                          : "bg-white border-[#E2E8D8] text-[#2C3128]"
                      }`}
                    >
                      {rad.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8F9F7] cursor-pointer">
                  <span className="text-xs font-medium text-[#1A1D18]">
                    Kirim SMS jika ada klaster tinggi baru
                  </span>
                  <input
                    type="checkbox"
                    checked={smsAlertEnabled}
                    onChange={(e) => setSmsAlertEnabled(e.target.checked)}
                    className="accent-[#82B21D] w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8F9F7] cursor-pointer">
                  <span className="text-xs font-medium text-[#1A1D18]">
                    Peringatan cuaca risiko jamur (&gt;85% RH)
                  </span>
                  <input
                    type="checkbox"
                    checked={weatherAlertEnabled}
                    onChange={(e) => setWeatherAlertEnabled(e.target.checked)}
                    className="accent-[#82B21D] w-4 h-4"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#82B21D] hover:bg-[#739F18] text-white text-sm font-semibold transition cursor-pointer"
              >
                Simpan pengaturan
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}