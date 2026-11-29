"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";

type ProductSidebarProps = {
  products: Product[];
  moveAction: (formData: FormData) => Promise<void>;
};

type StatusFilter = "all" | "live" | "hidden";

export function ProductSidebar({ products, moveAction }: ProductSidebarProps) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const filtering = query.trim() !== "" || status !== "all" || category !== null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (status === "live" && !p.active) return false;
      if (status === "hidden" && p.active) return false;
      if (category !== null && p.category !== category) return false;
      if (!q) return true;
      return [p.name, p.slug, p.category, p.shape, p.badge ?? ""].some((field) => field.toLowerCase().includes(q));
    });
  }, [products, query, status, category]);

  return (
    <aside className="flex flex-col rounded-2xl bg-white ring-1 ring-ink/10 lg:sticky lg:top-6 lg:max-h-[calc(100vh-8rem)] lg:self-start">
      <div className="space-y-3 border-b border-ink/10 p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products"
          className="w-full rounded-xl border border-ink/15 px-3 py-2 text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          <Chip active={status === "all"} onClick={() => setStatus("all")}>
            All
          </Chip>
          <Chip active={status === "live"} onClick={() => setStatus("live")}>
            Live
          </Chip>
          <Chip active={status === "hidden"} onClick={() => setStatus("hidden")}>
            Hidden
          </Chip>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
                {c}
              </Chip>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-ink/50">
            Showing {visible.length} of {products.length}
          </span>
          <Link href="/admin/products/new" className="rounded-full bg-saffron px-3 py-1.5 text-xs font-semibold text-ink">
            + Add product
          </Link>
        </div>
        {filtering && <p className="text-xs text-ink/45">Clear the filters to reorder products.</p>}
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 && <li className="p-6 text-center text-sm text-ink/55">No products match.</li>}
        {visible.map((p) => {
          const position = products.indexOf(p);
          const selected = pathname === `/admin/products/${p.id}`;
          return (
            <li key={p.id} className={`flex items-center gap-2 border-b border-ink/5 last:border-0 ${selected ? "bg-saffron/15" : ""}`}>
              <Link href={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink/5">
                  {p.cover_url ? (
                    <img src={p.cover_url} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <span className="text-xs text-ink/40">Art</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{p.name}</span>
                  <span className="block truncate text-xs text-ink/50">
                    ₹{p.base_price_inr} · {p.category}
                  </span>
                </span>
                {!p.active && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-semibold text-ink/55">Hidden</span>}
              </Link>
              <div className="flex flex-col pr-3">
                <form action={moveAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={filtering || position === 0}
                    aria-label={`Move ${p.name} up`}
                    className="rounded px-1.5 text-xs leading-5 hover:bg-ink/10 disabled:opacity-25"
                  >
                    ↑
                  </button>
                </form>
                <form action={moveAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={filtering || position === products.length - 1}
                    aria-label={`Move ${p.name} down`}
                    className="rounded px-1.5 text-xs leading-5 hover:bg-ink/10 disabled:opacity-25"
                  >
                    ↓
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
        active ? "bg-ink text-white" : "bg-ink/5 text-ink/65 hover:bg-saffron/25"
      }`}
    >
      {children}
    </button>
  );
}
