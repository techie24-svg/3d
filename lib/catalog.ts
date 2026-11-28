import type { ColorName } from "./colors";

export const AUDIENCES = [
  { key: "wife", label: "Wife" },
  { key: "husband", label: "Husband" },
  { key: "mom", label: "Mom" },
  { key: "dad", label: "Dad" },
  { key: "sister", label: "Sister" },
  { key: "brother", label: "Brother" },
  { key: "friend", label: "Friend" },
  { key: "kid", label: "Kid" },
] as const;

export const AUDIENCE_KEYS: string[] = AUDIENCES.map((a) => a.key);

// Soft card backgrounds, cycled by product position.
export const PASTELS = ["bg-blush", "bg-butter", "bg-sky", "bg-lilac", "bg-peach", "bg-seafoam"] as const;

export function pastel(index: number): string {
  return PASTELS[index % PASTELS.length];
}

// Colors used for product art on cards, so the catalogue looks varied.
const ART_COLORS: ReadonlyArray<{ base: ColorName; text: ColorName }> = [
  { base: "pink", text: "white" },
  { base: "blue", text: "yellow" },
  { base: "yellow", text: "black" },
  { base: "green", text: "white" },
  { base: "black", text: "gold" },
  { base: "white", text: "pink" },
];

export function artColors(index: number): { base: ColorName; text: ColorName } {
  return ART_COLORS[index % ART_COLORS.length];
}

export function categoryEmoji(category: string): string {
  const name = category.toLowerCase();
  if (name.includes("key")) return "🔑";
  if (name.includes("lamp") || name.includes("frame")) return "💡";
  if (name.includes("decor") || name.includes("desk")) return "🏠";
  if (name.includes("award") || name.includes("corporate")) return "🏆";
  if (name.includes("kitchen") || name.includes("cookie")) return "🍪";
  return "🎁";
}

export function whatsappUrl(message: string): string | null {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
