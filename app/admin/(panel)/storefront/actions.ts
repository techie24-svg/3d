"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { saveStorefront } from "@/lib/settings";
import { normalizeStorefront } from "@/lib/storefront";

const MAX_PAYLOAD_CHARACTERS = 100_000;

export async function saveStorefrontAction(formData: FormData) {
  await requireAdmin();
  const payload = String(formData.get("payload") ?? "");
  if (payload.length === 0 || payload.length > MAX_PAYLOAD_CHARACTERS) redirect("/admin/storefront?error=invalid");

  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    redirect("/admin/storefront?error=invalid");
  }

  // normalizeStorefront trims text, drops unknown values and fills anything missing with defaults.
  await saveStorefront(normalizeStorefront(parsed));
  revalidatePath("/", "layout");
  redirect("/admin/storefront?saved=1");
}
