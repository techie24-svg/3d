import { AUDIENCES } from "@/lib/catalog";
import type { LibraryPhoto } from "@/lib/photos";
import { SHAPES, type Product, type Zone } from "@/lib/types";
import { PhotoField } from "./PhotoField";

const DEFAULT_TEXT_ZONE: Zone = { x: 12, y: 38, w: 76, h: 24 };
const DEFAULT_IMAGE_ZONE: Zone = { x: 24, y: 23, w: 52, h: 44 };

type ProductFormProps = {
  product?: Product;
  action: (formData: FormData) => Promise<void>;
  library: LibraryPhoto[];
  submitLabel: string;
  notice?: string;
};

export function ProductForm({ product, action, library, submitLabel, notice }: ProductFormProps) {
  const textZone = product?.text_zone ?? DEFAULT_TEXT_ZONE;
  const imageZone = product?.image_zone ?? DEFAULT_IMAGE_ZONE;

  return (
    <form action={action} className="mt-8 grid gap-5 rounded-2xl bg-white p-6 ring-1 ring-ink/10 sm:grid-cols-2">
      {notice && <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose sm:col-span-2">{notice}</p>}
      <Input label="Name" name="name" defaultValue={product?.name} required />
      <Input label="URL slug (e.g. name-keychain)" name="slug" defaultValue={product?.slug} required />
      <Input label="Category (groups products on the site)" name="category" defaultValue={product?.category ?? "Gifts"} />
      <Input label="Base price (₹)" name="base_price_inr" type="number" min={0} defaultValue={product?.base_price_inr ?? 0} required />
      <Input label="Max text length (0 = no text)" name="max_length" type="number" min={0} defaultValue={product?.max_length ?? 12} required />
      <Input label="Badge (optional, e.g. Bestseller)" name="badge" defaultValue={product?.badge ?? ""} />

      <label className="block">
        <span className="block text-sm font-semibold">Shape in the preview</span>
        <select
          name="shape"
          defaultValue={product?.shape ?? "keychain"}
          className="mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3"
        >
          {SHAPES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <PhotoField name="cover_url" defaultValue={product?.cover_url ?? ""} library={library} />

      <label className="block sm:col-span-2">
        <span className="block text-sm font-semibold">Description</span>
        <textarea
          name="description"
          rows={2}
          defaultValue={product?.description ?? ""}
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

      <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2">
        <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4" />
        Show on the website
      </label>

      <div className="sm:col-span-2">
        <button type="submit" className="rounded-full bg-ink px-6 py-3 font-semibold text-white">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function Input({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  required?: boolean;
  min?: number;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold">{label}</span>
      <input
        name={name}
        type={type}
        min={min}
        required={required}
        defaultValue={defaultValue}
        className="mt-2 w-full rounded-2xl border border-ink/15 px-4 py-3"
      />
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
