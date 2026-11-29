"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { AUDIENCES } from "@/lib/catalog";
import type { Category } from "@/lib/categories";
import type { LibraryPhoto } from "@/lib/photos";
import { SHAPES, type Product, type Shape, type Zone } from "@/lib/types";
import { PhotoField } from "./PhotoField";

const DEFAULT_TEXT_ZONE: Zone = { x: 12, y: 38, w: 76, h: 24 };
const DEFAULT_IMAGE_ZONE: Zone = { x: 24, y: 23, w: 52, h: 44 };

type ProductFormProps = {
  product?: Product;
  action: (formData: FormData) => Promise<void>;
  library: LibraryPhoto[];
  categories: Category[];
  submitLabel: string;
  error?: string;
  success?: string;
};

export function ProductForm({ product, action, library, categories, submitLabel, error, success }: ProductFormProps) {
  const textZone = product?.text_zone ?? DEFAULT_TEXT_ZONE;
  const imageZone = product?.image_zone ?? DEFAULT_IMAGE_ZONE;

  // These fields feed the live preview, so they are tracked here. Everything else is read on submit.
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? categories[0]?.name ?? "Gifts");
  const [price, setPrice] = useState(String(product?.base_price_inr ?? 0));
  const [maxLength, setMaxLength] = useState(String(product?.max_length ?? 12));
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [shape, setShape] = useState<Shape>(product?.shape ?? "keychain");
  const [description, setDescription] = useState(product?.description ?? "");
  const [cover, setCover] = useState(product?.cover_url ?? "");
  const [active, setActive] = useState(product?.active ?? true);

  const categoryNames = categories.map((c) => c.name);
  if (!categoryNames.includes(category)) categoryNames.push(category);

  const preview: Product = {
    id: product?.id ?? 0,
    slug: product?.slug ?? "preview",
    name: name.trim() || "Product name",
    category,
    description: description.trim() || "A short description appears here.",
    base_price_inr: Math.max(0, Number(price) || 0),
    max_length: Math.max(0, Number(maxLength) || 0),
    image_url: product?.image_url ?? null,
    cover_url: cover || null,
    shape,
    badge: badge.trim() || null,
    audiences: product?.audiences ?? [],
    text_zone: textZone,
    image_zone: product?.image_zone ?? null,
    allows_image: product?.allows_image ?? false,
    active,
    sort_order: product?.sort_order ?? 0,
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form action={action} className="grid gap-5 rounded-2xl bg-white p-6 ring-1 ring-ink/10 sm:grid-cols-2">
        {error && <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose sm:col-span-2">{error}</p>}
        {success && <p className="rounded-2xl bg-seafoam px-4 py-3 text-sm font-semibold text-mint sm:col-span-2">{success}</p>}

        <label className="flex items-center gap-3 rounded-2xl bg-ink/[0.03] px-4 py-3 text-sm font-semibold sm:col-span-2">
          <input
            type="checkbox"
            name="active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4"
          />
          {active ? "Live: shown on the website" : "Hidden: customers cannot see this product"}
        </label>

        <Field label="Name">
          <input
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </Field>
        <Field label="URL slug (e.g. name-keychain)">
          <input
            name="slug"
            required
            defaultValue={product?.slug}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </Field>

        <Field label="Category">
          <select
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3"
          >
            {categoryNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <Link href="/admin/categories" className="mt-1 inline-block text-xs text-ink/50 underline">
            Manage categories
          </Link>
        </Field>
        <Field label="Base price (₹)">
          <input
            name="base_price_inr"
            type="number"
            min={0}
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </Field>
        <Field label="Max text length (0 = no text)">
          <input
            name="max_length"
            type="number"
            min={0}
            required
            value={maxLength}
            onChange={(e) => setMaxLength(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </Field>
        <Field label="Badge (optional, e.g. Bestseller)">
          <input
            name="badge"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </Field>

        <Field label="Shape in the preview">
          <select
            name="shape"
            value={shape}
            onChange={(e) => setShape(e.target.value as Shape)}
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3"
          >
            {SHAPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>

        <input type="hidden" name="cover_url" value={cover} />
        <PhotoField value={cover} onChange={setCover} library={library} />

        <label className="block sm:col-span-2">
          <span className="block text-sm font-semibold">Description</span>
          <textarea
            name="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
          />
        </label>

        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">Who is it for? (used by the gift finder; none = everyone)</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {AUDIENCES.map((a) => (
              <label key={a.key} className="flex items-center gap-2 rounded-full bg-ink/5 px-3 py-1.5 text-sm">
                <input
                  type="checkbox"
                  name="audiences"
                  value={a.key}
                  defaultChecked={product?.audiences.includes(a.key) ?? false}
                />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">Text area on the product (units of a 100 x 100 box)</legend>
          <ZoneInputs prefix="text" zone={textZone} />
        </fieldset>

        <div className="space-y-4 rounded-2xl bg-ink/[0.03] p-4 sm:col-span-2">
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" name="allows_image" defaultChecked={product?.allows_image ?? false} className="h-4 w-4" />
            Customer can upload a photo
          </label>
          <fieldset>
            <legend className="text-sm text-ink/60">Photo area (units of a 100 x 100 box)</legend>
            <ZoneInputs prefix="image" zone={imageZone} />
          </fieldset>
        </div>

        <div className="sm:col-span-2">
          <button type="submit" className="rounded-full bg-ink px-6 py-3 font-semibold text-white">
            {submitLabel}
          </button>
        </div>
      </form>

      <aside className="xl:sticky xl:top-6 xl:self-start">
        <h2 className="text-sm font-semibold text-ink/60">Live preview: how the card looks to shoppers</h2>
        <div className="pointer-events-none mt-3" aria-hidden>
          {!active && (
            <p className="mb-3 rounded-xl bg-rose px-3 py-2 text-center text-xs font-semibold text-white">
              Hidden from customers
            </p>
          )}
          <ProductCard product={preview} index={0} />
        </div>
        <p className="mt-3 text-xs text-ink/45">Changes show here as you type. Click Save to publish them.</p>
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

function ZoneInputs({ prefix, zone }: { prefix: string; zone: Zone }) {
  const fields: Array<keyof Zone> = ["x", "y", "w", "h"];
  return (
    <div className="mt-2 grid grid-cols-4 gap-3">
      {fields.map((f) => (
        <label key={f} className="text-xs uppercase text-ink/50">
          {f}
          <input
            name={`${prefix}_${f}`}
            type="number"
            min={0}
            max={100}
            defaultValue={zone[f]}
            className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-sm normal-case text-ink"
          />
        </label>
      ))}
    </div>
  );
}
