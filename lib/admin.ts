import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const ADMIN_COOKIE = "cp_admin";

const PASSWORD_KEY = "admin_password";
export const MIN_PASSWORD_LENGTH = 8;

// A password saved from the Settings page. Until one is saved, ADMIN_PASSWORD is the password.
type PasswordRecord = { salt: string; hash: string };

function hash(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

// Constant-time string comparison (hashes first so lengths always match).
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(hash(a), hash(b));
}

function envPassword(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  return password;
}

function scrypt(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

async function loadPasswordRecord(): Promise<PasswordRecord | null> {
  const sql = db();
  const rows = await sql`select value from site_settings where key = ${PASSWORD_KEY} limit 1`;
  const value = rows[0]?.value as Partial<PasswordRecord> | undefined;
  return value?.salt && value.hash ? { salt: value.salt, hash: value.hash } : null;
}

export async function verifyPassword(input: string): Promise<boolean> {
  const record = await loadPasswordRecord();
  if (!record) return safeEqual(input, envPassword());
  return safeEqual(scrypt(input, record.salt), record.hash);
}

// The session cookie is signed with ADMIN_PASSWORD. A saved password is mixed in, so changing it signs everyone out.
function tokenFor(record: PasswordRecord | null): string {
  const label = record ? `cp-admin:${record.hash}` : "cp-admin";
  return createHmac("sha256", envPassword()).update(label).digest("hex");
}

export async function adminToken(): Promise<string> {
  return tokenFor(await loadPasswordRecord());
}

export async function savePassword(password: string): Promise<void> {
  const salt = randomBytes(16).toString("hex");
  const record: PasswordRecord = { salt, hash: scrypt(password, salt) };
  const sql = db();
  await sql`
    insert into site_settings (key, value, updated_at)
    values (${PASSWORD_KEY}, ${JSON.stringify(record)}::jsonb, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(ADMIN_COOKIE)?.value;
  if (!process.env.ADMIN_PASSWORD || !value) return false;
  return safeEqual(value, await adminToken());
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/admin",
  maxAge: 60 * 60 * 24 * 7,
} as const;
