import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "cp_admin";

function hash(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

// Constant-time string comparison (hashes first so lengths always match).
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(hash(a), hash(b));
}

export function adminToken(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  return createHmac("sha256", password).update("cp-admin").digest("hex");
}

export async function requireAdmin(): Promise<void> {
  const jar = await cookies();
  const value = jar.get(ADMIN_COOKIE)?.value;
  if (!process.env.ADMIN_PASSWORD || !value || !safeEqual(value, adminToken())) {
    redirect("/admin/login");
  }
}
