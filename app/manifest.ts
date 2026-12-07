import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dongan Bisuk Tani",
    short_name: "Dongan Tani",
    description: "Aplikasi Dongan Bisuk Tani",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#16a34a",
    icons: [
      { src: "/logo/pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/logo/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/logo/pwa-maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
} 