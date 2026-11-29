import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listProductPhotos } from "@/lib/photos";
import { getProductById } from "@/lib/products";
import type { Product } from "@/lib/types";
import { createProductAction } from "../actions";
import { errorMessage } from "../messages";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

// Duplicating starts from an existing product's values, but the copy is hidden until it gets a new slug and is shown.
export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  await requireAdmin();
  const { from, error } = await searchParams;
  const source = from ? await getProductById(Number(from)) : null;
  const copy: Product | undefined = source
    ? { ...source, slug: `${source.slug}-copy`, name: `${source.name} (copy)`, active: false }
    : undefined;
  const library = await listProductPhotos();

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <AdminNav />
      <h1 className="text-2xl font-bold">{copy ? `Duplicate of ${source?.name}` : "New product"}</h1>
      <ProductForm
        product={copy}
        action={createProductAction}
        library={library}
        submitLabel={copy ? "Create copy" : "Create product"}
        notice={errorMessage(error)}
      />
    </div>
  );
}
