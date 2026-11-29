import { cache } from "react";
import { categoryEmoji } from "@/lib/catalog";
import { db } from "@/lib/db";
import type { Product } from "@/lib/types";

export type Category = {
  id: number;
  name: string;
  emoji: string;
  tagline: string;
  sort_order: number;
};

export async function listCategories(): Promise<Category[]> {
  const sql = db();
  const rows = await sql`select * from categories order by sort_order, id`;
  return rows as Category[];
}

// Categories that have at least one live product. Used for the header and footer links.
export const listShopCategories = cache(async (): Promise<Category[]> => {
  const sql = db();
  const rows = await sql`
    select c.* from categories c
    where exists (select 1 from products p where p.category = c.name and p.active = true)
    order by c.sort_order, c.id
  `;
  return rows as Category[];
});

export async function insertCategory(input: { name: string; emoji: string; tagline: string }): Promise<void> {
  const sql = db();
  await sql`
    insert into categories (name, emoji, tagline, sort_order)
    values (${input.name}, ${input.emoji}, ${input.tagline},
            (select coalesce(max(sort_order), 0) + 1 from categories))
  `;
}

// Renaming also renames the category on every product, in one statement, so they never disagree.
export async function updateCategory(
  id: number,
  input: { name: string; emoji: string; tagline: string },
): Promise<void> {
  const sql = db();
  await sql`
    with old as (select name from categories where id = ${id}),
         upd as (
           update categories set name = ${input.name}, emoji = ${input.emoji}, tagline = ${input.tagline}
           where id = ${id} returning id
         )
    update products set category = ${input.name} where category = (select name from old)
  `;
}

export async function productCountsByCategory(): Promise<Record<string, number>> {
  const sql = db();
  const rows = await sql`select category, count(*)::int as n from products group by category`;
  return Object.fromEntries(rows.map((r) => [String(r.category), Number(r.n)]));
}

export async function countProductsIn(name: string): Promise<number> {
  const sql = db();
  const rows = await sql`select count(*)::int as n from products where category = ${name}`;
  return Number(rows[0]?.n ?? 0);
}

export async function getCategory(id: number): Promise<Category | null> {
  const sql = db();
  const rows = await sql`select * from categories where id = ${id} limit 1`;
  return (rows[0] as Category | undefined) ?? null;
}

export async function getCategoryByName(name: string): Promise<Category | null> {
  const sql = db();
  const rows = await sql`select * from categories where name = ${name} limit 1`;
  return (rows[0] as Category | undefined) ?? null;
}

export async function deleteCategory(id: number): Promise<void> {
  const sql = db();
  await sql`delete from categories where id = ${id}`;
}

// Swaps with the neighbour, then renumbers every row so the order stays unique.
export async function moveCategory(id: number, direction: "up" | "down"): Promise<void> {
  const ordered = await listCategories();
  const index = ordered.findIndex((c) => c.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= ordered.length) return;

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  const sql = db();
  for (const [position, category] of ordered.entries()) {
    await sql`update categories set sort_order = ${position} where id = ${category.id}`;
  }
}

export type CategoryChip = { name: string; emoji: string };

// Categories shown to shoppers: the saved order first, then any a product uses that has no row yet.
export function shopperCategories(categories: Category[], products: Product[]): CategoryChip[] {
  const used = new Set(products.map((p) => p.category));
  const known = new Set(categories.map((c) => c.name));
  const listed = categories.filter((c) => used.has(c.name)).map((c) => ({ name: c.name, emoji: c.emoji }));
  const extra = [...used].filter((name) => !known.has(name)).map((name) => ({ name, emoji: categoryEmoji(name) }));
  return [...listed, ...extra];
}
