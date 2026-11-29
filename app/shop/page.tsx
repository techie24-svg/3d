import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { listCategories, shopperCategories } from "@/lib/categories";
import { AUDIENCES, AUDIENCE_KEYS } from "@/lib/catalog";
import { listActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

type ShopSearchParams = { q?: string; category?: string; min?: string; max?: string; for?: string };

function toNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopSearchParams> }) {
  const params = await searchParams;
  const [all, categoryRows] = await Promise.all([listActiveProducts(), listCategories()]);

  const q = params.q?.trim().toLowerCase() ?? "";
  const min = toNumber(params.min);
  const max = toNumber(params.max);
  const who = AUDIENCE_KEYS.includes(params.for ?? "") ? params.for : undefined;
  const categories = shopperCategories(categoryRows, all).map((c) => c.name);

  const products = all.filter((p) => {
    if (params.category && p.category !== params.category) return false;
    if (min !== undefined && p.base_price_inr < min) return false;
    if (max !== undefined && p.base_price_inr > max) return false;
    // Products with no audience suit everyone, the same rule the homepage gift finder uses.
    if (who && p.audiences.length > 0 && !p.audiences.includes(who)) return false;
    if (q && !`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const title = params.category ?? (q ? `Results for “${params.q}”` : "All gifts");
  const tagline = params.category ? categoryRows.find((c) => c.name === params.category)?.tagline : "";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="text-sm text-ink/50">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>{" "}
        / <span className="text-ink">Shop</span>
      </nav>
      <h1 className="mt-3 font-display text-4xl font-semibold">{title}</h1>
      {tagline && <p className="mt-2 text-ink/60">{tagline}</p>}

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
        <Chip href="/shop" active={!params.category && !q && min === undefined && max === undefined && !who}>
          All
        </Chip>
        {categories.map((c) => (
          <Chip key={c} href={`/shop?category=${encodeURIComponent(c)}`} active={params.category === c}>
            {c}
          </Chip>
        ))}
        <span className="mx-1 w-px shrink-0 bg-ink/10" />
        <Chip href="/shop?max=199" active={max === 199 && min === undefined}>
          Under ₹199
        </Chip>
        <Chip href="/shop?min=200&max=499" active={min === 200 && max === 499}>
          ₹200 – ₹499
        </Chip>
        <Chip href="/shop?min=500" active={min === 500 && max === undefined}>
          ₹500+
        </Chip>
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2">
        <span className="shrink-0 self-center pr-1 text-sm font-semibold text-ink/50">For</span>
        {AUDIENCES.map((a) => (
          <Chip key={a.key} href={`/shop?for=${a.key}`} active={who === a.key}>
            {a.label}
          </Chip>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-cream p-10 text-center">
          <p className="font-display text-2xl font-semibold">Nothing matched that search.</p>
          <p className="mt-2 text-ink/65">Tell us what you have in mind and we will make it for you.</p>
          <Link href="/idea" className="mt-5 inline-block rounded-full bg-saffron px-6 py-3 font-semibold text-ink">
            Write your idea
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-ink text-white" : "bg-ink/5 text-ink/75 hover:bg-saffron/25"
      }`}
    >
      {children}
    </Link>
  );
}
