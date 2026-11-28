"use client";

import dynamic from "next/dynamic";
import { useState, useTransition } from "react";
import { createRequest } from "./actions";
import { Preview } from "@/components/Preview";
import { COLORS, type ColorName } from "@/lib/colors";
import { FONTS, FONTS_3D, type FontKey } from "@/lib/fonts";
import type { Product } from "@/lib/types";

// three.js is large, so it only loads for products that have a 3D preview.
const BookmarkPreview = dynamic(() => import("@/components/BookmarkPreview").then((m) => m.BookmarkPreview), {
  ssr: false,
  loading: () => <div className="aspect-square w-full rounded-[2rem] bg-[#eef0f3]" />,
});

type ConfiguratorProps = { product: Product; initialText: string };

export function Configurator({ product, initialText }: ConfiguratorProps) {
  const has3d = product.shape === "bookmark";
  const fonts = has3d ? FONTS.filter((f) => FONTS_3D.includes(f.key)) : FONTS;
  const [text, setText] = useState(initialText);
  const [font, setFont] = useState<FontKey>("fredoka");
  const [baseColor, setBaseColor] = useState<ColorName>("pink");
  const [textColor, setTextColor] = useState<ColorName>("white");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [view, setView] = useState<"3d" | "photo">(has3d && initialText ? "3d" : "photo");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const canUseText = product.max_length > 0;
  // Any change the customer makes switches the left panel to their own 3D preview.
  const show3d = () => {
    if (has3d) setView("3d");
  };
  let stepNumber = 0;
  const nextStep = () => ++stepNumber;

  async function uploadImage(file: File) {
    setUploading(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    setUploading(false);
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setError(data.error ?? "Upload failed. Try again.");
      return;
    }
    setImageUrl(data.url);
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await createRequest({
        productId: product.id,
        customerName,
        phone,
        note,
        config: { text, font, colors: { base: baseColor, text: textColor }, imageUrl },
      });
      // On success the action redirects to the tracking page.
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-8 pb-28 lg:grid-cols-[1.05fr_1fr] lg:pb-8">
      {/* Preview */}
      <div className="lg:sticky lg:top-40 lg:self-start">
        {has3d && view === "3d" ? (
          <BookmarkPreview text={text.trim()} font={font} baseColor={baseColor} textColor={textColor} />
        ) : product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.cover_url} alt={product.name} className="aspect-square w-full rounded-[2rem] bg-butter object-contain" />
        ) : (
          <Preview
            product={product}
            text={canUseText ? text.trim() : ""}
            font={font}
            baseColor={baseColor}
            textColor={textColor}
            imageUrl={imageUrl}
          />
        )}
        {has3d && (
          <div className="mt-3 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setView("3d")}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${view === "3d" ? "bg-ink text-white" : "bg-ink/5"}`}
            >
              Your 3D preview
            </button>
            <button
              type="button"
              onClick={() => setView("photo")}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${view === "photo" ? "bg-ink text-white" : "bg-ink/5"}`}
            >
              Product photo
            </button>
          </div>
        )}
        {has3d && (
          <p className="mt-3 text-center text-sm text-ink/50">
            {view === "3d"
              ? "3D preview of your design, shown like a print slicer. Drag to rotate. We confirm the final print on WhatsApp."
              : "Product photo. Type a name to see your own 3D preview."}
          </p>
        )}
      </div>

      {/* Controls */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-butter px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            {product.category}
          </span>
          {product.badge && (
            <span className="rounded-full bg-rose px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              {product.badge}
            </span>
          )}
        </div>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight">{product.name}</h1>
        <p className="mt-2 text-ink/65">{product.description}</p>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display text-3xl font-semibold">₹{product.base_price_inr}</span>
          <span className="text-sm text-ink/50">Same price for any name, font or colour</span>
        </div>

        <div className="mt-8 space-y-8">
          {canUseText && (
            <Step number={nextStep()} title="Type the name or text">
              <input
                id="text"
                value={text}
                maxLength={product.max_length}
                onChange={(e) => {
                  setText(e.target.value);
                  show3d();
                }}
                placeholder="e.g. Priya"
                className="w-full rounded-2xl border-2 border-ink/10 bg-white px-5 py-3.5 text-lg outline-none transition focus:border-saffron"
              />
              <p className="mt-1.5 text-right text-xs text-ink/50">
                {text.length}/{product.max_length} letters
              </p>
            </Step>
          )}

          <Step number={nextStep()} title="Choose a font">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {fonts.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setFont(f.key);
                    show3d();
                  }}
                  className={`rounded-2xl border-2 px-3 py-3 text-center transition ${
                    font === f.key ? "border-saffron bg-saffron/15" : "border-ink/10 bg-white hover:border-ink/30"
                  }`}
                >
                  <span className="block truncate text-2xl leading-tight" style={{ fontFamily: `var(${f.cssVar})` }}>
                    {text.trim() || "Name"}
                  </span>
                  <span className="mt-1 block text-xs text-ink/55">{f.label}</span>
                </button>
              ))}
            </div>
          </Step>

          <Step number={nextStep()} title="Pick your colours">
            <p className="text-sm font-semibold text-ink/70">Base: {colorLabel(baseColor)}</p>
            <ColorPicker
              value={baseColor}
              onChange={(c) => {
                setBaseColor(c);
                show3d();
              }}
            />
            {canUseText && (
              <>
                <p className="mt-4 text-sm font-semibold text-ink/70">Text: {colorLabel(textColor)}</p>
                <ColorPicker
                  value={textColor}
                  onChange={(c) => {
                    setTextColor(c);
                    show3d();
                  }}
                />
              </>
            )}
          </Step>

          {product.allows_image && (
            <Step number={nextStep()} title="Add your photo">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-8 text-center transition hover:border-saffron">
                <span className="text-3xl">📷</span>
                <span className="mt-2 font-semibold">{imageUrl ? "Change photo" : "Tap to upload a photo"}</span>
                <span className="mt-1 text-xs text-ink/55">Clear and well lit works best. JPG, PNG or WEBP, up to 8 MB.</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadImage(file);
                  }}
                  className="sr-only"
                />
              </label>
              {uploading && <p className="mt-2 text-sm text-ink/60">Uploading…</p>}
              {imageUrl && <p className="mt-2 text-sm font-semibold text-mint">✓ Photo added. See it in the preview.</p>}
            </Step>
          )}

          <Step number={nextStep()} title="Your details" id="request">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" value={customerName} onChange={setCustomerName} />
              <Field label="WhatsApp number" value={phone} onChange={setPhone} inputMode="tel" placeholder="10-digit mobile" />
            </div>
            <label className="mt-4 block">
              <span className="block text-sm font-semibold">Anything else? (optional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Who it is for, when you need it, delivery city…"
                className="mt-2 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
              />
            </label>

            {error && <p className="mt-4 rounded-xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose">{error}</p>}

            <button
              type="button"
              onClick={submit}
              disabled={pending || uploading}
              className="mt-5 w-full rounded-full bg-saffron px-6 py-4 text-base font-bold text-ink shadow-lg shadow-saffron/30 transition hover:bg-saffron-dark disabled:opacity-50"
            >
              {pending ? "Sending…" : "Send my design request"}
            </button>
            <p className="mt-3 text-center text-xs text-ink/55">
              No payment now. We share a preview on WhatsApp and you pay only after you approve it.
            </p>
          </Step>
        </div>
      </div>

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-ink/10 bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
        <span className="font-display text-xl font-semibold">₹{product.base_price_inr}</span>
        <a href="#request" className="rounded-full bg-saffron px-6 py-3 text-sm font-bold text-ink">
          Send request
        </a>
      </div>
    </div>
  );
}

function colorLabel(name: ColorName): string {
  return COLORS.find((c) => c.name === name)?.label ?? name;
}

function Step({
  number,
  title,
  id,
  children,
}: {
  number: number;
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-40">
      <h2 className="flex items-center gap-3 text-lg font-semibold">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-bold text-white">{number}</span>
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ColorPicker({ value, onChange }: { value: ColorName; onChange: (c: ColorName) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      {COLORS.map((c) => (
        <button
          key={c.name}
          type="button"
          title={c.label}
          aria-label={c.label}
          aria-pressed={value === c.name}
          onClick={() => onChange(c.name)}
          className={`h-11 w-11 rounded-full border-2 shadow-sm transition hover:scale-110 ${
            value === c.name ? "scale-110 border-ink ring-2 ring-saffron ring-offset-2" : "border-white"
          }`}
          style={{ backgroundColor: c.hex }}
        />
      ))}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  inputMode,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "tel" | "text";
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold">{label}</span>
      <input
        value={value}
        inputMode={inputMode}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
      />
    </label>
  );
}
