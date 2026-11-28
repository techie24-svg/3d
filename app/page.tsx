import Link from "next/link";
import { listActiveProducts } from "@/lib/products";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

function groupByCategory(products: Product[]): Map<string, Product[]> {
  const groups = new Map<string, Product[]>();
  for (const product of products) {
    const list = groups.get(product.category) ?? [];
    list.push(product);
    groups.set(product.category, list);
  }
  return groups;
}

export default async function HomePage() {
  const products = await listActiveProducts();
  const groups = groupByCategory(products);

  return (
    <div>
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#b5542d]">Personalised 3D prints</p>
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Make it theirs. Pick the font, the colors, and the name.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-black/65">
          Design a gift in a few taps and see how it will look before you order.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        {products.length === 0 && (
          <p className="text-center text-black/60">No gifts are available yet. Check back soon.</p>
        )}

        {[...groups.entries()].map(([category, items]) => (
          <div key={category} className="mb-12">
            <h2 className="mb-5 text-2xl font-bold">{category}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[#f3ece4] text-6xl">
                    {product.allows_image ? "🖼️" : "🔤"}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold group-hover:text-[#b5542d]">{product.name}</h3>
                  <p className="mt-1 text-sm text-black/60">{product.description}</p>
                  <p className="mt-3 font-semibold">From ₹{product.base_price_inr}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
