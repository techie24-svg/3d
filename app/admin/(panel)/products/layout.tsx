import { requireAdmin } from "@/lib/admin";
import { listAllProducts } from "@/lib/products";
import { moveProductAction } from "./actions";
import { ProductSidebar } from "./ProductSidebar";

export const dynamic = "force-dynamic";

// Product list on the left, the selected page (editor, new product, or overview) on the right.
export default async function ProductsLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const products = await listAllProducts();

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <ProductSidebar products={products} moveAction={moveProductAction} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
