import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as schema from "./schema";

// Path file SQLite. Untuk produksi pindah ke PostgreSQL (lihat BACKEND.md).
const file = process.env.DATABASE_URL ?? "./data/dev.db";

const globalForDb = globalThis as unknown as { sqlite?: Database.Database };

function open() {
  mkdirSync(dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return sqlite;
}

// Dipakai ulang saat hot reload supaya koneksi tidak menumpuk.
const sqlite = (globalForDb.sqlite ??= open());

export const db = drizzle(sqlite, { schema });
export * from "./schema";
