import { db } from "@/lib/db";
import { listMedia } from "@/lib/photos";

export type DatabaseHealth =
  | {
      ok: true;
      latencyMs: number;
      products: number;
      liveProducts: number;
      categories: number;
      requests: number;
      newRequests: number;
      lastRequestAt: string | null;
    }
  | { ok: false; message: string };

export type StorageHealth =
  | { ok: true; files: number; totalBytes: number; truncated: boolean }
  | { ok: false; message: string };

export async function getDatabaseHealth(): Promise<DatabaseHealth> {
  try {
    const sql = db();
    const started = Date.now();
    const [counts] = await sql`
      select
        (select count(*)::int from products) as products,
        (select count(*)::int from products where active = true) as live_products,
        (select count(*)::int from categories) as categories,
        (select count(*)::int from requests) as requests,
        (select count(*)::int from requests where status = 'new') as new_requests,
        (select max(created_at) from requests) as last_request_at
    `;
    const last = counts.last_request_at ? new Date(counts.last_request_at as string).toISOString() : null;
    return {
      ok: true,
      latencyMs: Date.now() - started,
      products: Number(counts.products),
      liveProducts: Number(counts.live_products),
      categories: Number(counts.categories),
      requests: Number(counts.requests),
      newRequests: Number(counts.new_requests),
      lastRequestAt: last,
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not reach the database." };
  }
}

export async function getStorageHealth(): Promise<StorageHealth> {
  try {
    const { items, truncated } = await listMedia();
    return { ok: true, files: items.length, totalBytes: items.reduce((sum, item) => sum + item.size, 0), truncated };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Could not reach photo storage." };
  }
}
