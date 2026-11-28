import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getProductBySlug, listActiveProducts } from "@/lib/products";
import { Configurator } from "./configurator";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ name?: string }>;
}) {
  const { slug } = await params;
  const { name } = await searchParams;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();

  const all = await listActiveProducts();
  const related = all.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  const initialText = (name ?? "").slice(0, product.max_length);

  return (
    <div>
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <nav className="text-sm text-ink/50">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>{" "}
          /{" "}
          <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-ink">
            {product.category}
          </Link>{" "}
          / <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <Configurator product={product} initialText={initialText} />

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pt-16">
          <h2 className="font-display text-3xl font-semibold">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i + 2} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
