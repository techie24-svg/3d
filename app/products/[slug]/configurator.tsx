"use client";

import { useState, useTransition } from "react";
import { createRequest } from "./actions";
import { Preview } from "@/components/Preview";
import { COLORS, type ColorName } from "@/lib/colors";
import { FONTS, type FontKey } from "@/lib/fonts";
import type { Product } from "@/lib/types";

export function Configurator({ product }: { product: Product }) {
  const [text, setText] = useState("");
  const [font, setFont] = useState<FontKey>("poppins");
  const [baseColor, setBaseColor] = useState<ColorName>("white");
  const [textColor, setTextColor] = useState<ColorName>("black");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const canUseText = product.max_length > 0;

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
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-2">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <Preview
          product={product}
          text={canUseText ? text.trim() : ""}
          font={font}
          baseColor={baseColor}
          textColor={textColor}
          imageUrl={imageUrl}
        />
        <p className="mt-3 text-center text-sm text-black/50">Preview. Final print may vary slightly.</p>
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-[#b5542d]">{product.category}</p>
        <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
        <p className="mt-2 text-black/65">{product.description}</p>
        <p className="mt-4 text-2xl font-semibold">₹{product.base_price_inr}</p>

        <div className="mt-8 space-y-7">
          {canUseText && (
            <section>
              <label htmlFor="text" className="block font-semibold">
                Name or text
              </label>
              <input
                id="text"
                value={text}
                maxLength={product.max_length}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type here"
                className="mt-2 w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-lg outline-none focus:border-[#b5542d]"
              />
              <p className="mt-1 text-right text-xs text-black/50">
                {text.length}/{product.max_length}
              </p>
            </section>
          )}

          <section>
            <p className="font-semibold">Font</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {FONTS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFont(f.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    font === f.key ? "border-[#b5542d] bg-[#b5542d] text-white" : "border-black/15 bg-white"
                  }`}
                  style={{ fontFamily: `var(${f.cssVar})` }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <p className="font-semibold">Base color</p>
            <ColorPicker value={baseColor} onChange={setBaseColor} />
          </section>

          {canUseText && (
            <section>
              <p className="font-semibold">Text color</p>
              <ColorPicker value={textColor} onChange={setTextColor} />
            </section>
          )}

          {product.allows_image && (
            <section>
              <p className="font-semibold">Your photo</p>
              <p className="text-sm text-black/55">A clear, well-lit photo works best. JPG, PNG, or WEBP, up to 8 MB.</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadImage(file);
                }}
                className="mt-2 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-black/5 file:px-4 file:py-2"
              />
              {uploading && <p className="mt-2 text-sm text-black/60">Uploading…</p>}
              {imageUrl && <p className="mt-2 text-sm text-green-700">Photo added.</p>}
            </section>
          )}
        </div>

        <div className="mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-lg font-semibold">Send your request</h2>
          <p className="mt-1 text-sm text-black/60">
            We will confirm your design on WhatsApp before printing. You will pay after you approve it.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Your name" value={customerName} onChange={setCustomerName} />
            <Field label="Mobile (WhatsApp)" value={phone} onChange={setPhone} inputMode="tel" />
          </div>
          <div className="mt-4">
            <label htmlFor="note" className="block text-sm font-semibold">
              Anything else? (optional)
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
              className="mt-2 w-full rounded-2xl border border-black/15 px-4 py-3 outline-none focus:border-[#b5542d]"
              placeholder="Gift for, deadline, delivery address, etc."
            />
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={pending || uploading}
            className="mt-6 w-full rounded-full bg-[#b5542d] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#9a4524] disabled:opacity-50"
          >
            {pending ? "Sending…" : "Send design request"}
          </button>
        </div>
      </div>
    </div>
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
          onClick={() => onChange(c.name)}
          className={`h-10 w-10 rounded-full border shadow-sm transition ${
            value === c.name ? "ring-2 ring-[#b5542d] ring-offset-2" : "border-black/15"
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "tel" | "text";
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold">{label}</span>
      <input
        value={value}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border border-black/15 px-4 py-3 outline-none focus:border-[#b5542d]"
      />
    </label>
  );
}
