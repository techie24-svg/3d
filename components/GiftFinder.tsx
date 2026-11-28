"use client";

import Link from "next/link";
import { useState } from "react";
import { AUDIENCES } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function GiftFinder({ products }: { products: Product[] }) {
  const [name, setName] = useState("");
  const [who, setWho] = useState<string>(AUDIENCES[0].key);

  const label = AUDIENCES.find((a) => a.key === who)?.label ?? "them";
  const matches = products.filter((p) => p.audiences.length === 0 || p.audiences.includes(who)).slice(0, 4);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Gift ideas {name.trim() ? name.trim() : "they"} will love
          </h2>
          <p className="mt-2 text-ink/60">Type their name and pick who they are. We show their name on every gift.</p>
        </div>
        <Link href="/shop" className="text-sm font-semibold text-rose underline-offset-4 hover:underline">
          See all gifts →
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-3xl bg-cream p-4">
        <input
          value={name}
          maxLength={12}
          onChange={(e) => setName(e.target.value)}
          placeholder="Their name, e.g. Priya"
          className="w-full rounded-full border border-ink/10 bg-white px-5 py-3 outline-none focus:border-saffron sm:w-60"
        />
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => setWho(a.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                who === a.key ? "bg-ink text-white" : "bg-white text-ink/70 hover:bg-saffron/20"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {matches.length === 0 ? (
        <p className="mt-6 text-ink/60">No gifts picked for {label} yet. Browse all gifts or write your idea.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {matches.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} name={name} />
          ))}
        </div>
      )}
    </div>
  );
}
