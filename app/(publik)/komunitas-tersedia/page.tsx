"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Users, MapPin, Lock, Check } from "lucide-react";

type CommodityFilter =
  | "Semua"
  | "Cabai"
  | "Tomat"
  | "Kubis"
  | "Kentang"
  | "Bawang merah";

interface CommunityItem {
  id: string;
  name: string;
  location: string;
  members: number;
  advisors: number;
  validatedKnowledge: number;
  commodities: Exclude<CommodityFilter, "Semua">[];
}

const stats = [
  { value: "24", label: "komunitas aktif" },
  { value: "1.280", label: "petani bergabung" },
  { value: "36", label: "penyuluh & POPT" },
];

const filterOptions: CommodityFilter[] = [
  "Semua",
  "Cabai",
  "Tomat",
  "Kubis",
  "Kentang",
  "Bawang merah",
];

const communities: CommunityItem[] = [
  {
    id: "cabai-berastagi",
    name: "Petani Cabai Berastagi",
    location: "Kec. Berastagi",
    members: 214,
    advisors: 3,
    validatedKnowledge: 58,
    commodities: ["Cabai"],
  },
  {
    id: "tomat-simpang-empat",
    name: "Kelompok Tomat Simpang Empat",
    location: "Kec. Simpang Empat",
    members: 168,
    advisors: 2,
    validatedKnowledge: 41,
    commodities: ["Tomat"],
  },
  {
    id: "kubis-kentang-merdeka",
    name: "Kubis & Kentang Merdeka",
    location: "Kec. Merdeka",
    members: 142,
    advisors: 2,
    validatedKnowledge: 37,
    commodities: ["Kubis", "Kentang"],
  },
  {
    id: "bawang-merah-tigapanah",
    name: "Bawang Merah Tigapanah",
    location: "Kec. Tigapanah",
    members: 96,
    advisors: 1,
    validatedKnowledge: 19,
    commodities: ["Bawang merah"],
  },
  {
    id: "petani-muda-karo",
    name: "Petani Muda Karo",
    location: "Lintas kecamatan · semua komoditas",
    members: 121,
    advisors: 4,
    validatedKnowledge: 26,
    commodities: ["Cabai", "Tomat", "Kubis", "Kentang", "Bawang merah"],
  },
];

export default function KomunitasTersediaPage() {
  const [selectedFilter, setSelectedFilter] =
    useState<CommodityFilter>("Semua");

  const filteredCommunities =
    selectedFilter === "Semua"
      ? communities
      : communities.filter((item) =>
          item.commodities.includes(selectedFilter)
        );

  return (
    <div className="flex-1 bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      {/* =====================================================================
          SECTION 1: HERO HEADER (SOFT SAGE BACKGROUND - MENYATU DENGAN NAVBAR)
      ===================================================================== */}
      <div className="bg-[#EEF4E4] pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-10 md:pt-14">
          <div className="max-w-xl space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight leading-[1.12] text-[#1A1D18]">
              Komunitas yang tersedia
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#5C6457]">
              Komunitas dikelompokkan per komoditas dan kecamatan. Masuk untuk
              bergabung, bertanya, dan berbagi pengalaman.
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 2: STATISTIK, FILTER KOMODITAS & DAFTAR KOMUNITAS
      ===================================================================== */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-12 py-12 md:py-16">
        {/* 3 Olive Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl bg-[#5E7D16] px-7 py-7 sm:px-8 sm:py-8 text-white"
            >
              <p className="text-4xl sm:text-5xl font-light tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-white/85 mt-2">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Pills & Prototype Note */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-10">
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((option) => {
              const isActive = selectedFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedFilter(option)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                    isActive
                      ? "bg-[#82B21D] text-white shadow-xs"
                      : "bg-white text-[#2C3128] border border-[#E2E8D8] hover:border-[#82B21D]"
                  }`}
                >
                  {isActive && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#7A8274]">
            Angka simulasi untuk prototipe
          </p>
        </div>

        {/* Community Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">
          {filteredCommunities.map((community) => (
            <div
              key={community.id}
              className="rounded-3xl bg-white border border-[#E6EAE2] hover:border-[#D4DEC6] p-6 flex flex-col justify-between transition"
            >
              <div>
                {/* Card Header: Icon + Name & Location */}
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF4E4] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#2D4F1E]" strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-bold text-[#1A1D18] leading-snug">
                      {community.name}
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs text-[#636B5D] mt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{community.location}</span>
                    </div>
                  </div>
                </div>

                {/* Metric Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-5">
                  <span className="px-2.5 py-1 rounded-md bg-[#F4F7EE] text-[#353B31] text-[11px] font-medium">
                    {community.members} anggota
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#F4F7EE] text-[#353B31] text-[11px] font-medium">
                    {community.advisors} penyuluh/POPT
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#F4F7EE] text-[#353B31] text-[11px] font-medium">
                    {community.validatedKnowledge} pengetahuan tervalidasi
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6">
                <Link
                  href="/masuk"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white hover:bg-gray-50 border border-[#E2E8D8] text-xs sm:text-[13px] font-semibold text-[#1A1D18] transition"
                >
                  <Lock className="w-3.5 h-3.5 text-[#5C6457]" />
                  <span>Masuk untuk bergabung</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}