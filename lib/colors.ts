// Palette from the product brief. More colors get added here later.
export const COLORS = [
  { name: "green", label: "Green", hex: "#2E8B57" },
  { name: "blue", label: "Blue", hex: "#1F5FBF" },
  { name: "yellow", label: "Yellow", hex: "#F2C230" },
  { name: "white", label: "White", hex: "#F7F7F2" },
  { name: "gold", label: "Gold", hex: "#C9A227" },
  { name: "pink", label: "Pink", hex: "#F08AB5" },
  { name: "black", label: "Black", hex: "#1A1A1A" },
  { name: "grey", label: "Grey", hex: "#8A8D91" },
] as const;

export type ColorName = (typeof COLORS)[number]["name"];

export const COLOR_NAMES = COLORS.map((c) => c.name) as ColorName[];

export function colorHex(name: ColorName): string {
  const found = COLORS.find((c) => c.name === name);
  if (!found) throw new Error(`Unknown color: ${name}`);
  return found.hex;
}
