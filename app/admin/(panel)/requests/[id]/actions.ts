"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { setRequestStatus } from "@/lib/requests";
import { STATUSES, type Status } from "@/lib/types";

function parseStatus(value: string): Status {
  if (!STATUSES.includes(value as Status)) throw new Error("Unknown status");
  return value as Status;
}

async function applyStatus(id: string, value: string) {
  await requireAdmin();
  await setRequestStatus(id, parseStatus(value));
  // The layout shows the number of new requests, so refresh everything under /admin.
  revalidatePath("/admin", "layout");
}

export async function updateStatus(id: string, formData: FormData) {
  await applyStatus(id, String(formData.get("status") ?? ""));
}

// Called from the status dropdown on the requests board.
export async function changeStatus(id: string, status: string) {
  await applyStatus(id, status);
}
