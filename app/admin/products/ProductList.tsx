"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";

type ProductListProps = {
  products: Product[];
  moveAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
};

export function ProductList({ products, moveAction, deleteAction }: ProductListProps) {
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.slug, p.category, p.shape, p.badge ?? ""].some((field) => field.toLowerCase().includes(q)),
    );
  }, [products, query]);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, slug, category, or shape"
          className="w-full max-w-sm rounded-2xl border border-ink/15 bg-white px-4 py-2.5 text-sm"
        />
        {searching && <p className="text-sm text-ink/60">Clear the search to reorder products.</p>}
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-ink/55">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Max text</th>
              <th className="px-4 py-3 font-medium">Shape</th>
              <th className="px-4 py-3 font-medium">Photo</th>
              <th className="px-4 py-3 font-medium">Live</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-ink/60">
                  No products match “{query.trim()}”.
                </td>
              </tr>
            )}
            {visible.map((p) => {
              const position = products.indexOf(p);
              return (
                <tr key={p.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        type="submit"
                        form={`move-up-${p.id}`}
                        disabled={searching || position === 0}
                        aria-label="Move up"
                        className="rounded-lg bg-ink/5 px-2.5 py-1 disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="submit"
                        form={`move-down-${p.id}`}
                        disabled={searching || position === products.length - 1}
                        aria-label="Move down"
                        className="rounded-lg bg-ink/5 px-2.5 py-1 disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </div>
                    <form id={`move-up-${p.id}`} action={moveAction} className="hidden">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="direction" value="up" />
                    </form>
                    <form id={`move-down-${p.id}`} action={moveAction} className="hidden">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="direction" value="down" />
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold underline">
                      {p.name}
                    </Link>
                    <div className="text-xs text-ink/50">/products/{p.slug}</div>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">₹{p.base_price_inr}</td>
                  <td className="px-4 py-3">{p.max_length}</td>
                  <td className="px-4 py-3">{p.shape}</td>
                  <td className="px-4 py-3">
                    {p.cover_url ? (
                      <img src={p.cover_url} alt="" className="h-10 w-10 rounded-lg object-contain ring-1 ring-ink/10" />
                    ) : (
                      "Drawn art"
                    )}
                  </td>
                  <td className="px-4 py-3">{p.active ? "Yes" : "Hidden"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link href={`/admin/products/new?from=${p.id}`} className="font-semibold text-ink/70 hover:text-ink">
                        Duplicate
                      </Link>
                      <form
                        action={deleteAction}
                        onSubmit={(e) => {
                          if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) e.preventDefault();
                        }}
                      >
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className="font-semibold text-rose hover:underline">
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
