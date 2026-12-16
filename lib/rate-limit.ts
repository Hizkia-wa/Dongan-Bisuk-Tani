import { ApiError } from "./http";

// Pembatas sederhana di memori. Cukup untuk 1 server; di serverless/multi-instance
// ganti dengan Redis (mis. Upstash) supaya hitungannya dibagi bersama.
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return;
  }
  if (++entry.count > max) {
    throw new ApiError(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  }
}
