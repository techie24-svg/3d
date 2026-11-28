import type { ColorName } from "./colors";
import type { FontKey } from "./fonts";

export type Zone = { x: number; y: number; w: number; h: number };

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  base_price_inr: number;
  max_length: number;
  image_url: string | null;
  text_zone: Zone;
  image_zone: Zone | null;
  allows_image: boolean;
  active: boolean;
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
  new: "New",
  in_design: "In design",
  approved: "Approved by customer",
  printing: "Printing",
  shipped: "Shipped",
  cancelled: "Cancelled",
};

export type RequestConfig = {
  text: string;
  font: FontKey;
  colors: { base: ColorName; text: ColorName };
  imageUrl?: string;
};

export type CustomRequest = {
  id: string;
  product_id: number;
  product_name: string;
  customer_name: string;
  phone: string;
  note: string;
  config: RequestConfig;
  status: Status;
  created_at: string;
};
