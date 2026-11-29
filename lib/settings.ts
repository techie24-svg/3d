import { cache } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { normalizeStorefront, type Storefront } from "@/lib/storefront";

const STOREFRONT_KEY = "storefront";

// One read per request, shared by the header, footer and page. `connection()` keeps pages dynamic,
// so edits made in the admin show up on the next visit.
const loadStorefront = cache(async (): Promise<Storefront> => {
  await connection();
  const sql = db();
  const rows = await sql`select value from site_settings where key = ${STOREFRONT_KEY} limit 1`;
  return normalizeStorefront(rows[0]?.value);
});

export async function getStorefront(): Promise<Storefront> {
  return loadStorefront();
}

export async function saveStorefront(value: Storefront): Promise<void> {
  const sql = db();
  await sql`
    insert into site_settings (key, value, updated_at)
    values (${STOREFRONT_KEY}, ${JSON.stringify(value)}::jsonb, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
}

// The number saved in the admin wins. The environment variable stays as the starting value.
export function whatsappNumber(storefront: Storefront): string | null {
  const number = storefront.contact.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return number || null;
}

export async function getWhatsappUrl(message: string): Promise<string | null> {
  const number = whatsappNumber(await getStorefront());
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
