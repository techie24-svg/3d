import { db } from "@/lib/db";
import type { Product, Shape, Zone } from "@/lib/types";

export type ProductInput = {
  slug: string;
  name: string;
  category: string;
  description: string;
  base_price_inr: number;
  max_length: number;
  shape: Shape;
  badge: string | null;
  audiences: string[];
  cover_url: string | null;
  text_zone: Zone;
  image_zone: Zone | null;
  allows_image: boolean;
  active: boolean;
};

// Audience keys are validated to [a-z] before they reach this function.
function textArrayLiteral(items: string[]): string {
  return `{${items.join(",")}}`;
}

export async function listActiveProducts(): Promise<Product[]> {
  const sql = db();
  const rows = await sql`
    select * from products where active = true order by sort_order, id
  `;
  return rows as Product[];
}

export async function listAllProducts(): Promise<Product[]> {
  const sql = db();
  const rows = await sql`select * from products order by sort_order, id`;
  return rows as Product[];
}

export async function countProducts(): Promise<number> {
  const sql = db();
  const rows = await sql`select count(*)::int as n from products`;
  return Number(rows[0]?.n ?? 0);
}

export async function productNamesUsingPhoto(url: string): Promise<string[]> {
  const sql = db();
  const rows = await sql`select name from products where cover_url = ${url}`;
  return rows.map((r) => String(r.name));
}

export async function countRequestsFor(id: number): Promise<number> {
  const sql = db();
  const rows = await sql`select count(*)::int as n from requests where product_id = ${id}`;
  return Number(rows[0]?.n ?? 0);
}

export async function deleteProduct(id: number): Promise<void> {
  const sql = db();
  await sql`delete from products where id = ${id}`;
}

// Swaps the product with its neighbour in the list. Renumbers every row so the order stays unique.
export async function moveProduct(id: number, direction: "up" | "down"): Promise<void> {
  const ordered = await listAllProducts();
  const index = ordered.findIndex((p) => p.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= ordered.length) return;

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  const sql = db();
  for (const [position, product] of ordered.entries()) {
    await sql`update products set sort_order = ${position} where id = ${product.id}`;
  }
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

export async function insertProduct(input: ProductInput): Promise<number> {
  const sql = db();
  const rows = await sql`
    insert into products (slug, name, category, description, base_price_inr, max_length,
                          shape, badge, audiences, cover_url,
                          text_zone, image_zone, allows_image, active, sort_order)
    values (${input.slug}, ${input.name}, ${input.category}, ${input.description},
            ${input.base_price_inr}, ${input.max_length},
            ${input.shape}, ${input.badge}, ${textArrayLiteral(input.audiences)}::text[], ${input.cover_url},
            ${JSON.stringify(input.text_zone)}::jsonb,
            ${input.image_zone ? JSON.stringify(input.image_zone) : null}::jsonb,
            ${input.allows_image}, ${input.active},
            (select coalesce(max(sort_order), 0) + 1 from products))
    returning id
  `;
  return Number(rows[0].id);
}

export async function updateProduct(id: number, input: ProductInput): Promise<void> {
  const sql = db();
  await sql`
    update products set
      slug = ${input.slug}, name = ${input.name}, category = ${input.category},
      description = ${input.description}, base_price_inr = ${input.base_price_inr},
      max_length = ${input.max_length}, shape = ${input.shape}, badge = ${input.badge},
      audiences = ${textArrayLiteral(input.audiences)}::text[], cover_url = ${input.cover_url},
      text_zone = ${JSON.stringify(input.text_zone)}::jsonb,
      image_zone = ${input.image_zone ? JSON.stringify(input.image_zone) : null}::jsonb,
      allows_image = ${input.allows_image}, active = ${input.active}
    where id = ${id}
  `;
}
