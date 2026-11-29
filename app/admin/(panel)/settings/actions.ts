"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  MIN_PASSWORD_LENGTH,
  adminToken,
  requireAdmin,
  savePassword,
  verifyPassword,
} from "@/lib/admin";

export async function changePasswordAction(formData: FormData) {
  await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!(await verifyPassword(current))) redirect("/admin/settings?password=wrong");
  if (next.length < MIN_PASSWORD_LENGTH) redirect("/admin/settings?password=short");
  if (next !== confirm) redirect("/admin/settings?password=mismatch");

  await savePassword(next);
  // Changing the password signs out every other session. Keep this one signed in.
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, await adminToken(), ADMIN_COOKIE_OPTIONS);
  redirect("/admin/settings?password=changed");
}
