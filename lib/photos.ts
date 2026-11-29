import { list } from "@vercel/blob";

// Photos the owner uploads for products. Customer uploads use a different prefix.
export const PRODUCT_PHOTO_PREFIX = "product-photos/";

export type LibraryPhoto = { url: string; pathname: string };

export async function listProductPhotos(): Promise<LibraryPhoto[]> {
  const result = await list({ prefix: PRODUCT_PHOTO_PREFIX, limit: 200 });
  return result.blobs.map((b) => ({ url: b.url, pathname: b.pathname }));
}
