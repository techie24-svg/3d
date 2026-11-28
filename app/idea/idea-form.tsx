"use client";

import { useState, useTransition } from "react";
import { createIdeaRequest } from "./actions";

const BUDGETS = ["Under ₹300", "₹300 – ₹999", "₹1,000 and above", "Not sure yet"];

export function IdeaForm() {
  const [idea, setIdea] = useState("");
  const [budget, setBudget] = useState(BUDGETS[3]);
  const [neededBy, setNeededBy] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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
      const result = await createIdeaRequest({ customerName, phone, idea, budget, neededBy, imageUrl });
      // On success the action redirects to the tracking page.
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="space-y-7 rounded-[2rem] bg-white p-6 shadow-xl shadow-ink/5 ring-1 ring-ink/5 sm:p-8">
      <label className="block">
        <span className="block text-lg font-semibold">What would you like us to make?</span>
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          rows={5}
          maxLength={1500}
          placeholder="Describe it: what it is, who it is for, any names or text, sizes, colours…"
          className="mt-3 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
        />
      </label>

      <div>
        <span className="block text-lg font-semibold">A reference image (optional)</span>
        <label className="mt-3 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-7 text-center transition hover:border-saffron">
          <span className="text-3xl">🖼️</span>
          <span className="mt-2 font-semibold">{imageUrl ? "Change image" : "Tap to upload an image"}</span>
          <span className="mt-1 text-xs text-ink/55">A photo, sketch or screenshot. JPG, PNG or WEBP, up to 8 MB.</span>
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
        {imageUrl && (
          <div className="mt-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="Your reference" className="h-20 w-20 rounded-xl object-cover" />
            <span className="text-sm font-semibold text-mint">✓ Image added</span>
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="block text-sm font-semibold">Budget</span>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-2 w-full rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 outline-none focus:border-saffron"
          >
            {BUDGETS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-semibold">Needed by (optional)</span>
          <input
            type="date"
            value={neededBy}
            onChange={(e) => setNeededBy(e.target.value)}
            className="mt-2 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
          />
        </label>
        <label className="block">
          <span className="block text-sm font-semibold">Your name</span>
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mt-2 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
          />
        </label>
        <label className="block">
          <span className="block text-sm font-semibold">WhatsApp number</span>
          <input
            value={phone}
            inputMode="tel"
            placeholder="10-digit mobile"
            onChange={(e) => setPhone(e.target.value)}
            className="mt-2 w-full rounded-2xl border-2 border-ink/10 px-4 py-3 outline-none focus:border-saffron"
          />
        </label>
      </div>

      {error && <p className="rounded-xl bg-rose/10 px-4 py-3 text-sm font-medium text-rose">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={pending || uploading}
        className="w-full rounded-full bg-saffron px-6 py-4 text-base font-bold text-ink shadow-lg shadow-saffron/30 transition hover:bg-saffron-dark disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send my idea"}
      </button>
      <p className="text-center text-xs text-ink/55">
        No payment now. We reply on WhatsApp with a design and a price.
      </p>
    </div>
  );
}
