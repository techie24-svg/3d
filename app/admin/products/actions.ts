"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { AUDIENCE_KEYS } from "@/lib/catalog";
import { insertProduct, updateProduct, type ProductInput } from "@/lib/products";
import { SHAPES, type Shape, type Zone } from "@/lib/types";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function number(formData: FormData, key: string): number {
  const value = Number(formData.get(key));
  if (!Number.isFinite(value)) throw new Error(`"${key}" must be a number`);
  return value;
}

function zone(formData: FormData, prefix: string): Zone {
  const z = {
    x: number(formData, `${prefix}_x`),
    y: number(formData, `${prefix}_y`),
    w: number(formData, `${prefix}_w`),
    h: number(formData, `${prefix}_h`),
  };
  for (const v of Object.values(z)) {
    if (v < 0 || v > 100) throw new Error("Zone values must be between 0 and 100");
  }
  return z;
}

function parseProduct(formData: FormData): ProductInput {
  const slug = text(formData, "slug");
  const name = text(formData, "name");
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Slug can only use lowercase letters, numbers, and dashes");
  if (!name) throw new Error("Name is required");

  const shape = text(formData, "shape");
  if (!SHAPES.includes(shape as Shape)) throw new Error("Pick a shape from the list");

  const audiences = Array.from(formData.getAll("audiences")).map(String).filter((a) => AUDIENCE_KEYS.includes(a));

  const allowsImage = formData.get("allows_image") === "on";

  return {
    slug,
    name,
    category: text(formData, "category") || "Gifts",
    description: text(formData, "description"),
    base_price_inr: Math.max(0, Math.round(number(formData, "base_price_inr"))),
    max_length: Math.max(0, Math.round(number(formData, "max_length"))),
    shape: shape as Shape,
    badge: text(formData, "badge") || null,
    audiences,
    cover_url: text(formData, "cover_url") || null,
    text_zone: zone(formData, "text"),
    image_zone: allowsImage ? zone(formData, "image") : null,
    allows_image: allowsImage,
    active: formData.get("active") === "on",
  };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  await insertProduct(parseProduct(formData));
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProductAction(id: number, formData: FormData) {
  await requireAdmin();
  await updateProduct(id, parseProduct(formData));
  revalidatePath("/");
  revalidatePath(`/admin/products/${id}`);
  redirect("/admin/products");
}
