import type { Metadata } from "next";
import MitraShell from "./components/mitra-shell";

export const metadata: Metadata = {
  title: "Mitra Usaha | Dongan Bisuk Tani",
  description: "Kelola toko, produk, promosi bersponsor, pemesanan, dan chat pelanggan.",
};

export default function MitraLayout({ children }: { children: React.ReactNode }) {
  return <MitraShell>{children}</MitraShell>;
}
