import React from "react";
import PetaniSidebar from "@/components/layout/PetaniSidebar";

export default function PetaniLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-row bg-[#FAFBF9] text-[#1A1D18] font-sans selection:bg-[#82B21D] selection:text-white">
      <PetaniSidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
