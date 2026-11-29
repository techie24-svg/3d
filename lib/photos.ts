import { list } from "@vercel/blob";

// Photos the owner uploads for products. Customer uploads use a different prefix.
export const PRODUCT_PHOTO_PREFIX = "product-photos/";
export const CUSTOMER_UPLOAD_PREFIX = "customer-uploads/";

export type LibraryPhoto = { url: string; pathname: string };

// The picker in the product editor is optional, so a storage problem gives an empty library instead of a broken page.
export async function listProductPhotos(): Promise<LibraryPhoto[]> {
  try {
    const result = await list({ prefix: PRODUCT_PHOTO_PREFIX, limit: 200 });
    return result.blobs.map((b) => ({ url: b.url, pathname: b.pathname }));
  } catch {
    return [];
  }
}

export const MEDIA_FOLDERS = ["product", "customer", "other"] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export type MediaItem = {
  url: string;
  pathname: string;
  name: string;
  size: number;
  uploadedAt: string;
  folder: MediaFolder;
};

const MEDIA_LIMIT = 1000;

function folderOf(pathname: string): MediaFolder {
  if (pathname.startsWith(PRODUCT_PHOTO_PREFIX)) return "product";
  if (pathname.startsWith(CUSTOMER_UPLOAD_PREFIX)) return "customer";
  return "other";
}

// Everything in the Blob store, newest first. `truncated` is true when there are more files than the library shows.
export async function listMedia(): Promise<{ items: MediaItem[]; truncated: boolean }> {
  const result = await list({ limit: MEDIA_LIMIT });
  const items = result.blobs
    .map((b) => ({
      url: b.url,
      pathname: b.pathname,
      name: b.pathname.split("/").pop() ?? b.pathname,
      size: b.size,
      uploadedAt: new Date(b.uploadedAt).toISOString(),
      folder: folderOf(b.pathname),
    }))
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  return { items, truncated: result.hasMore };
}

// Only owner-uploaded product photos can be deleted. Customer uploads are referenced by requests.
export function isDeletableProductPhoto(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com") &&
      decodeURIComponent(parsed.pathname).startsWith(`/${PRODUCT_PHOTO_PREFIX}`)
    );
  } catch {
    return false;
  }
}
