import { requireAdmin } from "@/lib/admin";
import { listCategories } from "@/lib/categories";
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
  const [library, categories] = await Promise.all([listProductPhotos(), listCategories()]);

  return (
    <div>
      <h2 className="mb-4 font-display text-2xl font-semibold">
        {source ? `Duplicate of ${source.name}` : "New product"}
      </h2>
      <ProductForm
        // A new key resets the form state when switching between "new" and "duplicate".
        key={source?.id ?? "new"}
        product={copy}
        action={createProductAction}
        library={library}
        categories={categories}
        submitLabel={copy ? "Create copy" : "Create product"}
        error={errorMessage(error)}
      />
    </div>
  );
}
