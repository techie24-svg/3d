import type { ColorName } from "./colors";
import type { FontKey } from "./fonts";

export type Zone = { x: number; y: number; w: number; h: number };

export const SHAPES = ["keychain", "heart", "round", "plate", "frame", "bookmark"] as const;
export type Shape = (typeof SHAPES)[number];

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  base_price_inr: number;
  max_length: number;
  image_url: string | null;
  cover_url: string | null;
  shape: Shape;
  badge: string | null;
  audiences: string[];
  text_zone: Zone;
  image_zone: Zone | null;
  allows_image: boolean;
  active: boolean;
  sort_order: number;
};

export const STATUSES = [
  "new",
  "in_design",
  "approved",
  "printing",
  "shipped",
  "cancelled",
] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  new: "Request received",
  in_design: "Designing your preview",
  approved: "Approved by you",
  printing: "Printing",
  shipped: "Shipped",
  cancelled: "Cancelled",
};

export type DesignConfig = {
  text: string;
  font: FontKey;
  colors: { base: ColorName; text: ColorName };
  imageUrl?: string;
};

export type IdeaConfig = {
  idea: string;
  imageUrl?: string;
  budget?: string;
  neededBy?: string;
};

export function isIdea(config: DesignConfig | IdeaConfig): config is IdeaConfig {
  return "idea" in config;
}

export type CustomRequest = {
  id: string;
  product_id: number | null;
  product_name: string | null;
  customer_name: string;
  phone: string;
  note: string;
  config: DesignConfig | IdeaConfig;
  status: Status;
  created_at: string;
};
