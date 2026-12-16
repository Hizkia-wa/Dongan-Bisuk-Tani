import "server-only";
import bcrypt from "bcryptjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { initialUsersData } from "@/data/users-data.js";
import type { Role } from "./constants";

const USERS_DB_FILE = join(process.cwd(), "data", "users-db.json");

export interface StoredUser {
  id: string;
  nama: string;
  hp: string;
  email: string | null;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

let writeQueue: Promise<void> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function ensureUsersDb(): Promise<StoredUser[]> {
  try {
    const raw = await readFile(USERS_DB_FILE, "utf8");
    return JSON.parse(raw) as StoredUser[];
  } catch {
    const seeded: StoredUser[] = initialUsersData.map((u) => ({
      id: u.id,
      nama: u.nama,
      hp: u.hp,
      email: u.email,
      passwordHash: bcrypt.hashSync(u.plainPassword, 10),
      role: u.role as Role,
      createdAt: u.createdAt,
    }));
    await mkdir(dirname(USERS_DB_FILE), { recursive: true });
    await writeFile(USERS_DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
}

async function saveUsersDb(users: StoredUser[]): Promise<void> {
  await mkdir(dirname(USERS_DB_FILE), { recursive: true });
  await writeFile(USERS_DB_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function listStoredUsers(): Promise<StoredUser[]> {
  return ensureUsersDb();
}

export async function findStoredUserById(id: string): Promise<StoredUser | null> {
  const users = await ensureUsersDb();
  return users.find((u) => u.id === id) ?? null;
}

export async function findStoredUserByEmail(email: string): Promise<StoredUser | null> {
  const target = email.trim().toLowerCase();
  const users = await ensureUsersDb();
  return users.find((u) => u.email?.toLowerCase() === target) ?? null;
}

export async function findStoredUserByHp(hp: string): Promise<StoredUser | null> {
  const users = await ensureUsersDb();
  return users.find((u) => u.hp === hp) ?? null;
}

export async function createStoredUser(input: {
  nama: string;
  hp: string;
  email: string | null;
  passwordHash: string;
  role?: Role;
}): Promise<StoredUser> {
  return enqueue(async () => {
    const users = await ensureUsersDb();
    const user: StoredUser = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      nama: input.nama,
      hp: input.hp,
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role ?? "petani",
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    await saveUsersDb(users);
    return user;
  });
}

export async function updateStoredUserRole(id: string, role: Role): Promise<StoredUser | null> {
  return enqueue(async () => {
    const users = await ensureUsersDb();
    const user = users.find((u) => u.id === id);
    if (!user) return null;
    user.role = role;
    await saveUsersDb(users);
    return user;
  });
}

