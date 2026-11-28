import Link from "next/link";
import { artColors, pastel } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

type ProductCardProps = {
  product: Product;
  index: number;
  name?: string;
};

export function ProductCard({ product, index, name }: ProductCardProps) {
  const colors = artColors(index);
  const sample = product.max_length > 0 ? (name?.trim() || "Priya").slice(0, product.max_length) : "";
  const href = name?.trim()
    ? `/products/${product.slug}?name=${encodeURIComponent(name.trim())}`
    : `/products/${product.slug}`;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
    >
      <div className={`relative ${product.cover_url ? "aspect-[4/3]" : "aspect-square p-[9%]"} ${pastel(index)}`}>
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            {product.badge}
          </span>
        )}
        {product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.cover_url} alt={product.name} className="h-full w-full object-contain" />
        ) : (
          <div className="h-full w-full transition duration-300 group-hover:scale-105">
            <ProductArt
              shape={product.shape}
              text={sample}
              font="fredoka"
              baseColor={colors.base}
              textColor={colors.text}
              textZone={product.text_zone}
              imageZone={product.image_zone}
            />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink/60">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-display text-lg font-semibold">₹{product.base_price_inr}</span>
          <span className="rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-ink transition group-hover:bg-saffron-dark">
            Personalise
          </span>
        </div>
      </div>
    </Link>
  );
}
