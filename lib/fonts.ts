// Fonts are loaded once in app/layout.tsx and exposed as CSS variables.
export const FONTS = [
  { key: "poppins", label: "Clean", cssVar: "--font-poppins" },
  { key: "playfair", label: "Classic", cssVar: "--font-playfair" },
  { key: "pacifico", label: "Script", cssVar: "--font-pacifico" },
  { key: "bebas", label: "Bold", cssVar: "--font-bebas" },
  { key: "fredoka", label: "Playful", cssVar: "--font-fredoka" },
  { key: "dancing", label: "Handwritten", cssVar: "--font-dancing" },
  { key: "devanagari", label: "Hindi (हिंदी)", cssVar: "--font-devanagari" },
] as const;

export type FontKey = (typeof FONTS)[number]["key"];

// Fonts with a TTF file in public/fonts/3d, used by the 3D preview. The Hindi font is
// left out because opentype.js cannot join Devanagari letters correctly.
export const FONTS_3D: ReadonlyArray<FontKey> = ["poppins", "playfair", "pacifico", "bebas", "fredoka", "dancing"];

export const FONT_KEYS = FONTS.map((f) => f.key) as FontKey[];

export function fontVar(key: FontKey): string {
  const found = FONTS.find((f) => f.key === key);
  if (!found) throw new Error(`Unknown font: ${key}`);
  return `var(${found.cssVar})`;
}
