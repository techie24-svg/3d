"use server";

import { redirect } from "next/navigation";
import { getProductById } from "@/lib/products";
import { insertRequest, newRequestId } from "@/lib/requests";
import { isValidPhone, validateConfig, type ConfigInput } from "@/lib/validation";

export type CreateRequestInput = {
  productId: number;
  customerName: string;
  phone: string;
  note: string;
  config: ConfigInput;
};

export async function createRequest(input: CreateRequestInput): Promise<{ error: string }> {
  const name = input.customerName.trim();
  const phone = input.phone.replace(/\s+/g, "");
  const note = input.note.trim().slice(0, 500);

  if (name.length < 2) return { error: "Please enter your name." };
  if (!isValidPhone(phone)) return { error: "Enter a valid 10-digit mobile number." };

  const product = await getProductById(input.productId);
  if (!product || !product.active) return { error: "This product is no longer available." };

  const checked = validateConfig(product, input.config);
  if (!checked.ok) return { error: checked.error };

  const id = newRequestId();
  await insertRequest({
    id,
    productId: product.id,
    customerName: name,
    phone,
    note,
    config: checked.config,
  });

  redirect(`/r/${id}`);
}
