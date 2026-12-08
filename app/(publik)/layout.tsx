import React from "react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicFooter from "@/components/layout/PublicFooter";

export default function PublikLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      {/* Navbar menyatu dengan latar sage #EEF4E4 */}
      <div className="bg-[#EEF4E4]">
        <PublicNavbar />
      </div>

      {/* Konten masing-masing halaman */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* Footer bersama */}
      <PublicFooter />
    </div>
  );
}