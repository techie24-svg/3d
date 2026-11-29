import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { listCategories } from "@/lib/categories";
import { listProductPhotos } from "@/lib/photos";
import { getProductById } from "@/lib/products";
import { deleteProductAction, updateProductAction } from "../actions";
import { DeleteProductForm } from "../DeleteProductForm";
import { errorMessage } from "../messages";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error, saved } = await searchParams;
  const product = await getProductById(Number(id));
  if (!product) notFound();
  const [library, categories] = await Promise.all([listProductPhotos(), listCategories()]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-display text-2xl font-semibold">{product.name}</h2>
          <p className="text-xs text-ink/50">/products/{product.slug}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="rounded-full bg-ink/5 px-4 py-2 text-sm font-semibold"
          >
            View on site ↗
          </Link>
          <Link href={`/admin/products/new?from=${product.id}`} className="rounded-full bg-ink/5 px-4 py-2 text-sm font-semibold">
            Duplicate
          </Link>
          <DeleteProductForm id={product.id} name={product.name} action={deleteProductAction} />
        </div>
      </div>

      <ProductForm
        // A new key resets the form state when switching between products.
        key={product.id}
        product={product}
        action={updateProductAction.bind(null, product.id)}
        library={library}
        categories={categories}
        submitLabel="Save product"
        error={errorMessage(error)}
        success={saved ? "Saved." : undefined}
      />
    </div>
  );
}
