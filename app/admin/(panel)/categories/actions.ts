"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  countProductsIn,
  deleteCategory,
  getCategory,
  getCategoryByName,
  insertCategory,
  moveCategory,
  updateCategory,
} from "@/lib/categories";

const MAX_NAME = 40;
const MAX_TAGLINE = 100;
const MAX_EMOJI_CHARACTERS = 4;
const DEFAULT_EMOJI = "🎁";

type CategoryFields = { name: string; emoji: string; tagline: string };

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function categoryId(formData: FormData): number {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("Bad category id");
  return id;
}

// Returns the cleaned fields, or the error code to show on the page.
function parseFields(formData: FormData): CategoryFields | "name-empty" {
  const name = text(formData, "name").slice(0, MAX_NAME);
  if (!name) return "name-empty";
  const emoji = text(formData, "emoji");
  return {
    name,
    emoji: emoji && [...emoji].length <= MAX_EMOJI_CHARACTERS ? emoji : DEFAULT_EMOJI,
    tagline: text(formData, "tagline").slice(0, MAX_TAGLINE),
  };
}

function refresh() {
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const fields = parseFields(formData);
  if (fields === "name-empty") redirect("/admin/categories?error=name-empty");
  if (await getCategoryByName(fields.name)) redirect("/admin/categories?error=name-taken");
  await insertCategory(fields);
  refresh();
  redirect("/admin/categories?saved=created");
}

export async function updateCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = categoryId(formData);
  const fields = parseFields(formData);
  if (fields === "name-empty") redirect("/admin/categories?error=name-empty");
  const clash = await getCategoryByName(fields.name);
  if (clash && clash.id !== id) redirect("/admin/categories?error=name-taken");
  await updateCategory(id, fields);
  refresh();
  redirect("/admin/categories?saved=updated");
}

export async function moveCategoryAction(formData: FormData) {
  await requireAdmin();
  const direction = formData.get("direction") === "up" ? "up" : "down";
  await moveCategory(categoryId(formData), direction);
  refresh();
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = categoryId(formData);
  const category = await getCategory(id);
  if (category && (await countProductsIn(category.name)) > 0) redirect("/admin/categories?error=in-use");
  await deleteCategory(id);
  refresh();
  redirect("/admin/categories?saved=deleted");
}
