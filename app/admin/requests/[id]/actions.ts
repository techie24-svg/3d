"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { setRequestStatus } from "@/lib/requests";
import { STATUSES, type Status } from "@/lib/types";

export async function updateStatus(id: string, formData: FormData) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "");
  if (!STATUSES.includes(status as Status)) throw new Error("Unknown status");

  await setRequestStatus(id, status as Status);
  revalidatePath(`/admin/requests/${id}`);
  revalidatePath("/admin");
}
