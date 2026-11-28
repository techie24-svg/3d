import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { createProductAction } from "../actions";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <AdminNav />
      <h1 className="text-2xl font-bold">New product</h1>
      <ProductForm action={createProductAction} />
    </div>
  );
}
