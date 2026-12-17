import type { Metadata } from "next";
import AdminShell from "./components/admin-shell";

export const metadata: Metadata = {
  title: "Panel Admin | Dongan Bisuk Tani",
  description:
    "Manajemen pengguna, moderasi promosi bersponsor, serta pengelolaan konten & laporan komunitas.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
