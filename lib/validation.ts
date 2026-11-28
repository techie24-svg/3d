import { COLOR_NAMES, type ColorName } from "@/lib/colors";
import { FONT_KEYS, type FontKey } from "@/lib/fonts";
import type { Product, RequestConfig } from "@/lib/types";

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

// Uploaded images must come from our Vercel Blob store.
export function isBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export type ConfigInput = {
  text: string;
  font: string;
  colors: { base: string; text: string };
  imageUrl?: string;
};

export function validateConfig(
  product: Product,
  input: ConfigInput,
): { ok: true; config: RequestConfig } | { ok: false; error: string } {
  const text = input.text.trim();
  if (text.length > product.max_length) {
    return { ok: false, error: `Text can be at most ${product.max_length} characters.` };
  }
  if (!text && !input.imageUrl) {
    return { ok: false, error: "Add some text or an image to your design." };
  }
  if (input.imageUrl && (!product.allows_image || !isBlobUrl(input.imageUrl))) {
    return { ok: false, error: "This product does not take an image." };
  }
  if (!FONT_KEYS.includes(input.font as FontKey)) {
    return { ok: false, error: "Pick a font from the list." };
  }
  if (!COLOR_NAMES.includes(input.colors.base as ColorName) || !COLOR_NAMES.includes(input.colors.text as ColorName)) {
    return { ok: false, error: "Pick colors from the list." };
  }
  return {
    ok: true,
    config: {
      text,
      font: input.font as FontKey,
      colors: { base: input.colors.base as ColorName, text: input.colors.text as ColorName },
      imageUrl: input.imageUrl,
    },
  };
}
