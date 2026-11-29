import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { listAllProducts } from "@/lib/products";
import { deleteProductAction, moveProductAction } from "./actions";
import { errorMessage } from "./messages";
import { ProductList } from "./ProductList";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const products = await listAllProducts();
  const notice = errorMessage(error);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <AdminNav />
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">Products</h1>
        <Link href="/admin/products/new" className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white">
          New product
        </Link>
      </div>

      {notice && <p className="mt-6 rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">{notice}</p>}

      <ProductList products={products} moveAction={moveProductAction} deleteAction={deleteProductAction} />
    </div>
  );
}
