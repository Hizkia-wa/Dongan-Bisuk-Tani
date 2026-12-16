"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DetailKasusView, {
  type CaseDetailData,
} from "@/components/kasus/DetailKasusView";

const presetCases: Record<string, CaseDetailData> = {
  "KS-2611-001": {
    id: "KS-2611-001",
    title: "Antraknosa cabai",
    crop: "Cabai merah",
    block: "Blok A",
    district: "Kec. Berastagi",
    photoUrl:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
    reportedDate: "Hari ini",
    reportedTime: "Hari ini · 11.25",
    aiAnalyzedTime: "Hari ini · 11.26",
    aiSummary: "Dugaan awal: Antraknosa cabai (78%).",
    growthStage: "Berbuah",
    symptoms: "Bercak cekung di buah, Buah busuk",
    sharedToCommunity: false,
    status: "Menunggu tinjauan",
    reviewerName: "Sari Ginting",
    reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
  },
  "KS-2611-009": {
    id: "KS-2611-009",
    title: "Bercak daun tomat",
    crop: "Tomat",
    block: "Blok B",
    district: "Kec. Berastagi",
    photoUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80",
    reportedDate: "Senin, 25 Nov 2026",
    reportedTime: "Senin, 25 Nov · 07.12",
    aiAnalyzedTime: "Senin, 25 Nov · 07.13",
    aiSummary: "Dugaan awal: bercak daun Alternaria (71%).",
    growthStage: "Berbuah",
    symptoms: "Bercak cokelat di daun",
    sharedToCommunity: false,
    status: "Ditinjau penyuluh",
    reviewerName: "Sari Ginting",
    reviewerRole: "PPL Kec. Berastagi · Terverifikasi",
    reviewedAt: "Selasa, 26 Nov · 09.40",
    reviewerNote:
      "Dugaan AI sesuai. Buang daun bawah yang bergejala, perlebar jarak tanam, dan gunakan fungisida terdaftar sesuai dosis pada label.",
  },
};

export default function DetailKasusPage() {
  const params = useParams<{ id: string }>();
  const caseId = decodeURIComponent(params?.id || "KS-2611-001");

  const [resolvedCase, setResolvedCase] = useState<CaseDetailData>(
    presetCases[caseId] || {
      ...presetCases["KS-2611-001"],
      id: caseId,
    }
  );

  // Ambil data foto/tanaman terbaru jika berasal dari form Lapor Masalah
  useEffect(() => {
    if (caseId !== "KS-2611-001") return;
    try {
      const saved = sessionStorage.getItem("dbt_latest_case");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CaseDetailData>;
        setResolvedCase((prev) => ({
          ...prev,
          ...parsed,
          id: "KS-2611-001",
        }));
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, [caseId]);

  return <DetailKasusView key={resolvedCase.id} initialData={resolvedCase} />;
}