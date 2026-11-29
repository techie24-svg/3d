import { notFound } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listProductPhotos } from "@/lib/photos";
import { getProductById } from "@/lib/products";
import { updateProductAction } from "../actions";
import { errorMessage } from "../messages";
import { ProductForm } from "../ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const product = await getProductById(Number(id));
  if (!product) notFound();
  const library = await listProductPhotos();

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <AdminNav />
      <h1 className="text-2xl font-bold">Edit {product.name}</h1>
      <ProductForm
        product={product}
        action={updateProductAction.bind(null, product.id)}
        library={library}
        submitLabel="Save product"
        notice={errorMessage(error)}
      />
    </div>
  );
}
