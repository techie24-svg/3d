import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { listAllProducts } from "@/lib/products";
import { errorMessage } from "./messages";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const products = await listAllProducts();
  const notice = errorMessage(error);

  const live = products.filter((p) => p.active).length;
  const categories = new Set(products.map((p) => p.category)).size;
  const stats = [
    { label: "Total products", value: products.length },
    { label: "Live on the website", value: live },
    { label: "Hidden", value: products.length - live },
    { label: "Categories in use", value: categories },
  ];

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">{notice}</p>}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
            <p className="font-display text-3xl font-semibold">{s.value}</p>
            <p className="mt-1 text-sm text-ink/55">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-ink/10">
        <p className="font-display text-2xl font-semibold">Pick a product to edit</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
          Choose a product from the list. Change its name, price, photo or category and watch the live preview update.
          Use the arrows in the list to reorder the shop.
        </p>
        <Link href="/admin/products/new" className="mt-5 inline-block rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-ink">
          + Add a product
        </Link>
      </div>
    </div>
  );
}
