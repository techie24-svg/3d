import { db } from "@/lib/db";
import type { Product, Zone } from "@/lib/types";

export type ProductInput = {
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

export async function listActiveProducts(): Promise<Product[]> {
  const sql = db();
  const rows = await sql`
    select * from products where active = true order by category, name
  `;
  return rows as Product[];
}

export async function listAllProducts(): Promise<Product[]> {
  const sql = db();
  const rows = await sql`select * from products order by category, name`;
  return rows as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const sql = db();
  const rows = await sql`select * from products where slug = ${slug} limit 1`;
  return (rows[0] as Product | undefined) ?? null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const sql = db();
  const rows = await sql`select * from products where id = ${id} limit 1`;
  return (rows[0] as Product | undefined) ?? null;
}

export async function insertProduct(input: ProductInput): Promise<void> {
  const sql = db();
  await sql`
    insert into products (slug, name, category, description, base_price_inr, max_length,
                          image_url, text_zone, image_zone, allows_image, active)
    values (${input.slug}, ${input.name}, ${input.category}, ${input.description},
            ${input.base_price_inr}, ${input.max_length}, ${input.image_url},
            ${JSON.stringify(input.text_zone)}::jsonb,
            ${input.image_zone ? JSON.stringify(input.image_zone) : null}::jsonb,
            ${input.allows_image}, ${input.active})
  `;
}

export async function updateProduct(id: number, input: ProductInput): Promise<void> {
  const sql = db();
  await sql`
    update products set
      slug = ${input.slug}, name = ${input.name}, category = ${input.category},
      description = ${input.description}, base_price_inr = ${input.base_price_inr},
      max_length = ${input.max_length}, image_url = ${input.image_url},
      text_zone = ${JSON.stringify(input.text_zone)}::jsonb,
      image_zone = ${input.image_zone ? JSON.stringify(input.image_zone) : null}::jsonb,
      allows_image = ${input.allows_image}, active = ${input.active}
    where id = ${id}
  `;
}
