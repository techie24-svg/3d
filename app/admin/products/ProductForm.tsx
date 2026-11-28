import type { Product, Zone } from "@/lib/types";

const DEFAULT_TEXT_ZONE: Zone = { x: 10, y: 35, w: 80, h: 30 };
const DEFAULT_IMAGE_ZONE: Zone = { x: 20, y: 8, w: 60, h: 50 };

type ProductFormProps = {
  product?: Product;
  action: (formData: FormData) => Promise<void>;
};

export function ProductForm({ product, action }: ProductFormProps) {
  const textZone = product?.text_zone ?? DEFAULT_TEXT_ZONE;
  const imageZone = product?.image_zone ?? DEFAULT_IMAGE_ZONE;

  return (
    <form action={action} className="mt-8 grid gap-5 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:grid-cols-2">
      <Input label="Name" name="name" defaultValue={product?.name} required />
      <Input label="URL slug (e.g. name-keychain)" name="slug" defaultValue={product?.slug} required />
      <Input label="Category (shown as a heading)" name="category" defaultValue={product?.category ?? "Gifts"} />
      <Input label="Base price (₹)" name="base_price_inr" type="number" min={0} defaultValue={product?.base_price_inr ?? 0} required />
      <Input label="Max text length" name="max_length" type="number" min={0} defaultValue={product?.max_length ?? 12} required />
      <Input label="Product photo URL (optional)" name="image_url" defaultValue={product?.image_url ?? ""} />

      <label className="sm:col-span-2 block">
        <span className="block text-sm font-semibold">Description</span>
        <textarea
          name="description"
          rows={2}
          defaultValue={product?.description ?? ""}
          className="mt-2 w-full rounded-2xl border border-black/15 px-4 py-3"
        />
      </label>

      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-semibold">Text area on the product (% of the preview box)</legend>
        <ZoneInputs prefix="text" zone={textZone} />
      </fieldset>

      <div className="sm:col-span-2 space-y-4 rounded-2xl bg-black/[0.03] p-4">
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" name="allows_image" defaultChecked={product?.allows_image ?? false} className="h-4 w-4" />
          Customer can upload a photo
        </label>
        <fieldset>
          <legend className="text-sm text-black/60">Photo area (% of the preview box)</legend>
          <ZoneInputs prefix="image" zone={imageZone} />
        </fieldset>
      </div>

      <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2">
        <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4" />
        Show on the website
      </label>

      <div className="sm:col-span-2">
        <button type="submit" className="rounded-full bg-black px-6 py-3 font-semibold text-white">
          {product ? "Save product" : "Create product"}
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
        className="mt-2 w-full rounded-2xl border border-black/15 px-4 py-3"
      />
    </label>
  );
}

function ZoneInputs({ prefix, zone }: { prefix: string; zone: Zone }) {
  const fields: Array<keyof Zone> = ["x", "y", "w", "h"];
  return (
    <div className="mt-2 grid grid-cols-4 gap-3">
      {fields.map((f) => (
        <label key={f} className="text-xs uppercase text-black/50">
          {f}
          <input
            name={`${prefix}_${f}`}
            type="number"
            min={0}
            max={100}
            defaultValue={zone[f]}
            className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-sm text-black normal-case"
          />
        </label>
      ))}
    </div>
  );
}
