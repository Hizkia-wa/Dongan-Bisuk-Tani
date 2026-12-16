"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  TriangleAlert,
  ShieldCheck,
  Star,
  Droplets,
  BookOpen,
  Settings,
} from "lucide-react";

type NotifCategory =
  | "Peringatan dini"
  | "Kasus"
  | "Konsultasi"
  | "Cuaca"
  | "Komunitas";

interface NotificationItem {
  id: string;
  category: NotifCategory;
  title: string;
  time: string;
  isUnread: boolean;
  href: string;
}

const initialNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    category: "Peringatan dini",
    title: "Antraknosa cabai naik di radius 5 km",
    time: "08.10",
    isUnread: true,
    href: "/petani/radar",
  },
  {
    id: "notif-2",
    category: "Kasus",
    title: "Sari Ginting meninjau kasus Bercak daun tomat",
    time: "09.40",
    isUnread: true,
    href: "/petani/kasus/KS-2611-009",
  },
  {
    id: "notif-3",
    category: "Konsultasi",
    title: "Pertanyaanmu mendapat jawaban terpilih",
    time: "10.05",
    isUnread: false,
    href: "/petani/komunitas",
  },
  {
    id: "notif-4",
    category: "Cuaca",
    title: "Kelembapan tinggi 3 hari ke depan",
    time: "Kemarin",
    isUnread: false,
    href: "/petani/radar",
  },
  {
    id: "notif-5",
    category: "Komunitas",
    title: "Kasusmu tersimpan di Pengetahuan Komunitas",
    time: "Kemarin",
    isUnread: false,
    href: "/petani/pengetahuan",
  },
];

const categoryVisualMap: Record<
  NotifCategory,
  {
    icon: React.ElementType;
    iconWrapperClass: string;
    labelClass: string;
  }
> = {
  "Peringatan dini": {
    icon: TriangleAlert,
    iconWrapperClass: "bg-[#FEECEC] text-[#DC2626]",
    labelClass: "text-[#DC2626]",
  },
  Kasus: {
    icon: ShieldCheck,
    iconWrapperClass: "bg-[#E6EFE0] text-[#5E7D16]",
    labelClass: "text-[#5E7D16]",
  },
  Konsultasi: {
    icon: Star,
    iconWrapperClass: "bg-[#EEF4E4] text-[#5E7D16]",
    labelClass: "text-[#5E7D16]",
  },
  Cuaca: {
    icon: Droplets,
    iconWrapperClass: "bg-[#FEF6E7] text-[#D97706]",
    labelClass: "text-[#D97706]",
  },
  Komunitas: {
    icon: BookOpen,
    iconWrapperClass: "bg-[#EEF4E4] text-[#5E7D16]",
    labelClass: "text-[#5E7D16]",
  },
};

export default function NotifikasiPopover() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  const hasUnread = notifications.some((item) => item.isUnread);

  // Tutup popover otomatis saat klik di luar area notifikasi
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, isUnread: false }))
    );
  };

  const handleSelectItem = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === item.id ? { ...notif, isUnread: false } : notif
      )
    );
    setIsOpen(false);
    router.push(item.href);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      {/* Tombol Ikon Lonceng */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifikasi"
        aria-expanded={isOpen}
        className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 border border-[#E6EAE2] flex items-center justify-center relative transition cursor-pointer"
      >
        <Bell className="w-4 h-4 text-[#1A1D18]" />
        {hasUnread && (
          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#E5484D]" />
        )}
      </button>

      {/* Pop-up Daftar Notifikasi (W-D6) */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Daftar notifikasi"
          className="absolute right-0 mt-2.5 w-[340px] sm:w-[390px] rounded-[24px] bg-white border border-[#E6EAE2] shadow-[0_18px_45px_-12px_rgba(26,29,24,0.16)] p-5 z-50"
        >
          {/* Header Pop-up */}
          <div className="flex items-center justify-between gap-2 pb-3">
            <h2 className="text-[15px] sm:text-base font-bold text-[#1A1D18]">
              Notifikasi
            </h2>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={!hasUnread}
              className={`text-xs font-semibold transition ${
                hasUnread
                  ? "text-[#5E7D16] hover:underline cursor-pointer"
                  : "text-[#9BA395] cursor-default"
              }`}
            >
              Tandai semua dibaca
            </button>
          </div>

          {/* Daftar Item Notifikasi */}
          <div className="space-y-1.5">
            {notifications.map((item) => {
              const visual = categoryVisualMap[item.category];
              const IconComponent = visual.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`w-full text-left rounded-2xl p-3 flex items-start gap-3 transition cursor-pointer ${
                    item.isUnread
                      ? "bg-[#F3F6EC] hover:bg-[#EBF0E0]"
                      : "bg-transparent hover:bg-[#F8F9F7]"
                  }`}
                >
                  {/* Ikon Kategori Bulat */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${visual.iconWrapperClass}`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>

                  {/* Konten Teks */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-semibold ${visual.labelClass}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-[11px] text-[#7A8274] shrink-0">
                        {item.time}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] font-medium text-[#1A1D18] mt-0.5 leading-snug">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer: Pengaturan Notifikasi */}
          <div className="mt-3 pt-3 border-t border-[#F0F2ED] flex justify-center">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push("/petani/pengaturan");
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E7D16] hover:underline py-1 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan notifikasi</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}