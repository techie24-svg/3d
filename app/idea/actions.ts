"use server";

import { redirect } from "next/navigation";
import { insertRequest, newRequestId } from "@/lib/requests";
import { isBlobUrl, isValidPhone } from "@/lib/validation";

export type CreateIdeaInput = {
  customerName: string;
  phone: string;
  idea: string;
  budget: string;
  neededBy: string;
  imageUrl?: string;
};

const BUDGETS = ["Under ₹300", "₹300 – ₹999", "₹1,000 and above", "Not sure yet"];

export async function createIdeaRequest(input: CreateIdeaInput): Promise<{ error: string }> {
  const name = input.customerName.trim();
  const phone = input.phone.replace(/\s+/g, "");
  const idea = input.idea.trim();

  if (name.length < 2) return { error: "Please enter your name." };
  if (!isValidPhone(phone)) return { error: "Enter a valid 10-digit mobile number." };
  if (idea.length < 10) return { error: "Tell us a little more about what you want made." };
  if (idea.length > 1500) return { error: "Please keep your idea under 1500 characters." };
  if (input.imageUrl && !isBlobUrl(input.imageUrl)) return { error: "That image could not be used." };

  const budget = BUDGETS.includes(input.budget) ? input.budget : undefined;
  const neededBy = /^\d{4}-\d{2}-\d{2}$/.test(input.neededBy) ? input.neededBy : undefined;

  const id = newRequestId();
  await insertRequest({
    id,
    productId: null,
    customerName: name,
    phone,
    note: "",
    config: { idea, imageUrl: input.imageUrl, budget, neededBy },
  });

  redirect(`/r/${id}`);
}
