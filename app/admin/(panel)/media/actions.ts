"use server";

import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isDeletableProductPhoto } from "@/lib/photos";
import { productNamesUsingPhoto } from "@/lib/products";

export async function deleteMediaAction(formData: FormData) {
  await requireAdmin();
  const url = String(formData.get("url") ?? "");
  if (!isDeletableProductPhoto(url)) redirect("/admin/media?error=protected");

  const users = await productNamesUsingPhoto(url);
  if (users.length > 0) redirect(`/admin/media?error=in-use&product=${encodeURIComponent(users[0])}`);

  await del(url);
  revalidatePath("/admin/media");
  redirect("/admin/media?deleted=1");
}
